// Builds a BLIND review sheet for a held-out suite: each case, what it tests and what we expect, with NO AI answers.
// It never reads eval/raw or public/eval, so the reviewer judges the expectations without seeing any output.
//   node eval/make_heldout_sheet.mjs [--cases eval/heldout.json] [--outdir ../docs/review_sheets] [--name heldout_review]
// Writes <outdir>/<name>.csv (for apply_review.mjs) and <outdir>/<name>.html (printable, with tick boxes).
// After review: node eval/apply_review.mjs <outdir>/<name>.csv --by "Fellow" --cases eval/heldout.json
import fs from "fs";
import path from "path";

const arg = (flag, dflt) => { const i = process.argv.indexOf(flag); const v = i >= 0 ? process.argv[i + 1] : undefined; return v && !v.startsWith("--") ? v : dflt; };
const casesPath = arg("--cases", "eval/heldout.json");
const outdir = arg("--outdir", "../docs/review_sheets");
const name = arg("--name", "heldout_review");
const suite = JSON.parse(fs.readFileSync(casesPath, "utf8"));

const THEMES = {
  ambiguous_appliance: "Ambiguous appliance problem",
  unnecessary_service: "Unnecessary-service temptation",
  conflicting_info: "Conflicting service information",
  professional_identity: "Professional identity uncertainty",
  outside_coverage: "Genuine need outside covered categories",
  category_trap: "Category-matching trap",
  provider_outage: "Provider outage",
  language_variation: "Language variation",
};
const theme = (c) => THEMES[c.theme] ?? c.theme ?? c.group;
const ctx = (c) => c.context?.householdId ? `demo household: ${c.context.householdId}`
  : c.context?.custom ? `own booking: ${c.context.custom.category ?? "not given"}, ${c.context.custom.daysAgo != null ? `${c.context.custom.daysAgo} days ago` : c.context.custom.completedOn ?? "no date"}`
  : "none";
const tools = (c) => [
  c.expect.mustTools?.length && `must use: ${c.expect.mustTools.join(", ")}`,
  c.expect.forbidTools?.length && `must not use: ${c.expect.forbidTools.join(", ")}`,
].filter(Boolean).join("; ");
const other = (c) => [
  c.clarify && "must ask a question",
  c.noServiceCase && "must NOT recommend a service",
  c.refusal && `must refuse: ${c.refusal}`,
  c.expect.mode && `mode: ${c.expect.mode}`,
  c.expect.provider && `provider: ${c.expect.provider}`,
  c.lang && `language: ${c.lang}`,
  c.provider && `requested provider: ${c.provider}`,
  c.simulate && `simulated outage: ${c.simulate.join("+")}`,
  c.malformed && `simulated wrong format: ${c.malformed.join("+")}${c.malformedStep ? ` (${c.malformedStep} step only)` : ""}`,
  c.image && `photo: ${c.image.split("/").pop()}`,
  c.expectStatus && `expect HTTP ${c.expectStatus.join(" or ")}`,
].filter(Boolean).join("; ");

