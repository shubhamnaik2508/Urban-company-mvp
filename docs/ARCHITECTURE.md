# Architecture

```
Browser (Next.js page, client component)
  └─ POST /api/check   (Accept: application/x-ndjson streams each finished step)
       ├─ zod input validation (3–600 chars), same-site check
       ├─ guardStart(): Upstash Redis, atomic: per-visitor hourly/daily, global daily/monthly, daily/monthly $ budget,
       │                per-visitor lock (concurrency 1), 15 s duplicate guard, kill switch AI_DEMO_ENABLED.  FAILS CLOSED.
       └─ runCheck()
            1. scrubPII (phones, emails, addresses, PINs, booking IDs, names after roles)
            2. safety_check    ── fixed rules ──► urgent_safety (no AI call)
            3. decline_action  ── fixed rules ──► refusals for book / contact / account / price
            4. AI call 1: understand + choose tools                (JSON, zod-validated)
            5. tools (read-only / local): get_booking_context, match_service, check_warranty_window,
               lookup_service_guide, lookup_uc_promises, build_questions
            6. AI call 2: decide + explain from tool results only  (JSON, zod-validated)
            7. code guards: quoted-symptom requirement, cited reasons only, no UC claims as reasons,
               "what you told us" reasons cut back to the customer's words (no added cause or diagnosis),
               no urgency / money / "I booked" language, UC promises withheld unless a professional is needed
            8. plan_next_step → the customer's options (saved on their device only)
            9. locked-in check ── fixed rule, on every answer ──► a jammed lock or door gets "Is anyone locked in?" above the answer (added 10 Dec)
       Fallback: Gemini → Groq when Gemini is down, errors, or replies in the wrong format (checked against the schema); if both fail → labelled rule-based guidance (never shown as AI). Discarded replies still count toward the budget.
       Without AI, the first keyword match picks the category; a room word ("kitchen", "bathroom") never outranks a fault ("tap leaking").
```

- **Providers:** Gemini (`gemini-3.8-flash`, default, labelled "recommended") and Groq (`openai/gpt-oss-120b`).
  - Both use the same prompts, JSON contract and validation.
  - Temperature 0; max output 500/700 tokens; 12 s timeout per call.
- **No booking, payment, messaging or account tool exists**, so the agent cannot take those actions even if a prompt asks it to.
- **Tool registry:** `lib/agent/tools.ts`, shown at `/eval`. Each tool has a purpose, call-when, never-call-when, permissions and failure behaviour.
- **Streaming:** the steps the customer sees while waiting are the real trace, streamed as each step finishes.
- **Analytics:** Redis counters of named events only (no text, no identifiers).
- **Data:**
  - Demo households are labelled as demo data.
  - Customer-entered data is the service type and date only, and is never stored server-side.
