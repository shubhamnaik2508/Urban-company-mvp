# Knowledge pack (`lib/kb/facts.json`)

- **What it is:** 75 facts on 6 service types (AC, RO, pest control, cleaning, plumbing, electrical), collected by a research agent on 29 Nov 2026 from pages it actually opened.
  - Every fact has a verbatim quote (≤ 25 words), its source URL and a confidence level.
  - Low-confidence facts are excluded at load time.
- **Urban Company facts:** taken from 8 public, logged-out pages (no login, no app, no crawling). They are read at build time only; the app never fetches Urban Company.
- **Re-checked word for word against the live page:** `ac-uc-1` (30-day warranty on AC services) and `ac-uc-2` (90-day revisit). Both are shown with a "Checked" tag.
- **Not yet re-checked:** all other facts. Each shows its source link.
- **Gaps:**
  - nothing on what's normal after electrical work;
  - no UC cover terms on the electrician or cleaning pages;
  - few Indian sources for service intervals.

  Where the pack has nothing, the agent says it couldn't confirm.
