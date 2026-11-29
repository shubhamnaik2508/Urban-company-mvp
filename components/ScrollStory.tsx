"use client";
// "Why Home Check exists": the Default Gap in four photo scenes. Native scroll (no hijacking) with a sticky stage;
// one progress value drives crossfades, a slow zoom and UI overlays (transform/opacity only, ease-out).
// Headlines go black → purple gradient as the story turns from the problem to the answer.
// Reduced motion → a static version. Photos are AI-generated for this prototype; no Urban Company assets.
import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { Check } from "./Icons";

const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const interp = (v: number, i: number[], o: number[]) => {
  if (v <= i[0]) return o[0];
  for (let k = 1; k < i.length; k++) if (v <= i[k]) { const t = ease((v - i[k - 1]) / (i[k] - i[k - 1] || 1)); return o[k - 1] + t * (o[k] - o[k - 1]); }
  return o[o.length - 1];
};
const useMap = (p: MotionValue<number>, i: number[], o: number[]) => useTransform(p, (v) => interp(v, i, o));

const SCENES = [
  { k: "Day 1", h: "The first job went fine.", s: "The bathroom deep clean is done. Nothing went wrong." },
  { k: "Day 21", h: "Then the kitchen tap started dripping.", s: "A different kind of job, one this household has never booked on Urban Company." },
  { k: "Day 21", h: "So who do you call?", s: "They don't know what it needs, or who Urban Company would send. The local number feels safer." },
  { k: "With Home Check", h: "Check it first. In a minute.", s: "What it needs, what to ask anyone you call, and what Urban Company publishes for that service." },
];

function SceneText({ p, i }: { p: MotionValue<number>; i: number }) {
  const a = i * 0.25, b = a + 0.25;
  const opacity = useMap(p, i === 0 ? [0, b - 0.05, b] : i === 3 ? [a - 0.04, a + 0.02, 1] : [a - 0.04, a + 0.02, b - 0.05, b], i === 0 ? [1, 1, 0] : i === 3 ? [0, 1, 1] : [0, 1, 1, 0]);
  const y = useMap(p, [a - 0.04, a + 0.02], i === 0 ? [0, 0] : [20, 0]);
  return (
    <motion.div className="ps-text" style={{ opacity, y }}>
      <span className="ps-kicker">{SCENES[i].k}</span>
      <h2 className={`ps-h${i >= 2 ? " grad" : ""}`}>{SCENES[i].h}</h2>
      <p className="ps-s">{SCENES[i].s}</p>
      {i === 3 ? <a className="btn primary" href="#app" style={{ width: "fit-content", marginTop: 8 }}>Try Home Check</a> : null}
    </motion.div>
  );
}

export default function ScrollStory() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const bathO = useMap(p, [0.2, 0.27], [1, 0]);
  const tapO = useMap(p, [0.2, 0.27, 0.47, 0.53], [0, 1, 1, 0]);
  const tapScale = useMap(p, [0.22, 0.5], [1, 1.14]);
  const phoneO = useMap(p, [0.47, 0.53], [0, 1]);
  const doneO = useMap(p, [0.02, 0.08, 0.2, 0.25], [0, 1, 1, 0]);
  const dayO = useMap(p, [0.25, 0.31, 0.47, 0.52], [0, 1, 1, 0]);
  const choiceO = useMap(p, [0.52, 0.58, 0.72, 0.76], [0, 1, 1, 0]);
  const choiceY = useMap(p, [0.52, 0.58], [16, 0]);
  const answerO = useMap(p, [0.76, 0.82], [0, 1]);
  const answerY = useMap(p, [0.76, 0.82], [16, 0]);
  const bar = useTransform(p, (v) => `${Math.round(v * 100)}%`);

  if (reduce) {
    return (
      <section className="ps-static" aria-label="Why Home Check exists">
        {SCENES.map((s, i) => <div key={s.h} className="stack" style={{ gap: 4 }}><span className="ps-kicker">{s.k}</span><h2 className={`ps-h${i >= 2 ? " grad" : ""}`} style={{ fontSize: 24 }}>{s.h}</h2><p className="ps-s">{s.s}</p></div>)}
      </section>
    );
  }

  return (
    <section ref={ref} className="ps" aria-label="Why Home Check exists">
      <div className="ps-stage">
        <div className="ps-copy">
          <span className="eyebrow">Why Home Check exists</span>
          <div className="ps-texts">{[0, 1, 2, 3].map((i) => <SceneText key={i} p={p} i={i} />)}</div>
        </div>
        <div className="ps-frame" aria-hidden>
          <motion.div className="ps-layer" style={{ opacity: bathO }}><Image src="/img/bathroom.jpg" alt="" fill sizes="(min-width: 1024px) 520px, 92vw" /></motion.div>
          <motion.div className="ps-layer" style={{ opacity: tapO, scale: tapScale }}><Image src="/img/tap.jpg" alt="" fill sizes="(min-width: 1024px) 520px, 92vw" /></motion.div>
          <motion.div className="ps-layer" style={{ opacity: phoneO }}><Image src="/img/phone.jpg" alt="" fill sizes="(min-width: 1024px) 520px, 92vw" /></motion.div>

          <motion.div className="ps-chip ps-done" style={{ opacity: doneO }}><span className="tag ok"><Check size={12} />Completed</span><strong>Bathroom deep cleaning</strong><span className="hint">Day 1 · nothing went wrong</span></motion.div>
          <motion.div className="ps-chip ps-day" style={{ opacity: dayO }}><strong>Day 21</strong><span className="hint">Kitchen tap · new problem</span></motion.div>
          <motion.div className="ps-card" style={{ opacity: choiceO, y: choiceY }}>
            <span className="eyebrow">Who to call?</span>
            <div className="ps-contact known"><strong>Local plumber</strong><span>Saved in your phone · you know him</span></div>
            <div className="ps-contact unknown"><strong>Urban Company</strong><span>Do they do taps? Who would come?</span></div>
          </motion.div>
          <motion.div className="ps-card" style={{ opacity: answerO, y: answerY }}>
            <span className="eyebrow">Home Check · example answer</span>
            <span className="tag" style={{ width: "fit-content" }}>Needs a plumber</span>
            <strong>Kitchen tap needs repair or part replacement</strong>
            <span className="hint">Ask whoever you call</span><span className="ps-line">Is the leak from the tap or a pipe joint?</span>
            <span className="hint">Urban Company publishes</span><span className="ps-line">A 30-day guarantee on plumbing work</span>
          </motion.div>
          <div className="ps-progress"><motion.span style={{ width: bar }} /></div>
        </div>
      </div>
    </section>
  );
}
