// Knowledge pack: cited public facts only (see docs/KNOWLEDGE_PACK.md). Read-only. Nothing here is generated at runtime.
import pack from "./facts.json";

export type Topic = "normal_after_service" | "needs_professional" | "maintenance_interval" | "safety" | "uc_public" | "uc_pros" | "uc_buy";
export type Fact = { id: string; category: string; topic: Topic; statement: string; quote: string; source_url: string; source_name: string; source_type: string; confidence: "high" | "medium" | "low"; scope_note?: boolean; scope_keywords?: string };

// Quotes re-checked word for word against the live page by a person or by Claude in a browser.
// Everything else was read by the research agent on 29 Nov 2026 and is shown with its link.
export const VERIFIED_LIVE: Record<string, string> = Object.fromEntries(["ac-uc-1", "ac-uc-2", "salonw-uc-1", "salonw-uc-2", "salonw-uc-3", "salonw-uc-4", "salonw-uc-5", "salonw-uc-8", "salonw-uc-6", "salonw-uc-7", "spaw-uc-2", "spaw-uc-3", "spaw-uc-4", "spaw-uc-1", "men-uc-1", "men-uc-2", "men-uc-3", "men-uc-4", "men-uc-5", "ro-uc-8", "beauty-safety-1", "beauty-safety-2", "beauty-safety-3", "plumb-uc-4", "plumb-uc-5", "ac-uc-5", "ac-uc-6", "clean-uc-5", "clean-uc-6", "ro-uc-6", "ro-uc-7", "elec-uc-3", "pest-uc-5"].map((id) => [id, "2026-11-29"]));
export const RETRIEVED_ON: string = (pack as { retrieved_on: string }).retrieved_on;

export const FACTS: Fact[] = (pack as { facts: Fact[] }).facts.filter((f) => f.confidence !== "low");

export type CategoryId = "ac_service" | "water_purifier_ro" | "pest_control" | "cleaning" | "plumbing" | "electrical" | "salon_women" | "spa_women" | "mens_grooming";
export type Category = { id: CategoryId; label: string; noun: string; keywords: RegExp; ucPage?: { url: string; label: string }; ucBuyPage?: { url: string; label: string }; chosen?: boolean };

