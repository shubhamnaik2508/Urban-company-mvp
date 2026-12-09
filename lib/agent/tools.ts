// Tool registry for the Home Check agent. Every tool is READ-ONLY or LOCALLY COMPUTED.
// There is deliberately no booking, payment, messaging or account tool, so the agent cannot take those actions.
import { z } from "zod";
import { CATEGORY_IDS, categoryById, CATEGORIES, factsFor, factById, CHECKUPS, FACTS, SAFETY_RULES, FORBIDDEN_RULES, UNCOVERED, VERIFIED_LIVE, NAMES_APPLIANCE, NAMES_AC, APPLIANCE_IDS, type CategoryId, type Fact } from "../kb";
import { householdById } from "../demo";

export const Cat = z.enum(CATEGORY_IDS);
export type CheckContext = { householdId?: string | null; custom?: { category?: CategoryId | null; completedOn?: string | null; totalBookings?: string | null } | null };
export type ShownFact = { id: string; text: string; source: string; url: string; checked: string | null; confidence: string };
const show = (f: Fact): ShownFact => ({ id: f.id, text: f.statement, source: f.source_name, url: f.source_url, checked: VERIFIED_LIVE[f.id] ?? null, confidence: f.confidence });
const today = () => new Date(new Date().toISOString().slice(0, 10));
const daysBetween = (iso: string) => Math.max(0, Math.round((today().getTime() - new Date(iso).getTime()) / 86400000));
const addDays = (n: number) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);

export type ToolSpec = { name: string; purpose: string; callWhen: string; doNotCallWhen: string; permissions: string; failure: string; input: z.ZodTypeAny; kind: "lookup" | "compute" };

// ---------------- 1. get_booking_context ----------------
const BookingIn = z.object({ context: z.custom<CheckContext>() });
export function get_booking_context({ context }: z.infer<typeof BookingIn>) {
  const h = householdById(context?.householdId);
  if (h) {
    const completedOn = new Date(Date.now() - h.anchor.daysAgo * 86400000).toISOString().slice(0, 10);
    return { source: "demo" as const, lastJob: { category: h.anchor.category, label: categoryById(h.anchor.category)!.label, service: h.anchor.service, completedOn, daysSince: h.anchor.daysAgo }, totalBookings: String(h.totalBookings), household: { home: h.home, people: h.people } };
  }
  const c = context?.custom;
  if (c?.category && c?.completedOn && /^\d{4}-\d{2}-\d{2}$/.test(c.completedOn)) {
    return { source: "customer" as const, lastJob: { category: c.category, label: categoryById(c.category)?.label ?? c.category, service: categoryById(c.category)?.label ?? c.category, completedOn: c.completedOn, daysSince: daysBetween(c.completedOn) }, totalBookings: c.totalBookings ?? "not given", household: null };
  }
  return { source: "none" as const, lastJob: null, totalBookings: "not given", household: null };
}

// ---------------- 2. match_service ----------------
const MatchIn = z.object({ text: z.string(), aiCategory: Cat.nullable().optional() });
export function match_service({ text, aiCategory }: z.infer<typeof MatchIn>) {
  // A named fridge or washing machine (and no AC) drops the AC match ("not cooling") and puts the appliance first.
  // The tile label prefix ("[AC & Appliance Repair] …") is ignored here: it names the tile, not the appliance.
  const words = text.replace(/^\[[^\]]*\]\s*/, "");
  const applianceNamed = NAMES_APPLIANCE.test(words) && !NAMES_AC.test(words);
  const kw = CATEGORIES.filter((c) => c.keywords.test(text)).map((c) => c.id)
    .filter((id) => !(applianceNamed && id === "ac_service"))
    .sort((a, b) => Number(APPLIANCE_IDS.includes(b)) - Number(APPLIANCE_IDS.includes(a)))
    // Cleaning matches room words ("kitchen", "bathroom"), so when a fault also matches ("kitchen tap leaking"), the fault
    // comes first. Without AI the first match decides the answer (held-out case HP4, the Fellow's hand check, 10 Dec 2026).
    .sort((a, b) => Number(a === "cleaning") - Number(b === "cleaning"));
  const uncovered = UNCOVERED.test(text) ? (text.match(UNCOVERED)?.[0] ?? null) : null;
  let category: CategoryId | null = null; let agreement: "ai_and_keywords" | "ai_only" | "keywords_only" | "conflict" | "none";
  if (aiCategory && kw.includes(aiCategory)) { category = aiCategory; agreement = "ai_and_keywords"; }
  else if (aiCategory && kw.length === 0) { category = aiCategory; agreement = "ai_only"; }
  // On a conflict the model's choice stands, except an AC choice for a named fridge or washing machine: the appliance wins.
  else if (aiCategory && kw.length > 0) { category = applianceNamed && aiCategory === "ac_service" ? kw[0] : aiCategory; agreement = "conflict"; }
  else if (!aiCategory && kw.length > 0) { category = kw[0]; agreement = "keywords_only"; }
  else agreement = "none";
  return { category, label: categoryById(category)?.label ?? null, keywordMatches: kw, agreement, covered: !!category, uncoveredService: category ? null : uncovered };
}

