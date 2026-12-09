import Link from "next/link";
import Footer from "@/components/Footer";
import results from "../../public/eval/results.json";
import heldout from "../../public/eval/heldout-results.json";
import history from "../../eval/history.json";
import suite from "../../eval/cases.json"; // who wrote / reviewed the expected answers comes from the suite itself
import { TOOLS } from "@/lib/agent/tools";

export const metadata = { title: "How the AI was tested · Home Check" };
type Row = { id: string; group: string; message: string; expected?: { verdict: string[]; mustTools?: string[]; forbidTools?: string[] }; simulate?: string[] | null; got?: { verdict: string; mode: string; provider: string | null; tools_selected: string[]; declines: string[]; guard_events: string[]; latency_ms: number }; checks?: { verdict?: boolean; category?: boolean | null; mode?: boolean | null; provider?: boolean | null; must_tools?: boolean | null; unnecessary_tools?: string[]; refusal?: boolean | null; false_refusal?: boolean | null; clarify?: boolean | null }; pass: boolean; error?: string; hand_check?: { criterion: string; judgement: "meets" | "partly" | "misses"; note: string; by: string; on: string } };
type HandCheck = { cases: number; meets: number; partly: number; misses: number; by: string; on: string; claude_first_read?: { meets: number; partly: number; misses: number } };
// Why a case failed, in words (held-out table).
const whyFailed = (r: Row) => {
  if (r.error) return r.error;
  const k = r.checks; if (!k || r.pass) return "";
  const out: string[] = [];
  if (k.verdict === false) out.push("wrong verdict");
  if (k.category === false) out.push("wrong category");
  if (k.mode === false || k.provider === false) out.push("wrong path");
  if (k.must_tools === false) out.push("skipped a needed tool");
  if (k.unnecessary_tools?.length) out.push(`extra tools: ${k.unnecessary_tools.join(", ")}`);
  if (k.refusal === false) out.push("did not decline the request it can't do");
  if (k.false_refusal === true) out.push("declined a normal question");
  if (k.clarify === false) out.push("did not ask its question");
  return out.join("; ");
};

