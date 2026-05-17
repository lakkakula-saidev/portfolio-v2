# Portfolio — Design Specification

A self-contained spec for the second-edition portfolio site for **Saidev Lakkakula**
(software engineer). Hand this folder to Claude Code / Cursor / a human dev and they
should be able to build the site without further instruction.

The live, visual version of this spec is **`/Portfolio Design Spec.html`** in the
project root — open it for the wireframes, swatches, and the live hero animation.
The files in `/spec/` are the source of truth for a build.

---

## Read order

1. `00-README.md` — this file. Project overview + read order.
2. `01-principles.md` — five design rules. Bend everything else to these.
3. `02-information-architecture.md` — sitemap, routes, page goals.
4. `03-tokens.md` — color, type, spacing, radii, motion durations. Has paired `tokens.json` + `tokens.css`.
5. `04-hero.md` — the landing-page centerpiece. Single most important page.
6. `05-sections.md` — wireframes for About, Work, Stack, Writing, Field Notebook, Contact.
7. `06-motion.md` — animation rules. Two regimes: celestial (linear) and human (eased).
8. `07-components.md` — small component library. Buttons, chips, rails, callouts.
9. `08-stack-constraints.md` — recommended stack, hard performance constraints, accessibility floor.
10. `09-content-checklist.md` — the content the author still needs to supply.

---

## One-line brief

> A field journal from mission control. Engineer-first, with rockets/orbits/rail as motifs — never as the headline.

## Aesthetic

- **Mood:** 70s NASA × mechanical schematic.
- **Surface:** warm cream paper.
- **Accent:** one burnt orange. ≤ 5 % of any viewport.
- **Type:** Helvetica Neue (display + body) + IBM Plex Mono (technical labels).
- **Motion:** one slow rotating orbital diagram in the hero. Everything else is still.

## Three moods (color only — see `03-tokens.md`)

| Mood       | Paper     | Ink       | Accent    | When                                  |
| ---------- | --------- | --------- | --------- | ------------------------------------- |
| Daylight   | `#F1E9D6` | `#1B1814` | `#C8551B` | Default. Everywhere by default.        |
| Midnight   | `#16181C` | `#F1E9D6` | `#C8551B` | First-load hero. Optional dark theme. |
| Blueprint  | `#0F2540` | `#E8F0FF` | `#FFB45A` | Project deep-dive pages only.         |

## Hard rules

- LCP ≤ 1.2 s on cable. **Hero must not block it.** Lazy-load any 3D.
- WCAG AA on all three moods. No exceptions.
- `prefers-reduced-motion: reduce` is respected: stop all rotation, disable parallax, cap transitions at 120 ms.
- No emoji. No generic icon packs (Heroicons / Feather / Lucide). No particle systems, no lens flares.
- Two fonts only. Helvetica Neue stack + IBM Plex Mono. Nothing else.

## Tech (recommendation, see `08-stack-constraints.md`)

- Next.js (App Router) + TypeScript strict
- Tailwind with custom tokens from `03-tokens.md`
- React Three Fiber for the hero, lazy-loaded
- MDX for `/notes`
- Vercel + edge SSG

---

**Source of truth:** the files in this folder + the visual companion `/Portfolio Design Spec.html`.
**Doc version:** v0.1 · 2026-05.
