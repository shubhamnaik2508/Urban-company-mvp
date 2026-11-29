# DESIGN.md: Urban Company–native design tokens for Home Check

Home Check is designed as a feature that could ship inside Urban Company's consumer app. It is **not a new brand**. Every token below was measured from Urban Company's public, logged-out website on 29 Nov 2026 (computed styles on `urbancompany.com/delhi-ncr` and `/delhi-ncr-ac-service-repair`). Nothing was scraped beyond reading those two pages in a browser. No UC logo, wordmark, photography or icon is copied.

## 1. Colour (measured)

| Token | Value | Where UC uses it |
|---|---|---|
| `--bg` | `#FFFFFF` | Page canvas |
| `--tile` | `#F5F5F5` | Category tiles, image placeholders, inputs (151 elements on the home page) |
| `--line` | `#EDEDED` | Card borders and dividers |
| `--line-2` | `#E3E3E3` | Stronger dividers |
| `--ink` | `#0F0F0F` | Titles and service names (weight 600–700) |
| `--ink-2` | `#545454` | Secondary text, breadcrumbs |
| `--muted` | `#757575` | Tertiary text, meta |
| `--action` | `#6E42E5` | Action text ("Add", "View details"), weight 600 |
| `--action-line` | `#C5B4F5` | Outline of "Add" buttons |
| `--action-deep` | `#572AC8` | Pressed state and links on light purple |
| `--positive` | `#07794C` | "Instant" badge, positive status |
| Category accents | `#E7685A` coral · `#0699A3` teal · `#D29822` mustard | Small category tile backgrounds only. Not used for status |

Rules:
- Purple is for **actions only** (buttons, links, the active step), never for decoration or gradients.
- Status always pairs colour with a word and an icon, never colour alone (colour-blind safe).
- Verdict colours:

| Verdict | Colour | Shape |
|---|---|---|
| No service needed | `--positive` green | Tick |
| Wait and check | `#8A5A00` | Clock |
| Needs a professional | `--ink` | Tool |
| Safety first | `#B42318` | Warning |
| Need more info | `--ink-2` | Question |

## 2. Typography (measured)

- Font: the system stack UC uses: `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Oxygen-Sans, Ubuntu, Cantarell, Helvetica, Arial, sans-serif`. No web font is downloaded.
- Weights in use on UC: 400 (body), 600 (titles, actions), 700 (small badges only).
- Scale (px): 12 meta · 14 secondary · 16 body · 20 section title · 24 screen title on mobile (UC uses 36 on desktop hero; we stay at 28 max because this is a feature screen, not a landing page).
- Line height 1.4 for body, 1.2 for titles.

## 3. Shape, elevation, spacing

- **Radius** (UC's measured scale): 16 (cards, sheets) · 12 (tiles, inputs) · 8 (buttons, matching UC's "Add") · 9999 (chips, pills).
- **Shadow:** one only, UC's `0 4px 12px rgba(15,15,15,.08)`, for the bottom sheet and the sticky action bar. Cards use a 1px `--line` border, not a shadow.
- **Spacing:** a 4px base (4, 8, 12, 16, 20, 24, 32). Mobile side gutter 16px.
- **Buttons:**
  - Primary: purple fill, white text, weight 600, height 48.
  - Secondary: white with a `--action-line` border and purple text (UC's "Add" style).
  - Tertiary: text link in `--action`.
- **Tap targets:** at least 44px tall; at least 8px between adjacent targets.

## 4. Layout

- **Mobile first** (360–430): a single column that feels like the app: a top bar with back arrow and title, content, and a sticky bottom action bar. The Home Check flow opens as a **bottom sheet** over the completed-booking screen, which is UC's own pattern for service details.
- **Tablet (768):** the same column, centred, max-width 560.
- **Desktop (1024+):** a responsive web layout, not a phone frame:
  - The app column (max-width 480) sits on the left.
  - A calm side panel on the right explains what the AI used and how it decided (progressive disclosure).
  - The bottom sheet becomes a side drawer anchored to the app column.

## 5. Motion (motion library; rules from emilkowalski/skills and transitions.dev)

- **Easing:** `cubic-bezier(0.22, 1, 0.36, 1)` for enter; ease-out only, never ease-in.
- **Durations:** press 120 ms · chips and toggles 160 ms · sheet open 280 ms / close 200 ms · result reveal 250 ms with 40 ms stagger, used **only** for the 3–4 result blocks.
- **Press feedback:** `scale(0.97)` on buttons and chips. Hover effects only under `(hover: hover) and (pointer: fine)`.
- **What moves:** transform and opacity only. Never `transition: all`.
- **What doesn't move:**
  - Body text, scrolling (no scroll hijacking), and anything keyboard-initiated.
  - Nothing enters from `scale(0)`.
- **Reduced motion:** `prefers-reduced-motion: reduce` removes all movement and keeps instant opacity changes; nothing stays hidden.
- **Loading:** skeleton blocks plus a step list that shows the **real** tool steps as they finish. No fake progress.

## 6. Content and voice

- Plain words for everyday Indian households. Say "what this needs", not "need assessment"; "where this comes from", not "grounding".
- No AI jargon in the customer view; the "How this was decided" panel uses the technical names.
- No fear words or urgency ("hurry", "risk", "before it's too late") except in a genuine safety verdict.
- No prices, discounts or offers anywhere.
- Every fact about a service or about UC shows its source link, and "We couldn't confirm this" when there isn't one.

## 7. Honesty markers (always visible)

- A footer on every screen: "Independent student prototype. Not an Urban Company product."
- Demo households and bookings carry a "Demo data" tag.
- When the AI is unavailable, results carry a "Basic guidance, AI unavailable" label, never presented as an AI answer.

## 8. Skills used and how

| Skill | Used for | Not used / overridden |
|---|---|---|
| emilkowalski/skills (MIT) | Easing, durations, press scale, exit faster than enter, reduced motion | Its "only greet the user" instruction was ignored |
| transitions.dev (custom licence; read, not redistributed) | Motion token scale (80/150/250/350 ms; 0.96–0.99 scales) | Its "no motion library" rule: the brief asked for `motion` |
| taste-skill (MIT) | 44px tap targets, one radius scale, one card style, verb+object buttons, at most 2 primary actions | Its ban on violet: UC's brand purple wins. Not installed (its Stop hook runs shell commands) |
| impeccable (Apache-2.0) | Audit vocabulary (P0–P3 across accessibility, responsive and hierarchy) for the post-build critique | Not installed (it installs hooks and downloads binaries); its checks were run by hand in the browser |