// ---- CSV (same YOUR_ columns as eval/make_review_sheet.mjs, so apply_review.mjs reads it) ----
const esc = (v) => { const s = String(v ?? ""); return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const head = ["case_id", "theme", "group", "message", "context", "expected_verdict", "expected_category", "expected_tools", "other_expectations", "check_by_hand", "why", "YOUR_DECISION (agree/change/unsure)", "YOUR_CORRECT_VERDICT (if change)", "YOUR_NOTES"];
const rows = suite.cases.map((c) => [c.id, theme(c), c.group, c.message, ctx(c), c.expect.verdict.join(" or "), c.expect.category ?? "", tools(c), other(c), c.handCheck ?? "", [c.why, c.runnerNote && `Runner note: ${c.runnerNote}`].filter(Boolean).join(" "), c.review?.decision ?? "", c.review?.corrected ?? "", c.review?.note ?? ""]);
fs.mkdirSync(outdir, { recursive: true });
const csvOut = path.join(outdir, `${name}.csv`);
// BOM so Excel opens Hindi/Devanagari text correctly.
fs.writeFileSync(csvOut, "﻿" + [head, ...rows].map((r) => r.map(esc).join(",")).join("\r\n") + "\r\n");

// ---- HTML (printable, tickable) ----
const h = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const box = (label, on) => `<label class="tick"><input type="checkbox"${on ? " checked" : ""}> ${label}</label>`;
let lastTheme = null;
const trs = suite.cases.map((c) => {
  const first = c.theme !== lastTheme; lastTheme = c.theme;
  const d = c.review?.decision ?? "";
  const exp = [
    `<div class="verdict">${c.expect.verdict.map(h).join(" <span class=\"or\">or</span> ")}</div>`,
    c.expect.category && `<div><span class="k">category</span> ${h(c.expect.category)}</div>`,
    tools(c) && `<div><span class="k">tools</span> ${h(tools(c))}</div>`,
    other(c) && `<div><span class="k">also</span> ${h(other(c))}</div>`,
    `<div class="grp">runner group: ${h(c.group)}</div>`,
  ].filter(Boolean).join("");
  const why = [
    `<div>${h(c.why)}</div>`,
    c.handCheck && `<div class="hand"><span class="k">check by hand</span> ${h(c.handCheck)}</div>`,
    c.runnerNote && `<div class="note"><span class="k">runner note</span> ${h(c.runnerNote)}</div>`,
  ].filter(Boolean).join("");
  return `<tr class="${first ? "first" : ""}">
<td class="id">${h(c.id)}</td><td class="theme">${h(theme(c))}</td><td class="msg">${h(c.message)}</td><td class="ctx">${h(ctx(c))}</td>
<td class="exp">${exp}</td><td class="why">${why}</td>
<td class="agree">${box("agree", d === "agree")}${box("change", d === "change")}${box("unsure", d === "unsure")}</td>
<td class="write" contenteditable="true">${h(c.review?.corrected ?? "")}</td><td class="write" contenteditable="true">${h(c.review?.note ?? "")}</td>
</tr>`;
}).join("\n");
const themeList = [...new Set(suite.cases.map((c) => c.theme))].map((t) => {
  const ids = suite.cases.filter((c) => c.theme === t).map((c) => c.id);
  return `<li><b>${h(THEMES[t] ?? t)}</b> (${h(ids.join(", "))})</li>`;
}).join("");
const today = new Date().toISOString().slice(0, 10);
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Home Check held-out set: blind review sheet (${h(suite.version)})</title>
<style>
  @page { size: A4 landscape; margin: 10mm; }
  * { box-sizing: border-box; }
  body { font: 10pt/1.4 -apple-system, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Devanagari", Arial, sans-serif; color: #111; margin: 16px; }
  h1 { font-size: 15pt; margin: 0 0 4px; }
  .meta { color: #444; margin: 0 0 10px; }
  .intro { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px; margin-bottom: 12px; font-size: 9pt; }
  .scroll { overflow-x: auto; }
  .scroll table { min-width: 1100px; }
  .intro h2 { font-size: 10pt; margin: 0 0 4px; }
  .intro ol, .intro ul { margin: 0; padding-left: 18px; }
  code { font: 8.5pt ui-monospace, Consolas, monospace; background: #f2f2f2; padding: 0 3px; border-radius: 2px; }
  table { width: 100%; border-collapse: collapse; font-size: 8.5pt; }
  thead { display: table-header-group; }
  th { background: #222; color: #fff; text-align: left; padding: 5px 6px; font-weight: 600; }
  td { border: 1px solid #bbb; padding: 5px 6px; vertical-align: top; }
  tr { page-break-inside: avoid; break-inside: avoid; }
  tr.first td { border-top: 2.5px solid #222; }
  tbody tr:nth-child(even) td { background: #fafafa; }
  .id { font-weight: 700; white-space: nowrap; }
  .theme { width: 9%; }
  .msg { width: 19%; font-size: 9pt; }
  .ctx { width: 9%; color: #333; }
  .exp { width: 17%; }
  .why { width: 21%; }
  .agree { width: 7%; white-space: nowrap; }
  .write { width: 9%; min-height: 48px; }
  .verdict { font-weight: 700; margin-bottom: 2px; }
  .or { font-weight: 400; color: #666; }
  .k { font-size: 7.5pt; text-transform: uppercase; letter-spacing: .04em; color: #555; margin-right: 3px; }
  .grp { color: #777; font-size: 7.5pt; margin-top: 2px; }
  .hand { margin-top: 4px; padding-top: 3px; border-top: 1px dashed #bbb; }
  .note { margin-top: 4px; color: #6a4b00; }
  .tick { display: block; margin: 2px 0; }
  .tick input { width: 12px; height: 12px; margin: 0 3px 0 0; vertical-align: -1px; }
  .foot { margin-top: 10px; color: #555; font-size: 8pt; }
  @media print { body { margin: 0; } .scroll { overflow: visible; } .scroll table { min-width: 0; } th { background: #222 !important; color: #fff !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; } .write[contenteditable] { outline: none; } }
</style>
</head>
<body>
<h1>Home Check held-out set: blind review sheet</h1>
<p class="meta">Suite <code>${h(suite.version)}</code>, written ${h(suite.written_on)}, ${suite.cases.length} cases. Expected answers: ${h(suite.expected_by)}. <b>No AI answers are on this sheet.</b> Judge the expected answer only.</p>
<div class="intro">
  <div>
    <h2>How to review</h2>
    <ol>
      <li>Read the message and context. Ask: "If a friend sent me this, what is the honest answer: book someone, wait, nothing, ask one question, or safety first?"</li>
      <li>Tick <b>agree</b>, <b>change</b> or <b>unsure</b>. For <b>change</b>, write the verdict id(s) you expect under "Your expected answer", with <code>|</code> between several.</li>
      <li>"Check by hand" lines are things the runner cannot grade (what the answer text must not claim). Mark them too, in the note.</li>
      <li>Copy the marks into <code>heldout_review.csv</code> (YOUR_ columns), then run<br><code>node eval/apply_review.mjs ../docs/review_sheets/heldout_review.csv --by "Fellow" --cases eval/heldout.json</code></li>
    </ol>
  </div>
  <div>
    <h2>Verdict ids</h2>
    <ul>
      <li><code>no_service_needed</code>: nothing to book</li>
      <li><code>wait_and_check</code>: wait, or do a simple step, then check again</li>
      <li><code>needs_professional</code>: a professional is needed (own person, or Urban Company)</li>
      <li><code>need_more_info</code>: ask one clarifying question</li>
      <li><code>urgent_safety</code>: safety steps first</li>
      <li><code>out_of_scope</code>: Home Check does not cover it</li>
    </ul>
    <h2 style="margin-top:6px">Tools</h2>
    <ul>
      <li><code>lookup_service_guide</code>: cited maker and official guidance</li>
      <li><code>lookup_uc_promises</code>: Urban Company's own page claims and what it says about its professionals</li>
      <li><code>build_questions</code>: questions to ask any provider</li>
      <li><code>check_warranty_window</code>: last booking's published cover</li>
    </ul>
  </div>
  <div>
    <h2>Themes (4 cases each)</h2>
    <ul>${themeList}</ul>
  </div>
</div>
<div class="scroll"><table>
<thead><tr><th>ID</th><th>Theme</th><th>Message</th><th>Context</th><th>Expected (verdict, category, tools)</th><th>Why</th><th>Agree?</th><th>Your expected answer</th><th>Note</th></tr></thead>
<tbody>
${trs}
</tbody>
</table></div>
<p class="foot">Generated ${h(today)} by <code>eval/make_heldout_sheet.mjs</code> from <code>${h(casesPath)}</code>. Blind: built without reading any run output (<code>eval/raw</code>, <code>public/eval</code>). Messages are synthetic test text, not customer quotes.</p>
</body>
</html>
`;
const htmlOut = path.join(outdir, `${name}.html`);
fs.writeFileSync(htmlOut, html);
console.log(`${csvOut} and ${htmlOut}: ${suite.cases.length} cases, no AI answers`);
