"use client";
// "The Default Gap", told as a scroll-scrubbed scene. Native scroll (no hijacking): a 420vh section with a sticky stage.
// One progress value drives everything through JS-computed transforms (always applied).
// Skills: emilkowalski/skills + transitions.dev (transform/opacity only, ease-out, nothing from scale(0)),
// taste-skill (one idea per screen, < 80 words on screen, verb+object CTA, one radius scale, 44px targets).
// Reduced motion → static version. No Urban Company logo or assets: the house and phone are drawn here.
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

function Word({ p, a, b, out, w }: { p: MotionValue<number>; a: number; b: number; out?: number; w: string }) {
  const opacity = useMap(p, out ? [a, b, out - 0.03, out] : [a, b], out ? [0, 1, 1, 0] : [0, 1]);
  const y = useMap(p, [a, b], [24, 0]);
  return <motion.span style={{ opacity, y, display: "inline-block", marginRight: "0.24em" }}>{w}</motion.span>;
}
function Line({ p, text, from, to, out, accent }: { p: MotionValue<number>; text: string; from: number; to: number; out?: number; accent?: boolean }) {
  const words = text.split(" ");
  const step = (to - from) / words.length;
  return <p className={`st-h${accent ? " accent" : ""}`}>{words.map((w, i) => <Word key={i} p={p} a={from + i * step} b={from + (i + 1) * step} out={out} w={w} />)}</p>;
}

