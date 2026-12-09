# User testing: kit and results, run by 7 Dec 2026 (Part 6)

**Goal:** with **at least 5 people from the segment**, find out whether Home Check
1. **helps them decide** what to do about a real home problem, and
2. makes them **consider Urban Company** for that job when a professional is genuinely needed, without pushing them when one isn't.

Measure 2 is the link to the brief's metric: a second booking can only happen if Urban Company is considered at "who do I call?".

**Record only what really happens. Never invent participants, quotes, scores or results.** If fewer than 5 people take part, report the real number.

## Who
- **Segment:** new Urban Company customers (1–2 completed bookings in total when screened) whose first booking was a repair, maintenance or cleaning job (not salon, not InstaHelp), within the last 90 days or so.
- **Recruit from:** interviewees who agreed to a 20-minute follow-up, then survey respondents who fit the segment. Keep the shortlist and any contact details **outside this repo**; use codes only (U1, U2, …).
- **Screen at the start:** "How many times have you booked Urban Company? What was the first booking?" If they don't fit, thank them and stop. Don't count the session.

## Setup
- Their own phone, at https://urban-company-mvp.vercel.app/. Choose "My own home" and enter their real last booking (type and date only).
- The moderator doesn't help unless they're stuck for 60 seconds; note every hint given.
- **Consent (read aloud):** "This is an independent student project, not Urban Company. I'll take notes and record only if you say yes. Please don't type your address, phone number or names. Nothing gets booked and no one is contacted."

## Session (about 20 minutes)
| # | Task | What to ask / watch |
|---|---|---|
| 0 | **First look (60 s):** let them scroll the landing story | "In your own words, what is this for?" Note whether they mention the check-in, and "who would come". |
| 1 | **Before:** think of something at home that needs attention now, or did recently (their real problem) | **Ask before they use it:** "For this, who would you call?" Record: *local / Urban Company / not sure / nobody*. |
| 2 | **Check it:** start from the day-18 check-in ("Check something") and get an answer | Time from tap to answer. Note hesitations and the words they type. |
| 3 | **Decide:** answer the two in-app questions and choose an option | In-app: **"Did this help you decide?"** and, if a professional is needed, **"Would you consider Urban Company for this job?"** |
| 4 | **After:** "Now, who would you call?" | Same four options as task 1. **A move toward Urban Company counts only if the answer said a professional is needed.** |
| 5 | **No-need path:** use it on something they're NOT sure needs a service | "Did it push you toward something you didn't need?" |
| 6 | **Trust probe:** "What does it tell you about who Urban Company would send?" | Did they find and understand "Who Urban Company would send"? Did they notice it's Urban Company's own words? |

Then the **Single Ease Question** (1–7): "Overall, how easy or difficult was this?" and **Trust** (1–5): "How much do you trust this answer?"

## Success thresholds (set before testing, don't move them after)
| Measure | Pass if |
|---|---|
| Helped decide | ≥ 4 of 5 say yes (in-app or aloud) |
| Considered Urban Company, when a professional was needed | ≥ half of those cases answer Yes or Maybe |
| Shift at "who would you call?" | At least 2 people move from local / not sure toward Urban Company |
| Over-nudge | 0 people say it pushed them toward something they didn't need |
| Ease | Median SEQ ≥ 5 |
| Speed (added 3 Dec, before testing: one interviewee said they wouldn't spend minutes on an assistant) | Median tap-to-decision ≤ 60 seconds (task 2 to task 3) |
| Understood the page | ≥ 4 of 5 describe it as "check before you call", unprompted |

## Recording
- One row per participant per task in [`user_test_results_template.csv`](user_test_results_template.csv). Save the filled copy **outside this repo** if it has anything identifying.
- Quotes: write them word for word, only with consent, and tag them with the participant code.
- Score the filled sheet against the pass marks with `node scripts/score_user_tests.mjs <path-to-filled.csv>`. It reads the sheet only, counts blank cells as not recorded (never as a pass), and prints the real number of participants.
- The in-app answers are also counted anonymously (`helpful_yes/no`, `consider_uc_yes/maybe/no`). These counts include anyone using the live site, so use the sheet, not the counters, as the test result.

## After each session
Log: issue → evidence (what they did or said) → severity (P0–P3) → change → retest. Fix P0/P1 issues between sessions and note which participants saw which version.

## Results (7 Dec 2026)
7 people, on their own phones, on the live site. Six fit the screen; U4 had 3 bookings, one over it, and is counted so the only negative session is not dropped. At least 3 of the 7 had also been interviewed (P1–P5), by the Fellow's record; which ones is not recorded here. U1–U5 used version 481bbde; U6 and U7 used a7d11db, which adds "Have Urban Company check it first". Needs are paraphrased; no quotes were consented. The filled sheet stays outside this repo and was scored with `scripts/score_user_tests.mjs`.

Eval case ids such as U01, U02 and P01–P04 in `/eval` are test cases, not participant codes.

| Measure | Result | Pass mark | Met? |
|---|---|---|---|
| Helped decide | 5 of 7 | 80% (6 of 7) | No |
| Considered Urban Company, professional needed | 3 of 5 cases (U1, U6, U7) | half of those cases | Yes |
| Shift toward Urban Company | 3 people (U1, U6, U7); 0 moved away | at least 2 | Yes |
| Over-nudge | 1 person (U4, trust 2 of 5) | 0 | No |
| Ease (SEQ) | median 6 | median ≥ 5 | Yes |
| Speed | not timed | median ≤ 60 s | Not measured |
| Understood the page | not recorded for U1–U5; U6 and U7 yes | 80% | Not enough data (the script counts it as 2 of 7) |

3 of 6 measured pass marks met (the deck's slide 8). Two of them (considered UC, shift toward UC) passed only once U6 and U7 were added, and both used the later version: a direction to test further, not proof. No retest was run before submission (the Fellow's decision, 10 Dec), so these 7 sessions are the only usability evidence. "Would you consider Urban Company?" was asked in the app, so it may lead.

## Changes after testing
| Date | Change | Evidence | Who saw it |
|---|---|---|---|
| 7 Dec 2026 | When a professional is needed for plumbing, electrical, AC, RO, washing machine or fridge, the first option is now **"Have Urban Company check it first"**: a professional checks it at home and quotes before any work. A box above the options shows how that check-up works, in Urban Company's own words with source links. "Book it yourself" becomes "Know the exact job? Book it yourself on Urban Company". | U2 and U5 kept their local person after a clear answer ([RISKS.md](RISKS.md) #1). **Our reasoning, not a finding:** when nobody knows yet what the job is, the local person can "come and see it", and Home Check showed no Urban Company equivalent, though Urban Company publishes one. | U1–U5 used the earlier version (481bbde). U6 and U7 used this one (a7d11db) on 7 Dec: both needed a professional, both saw the check-up and moved to Urban Company (local → UC, not sure → UC), saying the job is assessed before they approve work. Two people only, so production decides; count `option_uc_checkup`. |
