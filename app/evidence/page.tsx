import Link from "next/link";
import Footer from "@/components/Footer";

export const metadata = { title: "Why this exists · Home Check" };
const ENGINE = "https://urbancompany-discovery-engine.vercel.app";

const CHAIN: [string, string, string][] = [
  ["Business objective", "Increase the % of customers who complete another booking, in any category, within 90 days of a completed core-category anchor booking (InstaHelp, redos, warranty claims and refunds excluded).", "The brief"],
  ["Product outcome", "When the next home need arises inside the 90 days, Urban Company is a considered first option (metric node N3: \"UC is the first place the customer turns\").", "Metric tree on the discovery engine"],
  ["Research insight", "After a first job that went fine, the next need is usually a different kind of job, and it goes to a known local person. In the survey, 8 of the 10 respondents who needed something since needed a different service, all 5 confirmed non-returners took a different-category need elsewhere, and 0 of 10 non-returners blamed the previous job.", "Screener survey (19 eligible); discovery engine (3,534 public accounts)"],
  ["Customer problem (the Default Gap)", "For that new job, a new customer doesn't know what it needs, whether UC does it, who UC would send or whether they'd be skilled, while their local person is a known quantity.", "Problem definition, provisional"],
  ["Selected solution", "Home Check: an honest need check at the moment of a new need. It says what the job needs (including \"nothing yet\"), what to ask any provider, and what Urban Company publicly promises for that service, so UC becomes a fair, considered option.", "Alternatives considered: a static card, maintenance reminders, a 'keep my professional' helper, a slot helper"],
  ["MVP functionality", "Natural-language description → safety rules → AI routes to read-only tools (booking context, service match, published cover, cited service guide, Urban Company's public promises, questions, plan) → AI verdict with cited reasons → code guards → the customer's own choice.", "This prototype"],
  ["Measurable outcome", "Production: the 90-day repeat rate itself, in an experiment against a static card and no entry point. Leading: the share of next-need episodes that start on UC; whether the decision was clear; unnecessary-service rate as a guardrail.", "Metrics plan"],
];

export default function Evidence() {
  return (
    <div className="shell">
      <main className="app" style={{ maxWidth: 880, padding: "0 16px" }}>
        <div className="topbar"><h1>Why this exists</h1></div>
        <section className="section stack">
          <p className="notice warn"><strong>Provisional.</strong> The problem definition rests on a public-data discovery engine and a 19-person screener survey. The 5–6 interviews that validate it are scheduled for 30 Nov–6 Dec 2026. If they contradict it, this product changes.</p>
          <h2>Target segment</h2>
          <p>Customers whose <strong>first completed booking in a month was a core home service</strong> (repair, maintenance or cleaning; InstaHelp excluded) that <strong>ended without a redo, warranty claim or refund</strong>, who are <strong>new to Urban Company (1–2 bookings)</strong>, in the <strong>90 days after that booking</strong>.</p>
          <h2>Problem statement: the Default Gap</h2>
          <p>In the 90 days after a first job that went fine, a new customer&apos;s next home need is usually a different kind of job, one they have never booked on Urban Company. For that job they don&apos;t know whether Urban Company does it, who it would send or whether that person will be skilled, and they can&apos;t easily judge what the job needs. Their local person is a known quantity. So they call the number already in their phone, and the 90 days run out without a second booking, even though nothing went wrong.</p>
        </section>
        <section className="section stack"><h2>From the business metric to this feature</h2>
          <div className="tablewrap"><table className="data"><thead><tr><th>Step</th><th>What it says</th><th>Evidence</th></tr></thead><tbody>{CHAIN.map(([a, b, c]) => <tr key={a}><td><strong>{a}</strong></td><td>{b}</td><td className="hint">{c}</td></tr>)}</tbody></table></div>
        </section>
        <section className="section stack"><h2>Why AI, and not a static checklist</h2>
          <ul className="meta" style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 6 }}>
            <li>People describe problems in their own words (&ldquo;fan hums and is slow&rdquo;), not as service categories. The AI maps that to the right service and asks one question when it can&apos;t.</li>
            <li>The same words mean different things in context: water from an AC is normal outside and a fault inside; cockroaches 4 days after gel are expected, two weeks with no treatment are not. The AI weighs the description against cited facts and the last booking.</li>
            <li>It chooses only the tools it needs, and Urban Company&apos;s promises are never shown when no service is needed. The tested comparison arm is a static card, which can&apos;t do either.</li>
          </ul>
        </section>
        <section className="section stack"><h2>Where the evidence lives</h2>
          <ul className="meta" style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 6 }}>
            <li><a href={ENGINE} target="_blank" rel="noreferrer noopener">Discovery engine</a>: 3,534 coded public accounts; <a href={`${ENGINE}/returners`} target="_blank" rel="noreferrer noopener">returners vs not</a>; <a href={`${ENGINE}/beauty`} target="_blank" rel="noreferrer noopener">loyalty to the person</a>.</li>
            <li><Link href="/concept">Next: a timely check-in (concept)</Link>: how customers would find Home Check at the moment of need, with over-nudging guardrails.</li>
            <li><Link href="/eval">How the AI was tested</Link>: 43 automated cases, run history and the tool registry.</li>
          </ul>
        </section>
      </main>
      <Footer />
    </div>
  );
}
