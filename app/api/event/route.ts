import { z } from "zod";
import { EVENTS, logEvent } from "@/lib/guard";
export const runtime = "nodejs";
const Body = z.object({ name: z.enum(EVENTS) });
export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ ok: false }, { status: 400 });
  await logEvent(parsed.data.name);
  return Response.json({ ok: true });
}
