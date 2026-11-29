# Risk register

| # | Risk | Likelihood | Mitigation in this build |
|---|---|---|---|
| 1 | The problem is wrong (interviews show relationship, not uncertainty) | Medium | A decision gate written before the interviews; the shared agent can switch its hero flow; the beauty loyalty finding is already recorded |
| 2 | Nobody opens it at the moment of need | High | Entry on the completed-booking card; next: a timely in-app entry in days 7–90; measure discoverability in user tests |
| 3 | The AI invents a policy or a fact | Medium | Facts only from the cited pack; uncited reasons are removed in code; UC claims are never used as reasons; "We couldn't confirm" is shown |
| 4 | Over-nudging erodes trust | Medium | A quoted symptom is required before "needs a professional"; promises are withheld unless needed; 13 trap cases in the eval; an online "didn't need this" flag |
| 5 | Unsafe DIY advice | Low | Hazard rules run before any AI, with no DIY steps; a licensed-professional message; safety recall in the eval |
| 6 | Cost or abuse on the public link | Medium | Upstash atomic limits, budgets, a lock, a duplicate guard and a kill switch; fails closed |
| 7 | It looks like impersonation of UC | Low | The concept label on every page; no logo or wordmark; no login or payment fields |
| 8 | Stale or foreign source facts | Medium | Dates and links shown; Indian sources preferred; foreign sources at medium confidence; re-check before submission |
| 9 | More warranty claims, but no more repeat bookings | Low | Cover shown only for the same kind of job; the unnecessary-claims guardrail |