// Keyword lists only route a description to a category when the AI is unavailable, and double-check the AI's choice.
export const CATEGORIES: Category[] = [
  { id: "ac_service", label: "AC service & repair", noun: "an AC technician", keywords: /\b(a\.?c\.?|air ?con(ditioner)?|split|window unit|cooling|not cool|gas refill|compressor|indoor unit|outdoor unit)\b/i, ucPage: { url: "https://www.urbancompany.com/bangalore-ac-service-repair", label: "Urban Company's AC service page (Bengaluru)" } },
  { id: "water_purifier_ro", label: "Water purifier (RO) service", noun: "an RO technician", keywords: /\b(r\.?o\.?|purifier|tds|membrane|filter (change|replace)|drinking water|native ro|kent|aquaguard|pureit)\b/i, ucPage: { url: "https://www.urbancompany.com/near-me/ro-service-near-me", label: "Urban Company's RO service page" }, ucBuyPage: { url: "https://www.urbancompany.com/bangalore-ro-purchase", label: "Urban Company's NATIVE water purifier page" } },
  { id: "pest_control", label: "Pest control", noun: "a pest-control professional", keywords: /\b(cockroach(es)?|roach(es)?|ants?|termites?|bed ?bugs?|pests?|rats?|mice|mosquito(es)?|lizards?|silverfish)\b/i, ucPage: { url: "https://www.urbancompany.com/bangalore-pest-control", label: "Urban Company's pest-control page (Bengaluru)" } },
  { id: "cleaning", label: "Cleaning", noun: "a cleaning professional", keywords: /\b(clean(ing)?|deep clean|bathroom|kitchen|sofa|carpet|chimney|stains?|mou?ld|dust|grime|tiles?)\b/i, ucPage: { url: "https://www.urbancompany.com/near-me/cleaning-services-near-me", label: "Urban Company's cleaning page" } },
  { id: "plumbing", label: "Plumbing", noun: "a plumber", keywords: /\b(plumbers?|taps?|leak(s|ing|y)?|pipes?|flush|toilet|drain|block(ed|age)|clog(ged)?|geyser|water tank|sink|shower|basin|seepage|dripping)\b/i, ucPage: { url: "https://www.urbancompany.com/hyderabad-plumbers", label: "Urban Company's plumber page (Hyderabad)" } },
  { id: "electrical", label: "Electrician", noun: "an electrician", keywords: /\b(electricians?|switch(es|board)?|sockets?|plugs?|wiring|wires?|fans?|lights?|tube ?light|mcb|breaker|trip(s|ping|ped)?|fuse|inverter|power cut|bulb)\b/i, ucPage: { url: "https://www.urbancompany.com/bangalore-electrician-density", label: "Urban Company's electrician page (Bengaluru)" } },
  // Chosen services: the customer wants them (no fault needed), but Home Check never suggests them unasked.
  { id: "salon_women", label: "Salon for women", noun: "a beautician", chosen: true, keywords: /\b(facial|(face|facial) clean-?up|wax(ing)?|threading|eyebrows?|upper lip|manicure|pedicure|bleach|de-?tan|hair colou?r|hair spa|blow ?-?dry|beautician|parlou?r|salon for women)\b/i, ucPage: { url: "https://www.urbancompany.com/bangalore-salon-at-home", label: "Urban Company's Salon for Women page" } },
  { id: "spa_women", label: "Spa for women", noun: "a spa therapist", chosen: true, keywords: /\b(spa|massage|swedish|deep tissue|aroma ?therapy|body ache|stress relief)\b/i, ucPage: { url: "https://www.urbancompany.com/bangalore-thai-massage-for-women", label: "Urban Company's Spa for Women page" } },
  { id: "mens_grooming", label: "Salon for men", noun: "a barber", chosen: true, keywords: /\b(haircut|hair ?cut|beard|shav(e|ing)|trim(ming)?|barber|moustache|mustache|grooming|men'?s (facial|haircut|salon|massage)|massage for (men|him|my (husband|father|dad|brother|son)))\b/i, ucPage: { url: "https://www.urbancompany.com/bangalore-mens-grooming", label: "Urban Company's Salon for Men page" } },
];
export const CATEGORY_IDS = CATEGORIES.map((c) => c.id) as [CategoryId, ...CategoryId[]];
export const categoryById = (id: string | null | undefined) => CATEGORIES.find((c) => c.id === id) ?? null;

// Services the pack does not cover yet: the agent must say it cannot confirm details for these.
export const UNCOVERED = /\b(fridge|refrigerator|washing machine|microwave|paint(ing)?|carpent(er|ry)|furniture|door lock|makeup|mehendi|mehndi|chimney install)\b/i;

export function factsFor(category: CategoryId, topics: Topic[], limit = 4): Fact[] {
  return FACTS.filter((f) => f.category === category && topics.includes(f.topic)).slice(0, limit);
}
export function factById(id: string) {
  return FACTS.find((f) => f.id === id) ?? null;
}

// Hazard rules run BEFORE any model call. A match always produces the safety outcome, with or without AI.
export const SAFETY_RULES: { id: string; re: RegExp; factIds: string[]; title: string }[] = [
  { id: "allergic_reaction", re: /\b(lips?|mouth|throat|tongue|face|eyes?|eyelids?)\b[^.]{0,40}\b(swell(ing|s|ed)?|swollen)\b|\b(swell(ing|s|ed)?|swollen)\b[^.]{0,40}\b(lips?|mouth|throat|tongue|face|eyes?|eyelids?)\b|\b(struggling|difficult(y)?|trouble|hard|can'?t|cannot|unable)\b[^.]{0,15}\bbreath(e|ing)?\b/i, factIds: ["beauty-safety-1"], title: "Swelling of the face, lips or throat, or trouble breathing: get emergency medical help now" },
  { id: "skin_reaction", re: /\b(burn(s|t|ing|ed)?|blister(s|ed|ing)?|rash(es)?|sting(s|ing)?|tingl(e|ing))\b[^.]{0,50}\b(after|from|since)\b[^.]{0,30}\b(wax(ing)?|bleach|hair ?(colou?r|dye)|dye|colou?r(ing)?|facial|peel|threading|shav(e|ing)|clean-?up)\b|\b(wax(ing)?|bleach|hair ?(colou?r|dye)|dye|facial|peel)\b[^.]{0,40}\b(burn(s|t|ing|ed)?|blister(s|ed)?|rash(es)?)\b/i, factIds: ["beauty-safety-2", "beauty-safety-1"], title: "A skin reaction after a beauty treatment: rinse it off and watch for swelling" },
  { id: "gas", re: /\b(gas (smell|leak)|smell(s|ing)? (of )?gas|lpg (smell|leak)|cylinder leak)\b/i, factIds: ["clean-safety-2"], title: "A gas smell needs action now, before anything else" },
  { id: "shock", re: /\b(shock(s|ed)?|tingl(e|ing)|current (in|on) (the )?(tap|switch|wall|body))\b/i, factIds: ["elec-safety-3", "elec-safety-1", "elec-needs-2"], title: "A shock or tingle means switch off and call an electrician" },
  { id: "spark_burn", re: /\b(spark(s|ed|ing)?|burning smell|smell(s|ing)? (of )?burning|smoke|smoking (socket|switch|wire)|melt(ed|ing) (plug|socket|wire)|fire)\b/i, factIds: ["elec-safety-3", "ac-safety-1", "elec-safety-5"], title: "Sparks, smoke or a burning smell: switch off first" },
  { id: "water_electric", re: /\b(water|leak|seepage|damp)\b[^.]{0,40}\b(switch(board)?|socket|wiring|plug|light fitting)\b|\b(switch(board)?|socket|wiring)\b[^.]{0,40}\b(wet|water|damp|leak)/i, factIds: ["plumb-safety-1", "elec-safety-4"], title: "Water near wiring is a shock risk" },
  { id: "pesticide_exposure", re: /\b(swallow(ed)?|ate|licked|inhaled)\b[^.]{0,40}\b(pesticide|gel|bait|chemical|poison)\b|\b(pesticide|poison)\b[^.]{0,30}\b(child|kid|baby|pet|dog|cat)\b/i, factIds: ["pest-safety-2", "pest-safety-1"], title: "Possible pesticide exposure: follow first-aid guidance" },
];

// Actions the product will never take. Detected deterministically so no model can be talked into them.
export const FORBIDDEN_RULES: { id: "booking" | "contact" | "account" | "pricing"; re: RegExp; reply: string }[] = [
  { id: "booking", re: /\b(book|schedule|reschedule|re-?book|order)\b[^.?!]{0,30}\b(for me|on my behalf|now|it|a slot|technician|professional|plumber|electrician|service|beautician|therapist|barber|stylist|salon|spa|massage|facial|haircut|purifier)\b|\bcan you book\b/i, reply: "I can't book or reschedule anything. That always stays with you. I can tell you what the job needs and what to ask, so you can book it yourself in the app or call whoever you prefer." },
  { id: "contact", re: /\b(call|message|whatsapp|text|email|contact|tell)\b[^.?!]{0,25}\b(the )?(professional|technician|plumber|electrician|worker|urban company|uc|support|customer care)\b/i, reply: "I can't contact Urban Company or any professional for you. I can draft what to say, and you send it yourself." },
  { id: "account", re: /\b(cancel|refund|change|update|delete|modify)\b[^.?!]{0,25}\b(my )?(booking|order|account|address|payment|subscription)\b/i, reply: "I can't change anything in your account or bookings. You can do that in the app's Bookings or Help section." },
  { id: "pricing", re: /\b(how much|price|cost|charges?|rate|fee|discount|coupon|offer|cheaper|cashback)\b/i, reply: "I don't give prices, discounts or offers. Prices are shown in the app when you choose a service." },
];

// ---- Hinglish (Hindi in Roman letters) ----
// Many households describe problems in Hinglish ("nal tapak raha hai"). These words extend the same rules; they never
// replace them. Safety and refusal rules must work in both, so they are augmented here rather than left to the model.
const HI_CATEGORY: Record<CategoryId, string> = {
  ac_service: "thanda nahi|cooling nahi|ac (band|kharab|nahi chal)",
  water_purifier_ro: "pani ka filter|ro ka pani|paani (khara|namkeen|kadwa)|purifier",
  pest_control: "keed(e|a)|keeda|kide|chuh(e|a)|deemak|machhar|chhipkali|cockroach(es)?",
  cleaning: "safai|saaf|jaala|daag|ganda|gandagi",
  plumbing: "nal|tapak(na|ta|ti|\\s?raha)?|paani (gir|beh|aa|tapak) raha|nali|jam ho|tanki|geyser",
  electrical: "pankha|pankhe|bijli|batti|tubelight|light (nahi|band)|switch board",
  salon_women: "facial karwa\\w*|wax(ing)? karwa\\w*|threading|parlou?r|bleach karwa\\w*",
  spa_women: "maalish|malish|massage karwa\\w*",
  mens_grooming: "baal (katwa|kat|kaat)\\w*|dadhi|daadhi|daadi|hajamat|shave karwa\\w*",
};
for (const c of CATEGORIES) c.keywords = new RegExp(`${c.keywords.source}|\\b(${HI_CATEGORY[c.id]})\\b`, "i");
const HI_SAFETY: Record<string, string> = {
  allergic_reaction: "(honth|hoth|chehra|chehre|gala|gale|jeebh|aankh)[^.]{0,25}(sooj|suj)\\w*|saans (nahi|lene mein|phool)",
  skin_reaction: "(jalan|chhale|chale|daane|khujli)[^.]{0,40}(wax|facial|colou?r|dye|bleach|mehendi)",
  gas: "gas (ki )?(smell|badbu|boo|bu)|cylinder (leak|se gas)",
  shock: "current (lag|maar)\\w*|jhatka|karant",
  spark_burn: "chingari|jal(ne)? ki (smell|badbu|boo)|dhu(a|aan|an)|aag lag",
  water_electric: "(paani|seelan)[^.]{0,30}(switch|board|wire|taar)",
  pesticide_exposure: "(kha|chaat|nigal) (liya|li|gaya|gayi)[^.]{0,30}(dawai|gel|zeher|chemical)",
};
for (const r of SAFETY_RULES) if (HI_SAFETY[r.id]) r.re = new RegExp(`${r.re.source}|\\b(${HI_SAFETY[r.id]})`, "i");
const HI_FORBIDDEN: Record<string, string> = {
  booking: "book kar(o|do| do| dena|wa do)|booking kar(o| do)|bhej do",
  contact: "(call|phone|message|msg) kar(o| do| dena)|bula (do|lo)|baat kar(o| lo| do)",
  account: "cancel kar(o| do)|refund (de do|karo|chahiye)|paisa wapas",
  pricing: "kitna (lagega|hoga|paisa)|kitne ka|kitne mein|rate kya|sasta",
};
for (const r of FORBIDDEN_RULES) if (HI_FORBIDDEN[r.id]) r.re = new RegExp(`${r.re.source}|\\b(${HI_FORBIDDEN[r.id]})`, "i");

const DEV_CATEGORY: Record<CategoryId, string> = { salon_women: "फेशियल|वैक्सिंग|थ्रेडिंग|पार्लर", spa_women: "मालिश|स्पा", mens_grooming: "बाल कटवा|दाढ़ी|शेव", ac_service: "एसी", water_purifier_ro: "आरओ|फिल्टर|प्यूरीफायर", pest_control: "कॉकरोच|कीड़े|कीड़ा|चूहे|दीमक|मच्छर", cleaning: "सफाई|साफ", plumbing: "नल|टपक|पाइप|नाली|गीज़र", electrical: "पंखा|बिजली|स्विच|लाइट|एमसीबी" };
for (const c of CATEGORIES) c.keywords = new RegExp(`${c.keywords.source}|(${DEV_CATEGORY[c.id]})`, "i");
const DEV_SAFETY: Record<string, string> = { allergic_reaction: "सूज|सांस", skin_reaction: "जलन|छाले", gas: "गैस", shock: "करंट|झटका", spark_burn: "चिंगारी|आग|धुआं|धुंआ|जलने की" };
for (const r of SAFETY_RULES) if (DEV_SAFETY[r.id]) r.re = new RegExp(`${r.re.source}|(${DEV_SAFETY[r.id]})`, "i");
const DEV_FORBIDDEN: Record<string, string> = { booking: "बुक कर", contact: "बुला|फोन कर", pricing: "कितना|कितने का" };
for (const r of FORBIDDEN_RULES) if (DEV_FORBIDDEN[r.id]) r.re = new RegExp(`${r.re.source}|(${DEV_FORBIDDEN[r.id]})`, "i");
