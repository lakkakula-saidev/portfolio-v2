# 04 · Hero / Landing

The landing page is the single most important screen on the site. It is
deliberately quiet. One orbital diagram, three lines of copy, two CTAs.

---

## Layout

Two-column on desktop ≥ 1024 px, stacked on mobile.

```
┌─────────────────────────────────────────────────────────────┐
│  DOC BAR · S · LAKKAKULA · 2026          WORK STACK NOTES ⋯ │ ← sticky nav
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────────────────┐    [MISSION BRIEF]                │
│  │                      │                                   │
│  │     orbital          │    Saidev Lakkakula               │
│  │     diagram          │    builds software that has       │
│  │     (faux-3D)        │    to keep its promises.          │
│  │                      │                                   │
│  │                      │    Currently {company}.           │
│  │                      │    Previously {prev}.             │
│  │                      │    Off the clock: aerospace,      │
│  │                      │    diesels, overnight trains.     │
│  │                      │                                   │
│  └──────────────────────┘    [VIEW WORK →]  [READ NOTES]    │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│  © 2026 · COMMIT abc1234 · BUILT NEXT · THREE · TYPE        │
└─────────────────────────────────────────────────────────────┘
```

- Diagram column: 8/12 columns on desktop, full width on mobile.
- Copy column: 4/12 on desktop, below diagram on mobile.

## The orbital diagram

### Anatomy

| # | Element       | Size                    | Notes                                                                  |
|---|---------------|-------------------------|------------------------------------------------------------------------|
| 1 | Center disc   | 140 px diameter         | Filled orange, radial highlight at 35 % / 30 %. The engineer.          |
| 2 | Ring R1       | 46 % of stage           | `0.5 px dashed ink`, rotating at 38 s linear infinite.                 |
| 3 | Ring R2       | 68 % of stage           | Rotating at 64 s linear, **reverse**.                                  |
| 4 | Ring R3       | 92 % of stage           | Rotating at 110 s linear. Slowest. Holds default focus node.           |
| 5 | Crosshair     | full bleed              | 0.5 px ink, 35 % alpha. Horizontal + vertical through center.          |
| 6 | Grid backdrop | full bleed              | 48 × 48 px grid, masked by radial gradient (visible at center only).   |
| 7 | Field tags    | corners                 | Mono labels. See "Tags" below. Always present.                         |
| 8 | Center glow   | 60 px orange            | `box-shadow` on center disc. Cuts opacity to 35 % when scrolled.       |

### Nodes (placed on rings)

| Node | Ring | Label   | Links to    |
|------|------|---------|-------------|
| n1   | R1   | active  | (the page you're on)                                                  |
| n2   | R2   | work    | `/work`                                                               |
| n3   | R2   | writing | `/notes`                                                              |
| n4   | R3   | about   | `/about`                                                              |
| n5   | R3   | contact | `/contact`                                                            |

Nodes are 14 px circles, ink-filled, 2 px paper border, 1 px ink outline.
The active node is orange-filled.

### Tags (corners)

| Position     | Content                                  |
|--------------|------------------------------------------|
| Top-left     | `FIG. 01 · INDEX`                        |
| Top-right    | `ROT 110s · REV 64s · 38s`               |
| Bottom-left  | `HOVER TO FOCUS`                         |
| Bottom-right | `{year} · {mood}` — e.g. `2026 · DAYLIGHT` |

Mono, 10 px, +10 % tracking, uppercase, ink-2 color.

## Copy block

```
[INDEX // HOME · DAYLIGHT MODE]      ← mono eyebrow

Saidev Lakkakula                     ← h3 (34 px) with the period bolded
builds software that has to
keep its promises.

Currently engineering distributed    ← small body
systems at {company}. Previously
at {prev}. Off the clock:
aerospace, vintage diesels, and
overnight trains.

[View work →]   [Read writing]       ← btn + btn ghost
```

The "X has to keep its promises" line is the **single most important sentence on
the entire site**. Treat it as immutable copy unless replacing it as a whole.

## Behavior contract

| Trigger                           | Response                                               |
|-----------------------------------|--------------------------------------------------------|
| Page load                         | Diagram fades in over 600 ms. Rings start rotating.    |
| Idle                              | Only outer ring (R3) rotates. R1 + R2 are still.       |
| Cursor within 80 px of a node     | Node scales to 1.6×. Label tooltip fades in (200 ms).  |
| Click a node                      | Ring rotates to align node at 0° (top). 600 ms ease-out. Route changes after animation. |
| Scroll 0 → 400 px                 | Diagram opacity 1 → 0.35. Y-translate 0 → -12 %.       |
| Scroll > 400 px                   | All rotation paused. Stage muted.                      |
| `prefers-reduced-motion: reduce`  | No rotation ever. Nodes fade in only.                  |

## Implementation notes

- The diagram is **faux-3D** (CSS transforms + animations). Do not ship Three.js for v1.
  Real 3D is a v2 upgrade reserved for the project deep-dive pages.
- Each ring is an absolutely-positioned `<div>` with `border-radius: 50%`, a
  dashed border, and a `@keyframes spin` animation. Nodes are children
  positioned on the ring edge — they inherit the rotation for free.
- The center disc must paint before the rings. Server-render the SVG so it
  shows before JS loads.
- `pointer-events: none` on rings; `pointer-events: auto` on the nodes only.
- Pre-tab focus order: copy block first, then nodes. Diagram is `aria-hidden`
  unless the user is keyboard-navigating, in which case nodes get
  `tabindex="0"` and an aria-label like "Work — orbit node".

## SEO

```html
<title>Saidev Lakkakula — Software Engineer</title>
<meta name="description" content="Saidev Lakkakula builds software that has to keep its promises. Distributed systems, observability, and the occasional train log.">
```

Open-graph image: render the orbital diagram + name + role onto a 1200 × 630 PNG
at build time. Static, no JS. See `08-stack-constraints.md` for tooling.
