# 08 · Stack & Constraints

Recommended stack, hard performance budgets, accessibility floor, browser
support matrix. These are constraints on the *build*, not the design.

---

## Recommended stack

| Layer        | Pick                                  | Why                                              |
|--------------|---------------------------------------|--------------------------------------------------|
| Framework    | Next.js 15+ (App Router)              | SSG + edge + RSC. No client-side router walls.   |
| Language     | TypeScript, strict                    | The site is small, but `strict` keeps it honest. |
| Styling      | Tailwind v4 with custom tokens        | Tokens drive everything. See `tokens.json/css`.  |
| 3D           | React Three Fiber + drei (lazy)       | If/when v2 swaps the hero to real 3D.            |
| Content      | MDX for `/notes`                      | Native React components inside essays.           |
| Hosting      | Vercel (or any edge SSG host)         | Edge cache, easy preview deploys.                |
| OG images    | `@vercel/og` (or `satori`)            | Static, no JS at render time.                    |
| Analytics    | Plausible *or* none                   | No GA. No third-party tracking.                  |

You may swap any of these. The constraints below are not negotiable.

## Tailwind config — minimum

Import `spec/tokens.css` once in `globals.css`. Then map Tailwind to those
custom properties:

```ts
// tailwind.config.ts
import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx,mdx}"],
  theme: {
    colors: {
      paper:     "var(--paper)",
      "paper-2": "var(--paper-2)",
      ink:       "var(--ink)",
      "ink-2":   "var(--ink-2)",
      orange:    "var(--orange)",
      "orange-2":"var(--orange-2)",
      amber:     "var(--amber)",
      transparent: "transparent",
      current:     "currentColor",
    },
    fontFamily: {
      sans: "var(--font-sans)",
      mono: "var(--font-mono)",
    },
    fontSize: {
      "display-1":  "var(--fs-display-1)",
      h1:           "var(--fs-h1)",
      h2:           "var(--fs-h2)",
      h3:           "var(--fs-h3)",
      lede:         "var(--fs-lede)",
      base:         "var(--fs-body)",
      small:        "var(--fs-small)",
      "mono-label": "var(--fs-mono-label)",
      "mono-cap":   "var(--fs-mono-cap)",
    },
    spacing: {
      0: "0",
      1: "var(--space-1)",
      2: "var(--space-2)",
      3: "var(--space-3)",
      4: "var(--space-4)",
      5: "var(--space-5)",
      6: "var(--space-6)",
      7: "var(--space-7)",
      8: "var(--space-8)",
      9: "var(--space-9)",
      10:"var(--space-10)",
    },
    borderRadius: {
      none: "0",
      DEFAULT: "var(--radius-1)",
      full:    "var(--radius-2)",
    },
    extend: {
      maxWidth: { content: "var(--max-w)" },
    },
  },
} satisfies Config;
```

No `@apply` chains. Use the tokens directly in JSX.

---

## Hard constraints

### Performance budgets

| Metric                  | Budget                              |
|-------------------------|-------------------------------------|
| LCP (cable)             | ≤ 1.2 s                             |
| LCP (Slow 4G)           | ≤ 2.5 s                             |
| CLS                     | 0.00 (yes, zero)                    |
| INP                     | ≤ 200 ms p75                        |
| JS shipped to `/`       | ≤ 90 KB gzipped (pre-hero)          |
| Total page weight `/`   | ≤ 250 KB                            |
| Fonts                   | 1 mono file (subset, woff2). System sans only. |
| Lighthouse Performance  | ≥ 95 on mobile (slow 4G profile)    |

The hero diagram is allowed to fade in *after* LCP. Do not let it block.

### Accessibility floor

- WCAG **AA** on every mood, including Blueprint.
- All interactive elements have visible focus rings (2 px orange, 2 px offset).
- Keyboard-navigable: every link/button reachable by Tab. Focus order matches
  visual reading order.
- `prefers-reduced-motion` respected — see `06-motion.md`.
- Color is never the only carrier of meaning.
- `alt=""` on every decorative SVG; descriptive `alt` on every photo.
- ARIA used **only where semantic HTML can't express the intent**. Don't
  sprinkle.

### Browser support

| Tier        | Browsers                            | Note                        |
|-------------|-------------------------------------|-----------------------------|
| Tier 1      | Latest Chrome, Safari, Firefox      | Full experience.            |
| Tier 1      | iOS Safari 15+, Android Chrome 90+  | Full experience.            |
| Tier 2      | Edge latest                         | Full experience.            |
| Tier 3      | Safari 14, Firefox ESR              | Functional, reduced motion. |
| No support  | IE 11, anything older than 2021     | We don't optimize for them. |

`color-mix()` and `oklab` are used throughout. They have Tier 1 support and
gracefully degrade — set fallback hex values via tokens where critical.

### SEO

- One `<title>` per route, unique. Format: `{page} — Saidev Lakkakula`.
- One `<meta name="description">` per route. ≤ 160 chars.
- One `<h1>` per route.
- Static OG image per route (`/`, `/about`, `/work/[slug]`, `/notes/[slug]`).
- `sitemap.xml` generated at build.
- `robots.txt` allows all. No noindex.

---

## File layout (suggested)

```
app/
  layout.tsx                ← <DocBar/>, fonts, tokens.css
  page.tsx                  ← / (hero)
  about/page.tsx
  work/
    page.tsx
    [slug]/page.tsx
  stack/page.tsx
  notes/
    page.tsx
    [slug]/page.tsx
  field/page.tsx
  contact/page.tsx
  manifest.json/route.ts    ← build SHA + last-updated
components/
  Hero/
    OrbitStage.tsx
    OrbitRing.tsx
    OrbitNode.tsx
  primitives/
    Button.tsx
    Chip.tsx
    LivePill.tsx
    Callout.tsx
    DimensionRule.tsx
    RegistrationMark.tsx
    RailRow.tsx
  layout/
    DocBar.tsx
    Footer.tsx
content/
  notes/*.mdx
  work/*.mdx
spec/                       ← this folder. Read-only. Lives in repo.
styles/
  globals.css               ← imports spec/tokens.css
public/
  resume.pdf
  og/                       ← generated at build
```

---

## Build SHA + last-updated

Expose a small JSON endpoint at `/manifest.json`:

```ts
// app/manifest.json/route.ts
export const dynamic = "force-static";
export async function GET() {
  return Response.json({
    sha: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "local",
    updated: new Date().toISOString().slice(0, 10),
    env: process.env.VERCEL_ENV ?? "dev",
  });
}
```

Read this from a server component in `<Footer/>` so the SHA renders into HTML
at build, not at runtime.
