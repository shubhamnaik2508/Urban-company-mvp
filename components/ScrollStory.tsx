"use client";
// The Default Gap in three beats, told by native scroll (no hijacking): a sticky stage whose parts move with scroll progress.
// Motion rules: transform/opacity only, ease-out curves, reduced motion → three static cards. No UC logo (see DESIGN.md).
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { Check, Tool, ServiceGlyph } from "./Icons";

const BEATS = [
  { k: "1", title: "Your first Urban Company job went fine.", body: "The bathroom is clean. Nothing went wrong." },
  { k: "2", title: "Three weeks later, something else needs fixing.", body: "A dripping tap. A different kind of job, one you've never booked on Urban Company." },
  { k: "3", title: "So who do you call?", body: "You don't know what it needs, or who Urban Company would send. The local number in your phone feels safer." },
];

// All offsets stay inside [0, 1]: the first beat is visible from the start, the last stays visible to the end.
// Piecewise-linear mapping computed in JS each frame (function transforms are not hardware-accelerated, so they always apply).
const interp = (v: number, i: number[], o: number[]) => { if (v <= i[0]) return o[0]; for (let k = 1; k < i.length; k++) if (v <= i[k]) return o[k - 1] + ((v - i[k - 1]) / (i[k] - i[k - 1] || 1)) * (o[k] - o[k - 1]); return o[o.length - 1]; };
const useMap = (p: MotionValue<number>, i: number[], o: number[]) => useTransform(p, (v) => interp(v, i, o));
function useBeat(p: MotionValue<number>, a: number, b: number, edge: "first" | "middle" | "last") {
  const inp = edge === "first" ? [0, b - 0.04, b] : edge === "last" ? [a - 0.08, a, 1] : [a - 0.08, a, b - 0.04, b];
  const out = edge === "first" ? [1, 1, 0] : edge === "last" ? [0, 1, 1] : [0, 1, 1, 0];
  const opacity = useMap(p, inp, out);
  const y = useMap(p, edge === "first" ? [0, 1] : [a - 0.08, a], edge === "first" ? [0, 0] : [24, 0]);
  return { opacity, y };
}

export default function ScrollStory() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const b1 = useBeat(p, 0, 0.34, "first"), b2 = useBeat(p, 0.4, 0.66, "middle"), b3 = useBeat(p, 0.74, 1, "last");
  const cardScale = useMap(p, [0, 0.36, 0.66], [1, 1, 0.88]);
  const cardOpacity = useMap(p, [0.6, 0.7], [1, 0.35]);
  const tapX = useMap(p, [0.3, 0.42], [80, 0]);
  const tapOpacity = useMap(p, [0.3, 0.42], [0, 1]);
  const dropY = useMap(p, [0.42, 0.66], [0, 8]);
  const choiceOpacity = useMap(p, [0.66, 0.76], [0, 1]);
  const choiceY = useMap(p, [0.66, 0.76], [20, 0]);
  const bar = useTransform(p, (v) => `${Math.round(v * 100)}%`);

  if (reduce) {
    return (
      <section className="story-static" aria-label="Why Home Check exists">
        {BEATS.map((b) => <div key={b.k} className="card stack" style={{ gap: 6 }}><span className="eyebrow">{b.k} of 3</span><h2>{b.title}</h2><p className="meta">{b.body}</p></div>)}
        <a className="btn primary" href="#app">That&apos;s the moment Home Check is for</a>
      </section>
    );
  }

  return (
    <section ref={ref} className="story" aria-label="Why Home Check exists">
      <div className="story-stage">
        <div className="story-brand"><span className="wordmark">Home Check</span><span className="hint">Independent concept for Urban Company</span></div>
        <div className="story-visual" aria-hidden>
          <motion.div className="story-card" style={{ scale: cardScale, opacity: cardOpacity }}>
            <span className="thumb"><ServiceGlyph category="cleaning" /></span>
            <span className="stack" style={{ gap: 2 }}><strong>Bathroom deep cleaning</strong><span className="tag ok" style={{ width: "fit-content" }}><Check size={12} />Completed</span></span>
          </motion.div>
          <motion.div className="story-need" style={{ x: tapX, opacity: tapOpacity }}>
            <ServiceGlyph category="plumbing" size={36} />
            <motion.span className="drop" style={{ y: dropY }} />
            <span className="meta">Kitchen tap · new need</span>
          </motion.div>
          <motion.div className="story-choice" style={{ opacity: choiceOpacity, y: choiceY }}>
            <span className="pill known">The local number<br /><small>known person</small></span>
            <span className="vs">or</span>
            <span className="pill unknown"><Tool size={16} /> Urban Company<br /><small>who would come?</small></span>
          </motion.div>
        </div>
        <div className="story-copy">
          {[b1, b2, b3].map((s, i) => (
            <motion.div key={i} className="story-beat" style={s}>
              <span className="eyebrow">{i + 1} of 3</span>
              <h2>{BEATS[i].title}</h2>
              <p className="meta">{BEATS[i].body}</p>
              {i === 2 ? <a className="btn primary" href="#app" style={{ marginTop: 8, width: "fit-content" }}>That&apos;s the moment Home Check is for ↓</a> : null}
            </motion.div>
          ))}
        </div>
        <div className="story-progress" aria-hidden><motion.span style={{ width: bar }} /></div>
      </div>
    </section>
  );
}
