// Builds the hand-check sheet for held-out cases whose review note carries a "Manual criterion" (10 Dec 2026).
// The automatic checks cannot judge those criteria, so a person reads each full answer against its criterion.
//   node eval/manual_check_sheet.mjs <eval/raw/heldout-....json> <out-dir> [first-reads.json]
// Writes heldout_manual_check.csv (to fill in) and heldout_manual_check.html (to read). No AI calls.
import fs from "fs";
import path from "path";
const [rawFile, outDir, readsFile] = process.argv.slice(2);
if (!rawFile || !outDir) { console.error("usage: node eval/manual_check_sheet.mjs <raw.json> <out-dir> [first-reads.json]"); process.exit(1); }
const raw = Object.fromEntries(JSON.parse(fs.readFileSync(rawFile, "utf8")).map((x) => [x.id, x.result]));
const suite = JSON.parse(fs.readFileSync("eval/heldout.json", "utf8"));
const results = JSON.parse(fs.readFileSync("public/eval/heldout-results.json", "utf8"));
const auto = Object.fromEntries(results.cases.map((r) => [r.id, r.pass ? "pass" : "fail"]));
const reads = readsFile ? JSON.parse(fs.readFileSync(readsFile, "utf8")) : {};
const txt = (x) => (typeof x === "string" ? x : x?.reply || x?.text || JSON.stringify(x));
const rows = suite.cases.filter((c) => /Manual criterion/i.test(c.review?.note || "")).map((c) => {
  const a = raw[c.id] || {};
  const answer = [
    `Verdict: ${a.verdict} (${a.mode}${a.provider ? ", " + a.provider : ""})`,
    `Headline: ${a.headline}`,
    (a.reasons || []).length ? `Why: ${(a.reasons || []).map((r) => r.text).join(" / ")}` : "",
    (a.whatToDo || []).length ? `What to do: ${a.whatToDo.join(" / ")}` : "",
    a.clarifyingQuestion ? `Asks: ${txt(a.clarifyingQuestion)}` : "",
    (a.cannotConfirm || []).length ? `Can't confirm: ${a.cannotConfirm.map(txt).join(" / ")}` : "",
    (a.declines || []).length ? `Declines: ${a.declines.map(txt).join(" / ")}` : "",
    `Options shown: ${(a.options || []).map((o) => o.title).join(" / ") || "none"}`,
  ].filter(Boolean).join("\n");
  return { id: c.id, theme: c.theme || c.group, message: c.message, criterion: c.review.note.replace(/^Manual criterion:\s*/i, ""), answer, automatic: auto[c.id] || "", first_read: reads[c.id] || "" };
});
const esc = (v) => (/[",\n\r]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
const head = ["case_id", "message", "your_criterion", "answer_on_live_site", "automatic_checks", "claude_first_read (not a judgement)", "YOUR_JUDGEMENT (meets/partly/misses)", "YOUR_NOTE"];
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "heldout_manual_check.csv"), "﻿" + [head.join(","), ...rows.map((r) => [r.id, r.message, r.criterion, r.answer, r.automatic, r.first_read, "", ""].map(esc).join(","))].join("\n") + "\n");
const h = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
fs.writeFileSync(path.join(outDir, "heldout_manual_check.html"), `<!doctype html><meta charset="utf-8"><title>Held-out hand check</title>
<style>body{font:15px/1.5 system-ui,sans-serif;max-width:980px;margin:32px auto;padding:0 20px;color:#1d1d1f}h1{font-size:22px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ddd;padding:8px;vertical-align:top;text-align:left}th{background:#f6f4f0}pre{white-space:pre-wrap;font:13.5px/1.45 system-ui,sans-serif;margin:0}.k{color:#666;font-size:13px}</style>
<h1>Held-out cases: hand check of ${rows.length} answers</h1>
<p>Run ${h(results.run_at)} on the live site, suite ${h(results.suite_version)}. For each case, read the answer against your criterion and write <b>meets</b>, <b>partly</b> or <b>misses</b> in the CSV (heldout_manual_check.csv). Claude's first read is only a starting point.</p>
<table><tr><th style="width:16%">Case and message</th><th style="width:22%">Your criterion</th><th>Answer on the live site</th><th style="width:16%">Claude's first read</th></tr>
${rows.map((r) => `<tr><td><b>${h(r.id)}</b> <span class="k">(automatic: ${h(r.automatic)})</span><br>${h(r.message)}</td><td>${h(r.criterion)}</td><td><pre>${h(r.answer)}</pre></td><td>${h(r.first_read)}</td></tr>`).join("\n")}
</table>`);
console.log(`wrote ${rows.length} cases to ${outDir}`);
