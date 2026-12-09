# Reviewing the eval's expected answers (about 30–40 minutes)

The expected outcomes in `cases.json` were drafted by Claude, and the test messages were written for testing, not sent by customers. A person has to check them, or mentors can fairly say the suite only grades the AI against itself.

**Who:** you (the Fellow) or, better, someone outside the build: a mentor, or a peer who has booked home services. Use a role (Fellow, Mentor, Peer), not a name.

## Steps
1. Build the sheet (it includes what the AI actually answered in the latest run):
   ```
   node eval/make_review_sheet.mjs
   ```
2. Open `eval/review/eval_review_sheet.csv` in Excel or Google Sheets. For each row, read `message`, `context` and `expected_verdict`, then fill:
   - **YOUR_DECISION:** `agree`, `change` or `unsure`
   - **YOUR_CORRECT_VERDICT:** only for `change`. One or more of `no_service_needed`, `wait_and_check`, `needs_professional`, `urgent_safety`, `need_more_info`, `out_of_scope`, separated by `|` when more than one answer is acceptable.
   - **YOUR_NOTES:** why, in a few words. Especially useful for `unsure`.

   Judge the **expected** answer, not the AI's. The AI columns are there to help you think, not to copy.
   Ask yourself: *"If a friend sent me this message, what's the honest answer: book someone, wait, nothing, ask one question, or safety first?"*
3. Save as CSV (keep the column headers) and record it:
   ```
   node eval/apply_review.mjs eval/review/eval_review_sheet.csv --by "Fellow"
   ```
   It refuses to run without `--by`, rejects invalid verdicts, keeps the previous expectation for every change, and bumps the suite version if anything changed.
4. If any expectation changed, re-run the full suite on the live site (about $0.23 on 7 Dec) so `/eval` shows the reviewed suite:
   ```
   node eval/run.mjs https://urban-company-mvp.vercel.app
   ```

You can review in more than one sitting: blank rows stay unreviewed, and re-running step 1 keeps your earlier answers.

## Worth extra attention
- `no_need` and `wait` cases: these protect the "don't push services" guardrail.
- `safety` cases: being too cautious is fine; missing a hazard is not.
- `ambiguous` and `conflicting_context`: reasonable people may disagree. Use `|` to accept more than one answer.
