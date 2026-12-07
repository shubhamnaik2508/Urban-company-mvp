// Turns Hindi in Devanagari into everyday Hinglish in Roman letters, for example
// "किचन का नल टपक रहा है" -> "kitchen ka nal tapak raha hai". Latin text passes through unchanged.
// Used on voice input: the browser's Hindi recogniser writes Devanagari, while Home Check's
// examples, Hinglish rules and answers use Roman letters. Runs on the device; nothing is sent anywhere.
/* eslint-disable */

// Words whose plain letter-by-letter spelling would look odd or miss the app's Hinglish rules:
// mostly English loanwords (स्विच -> switch) and common Hinglish spellings (में -> mein).
const WORDS = {
  "किचन": "kitchen", "किचेन": "kitchen", "बाथरूम": "bathroom", "टॉयलेट": "toilet", "टॉइलेट": "toilet", "फ्लश": "flush",
  "वॉशबेसिन": "washbasin", "बेसिन": "basin", "सिंक": "sink", "टैप": "tap", "पाइप": "pipe", "पाईप": "pipe", "लीक": "leak",
  "लीकेज": "leakage", "गीजर": "geyser", "गीज़र": "geyser", "मोटर": "motor", "पंप": "pump", "टैंक": "tank", "ड्रेन": "drain",
  "ब्लॉक": "block", "ब्लॉकेज": "blockage", "जाम": "jam", "स्विच": "switch", "स्विचबोर्ड": "switchboard", "बोर्ड": "board",
  "सॉकेट": "socket", "प्लग": "plug", "वायर": "wire", "वायरिंग": "wiring", "लाइट": "light", "बल्ब": "bulb",
  "ट्यूबलाइट": "tubelight", "फैन": "fan", "एमसीबी": "MCB", "फ्यूज": "fuse", "फ्यूज़": "fuse", "इन्वर्टर": "inverter",
  "इनवर्टर": "inverter", "मीटर": "meter", "शॉक": "shock", "स्पार्क": "spark", "स्मोक": "smoke", "शॉर्ट": "short",
  "सर्किट": "circuit", "गैस": "gas", "सिलेंडर": "cylinder", "सिलिंडर": "cylinder", "स्मेल": "smell", "एसी": "AC",
  "कूलिंग": "cooling", "कूलर": "cooler", "फ्रिज": "fridge", "फ्रिज़": "fridge", "रेफ्रिजरेटर": "refrigerator",
  "फ्रीजर": "freezer", "फ्रीज़र": "freezer", "वॉशिंग": "washing", "वाशिंग": "washing", "मशीन": "machine", "आरओ": "RO",
  "फिल्टर": "filter", "प्यूरीफायर": "purifier", "सर्विस": "service", "सर्विसिंग": "servicing", "रिपेयर": "repair",
  "मैकेनिक": "mechanic", "टेक्नीशियन": "technician", "प्लंबर": "plumber", "प्लम्बर": "plumber",
  "इलेक्ट्रीशियन": "electrician", "इलेक्ट्रिशियन": "electrician", "कारपेंटर": "carpenter", "क्लीनिंग": "cleaning",
  "डीप": "deep", "पेंट": "paint", "पेंटिंग": "painting", "पेस्ट": "pest", "कंट्रोल": "control", "कॉकरोच": "cockroach",
  "टर्माइट": "termite", "फेशियल": "facial", "वैक्सिंग": "waxing", "वैक्स": "wax", "थ्रेडिंग": "threading",
  "मसाज": "massage", "मसाज़": "massage", "स्पा": "spa", "पार्लर": "parlour", "सैलून": "salon", "हेयरकट": "haircut",
  "हेयर": "hair", "कलर": "colour", "डाई": "dye", "ब्लीच": "bleach", "मैनीक्योर": "manicure", "पेडीक्योर": "pedicure",
  "क्लीनअप": "cleanup", "शेव": "shave", "बुक": "book", "बुकिंग": "booking", "अर्बन": "Urban", "कंपनी": "Company",
  "ऐप": "app", "फोन": "phone", "फ़ोन": "phone", "कॉल": "call", "मैसेज": "message", "कैंसिल": "cancel", "रिफंड": "refund",
  "रेट": "rate", "प्राइस": "price", "वारंटी": "warranty", "गारंटी": "guarantee", "प्रॉब्लम": "problem",
  "प्रोब्लम": "problem", "प्रॉब्लेम": "problem", "इश्यू": "issue", "चेक": "check", "ओके": "ok", "प्लीज": "please",
  "प्लीज़": "please", "सेटिंग": "setting", "सेटिंग्स": "settings", "टेम्परेचर": "temperature", "रिमोट": "remote",
  "डोर": "door", "नॉइज़": "noise", "नॉइज": "noise", "नॉइस": "noise", "साउंड": "sound", "वाइब्रेशन": "vibration",
  "ड्रम": "drum", "बेल्ट": "belt", "कंप्रेसर": "compressor", "कंप्रेशर": "compressor", "आउटडोर": "outdoor",
  "इनडोर": "indoor", "यूनिट": "unit", "मिनट": "minute", "पावर": "power", "बटन": "button", "डिस्प्ले": "display",
  "एरर": "error", "कोड": "code", "ऑन": "on", "ऑफ": "off", "टाइम": "time",
  // Hindi words with a usual Hinglish spelling.
  "में": "mein", "मैं": "main", "नहीं": "nahi", "नही": "nahi", "हाँ": "haan", "हां": "haan", "गई": "gayi", "गयी": "gayi",
  "गईं": "gayin", "गए": "gaye", "गये": "gaye", "हुई": "hui", "हुए": "hue", "वह": "woh", "वो": "woh", "यह": "yeh", "ये": "ye",
  "कोई": "koi", "कुछ": "kuch", "पहले": "pehle", "ज़्यादा": "zyada", "ज्यादा": "zyada", "थोड़ा": "thoda", "थोड़ी": "thodi",
  "वापस": "wapas", "दवाई": "dawai", "दवा": "dawa", "ज़हर": "zeher", "जहर": "zeher", "आवाज़": "awaaz", "आवाज": "awaaz",
  "दरवाज़ा": "darwaza", "दरवाजा": "darwaza", "गर्म": "garam", "चाहिए": "chahiye", "चाहिये": "chahiye",
  "हॉल": "hall", "लिए": "liye", "लिये": "liye", "खराब": "kharab", "ख़राब": "kharab", "बाद": "baad", "दिक्कत": "dikkat",
  // Hazard words: spelled the way the safety rules' Hinglish lists spell them.
  "धुआं": "dhuan", "धुंआ": "dhuan", "धुआ": "dhua", "चिंगारी": "chingari", "छाले": "chhale", "मेहंदी": "mehendi",
  "मेंहदी": "mehendi", "झटके": "jhatke",
};
const norm = (w) => w.normalize("NFC").replace(/ँ/g, "ं").replace(/[‌‍]/g, "");
const DICT = new Map(Object.entries(WORDS).map(([k, v]) => [norm(k), v]));

