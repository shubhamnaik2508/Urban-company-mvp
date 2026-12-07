// Helps the browser's speech recogniser get home-service words right. Runs on the device; nothing is sent anywhere.
/* eslint-disable */
import { romanizeHindi } from "./romanize.js";

// Words people use to describe a home problem, in English and Roman Hinglish. When the recogniser offers
// several guesses for a phrase, the one that names more of these wins ("the kitchen tap" over "the kitchen top").
const WORDS = [
  "tap", "taps", "leak", "leaks", "leaking", "leakage", "drip", "drips", "dripping", "pipe", "pipes", "plumber", "plumbing",
  "toilet", "flush", "sink", "basin", "washbasin", "drain", "blocked", "clogged", "geyser", "heater", "motor", "tank",
  "ac", "cooling", "compressor", "remote", "gas", "fridge", "refrigerator", "freezer", "washing", "machine", "spin", "drum",
  "noise", "noisy", "fan", "ceiling", "switch", "switchboard", "socket", "plug", "wiring", "wire", "mcb", "fuse", "light",
  "lights", "bulb", "tubelight", "electrician", "inverter", "spark", "sparks", "shock", "smoke", "burning", "cockroach",
  "cockroaches", "termite", "termites", "pest", "rats", "mosquito", "mosquitoes", "bed", "bugs", "cleaning", "clean",
  "bathroom", "kitchen", "sofa", "carpet", "ro", "purifier", "filter", "facial", "waxing", "threading", "manicure",
  "pedicure", "haircut", "beard", "massage", "salon", "spa", "carpenter", "door", "hinge", "cupboard", "paint", "seepage",
  "damp", "wall", "tiles", "service", "repair",
  "nal", "tapak", "tapakta", "tapak", "paani", "pani", "pankha", "bijli", "safai", "kharab", "awaaz", "thanda", "garam",
  "band", "chal", "chalta", "chingari", "jhatka", "karant", "dhuan", "aag", "badbu", "seelan", "deewar", "deewaar", "naali",
  "kapde", "machine", "dhone", "keede", "chuhe", "deemak", "machchhar",
];
const VOCAB = new Set(WORDS);
const score = (t) => (t.toLowerCase().match(/[a-z]+/g) ?? []).filter((w) => VOCAB.has(w)).length;

// One result from the recogniser: its guesses, best first. Hindi guesses are compared after writing them in Roman letters.
// The recogniser's own first guess is kept unless another one names strictly more home-service words.
export function pickGuess(alternatives, hindi) {
  const list = Array.from(alternatives ?? [], (a) => String(a?.transcript ?? "")).filter((t) => t.trim());
  if (!list.length) return "";
  const read = (t) => (hindi ? romanizeHindi(t) : t);
  let best = list[0], bestScore = score(read(list[0]));
  for (const t of list.slice(1)) { const s = score(read(t)); if (s > bestScore) { best = t; bestScore = s; } }
  return best;
}

// Spellings the English recogniser often gets wrong for these words.
const FIXES = [
  [/\b(geezer|geezers|geyzer|geaser|geasers|guyser|guysers|gieser)\b/gi, "geyser"],
  [/\bA\.\s?C\.?(?=\s|$|[,.?!])/g, "AC"],
  [/\bR\.\s?O\.?(?=\s|$|[,.?!])/g, "RO"],
  [/\bM\.\s?C\.\s?B\.?(?=\s|$|[,.?!])/g, "MCB"],
  [/\b(tube light|tube-light)\b/gi, "tubelight"],
];
export function tidyEnglish(text) {
  let t = String(text ?? "");
  for (const [re, to] of FIXES) t = t.replace(re, to);
  return t;
}

// Phrases to favour, for browsers that support on-device recognition with phrase hints (newer Chrome).
export const VOICE_PHRASES = ["tap", "leaking", "dripping", "geyser", "AC", "fridge", "washing machine", "ceiling fan", "switch", "socket", "MCB", "plumber", "electrician", "cockroach", "termite", "water purifier", "RO", "deep cleaning", "bathroom", "kitchen", "seepage", "facial", "waxing", "threading", "massage", "haircut"];
