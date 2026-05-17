# 09 · Content Checklist

What the author (Saidev) still needs to supply before the site can ship. This
file is the build's "open issues" list.

Treat each item as a blocker for the section it powers. The site can launch
with placeholders for the **stretch** items, but should not launch with
placeholders for the **must-have** items.

---

## Must-have

### Identity & About

- [ ] Email address to publish.
- [ ] Mission statement — one sentence. (Suggestion: "Saidev Lakkakula builds software that has to keep its promises." Use as-is or override.)
- [ ] Current city.
- [ ] Two-paragraph bio. ≤ 120 words total.
- [ ] Current company name (or "stealth", or omit `NOW`).
- [ ] Previous company name (or omit `BEFORE`).
- [ ] Resume PDF.

### Work / Timeline

- [ ] List of roles, newest first. For each:
  - [ ] Year started (and ended, if past)
  - [ ] Company name
  - [ ] Job title
  - [ ] One-sentence summary of what you did
  - [ ] Stack used (3–5 items, UPPERCASE in display)

### Stack

- [ ] Confirm or revise the four groups in `05-sections.md § C`:
  - Languages
  - Runtimes & Infra
  - Frontend (when needed)
  - Practice

### Contact

- [ ] GitHub URL.
- [ ] LinkedIn URL.
- [ ] X / Twitter URL (or any third profile — Mastodon, Bluesky, etc.).

---

## Strongly recommended

### Featured projects (`/work/[slug]`)

Pick 2–3 projects to write up as deep-dives. For each:

- [ ] Slug (kebab-case, short and stable).
- [ ] Title.
- [ ] One-line summary.
- [ ] Year + duration.
- [ ] Stack chips (3–6 items).
- [ ] Long-form write-up. Suggested outline:
  1. **Problem** — what was broken or missing.
  2. **Constraint** — what made it interesting (scale, team, deadline, tech).
  3. **Solution** — what you built. *No bullet lists. Write sentences.*
  4. **Result** — what changed. Numbers if you have them; honesty if you don't.
- [ ] One or two diagrams. Schematic-style (see `/Portfolio Design Spec.html` § 06).
  Hand-drawn-then-scanned counts.

### Writing (`/notes`)

- [ ] At least one essay live at launch. (An empty `/notes` should not ship —
      remove the route from the nav until there's content.)
- [ ] Mix of engineering and non-engineering. The "train log" essay is a great
      first non-technical piece if you want to anchor the personal side.

---

## Stretch (can launch with placeholders, but should be filled within ~30 days)

### Field Notebook (`/field`)

- [ ] Photo for AERO card. Your photo, or a credited public-domain image
      (NASA's archive is great). Hatched placeholder is acceptable for v1.
- [ ] Photo for ORBIT.
- [ ] Photo for MECH.
- [ ] Photo for RAIL.

### Branding

- [ ] Favicon — a single orange dot on cream is fine. Multi-size set.
- [ ] OG image template — built into the build, rendered statically. See
      `08-stack-constraints.md`.
- [ ] Touch icons for iOS / Android home screen.

---

## Do **not** add unless asked

- A blog with no real posts.
- A newsletter signup.
- A speaking page (unless you actually speak somewhere notable).
- A "now" page.
- Testimonials. Engineers don't have testimonials.
- A pricing page. You are not a SaaS.
- Logos of companies you've worked at, unless you have explicit permission.

---

## When all "Must-have" boxes are checked

Ship it. Don't wait for the stretch items.
