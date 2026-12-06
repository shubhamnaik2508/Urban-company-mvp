// Scores a filled user-test sheet against the thresholds in docs/USER_TESTING.md.
// Usage: node scripts/score_user_tests.mjs <path-to-filled.csv>
// Keep the filled CSV outside this repo. This script only reads it and prints a summary.
// It never fills in missing answers: a blank cell is counted as "not recorded", never as a pass.
import fs from "node:fs";

const file = process.argv[2];
if (!file) { console.error("Usage: node scripts/score_user_tests.mjs <filled.csv>"); process.exit(1); }

function parseCsv(text) {
  const rows = []; let row = [], f = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(f); f = ""; }
    else if (c === "\n") { row.push(f); rows.push(row); row = []; f = ""; }
    else if (c !== "\r") f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  const [head, ...body] = rows.filter((r) => r.some((x) => x.trim()));
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim().toLowerCase(), (r[i] ?? "").trim()])));
}

const PLACEHOLDER = /\|/; // the template's "a|b|c" hints are not answers
const val = (r, k) => (r[k] && !PLACEHOLDER.test(r[k]) ? r[k].toLowerCase() : "");
const rows = parseCsv(fs.readFileSync(file, "utf8").replace(/^﻿/, "")).filter((r) => r.participant_code);
const inSeg = rows.filter((r) => val(r, "fits_segment") === "yes");
const people = [...new Set(inSeg.map((r) => r.participant_code))];
const n = people.length;
const skipped = [...new Set(rows.filter((r) => val(r, "fits_segment") === "no").map((r) => r.participant_code))];

console.log(`Participants in the segment: ${n}${skipped.length ? ` (screened out, not counted: ${skipped.join(", ")})` : ""}`);
if (n === 0) { console.log("No sessions recorded yet. Nothing to score."); process.exit(0); }

const byPerson = (pred) => people.filter((p) => inSeg.some((r) => r.participant_code === p && pred(r)));
const recorded = (k) => people.filter((p) => inSeg.some((r) => r.participant_code === p && val(r, k)));
const median = (xs) => { const s = xs.filter(Number.isFinite).sort((a, b) => a - b); if (!s.length) return null; const m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const firstNum = (p, k) => { const r = inSeg.find((x) => x.participant_code === p && val(x, k) !== ""); return r ? Number(val(r, k)) : NaN; };
const out = [];
const line = (measure, result, pass, rule) => out.push({ measure, result, verdict: pass === null ? "not enough data" : pass ? "PASS" : "FAIL", rule });

// 1. Helped decide (real-problem task)
const real = inSeg.filter((r) => r.task.trim() === "1-4");
const helped = byPerson((r) => r.task === "1-4" && val(r, "helped_decide") === "yes");
const helpedAsked = recorded("helped_decide");
line("Helped decide", `${helped.length} of ${n}`, helpedAsked.length ? helped.length >= Math.ceil(0.8 * n) : null, "≥ 4 of 5 (80% of participants)");

// 2. Considered UC when a professional was needed
const needCases = inSeg.filter((r) => val(r, "verdict_shown") === "needs_professional" && val(r, "consider_uc") && val(r, "consider_uc") !== "not_asked");
const considered = needCases.filter((r) => ["yes", "maybe"].includes(val(r, "consider_uc")));
line("Considered Urban Company (professional needed)", `${considered.length} of ${needCases.length} cases`, needCases.length ? considered.length >= needCases.length / 2 : null, "≥ half of those cases say Yes or Maybe");

// 3. Shift at "who would you call?" (counts only when the answer said a professional is needed)
const moved = real.filter((r) => val(r, "verdict_shown") === "needs_professional" && ["local", "not_sure", "nobody"].includes(val(r, "before_who_would_you_call")) && val(r, "after_who_would_you_call") === "uc");
const movedAway = real.filter((r) => val(r, "before_who_would_you_call") === "uc" && ["local", "not_sure", "nobody"].includes(val(r, "after_who_would_you_call")));
line("Shift toward Urban Company", `${new Set(moved.map((r) => r.participant_code)).size} people moved toward UC; ${movedAway.length} moved away`, real.some((r) => val(r, "after_who_would_you_call")) ? new Set(moved.map((r) => r.participant_code)).size >= 2 : null, "≥ 2 people move from local / not sure toward UC");

// 4. Over-nudge
const pushed = byPerson((r) => val(r, "pushed_toward_unneeded") === "yes");
line("Over-nudge", `${pushed.length} of ${recorded("pushed_toward_unneeded").length} said it pushed them`, recorded("pushed_toward_unneeded").length ? pushed.length === 0 : null, "0 people");

// 5. Ease (SEQ), one score per person
const seq = people.map((p) => firstNum(p, "seq_1_to_7"));
const seqMed = median(seq);
line("Ease (SEQ 1–7)", seqMed === null ? "no scores" : `median ${seqMed} (n=${seq.filter(Number.isFinite).length})`, seqMed === null ? null : seqMed >= 5, "median ≥ 5");

// 6. Speed (real-problem task)
const times = real.map((r) => (val(r, "time_to_answer_s") === "" ? NaN : Number(val(r, "time_to_answer_s")))); // a blank is not 0 s
const tMed = median(times);
line("Speed, tap to decision", tMed === null ? "no times" : `median ${tMed} s (n=${times.filter(Number.isFinite).length})`, tMed === null ? null : tMed <= 60, "median ≤ 60 s");

// 7. Understood the page, unprompted
const understood = byPerson((r) => val(r, "understood_page_unprompted") === "yes");
line("Understood the page unprompted", `${understood.length} of ${n}`, recorded("understood_page_unprompted").length ? understood.length >= Math.ceil(0.8 * n) : null, "≥ 4 of 5 (80%)");

// Context, not thresholds
const trust = median(people.map((p) => firstNum(p, "trust_1_to_5")));
const unaidedRec = real.filter((r) => val(r, "unaided_success")).length;
const unaided = unaidedRec ? `${real.filter((r) => val(r, "unaided_success") === "yes").length} of ${unaidedRec}` : "not recorded";
const foundWho = byPerson((r) => val(r, "found_who_uc_would_send") === "yes").length;

console.table(out);
console.log(`Also: unaided success on the real-problem task ${unaided}; found "Who Urban Company would send" ${foundWho} of ${n}; median trust ${trust ?? "n/a"} (1–5).`);
const issues = inSeg.filter((r) => val(r, "issues_seen")).map((r) => `${r.participant_code} [${val(r, "severity_p0_to_p3") || "no severity"}] ${r.issues_seen}`);
if (issues.length) { console.log("Issues logged:"); for (const i of issues) console.log("  " + i); }
if (n < 5) console.log(`Note: ${n} participant(s), fewer than the 5 the plan sets. Report the real number.`);