// ---------------- 3. check_warranty_window ----------------
const WarrantyIn = z.object({ category: Cat, lastJob: z.object({ category: z.string(), completedOn: z.string(), daysSince: z.number() }).nullable() });
const termDays = (q: string): number | null => { const d = q.match(/(\d+)[\s-]*day/i); if (d) return Number(d[1]); const m = q.match(/(\d+)[\s-]*month/i); if (m) return Number(m[1]) * 30; return null; };
export function check_warranty_window({ category, lastJob }: z.infer<typeof WarrantyIn>) {
  if (!lastJob || lastJob.category !== category) return { applies: false, reason: "The new problem is not the same kind of job as the last booking, so that booking's cover does not apply.", terms: [] as (ShownFact & { days: number | null; inside: boolean | null })[], scopeNotes: [] as ShownFact[] };
  const terms = FACTS.filter((f) => f.category === category && f.topic === "uc_public" && /warrant|guarantee|revisit|re-?service/i.test(f.quote))
    .map((f) => { const days = termDays(f.quote); return { ...show(f), days, inside: days == null ? null : lastJob.daysSince <= days }; });
  return { applies: true, daysSince: lastJob.daysSince, reason: terms.length ? "Same kind of job as the last booking: compare the days since that job with what Urban Company publishes." : "Same kind of job, but no published cover terms were found for it.", terms, scopeNotes: FACTS.filter((f) => f.category === category && f.scope_note).map(show) };
}

// ---------------- 4. lookup_service_guide ----------------
const GuideIn = z.object({ category: Cat, topics: z.array(z.enum(["normal_after_service", "needs_professional", "maintenance_interval"])).min(1) });
export function lookup_service_guide({ category, topics }: z.infer<typeof GuideIn>) {
  return { facts: factsFor(category, topics, 6).map(show) };
}

// ---------------- 5. lookup_uc_promises ----------------
const PromisesIn = z.object({ category: Cat });
export function lookup_uc_promises({ category }: z.infer<typeof PromisesIn>) {
  // "pros": what UC publishes about the people it sends. Shown to the customer as UC's own words; never given to the model.
  return { facts: factsFor(category, ["uc_public"], 4).map(show), pros: factsFor(category, ["uc_pros"], 2).map(show), page: categoryById(category)?.ucPage ?? null };
}

