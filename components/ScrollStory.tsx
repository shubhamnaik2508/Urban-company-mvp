"use client";
// The landing page IS the story: the Default Gap in five photo scenes, with the day-18 check-in as the turning point.
// Native scroll (no hijacking) with a sticky stage; one progress value drives crossfades, a slow zoom and UI overlays
// (transform/opacity only, ease-out). Headlines are black while the problem builds and turn to the purple gradient
// when Urban Company steps in. Reduced motion → a static version. Photos are AI-generated; no Urban Company assets.
import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { Check } from "./Icons";
import { openHomeCheck } from "./Hero";

const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const interp = (v: number, i: number[], o: number[]) => {
  if (v <= i[0]) return o[0];
  for (let k = 1; k < i.length; k++) if (v <= i[k]) { const t = ease((v - i[k - 1]) / (i[k] - i[k - 1] || 1)); return o[k - 1] + t * (o[k] - o[k - 1]); }
  return o[o.length - 1];
};
const useMap = (p: MotionValue<number>, i: number[], o: number[]) => useTransform(p, (v) => interp(v, i, o));

const SCENES = [
  { k: "Day 1", h: "The first job went fine.", s: "A bathroom deep clean, booked on Urban Company. Done, paid, forgotten." },
  { k: "Day 16", h: "Then the kitchen tap started dripping.", s: "A different kind of job. You've never booked a plumber on Urban Company." },
  { k: "Day 16", h: "So who do you call?", s: "The local plumber is a number you know. With Urban Company, you don't know who would come, or if he'd be any good." },
  { k: "Day 18", h: "Urban Company checks in first.", s: "One message you agreed to after the first job. It asks; it doesn't sell." },
  { k: "Home Check", h: "A clear answer in a minute.", s: "What the job needs, what to ask, and what Urban Company says about its professionals, in its own published words." },
];
const N = SCENES.length, SEG = 1 / N;
const GRAD_FROM = 3; // the turn: Urban Company steps in

function SceneText({ p, i }: { p: MotionValue<number>; i: number }) {
  const a = i * SEG, b = a + SEG, last = i === N - 1;
  const opacity = useMap(p, i === 0 ? [0, b - 0.04, b] : last ? [a - 0.03, a + 0.02, 1] : [a - 0.03, a + 0.02, b - 0.04, b], i === 0 ? [1, 1, 0] : last ? [0, 1, 1] : [0, 1, 1, 0]);
  const y = useMap(p, [a - 0.03, a + 0.02], i === 0 ? [0, 0] : [20, 0]);
  return (
    <motion.div className="ps-text" style={{ opacity, y }} aria-hidden={false}>
      <span className="ps-kicker">{SCENES[i].k}</span>
      <h2 className={`ps-h${i >= GRAD_FROM ? " grad" : ""}`}>{SCENES[i].h}</h2>
      <p className="ps-s">{SCENES[i].s}</p>
    </motion.div>
  );
}

function Brand() {
  return (
    <div className="ps-brand">
      <span className="uc-lockup" aria-label="Urban Company"><span className="uc-mark">UC</span><span className="uc-word">Urban<br />Company</span></span>
      <span className="tag demo">Concept · not an official app</span>
    </div>
  );
}

// Above the fold in both versions: the working feature in one tap. The story stays optional.
function Start() {
  return (
    <div className="ps-cta">
      <button className="btn primary" aria-haspopup="dialog" onClick={() => openHomeCheck()}>Try Home Check</button>
      <a className="btn ghost ps-skip" href="#try">Skip the story</a>
    </div>
  );
}

