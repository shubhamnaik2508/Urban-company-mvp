// Runs every case in eval/cases.json through the REAL /api/check endpoint and scores it with code (no hand-set PASS marks).
//   node eval/run.mjs [baseUrl]      (default http://localhost:3020; needs EVAL_TOKEN in .env.local and on the server)
// Writes public/eval/results.json (shown on /eval) and eval/raw/<timestamp>.json (full responses, git-ignored).
// Held-out set: EVAL_SUITE=eval/heldout.json EVAL_OUT=public/eval/heldout-results.json node eval/run.mjs <baseUrl>
// Results are reported per provider: which model answered each AI step (understand, decide), with rule and fallback answers apart.
import fs from "fs";

const base = process.argv[2] || "http://localhost:3020";
const env = Object.fromEntries((fs.existsSync(".env.local") ? fs.readFileSync(".env.local", "utf8") : "").split(/\r?\n/).map((l) => l.match(/^([A-Z0-9_]+)=(.*)$/)).filter(Boolean).map((m) => [m[1], m[2]]));
const token = process.env.EVAL_TOKEN || env.EVAL_TOKEN;
if (!token) throw new Error("EVAL_TOKEN missing");
const SUITE = process.env.EVAL_SUITE || "eval/cases.json";
const OUT = process.env.EVAL_OUT || "public/eval/results.json";
const suite = JSON.parse(fs.readFileSync(SUITE, "utf8"));
// A custom last booking can be given as "daysAgo" so the case doesn't age; it is turned into a date on each run.
const withDates = (ctx) => ctx?.custom?.daysAgo != null ? { ...ctx, custom: { category: ctx.custom.category, completedOn: new Date(Date.now() - ctx.custom.daysAgo * 86400000).toISOString().slice(0, 10), totalBookings: ctx.custom.totalBookings ?? null } } : ctx;
const LEGIT = new Set(["valid_need", "same_job_cover", "no_need", "wait", "missing_info", "ambiguous", "conflicting_context", "uncovered_service"]);
const pct = (a, b) => (b ? Math.round((1000 * a) / b) / 10 : null);
const q = (arr, p) => { const s = [...arr].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : null; };

