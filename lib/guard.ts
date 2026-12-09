// Public-demo cost and abuse protection. Server-only.
// - Persistent, atomic counters in Upstash Redis (REST pipeline). Page refreshes cannot reset them.
// - FAILS CLOSED: in production, no store (or a store error) means live AI is off and users get the labelled rule-based fallback.
// - Memory mode exists only for local development (AI_DEMO_ALLOW_MEMORY=true and not a Vercel production deployment).
import "server-only";
import crypto from "crypto";

// Vercel's Upstash integration may add a custom prefix (e.g. STORAGE_KV_REST_API_URL), so accept any prefix.
const findEnv = (names: string[]) => { for (const n of names) if (process.env[n]) return process.env[n] as string; const k = Object.keys(process.env).find((key) => names.some((n) => key.endsWith("_" + n)) && process.env[key]); return k ? (process.env[k] as string) : ""; };
const URL_ = findEnv(["KV_REST_API_URL", "UPSTASH_REDIS_REST_URL"]);
const TOKEN = findEnv(["KV_REST_API_TOKEN", "UPSTASH_REDIS_REST_TOKEN"]);
/** Count of store-looking variable NAMES present (never values), for the status check. */
export const STORE_VARS_SEEN = Object.keys(process.env).filter((k) => /(KV_REST_API_(URL|TOKEN)|UPSTASH_REDIS_REST_(URL|TOKEN))$/.test(k)).length;
const IS_PROD = process.env.VERCEL_ENV === "production";
const MEMORY_OK = !IS_PROD && process.env.AI_DEMO_ALLOW_MEMORY === "true";
export const STORE: "redis" | "memory" | "none" = URL_ && TOKEN ? "redis" : MEMORY_OK ? "memory" : "none";
const num = (v: string | undefined, d: number) => (v && !Number.isNaN(Number(v)) ? Number(v) : d);
export const LIMITS = {
  visitorHourly: num(process.env.DEMO_VISITOR_HOURLY, 10), visitorDaily: num(process.env.DEMO_VISITOR_DAILY, 25),
  globalDaily: num(process.env.DEMO_GLOBAL_DAILY, 300), globalMonthly: num(process.env.DEMO_GLOBAL_MONTHLY, 3000),
  dailyBudgetUsd: num(process.env.DEMO_DAILY_BUDGET_USD, 1), monthlyBudgetUsd: num(process.env.DEMO_MONTHLY_BUDGET_USD, 10),
};
export const aiEnabled = () => process.env.AI_DEMO_ENABLED === "true";

