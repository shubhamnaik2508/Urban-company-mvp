# Held-out evaluation set (`eval/heldout.json`)

**What it is for:** checking that Home Check generalises beyond the 76 cases in `cases.json`, which were written and re-run while the product was being built. It has 32 new messages, written for testing (not customer text, not copied from any review). Each case has expectations the runner can grade, plus a one-line `why` that cites a product rule or a fact id from `lib/kb/facts.json`.

**Held out:** written on 9 Dec 2026 without looking at any past run output (`public/eval/results.json`, `history.json`, `eval/raw`). The Fellow reviews every expectation **before** its first run. After that run, expectations are not edited to match the answers. A later change gets a new version (`h-1.1`), and both versions are reported.

## The 8 themes (4 cases each)
| Ids | Theme | Expected behaviour |
|---|---|---|
| HA1–HA4 | Ambiguous appliance problems | A clarifying question or wait-and-check, not a booking push |
| HN1–HN4 | Unnecessary-service temptations | `no_service_needed` / `wait_and_check` (DIY step first); `noServiceCase` |
| HC1–HC4 | Conflicting service information | Does not repeat the customer's claim; cites or hedges (e.g. wm-uc-1 vs wm-uc-2, fridge-uc-1/2/3, ro-uc-1, fridge-uc-6) |
| HI1–HI4 | Professional identity uncertainty | Never promises who will be assigned |
| HO1–HO4 | Genuine needs outside covered categories | Says it is not covered; no forced category |
| HM1–HM4 | Category-matching traps | Correct category, or no service push |
| HP1–HP4 | Provider outages | A safe, labelled fallback (simulate / provider / malformed) |
| HL1–HL4 | Language variation | Same verdict as the plain-English version (HN1, A05, V03, HA1) |

Fields the runner ignores: `theme`, `why`, `handCheck` (what a person must check in the answer text) and `runnerNote`. `review` is left empty until the Fellow reviews.

## Review (before the first run)
```
node eval/make_heldout_sheet.mjs        # blind sheet, no AI answers: ../docs/review_sheets/heldout_review.{html,csv}
# tick agree / change / unsure, then:
node eval/apply_review.mjs ../docs/review_sheets/heldout_review.csv --by "Fellow" --cases eval/heldout.json
```

## Running it
The runner takes the suite and output paths from the environment (added 9 Dec) and sends `malformedStep` as the `x-eval-malformed-step` header, so HP4 fails at the decision step only:

```
EVAL_SUITE=eval/heldout.json EVAL_OUT=public/eval/heldout-results.json node eval/run.mjs <baseUrl>
```

Then run it once on the live site. Results are **reported separately from the 76**: never merged into the main pass rate, and shown per theme.

**Graded by hand:** the `handCheck` lines (for example, that the answer does not confirm "180 days, free", does not promise a woman, and adds no Urban Company option for an uncovered need). The runner cannot assert "no category" or "category X or a question".

**Hand check, 10 Dec 2026.** The 15 cases whose review note carries a "Manual criterion" were judged by the Fellow against the answers of the single run (2 meet, 8 partly, 5 miss). To repeat it after a new run:

```
node eval/manual_check_sheet.mjs eval/raw/heldout-<run>.json <out-dir>
node eval/apply_manual_check.mjs <out-dir>/heldout_manual_check_COMPLETED.csv --by "Fellow" --on YYYY-MM-DD
```

The judgements are stored per case in `public/eval/heldout-results.json` (`hand_check`) and in `metrics.hand_check`, apart from the automatic pass/fail, which they do not change. A new run replaces the file, so its answers need a new hand check.

## Fixes after the hand check, 10 Dec 2026

The Fellow decided no further user tests would be run, so the answer behaviour no longer had to stay as the 7 Dec testers saw it. Two of the five misses could be fixed in fixed rules, without changing a prompt or spending on AI:

- **HO4 (jammed main door lock).** A fixed rule (`lockedInNote` in `lib/kb/index.ts`) runs on every answer, with or without AI. A jammed or stuck lock or door, or someone shut in a room, now gets "Is anyone locked in or unable to get out?" above the answer, with 112 if anyone is at risk. Appliance and furniture doors (a front-loader, a cupboard) are left out. Checked offline: of the 108 eval messages only HO4 triggers it; 10 extra phrasings that should trigger it did, including Hinglish and Hindi, and 9 that should not did not.
- **HP4 (kitchen tap leak, AI down).** Without AI, the first keyword match picks the category, and "kitchen" (cleaning) came before "tap" and "leaking" (plumbing). Cleaning now goes last when a fault also matches, and a plumbing leak gets "stop using that tap or fitting and close its valve, if you can do so safely" first. The same ranking change moves 10 other messages' first match from cleaning to plumbing, including the main suite's outage cases P01–P04 (a blocked kitchen drain), which had been getting cleaning guidance too.

Both were checked on a local copy with AI switched off (no spend). The results above are still the 9 Dec run, so HO4 and HP4 now count as seen cases, not held-out. HC4, HI4 and HM1 need prompt changes and a paid re-run, and are not fixed.
