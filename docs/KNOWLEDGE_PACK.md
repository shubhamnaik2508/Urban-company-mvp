# Knowledge pack (`lib/kb/facts.json`)

- **What it is:** 106 facts on 9 service types (AC, RO, pest control, cleaning, plumbing, electrical, salon for women, spa for women, salon for men), collected by a research agent on 29 Nov 2026 from pages it actually opened.
  - Every fact has a verbatim quote (≤ 25 words), its source URL and a confidence level.
  - Low-confidence facts are excluded at load time.
- **Urban Company facts:** taken from 8 public, logged-out pages (no login, no app, no crawling). They are read at build time only; the app never fetches Urban Company.
- **Re-checked word for word against the live page:** `ac-uc-1` (30-day warranty on AC services), `ac-uc-2` (90-day revisit) the 10 "who would come" facts below, and the 21 beauty, purifier-purchase and NHS facts. All are shown with a "Checked" tag.
- **Beauty and buying a purifier (21 facts, read live on 29 Nov 2026):**
  - Urban Company's Salon for Women, Spa for Women, Salon for Men, Massage for Men and NATIVE purchase pages: hygiene (fresh wax sticks, disposables, gloves, single-use blades), what to tell the professional (allergies, pregnancy, health conditions), therapist gender, and what each page says about its professionals.
  - NHS "Hair dye reactions": emergency signs, what to do for a mild reaction, and the 48-hour strand test.
  - **Left out on purpose:** the spa page's health claims (blood pressure, weight loss) and all prices, offers and membership text.
  - **Not found:** an independent source on what's normal after waxing or a facial, and how many years a purifier lasts. The NATIVE page hides model features and warranty behind "View details", so none are claimed.
- **Who Urban Company would send (topic `uc_pros`, 10 facts):** read live in a browser on 29 Nov 2026 from the same 6 category pages.
  - Plumbing, AC, cleaning and RO pages say their professionals are background verified, trained or quality-checked.
  - The RO page says each spare part's barcode is scanned to confirm it is genuine.
  - The electrician and pest-control pages show only a "Verified Professionals" badge, with no detail.
  - **Not published anywhere we read:** how the training works, how skilled an individual professional is, or a way to check the professional before booking. The app says so next to these facts.
  - These facts are shown to the customer as Urban Company's own words and are **never given to the AI model**, so they cannot become a reason for a verdict.
- **Scope notes:** three of Urban Company's own facts are marked `scope_note` because they say what a service may not do: bathroom deep cleaning may not remove stubborn stains (`clean-uc-1`) or rust on fittings (`clean-uc-2`), and cockroach treatment is two visits two weeks apart (`pest-uc-2`). When a new problem is the same kind of job as the last booking, the AI sees these so it doesn't treat a leftover as a new fault, and the customer sees them too.
- **Not yet re-checked:** all other facts. Each shows its source link.
- **Gaps:**
  - nothing on what's normal after electrical work;
  - no UC cover terms on the electrician or cleaning pages;
  - few Indian sources for service intervals.

  Where the pack has nothing, the agent says it couldn't confirm.
