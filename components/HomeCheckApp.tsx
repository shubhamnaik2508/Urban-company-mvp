"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { CheckResult, TraceStep } from "@/lib/agent/run";
import type { CheckupCard } from "@/lib/agent/tools";
import type { Household } from "@/lib/demo";
import { Check, Clock, Tool, Warn, Help, Close, External, Copy, Camera, Mic, ServiceGlyph, Chevron } from "./Icons";
import { Home as HomeIcon } from "./Icons";
import { Spotlight, CommonProblems, TOPICS, type Topic } from "./ServiceHome";
import { romanizeHindi } from "@/lib/romanize";
import { pickGuess, tidyEnglish, VOICE_PHRASES } from "@/lib/voice";

type CatOpt = { id: string; label: string };
type Status = { aiEnabled: boolean; store: string; providers: { gemini: boolean; groq: boolean } } | null;
const EASE = [0.22, 1, 0.36, 1] as const;

const STEP_LABEL: Record<string, string> = {
  scrub_personal_details: "Removed personal details", safety_check: "Checked for safety warnings", decline_action: "Noted what Home Check can't do",
  understand_and_choose_tools: "Understood the problem", get_booking_context: "Looked at your last booking", match_service: "Matched it to a service",
  check_warranty_window: "Checked your last booking's cover", lookup_service_guide: "Looked up what's normal and what isn't", lookup_uc_promises: "Looked up what Urban Company publishes",
  build_questions: "Prepared questions to ask", decide_and_explain: "Decided what it needs", plan_next_step: "Listed your options", guards: "Checked the answer against the rules", fallback: "Used basic guidance",
};
const VERDICT: Record<string, { label: string; Icon: (p: { size?: number }) => React.ReactNode }> = {
  no_service_needed: { label: "No service needed", Icon: Check }, wait_and_check: { label: "Wait and check", Icon: Clock }, needs_professional: { label: "Needs a professional", Icon: Tool },
  urgent_safety: { label: "Safety first", Icon: Warn }, need_more_info: { label: "Need a bit more detail", Icon: Help }, out_of_scope: { label: "Not something Home Check covers", Icon: Help },
};

