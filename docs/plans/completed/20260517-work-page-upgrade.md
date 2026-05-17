# Work Page Upgrade — Option B: Spec Compliance + Impact Callouts

## Overview

Upgrade `/work` from a flat list of RailRows to a polished, spec-complete timeline page. The current page is missing several components called out in the design spec and has generic copy that doesn't show outcomes.

**Problem it solves:** The page looks like a template — identical rows, no animation, no live status, no impact. Hiring engineers should see track record at a glance.

**Key benefits:**
- Scroll-driven orange dot adds kinetic depth without violating P5 (user-driven motion only)
- LivePill signals current engagement immediately
- Callout blocks break visual monotony and surface concrete outcomes
- Tighter copy respects the spec's "one sentence per role" rule

**Integrates with:** existing `RailRow`, `Chip`, `Button` primitives; design tokens in `globals.css`; spec in `spec/05-sections.md §B` and `spec/07-components.md`

---

## Context (from discovery)

- **Files involved:** `app/work/page.tsx`, `components/primitives/RailRow.tsx`, `components/primitives/Chip.tsx`
- **Related patterns:** CSS custom properties for all styling (no Tailwind arbitrary values), `"use client"` only at component boundaries, inline styles following existing pattern
- **Dependencies:** No new npm packages. Plain `window.scrollY` + `requestAnimationFrame`. `IntersectionObserver` for ScrollDot.
- **Spec references:** `spec/05-sections.md §B` (rail layout + scroll dot), `spec/07-components.md` (LivePill, Callout, RailRow), `spec/06-motion.md` (transform+opacity only, RAF throttle)

---

## Development Approach

- **Testing approach:** Regular (visual UI — no unit test framework configured; manual browser verification)
- Complete each task fully before moving to the next
- No new npm packages
- Transform + opacity only for animations (never width/height/top/left)
- `"use client"` only on components that need scroll/hover interaction
- Mark placeholder copy with `// TODO: replace with real content` comments

---

## Progress Tracking

- mark completed items with `[x]` immediately when done
- add newly discovered tasks with ➕ prefix
- document issues/blockers with ⚠️ prefix

---

## Solution Overview

Five new/modified artifacts, wired together in order:

1. `LivePill` — orange "● ON-AIR" pill component
2. `WorkCallout` — bracket-style callout with orange label, quote, attribution
3. `RailRow` — extended with `isLive?: boolean` prop
4. `ScrollDot` — client component, RAF-throttled scroll listener, position:fixed orange dot
5. `app/work/page.tsx` — rewired: tighter copy, callouts between section headers and first rows, corner FIG label, ScrollDot wired in

**Design decision:** ScrollDot tracks `.rail-row` elements via `getBoundingClientRect`. It is hidden under `prefers-reduced-motion`. The dot is `position: fixed` aligned to the left page margin, not inside the rail grid, so it doesn't affect layout.

**Design decision:** WorkCallout sits in the body column of the rail (right side), right-aligned (`margin-left: auto`), max-width 340px. It appears once per section, between the section header rule and the first RailRow. This creates one visual break per section without disrupting the rail rhythm.

---

## Technical Details

### LivePill
```
padding: 3px 8px
background: var(--orange)
color: #F1E9D6  (always paper, regardless of mood)
font-family: var(--font-mono)
font-size: 10.5px (--fs-mono-label)
letter-spacing: 0.1em
text-transform: uppercase
border-radius: var(--radius-1)  /* 2px */
```

### WorkCallout
```
Side borders: left + right, 0.5px solid var(--ink)
Corner ticks: 6px height at each corner (::before/::after or inline SVG ticks)
Label: orange mono 10.5px
Quote: 18px sans, 1.3 leading, max 34ch
Attribution: mono 10.5px ink-2
Max-width: 340px
```

### ScrollDot
```
position: fixed
width: 8px, height: 8px, border-radius: 50%
background: var(--orange)
left: calc(var(--margin-desk) - 20px)  /* sits in left margin gutter */
transition: top 80ms linear
z-index: var(--z-sticky)
Hidden: @media (prefers-reduced-motion: reduce)
```

Tracks which `.rail-row` is nearest viewport center. Updates `top` via `style.top` (transform would work too but top is fine for a single point moving slowly with scroll).

### RailRow extension
```tsx
isLive?: boolean  // renders <LivePill /> inline next to year value
```

---

## What Goes Where

**Implementation Steps** — code changes in this repo  
**Post-Completion** — manual verification steps

---

## Implementation Steps

### Task 1: Create LivePill component

**Files:**
- Create: `components/primitives/LivePill.tsx`

- [ ] Create `components/primitives/LivePill.tsx` as a pure server component (no interactivity needed)
- [ ] Style per spec: orange bg, paper text, mono 10.5px, 2px radius, uppercase
- [ ] Export default `LivePill`

---

### Task 2: Create WorkCallout component

**Files:**
- Create: `components/primitives/WorkCallout.tsx`

