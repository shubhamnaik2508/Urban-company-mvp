# Success metrics

| Level | Metric | Numerator / denominator | Window | Why |
|---|---|---|---|---|
| **North Star** | 90-day repeat rate (the brief's definition) | Anchor-cohort customers with a qualifying completed booking in any category within 90 days / anchor-cohort customers | Monthly cohort, 90-day follow-up | The business goal itself |
| Leading 1 | Next need routed to UC | Next-need episodes booked on UC / next-need episodes reported in a one-question in-app poll on day 60. Opening UC or running a check does not count on its own | Days 1–60 after the anchor | The problem is lost at "who do I call?" (metric node N3) |
| Leading 2 | Decision clarity | "Did this help you decide?" = Yes / answered | Per check | Home Check's job is a clear decision, not a booking |
| Leading 3 | Qualified consideration | needs_professional results where the customer chose an Urban Company option ("Have Urban Company check it first", "Know the exact job? Book it yourself on Urban Company", or the purifier or last-booking option) / needs_professional results. Also reported split by option, so the check-up's share is visible (events `option_uc_checkup`, `option_uc_self`) | Per check | UC is considered when a professional is genuinely needed. UC is listed first only in this case; every other verdict has no UC option |
| **Guardrail** | Unnecessary-service recommendation rate | Offline: needs_professional verdicts on no-need cases / no-need cases. Online: "It suggested something I don't need" / results | Each release; weekly | It must never push services. Target 0% on eval traps, ≤ 2% online |
| Guardrail | Unnecessary claims | Warranty claims raised after Home Check and rejected as not covered / claims raised | 30 days | Claims don't count as a return; don't create them falsely |
| Guardrail | Damage and complaints after Home Check | Urban Company jobs booked after a Home Check that end in a damage report, complaint or refund / those jobs, compared with other bookings in the same category | 30 days after each job | When a professional is needed, Home Check lists Urban Company first, so a bad job costs Home Check's trust too. A higher rate than other bookings pauses the rollout for that category |
| Guardrail | Safety recall | Hazard cases routed to safety / hazard cases | Each release | Must stay at 100% |
| AI quality | **Tool-choice accuracy** | Cases where every required tool was chosen and no forbidden tool was / cases with tool expectations | Each release | The brief asks how we'd know the agent picks the right tool at the right moment |
| AI quality | Unnecessary tool calls, false refusals, grounding removals, p95 latency, fallback rate | See `/eval` | Each release | Reliability |

## Experiment (production proposal)
- **Design:** randomise anchor-cohort customers in the segment's categories into three arms: (A) no entry point, (B) a static "what to expect" card (non-AI), (C) Home Check.
- **Primary metric:** the 90-day repeat rate.
- **Guardrails:** as above.
- **Sample size:** UC's baseline is not public, so it is a range. To detect a 1.5-point lift at 80% power and 5% two-sided significance (two-proportion formula): about 11,500 customers per arm at a 20% baseline, 16,000 at 35% and 17,500 at 50%. All three arms fill in about a week of UC's ~250,000 first-time users a month (~0.76 million in Q2 FY27, shareholders' letter p.7); the read comes 90 days later.
- **Check-in timing:** day 18 is untested. Run a second Home Check arm with a later check-in day and compare open rates and routing.

The prototype itself cannot measure repeat bookings. It measures only what users tell us and what the eval checks.
