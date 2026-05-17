# 02 · Information Architecture

Ten routes. Static where possible. No client-side router walls — every URL is a
real page that loads without JS.

---

## Sitemap

```
/                      INDEX        Hero orbit + 4-line summary + 2 CTAs
/about                 ABOUT        Mission statement + bio + facts card
/work                  WORK         Timeline rail of roles
/work/[slug]           PROJECT      Single project deep-dive (blueprint mood)
/stack                 STACK        Skills wall, grouped by layer
/notes                 NOTES        Writing index (rail)
/notes/[slug]          ESSAY        MDX essay
/field                 FIELD        Interests strip — rockets/orbits/engines/rail
/contact               CONTACT      Postcard back. Mailto + socials.
/manifest.json         META        Build SHA, last-updated, env
```

## Header / nav

- Always visible at top of every page.
- Left: `S · LAKKAKULA` (mono, links to `/`).
- Right: ordered nav links: `WORK · STACK · NOTES · FIELD · CONTACT`.
- About is reached from the hero copy, not the nav. By design.
- No hamburger menu on desktop. On mobile, links collapse into a single line that wraps.
- Nav font: IBM Plex Mono, 11 px, +12 % tracking, uppercase.
- Active route: orange dot before the label.

## Footer

Every page. Mono only.

```
© 2026 SAIDEV LAKKAKULA
LAST UPDATED · YYYY-MM-DD
BUILT WITH · NEXT · THREE · TYPE
COMMIT · {sha:7}
```

The commit SHA is read from `process.env.VERCEL_GIT_COMMIT_SHA` (or equivalent)
at build time. Real engineers notice this and it costs nothing.

## Page goals (one sentence each)

| Route       | Goal                                                                      |
| ----------- | ------------------------------------------------------------------------- |
| `/`         | Convince a visitor in 8 s that this is an engineer worth their attention. |
| `/about`    | Answer "who is this person and where are they" without a photo.           |
| `/work`     | List roles. Prove track record. Date-ordered, newest first.               |
| `/work/[s]` | One project, in depth. Problem → constraint → solution → result.          |
| `/stack`    | A parts manifest. Show range without bragging.                            |
| `/notes`    | A list of essays. Mix of engineering and non-engineering writing.         |
| `/notes/[s]`| An essay. Long-form. MDX so embeds work.                                  |
| `/field`    | Four cards — show what fascinates this person outside work.               |
| `/contact`  | Make it trivial to send one email.                                        |

## URL conventions

- All slugs are kebab-case.
- Project slugs: short and stable. `wall-clock-honesty`, not `2025-scheduler-rewrite-v2`.
- Note slugs: short, no date prefix. Date is in front-matter.
- No trailing slashes. No `.html` suffixes. Lowercase only.

## What does NOT have its own page

- Resume. Linked as a PDF from `/about` only.
- Social profiles. Listed on `/contact`. No separate page.
- A "uses" page. Folded into `/stack`.
- A guestbook / changelog / now page. We're not doing those.
