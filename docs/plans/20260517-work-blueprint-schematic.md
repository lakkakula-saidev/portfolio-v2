# Work Page — Blueprint Schematic Redesign

## Overview

Replace the current split-panel Mission Control layout with a full-width Blueprint Schematic design. The page looks and feels like an engineering technical drawing — PCB-style component blocks, ghost year scaffolding, dashed leader-line callouts, and registration marks at page corners.

**Problem solved:** The 45/55 split with floating 3D cards has two panels competing for attention with no dominant hierarchy. Nothing is obviously the most important thing (P2 violation). The new design uses typography and CSS geometry as the visual trick — no Three.js needed.

**The one awe-striking moment:** hover a component block → a dashed leader line grows from the right edge into the margin, revealing a schematic annotation panel with the role's full stack and stats. Like clicking a chip on a circuit board and seeing its spec sheet.

---

## Context (from discovery)

- **Replace:** `components/work/WorkScene.tsx`, `WorkCanvas.tsx`, `WorkPageClient.tsx`
- **Keep:** `lib/work-nodes.ts` (remove 3D fields), `components/primitives/LivePill.tsx`, `Chip.tsx`
- **Create:** `SchematicBlock.tsx`, `LeaderCallout.tsx`, `DotGrid.tsx`, `RegistrationMark.tsx`
- **Modify:** `app/work/page.tsx`, `lib/work-nodes.ts`
- **Pattern:** inline styles + CSS custom properties (no Tailwind arbitrary values). `"use client"` only at hover-interactive boundaries.

---

## Development Approach

- **Testing:** Regular — visual UI, no unit test framework. Verification is `npm run build` + browser.
- Complete each task before moving to next
- No new npm packages
- All transitions use `transform`/`opacity` or CSS `width` — never layout properties
- Reduced-motion: transitions disabled, callout appears instantly

---

## Progress Tracking

- Mark completed items with `[x]` immediately
- Add newly discovered tasks with ➕
- Document blockers with ⚠️

---

## Solution Overview

**Six artifacts in dependency order:**

1. `lib/work-nodes.ts` — strip 3D fields (`position`, `color`), add `figLabel` + `domain` + `yearRange` for callout panel
2. `DotGrid` — pure CSS radial-gradient dot grid, server component
3. `RegistrationMark` — inline SVG crosshair+circle, server component
4. `LeaderCallout` — dashed line + annotation panel, client (CSS width animation)
5. `SchematicBlock` — full role component block with hover state + `LeaderCallout`, client
6. `app/work/page.tsx` — rewired: dot grid, registration marks, ghost years, SchematicBlocks stacked

**Key design decisions:**

- The callout `LeaderCallout` is rendered as a sibling to the block (not inside it), positioned absolutely relative to the page layout wrapper. This lets the line grow into the right margin without overflow clipping.
- Only ONE callout visible: the page wrapper tracks `activeId` in state; all blocks share one `LeaderCallout` instance that repositions to the active block.
- Ghost years are `position: absolute` behind each block via a `position: relative` wrapper per role section.
- Registration marks are `position: fixed` at viewport corners — they survive scroll.

---

## Technical Details

### WorkNode interface (updated)

```ts
interface WorkNode {
  id: string;
  type: "role" | "project";
  year: string;
  title: string;
  company?: string;
  summary: string;
  stack: string[];
  href?: string;
  isLive?: boolean;
  roleId?: string;
  // New fields for callout panel:
  figLabel: string;      // e.g. "FIG.03-A"
  domain: string;        // e.g. "AI & CLOUD"
  yearRange: string;     // e.g. "2023–PRESENT"
}
```

### DotGrid

```css
background-image: radial-gradient(circle, color-mix(in oklab, var(--ink) 35%, transparent) 1px, transparent 1px);
background-size: 24px 24px;
position: fixed; inset: 0; pointer-events: none; z-index: 0; opacity: 0.6;
```

### Component block border

```css
/* Resting */
border: 1.5px solid color-mix(in oklab, var(--ink) 40%, transparent);

/* Hover */
border: 1.5px solid var(--ink);
transition: border-color 200ms var(--ease-out);
```

### Label tab (cuts through border)

```
position: absolute; top: -1px; left: var(--space-4);
padding: 0 var(--space-2);
background: var(--paper);          /* cuts through border visually */
color: var(--orange);
font-family: var(--font-mono);
font-size: var(--fs-mono-label);
letter-spacing: var(--tracking-wider);
text-transform: uppercase;
transform: translateY(-50%);
```

### Leader line animation