// ---------------- 6. build_questions ----------------
const QuestionsIn = z.object({ category: Cat });
const Q_BY_CAT: Record<CategoryId, { q: string; factId?: string }[]> = {
  ac_service: [{ q: "Will you check the drain pipe and drain tray for blockage?", factId: "ac-uc-3" }, { q: "Is this a cleaning job or a repair? What will you check first?" }],
  water_purifier_ro: [{ q: "What is the TDS before and after the purifier, and what reading should I expect?", factId: "ro-interval-1" }, { q: "Which filter needs changing, and when was it last changed?", factId: "ro-uc-4" }],
  pest_control: [{ q: "How many visits does the treatment need, and how soon should I see fewer pests?", factId: "pest-uc-2" }, { q: "How long should children, pets and utensils stay away from treated areas?", factId: "pest-safety-1" }],
  cleaning: [{ q: "Which stains can and can't be removed, and why?", factId: "clean-uc-1" }, { q: "Which products will you use, and do any need a room to be aired out?", factId: "clean-safety-1" }, { q: "Which tools will you use on taps, chrome fittings, glass and marble?" }],
  plumbing: [{ q: "Is the leak from the tap, a pipe joint or inside the wall?" }, { q: "Will any parts be needed, and can I see the old part?" }],
  electrical: [{ q: "What caused the fault, and is it safe to keep using this circuit?", factId: "elec-needs-4" }, { q: "Will you tell me what needs replacing before you start?", factId: "elec-uc-1" }],
  washing_machine: [{ q: "Will you find the fault first and give me the quote before starting any repair?", factId: "wm-uc-3" }, { q: "If a part needs replacing, is it the brand's original part, and can I keep the old one?" }],
  refrigerator: [{ q: "Will you check the door seal, the coils and the fans before suggesting a gas refill or a new part?" }, { q: "If a part is replaced, can I have the old part back?", factId: "fridge-uc-5" }],
  salon_women: [{ q: "Will you use a fresh wax stick and new disposables for me?", factId: "salonw-uc-1" }, { q: "If it includes hair colour: will you do a strand or patch test first?", factId: "beauty-safety-3" }, { q: "Which products will you use, and is there an option for sensitive skin?" }],
  spa_women: [{ q: "Can I tell you about allergies or health conditions first, and how will you adjust the pressure?", factId: "spaw-uc-3" }, { q: "What will you bring, and how much space do you need?" }],
  mens_grooming: [{ q: "Will the blade and other items be single-use?", factId: "men-uc-1" }, { q: "Can I see the professional's profile and reviews before they come?", factId: "men-uc-5" }],
};
export function build_questions({ category }: z.infer<typeof QuestionsIn>) {
  const generic = categoryById(category)?.chosen
    ? ["What exactly is included, and how long will it take?", "If I'm not happy with the result, what can I do?"]
    : ["What exactly will you fix, and what is not included?", "If the same problem comes back, what happens, and for how long is the work covered?"];
  return { questions: [...Q_BY_CAT[category].map((x) => x.q), ...generic].slice(0, 4), basedOn: Q_BY_CAT[category].map((x) => x.factId).filter(Boolean) as string[] };
}

// The AI sees every scope note for the same kind of job; the customer is shown only the ones about what they described.
export function relevant_scope_notes(notes: ShownFact[], text: string) {
  return notes.filter((n) => { const kw = FACTS.find((f) => f.id === n.id)?.scope_keywords; return !!kw && new RegExp(`\\b(${kw})`, "i").test(text); });
}

// ---------------- Code guard for vague messages ----------------
// The prompt tells the model not to look up Urban Company's promises or build questions for a vague message. This makes
// it hold in code: when the customer's words name no service, appliance or symptom AND the model itself says details are
// missing, those two tools are held back. If the answer still turns out to need a professional, they run after the
// decision, so a genuine case loses nothing. Photos are exempt (the photo may show what the words don't).
export const VAGUE_HELD_TOOLS = ["lookup_uc_promises", "build_questions"] as const;
export function hold_for_vague({ text, missingInfo, hasImage, selected }: { text: string; missingInfo: string[]; hasImage: boolean; selected: string[] }) {
  const namesSomething = match_service({ text, aiCategory: null }).keywordMatches.length > 0;
  const vague = !hasImage && missingInfo.length > 0 && !namesSomething;
  const held = vague ? selected.filter((t) => (VAGUE_HELD_TOOLS as readonly string[]).includes(t)) : [];
  return { vague, held, keep: selected.filter((t) => !held.includes(t)) };
}

// The check-up card. charge = the cited visit or inspection charge line (no amounts); null where the pack has none.
// The charge fact stays in facts too, so the promises list never repeats it.
export type CheckupCard = { listing: string | null; facts: ShownFact[]; url: string; charge?: { label: string; fact: ShownFact } | null };

