// Scores a filled retest sheet (docs/retest_results_template.csv format) against the pass marks in docs/USER_TESTING.md.
// Reads the sheet only. A blank cell is "not recorded", never a pass. Prints the real number of people.
// Usage: node scripts/score_retest.mjs <path-to-filled.csv>
import fs from "fs";

const file = process.argv[2];
if (!file) { console.error("Usage: node scripts/score_retest.mjs <filled.csv>"); process.exit(1); }

function parseCsv(text) {
  const out = []; let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; continue; }
    if (c === '"') q = true; else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cell); out.push(row); row = []; cell = ""; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); out.push(row); }
  const [head, ...body] = out.filter((r) => r.some((x) => x.trim()));
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] ?? "").trim()])));
}

const rows = parseCsv(fs.readFileSync(file, "utf8").replace(/^﻿/, "")).filter((r) => r.code && r.code !== "EXAMPLE");
const v = (r, k) => (r[k] ?? "").toLowerCase();
const people = [...new Set(rows.map((r) => r.code))];
const inScreen = people.filter((p) => rows.some((r) => r.code === p && v(r, "fits_screen") === "yes"));
const outScreen = people.filter((p) => !inScreen.includes(p));
const real = rows.filter((r) => v(r, "scenario") === "real_need");
const noNeed = rows.filter((r) => v(r, "scenario") === "no_need");
const recorded = (rs, k) => rs.filter((r) => v(r, k) !== "");
const median = (xs) => { const s = xs.filter((x) => Number.isFinite(x)).sort((a, b) => a - b); if (!s.length) return null; const m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const num = (rs, k) => rs.map((r) => parseFloat(r[k])).filter((x) => Number.isFinite(x));
const line = (name, got, mark, met) => console.log(`${name.padEnd(34)} ${String(got).padEnd(30)} ${mark.padEnd(22)} ${met}`);
const verdict = (ok, n) => (n === 0 ? "Not recorded" : ok ? "Met" : "Not met");

console.log(`People: ${people.length} (${inScreen.length} fit the screen${outScreen.length ? `; outside it: ${outScreen.join(", ")}, counted` : ""})`);
console.log(`Rows: ${rows.length} (real need ${real.length}, no need ${noNeed.length})\n`);
line("Measure", "Result", "Pass mark", "Met?");

const done = recorded(real, "task_completed");
const doneYes = done.filter((r) => v(r, "task_completed") === "yes").length;
line("Task completion (unaided)", `${doneYes} of ${done.length}`, "≥ 80%", verdict(doneYes >= 0.8 * done.length, done.length));

const helped = recorded(real, "helped_decide");
const helpedYes = helped.filter((r) => v(r, "helped_decide") === "yes").length;
line("Helped decide", `${helpedYes} of ${helped.length}`, "≥ 80%", verdict(helpedYes >= 0.8 * helped.length, helped.length));

const clarity = median(num(real, "decision_clarity_1_to_5"));
line("Decision clarity (median 1–5)", clarity ?? "not recorded", "≥ 4", clarity === null ? "Not recorded" : clarity >= 4 ? "Met" : "Not met");

const pro = real.filter((r) => v(r, "verdict_shown").includes("professional"));
const proAsked = recorded(pro, "consider_uc").filter((r) => v(r, "consider_uc") !== "not_asked");
const proYes = proAsked.filter((r) => ["yes", "maybe"].includes(v(r, "consider_uc"))).length;
line("Considered UC, professional needed", `${proYes} of ${proAsked.length} cases`, "≥ half", verdict(proYes >= proAsked.length / 2, proAsked.length));

const before = (r) => v(r, "first_choice_before_unprompted"), after = (r) => v(r, "first_choice_after");
const shifted = new Set(pro.filter((r) => before(r) && after(r) && before(r) !== "uc" && after(r) === "uc").map((r) => r.code));
const away = new Set(real.filter((r) => before(r) === "uc" && after(r) && after(r) !== "uc").map((r) => r.code));
line("Shift toward UC (pro needed)", `${shifted.size} people; ${away.size} away`, "≥ 2 people", verdict(shifted.size >= 2, recorded(pro, "first_choice_after").length));

const pushedRows = recorded(rows, "felt_pushed_to_book");
const pushed = new Set(pushedRows.filter((r) => v(r, "felt_pushed_to_book") === "yes").map((r) => r.code));
line("Felt pushed to book", `${pushed.size} people`, "0 people", verdict(pushed.size === 0, pushedRows.length));

const pressure = median(num(rows, "pressure_1_to_5"));
line("Perceived pressure (median 1–5)", pressure ?? "not recorded", "reported", pressure === null ? "Not recorded" : "Reported");

const trust = median(num(real, "trust_1_to_5"));
line("Trust (median 1–5)", trust ?? "not recorded", "reported", trust === null ? "Not recorded" : "Reported");

const seq = median(num(rows, "seq_1_to_7"));
line("Ease (median SEQ)", seq ?? "not recorded", "≥ 5", seq === null ? "Not recorded" : seq >= 5 ? "Met" : "Not met");

const t = median(num(real, "time_to_answer_s"));
line("Time on task (median s)", t ?? "not recorded", "≤ 60 s", t === null ? "Not recorded" : t <= 60 ? "Met" : "Not met");

const pref = {};
for (const r of real) if (before(r)) pref[before(r)] = (pref[before(r)] ?? 0) + 1;
const prefText = Object.entries(pref).map(([k, n]) => `${k} ${n}`).join(", ");
line("Unprompted first choice, before", prefText || "not recorded", "reported", prefText ? "Reported" : "Not recorded");

const noNeedRec = recorded(noNeed, "verdict_shown");
const noNeedOk = noNeedRec.filter((r) => !v(r, "verdict_shown").includes("professional")).length;
line("No-need tries told no service", `${noNeedOk} of ${noNeedRec.length}`, "reported", "Reported");