```css
.leader-line {
  width: 0;
  height: 0;
  border-top: 0.5px dashed var(--ink-2);
  transition: width 220ms var(--ease-out);
}
.leader-line.active { width: 60px; }

/* Tip dot */
.leader-tip {
  width: 6px; height: 6px;
  border-radius: 50%;
  background: var(--orange);
  opacity: 0;
  transition: opacity 80ms 160ms var(--ease-out); /* delay = after line draws */
}
.leader-line.active + .leader-tip { opacity: 1; }
```

### Callout annotation panel

```css
opacity: 0;
transition: opacity 120ms 200ms var(--ease-out); /* delay = after tip appears */
```

When `activeId` changes: outgoing fades (100ms, no delay), incoming draws after 120ms gap.

### Ghost year

```
font-size: var(--fs-display-1);  /* 84px */
font-weight: 300;
opacity: 0.08;
color: var(--ink);
position: absolute; top: 0; left: 0;
z-index: 0;
pointer-events: none;
user-select: none;
line-height: 1;
```

### RegistrationMark SVG

```svg
<!-- 18×18 viewBox -->
<circle cx="9" cy="9" r="8" stroke="currentColor" stroke-width="0.5" fill="none"/>
<circle cx="9" cy="9" r="2" fill="#C8551B"/>
<line x1="9" y1="0" x2="9" y2="18" stroke="currentColor" stroke-width="0.5"/>
<line x1="0" y1="9" x2="18" y2="9" stroke="currentColor" stroke-width="0.5"/>
```

Position: fixed at each corner, `color: color-mix(in oklab, var(--ink) 30%, transparent)`, hidden on mobile.

---

## Implementation Steps

### Task 1: Update WorkNode data — strip 3D fields, add callout fields

**Files:**
- Modify: `lib/work-nodes.ts`

- [ ] Remove `position: [number, number, number]` field from `WorkNode` interface
- [ ] Remove `color: string` field from `WorkNode` interface
- [ ] Add `figLabel: string` field (e.g. `"FIG.03-A"`)
- [ ] Add `domain: string` field (e.g. `"AI & CLOUD"`)
- [ ] Add `yearRange: string` field (e.g. `"2023–PRESENT"`)
- [ ] Remove the `const C = {...}` domain color map (no longer needed)
- [ ] Update all 8 `WORK_NODES` entries: remove `position`/`color`, add `figLabel`/`domain`/`yearRange`
- [ ] Run `npx tsc --noEmit` — zero errors before Task 2

---

### Task 2: DotGrid and RegistrationMark (static components)

**Files:**
- Create: `components/work/DotGrid.tsx`
- Create: `components/work/RegistrationMark.tsx`