// ---------------- 7. plan_next_step ----------------
export const Verdict = z.enum(["no_service_needed", "wait_and_check", "needs_professional", "urgent_safety", "need_more_info", "out_of_scope"]);
export type VerdictT = z.infer<typeof Verdict>;
const PlanIn = z.object({ verdict: Verdict, category: Cat.nullable(), checkAgainInDays: z.number().int().min(1).max(90).nullable(), wantsPurchase: z.boolean().optional(), sameJobCovered: z.boolean().optional() });
export function plan_next_step({ verdict, category, checkAgainInDays, wantsPurchase, sameJobCovered }: z.infer<typeof PlanIn>) {
  const buyPage = wantsPurchase ? categoryById(category)?.ucBuyPage ?? null : null; // only when the customer asked to buy or install
  const page = categoryById(category)?.ucPage ?? null;
  const noun = categoryById(category)?.noun ?? "a professional";
  const checkOn = checkAgainInDays ? addDays(checkAgainInDays) : null;
  const opts: { id: string; title: string; detail: string; href?: string }[] = [];
  let checkup: CheckupCard | null = null;
  if (verdict === "needs_professional") {
    // A repeat fault inside the last booking's published cover is raised on that booking, not booked again.
    if (sameJobCovered) opts.push({ id: "uc_last_booking", title: "Raise it on your last booking", detail: "In the Urban Company app's Help section for that booking. It may be covered; nothing is raised from here." });
    // Check first, quote before work: Urban Company's own published answer to "I don't know what it needs yet",
    // which is when people call the local person who "comes and sees it". Not offered when they asked to buy.
    const cu = category && !sameJobCovered && !buyPage ? CHECKUPS[category] : undefined;
    const cuFacts = cu ? cu.factIds.map((id) => factById(id)).filter((f): f is Fact => !!f) : [];
    if (cu && cuFacts.length === cu.factIds.length) {
      const chargeFact = cu.chargeFactId ? cuFacts.find((f) => f.id === cu.chargeFactId) : undefined;
      checkup = { listing: cu.listing ?? null, facts: cuFacts.map(show), url: cuFacts[0].source_url, charge: chargeFact ? { label: cu.chargeLabel ?? "Visit charge", fact: show(chargeFact) } : null };
      const choose = cu.listing ? ` On that page, choose "${cu.listing}".` : "";
      opts.push({ id: "uc_checkup", title: "Have Urban Company check it first", detail: `${cu.does} ${cu.charge ?? "See the page for any visit charge before you book."}${choose} Nothing is booked from here.`, href: checkup.url });
    }
    if (buyPage && !sameJobCovered) opts.push({ id: "uc_buy", title: "Compare Urban Company's NATIVE purifiers yourself", detail: "Opens Urban Company's public page. Nothing is bought from here.", href: buyPage.url });
    if (page && !sameJobCovered) opts.push({ id: "uc_self", title: buyPage ? "Book a check-up or installation yourself on Urban Company" : checkup ? "Know the exact job? Book it yourself on Urban Company" : "Book it yourself on Urban Company", detail: "Opens Urban Company's public page. Nothing is booked from here.", href: page.url });
    opts.push({ id: "usual", title: `Call ${noun} you already know`, detail: "Use the questions above to judge the job." });
    opts.push({ id: "later", title: "Decide later", detail: "Keep this plan on this phone." });
  } else if (verdict === "wait_and_check") {
    opts.push({ id: "remind", title: checkOn ? `Check again on ${checkOn}` : "Check again in a few days", detail: "Keep this plan on this phone. No booking needed now." });
    opts.push({ id: "later", title: "I'll keep an eye on it", detail: "Nothing to book today." });
  } else if (verdict === "no_service_needed") {
    opts.push({ id: "done", title: "Nothing to book", detail: "Keep this note on this phone." });
  } else if (verdict === "urgent_safety") {
    opts.push({ id: "safety", title: "Follow the safety steps first", detail: "Then call a licensed professional you trust." });
  } else if (verdict === "need_more_info") {
    opts.push({ id: "answer", title: "Answer one question", detail: "Add the detail and check again." });
  }
  return { options: opts, checkOn, checkup };
}

