import Link from "next/link";
import Footer from "@/components/Footer";

export const metadata = { title: "Why this exists · Home Check" };
const ENGINE = "https://urbancompany-discovery-engine.vercel.app";

const CHAIN: [string, string, string][] = [
  ["Business objective", "Increase the % of customers who complete another booking, in any category, within 90 days of a completed core-category anchor booking (InstaHelp, redos, warranty claims and refunds excluded).", "The brief"],
  ["Product outcome", "When the next need arises inside the 90 days (another home job, a salon or spa visit, a water purifier), Urban Company is a considered first option (metric node N3: \"UC is the first place the customer turns\").", "Metric tree on the discovery engine"],
  ["Research insight", "After a first job that went fine, the next need is usually a different kind of job, and it goes to a known local person. In the survey, 8 of the 10 respondents who needed something since needed a different service, all 5 confirmed non-returners took a different-category need elsewhere, and 0 of 10 non-returners blamed the previous job.", "Screener survey (19 eligible); discovery engine (3,534 public accounts)"],
  ["Customer problem (the Default Gap)", "For that new job, a new customer can't tell what it needs, whether UC does it, or who UC would send and whether that person will be any good, while their local person is a known quantity. The need leaves UC before they ever open the app.", "Problem definition, provisional"],
  ["Selected solution", "Home Check: an honest need check, reached through a one-time, opt-in day-18 check-in. It says what the job needs (including \"nothing yet\"), what to ask any provider, what Urban Company publicly promises and who it would send, in its own words. When a professional is needed, Urban Company is listed first; otherwise it isn't offered at all.", "Alternatives considered: a static card, maintenance reminders, a 'keep my professional' helper, a slot helper"],
  ["MVP functionality", "Natural-language description → safety rules → AI routes to read-only tools (booking context, service match, published cover, cited service guide, Urban Company's public promises, questions, plan) → AI verdict with cited reasons → code guards → the customer's own choice.", "This prototype"],
  ["Measurable outcome", "Production: the 90-day repeat rate itself, in an experiment against a static card and no entry point. Leading: the share of next-need episodes that start on UC; whether the decision was clear; unnecessary-service rate as a guardrail.", "Metrics plan"],
];

export default function Evidence() {
  return (
    <div className="shell">
      <main className="app" style={{ maxWidth: 880, padding: "0 16px" }}>
        <div className="topbar"><h1>Why this exists</h1></div>
        <section className="section stack">
          <p className="notice warn"><strong>Provisional.</strong> The problem definition rests on a public-data discovery engine and a 19-person screener survey. The 5–6 interviews that validate it run 30 Nov–6 Dec 2026, with the go/no-go decision on 5 Dec. If they contradict it, this product changes.</p>
          <h2>Target segment</h2>
          <p><strong>New Urban Company customers whose first booking was a home service that went fine, in the 90 days after it.</strong></p>
          <ul className="meta" style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 4 }}>
            <li><strong>First booking:</strong> the first completed booking in a month was a core home service (AC, plumbing, electrical, cleaning, pest control or RO servicing; InstaHelp excluded).</li>
            <li><strong>How it went:</strong> fine, with no redo, warranty claim or refund.</li>
            <li><strong>How new:</strong> 1–2 completed bookings on Urban Company in total.</li>
            <li><strong>When:</strong> days 1–90 after that booking, at the moment a new need comes up. That need can be any category, including a salon or spa visit or a water purifier.</li>
            <li><strong>Not in:</strong> customers whose first booking was beauty (they return for a specific person; fixing that means changing how professionals are assigned, which the brief rules out), and customers whose first job went wrong (service recovery).</li>
          </ul>
          <h2>Problem statement: the Default Gap</h2>
          <p><strong>After a first home job that went fine, new Urban Company customers often don&apos;t book again within 90 days, and nothing went wrong.</strong> The next need is usually a different kind of job. At that moment they can&apos;t tell what it needs, whether Urban Company does it, or who Urban Company would send and whether that person will be any good. The local person they already know feels safer, so they call that number, and the need leaves Urban Company before they ever open the app.</p>
          <p className="meta"><strong>How might we</strong> help a new customer, when a new need comes up, decide what it needs and whether Urban Company is the right call, without discounts, without pushing services they don&apos;t need, and without changing how professionals work?</p>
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