- [ ] Create `DotGrid.tsx` as server component: `position: fixed`, `inset: 0`, `pointer-events: none`, `z-index: 0`, radial-gradient dot pattern at 24px intervals, opacity 0.6 on the gradient mix (so overall it's subtle)
- [ ] Create `RegistrationMark.tsx` as server component accepting `corner: "tl" | "tr" | "bl" | "br"` prop
- [ ] Implement inline SVG: 18×18 circle with crosshair, filled orange center dot
- [ ] Position each mark via `position: fixed` with corner offsets (16px inset)
- [ ] Color: `color-mix(in oklab, var(--ink) 30%, transparent)` — present but not loud
- [ ] Add `@media (max-width: 639px) { display: none }` to hide on mobile
- [ ] Run `npx tsc --noEmit` — zero errors before Task 3

---

### Task 3: LeaderCallout component

**Files:**
- Create: `components/work/LeaderCallout.tsx`

- [ ] `"use client"` directive
- [ ] Accept props: `active: boolean`, `figLabel: string`, `stack: string[]`, `domain: string`, `yearRange: string`, `projectCount: number`
- [ ] Render a flex row: `[leader line] [tip dot] [annotation panel]`
- [ ] Leader line: `border-top: 0.5px dashed var(--ink-2)`, `width` animates 0→60px on `active` (220ms ease-out). Use CSS class toggle, not inline style, so the transition fires correctly.
- [ ] Tip dot: 6px orange circle, `opacity` animates 0→1 with 160ms delay after `active`
- [ ] Annotation panel: `opacity` 0→1 with 200ms delay
  - `figLabel` in orange mono 10.5px
  - `0.5px solid var(--ink-2)` hairline rule
  - Stack: map to `<Chip label={s} />` for each stack item, wrapping flex
  - `domain` + `projectCount + " PROJECTS"` + `yearRange` in mono ink-2 10.5px
- [ ] Reduced-motion: when `prefers-reduced-motion: reduce`, skip width/opacity transitions — use `animation: none` via CSS class
- [ ] Run `npx tsc --noEmit` — zero errors before Task 4

---

### Task 4: SchematicBlock component

**Files:**
- Create: `components/work/SchematicBlock.tsx`

- [ ] `"use client"` directive
- [ ] Accept props: `node: WorkNode` (role only), `projects: WorkNode[]`, `index: number`, `activeId: string | null`, `onActivate: (id: string | null) => void`
- [ ] Implement hover state: `onMouseEnter` → `onActivate(node.id)`, `onMouseLeave` → `onActivate(null)`
- [ ] Render the component block container: `position: relative`, border transitions, padding `var(--space-6)`
- [ ] Render label tab: `position: absolute`, `top: -1px`, `left: var(--space-4)`, `transform: translateY(-50%)`, `background: var(--paper)`, orange mono text `U{index+1} · {company}`
- [ ] Role header row: title at `--fs-h2` + year/LivePill right-aligned (flex space-between)
- [ ] Summary paragraph: `--fs-body`, ink-2
- [ ] Dashed divider: `border-top: 0.5px dashed color-mix(in oklab, var(--ink) 35%, transparent)`
- [ ] Project tree: map `projects` to rows with `├─`/`└─` mono prefix, `--fs-h3` title, year right-aligned, `<a>` with orange underline transition when `href` exists
- [ ] `<LeaderCallout>` rendered as sibling after the block, `active={activeId === node.id}`, passing node's `figLabel`/`domain`/`yearRange` + projects stack + `projects.length`
- [ ] Run `npx tsc --noEmit` — zero errors before Task 5

---

### Task 5: Rewire app/work/page.tsx

**Files:**
- Modify: `app/work/page.tsx`
- Create: `components/work/WorkSchematic.tsx` (thin client wrapper for `activeId` state)

- [ ] Create `components/work/WorkSchematic.tsx` as `"use client"`: holds `useState<string | null>(null)` for `activeId`, maps `WORK_NODES` roles → `SchematicBlock` instances
- [ ] Each role section in `WorkSchematic`: a `position: relative` wrapper containing the ghost year `<div>` (absolute, behind) and the `<SchematicBlock>`
- [ ] Ghost year: `--fs-display-1` (84px), weight 300, opacity 0.08, `position: absolute`, `top: 0`, `left: -8px`, `z-index: 0`, `pointer-events: none`
- [ ] Rewrite `app/work/page.tsx` (server component, keeps `export const metadata`):
  - Add `<DotGrid />` as first child (fixed background)
  - Add all four `<RegistrationMark corner="tl/tr/bl/br" />` instances
  - Keep page header (TRACK RECORD / Work h1) and corner FIG label
  - Replace `<WorkPageClient />` with `<WorkSchematic />`
  - Set page wrapper to `position: relative`, `z-index: 1` so content sits above dot grid
- [ ] Run `npm run build` — zero errors before Task 6

---

### Task 6: Delete old work components

**Files:**
- Delete: `components/work/WorkScene.tsx`
- Delete: `components/work/WorkCanvas.tsx`
- Delete: `components/work/WorkPageClient.tsx`
- Delete: `components/work/WorkRail.tsx`

- [ ] Delete `components/work/WorkScene.tsx`
- [ ] Delete `components/work/WorkCanvas.tsx`
- [ ] Delete `components/work/WorkPageClient.tsx`
- [ ] Delete `components/work/WorkRail.tsx`
- [ ] Run `npm run build` — confirm no dangling imports, zero errors

---

### Task 7: Visual polish and mobile verification

**Files:**
- Modify: `components/work/SchematicBlock.tsx`
- Modify: `components/work/WorkSchematic.tsx`

- [ ] Add `@media (max-width: 639px)` rules to `SchematicBlock`: hide leader callout, render stack chips always-visible inside block (below summary, before dashed rule)
- [ ] Verify ghost year wrapper doesn't cause layout overflow on narrow viewports — clamp or hide if needed
- [ ] Verify `<LeaderCallout>` sits outside the block's overflow context (no `overflow: hidden` on parent)
- [ ] Confirm only one callout visible at a time: test by rapidly moving mouse between blocks in browser
- [ ] Run `npm run build` — clean

---

### Task 8: [Final] Cleanup and move plan

- [ ] Confirm no `console.log` in work components
- [ ] Confirm all `// TODO: replace` markers still present in `lib/work-nodes.ts` for real copy
- [ ] Move plan: `mv docs/plans/20260517-work-blueprint-schematic.md docs/plans/completed/`

---

## Post-Completion

**Content pass (user):**
- Replace all `// TODO` summary placeholders in `lib/work-nodes.ts`
- Verify `figLabel`, `domain`, `yearRange` values feel right in the annotation panel

**Browser verification:**
- Desktop: hover each block → leader line grows, annotation appears, one at a time
- Rapid hover: no ghost callouts left on screen
- Mobile Safari: no leader line, chips visible inside block, no overflow
- Reduced-motion: callout appears instantly (no width animation), still functional
- Both moods: daylight + midnight — dot grid, borders, ghost years all readable
