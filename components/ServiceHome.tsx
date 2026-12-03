"use client";
// UC-app-style entry points into Home Check: a service grid, a spotlight banner and common-problem cards.
// Layout patterns follow Urban Company's app; content is our own (no UC photos, prices, ratings, ETAs or "Add"/booking).
import { ServiceGlyph } from "./Icons";

export type Topic = { id: string; label: string; category: string; prompt: string; tint: string };
export const TOPICS: Topic[] = [
  { id: "ac", label: "AC & Appliance Repair", category: "ac_service", prompt: "What's happening with your AC, washing machine or fridge?", tint: "#eef6f9" },
  { id: "electrician", label: "Electrician", category: "electrical", prompt: "What's the problem with the wiring, switch, fan or light?", tint: "#fdf6e3" },
  { id: "plumber", label: "Plumber", category: "plumbing", prompt: "What's leaking, blocked or not working?", tint: "#eaf4f8" },
  { id: "cleaning", label: "Cleaning", category: "cleaning", prompt: "What needs cleaning, and what does it look like now?", tint: "#f1f6ee" },
  { id: "pest", label: "Pest Control", category: "pest_control", prompt: "Which pests are you seeing, and where?", tint: "#f6f1ea" },
  { id: "ro", label: "Water Purifier", category: "water_purifier_ro", prompt: "Is something wrong with your purifier, or are you looking to buy or install one?", tint: "#eef3fb" },
  { id: "salon-women", label: "Salon for Women", category: "salon_women", prompt: "Which service do you want (facial, waxing, threading, hair colour…), and is there anything about your skin to know?", tint: "#fbeff3" },
  { id: "spa-women", label: "Spa for Women", category: "spa_women", prompt: "What should the massage help with, and are there any allergies or health conditions?", tint: "#f3eefb" },
  { id: "salon-men", label: "Salon for Men", category: "mens_grooming", prompt: "What do you need: haircut, beard, shave, facial or a massage?", tint: "#eef1f6" },
];
const PROBLEMS: { text: string; title: string; category: string; tint: string }[] = [
  { title: "AC not cooling", text: "Our AC is not cooling properly even at a low temperature", category: "ac_service", tint: "#eef6f9" },
  { title: "Tap keeps dripping", text: "Kitchen tap keeps dripping even when it is fully closed", category: "plumbing", tint: "#eaf4f8" },
  { title: "Cockroaches in the kitchen", text: "Cockroaches near the kitchen sink at night", category: "pest_control", tint: "#f6f1ea" },
  { title: "Fan humming and slow", text: "Bedroom fan makes a humming noise and runs slow", category: "electrical", tint: "#fdf6e3" },
  { title: "RO water tastes odd", text: "RO water tastes a bit salty this week", category: "water_purifier_ro", tint: "#eef3fb" },
  { title: "Washing machine noise", text: "Washing machine makes a loud knocking noise during the spin", category: "washing_machine", tint: "#eef6f9" },
  { title: "Fridge not cooling", text: "The fridge is not cooling properly since yesterday", category: "refrigerator", tint: "#eaf4f8" },
  { title: "Is a service due?", text: "Should we get the AC serviced? It works fine", category: "ac_service", tint: "#f1f6ee" },
  { title: "Facial before an event", text: "I want a facial and waxing at home before my cousin's wedding next week", category: "salon_women", tint: "#fbeff3" },];

export function ServiceGrid({ onTopic }: { onTopic: (t: Topic) => void }) {
  return (
    <section className="section" aria-labelledby="svc-h">
      <h2 id="svc-h" className="svc-title">What needs fixing?</h2>
      <div className="svc-grid">
        {TOPICS.map((t) => (
          <button key={t.id} className="svc-tile" onClick={() => onTopic(t)}>
            <span className="svc-icon" style={{ background: t.tint }}><ServiceGlyph category={t.category} size={34} /></span>
            <span className="svc-label">{t.label}</span>
          </button>
        ))}
      </div>
      <p className="hint">Tap a service to check what your problem needs. Makeup, painting and smart locks aren&apos;t covered yet.</p>
    </section>
  );
}

export function Spotlight({ onStart }: { onStart: () => void }) {
  return (
    <section className="section" aria-label="Home Check">
      <div className="spot">
        <div className="spot-copy">
          <span className="spot-kicker">Home Check</span>
          <h2 className="spot-h">Not sure what it needs? Check it first.</h2>
          <span className="meta">Free · about a minute · nothing gets booked</span>
          <button className="btn spot-btn" onClick={onStart}>Start a Home Check</button>
        </div>
        <div className="spot-art" aria-hidden>
          <span className="spot-bubble b1"><ServiceGlyph category="plumbing" size={26} /></span>
          <span className="spot-bubble b2"><ServiceGlyph category="electrical" size={26} /></span>
          <span className="spot-bubble b3"><ServiceGlyph category="ac_service" size={26} /></span>
        </div>
      </div>
    </section>
  );
}

export function CommonProblems({ onProblem }: { onProblem: (text: string) => void }) {
  return (
    <section className="section" aria-labelledby="cp-h">
      <h2 id="cp-h" className="svc-title">Common problems people check</h2>
      <div className="cp-grid">
        {PROBLEMS.map((p) => (
          <div key={p.title} className="cp-card">
            <div className="cp-art" style={{ background: p.tint }}><ServiceGlyph category={p.category} size={44} /><button className="cp-check" onClick={() => onProblem(p.text)} aria-label={`Check: ${p.title}`}>Check</button></div>
            <strong className="cp-title">{p.title}</strong>
            <span className="hint">About 1 min · no booking</span>
          </div>
        ))}
      </div>
    </section>
  );
}
