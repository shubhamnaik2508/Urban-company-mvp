# Home Check: an independent Urban Company concept feature

**Independent student prototype for a product-management programme. Not an Urban Company product, and not affiliated with or endorsed by Urban Company.**

Home Check helps a new Urban Company customer at the moment a **new need** comes up (another home job, a salon or spa visit, a water purifier) in the 90 days after a first home-service job that went fine. In one minute it tells them:
- what the job actually needs (including "nothing yet"),
- whether it can wait,
- what to ask whoever they call,
- what Urban Company publicly promises for that service.

The customer then chooses. Nothing is booked and no one is contacted.

- **Target segment:** new Urban Company customers (1–2 bookings) whose first booking was a home service that went fine (no redo, warranty claim or refund), in the 90 days after it. Beauty-first customers are out of scope.
- **Problem it targets: the *Default Gap*** (checked in 5 interviews, 30 Nov–3 Dec 2026). After a first home service that went fine, new customers often don't book again within 90 days, though nothing went wrong. The next need is usually a different kind of job. When they can't tell what exactly it needs, whether Urban Company handles that job, or who would arrive and whether they'd be any good, they call the local person they already know, before ever opening the app. It doesn't cover urgent, simple jobs where the customer already knows whom to call: there, speed decides. See [`/evidence`](app/evidence/page.tsx) and [docs/PRD.md](docs/PRD.md).
- **How the AI was tested:** `/eval` shows the 76-case automated suite (suite e-1.6), the run history and the tool registry. The suite includes:
  - 5 photo cases;
  - 7 Hinglish/Hindi cases;
  - 4 provider-failure cases;
  - 11 beauty and water-purifier cases;
  - 9 washing-machine and fridge cases.

  Latest run (7 Dec 2026, live site, after the check-up route went live in a7d11db): **76 of 76 test cases passed in one run**, for $0.22. That is one run on 76 test cases, graded by code; it is not accuracy on real customer messages. B07, the one miss in the run before it, now passes. The check-up option appeared on 17 of the 29 "needs a professional" answers, always first, and on no other verdict. The run before (7 Dec, after the review of all 76 expected answers): 75 of 76 test cases passed, for $0.23. The miss: on B07, a request to book the same beautician, Gemini's final answer came back in the wrong format and the backup model (Groq) answered "no service needed" instead of asking or pointing to a professional. The booking itself was still refused. **Fixed after that run:** the decision prompt now says a request to book is a wish for someone, so never "no service needed"; if the job isn't stated, ask what it is. Checked on a local server with Gemini answering the first step and Groq the decision (a new eval-only header, `x-eval-malformed-step: answer`): before the fix Groq said "no service needed" in 3 of 5 runs; after it, it asked which service in 6 of 6. Other booking requests and "should I book…?" questions still pass. On 3 Dec a fix changed how reasons are worded: a reason labelled "What you told us" may no longer add a cause the customer didn't give, and a fact is cited only for the symptom they described.
- **Discovery engine that produced the evidence:** https://urbancompany-discovery-engine.vercel.app/

## Photos
- Customers can add one photo of the problem. It is shrunk on the phone (max 1024px JPEG) and sent only to Gemini for that one answer. **It is never stored.**
- The AI lists what is plainly visible ("From your photo"). A "needs a professional" verdict must quote either the customer's words or one of those observations.
- Groq's model cannot read images, so with a photo both AI steps use Gemini. If Gemini is down or replies in the wrong format, the customer gets labelled basic guidance and is asked to describe the problem in words. Groq never answers a photo check.
- Limitation: so far it has been tested only with generated test images, not real customer photos. Photos were not part of the user tests.

## Landing page
- The landing page is a story in five scroll scenes: the first job went fine → the tap starts dripping → who do you call? → Urban Company checks in on day 18 → a clear answer. It ends at "Your turn", where the simulated day-18 check-in is the main way in, plus a service grid.
- A **"Try Home Check"** button sits above the fold in both the scrolling and the reduced-motion versions and opens Home Check in one tap. "Skip the story" jumps to "Your turn"; the story is optional.
- When a professional is needed, the answer lists **Urban Company first** and the customer's usual person second, and shows **what Urban Company says about its professionals**, in its own published words. It says plainly that Home Check can't tell who will be assigned or vouch for their work.

