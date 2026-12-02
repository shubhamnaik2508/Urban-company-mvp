# Home Check: an independent Urban Company concept feature

**Independent student prototype for a product-management programme. Not an Urban Company product, and not affiliated with or endorsed by Urban Company.**

Home Check helps a new Urban Company customer at the moment a **new need** comes up (another home job, a salon or spa visit, a water purifier) in the 90 days after a first home-service job that went fine. In one minute it tells them:
- what the job actually needs (including "nothing yet"),
- whether it can wait,
- what to ask whoever they call,
- what Urban Company publicly promises for that service.

The customer then chooses. Nothing is booked and no one is contacted.

- **Target segment:** new Urban Company customers (1–2 bookings) whose first booking was a home service that went fine (no redo, warranty claim or refund), in the 90 days after it. Beauty-first customers are out of scope.
- **Problem it targets (provisional, pending interviews): the *Default Gap*.** After a first home job that went fine, new customers often don't book again within 90 days, and nothing went wrong. The next need is usually a different kind of job; they can't tell what it needs, whether Urban Company does it, or who it would send and whether that person will be any good. So they call the local person they already know, before ever opening the app. See [`/evidence`](app/evidence/page.tsx) and [docs/PRD.md](docs/PRD.md).
- **How the AI was tested:** `/eval` shows the 66-case automated suite (including 5 photo cases, 6 Hinglish/Hindi cases, 4 provider-failure cases and 11 beauty and water-purifier cases), the run history and the tool registry.
- **Discovery engine that produced the evidence:** https://urbancompany-discovery-engine.vercel.app/

## Photos
- Customers can add one photo of the problem. It is shrunk on the phone (max 1024px JPEG) and sent only to Gemini for that one answer. **It is never stored.**
- The AI lists what is plainly visible ("From your photo"). A "needs a professional" verdict must quote either the customer's words or one of those observations.
- Groq's model cannot read images, so with a photo both AI steps use Gemini. If Gemini is down or replies in the wrong format, the customer gets labelled basic guidance and is asked to describe the problem in words. Groq never answers a photo check.
- Limitation: so far it has been tested with generated test images, not real customer photos. Real photos are covered in user testing.

## Landing page
- The landing page is a story in five scroll scenes: the first job went fine → the tap starts dripping → who do you call? → Urban Company checks in on day 18 → a clear answer. It ends at "Your turn", where the simulated day-18 check-in is the main way in, plus a service grid.
- When a professional is needed, the answer lists **Urban Company first** and the customer's usual person second, and shows **who Urban Company would send** in its own published words.

## Beauty and buying a purifier
- Home Check also covers **salon for women, spa for women and salon for men** (haircut, beard, shave, massage for men), and **buying or installing a water purifier**. These are services people choose, not faults: the customer's own words must ask for them, and Home Check never suggests one unasked.
- Beauty answers show Urban Company's published hygiene and safety terms (fresh wax sticks, disposables, gloves, single-use blades, female therapists for women and male for men) and "who would come" in its own words.
- Two safety rules run before any AI: swelling of the face, lips or throat or trouble breathing (emergency), and burns, blisters or a rash after a treatment. Both cite the NHS.
- The "Compare Urban Company's NATIVE purifiers" option appears only when the customer asks to buy, replace or install one. No features, warranty or prices are claimed.
- Not covered: makeup artists, mehendi, hair studio, luxe tiers.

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
- **Problem definition:** provisional until the interviews (30 Nov – 6 Dec 2026).
- **Eval expected outcomes:** drafted by Claude, then reviewed case by case by the Fellow on 29 Nov 2026: 55 of 55 agreed, none changed ([eval/REVIEW.md](eval/REVIEW.md)). The messages are synthetic. A second, independent reviewer (for example a mentor) would make this stronger.
- **User tests:** not run yet (planned 8–10 Dec 2026, at least 5 people). The kit, success thresholds and results sheet are in [docs/USER_TESTING.md](docs/USER_TESTING.md).
- **Knowledge pack coverage:** 9 service types and 106 cited facts. 33 quotes have been re-checked word for word against the live page (2 warranty quotes, the 10 "who would come" quotes, and the 21 beauty, purifier-purchase and NHS quotes); the rest show their source links. Some guidance comes from non-Indian bodies (EPA, NFPA, NSW).
- **What the prototype can measure:** it cannot measure real repeat bookings. That needs Urban Company's data and the experiment in docs/METRICS.md.