// Shrinks a photo on the device before upload: max 1024px, JPEG, under ~650 KB. Nothing is stored anywhere.
async function compressPhoto(file: File): Promise<{ mime: "image/jpeg"; data: string; preview: string }> {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1024 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas"); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  let q = 0.82, url = c.toDataURL("image/jpeg", q);
  while (url.length > 880000 && q > 0.4) { q -= 0.12; url = c.toDataURL("image/jpeg", q); }
  if (url.length > 880000) throw new Error("too large");
  return { mime: "image/jpeg", data: url.split(",")[1], preview: url };
}
const track = (name: string) => { try { fetch("/api/event", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name }), keepalive: true }); } catch { /* analytics is optional */ } };
const fmt = (iso: string) => new Date(iso + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" });

export default function HomeCheckApp({ households, categories }: { households: Household[]; categories: CatOpt[] }) {
  const reduce = useReducedMotion();
  const [hid, setHid] = useState<string>(households[0].id);
  const [custom, setCustom] = useState<{ category: string; completedOn: string }>({ category: "", completedOn: "" });
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<"describe" | "working" | "result">("describe");
  const [text, setText] = useState("");
  const [steps, setSteps] = useState<TraceStep[]>([]);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [usage, setUsage] = useState<{ remainingToday?: number; limited?: string; message?: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [consider, setConsider] = useState<string | null>(null); // "Would you consider Urban Company for this job?" (only when a professional is needed)
  const [answer, setAnswer] = useState("");
  const [provider, setProvider] = useState<"gemini" | "groq">("gemini");
  const [status, setStatus] = useState<Status>(null);
  const [copied, setCopied] = useState(false);
  const [photo, setPhoto] = useState<{ mime: "image/jpeg"; data: string; preview: string } | null>(null);
  const [photoErr, setPhotoErr] = useState<string | null>(null);
  const [lang, setLang] = useState<"en" | "hinglish">("en");
  const [voiceOk, setVoiceOk] = useState(false);
  const [listening, setListening] = useState<"off" | "starting" | "on">("off");
  const [voiceErr, setVoiceErr] = useState<string | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recRef = useRef<any>(null);
  // keep: the person hasn't tapped stop yet. local: languages the browser can recognise on the device (faster, audio stays on the phone).
  // edited: the person changed the text while it was listening, so later results must not overwrite their fix.
  const voice = useRef({ keep: false, since: 0, silent: 0, quick: 0, heard: false, edited: false, noPhrases: false, local: {} as Record<string, boolean> });
  const langRef = useRef(lang);
  useEffect(() => {
    const w = window as unknown as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    setVoiceOk(!!SR);
    // Newer Chrome can recognise speech on the device. Use it only for a language that is already installed; never download one.
    if (SR && typeof SR.available === "function") for (const l of ["en-IN", "hi-IN"]) Promise.resolve(SR.available({ langs: [l], processLocally: true })).then((s: string) => { voice.current.local[l] = s === "available"; }).catch(() => {});
    return () => { voice.current.keep = false; try { recRef.current?.abort(); } catch { /* already stopped */ } };
  }, []);
  // Switching language while listening carries on listening in the new language.
  useEffect(() => { langRef.current = lang; if (voice.current.keep) try { recRef.current?.stop(); } catch { /* restarts on end */ } }, [lang]);
  const VOICE_ERR: Record<string, string> = {
    "not-allowed": "Microphone access is blocked. Allow the microphone for this site in your browser settings, then try again.",
    "service-not-allowed": "Microphone access is blocked. Allow the microphone for this site in your browser settings, then try again.",
    "no-speech": "Didn't catch anything. Tap Speak instead and start talking.",
    "audio-capture": "No microphone was found on this device.",
    network: "Voice needs an internet connection to your browser's speech service.",
  };
  function stopVoice() { voice.current.keep = false; try { recRef.current?.stop(); } catch { setListening("off"); } }
  // One recognition session. The browser ends a session after a long pause or about a minute; while the person
  // hasn't tapped stop, a new one starts straight away, so it keeps listening (it gives up after ~15 s of silence).
  function listen(local = true) {
    const w = window as unknown as Record<string, new () => any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition; if (!SR) return;
    const v = voice.current;
    const l = langRef.current === "hinglish" ? "hi-IN" : "en-IN";
    const rec = new SR(); recRef.current = rec;
    // Up to 5 guesses per phrase: the one naming more home-service words is kept (see lib/voice.js).
    rec.lang = l; rec.interimResults = true; rec.continuous = true; rec.maxAlternatives = 5;
    const onDevice = local && !!v.local[l]; if (onDevice) rec.processLocally = true;
    // On-device recognition in newer Chrome also takes phrase hints for words it should favour.
    const Phrase = (window as unknown as Record<string, new (p: string, boost: number) => unknown>).SpeechRecognitionPhrase;
    if (onDevice && !v.noPhrases && typeof Phrase === "function") try { rec.phrases = VOICE_PHRASES.map((p) => new Phrase(p, 2)); } catch { /* hints are optional */ }
    const box = textRef.current?.value.trim() ?? "";
    const base = box ? box + " " : "";
    const began = Date.now(); let fellBack = false, heardHere = false;
    rec.onaudiostart = () => setListening("on");
    rec.onresult = (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => {
      if (v.edited) return;
      const parts: string[] = [];
      for (let i = 0; i < e.results.length; i++) {
        const s = pickGuess(e.results[i], l === "hi-IN").trim(); if (!s) continue;
        const prev = parts[parts.length - 1];
        // Some Android versions repeat the earlier words at the start of each new result.
        if (prev && s.toLowerCase().startsWith(prev.toLowerCase())) parts[parts.length - 1] = s; else parts.push(s);
      }
      // Hindi comes back in Devanagari; Home Check's Hinglish is written in Roman letters.
      const said = l === "hi-IN" ? romanizeHindi(parts.join(" ")) : tidyEnglish(parts.join(" "));
      if (said) { heardHere = true; v.heard = true; v.silent = 0; }
      setText((base + said).slice(0, 600));
    };
    rec.onerror = (e: { error?: string }) => {
      const code = e.error ?? "";
      if (code === "aborted") return;
      if (code === "no-speech") { v.silent++; return; }
      if (onDevice && code === "phrases-not-supported") { fellBack = true; v.noPhrases = true; return; }
      if (onDevice && (code === "language-not-supported" || code === "service-not-allowed")) { fellBack = true; v.local[l] = false; return; }
      v.keep = false; setVoiceErr(VOICE_ERR[code] ?? "Voice didn't work in this browser. Please type instead.");
    };
    rec.onend = () => {
      if (recRef.current !== rec) return;
      if (v.keep && fellBack) { listen(); return; }
      v.quick = !heardHere && Date.now() - began < 1000 ? v.quick + 1 : 0;
      const full = (textRef.current?.value.length ?? 0) >= 600;
      if (v.keep && !full && v.silent < 2 && v.quick < 3 && Date.now() - v.since < 5 * 60_000) { listen(); return; }
      if (v.keep && !v.heard) setVoiceErr(VOICE_ERR["no-speech"]);
      v.keep = false; setListening("off");
    };
    try { rec.start(); } catch { v.keep = false; setListening("off"); setVoiceErr("Voice couldn't start. Please type instead."); }
  }
  function toggleVoice() {
    setVoiceErr(null);
    if (voice.current.keep) { stopVoice(); return; }
    Object.assign(voice.current, { keep: true, since: Date.now(), silent: 0, quick: 0, heard: false, edited: false });
    setListening("starting"); listen();
  }
  const fileRef = useRef<HTMLInputElement>(null);
  async function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; e.target.value = ""; setPhotoErr(null);
    if (!file) return;
    if (!file.type.startsWith("image/")) { setPhotoErr("Please choose a photo."); return; }
    try { setPhoto(await compressPhoto(file)); } catch { setPhotoErr("Couldn't read this photo. Try a JPEG or PNG."); }
  }
  const textRef = useRef<HTMLTextAreaElement>(null);
  const openerRef = useRef<HTMLElement | null>(null); // whatever opened the sheet gets focus back when it closes
  const h = households.find((x) => x.id === hid) ?? null;
  // Check-in (opt-in, once per job). Saved only on this device. The day-18 message is SIMULATED in the prototype.
  const CHECKIN_DAY = 18;
  const [checkin, setCheckin] = useState<"unset" | "yes" | "no">("unset");
  const [notif, setNotif] = useState(false);
  const [fromCheckin, setFromCheckin] = useState(false);
  const [topic, setTopic] = useState<Topic | null>(null);
  // The landing hero opens Home Check through a window event (it lives outside this component).
  useEffect(() => {
    const onOpen = (e: Event) => {
      const d = (e as CustomEvent<{ topicId?: string; via?: "checkin" }>).detail;
      if (d?.via === "checkin") { track("checkin_opened"); start(true); return; }
      startWith({ topic: TOPICS.find((t) => t.id === d?.topicId) ?? null });
    };
    window.addEventListener("homecheck:open", onOpen);
    return () => window.removeEventListener("homecheck:open", onOpen);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const ckKey = `homecheck.checkin.${hid}`;
  useEffect(() => { try { const v = localStorage.getItem(ckKey); setCheckin(v === "yes" || v === "no" ? v : "unset"); } catch { setCheckin("unset"); } setNotif(false); }, [ckKey]);
  const saveCheckin = (v: "unset" | "yes" | "no", ev?: string) => { setCheckin(v); try { if (v === "unset") localStorage.removeItem(ckKey); else localStorage.setItem(ckKey, v); } catch { /* storage blocked: the choice still applies for this visit */ } if (ev) track(ev); };
  const checkinDate = h ? new Date(Date.now() + (CHECKIN_DAY - h.anchor.daysAgo) * 86400000).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : null;

  // Saved shortcut (opt-in): pins Home Check under "Your home" so the next need can start here. Prototype only:
  // kept in this browser's localStorage, no account, nothing sent (the two events are anonymous counts).
  const SHORTCUT_KEY = "homecheck.shortcut";
  const [shortcut, setShortcut] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  useEffect(() => { try { setShortcut(localStorage.getItem(SHORTCUT_KEY) === "saved"); } catch { /* storage blocked */ } }, []);
  const saveShortcut = (on: boolean) => { setShortcut(on); setJustSaved(on); try { if (on) localStorage.setItem(SHORTCUT_KEY, "saved"); else localStorage.removeItem(SHORTCUT_KEY); } catch { /* storage blocked: it still applies for this visit */ } if (on) track("shortcut_saved"); };

  // The microphone stops when the sheet closes or a check starts.
  useEffect(() => { if ((!open || phase !== "describe") && voice.current.keep) stopVoice(); }, [open, phase]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { fetch("/api/check").then((r) => r.json()).then(setStatus).catch(() => setStatus(null)); }, []);
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow; document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    setTimeout(() => textRef.current?.focus(), reduce ? 0 : 300);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function startWith(o: { topic?: Topic | null; text?: string }) { start(false); setTopic(o.topic ?? null); setText(o.text ?? ""); }
  function start(viaCheckin = false) { openerRef.current = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null; setTopic(null); setFromCheckin(viaCheckin); setNotif(false); setOpen(true); setPhase("describe"); setResult(null); setSteps([]); setError(null); setChosen(null); setFeedback(null); setConsider(null); track("check_started"); }
  function close() { setOpen(false); setTimeout(() => openerRef.current?.focus({ preventScroll: true }), 50); }
  function reset() { setPhoto(null); setPhase("describe"); setResult(null); setSteps([]); setText(""); setAnswer(""); setChosen(null); setFeedback(null); setConsider(null); setError(null); setTimeout(() => textRef.current?.focus(), 50); }

  async function submit(message: string) {
    setPhase("working"); setSteps([]); setResult(null); setError(null); setChosen(null); setFeedback(null); setConsider(null);
    const context = hid === "custom" ? { custom: { category: custom.category || null, completedOn: custom.completedOn || null } } : { householdId: hid };
    try {
      const r = await fetch("/api/check", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/x-ndjson" }, body: JSON.stringify({ message, context, provider, lang, image: photo ? { mime: photo.mime, data: photo.data } : undefined }) });
      if (!r.ok || !r.body) { const j = await r.json().catch(() => ({})); throw new Error(j.error || "Something went wrong. Please try again."); }
      const reader = r.body.getReader(); const dec = new TextDecoder(); let buf = "";
      for (;;) {
        const { value, done } = await reader.read(); if (done) break;
        buf += dec.decode(value, { stream: true });
        let i; while ((i = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1); if (!line) continue;
          const msg = JSON.parse(line);
          if (msg.type === "step") setSteps((s) => [...s, msg.step]);
          else if (msg.type === "result") { setResult(msg.result); setUsage(msg.usage); setPhase("result"); }
          else if (msg.type === "error") throw new Error(msg.message);
        }
      }
    } catch (e) { setError((e as Error).message || "Something went wrong."); setPhase("describe"); }
  }

  function choose(id: string) {
    setChosen(id); track(`option_${id}`);
    try { const k = "homecheck.plans"; const plans = JSON.parse(localStorage.getItem(k) || "[]"); plans.unshift({ at: new Date().toISOString(), verdict: result?.verdict, headline: result?.headline, option: id, checkOn: result?.checkOn ?? null }); localStorage.setItem(k, JSON.stringify(plans.slice(0, 10))); } catch { /* storage may be blocked; the choice still shows */ }
  }
  async function copyQuestions() { try { await navigator.clipboard.writeText((result?.questions ?? []).map((q, i) => `${i + 1}. ${q}`).join("\n")); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { setCopied(false); } }

  const anim = (i: number) => (reduce ? {} : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.25, delay: i * 0.04, ease: EASE } });
  const aiOff = status && (!status.aiEnabled || status.store === "none" || (!status.providers.gemini && !status.providers.groq));

  return (
    <>
      <div className="topbar"><h2 style={{ fontSize: 18 }}>Your home</h2><span className="tag demo" style={{ marginLeft: "auto", marginRight: 8 }}>Demo data</span></div>

      <AnimatePresence initial={false}>
        {shortcut ? (
          <motion.section key="pin" className="pin-wrap" aria-label="Saved shortcut" initial={justSaved && !reduce ? { opacity: 0, y: -8 } : false} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: reduce ? 0 : 0.15, ease: EASE } }} transition={{ duration: reduce ? 0 : 0.25, ease: EASE }}>
            <div className="pin">
              <button className="pin-open" aria-haspopup="dialog" onClick={() => { track("shortcut_opened"); start(false); }}>
                <span className="pin-icon" aria-hidden><Help size={22} /></span>
                <span className="pin-text"><strong>Saved: Home Check</strong><span className="meta">Something new at home? Check what it needs.</span></span>
                <span className="pin-go" aria-hidden><Chevron /></span>
              </button>
              <button className="iconbtn" aria-label="Remove the saved Home Check" onClick={() => saveShortcut(false)}><Close size={18} /></button>
            </div>
            <p className="hint">Prototype: saved only in this browser on this device. No account, nothing sent.</p>
          </motion.section>
        ) : null}
      </AnimatePresence>

      <section className="section stack" aria-labelledby="hh">
        <label id="hh" className="legend" htmlFor="household">Try it as</label>
        <select id="household" value={hid} onChange={(e) => setHid(e.target.value)}>
          {households.map((x) => <option key={x.id} value={x.id}>{x.label} · {x.people}</option>)}
          <option value="custom">My own home (enter your last booking)</option>
        </select>
        {hid === "custom" ? (
          <div className="stack" style={{ gap: 10 }}>
            <div className="field"><label htmlFor="cc">Your last Urban Company booking</label>
              <select id="cc" value={custom.category} onChange={(e) => setCustom({ ...custom, category: e.target.value })}><option value="">Not sure / skip</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select></div>
            <div className="field"><label htmlFor="cd">Completed on</label><input id="cd" type="date" value={custom.completedOn} max={new Date().toISOString().slice(0, 10)} onChange={(e) => setCustom({ ...custom, completedOn: e.target.value })} /></div>
            <p className="hint">Only the service type and date are used. Nothing is stored on our side.</p>
          </div>
        ) : null}
      </section>

      {h ? (
        <section className="section" aria-label="Your last booking" id="bookings">
          <h2 className="svc-title" style={{ marginBottom: 12 }}>Your last booking</h2>
          <div className="card booking">
            <div className="thumb"><ServiceGlyph category={h.anchor.category} /></div>
            <div className="stack" style={{ gap: 4 }}>
              <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}><h2 style={{ fontSize: 16 }}>{h.anchor.service}</h2><span className="tag ok"><Check size={12} />Completed</span></div>
              <p className="meta">{h.anchor.daysAgo} days ago · {h.home}</p>
              <p className="meta">{h.totalBookings === 1 ? "First booking on Urban Company" : `${h.totalBookings} bookings so far`}</p>
            </div>
          </div>
          <div className="card checkin" aria-live="polite">
            {checkin === "unset" ? (
              <>
                <strong>One check-in after this job?</strong>
                <span className="meta">We&apos;ll send a single message about {CHECKIN_DAY} days after the job to ask if anything else at home needs attention. That&apos;s it.</span>
                <div className="row" style={{ flexWrap: "wrap" }}>
                  <button className="btn primary" onClick={() => saveCheckin("yes", "checkin_opt_in")}>Yes, once</button>
                  <button className="btn secondary" onClick={() => saveCheckin("no", "checkin_opt_out")}>No thanks</button>
                </div>
              </>
            ) : checkin === "yes" ? (
              <>
                <div className="row" style={{ justifyContent: "space-between" }}><strong>Check-in on</strong><span className="tag ok"><Check size={12} />Day {CHECKIN_DAY} · {checkinDate}</span></div>
                <span className="meta">One message only. It never names a service or price.</span>
                <div className="row" style={{ flexWrap: "wrap" }}>
                  <button className="btn secondary" onClick={() => setNotif(true)}>Preview the check-in</button>
                  <button className="btn ghost" onClick={() => saveCheckin("no", "checkin_turned_off")}>Turn off</button>
                </div>
                <span className="hint">Demo: the preview jumps to day {CHECKIN_DAY}. A real message would come from the Urban Company app.</span>
              </>
            ) : (
              <>
                <strong>No check-in for this job</strong>
                <span className="meta">You can still start a Home Check any time.</span>
                <button className="btn ghost" style={{ justifySelf: "start" }} onClick={() => saveCheckin("unset")}>Change my mind</button>
              </>
            )}
          </div>
          <div className="card shortcut" aria-live="polite">
            {shortcut ? (
              <>
                <div className="row" style={{ justifyContent: "space-between", flexWrap: "wrap" }}><strong>Home Check is saved</strong><span className="tag ok"><Check size={12} />Pinned under Your home</span></div>
                <span className="meta">Next time something comes up, start from the tile at the top of Your home.</span>
                <span className="hint">Prototype: saved only in this browser on this device. No account, nothing sent.</span>
                <button className="btn ghost" style={{ justifySelf: "start" }} onClick={() => saveShortcut(false)}>Remove</button>
              </>
            ) : (
              <>
                <strong>Keep Home Check one tap away?</strong>
                <span className="meta">Pin it under Your home, so the next time something comes up you can check it here first.</span>
                <button className="btn secondary" style={{ justifySelf: "start" }} onClick={() => saveShortcut(true)}>Save Home Check for next time</button>
                <span className="hint">Prototype: saved only in this browser on this device. No account, nothing sent.</span>
              </>
            )}
          </div>
        </section>
      ) : null}

      <AnimatePresence>
        {notif ? (
          <motion.div key="notif" className="notif" role="status" initial={reduce ? { opacity: 0 } : { y: -24, opacity: 0 }} animate={reduce ? { opacity: 1 } : { y: 0, opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.15 } }} transition={{ duration: reduce ? 0 : 0.28, ease: EASE }}>
            <span className="eyebrow">Urban Company · Home Check · Day {CHECKIN_DAY} (demo)</span>
            <strong>Anything else at home need attention?</strong>
            <span className="meta">Check what it needs in a minute. No booking needed.</span>
            <div className="row"><button className="btn primary" onClick={() => { track("checkin_opened"); start(true); }}>Open Home Check</button><button className="btn ghost" onClick={() => setNotif(false)}>Dismiss</button></div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <Spotlight onStart={() => start(false)} />
      <CommonProblems onProblem={(t) => startWith({ text: t })} />
      <nav className="bottomnav" aria-label="App">
        <a href="#app"><HomeIcon />Home</a>
        <button onClick={() => start(false)}><Help size={20} />Check</button>
        <a href="#bookings"><Clock size={20} />Bookings</a>
        <a href="/evidence"><Tool size={20} />Evidence</a>
      </nav>

      <AnimatePresence>
        {open ? (
          <>
            <motion.div key="scrim" className="scrim" onClick={close} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.2 }} />
            <div className="sheet-wrap">
              <motion.div key="sheet" className="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title"
                initial={reduce ? { opacity: 0 } : { y: "100%" }} animate={reduce ? { opacity: 1 } : { y: 0 }} exit={reduce ? { opacity: 0 } : { y: "100%", transition: { duration: 0.2, ease: EASE } }} transition={{ duration: reduce ? 0 : 0.28, ease: EASE }}>
                <div className="grabber" aria-hidden />
                <div className="sheet-head"><h2 id="sheet-title">Home Check</h2><button className="iconbtn" onClick={close} aria-label="Close Home Check"><Close /></button></div>

                {phase === "describe" ? (
                  <>
                    <div className="sheet-body">
                      {fromCheckin ? <p className="notice">Opened from your day-{CHECKIN_DAY} check-in. Tell us what&apos;s happening. It&apos;s fine if nothing is.</p> : null}
                      {aiOff ? <p className="notice warn">Live AI is off right now, so you&apos;ll get basic guidance from fixed rules.</p> : null}
                      {error ? <p className="notice warn" role="alert">{error}</p> : null}
                      <div className="field">
                        {topic ? <div className="row" style={{ justifyContent: "space-between" }}><span className="tag" style={{ background: "var(--action-wash)", color: "var(--action-deep)" }}>About: {topic.label}</span><button className="btn ghost" onClick={() => setTopic(null)}>Change</button></div> : null}
                        <label htmlFor="what">{topic ? topic.prompt : "What's happening at home?"}</label>
                        <textarea id="what" ref={textRef} value={text} maxLength={600} onChange={(e) => { if (voice.current.keep) { voice.current.edited = true; voice.current.keep = false; try { recRef.current?.abort(); } catch { setListening("off"); } } setText(e.target.value); }} placeholder="For example: the kitchen tap keeps dripping even when it's closed" />
                        <div className="row" style={{ justifyContent: "space-between" }}><span className="hint">Please don&apos;t include phone numbers, addresses or booking IDs.</span><span className="hint" aria-live="polite">{text.length}/600</span></div>
                      </div>
                      <div className="row" style={{ justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
                        {voiceOk ? <button className="btn secondary" onClick={toggleVoice} aria-pressed={listening !== "off"}><Mic />{listening === "on" ? "Listening… tap to stop" : listening === "starting" ? "Starting…" : "Speak instead"}</button> : <span />}
                        <div className="seg" role="group" aria-label="Language for voice and answer">
                          <button aria-pressed={lang === "en"} onClick={() => setLang("en")}>English</button>
                          <button aria-pressed={lang === "hinglish"} onClick={() => setLang("hinglish")}>Hinglish</button>
                        </div>
                      </div>
                      {voiceErr ? <p className="notice warn" role="alert" style={{ marginTop: -8 }}>{voiceErr}</p> : null}
                      {voiceOk ? <p className="hint" style={{ marginTop: -8 }}>{lang === "hinglish" ? <>Listens for Hindi and Hinglish and writes it in Roman letters, for example &ldquo;kitchen ka nal tapak raha hai&rdquo;.</> : <>Speaking Hindi or Hinglish? Choose Hinglish first.</>} It keeps listening until you tap stop; typing a fix stops it too. Voice uses your browser&apos;s own speech service.</p> : null}
                      <div className="photo-row">
                        <input ref={fileRef} type="file" accept="image/*" capture="environment" onChange={onPhoto} className="sr-only" id="photo" aria-describedby="photo-note" />
                        {photo ? (
                          <div className="photo-thumb"><img src={photo.preview} alt="Your photo of the problem" /><button className="btn ghost" onClick={() => setPhoto(null)}>Remove photo</button></div>
                        ) : (
                          <button className="btn secondary" onClick={() => fileRef.current?.click()}><Camera />Add a photo</button>
                        )}
                        <p id="photo-note" className="hint">Optional. The photo goes only to the AI for this answer and isn&apos;t stored. Avoid faces, documents and addresses.</p>
                        {photoErr ? <p className="hint" role="alert" style={{ color: "#b42318" }}>{photoErr}</p> : null}
                      </div>
                      {h ? (
                        <div className="stack" style={{ gap: 8 }}>
                          <span className="legend">Or try one of these</span>
                          <div className="chips">{h.examples.map((ex) => <button key={ex} className="chip" aria-pressed={text === ex} onClick={() => setText(ex)}>{ex}</button>)}</div>
                        </div>
                      ) : null}
                      <div className="row" style={{ justifyContent: "space-between", flexWrap: "wrap" }}>
                        <span className="hint">Answers use AI and cited public information.</span>
                        <label className="hint row" style={{ gap: 6 }}>AI
                          <select aria-label="AI provider" value={provider} onChange={(e) => setProvider(e.target.value as "gemini" | "groq")} style={{ width: "auto", padding: "6px 10px", fontSize: 13 }}>
                            <option value="gemini">Gemini (recommended)</option><option value="groq">Groq</option>
                          </select>
                        </label>
                      </div>
                    </div>
                    <div className="sheet-foot"><button className="btn primary block" disabled={text.trim().length < 3 && !photo} onClick={() => submit((topic ? `[${topic.label}] ` : "") + (text.trim() || "Please check this photo of the problem."))}>Check what it needs</button></div>
                  </>
                ) : null}

                {phase === "working" ? (
                  <div className="sheet-body" aria-live="polite" aria-busy="true">
                    <h3>Checking…</h3>
                    <ol className="steps">
                      {steps.filter((s) => STEP_LABEL[s.step]).map((s, i) => (<li key={i} data-state="done"><span className="dot"><Check size={12} /></span><span>{STEP_LABEL[s.step]}</span></li>))}
                      <li data-state="active"><span className="dot" /><span>Working on the next step…</span></li>
                    </ol>
                    <div className="stack" aria-hidden><div className="skel" style={{ width: "70%" }} /><div className="skel" style={{ width: "90%" }} /><div className="skel" style={{ width: "55%" }} /></div>
                  </div>
                ) : null}

                {phase === "result" && result ? (
                  <>
                    <div className="sheet-body">
                      <motion.div {...anim(0)} className={`verdict v-${result.verdict}`}>
                        <span className="badge">{(() => { const V = VERDICT[result.verdict]; return <><V.Icon size={18} />{V.label}</>; })()}</span>
                        <h3>{result.headline}</h3>
                        {result.category ? <span className="meta">{result.category.label}{result.lastJob && !result.lastJob.sameCategory ? " · a different kind of job from your last booking" : ""}</span> : null}
                      </motion.div>
                      {result.safetyFirst ? <p className="notice warn" role="alert"><strong>First, check this.</strong> {result.safetyFirst}</p> : null}

                      {result.photo?.observations.length ? (
                        <section className="promise" aria-label="What the AI saw in your photo"><strong>From your photo</strong><ul className="reasons">{result.photo.observations.map((o) => <li key={o}>{o}</li>)}</ul><span className="hint">What the AI could see. Not stored.</span></section>
                      ) : null}
                      {result.photo?.personalInfo ? <p className="notice">Your photo seemed to include personal details. It was not stored, but please avoid them next time.</p> : null}
                      {result.mode === "fallback" ? <p className="notice warn"><strong>Basic guidance, AI unavailable.</strong> {usage?.message ?? "This was put together from fixed rules and was not reviewed by AI."}</p> : null}
                      {result.declines.map((d) => <p key={d.kind} className="notice">{d.reply}</p>)}

                      {result.reasons.length ? (
                        <motion.section {...anim(1)} className="stack" aria-labelledby="why"><h3 id="why">Why</h3>
                          <ul className="reasons">{result.reasons.map((r, i) => (
                            <li key={i}><span>{r.text}</span><span className="src">{r.source.kind === "fact" ? <>Source: {r.source.url ? <a href={r.source.url} target="_blank" rel="noreferrer noopener">{r.source.label}<External /></a> : r.source.label}{r.source.checked ? <span className="tag ok">Checked {fmt(r.source.checked)}</span> : null}</> : r.source.label}</span></li>
                          ))}</ul>
                        </motion.section>
                      ) : null}

                      {result.clarifyingQuestion ? (
                        <motion.form {...anim(2)} className="stack" onSubmit={(e) => { e.preventDefault(); if (answer.trim()) submit(`${text.trim()}. ${answer.trim()}`); }}>
                          <label htmlFor="ans" className="legend">{result.clarifyingQuestion}</label>
                          <input id="ans" type="text" value={answer} maxLength={200} onChange={(e) => setAnswer(e.target.value)} />
                          <button className="btn secondary" disabled={!answer.trim()}>Check again with this</button>
                        </motion.form>
                      ) : null}

                      {result.whatToDo.length ? (<motion.section {...anim(2)} className="stack"><h3>What you can do</h3><ul className="reasons">{result.whatToDo.map((w, i) => <li key={i}>{w}</li>)}</ul></motion.section>) : null}

                      {result.warranty && result.warranty.applies && result.warranty.terms.length ? (
                        <motion.section {...anim(3)} className="promise"><strong>Your last booking may still be covered</strong>
                          <span>Your {result.lastJob?.service.toLowerCase()} was {result.warranty.daysSince} days ago. Urban Company&apos;s public page lists:</span>
                          <ul className="reasons">{result.warranty.terms.map((t) => <li key={t.id}>{t.text} <a href={t.url} target="_blank" rel="noreferrer noopener">Source<External /></a></li>)}</ul>
                          <span className="hint">You can raise it yourself in the app&apos;s Help section. Check there for the current terms.</span>
                        </motion.section>
                      ) : null}

                      {result.warranty && result.warranty.applies && result.warranty.scopeNotes?.length ? (
                        <motion.section {...anim(3)} className="promise" aria-labelledby="scope-h"><strong id="scope-h">What Urban Company says that service may not do</strong>
                          <ul className="reasons">{result.warranty.scopeNotes.map((t) => <li key={t.id}>{t.text} <a href={t.url} target="_blank" rel="noreferrer noopener">Source<External /></a></li>)}</ul>
                          <span className="hint">From Urban Company&apos;s public page for the service you had. If something was missed that should have been done, raise it on that booking in the app&apos;s Help section.</span>
                        </motion.section>
                      ) : null}

                      {result.questions.length ? (
                        <motion.section {...anim(3)} className="stack"><div className="row" style={{ justifyContent: "space-between" }}><h3>Questions to ask whoever you call</h3><button className="btn ghost" onClick={copyQuestions}><Copy />{copied ? "Copied" : "Copy"}</button></div>
                          <ol className="reasons" style={{ listStyle: "decimal", paddingLeft: 20 }}>{result.questions.map((q) => <li key={q}>{q}</li>)}</ol></motion.section>
                      ) : null}

                      {result.pros && result.pros.length ? (
                        <motion.section {...anim(4)} className="promise pros" aria-labelledby="pros-h"><strong id="pros-h">What Urban Company says about its professionals</strong>
                          <span className="pros-limit">Home Check can&apos;t tell you who will be assigned or vouch for their work.</span>
                          <ul className="reasons">{result.pros.map((p) => <li key={p.id}>{p.text} <a href={p.url} target="_blank" rel="noreferrer noopener">Source<External /></a>{p.checked ? <span className="tag ok" style={{ marginLeft: 6 }}>Checked {fmt(p.checked)}</span> : null}</li>)}</ul>
                          <span className="hint">These are Urban Company&apos;s own words. It doesn&apos;t publish how the training works or how skilled the person who comes will be, so ask them the questions above before work starts.</span>
                        </motion.section>
                      ) : null}

                      {result.promises.length ? (
                        <motion.section {...anim(4)} className="promise"><strong>What Urban Company publishes for {result.category?.label.toLowerCase()}</strong>
                          <ul className="reasons">{result.promises.map((p) => <li key={p.id}>{p.text}{p.checked ? <span className="tag ok" style={{ marginLeft: 6 }}>Checked {fmt(p.checked)}</span> : null}</li>)}</ul>
                          <span className="hint">From Urban Company&apos;s public pages, read on 29 Nov 2026. Terms can change; check the app.</span>
                        </motion.section>
                      ) : null}

                      {result.cannotConfirm.length ? <div className="notice"><strong>We couldn&apos;t confirm</strong><ul style={{ margin: "4px 0 0", paddingLeft: 18 }}>{result.cannotConfirm.map((x) => <li key={x}>{x}</li>)}</ul></div> : null}

                      {result.checkup && result.options.some((o) => o.id === "uc_checkup") ? (() => {
                        const cu = result.checkup as CheckupCard;
                        return (
                          <motion.section {...anim(4)} className="promise pros" aria-labelledby="checkup-h"><strong id="checkup-h">How Urban Company&apos;s check-up works</strong>
                            <ul className="reasons">{cu.facts.filter((p) => p.id !== cu.charge?.fact.id).map((p) => <li key={p.id}>{p.text} <a href={p.url} target="_blank" rel="noreferrer noopener">Source<External /></a>{p.checked ? <span className="tag ok" style={{ marginLeft: 6 }}>Checked {fmt(p.checked)}</span> : null}</li>)}</ul>
                            {/* Visit or inspection charge: its own labelled row, cited, never an amount. */}
                            <div className="charge" role="group" aria-labelledby="charge-h">
                              <strong id="charge-h" className="charge-k">{cu.charge?.label ?? "Visit charge"}</strong>
                              {cu.charge ? (
                                <>
                                  <span>{cu.charge.fact.text}</span>
                                  <span className="src">Source: <a href={cu.charge.fact.url} target="_blank" rel="noreferrer noopener">{cu.charge.fact.source}<External /></a>{cu.charge.fact.checked ? <span className="tag ok">Checked {fmt(cu.charge.fact.checked)}</span> : null}</span>
                                </>
                              ) : (
                                <span>Home Check hasn&apos;t confirmed whether a visit charge applies. <a href={cu.url} target="_blank" rel="noreferrer noopener">Check Urban Company&apos;s page<External /></a> before you book.</span>
                              )}
                            </div>
                            <span className="hint">These are Urban Company&apos;s own words{cu.listing ? <>, from its &ldquo;{cu.listing}&rdquo; service</> : null}. Use it when you don&apos;t know yet what the job is. Home Check shows no prices.</span>
                          </motion.section>
                        );
                      })() : null}

                      {result.options.length ? (
                        <motion.section {...anim(5)} className="stack" aria-labelledby="opts"><h3 id="opts">Your choice</h3>
                          <div className="options">{result.options.map((o) => o.href ? (
                            <a key={o.id} className="option" href={o.href} target="_blank" rel="noreferrer noopener" onClick={() => choose(o.id)} aria-pressed={chosen === o.id}><strong>{o.title} <External /></strong><span>{o.detail}</span></a>
                          ) : (
                            <button key={o.id} className="option" aria-pressed={chosen === o.id} onClick={() => choose(o.id)}><strong>{o.title}</strong><span>{o.detail}</span></button>
                          ))}</div>
                          {chosen ? <p className="hint" role="status">Saved on this phone{result.checkOn && chosen === "remind" ? ` · check again on ${fmt(result.checkOn)}` : ""}.</p> : null}
                        </motion.section>
                      ) : null}

                      {result.verdict === "needs_professional" ? (
                        <section className="stack" aria-label="Would you consider Urban Company" style={{ gap: 8 }}>
                          <span className="legend">Would you consider Urban Company for this job?</span>
                          {consider ? <p className="hint" role="status">Thanks, noted anonymously. Your answer doesn&apos;t change anything here.</p> : (
                            <div className="row" style={{ flexWrap: "wrap" }}>
                              <button className="chip" onClick={() => { setConsider("yes"); track("consider_uc_yes"); }}>Yes</button>
                              <button className="chip" onClick={() => { setConsider("maybe"); track("consider_uc_maybe"); }}>Maybe</button>
                              <button className="chip" onClick={() => { setConsider("no"); track("consider_uc_no"); }}>No</button>
                            </div>
                          )}
                        </section>
                      ) : null}

                      <section className="stack" aria-label="Feedback" style={{ gap: 8 }}>
                        <span className="legend">Did this help you decide?</span>
                        {feedback ? <p className="hint" role="status">Thanks, noted (no personal details are stored).</p> : (
                          <div className="row" style={{ flexWrap: "wrap" }}>
                            <button className="chip" onClick={() => { setFeedback("yes"); track("helpful_yes"); }}>Yes</button>
                            <button className="chip" onClick={() => { setFeedback("no"); track("helpful_no"); }}>No</button>
                            <button className="chip" onClick={() => { setFeedback("flag"); track("flag_not_needed"); }}>It suggested something I don&apos;t need</button>
                          </div>
                        )}
                      </section>

                      <details className="how"><summary>How this was decided <span className="muted" style={{ fontWeight: 400 }}>{result.mode === "ai" ? `AI · ${result.provider}` : result.mode === "rule" ? "Safety rules" : "Basic rules"}</span></summary>
                        <ul className="trace">{result.trace.map((t, i) => <li key={i}><code>{t.step}</code><span>{t.summary}</span><span className="muted">{t.kind === "ai" ? "AI" : t.kind === "tool" ? (t.selectedBy === "model" ? "Tool chosen by the AI" : "Tool run by the system") : t.kind === "guard" ? "Rule check after the AI" : "Fixed rule"} · {t.why}</span></li>)}
                          <li className="muted">{result.model ? `Model ${result.model} · ` : ""}{(result.latencyMs / 1000).toFixed(1)} s{usage?.remainingToday != null ? ` · ${usage.remainingToday} live checks left today` : ""}</li>
                        </ul>
                      </details>
                    </div>
                    <div className="sheet-foot row"><button className="btn secondary" style={{ flex: 1 }} onClick={reset}>Check another</button><button className="btn primary" style={{ flex: 1 }} onClick={close}>Done</button></div>
                  </>
                ) : null}
              </motion.div>
            </div>
          </>
        ) : null}
      </AnimatePresence>
    </>
  );
}