- [ ] Create `components/primitives/WorkCallout.tsx` with props `label: string`, `quote: string`, `attribution: string`
- [ ] Implement bracket-style side borders (left + right hairline, 0.5px solid ink)
- [ ] Implement corner ticks (6px height ticks at four corners using inline border segments)
- [ ] Label: orange mono 10.5px
- [ ] Quote: 18px sans, 1.3 leading, max-width capped at 34ch
- [ ] Attribution: mono 10.5px ink-2
- [ ] Outer wrapper: max-width 340px, `margin-left: auto` (floats right in body column)
- [ ] Padding: var(--space-4) var(--space-5)

---

### Task 3: Extend RailRow with isLive prop

**Files:**
- Modify: `components/primitives/RailRow.tsx`

- [ ] Add `isLive?: boolean` to `RailRowProps` interface
- [ ] Import `LivePill` from `./LivePill`
- [ ] In the year column, render `<LivePill />` below the year text when `isLive` is true
- [ ] Verify layout: LivePill stacks below year in the 120px column without overflow

---

### Task 4: Create ScrollDot client component

**Files:**
- Create: `components/layout/ScrollDot.tsx`

- [ ] `"use client"` directive at top
- [ ] `useEffect` with one `scroll` listener on `window`, RAF-throttled (single `rAF` ref, cancel previous)
- [ ] Query all elements with `data-rail-row` attribute (add this attribute to RailRow in Task 3)
- [ ] On each scroll tick: find which `data-rail-row` element is nearest viewport vertical center via `getBoundingClientRect`
- [ ] Update dot `top` position to match that element's top (via `ref.current.style.top`)
- [ ] Dot: `position: fixed`, 8px circle, orange, left margin gutter
- [ ] Hide dot entirely when `window.matchMedia('(prefers-reduced-motion: reduce)').matches`
- [ ] Cleanup: `removeEventListener` on unmount
- [ ] Note: update `RailRow.tsx` (Task 3) to add `data-rail-row` attribute to root div

---

### Task 5: Upgrade app/work/page.tsx

**Files:**
- Modify: `app/work/page.tsx`

- [ ] Import `WorkCallout`, `ScrollDot`
- [ ] Add `<ScrollDot />` at top of returned JSX (renders the fixed dot)
- [ ] Rewrite all role summaries — one declarative sentence each (mark `// TODO: replace` for user to swap real outcomes)
- [ ] Rewrite all project summaries — one declarative sentence each (mark `// TODO: replace`)
- [ ] Add `isLive` prop to the current role RailRow (`year: "2023 →"`)
- [ ] Add `WorkCallout` between EMPLOYMENT section header rule and first RailRow
  - label: `"FIG. 03 · EMPLOYMENT"`
  - quote: placeholder outcome stat (TODO)
  - attribution: `"ACCENTURE SONG · 2023–PRESENT"`
- [ ] Add `WorkCallout` between PROJECTS section header rule and first project RailRow
  - label: `"FIG. 04 · PROJECTS"`
  - quote: placeholder outcome stat (TODO)
  - attribution: `"SELECTED WORK · 2023–2024"`
- [ ] Add corner FIG label top-right: `"FIG. 03 · TIMELINE / TRACK RECORD / 2026"` in position:absolute mono orange-muted style (matching hero corner label pattern)
- [ ] Wrap page root in `position: relative` to anchor corner label

---

### Task 6: Visual verification

- [ ] Run `npm run dev`, open `/work` in browser
- [ ] Verify scroll dot appears in left gutter and tracks rows on scroll
- [ ] Verify LivePill renders correctly on current role row
- [ ] Verify WorkCallout bracket styling (side borders, corner ticks) in both daylight and midnight moods
- [ ] Verify FIG corner label position (top-right, doesn't overlap nav)
- [ ] Enable macOS "Reduce Motion" in Accessibility settings → verify scroll dot disappears, no other animations break
- [ ] Verify mobile layout (≤639px) — scroll dot should hide or not overlap content
- [ ] Run `npm run build` — verify no TypeScript errors

---

### Task 7: [Final] Tidy and move plan

- [ ] Remove any `console.log` debug statements
- [ ] Ensure all `// TODO: replace` comments are in place for user to fill real copy
- [ ] Move this plan to `docs/plans/completed/20260517-work-page-upgrade.md`

---

## Post-Completion

**Manual content pass:**
- User to provide real one-sentence summaries for each role and project
- User to provide real outcome stat for each WorkCallout quote (e.g., "RAG pipeline cut doc turnaround from 3 days to 4 hours")
- Replace all `// TODO` placeholders once content is ready

**Responsive check:**
- Test on real mobile device (not just devtools) — scroll dot left-gutter alignment
- Verify `--margin-desk` vs `--margin-mob` switch at 639px breakpoint

**Mood check:**
- Toggle `data-mood="midnight"` manually and verify WorkCallout bracket colors, LivePill, and dot all read correctly
