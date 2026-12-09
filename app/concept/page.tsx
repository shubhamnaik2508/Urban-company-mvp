import Footer from "@/components/Footer";

export const metadata = { title: "Concept: a timely check-in · Home Check" };

export default function Concept() {
  return (
    <div className="shell">
      <main className="app" style={{ maxWidth: 880, padding: "0 16px" }}>
        <div className="topbar"><h1>The check-in</h1><span className="tag ok" style={{ marginLeft: "auto", marginRight: 8 }}>In the live flow (simulated)</span></div>
        <section className="section stack">
          <p className="notice"><strong>Now in the live flow.</strong> On the Home Check page, under the completed booking, you can opt in, preview the day-18 message and open Home Check from it. Only the passage of time is simulated: a real reminder needs Urban Company&apos;s app and notification system. Opt-ins, opt-outs and opens are counted anonymously.</p>
          <p className="meta">The biggest risk for Home Check is that people never think to open it when the tap starts dripping. In the survey, most customers whose next need went elsewhere simply called someone they knew. One well-timed, opt-in message puts Home Check in front of them at the right moment, once.</p>
        </section>

        <section className="section concept-grid" aria-label="Concept screens">
          <div className="concept-phone" aria-label="Example notification">
            <span className="hint">Day 18 after a completed bathroom cleaning</span>
            <div className="concept-notif">
              <span className="eyebrow">Urban Company · Home Check</span>
              <strong>Anything else at home need attention?</strong>
              <span className="meta">Check what it needs in a minute. No booking needed.</span>
            </div>
            <span className="hint">Sent once. Never repeated for this booking.</span>
          </div>
          <div className="concept-phone" aria-label="Example opt-in setting">
            <span className="hint">Asked right after the job is marked complete</span>
            <div className="card stack" style={{ gap: 10 }}>
              <strong>One check-in after this job?</strong>
              <span className="meta">We&apos;ll send a single message in about 2–3 weeks to ask if anything else at home needs attention. That&apos;s it.</span>
              <div className="row"><span className="btn primary" aria-hidden>Yes, once</span><span className="btn secondary" aria-hidden>No thanks</span></div>
              <span className="hint">You can turn this off any time in Settings.</span>
            </div>
          </div>
        </section>

        <section className="section stack"><h2>Rules that keep it from becoming a nudge</h2>
          <ul className="meta" style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 6 }}>
            <li><strong>Opt-in only</strong>, asked once, right after a job that completed without a redo, claim or refund.</li>
            <li><strong>One message per job</strong>, between day 14 and 21, which is inside the 90-day window and after most post-job settling (for example, pest gel takes about a week).</li>
            <li>The message <strong>never names a service, price or offer</strong>. It opens Home Check, where &ldquo;nothing to book&rdquo; is a normal answer.</li>
            <li>No message if the customer has already booked again, or flagged a Home Check answer as &ldquo;suggested something I don&apos;t need&rdquo;.</li>
          </ul>
        </section>

        <section className="section stack"><h2>How we&apos;d know it works, or doesn&apos;t</h2>
          <div className="tablewrap"><table className="data"><thead><tr><th>Measure</th><th>Definition</th><th>Role</th></tr></thead><tbody>
            <tr><td>90-day completed repeat booking rate</td><td>The brief&apos;s cohort definition. Primary comparison, fixed in advance: Home Check against no entry point; the static card is a secondary comparison</td><td>Primary</td></tr>
            <tr><td>Next-need first consideration</td><td>Next needs where Urban Company was the first place the customer turned / needs reported in a day-60 poll</td><td>Leading (the Default Gap)</td></tr>
            <tr><td>Opt-in rate</td><td>Customers who say &ldquo;Yes, once&rdquo; / customers asked</td><td>Leading</td></tr>
            <tr><td>Check-ins opened</td><td>Opened / sent</td><td>Leading</td></tr>
            <tr><td>Opt-out after the message</td><td>Turned off within 7 days / sent</td><td>Guardrail (over-nudging)</td></tr>
            <tr><td>&ldquo;Didn&apos;t need this&rdquo; flags</td><td>Flags on Home Check answers opened from the check-in / answers</td><td>Guardrail</td></tr>
          </tbody></table></div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