export default function ScrollStory() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  // photos: bathroom (scene 1) → tap (scene 2) → phone at the sink (scenes 3–5)
  const bathO = useMap(p, [0.17, 0.23], [1, 0]);
  const tapO = useMap(p, [0.17, 0.23, 0.37, 0.43], [0, 1, 1, 0]);
  const tapScale = useMap(p, [0.2, 0.42], [1, 1.14]);
  const phoneO = useMap(p, [0.37, 0.43], [0, 1]);
  // overlays
  const hintO = useMap(p, [0, 0.05], [1, 0]);
  const doneO = useMap(p, [0.02, 0.07, 0.15, 0.19], [0, 1, 1, 0]);
  const dayO = useMap(p, [0.23, 0.28, 0.36, 0.4], [0, 1, 1, 0]);
  const choiceO = useMap(p, [0.43, 0.48, 0.56, 0.6], [0, 1, 1, 0]);
  const choiceY = useMap(p, [0.43, 0.48], [16, 0]);
  const pingO = useMap(p, [0.62, 0.67, 0.77, 0.8], [0, 1, 1, 0]);
  const pingY = useMap(p, [0.62, 0.67], [-24, 0]);
  const answerO = useMap(p, [0.82, 0.87], [0, 1]);
  const answerY = useMap(p, [0.82, 0.87], [16, 0]);
  const bar = useTransform(p, (v) => `${Math.round(v * 100)}%`);

  if (reduce) {
    return (
      <section className="ps-static" aria-label="The story behind Home Check">
        <Brand />
        <Start />
        {SCENES.map((s, i) => <div key={s.h} className="stack" style={{ gap: 4 }}><span className="ps-kicker">{s.k}</span><h2 className={`ps-h${i >= GRAD_FROM ? " grad" : ""}`} style={{ fontSize: 24 }}>{s.h}</h2><p className="ps-s">{s.s}</p></div>)}
      </section>
    );
  }

  return (
    <section ref={ref} className="ps" aria-label="The story behind Home Check">
      <div className="ps-stage">
        <div className="ps-copy">
          <Brand />
          <div className="ps-texts">{SCENES.map((_, i) => <SceneText key={i} p={p} i={i} />)}</div>
          <Start />
          <motion.span className="ps-hint" style={{ opacity: hintO }} aria-hidden>Scroll to follow the story ↓</motion.span>
        </div>
        <div className="ps-frame" aria-hidden>
          <motion.div className="ps-layer" style={{ opacity: bathO }}><Image src="/img/bathroom.jpg" alt="" fill sizes="(min-width: 1024px) 520px, 92vw" priority /></motion.div>
          <motion.div className="ps-layer" style={{ opacity: tapO, scale: tapScale }}><Image src="/img/tap.jpg" alt="" fill sizes="(min-width: 1024px) 520px, 92vw" /></motion.div>
          <motion.div className="ps-layer" style={{ opacity: phoneO }}><Image src="/img/phone.jpg" alt="" fill sizes="(min-width: 1024px) 520px, 92vw" /></motion.div>
          <span className="ps-ai">AI-generated photo</span>

          <motion.div className="ps-chip ps-done" style={{ opacity: doneO }}><span className="tag ok"><Check size={12} />Completed</span><strong>Bathroom deep cleaning</strong><span className="hint">Day 1 · nothing went wrong</span></motion.div>
          <motion.div className="ps-chip ps-day" style={{ opacity: dayO }}><strong>Day 16</strong><span className="hint">Kitchen tap · a new kind of job</span></motion.div>

          <motion.div className="ps-card" style={{ opacity: choiceO, y: choiceY }}>
            <span className="eyebrow">Who to call?</span>
            <div className="ps-contact known"><strong>Local plumber</strong><span>Saved in your phone · you know him</span></div>
            <div className="ps-contact unknown"><strong>Urban Company</strong><span>Do they do taps? Who would come? Any good?</span></div>
          </motion.div>

          <motion.div className="ps-ping" style={{ opacity: pingO, y: pingY }}>
            <span className="ps-ping-app"><span className="uc-mark sm">UC</span>Urban Company · Day 18</span>
            <strong>Anything else at home acting up?</strong>
            <span className="ps-line">Check it in a minute. Nothing gets booked.</span>
          </motion.div>

          <motion.div className="ps-card" style={{ opacity: answerO, y: answerY }}>
            <span className="eyebrow">Home Check · example answer</span>
            <span className="tag" style={{ width: "fit-content" }}>Needs a plumber</span>
            <strong>Kitchen tap needs repair or part replacement</strong>
            <span className="hint">What Urban Company says about its professionals</span><span className="ps-line">Urban Company says all its plumbers are background verified.</span>
            <span className="hint">Your choice</span><span className="ps-line"><b>1.</b> Have Urban Company check it first <b>2.</b> Book it yourself <b>3.</b> Call a plumber you know</span>
          </motion.div>
          <div className="ps-progress"><motion.span style={{ width: bar }} /></div>
        </div>
      </div>
    </section>
  );
}
