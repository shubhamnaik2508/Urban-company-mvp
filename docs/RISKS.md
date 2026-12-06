# Risk register

| # | Risk | Likelihood | Mitigation in this build |
|---|---|---|---|
| 1 | The problem is wrong (interviews show relationship, not uncertainty) | Medium → **partly realised** | The gate written before the interviews passed for the next-need check (3 of 5). The 5 interviews (30 Nov–3 Dec) found uncertainty plus familiarity for P1, P2 and P4, and speed for P5. The problem statement now excludes urgent, simple jobs, and "call the person you know" stays an allowed answer. In production the static-card arm tests this: if Home Check routes no more next needs to UC than the card, ship the card (half the effort) |
| 2 | Nobody opens it at the moment of need | High | Entry on the completed-booking card and an opt-in day-18 check-in (simulated in the prototype). Moderated user tests can't show whether people open it unprompted, so the production test measures the open rate and compares day 18 with a later day |
| 3 | The AI invents a policy or a fact | Medium | Facts only from the cited pack; uncited reasons are removed in code; UC claims are never used as reasons; "We couldn't confirm" is shown |
| 4 | Over-nudging erodes trust | Medium | A quoted symptom is required before "needs a professional"; promises are withheld unless needed; 13 trap cases in the eval; an online "didn't need this" flag |
| 5 | Unsafe DIY advice | Low | Hazard rules run before any AI, with no DIY steps; a licensed-professional message; safety recall in the eval |
| 6 | Cost or abuse on the public link | Medium | Upstash atomic limits, budgets, a lock, a duplicate guard and a kill switch; fails closed |
| 7 | It looks like impersonation of UC | Low | The concept label on every page; no logo or wordmark; no login or payment fields |
| 8 | Stale or foreign source facts | Medium | Dates and links shown; Indian sources preferred; foreign sources at medium confidence; re-check before submission |
| 9 | More warranty claims, but no more repeat bookings | Low | Cover shown only for the same kind of job; the unnecessary-claims guardrail |
| 10 | Home Check sends a customer to Urban Company, and the job damages their home | Low per job, high impact | Public accounts (Reddit, Dec 2026) describe cleaning jobs that scratched chrome fittings or damaged floors and sofas. Home Check lists Urban Company first only when a professional is needed. It shows Urban Company's training claims as Urban Company's own words, and says no training details are published. For cleaning, it suggests asking which tools will be used on taps, chrome fittings, glass and marble. The damage-and-complaints guardrail measures it |