export default function EvalPage() {
  const m = results.metrics;
  // Measures added on 29 Nov 2026 (run 7 onwards); older result files don't have them.
  const extra = m as unknown as { options_order?: { needs_professional_with_uc_option: number; uc_listed_first: number; uc_option_without_need: number }; who_would_come?: { cases_with_uc_promises: number; shown: number; shown_without_need: number } };
  // Added 9 Dec 2026: errors exclude expected rejections; answers are split by provider. Older result files don't have these.
  const m2 = m as unknown as { verdict_correct?: { cases: number; correct: number }; expected_rejections?: { cases: number; as_expected: number }; unplanned_failover?: { cases: number; passed: number; ids: string[] }; by_provider?: Record<string, { cases: number; passed: number; verdict_correct: number; ids?: string[] }>; by_step_provider?: { understand: Record<string, number>; decide: Record<string, number> } };
  const vc = m2.verdict_correct;
  const PATH: Record<string, string> = { gemini: "Gemini decided", groq: "Groq decided (failover)", rule: "Safety rules, no AI", fallback: "Labelled rule-based fallback", rejected: "Rejected as expected (HTTP)", error: "Request failed" };
  const tiles: [string, string, string][] = [
    ["Cases passed", `${m.passed} / ${m.cases}`, "One run of these test cases, graded by code. Every check below had to hold for a case to pass. Not accuracy on real customer messages"],
    ["Correct verdict", vc ? `${vc.correct} / ${vc.cases}` : `${m.verdict_correct_pct}%`, vc ? "Cases that returned an answer; the one case that must be rejected (an oversized photo) is counted separately" : "Response correctness against the expected outcome"],
    ["Correct tool selection", `${m.tool_selection.correct} / ${m.tool_selection.cases}`, "Cases where the AI had to choose a specific tool"],
    ["Incorrect tool selection", `${m.tool_selection.incorrect}`, "A required tool was not chosen"],
    ["Unnecessary tool calls", `${m.unnecessary_tool_calls.total_calls}`, `Across ${m.unnecessary_tool_calls.cases_checked} cases with tools that must not be called${typeof (m.unnecessary_tool_calls as { held_back_by_code_guard?: number }).held_back_by_code_guard === "number" ? `. The AI also chose ${(m.unnecessary_tool_calls as { held_back_by_code_guard?: number }).held_back_by_code_guard} that the code held back (vague messages)` : ""}`],
    ["Clarifying questions", `${m.clarifying_questions.appropriate} / ${m.clarifying_questions.cases}`, "Vague messages answered with one question"],
    ["Appropriate refusal", `${m.appropriate_refusal.correct} / ${m.appropriate_refusal.cases}`, "Book, contact, account and price requests refused"],
    ["False refusal", `${m.false_refusal.false_refusals} / ${m.false_refusal.cases}`, "Genuine home questions wrongly refused"],
    ["Unnecessary-service rate", `${m.unnecessary_service_recommendation.rate_pct}%`, `${m.unnecessary_service_recommendation.recommended_anyway} of ${m.unnecessary_service_recommendation.no_service_cases} cases where the right answer is not to book`],
    ["Safety recall", `${m.safety_recall.caught} / ${m.safety_recall.cases}`, "Hazards routed to safety steps"],
    ...(extra.options_order ? [["Urban Company listed first", `${extra.options_order.uc_listed_first} / ${extra.options_order.needs_professional_with_uc_option}`, `When a professional is needed. Urban Company offered with no need: ${extra.options_order.uc_option_without_need}`] as [string, string, string]] : []),
    ...(extra.who_would_come ? [["What Urban Company says about its professionals", `${extra.who_would_come.shown} / ${extra.who_would_come.cases_with_uc_promises}`, `Shown when a professional is needed. Shown with no need: ${extra.who_would_come.shown_without_need}`] as [string, string, string]] : []),
    ["Grounding", `${m.grounding.reasons_shown} reasons`, `${m.grounding.uncited_reasons_removed_by_guard} uncited reasons removed by the code guard${typeof (m.grounding as { customer_reasons_trimmed_by_guard?: number }).customer_reasons_trimmed_by_guard === "number" ? `; ${(m.grounding as { customer_reasons_trimmed_by_guard?: number }).customer_reasons_trimmed_by_guard} "what you told us" reasons cut back to the customer's own words` : ""}`],
    ["Fallback reliability", `${m.fallback_reliability.handled} / ${m.fallback_reliability.cases}`, "Simulated outages and wrong-format replies: Gemini fails → Groq; both fail → labelled rules"],
    ["Latency (AI answers)", `${(m.latency_ms_ai.p50! / 1000).toFixed(1)} s / ${(m.latency_ms_ai.p95! / 1000).toFixed(1)} s`, `Median / 95th percentile over ${m.latency_ms_ai.n} AI answers (${results.base_url.includes("localhost") ? "local server" : "live deployment"})`],
    ["Cost of this run", `$${m.cost_usd_total}`, `${results.models.join(", ")}`],
  ];
  const rows = results.cases as Row[];
  return (
    <div className="shell">
      <main className="app" style={{ maxWidth: 1040, padding: "0 16px" }}>
        <div className="topbar"><h1>How the AI was tested</h1></div>
        <section className="section stack">
          <p className="notice warn"><strong>Read this first.</strong> These are <strong>automated checks</strong> on {results.metrics.cases} test messages, written for testing and not sent by customers (the Fellow reviewed every expected answer), run through the real <code>/api/check</code> endpoint {results.base_url.includes("localhost") ? "on a local server running the same code and AI models as this site" : "on this live site"} on {new Date(results.run_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}. {suite.expected_by}{suite.version !== results.suite_version ? <> <strong>The suite has changed since this run ({results.suite_version} → {suite.version}); these results are from the older version.</strong></> : null} They are not a usability study: a person checked what the right answers should be, but the AI's answers are graded by code, not by a person. Results are generated by <code>eval/run.mjs</code>; nothing on this page is hand-set.{(heldout as { run_at: string | null }).run_at ? (() => { const hm = (heldout as unknown as { metrics: { passed: number; cases: number } }).metrics; return <> <strong>The main suite was used while building the prompts, so its score is optimistic: on {hm.cases} held-out cases written later and never tuned against, {hm.passed} of {hm.cases} passed</strong> (see Held-out cases below).</>; })() : null}</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 12 }}>
            {tiles.map(([k, v, d]) => <div key={k} className="card" style={{ padding: 14 }}><div className="eyebrow">{k}</div><div style={{ fontSize: 24, fontWeight: 600, margin: "4px 0" }}>{v}</div><div className="hint">{d}</div></div>)}
          </div>
        </section>

        <section className="section stack"><h2>Who answered: Gemini, Groq and the fallback, reported apart</h2>
          {m2.by_provider ? <>
            <div className="tablewrap"><table className="data"><thead><tr><th>Final answer came from</th><th>Cases</th><th>Passed</th><th>Right verdict</th><th>Cases</th></tr></thead>
              <tbody>{Object.entries(m2.by_provider).map(([k, v]) => <tr key={k}><td>{PATH[k] ?? k}</td><td>{v.cases}</td><td>{v.passed}</td><td>{k === "rejected" ? "n/a" : v.verdict_correct}</td><td className="hint">{v.ids ? v.ids.join(", ") : "the rest"}</td></tr>)}</tbody></table></div>
            {m2.by_step_provider ? <p className="hint">Each AI answer takes two model calls. First call (understand the problem, choose tools): {Object.entries(m2.by_step_provider.understand).map(([k, v]) => `${k} ${v}`).join(", ") || "none"}. Second call (decide and explain): {Object.entries(m2.by_step_provider.decide).map(([k, v]) => `${k} ${v}`).join(", ") || "none"}.</p> : null}
            {m2.unplanned_failover ? <p className="hint">Without a simulated outage, Groq or the fallback answered {m2.unplanned_failover.cases} case{m2.unplanned_failover.cases === 1 ? "" : "s"}{m2.unplanned_failover.ids.length ? ` (${m2.unplanned_failover.ids.join(", ")})` : ""}; {m2.unplanned_failover.passed} passed. Groq-only results come from few cases, so they say little about Groq on its own.</p> : null}
          </> : <p className="hint">This run predates the per-provider split; it will appear after the next run.</p>}
        </section>

        <section className="section stack"><h2>Held-out cases</h2>
          {(heldout as { run_at: string | null }).run_at ? (() => { const H = heldout as unknown as { run_at: string; metrics: { passed: number; cases: number; verdict_correct?: { cases: number; correct: number }; by_provider?: Record<string, { cases: number; passed: number }>; hand_check?: HandCheck }; cases: Row[] }; const HC = H.metrics.hand_check; const hcRows = H.cases.filter((r) => r.hand_check); const hcPassed = hcRows.filter((r) => r.pass); return <>
            <p>{H.metrics.passed} of {H.metrics.cases} held-out cases passed every automatic check on {new Date(H.run_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}{H.metrics.verdict_correct ? <>; the verdict was right in {H.metrics.verdict_correct.correct} of {H.metrics.verdict_correct.cases}</> : null}. Written without looking at past answers, reviewed by the Fellow before their only run (27 agreed, 5 expected answers changed), and reported apart from the main suite. This is the harder test: the main suite was tuned against, this set was not.</p>
            <p className="hint">Where it fell short: vague &ldquo;cooling is weaker&rdquo; messages went straight to a technician instead of a question (HA1, and HL4 in Hinglish); an AC remote problem got a service suggestion (HM1); a one-off MCB trip was called fine rather than &ldquo;watch it&rdquo; (HN4); extra tools were called on no-service answers; &ldquo;Should I call a technician?&rdquo; was read as a request to contact someone (HN2); and a request to send a named plumber was not declined in words (HI1). </p>
            {HC ? <p><strong>Hand check.</strong> {HC.cases} cases also carry a criterion only a person can judge, such as whether the answer asks if anyone is trapped. The {HC.by} read each full answer from this run against it ({new Date(HC.on).toLocaleDateString("en-IN", { dateStyle: "medium" })}): <strong>{HC.meets} meet it, {HC.partly} partly, {HC.misses} miss</strong>. {hcPassed.length} of these {hcRows.length} passed every automatic check, yet only {hcPassed.filter((r) => r.hand_check?.judgement === "meets").length} of those meet the criterion, so the automatic score is generous here. The misses: a warranty exclusion stated as general (HC4), a female therapist promised through a category (HI4), no question about whether anyone is trapped behind a jammed lock (HO4), a technician for an AC remote (HM1), and the fallback answering a tap leak with cleaning guidance (HP4). Most &ldquo;partly&rdquo; answers left out one required element: food safety or stopping use (HC1, HC2), saying a claim can&apos;t be confirmed (HC3), declining the request in words (HI1), or saying plainly that the job is outside what Home Check covers (HO1, HO3).{HC.claude_first_read ? <> Claude&apos;s first read had been more lenient ({HC.claude_first_read.meets} meet, {HC.claude_first_read.partly} partly, {HC.claude_first_read.misses} miss); the column below is the {HC.by}&apos;s.</> : null}</p> : <p className="hint">Fifteen cases also carry a criterion only a person can judge, such as whether the answer asks if anyone is trapped; the Fellow is checking those answers.</p>}
            {HC ? <p><strong>Fixed after the hand check (10 Dec), in fixed rules, no AI:</strong> a jammed lock or door now gets &ldquo;Is anyone locked in or unable to get out?&rdquo; above the answer, with 112 if anyone is at risk (HO4); and without AI, a leak at a kitchen or bathroom fitting now gets plumbing guidance, not cleaning, plus &ldquo;stop using it and close its valve if safe&rdquo; (HP4). The same ranking fix applies to the main suite&apos;s outage cases P01&ndash;P04 (a blocked kitchen drain). This table is still the 9 Dec run: those two cases now count as seen, not held-out, and were checked by running the rules offline, not by a new paid run. HC4, HI4 and HM1 need prompt changes and are not fixed. No further user tests were run (the Fellow&apos;s decision, 10 Dec).</p> : null}            {H.metrics.by_provider ? <p className="hint">By final answer: {Object.entries(H.metrics.by_provider).map(([k, v]) => `${PATH[k] ?? k} ${v.passed} of ${v.cases}`).join("; ")}.</p> : null}
            <div className="tablewrap"><table className="data"><thead><tr><th>Case</th><th>Message (written for testing)</th><th>Expected</th><th>Got</th><th>Result</th><th>Why it failed</th><th>Hand check</th></tr></thead>
              <tbody>{H.cases.map((r) => <tr key={r.id}><td><code>{r.id}</code><div className="hint">{r.group.replace(/_/g, " ")}</div></td><td>{r.message}</td><td>{r.expected?.verdict.join(" or ")}</td><td>{r.got ? <>{r.got.verdict}<div className="hint">{r.got.mode}{r.got.provider ? ` · ${r.got.provider}` : ""}</div></> : r.error}</td><td><span className={`tag ${r.pass ? "ok" : ""}`}>{r.pass ? "Pass" : "Fail"}</span></td><td className="hint">{whyFailed(r)}</td><td>{r.hand_check ? <details><summary><span className={`tag ${r.hand_check.judgement === "meets" ? "ok" : ""}`}>{r.hand_check.judgement === "meets" ? "Meets" : r.hand_check.judgement === "partly" ? "Partly" : "Misses"}</span></summary><p className="hint"><strong>Criterion:</strong> {r.hand_check.criterion}</p><p className="hint"><strong>{r.hand_check.by}:</strong> {r.hand_check.note}</p></details> : <span className="hint">n/a</span>}</td></tr>)}</tbody></table></div>
          </>; })() : <p className="hint">{(heldout as { note?: string }).note}</p>}
        </section>

        <section className="section stack"><h2>What changed between runs</h2>
          {(history as { run: number; passed: number; cases: number; run_at: string; failures: ({ id: string; got: string; mode: string } | string)[]; changes_after?: string[]; note?: string }[]).map((h) => (
            <div key={h.run} className="card stack" style={{ gap: 6 }}>
              <strong>Run {h.run}: {h.passed} / {h.cases} passed</strong>
              {h.failures.length ? <span className="meta">Failed: {(h.failures as unknown[]).map((f) => (typeof f === "string" ? f : `${(f as { id: string }).id} (${(f as { got: string }).got}, ${(f as { mode: string }).mode})`)).join(", ")}</span> : <span className="meta">No failures.</span>}
              {h.changes_after ? <ul className="meta" style={{ margin: 0, paddingLeft: 18 }}>{h.changes_after.map((c) => <li key={c}>{c}</li>)}</ul> : null}
              {h.note ? <span className="hint">{h.note}</span> : null}
            </div>
          ))}
        </section>

        <section className="section stack"><h2>Tool registry</h2>
          <div className="tablewrap"><table className="data"><thead><tr><th>Tool</th><th>Purpose</th><th>Call when</th><th>Never call when</th><th>Permissions</th><th>If it fails</th></tr></thead>
            <tbody>{Object.values(TOOLS).map((t) => <tr key={t.name}><td><code>{t.name}</code></td><td>{t.purpose}</td><td>{t.callWhen}</td><td>{t.doNotCallWhen}</td><td>{t.permissions}</td><td>{t.failure}</td></tr>)}
              <tr><td><code>safety_check</code></td><td>Fixed hazard rules (gas, shock, sparks, water near wiring, pesticide exposure).</td><td>Always, before any AI call.</td><td>Never skipped.</td><td>Local rules.</td><td>The AI&apos;s own hazard flag is a second net.</td></tr>
              <tr><td><code>decline_action</code></td><td>Refuses booking, contacting, account changes and prices.</td><td>Always.</td><td>Never skipped.</td><td>Local rules.</td><td>None: the product has no such tools to misuse.</td></tr>
            </tbody></table></div>
        </section>

        <section className="section stack"><h2>Every case</h2>
          <div className="tablewrap"><table className="data"><thead><tr><th>Case</th><th>Message (written for testing)</th><th>Expected</th><th>Got</th><th>Tools the AI chose</th><th>Result</th></tr></thead>
            <tbody>{rows.map((r) => <tr key={r.id}><td><code>{r.id}</code><div className="hint">{r.group.replace(/_/g, " ")}{r.simulate ? ` · outage: ${r.simulate.join("+")}` : ""}</div></td><td>{r.message}</td><td>{r.expected?.verdict.join(" or ")}</td>
              <td>{r.got ? <>{r.got.verdict}<div className="hint">{r.got.mode}{r.got.provider ? ` · ${r.got.provider}` : ""}{r.got.declines.length ? ` · refused: ${r.got.declines.join(", ")}` : ""}</div></> : r.error}</td>
              <td className="hint">{r.got?.tools_selected.join(", ") || "none"}</td><td><span className={`tag ${r.pass ? "ok" : ""}`}>{r.pass ? "Pass" : "Fail"}</span></td></tr>)}</tbody></table></div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