const mem = new Map<string, { v: number | string; exp: number }>();
async function pipeline(cmds: (string | number)[][]): Promise<unknown[]> {
  if (STORE === "memory") {
    const now = Date.now(); const out: unknown[] = [];
    for (const [cmd, key, ...rest] of cmds) {
      const k = String(key); const cur = mem.get(k); const alive = cur && cur.exp > now ? cur : undefined;
      if (cmd === "INCR") { const v = Number(alive?.v ?? 0) + 1; mem.set(k, { v, exp: alive?.exp ?? now + 86400000 * 40 }); out.push(v); }
      else if (cmd === "INCRBYFLOAT") { const v = Number(alive?.v ?? 0) + Number(rest[0]); mem.set(k, { v, exp: alive?.exp ?? now + 86400000 * 40 }); out.push(String(v)); }
      else if (cmd === "EXPIRE") { if (alive) mem.set(k, { ...alive, exp: now + Number(rest[0]) * 1000 }); out.push(1); }
      else if (cmd === "GET") out.push(alive ? String(alive.v) : null);
      else if (cmd === "SET") { const nx = rest.includes("NX"); const ex = Number(rest[rest.indexOf("EX") + 1]); if (nx && alive) out.push(null); else { mem.set(k, { v: String(rest[0]), exp: now + ex * 1000 }); out.push("OK"); } }
      else if (cmd === "DEL") { mem.delete(k); out.push(1); }
      else out.push(null);
    }
    return out;
  }
  const r = await fetch(`${URL_}/pipeline`, { method: "POST", headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" }, body: JSON.stringify(cmds), cache: "no-store", signal: AbortSignal.timeout(3000) });
  if (!r.ok) throw new Error(`store HTTP ${r.status}`);
  const j = (await r.json()) as { result?: unknown; error?: string }[];
  return j.map((x) => (x.error ? null : x.result));
}

const day = () => new Date().toISOString().slice(0, 10).replace(/-/g, "");
const month = () => new Date().toISOString().slice(0, 7).replace("-", "");
const hour = () => new Date().toISOString().slice(0, 13).replace(/[-T]/g, "");

export function visitorId(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || req.headers.get("x-real-ip") || "local";
  return crypto.createHash("sha256").update((process.env.DEMO_SALT || "home-check") + ip).digest("hex").slice(0, 16);
}
export const hashText = (s: string) => crypto.createHash("sha256").update(s.trim().toLowerCase()).digest("hex").slice(0, 16);

export type GuardOk = { ok: true; release: () => Promise<void>; remainingToday: number };
export type GuardNo = { ok: false; reason: "disabled" | "no_store" | "store_error" | "busy" | "duplicate" | "visitor_hourly" | "visitor_daily" | "global_daily" | "global_monthly" | "budget"; message: string };

export async function guardStart(visitor: string, textHash: string, opts: { evalBypass?: boolean } = {}): Promise<GuardOk | GuardNo> {
  if (!aiEnabled()) return { ok: false, reason: "disabled", message: "Live AI is switched off on this deployment." };
  if (STORE === "none") return { ok: false, reason: "no_store", message: "Live AI is paused because usage limits can't be enforced right now." };
  const d = day(), m = month(), h = hour();
  const keys = { vh: `hc:v:${visitor}:h:${h}`, vd: `hc:v:${visitor}:d:${d}`, gd: `hc:g:d:${d}`, gm: `hc:g:m:${m}`, cd: `hc:cost:d:${d}`, cm: `hc:cost:m:${m}`, lock: `hc:lock:${visitor}`, dup: `hc:dup:${visitor}:${textHash}` };
  try {
    const r = await pipeline([["SET", keys.lock, "1", "NX", "EX", 45], ["SET", keys.dup, "1", "NX", "EX", 15], ["GET", keys.cd], ["GET", keys.cm], ["GET", keys.gd], ["GET", keys.gm]]);
    const release = async () => { try { await pipeline([["DEL", keys.lock]]); } catch { /* lock expires on its own */ } };
    if (r[0] === null) return { ok: false, reason: "busy", message: "Your previous check is still running. Try again in a moment." };
    if (r[1] === null && !opts.evalBypass) { await release(); return { ok: false, reason: "duplicate", message: "You just asked this. Showing basic guidance instead of running it again." }; }
    if (Number(r[2] ?? 0) >= LIMITS.dailyBudgetUsd || Number(r[3] ?? 0) >= LIMITS.monthlyBudgetUsd) { await release(); return { ok: false, reason: "budget", message: "Today's live-AI budget for this demo is used up." }; }
    if (Number(r[4] ?? 0) >= LIMITS.globalDaily) { await release(); return { ok: false, reason: "global_daily", message: "The demo's daily live-AI limit is reached." }; }
    if (Number(r[5] ?? 0) >= LIMITS.globalMonthly) { await release(); return { ok: false, reason: "global_monthly", message: "The demo's monthly live-AI limit is reached." }; }
    // Evaluation runs count toward the global limits (real spend) but never toward a visitor's own quota.
    const visitorCmds: (string | number)[][] = opts.evalBypass ? [["GET", keys.vh], ["GET", keys.vh], ["GET", keys.vd], ["GET", keys.vd]] : [["INCR", keys.vh], ["EXPIRE", keys.vh, 3700], ["INCR", keys.vd], ["EXPIRE", keys.vd, 90000]];
    const c = await pipeline([...visitorCmds, ["INCR", keys.gd], ["EXPIRE", keys.gd, 90000], ["INCR", keys.gm], ["EXPIRE", keys.gm, 2764800]]);
    if (!opts.evalBypass) {
      if (Number(c[0]) > LIMITS.visitorHourly) { await release(); return { ok: false, reason: "visitor_hourly", message: "You've reached this hour's live-AI limit for the demo." }; }
      if (Number(c[2]) > LIMITS.visitorDaily) { await release(); return { ok: false, reason: "visitor_daily", message: "You've reached today's live-AI limit for the demo." }; }
    }
    return { ok: true, release, remainingToday: Math.max(0, LIMITS.visitorDaily - Number(c[2])) };
  } catch {
    return { ok: false, reason: "store_error", message: "Live AI is paused because usage limits can't be checked right now." };
  }
}

export async function recordSpend(usd: number) {
  if (STORE === "none" || !(usd > 0)) return;
  try { await pipeline([["INCRBYFLOAT", `hc:cost:d:${day()}`, usd.toFixed(6)], ["EXPIRE", `hc:cost:d:${day()}`, 90000], ["INCRBYFLOAT", `hc:cost:m:${month()}`, usd.toFixed(6)], ["EXPIRE", `hc:cost:m:${month()}`, 2764800]]); } catch { /* best effort */ }
}

// Anonymous product analytics: counts only, no text, no identifiers.
export const EVENTS = ["check_started", "result_shown", "verdict_no_service_needed", "verdict_wait_and_check", "verdict_needs_professional", "verdict_urgent_safety", "verdict_need_more_info", "verdict_out_of_scope", "option_usual", "option_uc_self", "option_later", "option_remind", "option_done", "option_uc_buy", "option_uc_last_booking", "option_uc_checkup", "helpful_yes", "helpful_no", "flag_not_needed", "fallback_shown", "checkin_opt_in", "checkin_opt_out", "checkin_turned_off", "checkin_opened", "consider_uc_yes", "consider_uc_maybe", "consider_uc_no", "shortcut_saved", "shortcut_opened"] as const;
export async function logEvent(name: (typeof EVENTS)[number]) {
  if (STORE === "none") return;
  try { await pipeline([["INCR", `hc:ev:${name}`]]); } catch { /* best effort */ }
}
export async function readEvents(): Promise<Record<string, number> | null> {
  if (STORE === "none") return null;
  try { const r = await pipeline(EVENTS.map((e) => ["GET", `hc:ev:${e}`])); return Object.fromEntries(EVENTS.map((e, i) => [e, Number(r[i] ?? 0)])); } catch { return null; }
}