const CONS = {
  "क": "k", "ख": "kh", "ग": "g", "घ": "gh", "ङ": "n", "च": "ch", "छ": "chh", "ज": "j", "झ": "jh", "ञ": "n",
  "ट": "t", "ठ": "th", "ड": "d", "ढ": "dh", "ण": "n", "त": "t", "थ": "th", "द": "d", "ध": "dh", "न": "n", "ऩ": "n",
  "प": "p", "फ": "ph", "ब": "b", "भ": "bh", "म": "m", "य": "y", "र": "r", "ऱ": "r", "ल": "l", "ळ": "l", "ऴ": "l",
  "व": "w", "श": "sh", "ष": "sh", "स": "s", "ह": "h",
  "क़": "q", "ख़": "kh", "ग़": "g", "ज़": "z", "ड़": "d", "ढ़": "dh", "फ़": "f", "य़": "y",
};
const NUKTA = { k: "q", kh: "kh", g: "g", j: "z", d: "d", dh: "dh", ph: "f", y: "y" };
const VOWEL = { "अ": "a", "आ": "aa", "इ": "i", "ई": "ee", "उ": "u", "ऊ": "oo", "ऋ": "ri", "ऍ": "e", "ऎ": "e", "ए": "e", "ऐ": "ai", "ऑ": "o", "ऒ": "o", "ओ": "o", "औ": "au" };
const MATRA = { "ा": "aa", "ि": "i", "ी": "ee", "ु": "u", "ू": "oo", "ृ": "ri", "ॄ": "ri", "ॅ": "e", "ॆ": "e", "े": "e", "ै": "ai", "ॉ": "o", "ॊ": "o", "ो": "o", "ौ": "au" };
const SHORT = { aa: "a", ee: "i", oo: "u" };
const LABIAL = new Set(["p", "ph", "b", "bh", "m", "f"]);

