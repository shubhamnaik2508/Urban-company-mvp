// Records the Fellow's hand check of held-out answers (10 Dec 2026). No AI calls.
// The automatic checks cannot judge some criteria (e.g. "asks whether anyone is trapped"), so a person read each
// full answer from the single held-out run against its criterion and wrote meets / partly / misses.
//   node eval/apply_manual_check.mjs <heldout_manual_check_COMPLETED.csv> --by "Fellow" --on 2026-12-10
// Input: the sheet written by eval/manual_check_sheet.mjs, filled in. Output: public/eval/heldout-results.json gains
// cases[].hand_check and metrics.hand_check. The judgements belong to that run: the script refuses a results file
// from another run, and a new run (eval/run.mjs) drops them.
import fs from "fs";
const args = process.argv.slice(2);
const file = args[0];
const opt = (k) => { const i = args.indexOf(k); return i > 0 ? args[i + 1] : undefined; };
const by = opt("--by"), on = opt("--on");
if (!file || !by || !on) { console.error('usage: node eval/apply_manual_check.mjs <completed.csv> --by "Fellow" --on YYYY-MM-DD'); process.exit(1); }

// RFC 4180 CSV (quoted fields may hold commas, quotes and newlines)
function parseCsv(text) {
  const rows = []; let row = [], f = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += ch; }
    else if (ch === '"') q = true;
    else if (ch === ",") { row.push(f); f = ""; }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && text[i + 1] === "\n") i++; row.push(f); f = ""; if (row.some((x) => x !== "")) rows.push(row); row = []; }
    else f += ch;
  }
  if (f !== "" || row.length) { row.push(f); if (row.some((x) => x !== "")) rows.push(row); }
  return rows;
}
const [head, ...body] = parseCsv(fs.readFileSync(file, "utf8").replace(/^﻿/, ""));
const col = (re) => { const i = head.findIndex((h) => re.test(h)); if (i < 0) throw new Error("missing column " + re); return i; };
const I = { id: col(/^case_id$/), crit: col(/^your_criterion$/), first: col(/^claude_first_read/), judge: col(/^YOUR_JUDGEMENT/), note: col(/^YOUR_NOTE$/) };

const suite = JSON.parse(fs.readFileSync("eval/heldout.json", "utf8"));
const wanted = new Map(suite.cases.filter((c) => /Manual criterion/i.test(c.review?.note || "")).map((c) => [c.id, c.review.note.replace(/^Manual criterion:\s*/i, "")]));
const resultsFile = "public/eval/heldout-results.json";
const results = JSON.parse(fs.readFileSync(resultsFile, "utf8"));
const byId = new Map(results.cases.map((c) => [c.id, c]));

const seen = new Set(); const count = { meets: 0, partly: 0, misses: 0 }; const first = { meets: 0, partly: 0, misses: 0 };
for (const r of body) {
  const id = r[I.id].trim();
  if (!wanted.has(id)) throw new Error(`${id}: not a held-out case with a manual criterion`);
  if (seen.has(id)) throw new Error(`${id}: listed twice`);
  if (r[I.crit].trim() !== wanted.get(id).trim()) throw new Error(`${id}: criterion differs from eval/heldout.json`);
  const judgement = r[I.judge].trim().toLowerCase();
  if (!(judgement in count)) throw new Error(`${id}: judgement "${r[I.judge]}" is not meets, partly or misses`);
  const c = byId.get(id); if (!c) throw new Error(`${id}: not in ${resultsFile}`);
  // The sheet's notes begin with a "manual-output review:" label; keep the words, drop the label.
  const note = r[I.note].trim().replace(/^_?manual-output review:\s*/i, "");
  const fr = (r[I.first].match(/^(meets|partly|misses)\b/) || [])[1];
  if (fr) first[fr]++;
  c.hand_check = { criterion: wanted.get(id), judgement, note, by, on };
  count[judgement]++; seen.add(id);
}
for (const id of wanted.keys()) if (!seen.has(id)) throw new Error(`${id}: missing from the sheet`);
results.metrics.hand_check = {
  cases: seen.size, ...count, by, on, run_at: results.run_at,
  claude_first_read: first,
  note: "A person read each full answer from this run against a criterion the automatic checks cannot judge. Separate from the automatic pass/fail; not used to change it.",
};
fs.writeFileSync(resultsFile, JSON.stringify(results, null, 1)); // the layout eval/run.mjs writes
console.log(`hand check: ${seen.size} cases, meets ${count.meets}, partly ${count.partly}, misses ${count.misses} (Claude's first read: ${first.meets}/${first.partly}/${first.misses}); run ${results.run_at}`);
for (const id of seen) { const c = byId.get(id); console.log(` ${id} ${c.pass ? "pass" : "FAIL"} → ${c.hand_check.judgement}`); }