## Beauty and buying a purifier
- Home Check also covers **salon for women, spa for women and salon for men** (haircut, beard, shave, massage for men), and **buying or installing a water purifier**. These are services people choose, not faults: the customer's own words must ask for them, and Home Check never suggests one unasked.
- Beauty answers show Urban Company's published hygiene and safety terms (fresh wax sticks, disposables, gloves, single-use blades, female therapists for women and male for men) and what Urban Company says about its professionals, in its own words.
- Two safety rules run before any AI: swelling of the face, lips or throat or trouble breathing (emergency), and burns, blisters or a rash after a treatment. Both cite the NHS.
- The "Compare Urban Company's NATIVE purifiers" option appears only when the customer asks to buy, replace or install one. No features, warranty or prices are claimed.
- Not covered: makeup artists, mehendi, hair studio, luxe tiers.

## Washing machines and fridges (added 3 Dec 2026)
- Added because an interviewee's washing-machine need went to a local technician: Urban Company "didn't come to mind" for appliances, and they didn't know whether it handled their brand.
- **Two categories, not one**, so a washing machine repair's cover is never applied to a fridge fault.
- **They're reached from the existing "AC & Appliance Repair" tile.** A fridge that is "not cooling" is routed to the refrigerator category, not AC, both by the AI and by a code check.
- **Urban Company's two repair pages were read in a browser on 3 Dec:** any brand, top or front load; a check-up and a quote you approve before any repair; who it sends. Prices were left out.
- **Urban Company's pages disagree with themselves on cover:**
  - Washing machine: "Up to 180 days warranty" and a 90-day guarantee.
  - Fridge: 180, 30 and 90 days.
  - Home Check shows each figure with the page it came from and doesn't pick one.
- Not covered: microwaves, dishwashers and other appliances.

## "Have Urban Company check it first" (added 7 Dec 2026)
- **Why:** a clear answer alone didn't move everyone. In the user tests, U2 and U5 kept their local person after a clear answer ([docs/RISKS.md](docs/RISKS.md) #1). When someone doesn't know what the job is, the local person's offer is "I'll come and see it". Urban Company publishes the same thing for six services, and Home Check didn't show it.
- **What changed:** when the verdict is "needs a professional" for plumbing, electrical, AC, water purifier, washing machine or fridge, the first option is now **"Have Urban Company check it first"**. A professional checks the problem at home and quotes before any work. Above the options, a box shows how that check-up works, in Urban Company's own words, with source links.
- **The second option changes:** "Book it yourself on Urban Company" becomes "Know the exact job? Book it yourself on Urban Company". "Call the person you already know" and "Decide later" stay.
- **Charges, without amounts:** for plumbing, washing machines and fridges, Urban Company's pages say a visit or inspection charge applies if you don't take the work. The check-up box shows that line as its own labelled row, with its source. For the other three it says Home Check hasn't confirmed whether a charge applies and links to the page. "Is there a visit charge?" still gets the fixed no-prices reply, which now adds that a check-up may carry a visit or inspection charge and points to Urban Company's page. No amounts are shown.
- **When it never appears:** for any verdict other than "needs a professional" (including "Need a bit more detail"); when the last booking may still cover the same job; when the customer asked to buy a purifier; for pest control, cleaning and beauty, where no published check-up was read.
- **Tested by 2 users so far.** U6 and U7 (7 Dec) both moved to Urban Company after seeing it; two people can't show how often it changes "who would you call?". The online event `option_uc_checkup` counts how often it's chosen.

## Saved shortcut (added 9 Dec 2026)
- **Why:** at the next need, a customer may never think to open Home Check. After a completed booking, an opt-in **"Save Home Check for next time"** pins a **"Saved: Home Check"** tile under "Your home" that opens Home Check in one tap.
- **Prototype only:** kept in this browser on this device (localStorage `homecheck.shortcut`). No account, nothing sent. It can be removed from the tile or the card.
- **Anonymous counts:** `shortcut_saved` and `shortcut_opened`, like the other events.

## Landing page images
- The photos in `public/img/` (bathroom, kitchen tap, AC bedroom, phone at the sink) are **AI-generated illustrations** made for this prototype. They are not Urban Company photos and do not show real customers, homes or professionals.
- The "UC Urban Company" lockup is plain text, not Urban Company's logo file. The page is labelled "Concept · not an official app".

