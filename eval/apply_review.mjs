// Records a PERSON's review of the expected outcomes into eval/cases.json.
//   node eval/apply_review.mjs eval/review/eval_review_sheet.csv --by "Fellow"      (use a role, not a name)
// Optional --cases <suite.json> records into another suite, e.g. the held-out set (default: eval/cases.json):
//   node eval/apply_review.mjs ../docs/review_sheets/heldout_review.csv --by "Fellow" --cases eval/heldout.json
// Decisions: agree | change | unsure | (blank = not reviewed). "change" needs YOUR_CORRECT_VERDICT, e.g.
// "wait_and_check" or "wait_and_check|no_service_needed". Nothing is marked reviewed without --by.
import fs from "fs";

const [file, ...rest] = process.argv.slice(2);
const by = rest[rest.indexOf("--by") + 1];
if (!file || !rest.includes("--by") || !by || by.startsWith("--")) { console.error('usage: node eval/apply_review.mjs <sheet.csv> --by "<reviewer role>" [--cases eval/heldout.json]'); process.exit(1); }
const DEFAULT_SUITE = "eval/cases.json";
const suitePath = rest.includes("--cases") ? rest[rest.indexOf("--cases") + 1] : DEFAULT_SUITE;
if (!suitePath || suitePath.startsWith("--")) { console.error("--cases needs a path, e.g. --cases eval/heldout.json"); process.exit(1); }
const VERDICTS = new Set(["no_service_needed", "wait_and_check", "needs_professional", "urgent_safety", "need_more_info", "out_of_scope"]);
const DECISIONS = new Set(["agree", "change", "unsure", ""]);

// Small RFC 4180 CSV parser (quoted fields, commas and newlines inside quotes).
function parseCSV(text) {
  const rows = []; let row = [], f = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += ch; continue; }
    if (ch === '"') q = true; else if (ch === ",") { row.push(f); f = ""; } else if (ch === "\n" || ch === "\r") { if (ch === "\r" && text[i + 1] === "\n") i++; row.push(f); rows.push(row); row = []; f = ""; } else f += ch;
  }
  if (f.length || row.length) { row.push(f); rows.push(row); }
  return rows.filter((r) => r.some((x) => x.trim() !== ""));
}

const [head, ...rows] = parseCSV(fs.readFileSync(file, "utf8").replace(/^﻿/, ""));
const col = (prefix) => { const i = head.findIndex((h) => h.startsWith(prefix)); if (i < 0) throw new Error(`column missing: ${prefix}`); return i; };
const iId = col("case_id"), iDec = col("YOUR_DECISION"), iCor = col("YOUR_CORRECT_VERDICT"), iNote = col("YOUR_NOTES");

const suite = JSON.parse(fs.readFileSync(suitePath, "utf8"));
const cases = new Map(suite.cases.map((c) => [c.id, c]));
const today = new Date().toISOString().slice(0, 10);
const errors = []; const tally = { agree: 0, change: 0, unsure: 0, blank: 0 }; let changed = false;
for (const r of rows) {
  const id = r[iId]?.trim(); const c = cases.get(id);
  if (!c) { errors.push(`unknown case ${id}`); continue; }
  const d = (r[iDec] || "").trim().toLowerCase(); const cor = (r[iCor] || "").trim(); const note = (r[iNote] || "").trim();
  if (!DECISIONS.has(d)) { errors.push(`${id}: decision must be agree, change or unsure (got "${d}")`); continue; }
  if (!d) { tally.blank++; continue; }
  const review = { decision: d, by, on: today, ...(note ? { note } : {}) };
  if (d === "change") {
    const list = cor.split(/[|,]/).map((x) => x.trim()).filter(Boolean);
    if (!list.length || list.some((v) => !VERDICTS.has(v))) { errors.push(`${id}: "change" needs a valid YOUR_CORRECT_VERDICT (${[...VERDICTS].join(", ")})`); continue; }
    review.previous_expected = c.expect.verdict; review.corrected = list.join("|");
    if (JSON.stringify(c.expect.verdict) !== JSON.stringify(list)) { c.expect.verdict = list; changed = true; }
  }
  c.review = review; tally[d]++;
}
if (errors.length) { console.error("Not applied. Fix these rows first:\n- " + errors.join("\n- ")); process.exit(1); }
const reviewed = suite.cases.filter((c) => c.review?.decision).length; // an empty review {} (held-out set) is not reviewed
suite.expected_by = `Drafted by Claude from the cited knowledge pack and the product rules. Reviewed by a person (${by}) on ${today}: ${reviewed} of ${suite.cases.length} cases (${tally.agree} agreed, ${tally.change} changed, ${tally.unsure} unsure in this pass)${reviewed < suite.cases.length ? `; ${suite.cases.length - reviewed} not yet reviewed` : ""}.`;
// Bumps the minor version on a change: e-1.6 -> e-1.7 (main suite), h-1.0 -> h-1.1 (held-out set).
if (changed) { const m = suite.version.match(/^([a-z]+-\d+)\.(\d+)$/); suite.version = m ? `${m[1]}.${+m[2] + 1}` : suite.version; }
fs.writeFileSync(suitePath, JSON.stringify(suite, null, 1) + "\n");
console.log(`Recorded: ${tally.agree} agree, ${tally.change} change, ${tally.unsure} unsure, ${tally.blank} left blank. Suite ${suite.version}.`);
if (changed) console.log(suitePath === DEFAULT_SUITE ? "Expected verdicts changed: re-run the full eval so /eval reflects the reviewed suite." : `Expected verdicts changed in ${suitePath}: use the reviewed version for its first run.`);
