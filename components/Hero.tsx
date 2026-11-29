"use client";
// The story's last chapter, "Your turn": the day-18 check-in is the main way in (it reaches the customer before the
// local number does), with the service grid as the second way in. The check-in here is SIMULATED (no messages are sent).
import { useState } from "react";
import { TOPICS } from "./ServiceHome";
import { ServiceGlyph } from "./Icons";

export const openHomeCheck = (topicId?: string, via?: "checkin") => window.dispatchEvent(new CustomEvent("homecheck:open", { detail: { topicId, via } }));

export default function Hero() {
  const [allGood, setAllGood] = useState(false);
  return (
    <section className="hero" id="try" aria-labelledby="hero-h">
      <div className="hero-grid">
        <div className="hero-head">
          <span className="ps-kicker">Your turn</span>
          <h2 id="hero-h" className="hero-h">Something at home <span className="grad">needs attention?</span></h2>
          <p className="hero-sub">Start where a real customer would: the day-18 check-in. Or pick what you need, from repairs to a salon visit. Nothing gets booked.</p>
        </div>
        <CheckIn allGood={allGood} onAllGood={() => setAllGood(true)} />
        <div className="hero-pick">
          <div className="hero-card">
            <h3 className="hero-card-h">What are you looking for?</h3>
            <div className="svc-grid">
              {TOPICS.map((t) => (
                <button key={t.id} className="svc-tile" onClick={() => openHomeCheck(t.id)}>
                  <span className="svc-icon" style={{ background: t.tint }}><ServiceGlyph category={t.category} size={32} /></span>
                  <span className="svc-label">{t.label}</span>
                </button>
              ))}
            </div>
            <button className="btn ghost" style={{ paddingLeft: 0 }} onClick={() => openHomeCheck()}>Not sure which? Describe it in your own words →</button>
            <p className="hint" style={{ marginBottom: 8 }}>Makeup, painting and smart locks aren&apos;t covered yet.</p>
          </div>
          <div className="hero-trust">
            <span><strong>Free</strong> to check</span><span><strong>~1 min</strong> per check</span><span><strong>0</strong> bookings made for you</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function CheckIn({ allGood, onAllGood }: { allGood: boolean; onAllGood: () => void }) {
  return (
    <div className="ci-wrap">
      <span className="eyebrow">Day 18 after your first booking</span>
      <div className="ci-phone" role="group" aria-label="Simulated check-in message">
        <div className="ci-msg">
          <span className="ps-ping-app"><span className="uc-mark sm">UC</span>Urban Company · now</span>
          <strong className="ci-q">Anything else at home acting up?</strong>
          <span className="meta">It&apos;s been 18 days since your bathroom deep cleaning. If something new has come up, check what it needs in a minute. Nothing gets booked.</span>
          {allGood ? (
            <p className="ci-done" role="status">Got it. No more messages about this job.</p>
          ) : (
            <div className="row" style={{ flexWrap: "wrap" }}>
              <button className="btn primary" onClick={() => openHomeCheck(undefined, "checkin")}>Check something</button>
              <button className="btn secondary" onClick={onAllGood}>All good</button>
            </div>
          )}
        </div>
      </div>
      <p className="hint">Simulated. In the real app this is one message, sent only if the customer said yes after the first job. It never names a service or a price.</p>
    </div>
  );
}
