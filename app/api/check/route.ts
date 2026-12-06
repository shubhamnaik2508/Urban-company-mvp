import { z } from "zod";
import { runCheck, MAX_INPUT } from "@/lib/agent/run";
import { guardStart, recordSpend, visitorId, hashText, logEvent, STORE, STORE_VARS_SEEN, aiEnabled } from "@/lib/guard";
import { CATEGORY_IDS } from "@/lib/kb";
import { providersConfigured } from "@/lib/llm";

export const runtime = "nodejs";
export const maxDuration = 30;

const Body = z.object({
  message: z.string().trim().max(MAX_INPUT).default(""),
  // Optional photo: compressed on the phone; ~900k base64 chars ≈ 650 KB max. Never stored.
  image: z.object({ mime: z.enum(["image/jpeg", "image/png", "image/webp"]), data: z.string().min(100).max(900_000).regex(/^[A-Za-z0-9+/=]+$/) }).optional(),
  context: z.object({
    householdId: z.string().max(40).nullish(),
    custom: z.object({ category: z.enum(CATEGORY_IDS).nullish(), completedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullish(), totalBookings: z.string().max(20).nullish() }).nullish(),
  }).default({}),
  provider: z.enum(["gemini", "groq"]).optional(),
  lang: z.enum(["en", "hinglish"]).default("en"),
}).refine((b) => b.message.length >= 3 || !!b.image, { message: "Describe the problem or add a photo." });

function sameSite(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return true; // same-origin fetches from older browsers; server-to-server calls still hit the rate limits
  try { return new URL(origin).host === req.headers.get("host"); } catch { return false; }
}

export async function POST(req: Request) {
  const evalToken = process.env.EVAL_TOKEN;
  const isEval = !!evalToken && req.headers.get("x-eval-token") === evalToken;
  if (!isEval && !sameSite(req)) return Response.json({ error: "cross-site requests are not allowed" }, { status: 403 });
  let body: z.infer<typeof Body>;
  try { body = Body.parse(await req.json()); } catch { return Response.json({ error: `Describe the problem in 3–${MAX_INPUT} characters, or add a photo (JPEG, PNG or WebP, under about 650 KB).` }, { status: 400 }); }
  const simulateMalformed = isEval ? (req.headers.get("x-eval-malformed") || "").split(",").filter((p): p is "gemini" | "groq" => p === "gemini" || p === "groq") : [];
  // x-eval-malformed-step: answer limits the simulated wrong-format reply to the decision step (the first step answers normally).
  const malformedStep = isEval && req.headers.get("x-eval-malformed-step") === "answer" ? ("answer" as const) : undefined;
  const simulateDown = isEval ? (req.headers.get("x-eval-simulate") || "").split(",").filter((p): p is "gemini" | "groq" => p === "gemini" || p === "groq") : [];

  const guard = await guardStart(visitorId(req), hashText(body.message + JSON.stringify(body.context) + (body.image ? body.image.data.slice(-64) : "")), { evalBypass: isEval });
  const finish = async (result: Awaited<ReturnType<typeof runCheck>>) => {
    if (result.usd) await recordSpend(result.usd); // includes discarded wrong-format replies
    if (!isEval) { await logEvent("result_shown"); await logEvent(`verdict_${result.verdict}`); if (result.mode === "fallback") await logEvent("fallback_shown"); }
    return { result, usage: guard.ok ? { remainingToday: guard.remainingToday } : { limited: guard.reason, message: guard.message } };
  };
  const input = { message: body.message || "Please check this photo of the problem.", context: body.context, prefer: body.provider, simulateDown, simulateMalformed, malformedStep, image: body.image, lang: body.lang };
  const aiOpts = { allowAI: guard.ok, aiBlockedReason: guard.ok ? undefined : guard.message };
  // Streaming: each finished step is sent as one NDJSON line, then the result. The steps shown are the real trace.
  if ((req.headers.get("accept") || "").includes("application/x-ndjson")) {
    const enc = new TextEncoder();
    const stream = new ReadableStream({
      async start(ctrl) {
        const send = (o: unknown) => ctrl.enqueue(enc.encode(JSON.stringify(o) + "\n"));
        try { const result = await runCheck(input, aiOpts, (st) => send({ type: "step", step: st })); send({ type: "result", ...(await finish(result)) }); }
        catch { send({ type: "error", message: "Something went wrong. Please try again." }); }
        finally { if (guard.ok) await guard.release(); ctrl.close(); }
      },
    });
    return new Response(stream, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" } });
  }
  try { return Response.json(await finish(await runCheck(input, aiOpts))); }
  finally { if (guard.ok) await guard.release(); }
}

export async function GET() {
  return Response.json({ aiEnabled: aiEnabled(), store: STORE, storeVarsSeen: STORE_VARS_SEEN, providers: providersConfigured() });
}
