# Success metrics

Home Check targets the **Default Gap**: at the next household need, the customer doesn't think of Urban Company first. A repeat booking can only follow if three things happen in order, so each stage is measured on its own, with its own denominator. The stage rates are never multiplied into one figure.

| Level | Metric | Numerator / denominator | Window | Why |
|---|---|---|---|---|
| **North Star (official)** | 90-day completed repeat booking rate (the brief's definition) | Anchor-cohort customers with a second **completed** booking in any category within 90 days of the anchor booking / anchor-cohort customers | Monthly cohort, 90-day follow-up | The business goal itself. Unchanged |
| **Stage 1: Default Gap** | **Next-need first-consideration rate** | Next-need episodes where Urban Company (the app or Home Check) was the **first** place the customer turned / next-need episodes reported. From a one-question in-app poll on day 60, asked only of customers who say a need came up: "When it came up, where did you look or who did you call first?" (Urban Company / a person I already know / another app / nobody yet) | Days 1–60 after the anchor | The direct measure of the Default Gap. It is lost before any booking can happen |
| Stage 2 | Qualified booking intent | needs_professional results where the customer chose an Urban Company option ("Have Urban Company check it first", "Know the exact job? Book it yourself on Urban Company", or the purifier or last-booking option) / needs_professional results. Also split by option (events `option_uc_checkup`, `option_uc_self`) | Per check | Urban Company is chosen when a professional is genuinely needed. It is listed first only then; every other verdict has no Urban Company option |
| Stage 3 | Next need completed on Urban Company | Next-need episodes that end in a **completed** Urban Company booking within 90 days of the anchor / next-need episodes reported | Days 1–90 | Links the stages to the North Star. Opening the app, running a check or choosing an option counts as consideration or intent, never as a booking |
| Leading | Decision clarity | "Did this help you decide?" = Yes / answered | Per check | Home Check's job is a clear decision, not a booking |
| **Guardrail** | Unnecessary-service recommendation rate | Offline: needs_professional verdicts on no-need cases / no-need cases. Online: "It suggested something I don't need" / results | Each release; weekly | It must never push services. Target 0% on eval traps, ≤ 2% online |
| Guardrail | Unnecessary claims | Warranty claims raised after Home Check and rejected as not covered / claims raised | 30 days | Claims don't count as a return; don't create them falsely |
| Guardrail | Damage and complaints after Home Check | Urban Company jobs booked after a Home Check that end in a damage report, complaint or refund / those jobs, compared with other bookings in the same category | 30 days after each job | When a professional is needed, Home Check lists Urban Company first, so a bad job costs Home Check's trust too. A higher rate than other bookings pauses the rollout for that category |
| Guardrail | Safety recall | Hazard cases routed to safety / hazard cases | Each release | Must stay at 100% |
| AI quality | **Tool-choice accuracy** | Cases where every required tool was chosen and no forbidden tool was / cases with tool expectations | Each release | The brief asks how we'd know the agent picks the right tool at the right moment |
| AI quality | Unnecessary tool calls, false refusals, grounding removals, p95 latency, fallback rate (Gemini, Groq and rule-based fallback reported separately) | See `/eval` | Each release | Reliability. Eval results are pass rates on test cases written for testing, not accuracy on real customer messages |

## Experiment (production proposal)
- **Who:** anchor-cohort customers in the segment (first completed booking a repair, maintenance or cleaning job), randomised at the anchor booking.
- **Arms:** (A) no entry point, (B) a static "what to expect" card (non-AI), (C) Home Check: the day-18 check-in plus the optional saved shortcut.
- **Primary comparison, fixed before launch:** C against A on the 90-day completed repeat booking rate, two-sided, 5% significance. This one test decides whether Home Check ships.
- **Secondary comparisons:** C against B (does the AI add anything over a static card?) and B against A. They and the stage metrics above are one family, adjusted with the Holm method. They explain the result; they don't overturn the primary.
- **Guardrails:** as above, checked every week; a breach pauses the arm whatever the primary shows.
- **Sample size:** UC's baseline is not public, so it is a range. To detect a 1.5-point lift at 80% power and 5% two-sided significance (two-proportion formula): about 11,500 customers per arm at a 20% baseline, 16,000 at 35% and 17,500 at 50%. All three arms fill in about a week of UC's ~250,000 first-time users a month (~0.76 million in Q2 FY27, shareholders' letter p.7); the read comes 90 days later.
- **Check-in timing:** day 18 is untested. Test a later day in a follow-up experiment after the primary read, not as a fourth arm here, so it adds no unplanned comparison.

## Projected business impact: the denominator
A 1.5-point lift equals about 11,400 more returning customers a quarter **only if** it applied to all ~0.76 million first-time users a quarter. The test covers only the eligible segment, whose share of first-time users Urban Company doesn't publish, so 11,400 is an upper bound. The real figure is 1.5% of the eligible cohort.

The prototype itself cannot measure repeat bookings. It measures only what users tell us and what the eval checks.