function word(w) {
  const key = norm(w);
  if (DICT.has(key)) return DICT.get(key);
  // Split into syllables: { c: consonant or null, v: vowel or null, inh: inherent "a", nas, vis }.
  const u = [];
  for (const ch of key) {
    const last = u[u.length - 1];
    if (CONS[ch]) u.push({ c: CONS[ch], v: "a", inh: true, nas: false, vis: false });
    else if (ch === "़") { if (last?.c && NUKTA[last.c]) last.c = NUKTA[last.c]; }
    else if (MATRA[ch]) { if (last?.c && last.inh) { last.v = MATRA[ch]; last.inh = false; } else u.push({ c: null, v: MATRA[ch], inh: false, nas: false, vis: false }); }
    else if (ch === "्") { if (last?.c) { last.v = null; last.inh = false; } }
    else if (VOWEL[ch]) u.push({ c: null, v: VOWEL[ch], inh: false, ind: true, nas: false, vis: false });
    else if (ch === "ं") { if (last) last.nas = true; }
    else if (ch === "ः") { if (last) last.vis = true; }
    else if (ch === "ॐ") u.push({ c: null, v: "om", inh: false, ind: true, nas: false, vis: false });
  }
  const n = u.length;
  // Hindi drops the written "a" at the end of a word (नल -> nal) ...
  if (n > 1 && u[n - 1].inh && !u[n - 1].nas && !u[n - 1].vis) u[n - 1].v = null;
  // ... and between a vowel and a consonant that carries a vowel (बदलना -> badalna, करता -> karta).
  for (let i = n - 2; i >= 1; i--) {
    const x = u[i], prev = u[i - 1], next = u[i + 1];
    if (x.c && x.inh && !x.nas && !x.vis && prev.v && next.c && next.v) x.v = null;
  }
  let out = "";
  u.forEach((x, i) => {
    let v = x.v ?? "";
    if (i === n - 1 && SHORT[v] && (n > 1 || !x.ind)) v = SHORT[v]; // पानी -> paani, रहा -> raha
    const nextC = u[i + 1]?.c;
    out += (x.c ?? "") + v + (x.nas ? (nextC && LABIAL.has(nextC) ? "m" : "n") : "") + (x.vis ? "h" : "");
  });
  return out;
}

export function romanizeHindi(text) {
  return String(text ?? "")
    .normalize("NFC")
    .replace(/[ऀ-ॣॱ-ॿ‌‍]+/g, (w) => word(w))
    .replace(/[।॥]/g, ".")
    .replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x0966))
    .replace(/ \./g, ".");
}

export const hasDevanagari = (t) => /[ऀ-ॿ]/.test(String(t ?? ""));
