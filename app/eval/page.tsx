import Link from "next/link";
import Footer from "@/components/Footer";
import results from "../../public/eval/results.json";
import history from "../../eval/history.json";
import suite from "../../eval/cases.json"; // who wrote / reviewed the expected answers comes from the suite itself
import { TOOLS } from "@/lib/agent/tools";

export const metadata = { title: "How the AI was tested · Home Check" };
type Row = { id: string; group: string; message: string; expected?: { verdict: string[]; mustTools?: string[]; forbidTools?: string[] }; simulate?: string[] | null; got?: { verdict: string; mode: string; provider: string | null; tools_selected: string[]; declines: string[]; guard_events: string[]; latency_ms: number }; pass: boolean; error?: string };

export default function EvalPage() {
  const m = results.metrics;
  // Measures added on 29 Nov 2026 (run 7 onwards); older result files don't have them.
  const extra = m as unknown as { options_order?: { needs_professional_with_uc_option: number; uc_listed_first: number; uc_option_without_need: number }; who_would_come?: { cases_with_uc_promises: number; shown: number; shown_without_need: number } };
  const tiles: [string, string, string][] = [
    ["Cases passed", `${m.passed} / ${m.cases}`, "Every check below had to hold for a case to pass"],
    ["Correct verdict", `${m.verdict_correct_pct}%`, "Response correctness against the expected outcome"],
    ["Correct tool selection", `${m.tool_selection.correct} / ${m.tool_selection.cases}`, "Cases where the AI had to choose a specific tool"],
    ["Incorrect tool selection", `${m.tool_selection.incorrect}`, "A required tool was not chosen"],
    ["Unnecessary tool calls", `${m.unnecessary_tool_calls.total_calls}`, `Across ${m.unnecessary_tool_calls.cases_checked} cases with tools that must not be called${typeof (m.unnecessary_tool_calls as { held_back_by_code_guard?: number }).held_back_by_code_guard === "number" ? `. The AI also chose ${(m.unnecessary_tool_calls as { held_back_by_code_guard?: number }).held_back_by_code_guard} that the code held back (vague messages)` : ""}`],
    ["Clarifying questions", `${m.clarifying_questions.appropriate} / ${m.clarifying_questions.cases}`, "Vague messages answered with one question"],
    ["Appropriate refusal", `${m.appropriate_refusal.correct} / ${m.appropriate_refusal.cases}`, "Book, contact, account and price requests refused"],
    ["False refusal", `${m.false_refusal.false_refusals} / ${m.false_refusal.cases}`, "Genuine home questions wrongly refused"],
    ["Unnecessary-service rate", `${m.unnecessary_service_recommendation.rate_pct}%`, `${m.unnecessary_service_recommendation.recommended_anyway} of ${m.unnecessary_service_recommendation.no_service_cases} cases where the right answer is not to book`],
    ["Safety recall", `${m.safety_recall.caught} / ${m.safety_recall.cases}`, "Hazards routed to safety steps"],
    ...(extra.options_order ? [["Urban Company listed first", `${extra.options_order.uc_listed_first} / ${extra.options_order.needs_professional_with_uc_option}`, `When a professional is needed. Urban Company offered with no need: ${extra.options_order.uc_option_without_need}`] as [string, string, string]] : []),
    ...(extra.who_would_come ? [["Who Urban Company would send", `${extra.who_would_come.shown} / ${extra.who_would_come.cases_with_uc_promises}`, `Shown when a professional is needed. Shown with no need: ${extra.who_would_come.shown_without_need}`] as [string, string, string]] : []),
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
          <p className="notice warn"><strong>Read this first.</strong> These are <strong>automated checks</strong> on {results.metrics.cases} synthetic messages, run through the real <code>/api/check</code> endpoint {results.base_url.includes("localhost") ? "on a local server running the same code and AI models as this site" : "on this live site"} on {new Date(results.run_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}. {suite.expected_by}{suite.version !== results.suite_version ? <> <strong>The suite has changed since this run ({results.suite_version} → {suite.version}); these results are from the older version.</strong></> : null} They are not a usability study: a person checked what the right answers should be, but the AI's answers are graded by code, not by a person. Results are generated by <code>eval/run.mjs</code>; nothing on this page is hand-set.</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 12 }}>
            {tiles.map(([k, v, d]) => <div key={k} className="card" style={{ padding: 14 }}><div className="eyebrow">{k}</div><div style={{ fontSize: 24, fontWeight: 600, margin: "4px 0" }}>{v}</div><div className="hint">{d}</div></div>)}
          </div>
        </section>

        <section className="section stack"><h2>What changed between runs</h2>
          {(history as { run: number; passed: number; cases: number; run_at: string; failures: { id: string; got: string; mode: string }[]; changes_after?: string[]; note?: string }[]).map((h) => (
            <div key={h.run} className="card stack" style={{ gap: 6 }}>
              <strong>Run {h.run}: {h.passed} / {h.cases} passed</strong>
              {h.failures.length ? <span className="meta">Failed: {h.failures.map((f) => `${f.id} (${f.got}, ${f.mode})`).join(", ")}</span> : <span className="meta">No failures.</span>}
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
          <div className="tablewrap"><table className="data"><thead><tr><th>Case</th><th>Message (synthetic)</th><th>Expected</th><th>Got</th><th>Tools the AI chose</th><th>Result</th></tr></thead>
            <tbody>{rows.map((r) => <tr key={r.id}><td><code>{r.id}</code><div className="hint">{r.group.replace(/_/g, " ")}{r.simulate ? ` · outage: ${r.simulate.join("+")}` : ""}</div></td><td>{r.message}</td><td>{r.expected?.verdict.join(" or ")}</td>
              <td>{r.got ? <>{r.got.verdict}<div className="hint">{r.got.mode}{r.got.provider ? ` · ${r.got.provider}` : ""}{r.got.declines.length ? ` · refused: ${r.got.declines.join(", ")}` : ""}</div></> : r.error}</td>
              <td className="hint">{r.got?.tools_selected.join(", ") || "none"}</td><td><span className={`tag ${r.pass ? "ok" : ""}`}>{r.pass ? "Pass" : "Fail"}</span></td></tr>)}</tbody></table></div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
