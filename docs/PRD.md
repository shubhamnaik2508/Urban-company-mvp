# PRD: Home Check (provisional, 29 Nov 2026)

## Objective
Increase the % of customers who complete another booking, in any category, within 90 days of a completed core-category anchor booking (the brief's cohort rules; InstaHelp, redos, warranty claims and refunds excluded).

## Target segment (updated 3 Dec 2026, after the MVP build)
**New Urban Company customers whose first booking was a home service that went fine, in the 90 days after it.**

| | Who's in |
|---|---|
| **First booking** | The first completed booking in a month (the brief's anchor) was a core home service: AC, plumbing, electrical, cleaning, pest control or RO servicing. InstaHelp is excluded |
| **How it went** | Fine: no redo, warranty claim or refund |
| **How new** | 1–2 completed bookings on Urban Company in total |
| **When** | Days 1–90 after that first booking, at the moment a new need comes up |
| **Not in** | Customers whose first booking was beauty: they return for a specific person, and fixing that means changing how professionals are assigned, which the brief rules out. Customers whose first job went wrong: that is service recovery, a different problem |

Their **next** need can be any category, including a salon or spa visit or a water purifier: the brief counts a return in any category.

## Problem: the Default Gap
**After a first home job that went fine, new Urban Company customers often don't book again within 90 days, and nothing went wrong.** The next need is usually a **different kind of job**. At that moment they can't tell what it needs, whether Urban Company does it, or who Urban Company would send and whether that person will be any good. The local person they already know feels safer, so they call that number, and the need leaves Urban Company **before they ever open the app**.

**How might we** help a new customer, when a new need comes up, decide what it needs and whether Urban Company is the right call, without discounts, without pushing services they don't need, and without changing how professionals work?

**Status:** provisional. It rests on the discovery engine and a 19-person screener survey. The interviews (30 Nov – 6 Dec) validate it, and the go/no-go decision is on 5 Dec. If they point elsewhere (for example price or slots), this statement changes before the deck, not after.

## Traceability: evidence → feature → measure
| Evidence | Feature | Measure |
|---|---|---|
| 8/10 who needed something since needed a different service; all 5 confirmed non-returners took a different-category need elsewhere (survey) | Works for **any** category, not only the last job's; says when a need is a different kind of job | Share of next-need episodes started on UC |
| "Comparing providers" hard for 9/19; "trusting quality" 8/19 (survey) | **Questions to ask whoever you call** (any provider, including their usual one) | Decision clarity ("Did this help you decide?") |
| "Not aware of other UC services" (survey); UC publishes 30-day / 3-month cover that customers may not know | **What Urban Company publishes** for that service, cited, shown only when a professional is needed | Promise views among needs_professional results |
| 0 of 10 survey non-returners blamed the job; after-job doubt is loud only among unhappy reviewers (engine OA1/OA9) | **Last booking's cover check**, only when it is the same kind of job | Same-category doubts resolved in the app |
| Brief: don't push unneeded services; survey: 4/19 postpone | **"Nothing to book" and "wait and check"** are first-class outcomes; UC promises withheld when not needed | Unnecessary-service rate (guardrail): 0 of 13 eval traps |
| Hazards in plumbing, electrical and gas | **Safety rules** before any AI | Safety recall 4/4 |
| "Trusting quality" hard for 8/19 (survey); "trusted professional" 11.4% vs 0.2% (engine); customers don't know who UC would send or whether they'd be skilled | **Who Urban Company would send**: UC's own published words on how it checks and trains professionals (10 cited facts, checked live 29 Nov 2026), and a plain statement of what UC does *not* publish | Qualified consideration (Leading 3) |
| 9/10 survey non-returners went to a local or independent provider: the default wins at "who do I call?" | When a professional **is** needed, **Urban Company is listed first** and the customer's usual person second. With any other verdict there is no UC option at all | Qualified consideration (Leading 3); unnecessary-service guardrail |
| The need leaves UC before the customer ever opens the app | **Day-18 check-in** (opt-in after the first job, one message, never names a service or price) is the main way in. The landing page tells this as a story. The message is **simulated** in the prototype | Next need routed to UC (Leading 1); check-in open rate |

## Scope (MVP)
- **In:**
  - A landing page that tells the Default Gap as a five-scene story, ending at the day-18 check-in.
  - Describe a problem; use a demo household or your own last booking.
  - AI routing to read-only tools; a cited verdict; questions to ask; UC's published promises; who UC would send.
  - **Chosen services as the next need:** salon and spa for women, salon and massage for men, and buying or installing a water purifier. The anchor segment is unchanged (a home-service first booking); the brief counts a return in **any** category, so a salon visit or a purifier inside 90 days is a return. Home Check answers these only when the customer asks for one.
  - The customer's own choice, saved on their device.
  - Anonymous counts; the eval inspector.
- **Out:**
  - Booking, contacting, account actions, prices, real push notifications (the check-in is simulated), logins.
  - Fixing beauty's own repeat driver: getting the same professional again. That is professional assignment, which the brief rules out.
  - Makeup artists, mehendi, hair studio and luxe tiers.

## Alternatives considered (scored with RICE after the interviews)
1. Home Check: an AI need check (this).
2. Static "what to expect" card per category (non-AI). **Kept as the experiment's comparison arm.**
3. Maintenance reminders: the highest over-nudge risk; the survey shows little demand ("better info on when needed" chosen by 0/10).
4. "Keep my professional" helper: strong in beauty, but reassignment is professional management, which is out of scope.
5. Slot helper: supply-side, and it can't book.
