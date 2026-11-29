// Server-only. Gemini is the default (Recommended); Groq is the alternative and the automatic failover.
// Same system prompt, same JSON contract and the same validation for both providers.
import "server-only";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";

export type Provider = "gemini" | "groq";
export type Attempt = { provider: Provider; model: string; ok: boolean; ms: number; error?: string };
export type ImageIn = { mime: "image/jpeg" | "image/png" | "image/webp"; data: string };
export type LLMResult = { text: string; provider: Provider; model: string; inTok: number; outTok: number; usd: number; ms: number; attempts: Attempt[] };

const PRICE: Record<string, [number, number]> = { gemini: [0.75, 3.75], groq: [0.15, 0.6] }; // USD per 1M tokens (in, out), conservative
const cost = (p: Provider, i: number, o: number) => (PRICE[p][0] * i + PRICE[p][1] * o) / 1e6;
const withTimeout = <T,>(p: Promise<T>, ms: number) => Promise.race([p, new Promise<T>((_, rej) => setTimeout(() => rej(new Error(`timeout after ${ms} ms`)), ms))]);

export const providersConfigured = () => ({ gemini: !!process.env.GEMINI_API_KEY, groq: !!process.env.GROQ_API_KEY });

async function gemini(system: string, user: string, maxTokens: number, timeoutMs: number, images?: ImageIn[]) {
  const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const res = await withTimeout(ai.models.generateContent({ model, contents: images?.length ? [{ role: "user", parts: [{ text: user }, ...images.map((i) => ({ inlineData: { mimeType: i.mime, data: i.data } }))] }] : user, config: { systemInstruction: system, temperature: 0, responseMimeType: "application/json", maxOutputTokens: maxTokens, thinkingConfig: /gemini-3/.test(model) ? { thinkingLevel: ThinkingLevel.LOW } : undefined } }), timeoutMs);
  const u = res.usageMetadata || {};
  return { text: res.text ?? "", model: res.modelVersion || model, inTok: u.promptTokenCount || 0, outTok: (u.candidatesTokenCount || 0) + (u.thoughtsTokenCount || 0) };
}
async function groq(system: string, user: string, maxTokens: number, timeoutMs: number) {
  const model = process.env.GROQ_MODEL || "openai/gpt-oss-120b";
  const r = await withTimeout(fetch("https://api.groq.com/openai/v1/chat/completions", { method: "POST", headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify({ model, temperature: 0, response_format: { type: "json_object" }, reasoning_effort: "low", max_completion_tokens: maxTokens + 1500, messages: [{ role: "system", content: system }, { role: "user", content: user }] }) }), timeoutMs);
  if (!r.ok) throw new Error(`groq HTTP ${r.status}`);
  const j = await r.json();
  return { text: j.choices?.[0]?.message?.content ?? "", model: j.model || model, inTok: j.usage?.prompt_tokens || 0, outTok: j.usage?.completion_tokens || 0 };
}

/** Tries the preferred provider, then the other one. A reply that fails `validate` counts as a failed attempt, so the
 *  other provider is tried before giving up. `skip` leaves providers out. Eval only: `simulateDown` makes the named
 *  providers fail; `simulateMalformed` makes them "reply" in the wrong format without calling them. */
export async function callJSON(system: string, user: string, opts: { prefer?: Provider; maxTokens?: number; timeoutMs?: number; simulateDown?: Provider[]; simulateMalformed?: Provider[]; skip?: Provider[]; validate?: (text: string) => boolean; images?: ImageIn[] } = {}): Promise<LLMResult> {
  const order: Provider[] = opts.prefer === "groq" ? ["groq", "gemini"] : ["gemini", "groq"];
  const attempts: Attempt[] = [];
  const t0 = Date.now();
  let spent = 0; // includes replies we had to throw away, so the budget sees every paid call
  for (const p of order) {
    if (!providersConfigured()[p]) continue;
    if (opts.skip?.includes(p)) { attempts.push({ provider: p, model: "-", ok: false, ms: 0, error: "skipped: photo answers stay with the model that saw the photo" }); continue; }
    // A photo can only be read by Gemini. Never let a text-only model answer as if it had seen the photo.
    if (opts.images?.length && p === "groq") { attempts.push({ provider: p, model: "text-only", ok: false, ms: 0, error: "skipped: cannot read photos" }); continue; }
    const s = Date.now();
    const model = p === "gemini" ? process.env.GEMINI_MODEL || "gemini-3.8-flash" : process.env.GROQ_MODEL || "openai/gpt-oss-120b";
    try {
      if (opts.simulateDown?.includes(p)) throw new Error("simulated outage (evaluation)");
      const out = opts.simulateMalformed?.includes(p)
        ? { text: "Sure! Here is what I think: the tap needs a plumber.", model: `${model} (simulated wrong format)`, inTok: 0, outTok: 0 }
        : p === "gemini" ? await gemini(system, user, opts.maxTokens ?? 900, opts.timeoutMs ?? 15000, opts.images) : await groq(system, user, opts.maxTokens ?? 900, opts.timeoutMs ?? 12000);
      spent += cost(p, out.inTok, out.outTok);
      if (opts.validate && !opts.validate(out.text)) { attempts.push({ provider: p, model: out.model, ok: false, ms: Date.now() - s, error: "reply in the wrong format" }); continue; }
      attempts.push({ provider: p, model: out.model, ok: true, ms: Date.now() - s });
      return { ...out, provider: p, usd: spent, ms: Date.now() - t0, attempts };
    } catch (e) {
      attempts.push({ provider: p, model, ok: false, ms: Date.now() - s, error: String((e as Error).message || e).slice(0, 120) });
    }
  }
  const err = new Error("all providers failed") as Error & { attempts: Attempt[]; usd: number };
  err.attempts = attempts; err.usd = spent;
  throw err;
}

/** For `validate`: true when the text parses as JSON and matches the schema. */
export const matchesSchema = (schema: { safeParse: (x: unknown) => { success: boolean } }) => (text: string) => {
  try { return schema.safeParse(parseJSON(text)).success; } catch { return false; }
};

export function parseJSON(text: string): unknown {
  const t = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/```$/, "");
  try { return JSON.parse(t); } catch { const m = t.match(/\{[\s\S]*\}$/); return m ? JSON.parse(m[0]) : null; }
}