export default function ScrollStory() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });

  // camera: overview → into the kitchen → back out and dim → aside for the phone
  const camScale = useMap(p, [0, 0.22, 0.32, 0.46, 0.54, 0.74, 0.84], [0.94, 1, 1.55, 1.55, 1, 1, 0.92]);
  const camXv = useMap(p, [0.22, 0.32, 0.46, 0.54], [0, -4, -4, 0]);
  const camX = useTransform(camXv, (v) => `${v}%`);
  const camOpacity = useMap(p, [0.5, 0.58, 0.74, 0.82], [1, 0.3, 0.3, 0.12]);
  const bathGlow = useMap(p, [0.04, 0.12, 0.22, 0.3], [0, 1, 1, 0.2]);
  const tickScale = useMap(p, [0.08, 0.14], [0.8, 1]);
  const tickOpacity = useMap(p, [0.08, 0.14, 0.22, 0.28], [0, 1, 1, 0]);
  const kitchenGlow = useMap(p, [0.28, 0.36, 0.48, 0.54], [0, 1, 1, 0.2]);
  const dropOpacity = useMap(p, [0.3, 0.36, 0.5, 0.56], [0, 1, 1, 0]);
  const day = useTransform(p, (v) => `Day ${Math.max(1, Math.round(interp(v, [0.2, 0.34], [1, 21])))}`);
  const dayOpacity = useMap(p, [0, 0.04, 0.68, 0.74], [0, 1, 1, 0]);

  const leftX = useMap(p, [0.52, 0.62], [-120, 0]);
  const rightX = useMap(p, [0.52, 0.62], [120, 0]);
  const choiceOpacity = useMap(p, [0.52, 0.6, 0.74, 0.8], [0, 1, 1, 0]);
  const pull = useMap(p, [0.62, 0.7], [0, 1]);
  const localScale = useTransform(pull, (v) => 1 + 0.06 * v);
  const ucOpacity = useTransform(pull, (v) => 1 - 0.45 * v);

  const phoneY = useMap(p, [0.74, 0.86], [240, 0]);
  const phoneOpacity = useMap(p, [0.74, 0.8], [0, 1]);
  const a1 = useMap(p, [0.84, 0.88], [0, 1]);
  const a2 = useMap(p, [0.88, 0.92], [0, 1]);
  const a3 = useMap(p, [0.92, 0.96], [0, 1]);
  const ctaOpacity = useMap(p, [0.9, 0.96], [0, 1]);
  const bar = useTransform(p, (v) => `${Math.round(v * 100)}%`);

  if (reduce) {
    return (
      <section className="st-static" aria-label="Why Home Check exists">
        <p className="eyebrow">The Default Gap</p>
        <h2 className="st-static-h">The first job went fine. The next one went elsewhere.</h2>
        <ol className="meta" style={{ paddingLeft: 18, display: "grid", gap: 6 }}>
          <li>Day 1: the bathroom deep clean is done. Nothing went wrong.</li>
          <li>Day 21: the kitchen tap starts dripping, a different kind of job.</li>
          <li>The local number feels safer than a stranger you can&apos;t picture.</li>
        </ol>
        <a className="btn primary" href="#app">Try it on your home</a>
      </section>
    );
  }

  return (
    <section ref={ref} className="st" aria-label="Why Home Check exists">
      <div className="st-stage">
        <div className="st-top">
          <span className="wordmark">Urban Company <span className="wm-sep">·</span> Home Check</span><span className="tag demo">Concept</span><span className="hint st-sub">Independent student prototype, not an official app</span>
          <motion.span className="st-day" style={{ opacity: dayOpacity }}>{day}</motion.span>
        </div>
        <p className="sr-only">The first job went fine. Then the tap started dripping, a different kind of job. So who do you call? Check it first, in a minute.</p>
        <div className="st-head" aria-hidden>
          <Line p={p} text="The first job went fine." from={0} to={0.1} out={0.24} />
          <Line p={p} text="Then the tap started dripping." from={0.26} to={0.36} out={0.5} />
          <Line p={p} text="So who do you call?" from={0.52} to={0.6} out={0.76} accent />
          <Line p={p} text="Check it first. In a minute." from={0.78} to={0.86} accent />
        </div>

        <div className="st-scene" aria-hidden>
          <motion.div className="st-cam" style={{ scale: camScale, x: camX, opacity: camOpacity, transformOrigin: "84% 68%" }}>
            <svg viewBox="0 0 420 260" className="st-house">
              <path d="M20 112 L210 22 L400 112" fill="none" stroke="#0f0f0f" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
              <rect x="40" y="105" width="340" height="140" rx="12" fill="#fff" stroke="#0f0f0f" strokeWidth="4" />
              <line x1="150" y1="107" x2="150" y2="243" stroke="#0f0f0f" strokeWidth="3" />
              <line x1="270" y1="107" x2="270" y2="243" stroke="#0f0f0f" strokeWidth="3" />
              <motion.rect x="44" y="109" width="104" height="132" rx="8" fill="#e9f5ef" style={{ opacity: bathGlow }} />
              <path d="M62 200 h66 a6 6 0 0 1 6 6 v10 a12 12 0 0 1 -12 12 h-54 a12 12 0 0 1 -12 -12 v-10 a6 6 0 0 1 6 -6z" fill="#f5f5f5" stroke="#0f0f0f" strokeWidth="3" />
              <path d="M70 200 v-56 a10 10 0 0 1 20 0" fill="none" stroke="#0f0f0f" strokeWidth="3" strokeLinecap="round" />
              <rect x="176" y="196" width="70" height="26" rx="8" fill="#f5f5f5" stroke="#0f0f0f" strokeWidth="3" />
              <rect x="170" y="186" width="14" height="36" rx="6" fill="#f5f5f5" stroke="#0f0f0f" strokeWidth="3" />
              <rect x="238" y="186" width="14" height="36" rx="6" fill="#f5f5f5" stroke="#0f0f0f" strokeWidth="3" />
              <circle cx="210" cy="140" r="14" fill="none" stroke="#757575" strokeWidth="3" />
              <motion.rect x="272" y="109" width="104" height="132" rx="8" fill="#f4f0fe" style={{ opacity: kitchenGlow }} />
              <rect x="282" y="190" width="86" height="40" rx="4" fill="#f5f5f5" stroke="#0f0f0f" strokeWidth="3" />
              <path d="M318 190 v-26 h22 v8" fill="none" stroke="#0f0f0f" strokeWidth="4" strokeLinecap="round" />
              <motion.g style={{ opacity: dropOpacity }}><path className="st-drop" d="M340 180 c-4 6 -6 9 -6 12 a6 6 0 0 0 12 0 c0 -3 -2 -6 -6 -12z" fill="#0699a3" /></motion.g>
            </svg>
            <motion.span className="st-tick" style={{ opacity: tickOpacity, scale: tickScale }}><Check size={14} /> Done</motion.span>
          </motion.div>

          <motion.div className="st-choice" style={{ opacity: choiceOpacity }}>
            <motion.div className="st-contact known" style={{ x: leftX, scale: localScale }}><strong>Local plumber</strong><span>Saved in your phone</span></motion.div>
            <span className="st-or">or</span>
            <motion.div className="st-contact unknown" style={{ x: rightX, opacity: ucOpacity }}><strong>Urban Company</strong><span>Do they do taps? Who comes?</span></motion.div>
          </motion.div>

          <motion.div className="st-phone" style={{ y: phoneY, opacity: phoneOpacity }}>
            <div className="st-notch" />
            <span className="eyebrow">Home Check · example answer</span>
            <motion.div className="st-ans" style={{ opacity: a1 }}><span className="st-badge">Needs a plumber</span><strong>Kitchen tap needs repair or part replacement</strong></motion.div>
            <motion.div className="st-ans" style={{ opacity: a2 }}><span className="hint">Ask whoever you call</span><span>Is the leak from the tap or a pipe joint?</span></motion.div>
            <motion.div className="st-ans" style={{ opacity: a3 }}><span className="hint">Urban Company publishes</span><span>A 30-day guarantee on plumbing work</span></motion.div>
          </motion.div>
        </div>

        <motion.a className="btn primary st-cta" href="#app" style={{ opacity: ctaOpacity }}>Try it on your home ↓</motion.a>
        <div className="story-progress" aria-hidden><motion.span style={{ width: bar }} /></div>
      </div>
    </section>
  );
}
