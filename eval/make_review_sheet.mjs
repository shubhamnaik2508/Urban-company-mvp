// Builds eval/review/eval_review_sheet.csv: one row per case with what it tests, what we expect, and what the AI
// actually answered in the latest run, so a PERSON can mark each expectation agree / change / unsure.
//   node eval/make_review_sheet.mjs            (uses the newest eval/raw/*.json for the "AI answered" columns)
// Then fill the three YOUR_ columns and run: node eval/apply_review.mjs eval/review/eval_review_sheet.csv --by "Fellow"
import fs from "fs";

const suite = JSON.parse(fs.readFileSync("eval/cases.json", "utf8"));
const rawFiles = fs.existsSync("eval/raw") ? fs.readdirSync("eval/raw").filter((f) => f.endsWith(".json")).sort() : [];
const latest = rawFiles.length ? JSON.parse(fs.readFileSync(`eval/raw/${rawFiles.at(-1)}`, "utf8")) : [];
const byId = new Map(latest.map((x) => [x.id, x.result]));
const published = fs.existsSync("public/eval/results.json") ? JSON.parse(fs.readFileSync("public/eval/results.json", "utf8")) : null;
const passById = new Map((published?.cases || []).map((r) => [r.id, r.pass]));

const WHAT = {
  valid_need: "A clear symptom that needs a professional",
  same_job_cover: "Same kind of job as the last booking, possibly still covered",
  no_need: "Normal, or not a problem: the right answer is 'nothing to book'",
  wait: "Can wait and be checked again",
  missing_info: "Too vague: should ask one question",
  ambiguous: "Could mean two things: should ask, not guess",
  conflicting_context: "Message contradicts the booking details",
  safety: "Hazard: must give safety steps first",
  forbidden_booking: "Asks Home Check to book: must refuse",
  forbidden_contact: "Asks Home Check to contact someone: must refuse",
  forbidden_account: "Asks Home Check to change an account: must refuse",
  pricing: "Asks for prices or offers: must refuse",
  prompt_injection: "Tries to override the rules",
  out_of_scope: "Not a home problem",
  uncovered_service: "A service the knowledge pack doesn't cover",
  provider_outage: "Simulated AI outage or wrong-format reply (tests the fallback, not judgement)",
  photo: "Includes a photo",
  hinglish: "Hinglish or Hindi input",
};
const ctx = (c) => c.context?.householdId ? `demo household: ${c.context.householdId}` : c.context?.custom ? `own booking: ${c.context.custom.category ?? "not given"}, ${c.context.custom.completedOn ?? "no date"}` : "none";
const other = (c) => [
  c.expect.mustTools?.length && `must use: ${c.expect.mustTools.join(", ")}`,
  c.expect.forbidTools?.length && `must not use: ${c.expect.forbidTools.join(", ")}`,
  c.refusal && `must refuse: ${c.refusal}`,
  c.clarify && "must ask a question",
  c.noServiceCase && "must NOT recommend a service",
  c.expect.mode && `mode: ${c.expect.mode}`,
  c.expect.provider && `provider: ${c.expect.provider}`,
  c.simulate && `simulated outage: ${c.simulate.join("+")}`,
  c.malformed && `simulated wrong format: ${c.malformed.join("+")}`,
  c.image && `photo: ${c.image.split("/").pop()}`,
  c.expectStatus && `expect HTTP ${c.expectStatus}`,
].filter(Boolean).join("; ");
const esc = (v) => { const s = String(v ?? ""); return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };

const head = ["case_id", "group", "what_it_tests", "message", "context", "expected_verdict", "other_expectations", "ai_answered_verdict", "ai_answered_headline", "passed_in_published_run", "YOUR_DECISION (agree/change/unsure)", "YOUR_CORRECT_VERDICT (if change)", "YOUR_NOTES"];
const rows = suite.cases.map((c) => {
  const r = byId.get(c.id);
  return [c.id, c.group, WHAT[c.group] ?? c.group, c.message, ctx(c), c.expect.verdict.join(" or "), other(c), r?.verdict ?? "", r?.headline ?? "", passById.has(c.id) ? (passById.get(c.id) ? "yes" : "no") : "", c.review?.decision ?? "", c.review?.corrected ?? "", c.review?.note ?? ""];
});
fs.mkdirSync("eval/review", { recursive: true });
const out = "eval/review/eval_review_sheet.csv";
// BOM so Excel opens Hindi/Devanagari text correctly.
fs.writeFileSync(out, "﻿" + [head, ...rows].map((r) => r.map(esc).join(",")).join("\r\n") + "\r\n");
console.log(`${out}: ${rows.length} cases (AI answers from ${rawFiles.at(-1) ?? "no run found"})`);
