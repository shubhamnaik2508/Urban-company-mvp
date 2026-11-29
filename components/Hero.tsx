"use client";
// Landing hero in the layout of Urban Company's homepage: headline + a "what do you need" service card on the left,
// a photo collage on the right. Photos are AI-generated for this prototype (see README); no Urban Company assets.
import Image from "next/image";
import { TOPICS } from "./ServiceHome";
import { ServiceGlyph } from "./Icons";

export const openHomeCheck = (topicId?: string) => window.dispatchEvent(new CustomEvent("homecheck:open", { detail: { topicId } }));

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-h">
      <div className="hero-brand">
        <span className="uc-lockup" aria-label="Urban Company"><span className="uc-mark">UC</span><span className="uc-word">Urban<br />Company</span></span>
        <span className="tag demo">Concept · not an official app</span>
      </div>
      <div className="hero-grid">
        <div className="hero-left">
          <h1 id="hero-h" className="hero-h">Something at home <span className="grad">needs attention?</span></h1>
          <p className="hero-sub">Check what it needs in a minute, before you call anyone. Nothing gets booked.</p>
          <div className="hero-card">
            <h2 className="hero-card-h">What needs fixing?</h2>
            <div className="svc-grid">
              {TOPICS.map((t) => (
                <button key={t.id} className="svc-tile" onClick={() => openHomeCheck(t.id)}>
                  <span className="svc-icon" style={{ background: t.tint }}><ServiceGlyph category={t.category} size={32} /></span>
                  <span className="svc-label">{t.label}</span>
                </button>
              ))}
            </div>
            <button className="btn ghost" style={{ paddingLeft: 0 }} onClick={() => openHomeCheck()}>Not sure which? Describe it in your own words →</button>
          </div>
          <div className="hero-trust">
            <span><strong>Free</strong> to check</span><span><strong>~1 min</strong> per check</span><span><strong>0</strong> bookings made for you</span>
          </div>
        </div>
        <div className="hero-collage" aria-hidden>
          <div className="hc-a"><Image src="/img/bathroom.jpg" alt="" fill sizes="(min-width: 1024px) 280px, 45vw" priority /></div>
          <div className="hc-b"><Image src="/img/tap.jpg" alt="" fill sizes="(min-width: 1024px) 260px, 45vw" priority /></div>
          <div className="hc-c"><Image src="/img/ac.jpg" alt="" fill sizes="(min-width: 1024px) 260px, 45vw" priority /></div>
        </div>
      </div>
      <p className="hero-note">Photos are AI-generated illustrations for this independent student prototype.</p>
    </section>
  );
}
