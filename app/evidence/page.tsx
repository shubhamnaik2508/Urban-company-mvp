import Link from "next/link";
import Footer from "@/components/Footer";

export const metadata = { title: "Why this exists · Home Check" };
const ENGINE = "https://urbancompany-discovery-engine.vercel.app";

const CHAIN: [string, string, string][] = [
  ["Business objective", "Increase the % of customers who complete another booking, in any category, within 90 days of a completed core-category anchor booking (InstaHelp, redos, warranty claims and refunds excluded).", "The brief"],
  ["Product outcome", "When the next need arises inside the 90 days (another home job, a salon or spa visit, a water purifier), Urban Company is a considered first option (metric node N3: \"UC is the first place the customer turns\").", "Metric tree on the discovery engine"],
  ["Research insight", "After a first job that went fine, the next need is usually a different kind of job, and when the customer isn't sure what it needs, it goes to a known local person. In the survey, of the 10 respondents whose first booking was a home service and who needed something since, 8 needed a different kind of job, and 0 of 10 non-returners blamed the previous job. In the interviews, all 5 next needs were a different kind of job; both needs that were clear started on Urban Company, and all 4 that weren't went to someone local.", "5 interviews (30 Nov–3 Dec); screener survey (19 eligible); discovery engine (3,534 public accounts)"],
  ["Customer problem (the Default Gap)", "For that new job, a new customer can't tell what exactly it needs, whether UC handles that job, or who would arrive and whether they'd be any good, while their local person is a known quantity and easier to reach. The need leaves UC before they ever open the app. Not for urgent, simple jobs where they already know whom to call: there, speed decides.", "Problem definition, revised after the interviews"],
  ["Selected solution", "Home Check: an honest need check, reached through a one-time, opt-in day-18 check-in. It says what the job needs (including \"nothing yet\"), what to ask any provider, what Urban Company publicly promises and what it says about its professionals, in its own words (Home Check can't tell who will be assigned or vouch for their work). When a professional is needed, Urban Company is listed first; otherwise it isn't offered at all.", "Alternatives considered: a static card, maintenance reminders, a 'keep my professional' helper, a slot helper"],
  ["MVP functionality", "Natural-language description → safety rules → AI routes to read-only tools (booking context, service match, published cover, cited service guide, Urban Company's public promises, questions, plan) → AI verdict with cited reasons → code guards → the customer's own choice.", "This prototype"],
  ["Measurable outcome", "Production: the 90-day completed repeat booking rate itself; the primary comparison is Home Check against no entry point, with a static card as a secondary arm. Leading: next-need first consideration (needs where UC was the first place the customer turned); whether the decision was clear; unnecessary-service rate as a guardrail.", "Metrics plan"],
];

// Need episodes from the Fellow's 5 interviews (30 Nov–3 Dec 2026). Paraphrased; codes only, no names or occupations.
const EPISODES: [string, string, string, string, string][] = [
  ["P1", "Bathroom tap leaking, ~1 month after AC servicing", "Plumbing, yes. The exact repair, no", "Their regular local plumber", "A saved number is less effort; with Urban Company it could be someone new"],
  ["P2", "Washing machine noise, after bathroom cleaning", "No: servicing or repair?", "A technician a neighbour recommended", "Thought of Urban Company for cleaning and salon, not appliances; unsure it handles their brand"],
  ["P3", "Install lights, after a fridge repair", "Yes", "Urban Company", "New to the city, no local contacts yet"],
  ["P4", "AC servicing, ~4 weeks after pest control", "Yes", "Urban Company", "Uses Urban Company for clearly defined, specialised jobs"],
  ["P4", "A leaking pipe, later", "No", "The building plumber", "Knows the building; for small urgent repairs, the building person comes first"],
  ["P5", "Ceiling fan stopped, ~6 weeks after plumbing", "Electrician, yes. The fault, no", "A local electrician used once before", "Speed: he was available quickly"],
];