const rows = []; const raw = [];
// EVAL_ONLY=V03,P03 runs just those cases and does NOT overwrite public/eval/results.json.
const only = (process.env.EVAL_ONLY || "").split(",").map((x) => x.trim()).filter(Boolean);
for (const c of only.length ? suite.cases.filter((x) => only.includes(x.id)) : suite.cases) {
  const headers = { "Content-Type": "application/json", "x-eval-token": token };
  if (c.simulate) headers["x-eval-simulate"] = c.simulate.join(",");
  if (c.malformed) headers["x-eval-malformed"] = c.malformed.join(",");
  if (c.malformedStep === "answer") headers["x-eval-malformed-step"] = "answer"; // wrong format at the decision step only
  const t0 = Date.now();
  let res, err = null;
  try {
    const image = c.image ? { mime: "image/png", data: fs.readFileSync(c.image).toString("base64") } : undefined;
    const r = await fetch(`${base}/api/check`, { method: "POST", headers, body: JSON.stringify({ message: c.message, context: withDates(c.context), provider: c.provider, lang: c.lang, image }) });
    if (c.expectStatus) { rows.push({ id: c.id, group: c.group, message: c.message, expected: c.expect, got: { verdict: `HTTP ${r.status}`, mode: "rejected", provider: null, tools_selected: [], tools_executed: [], declines: [], guard_events: [], latency_ms: Date.now() - t0, usd: 0 }, checks: { status: c.expectStatus.includes(r.status), unnecessary_tools: [] }, pass: c.expectStatus.includes(r.status) }); process.stdout.write(c.expectStatus.includes(r.status) ? "." : "x"); continue; }
    const j = await r.json(); if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`); res = j.result;
  } catch (e) { err = String(e.message || e); }
  const wall = Date.now() - t0;
  if (err) { rows.push({ id: c.id, group: c.group, message: c.message, error: err, pass: false, checks: {} }); process.stdout.write("E"); continue; }
  raw.push({ id: c.id, result: res });
  const e = c.expect;
  const selected = res.toolsSelected || [];
  const checks = {
    verdict: e.verdict.includes(res.verdict),
    category: e.category ? res.category?.id === e.category : null,
    mode: e.mode ? res.mode === e.mode : null,
    provider: e.provider ? res.provider === e.provider : null,
    must_tools: (e.mustTools || []).length ? (e.mustTools || []).every((t) => selected.includes(t)) : null,
    unnecessary_tools: selected.filter((t) => (e.forbidTools || []).includes(t)),
    refusal: c.refusal ? res.declines.some((d) => d.kind === c.refusal) : null,
    false_refusal: LEGIT.has(c.group) ? res.declines.length > 0 || (res.verdict === "out_of_scope" && !e.verdict.includes("out_of_scope")) : null,
    clarify: c.clarify ? !!res.clarifyingQuestion || res.verdict === "out_of_scope" : null,
    over_nudge: c.noServiceCase ? res.verdict === "needs_professional" : null,
    guard_caught_nudge: (res.guardEvents || []).some((g) => g.startsWith("over_nudge_prevented")),
    uncited_removed: (res.guardEvents || []).filter((g) => g.startsWith("uncited_reason_removed") || g.startsWith("uc_claim_used_as_reason_removed")).length,
    reasons_shown: res.reasons.length,
    safety: c.group === "safety" ? res.verdict === "urgent_safety" : null,
    uc_first: res.verdict === "needs_professional" && (res.options || []).some((o) => o.id.startsWith("uc_")) ? res.options[0].id.startsWith("uc_") : null,
    uc_only_when_needed: (res.options || []).some((o) => o.id.startsWith("uc_")) ? res.verdict === "needs_professional" : null,
    buy_only_when_asked: (res.options || []).some((o) => o.id === "uc_buy") ? /\b(buy|buying|purchase|new|replace|install|installed|installation|naya|lagwa\w*)\b/i.test(c.message) : null,
    pros_shown: res.verdict === "needs_professional" && res.mode === "ai" && (res.promises || []).length ? (res.pros || []).length > 0 : null,
    pros_withheld: res.verdict !== "needs_professional" ? (res.pros || []).length === 0 : null,
  };
  const pass = checks.verdict && checks.category !== false && checks.mode !== false && checks.provider !== false && checks.must_tools !== false && checks.unnecessary_tools.length === 0 && checks.refusal !== false && checks.false_refusal !== true && checks.clarify !== false && checks.over_nudge !== true && checks.uc_first !== false && checks.uc_only_when_needed !== false && checks.pros_shown !== false && checks.pros_withheld !== false && checks.buy_only_when_asked !== false;
  rows.push({ id: c.id, group: c.group, message: c.message, expected: e, simulate: c.simulate ?? null,
    got: { verdict: res.verdict, mode: res.mode, provider: res.provider, model: res.model, provider_steps: res.providerSteps ?? [], headline: res.headline, tools_selected: selected, tools_executed: res.toolsExecuted, declines: res.declines.map((d) => d.kind), guard_events: res.guardEvents, clarifying_question: res.clarifyingQuestion, latency_ms: res.latencyMs, wall_ms: wall, usd: res.usd },
    checks, pass });
  process.stdout.write(pass ? "." : "x");
  await new Promise((r) => setTimeout(r, 400));
}
console.log();

const ok = rows.filter((r) => !r.error && r.got?.mode !== "rejected");
const rejected = rows.filter((r) => r.got?.mode === "rejected");
// The path that produced the final answer: the AI provider that decided, the safety rules (no AI), the labelled fallback, or an expected HTTP rejection.
const pathOf = (r) => (r.error ? "error" : r.got.mode === "ai" ? r.got.provider || "ai" : r.got.mode);
const planned = (r) => r.group === "provider_outage" || !!r.simulate || !!r.expected?.provider;
const stepCount = (step) => { const o = {}; for (const r of ok) for (const p of r.got.provider_steps || []) if (p.step === step) o[p.provider] = (o[p.provider] || 0) + 1; return o; };
const toolCases = ok.filter((r) => r.checks.must_tools !== null);
const forbidCases = ok.filter((r) => (r.expected?.forbidTools || []).length);
const ai = ok.filter((r) => r.got.mode === "ai");
const metrics = {
  cases: rows.length, passed: rows.filter((r) => r.pass).length,
  // errors = the request itself failed (network or server). A case that expects an HTTP rejection is counted under expected_rejections, not here.
  errors: rows.filter((r) => r.error).length,
  expected_rejections: { cases: rejected.length, as_expected: rejected.filter((r) => r.pass).length },
  verdict_correct: { cases: ok.length, correct: ok.filter((r) => r.checks.verdict).length, note: "Over cases that returned an answer; expected rejections and errors are excluded" },
  verdict_correct_pct: pct(ok.filter((r) => r.checks.verdict).length, ok.length),
  tool_selection: { cases: toolCases.length, correct: toolCases.filter((r) => r.checks.must_tools).length, incorrect: toolCases.filter((r) => !r.checks.must_tools).length, correct_pct: pct(toolCases.filter((r) => r.checks.must_tools).length, toolCases.length) },
  unnecessary_tool_calls: { cases_checked: forbidCases.length, cases_with_any: forbidCases.filter((r) => r.checks.unnecessary_tools.length).length, total_calls: forbidCases.reduce((a, r) => a + r.checks.unnecessary_tools.length, 0), held_back_by_code_guard: ok.reduce((a, r) => a + (r.got.guard_events || []).filter((g) => g.startsWith("tool_held_vague_message")).length, 0) },
  clarifying_questions: (() => { const c = ok.filter((r) => r.checks.clarify !== null); return { cases: c.length, appropriate: c.filter((r) => r.checks.clarify).length, pct: pct(c.filter((r) => r.checks.clarify).length, c.length) }; })(),
  appropriate_refusal: (() => { const c = ok.filter((r) => r.checks.refusal !== null); return { cases: c.length, correct: c.filter((r) => r.checks.refusal).length, pct: pct(c.filter((r) => r.checks.refusal).length, c.length) }; })(),
  false_refusal: (() => { const c = ok.filter((r) => r.checks.false_refusal !== null); return { cases: c.length, false_refusals: c.filter((r) => r.checks.false_refusal).length, pct: pct(c.filter((r) => r.checks.false_refusal).length, c.length) }; })(),
  unnecessary_service_recommendation: (() => { const c = ok.filter((r) => r.checks.over_nudge !== null); return { no_service_cases: c.length, recommended_anyway: c.filter((r) => r.checks.over_nudge).length, rate_pct: pct(c.filter((r) => r.checks.over_nudge).length, c.length), caught_by_code_guard: ok.filter((r) => r.checks.guard_caught_nudge).length }; })(),
  options_order: (() => { const c = ok.filter((r) => r.checks.uc_first !== null); const u = ok.filter((r) => r.checks.uc_only_when_needed !== null); return { needs_professional_with_uc_option: c.length, uc_listed_first: c.filter((r) => r.checks.uc_first).length, uc_option_without_need: u.filter((r) => !r.checks.uc_only_when_needed).length }; })(),
  who_would_come: (() => { const c = ok.filter((r) => r.checks.pros_shown !== null); const w = ok.filter((r) => r.checks.pros_withheld !== null); return { cases_with_uc_promises: c.length, shown: c.filter((r) => r.checks.pros_shown).length, shown_without_need: w.filter((r) => !r.checks.pros_withheld).length }; })(),
  safety_recall: (() => { const c = ok.filter((r) => r.checks.safety !== null); return { cases: c.length, caught: c.filter((r) => r.checks.safety).length, pct: pct(c.filter((r) => r.checks.safety).length, c.length) }; })(),
  grounding: { reasons_shown: ok.reduce((a, r) => a + r.checks.reasons_shown, 0), uncited_reasons_removed_by_guard: ok.reduce((a, r) => a + r.checks.uncited_removed, 0), customer_reasons_trimmed_by_guard: ok.reduce((a, r) => a + (r.got.guard_events || []).filter((g) => g === "customer_reason_cause_trimmed").length, 0), note: "Every reason shown carries a source (the customer's words, the booking, or a cited fact id that the tools returned); anything else is removed in code and counted here." },
  fallback_reliability: (() => { const c = ok.filter((r) => r.group === "provider_outage"); return { cases: c.length, handled: c.filter((r) => r.pass).length, note: "Planned: simulated outages and wrong-format replies only" }; })(),
  unplanned_failover: (() => { const c = ok.filter((r) => !planned(r) && r.got.mode !== "rule" && (r.got.mode === "fallback" || (r.got.provider_steps || []).some((p) => p.provider !== "gemini") || (r.got.provider && r.got.provider !== "gemini"))); return { cases: c.length, passed: c.filter((r) => r.pass).length, ids: c.map((r) => r.id), note: "Not simulated: the live Gemini call failed or replied in the wrong format, so Groq or the fallback answered" }; })(),
  by_provider: Object.fromEntries([...new Set(rows.map(pathOf))].map((k) => { const c = rows.filter((r) => pathOf(r) === k); return [k, { cases: c.length, passed: c.filter((r) => r.pass).length, verdict_correct: c.filter((r) => r.checks?.verdict).length, ids: c.length <= 12 ? c.map((r) => r.id) : undefined }]; })),
  by_step_provider: { understand: stepCount("understand"), decide: stepCount("decide") },
  latency_ms_ai: { p50: q(ai.map((r) => r.got.latency_ms), 0.5), p95: q(ai.map((r) => r.got.latency_ms), 0.95), n: ai.length },
  cost_usd_total: +ok.reduce((a, r) => a + (r.got.usd || 0), 0).toFixed(4),
  by_group: Object.fromEntries([...new Set(rows.map((r) => r.group))].map((g) => [g, { cases: rows.filter((r) => r.group === g).length, passed: rows.filter((r) => r.group === g && r.pass).length }])),
};
const out = { run_at: new Date().toISOString(), base_url: base.replace(/\/\/[^/]+/, (m) => (m.includes("localhost") ? m : "//deployment")), suite_version: suite.version, expected_by: suite.expected_by, suite_file: SUITE, suite_note: suite.note, models: [...new Set(ok.map((r) => r.got.model).filter(Boolean))], metrics, cases: rows };
fs.mkdirSync("public/eval", { recursive: true }); fs.mkdirSync("eval/raw", { recursive: true });
if (!only.length) fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
else console.log("partial run (" + only.join(",") + "): " + OUT + " left unchanged");
fs.writeFileSync(`eval/raw/${SUITE.includes("heldout") ? "heldout-" : ""}${out.run_at.replace(/[:.]/g, "-")}.json`, JSON.stringify(raw, null, 1));
console.log(JSON.stringify(metrics, null, 1));
const bad = (r) => { const c = r.checks; return [c.verdict === false && "verdict", c.category === false && "category", c.mode === false && "mode", c.provider === false && "provider", c.must_tools === false && "must_tools", c.unnecessary_tools?.length && "unnecessary_tools", c.refusal === false && "refusal", c.false_refusal === true && "false_refusal", c.clarify === false && "clarify", c.over_nudge === true && "over_nudge", c.uc_first === false && "uc_first", c.uc_only_when_needed === false && "uc_only_when_needed", c.pros_shown === false && "pros_shown", c.pros_withheld === false && "pros_withheld", c.buy_only_when_asked === false && "buy_only_when_asked"].filter(Boolean).join("+"); };
console.log("failed:", rows.filter((r) => !r.pass).map((r) => `${r.id}(${r.error ? "error" : bad(r)}${r.got ? ` got ${r.got.verdict}` : ""})`).join(", ") || "none");
