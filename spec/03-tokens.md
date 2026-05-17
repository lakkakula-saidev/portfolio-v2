# 03 · Design Tokens

Single source of truth. Paired files are emitted alongside this doc:

- `tokens.json` — for tooling, Style Dictionary, Tailwind config.
- `tokens.css` — drop-in CSS custom properties for the daylight mood, with `[data-mood="…"]` overrides.

Use the tokens. Do not hard-code hex codes, font sizes, or px values.

---

## Color

### Daylight (default)

| Token           | Hex       | Role                                       |
| --------------- | --------- | ------------------------------------------ |
| `paper`         | `#F1E9D6` | Page background                            |
| `paper-2`       | `#EADFC4` | Card / inset surfaces                      |
| `ink`           | `#1B1814` | Body text, rules, default fill             |
| `ink-2`         | `#3A332A` | Secondary text, captions                   |
| `orange`        | `#C8551B` | **Primary accent.** ≤ 5 % of viewport.     |
| `orange-2`      | `#E27B3A` | Hover / glow state of orange               |
| `amber`         | `#D89A2E` | **Data visualization only.** Never UI.     |

### Midnight (alternate)

| Token     | Hex       |
| --------- | --------- |
| `paper`   | `#16181C` |
| `paper-2` | `#1E2127` |
| `ink`     | `#F1E9D6` |
| `ink-2`   | `#C9C0AC` |
| `orange`  | `#C8551B` *(unchanged)* |

### Blueprint (project deep-dive pages only)

| Token     | Hex       |
| --------- | --------- |
| `paper`   | `#0F2540` |
| `paper-2` | `#143258` |
| `ink`     | `#E8F0FF` |
| `ink-2`   | `#B8C8E8` |
| `orange`  | `#FFB45A` *(amber shift)* |
| `amber`   | `#FFE08A` |

### Color rules

1. **Orange covers ≤ 5 % of any viewport.** If it's everywhere, it's nowhere.
2. **Never tint ink toward orange.** Body text is ink-on-paper, period.
3. **Amber is data-viz only.** Charts, graphs, sparklines. Never UI.
4. **No gradients on text.** Ever. Solid color, always.
5. **No more than two non-neutral hues on a page** at any time. Orange + amber is the cap.

---

## Typography

### Families

- **Display + body:** Helvetica Neue (system stack). Fallback: `Helvetica, Arial, sans-serif`.
- **Technical:** [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono) (variable, weights 300–600).

Two families only. No third font ever ships.

### Scale

| Token         | Family    | Size  | Leading | Tracking | Weight | Use                              |
| ------------- | --------- | ----- | ------- | -------- | ------ | -------------------------------- |
| `display-1`   | sans      | 84 px | 0.92    | -3.5 %   | 500    | Cover / index hero only          |
| `h1`          | sans      | 64 px | 0.92    | -3.5 %   | 500    | Page title                       |
| `h2`          | sans      | 42 px | 1.02    | -2.5 %   | 500    | Section title                    |
| `h3`          | sans      | 22 px | 1.15    | -0.5 %   | 500    | Sub-section, project title       |
| `lede`        | sans      | 21 px | 1.4     | 0        | 400    | Intro paragraph, max 55 ch       |
| `body`        | sans      | 15 px | 1.5     | 0        | 400    | Default body                     |
| `small`       | sans      | 12.5 px | 1.5   | 0        | 400    | Captions, supporting text        |
| `mono-label`  | mono      | 10.5 px | 1.3   | +14 %    | 500    | UPPERCASE labels, registry marks |
| `mono-cap`    | mono      | 12 px | 1.5     | +5 %     | 400    | Mono captions, code              |

### Type rules

- Body never below **15 px**. Mobile included.
- Mono labels are always UPPERCASE. Never use mono in body copy.
- `text-wrap: balance` on h1/h2, `text-wrap: pretty` on body.
- Max line length: **62 ch** for body, **55 ch** for lede.
- Default `line-height` is 1.5 unless overridden in scale.

---

## Spacing

8-pt rhythm. Use these values; do not invent new ones.

```
4   8   12   16   24   40   64   96   128   160
```

| Token        | Px    | Common use                          |
| ------------ | ----- | ----------------------------------- |
| `space-1`    | 4     | Icon-to-text                        |
| `space-2`    | 8     | Inline gap                          |
| `space-3`    | 12    | Form padding                        |
| `space-4`    | 16    | Grid gutter, card padding           |
| `space-5`    | 24    | Section padding inside a card       |
| `space-6`    | 40    | Between paragraphs                  |
| `space-7`    | 64    | Between content blocks              |
| `space-8`    | 96    | Section vertical rhythm             |
| `space-9`    | 128   | Hero top/bottom on desktop          |
| `space-10`   | 160   | Page header offset (rarely)         |

### Page margins (side padding)

- Desktop ≥ 1024 px: **40 px**
- Tablet 640–1024 px: **28 px**
- Mobile < 640 px: **20 px**
- Max content width: **1200 px**

---

## Grid

- **12 columns** on desktop, **6 columns** on tablet, **2 columns** on mobile.
- Gutter: **16 px** on all breakpoints.
- Span tokens: `span-3`, `span-4`, `span-5`, `span-6`, `span-7`, `span-8`, `span-9`, `span-12`.

---

## Border radius

| Token        | Value | Use                                       |
| ------------ | ----- | ----------------------------------------- |
| `radius-0`   | 0     | Default. Most things.                     |
| `radius-1`   | 2 px  | Buttons, inputs                           |
| `radius-2`   | 999 px| Chips, the live pill                      |

There is no `radius-md`, `radius-lg`, etc. Three radii total.

---

## Borders / rules

- **Hairline:** `0.5 px solid var(--ink)`. Default rule everywhere.
- **Heavy:** `1.5 px solid var(--ink)`. Section dividers.
- **Dashed:** `0.5 px dashed color-mix(in oklab, var(--ink) 55 %, transparent)`. Wireframe + technical accents only.

---

## Shadow

There is no shadow scale. Shadows exist for one thing: the orange glow on the
hero center disc.

```css
box-shadow:
  0 0 0 1px color-mix(in oklab, var(--ink) 35%, transparent),
  0 0 60px color-mix(in oklab, var(--orange) 50%, transparent);
```

If you find yourself reaching for a shadow elsewhere, use a 0.5 px rule instead.

---

## Z-index

```
0    page content
10   sticky doc-bar / nav
20   page-level overlays (rare)
50   tweaks / modals
100  registration marks (decoration above all)
```

Skip values are intentional. Don't fill them in.