export default function Evidence() {
  return (
    <div className="shell">
      <main className="app" style={{ maxWidth: 880, padding: "0 16px" }}>
        <div className="topbar"><h1>Why this exists</h1></div>
        <section className="section stack">
          <p className="notice"><strong>Checked in interviews (30 Nov–3 Dec 2026).</strong> The problem definition rests on a public-data discovery engine, a 19-person screener survey and 5 need-episode interviews. The interviews passed the decision gate written before them and narrowed the problem: it holds when the customer isn&apos;t sure what the job needs, not for urgent, simple jobs. Five interviews show a pattern, not how common it is.</p>
          <h2>Target segment</h2>
          <p><strong>New Urban Company customers whose first booking was a home service that went fine, in the 90 days after it.</strong></p>
          <ul className="meta" style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 4 }}>
            <li><strong>First booking:</strong> the first completed booking in a month was a core home service (AC, plumbing, electrical, cleaning, pest control, appliance repair or RO servicing; InstaHelp excluded).</li>
            <li><strong>How it went:</strong> fine, with no redo, warranty claim or refund.</li>
            <li><strong>How new:</strong> 1–2 completed bookings on Urban Company in total.</li>
            <li><strong>When:</strong> days 1–90 after that booking, at the moment a new need comes up. That need can be any category, including a salon or spa visit or a water purifier.</li>
            <li><strong>Not in:</strong> customers whose first booking was beauty (they return for a specific person; fixing that means changing how professionals are assigned, which the brief rules out), and customers whose first job went wrong (service recovery).</li>
          </ul>
          <h2>Problem statement: the Default Gap</h2>
          <p><strong>After a first home service that went fine, new Urban Company customers often don&apos;t book again within 90 days, though nothing went wrong.</strong> The next need is usually a different kind of job. When they can&apos;t tell what exactly it needs, whether Urban Company handles that job, or who would arrive and whether they&apos;d be any good, the local person they already know feels safer and easier, so they call that number. The need leaves Urban Company before they ever open the app.</p>
          <p className="meta"><strong>Where it doesn&apos;t apply:</strong> urgent, simple jobs where the customer already knows whom to call. There, speed decides, and an information tool won&apos;t change that.</p>
          <p className="meta"><strong>How might we</strong> help a new customer, when a new need comes up, decide what it needs and whether Urban Company is the right call, without discounts, without pushing services they don&apos;t need, and without changing how professionals work?</p>
        </section>
        <section className="section stack"><h2>What the interviews found</h2>
          <p className="meta">Five customers whose first Urban Company job went fine (4–5 out of 5), each with a full 90-day window: 3 didn&apos;t return, 2 did. All live in metro cities and are aged 27–32. Answers are paraphrased.</p>
          <div className="tablewrap"><table className="data"><thead><tr><th>Who</th><th>Next need</th><th>Clear what it needed?</th><th>Where it went</th><th>Why</th></tr></thead><tbody>{EPISODES.map(([p, need, clear, went, why], i) => <tr key={i}><td><strong>{p}</strong></td><td>{need}</td><td>{clear}</td><td>{went}</td><td className="hint">{why}</td></tr>)}</tbody></table></div>
          <ul className="meta" style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 6 }}>
            <li><strong>Every next need was a different kind of job</strong> from the first one (5 of 5).</li>
            <li><strong>Both clear needs started on Urban Company; all four unclear ones went to someone local.</strong> Six episodes is a pattern to test, not a rate.</li>
            <li><strong>Decision gate, written before the interviews:</strong> &ldquo;the later need went to a person they already knew&rdquo; needed 3 interviews and got 3 (P1, P4, P5). &ldquo;Doubt about the first job&rdquo; got 0. So the next-need check stays the product.</li>
            <li><strong>What it changed:</strong> the problem now says &ldquo;what <em>exactly</em> it needs&rdquo; (most knew the trade, not the repair) and &ldquo;whether Urban Company handles <em>that</em> job&rdquo;. It also names its limit: P5 chose speed, so urgent, simple jobs are out. Appliance repair joined the segment.</li>
            <li><strong>What it added:</strong> washing machines and fridges, because P2&apos;s washing machine had no answer before. Home Check now says whether Urban Company handles that job for any brand, in Urban Company&apos;s own words.</li>
            <li><strong>Still open:</strong> P1 and P5 wanted the likely cost, which Home Check doesn&apos;t show (it won&apos;t invent prices).</li>
          </ul>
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
            <li><Link href="/eval">How the AI was tested</Link>: 76 automated cases, run history and the tool registry.</li>
          </ul>
        </section>
      </main>
      <Footer />
    </div>
  );
}