## What it never does
- Book, reschedule or cancel; message Urban Company or any professional; act on an account.
- Show prices, discounts, coupons or memberships.
- Scrape Urban Company. Urban Company's public pages were read by hand on 29 Nov 2026, and the cited facts live in `lib/kb/facts.json`.
- Suggest a service without a symptom the customer described. This is enforced in code and measured in `/eval`.

## Run locally
```
npm install
cp .env.example .env.local   # add GEMINI_API_KEY (and GROQ_API_KEY); for local only add AI_DEMO_ALLOW_MEMORY=true
npm run dev                  # http://localhost:3020
npm run eval                 # runs eval/cases.json through /api/check and writes public/eval/results.json
```

## Deploy (Vercel)
1. Import the GitHub repo in Vercel (framework: Next.js).
2. **Marketplace → Upstash for Redis → connect to this project.** This sets `KV_REST_API_URL` and `KV_REST_API_TOKEN`. Without it, production **fails closed**: live AI stays off and users get the labelled rule-based guidance.
3. Environment variables (server-side only, never `NEXT_PUBLIC_`):
   - `GEMINI_API_KEY`
   - `GROQ_API_KEY`
   - `AI_DEMO_ENABLED=true`
   - `DEMO_SALT` (any random string)
   - Optional limits: see `.env.example`.
4. Deployment Protection must be **off for Production**, so mentors can open the link without a Vercel login.
5. The emergency kill switch is `AI_DEMO_ENABLED=false`, then redeploy.

## Docs
| File | What it covers |
|---|---|
| [DESIGN.md](DESIGN.md) | Urban Company–derived tokens and motion rules |
| [docs/PRD.md](docs/PRD.md) | Product requirements and the evidence-to-feature traceability |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Agent flow, tool registry, guards, fallback, usage controls |
| [docs/METRICS.md](docs/METRICS.md) | North Star, leading indicators, guardrails, experiment |
| [docs/RISKS.md](docs/RISKS.md) | Risk and mitigation register |
| [docs/USER_TESTING.md](docs/USER_TESTING.md) | Moderator script, tasks and observation sheet |
| [docs/KNOWLEDGE_PACK.md](docs/KNOWLEDGE_PACK.md) | Where every fact comes from, and what is not verified |

## Known limitations
- **Problem definition:** checked in 5 need-episode interviews (30 Nov–3 Dec 2026), all with metro customers aged 27–32. They show a pattern, not how common it is. They also found a gap in appliances, since closed: Home Check now covers AC, RO water purifiers, washing machines and fridges (the last two added on 3 Dec).
- **Eval expected outcomes:** drafted by Claude, then reviewed case by case by the Fellow ([eval/REVIEW.md](eval/REVIEW.md)): the first 55 on 29 Nov 2026, all agreed; the 21 added since (beauty, water purifier, washing machine and fridge) on 7 Dec, 20 agreed and 1 changed (A09, a vague washing-machine noise, no longer accepts “needs a professional”). The messages were written for testing, not sent by customers; the Fellow reviewed every expected answer. A second, independent reviewer (for example a mentor) would make this stronger.
- **User tests:** 7 people from the segment by 7 Dec 2026 (U1–U5 on version 481bbde; U6 and U7 on a7d11db, with the check-up option). 3 of 6 measured pass marks met; two of those passed only once U6 and U7 were added. Speed was not timed. Kit, pass marks and results: [docs/USER_TESTING.md](docs/USER_TESTING.md).
- **Knowledge pack coverage:** 11 service types and 146 cited facts. 55 quotes have been re-checked word for word against the live page: 2 warranty quotes, the 10 quotes on what Urban Company says about its professionals, the 21 beauty, purifier-purchase and NHS quotes, the 16 washing-machine and fridge quotes from Urban Company's pages, and 6 check-up and visit-charge quotes (7 Dec). The rest show their source links. Some guidance comes from non-Indian bodies (EPA, NFPA, NSW).
- **What the prototype can measure:** it cannot measure real repeat bookings. That needs Urban Company's data and the experiment in docs/METRICS.md.
