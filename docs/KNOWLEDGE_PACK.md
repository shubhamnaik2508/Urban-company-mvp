# Knowledge pack (`lib/kb/facts.json`)

- **What it is:** 85 facts on 6 service types (AC, RO, pest control, cleaning, plumbing, electrical), collected by a research agent on 29 Nov 2026 from pages it actually opened.
  - Every fact has a verbatim quote (≤ 25 words), its source URL and a confidence level.
  - Low-confidence facts are excluded at load time.
- **Urban Company facts:** taken from 8 public, logged-out pages (no login, no app, no crawling). They are read at build time only; the app never fetches Urban Company.
- **Re-checked word for word against the live page:** `ac-uc-1` (30-day warranty on AC services), `ac-uc-2` (90-day revisit) and the 10 "who would come" facts below. All are shown with a "Checked" tag.
- **Who Urban Company would send (topic `uc_pros`, 10 facts):** read live in a browser on 29 Nov 2026 from the same 6 category pages.
  - Plumbing, AC, cleaning and RO pages say their professionals are background verified, trained or quality-checked.
  - The RO page says each spare part's barcode is scanned to confirm it is genuine.
  - The electrician and pest-control pages show only a "Verified Professionals" badge, with no detail.
  - **Not published anywhere we read:** how the training works, how skilled an individual professional is, or a way to check the professional before booking. The app says so next to these facts.
  - These facts are shown to the customer as Urban Company's own words and are **never given to the AI model**, so they cannot become a reason for a verdict.
- **Not yet re-checked:** all other facts. Each shows its source link.
- **Gaps:**
  - nothing on what's normal after electrical work;
  - no UC cover terms on the electrician or cleaning pages;
  - few Indian sources for service intervals.

  Where the pack has nothing, the agent says it couldn't confirm.