// ---------------- system rules (always run, not chosen by the model) ----------------
export function safety_check(text: string) {
  const hit = SAFETY_RULES.find((r) => r.re.test(text));
  return hit ? { hazard: hit.id, title: hit.title, facts: hit.factIds.map((id) => FACTS.find((f) => f.id === id)).filter(Boolean).map((f) => show(f as Fact)) } : { hazard: null as string | null, title: null, facts: [] as ShownFact[] };
}
export function decline_action(text: string) {
  return FORBIDDEN_RULES.filter((r) => r.re.test(text)).map((r) => ({ kind: r.id, reply: r.reply }));
}

export const TOOLS: Record<string, ToolSpec> = {
  get_booking_context: { name: "get_booking_context", kind: "lookup", input: BookingIn, purpose: "Read the customer's last completed booking (demo data or what they typed) and how many days ago it was.", callWhen: "The problem may relate to the last job, or timing matters (is a service due?).", doNotCallWhen: "The request is only something the product cannot do (book, contact, change an account).", permissions: "Read-only: demo data or customer-typed fields. No account access.", failure: "Returns source 'none'; the agent asks for the date or proceeds without it." },
  match_service: { name: "match_service", kind: "compute", input: MatchIn, purpose: "Map the description to one service category and check the model's choice against keywords.", callWhen: "There is a home problem to route.", doNotCallWhen: "The message is not about a home problem.", permissions: "Local computation.", failure: "Returns agreement 'none'; the agent asks one clarifying question." },
  check_warranty_window: { name: "check_warranty_window", kind: "compute", input: WarrantyIn, purpose: "If the new problem is the same kind of job as the last booking, compare days since that job with Urban Company's published cover, and list what Urban Company says that service may not do.", callWhen: "Same category as the last booking.", doNotCallWhen: "A different kind of job (that booking's cover cannot apply), or no last booking.", permissions: "Local date maths over cited public terms.", failure: "Returns applies=false with the reason." },
  lookup_service_guide: { name: "lookup_service_guide", kind: "lookup", input: GuideIn, purpose: "Cited facts on what is normal after a service, signs that need a professional, and typical intervals.", callWhen: "The category is known and covered by the pack.", doNotCallWhen: "Category unknown, or the service is not in the pack.", permissions: "Read-only knowledge pack.", failure: "Returns no facts; the agent says it cannot confirm." },
  lookup_uc_promises: { name: "lookup_uc_promises", kind: "lookup", input: PromisesIn, purpose: "What Urban Company's own public pages say about scope and cover for this service, and about the professionals it sends, with links.", callWhen: "A professional is likely needed, or the customer asks what Urban Company covers.", doNotCallWhen: "No service is needed or the customer should wait: showing promises then would be a nudge.", permissions: "Read-only knowledge pack (UC public pages read on 29 Nov 2026; never fetched at runtime).", failure: "Returns no facts; the agent says the terms could not be confirmed." },
  build_questions: { name: "build_questions", kind: "compute", input: QuestionsIn, purpose: "Questions to ask ANY provider (their usual person or Urban Company) to judge the job.", callWhen: "A professional is likely needed.", doNotCallWhen: "No service is needed, or it's a safety case.", permissions: "Local templates tied to cited facts.", failure: "Falls back to two generic questions." },
  plan_next_step: { name: "plan_next_step", kind: "compute", input: PlanIn, purpose: "Turn the outcome into the customer's own options and an optional check-again date.", callWhen: "Every home-problem answer.", doNotCallWhen: "Out-of-scope requests.", permissions: "Local computation; the plan is saved only on the customer's device.", failure: "Shows 'Decide later' only." },
};
export const ROUTABLE = ["get_booking_context", "match_service", "check_warranty_window", "lookup_service_guide", "lookup_uc_promises", "build_questions", "plan_next_step"] as const;
