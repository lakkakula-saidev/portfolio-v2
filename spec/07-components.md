# 07 · Components

A small kit. Mono labels, sharp corners, one accent. Don't add to this list
without a reason.

---

## Button

Three variants. 2 px radius. Mono caps.

### Default — `<Button>`

```
┌─────────────────────────┐
│ VIEW WORK →             │  ← paper text on ink fill
└─────────────────────────┘
```

```css
display: inline-flex;
align-items: center;
gap: 8px;
padding: 9px 14px;
border-radius: var(--radius-1);   /* 2px */
background: var(--ink);
color: var(--paper);
font-family: var(--font-mono);
font-size: 11px;
letter-spacing: 0.12em;
text-transform: uppercase;
```

### Orange — `<Button variant="orange">`

Same as default, but `background: var(--orange); color: #F1E9D6;` regardless of
mood. Used for primary CTAs that need to scream — sparingly.

### Ghost — `<Button variant="ghost">`

```
┌─────────────────────────┐
│ READ WRITING            │  ← ink text on transparent bg with hairline border
└─────────────────────────┘
```

`background: transparent; color: var(--ink); border: 0.5px solid var(--ink);`

### Notes

- Use the right-pointing arrow `→` when the destination is external or a major
  navigation event. Omit it for inline / secondary actions.
- Hover state: 200 ms ease-out lift (translateY -1px). No color change.
- Focus state: 2 px solid orange outline, 2 px offset.
- No disabled state needed on this site — there are no forms.

---

## Chip — `<Chip>`

```
┌── ● Go ─────┐
└─────────────┘
```

```css
display: inline-flex;
align-items: center;
gap: 6px;
padding: 4px 9px;
border-radius: var(--radius-2);   /* 999px */
border: 0.5px solid color-mix(in oklab, var(--ink) 50%, transparent);
background: color-mix(in oklab, var(--paper-2) 70%, transparent);
color: var(--ink);
font-family: var(--font-mono);
font-size: 10.5px;
letter-spacing: 0.05em;
```

The dot is `width: 6px; height: 6px; border-radius: 50%; background: var(--orange);`.

**Rules**

- Used on `/stack` and project cards. Not for navigation.
- No icons in chips. The dot is the only decoration.
- Never use chips for filtering. There's nothing to filter.

---

## Live pill — `<LivePill>`

```
┌── ● ON-AIR ──┐
└──────────────┘
```

```css
padding: 3px 8px;
border-radius: var(--radius-1);
background: var(--orange);
color: var(--paper);
font-family: var(--font-mono);
font-size: 10.5px;
letter-spacing: 0.1em;
text-transform: uppercase;
```

Used for "currently shipping" markers on `/work` and the live commit SHA in the
footer (without the orange fill — see footer spec).

---

## Rail row — `<RailRow>`

The repeating row used on `/work`, `/notes`, and inside `/work/[slug]` history
sections. Two columns: year + body.

```jsx
<div className="rail">
  <div className="yr">2025 · 11</div>
  <div className="body">
    <div className="title">A scheduler that doesn't lie about wall-clock time</div>
    <div className="summary">Built a hybrid logical clock layer over the jobs runtime.</div>
    <div className="meta">GO · POSTGRES · CLOCK · 2025</div>
  </div>
</div>
```

```css
.rail {
  display: grid;
  grid-template-columns: 120px 1fr;
  gap: var(--space-5);
  padding: var(--space-3) 0;
  border-top: 0.5px solid color-mix(in oklab, var(--ink) 30%, transparent);
}
.rail:last-child { border-bottom: 0.5px solid …; }
.rail .yr      { font-family: var(--font-mono); font-size: 12px; color: var(--ink-2); }
.rail .title   { font-size: 18px; font-weight: 500; }
.rail .summary { font-size: var(--fs-small); color: var(--ink-2); }
.rail .meta    { font-family: var(--font-mono); font-size: 10.5px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--ink-2); margin-top: 4px; }
```

---

## Callout — `<Callout label="FIG. 12 · QUOTE">`

A bracket-style callout for quotes, important asides, and pull-quotes.

```
┌─────────────────────────────────────────┐
│ FIG. 12 · QUOTE                         │
│                                         │
│ "The best graphs are the ones you'd     │
│  still trust at 3 a.m. on a Sunday."    │
│                                         │
│ — FROM 'THE BORING PARTS OF OBSERVABILITY'
└─────────────────────────────────────────┘
```

- Side borders only (left + right, 0.5 px ink). Top and bottom are six-pixel
  brackets (small ticks at the corners).
- Label in orange mono 10.5 px.
- Quote in 20 px sans, 1.3 leading, max 34 ch.
- Attribution in mono 10.5 px ink-2.

---

## Mission card (`/about`)

A six-row vertical list of label / value pairs.

```
NOW · {company}
BEFORE · {prev}
STACK · Go · Rust · TypeScript
BASED · {city}
WRITING · /notes
CONTACT · {email}
```

Each row is a hairline-bottom-bordered flex row. Label is mono UPPERCASE
10.5 px ink-2, value is sans 15 px ink.

---

## Page header (sticky `doc-bar`)

```
┌─────────────────────────────────────────────────────────────┐
│ ● S · LAKKAKULA · 2026          WORK STACK NOTES FIELD CONTACT │
└─────────────────────────────────────────────────────────────┘
```

- Fixed top, full width.
- Backdrop-filter: blur(8px) saturate(140%).
- Border-bottom: hairline.
- 10 px vertical padding, side padding matches page margins.
- Live dot pulses every 2 s — `@keyframes blink` 0–55 % opacity 1, 60–100 %
  opacity 0.25. Disabled under reduced-motion.

---

## Schematic primitives (SVG)

Reused inline SVGs. Keep them as React components, not separate files.

### `<RegistrationMark/>`

18 × 18 px circle with crosshair through it. Filled center dot in orange.
Placed at all four corners of the body, position-fixed.

### `<DimensionRule width="240" />`

A horizontal `|———— 240 PX ————|` ruler used between paired wireframes and on
the hero stage. Hairline strokes, mono label centered above.

### `<Callout pointTo="…" />`

A small filled circle with a dashed leader-line extending up-right to a mono
label. Used on the hero anatomy diagram.

---

## Radial nav (reduced-motion fallback)

When `prefers-reduced-motion: reduce`, the orbital diagram is replaced with a
5-button cluster:

```
        WORK
   STACK    NOTES
        ABOUT
       CONTACT
```

- Buttons are 56 × 56 px circles, hairline border, paper bg.
- Active route is filled orange.
- No animation on entry.
