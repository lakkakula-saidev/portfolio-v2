# Work Page Polish — Stars Background + Achievements Callout + Layout Fix

## Overview

Three targeted improvements to the Blueprint Schematic work page:

1. **Layout fix** — eliminate horizontal scrollbar caused by `LeaderCallout` escaping its container via `transform: translate(100%)`. Restructure `WorkSchematic` as a proper two-column CSS grid so the callout has a real layout column.
2. **Star background** — replace the static CSS dot grid with a 2D canvas twinkling star field that matches the hero's `#E8F0FF` star palette. The work page should feel like it exists in the same space as the hero.
3. **Achievements in callout** — replace stack chips with 2–3 declarative achievement bullets. "→ Built RAG pipeline cutting doc time from 3 days to 4 hrs" is more compelling than "● Python ● LangChain".

**Mobile-first:** every change degrades cleanly on ≤639px. Callout hides on mobile; achievements appear inline inside the block.

---

## Context (from discovery)

- **Layout bug files:** `components/work/WorkSchematic.tsx` (padding-right hack), `components/work/LeaderCallout.tsx` (position:absolute escape), `components/work/SchematicBlock.tsx` (renders callout inside block)
- **Background files:** `components/work/DotGrid.tsx` (to be replaced), `app/work/page.tsx` (imports DotGrid)
- **Data file:** `lib/work-nodes.ts` — add `achievements: string[]` to interface + all 8 nodes
- **Pattern:** inline styles + CSS custom properties, `"use client"` only at interactive boundaries, no new npm packages
- **Hero reference:** `components/Hero/NeuralOrbit.tsx` — seeded pseudo-random, `#E8F0FF` star color, three-tier star system

---

## Development Approach

- **Testing:** Regular — visual UI, `npm run build` + browser verification
- No new npm packages
- Mobile breakpoint: ≤639px
- Reduced-motion: star twinkle stops, everything else functional
- Complete each task before moving to next

---

## Progress Tracking

- Mark completed items with `[x]` immediately
- Add newly discovered tasks with ➕
- Document blockers with ⚠️

---

## Solution Overview

**Layout fix:** `WorkSchematic` becomes a two-column CSS grid (`1fr 260px`). The left column holds all `SchematicBlock` instances. The right column is the sticky callout zone — `LeaderCallout` renders here, controlled by `activeId`. No more `padding-right` hack, no more `position: absolute; transform: translate(100%)` escape. The callout is now in normal flow.

**Star background:** `StarBackground.tsx` — a `"use client"` component with a `<canvas>` fixed to the viewport. Uses seeded pseudo-random (seed 42, matching hero) for stable star positions. Three layers (near/mid/distant) with `requestAnimationFrame` animating opacity via `Math.sin()`. Replaces `DotGrid.tsx`. The CSS dot grid is removed — the stars provide the "you are in space" atmosphere without needing the blueprint grid (the schematic blocks provide the blueprint feel sufficiently).

**Achievements:** `WorkNode` gets `achievements: string[]`. `LeaderCallout` replaces `<Chip>` stack with `→ achievement` bullets. `SchematicBlock` shows achievements inline on mobile below the summary.

---

## Technical Details

### WorkNode interface addition
```ts
achievements: string[]; // 2–3 for roles, 1–2 for projects, TODO placeholders
```

### StarBackground canvas spec
```
Canvas: position fixed, inset 0, pointer-events none, z-index 0
Stars: ~90 total across 3 tiers
  Near   (15): radius 1.2, baseOpacity 0.65, twinkleAmp 0.20, speed 0.30–0.45
  Mid    (35): radius 0.7, baseOpacity 0.45, twinkleAmp 0.13, speed 0.50–0.65
  Distant(40): radius 0.35,baseOpacity 0.28, twinkleAmp 0.08, speed 0.80–1.00
Color: #E8F0FF
Seeded rand: same algorithm as NeuralOrbit (s = (s * 16807) % 2147483647)
rAF loop: single loop, t = elapsed seconds, opacity = base + sin(t*speed+phase)*amp
ResizeObserver: canvas.width/height = window.innerWidth/innerHeight on resize
Reduced-motion: skip rAF, draw at baseOpacity only (one-time draw)
```

### WorkSchematic grid
```css
.work-grid {
  display: grid;
  grid-template-columns: 1fr 260px;
  gap: 0 var(--space-7);
  align-items: start;
}
.work-callout-col {
  position: sticky;
  top: calc(48px + var(--space-6));
}
@media (max-width: 639px) {
  .work-grid { grid-template-columns: 1fr; }
  .work-callout-col { display: none; }
}
```

### LeaderCallout new layout (right column, no absolute positioning)
```
Props: active, figLabel, achievements, domain, yearRange, projectCount
Renders:
  figLabel (orange mono 10.5px)
  0.5px hairline rule
  achievements list: → text (--fs-small 12.5px, sans, ink)
  ─────────────
  domain, N PROJECTS, yearRange (mono 10.5px, ink-2)
Transition: opacity 0→1 / 1→0 on active change, 200ms ease-out
No leader line, no absolute positioning
```

### SchematicBlock mobile achievements
```
Below summary paragraph, before dashed rule (mobile only via CSS class):
  → achievement 1
  → achievement 2
--fs-small, ink-2, font-sans
Hidden on desktop (callout handles it)
STACK · X · Y line after dashed rule (existing pattern preserved)
```

---

## Implementation Steps

### Task 1: Add achievements to WorkNode data

**Files:**
- Modify: `lib/work-nodes.ts`

- [ ] Add `achievements: string[]` to `WorkNode` interface
- [ ] Add placeholder achievements to all 3 roles (2–3 each, `// TODO: replace` comments)
- [ ] Add placeholder achievements to all 5 projects (1–2 each, `// TODO: replace` comments)
- [ ] Run `npx tsc --noEmit` — zero errors before Task 2

---

### Task 2: Create StarBackground canvas component

**Files:**
- Create: `components/work/StarBackground.tsx`

- [ ] `"use client"` directive
- [ ] Implement seeded pseudo-random: `s = (s * 16807 + 0) % 2147483647`, matching NeuralOrbit
- [ ] Define star tiers: Near (15), Mid (35), Distant (40) with radius/baseOpacity/twinkleAmp/speedRange
- [ ] Generate ~90 stars at component init using seeded rand: random x (0–1), y (0–1), phase (0–2π), speed within tier range
- [ ] Canvas `useRef`, set `width`/`height` to `window.innerWidth/innerHeight` on mount
- [ ] `ResizeObserver` on `window` — update canvas dimensions + re-seed star absolute positions
- [ ] Check `window.matchMedia('(prefers-reduced-motion: reduce)')` on mount
- [ ] If reduced-motion: draw all stars once at `baseOpacity`, no rAF loop
- [ ] If normal: `requestAnimationFrame` loop — clear canvas, for each star compute `opacity = base + sin(t * speed + phase) * amp`, draw filled circle at `(x * width, y * height)`
- [ ] Cancel rAF on unmount
- [ ] `position: fixed; inset: 0; pointer-events: none; z-index: 0` on canvas element
- [ ] Run `npx tsc --noEmit` — zero errors before Task 3

---

### Task 3: Restructure WorkSchematic to two-column grid

**Files:**
- Modify: `components/work/WorkSchematic.tsx`

- [ ] Remove `padding-right: 220px` from `.schematic-stack`
- [ ] Add `.work-grid` CSS class: `display: grid; grid-template-columns: 1fr 260px; gap: 0 var(--space-7); align-items: start`
- [ ] Add `.work-callout-col` CSS class: `position: sticky; top: calc(48px + var(--space-6))`
- [ ] Add mobile override: `@media (max-width: 639px) { .work-grid { grid-template-columns: 1fr } .work-callout-col { display: none } }`
- [ ] Wrap the left column (all role sections) and right column in the grid wrapper
- [ ] Render `<LeaderCallout>` in the right column, passing data from the `activeId` node
- [ ] When `activeId` is null: render callout with `active={false}` (it fades out gracefully)
- [ ] Pass `achievements`, `figLabel`, `domain`, `yearRange`, `projectCount` from the active node to the callout
- [ ] Run `npx tsc --noEmit` — zero errors before Task 4

---

### Task 4: Update LeaderCallout — achievements + no absolute positioning

**Files:**
- Modify: `components/work/LeaderCallout.tsx`

- [ ] Remove `Chip` import — no longer needed
- [ ] Remove all `position: absolute`, `transform: translate(100%)`, `.leader-row`, `.leader-line`, `.leader-tip` CSS and markup
- [ ] New props interface: `active`, `figLabel`, `achievements: string[]`, `domain`, `yearRange`, `projectCount`
- [ ] Render as a normal block (no positioning tricks): figLabel → hairline → achievement bullets → meta footer
- [ ] Achievement bullets: map `achievements.slice(0, 3)` → each as a flex row `[→ prefix in orange] [text in --fs-small sans ink]`
- [ ] Fade transition: `opacity: active ? 1 : 0`, `transition: opacity 200ms var(--ease-out)` on wrapper
- [ ] Reduced-motion: `@media (prefers-reduced-motion: reduce) { .callout-panel { transition: none } }`
- [ ] Run `npx tsc --noEmit` — zero errors before Task 5

---

### Task 5: Update SchematicBlock — remove callout, add mobile achievements

**Files:**
- Modify: `components/work/SchematicBlock.tsx`

- [ ] Remove `LeaderCallout` import and render from `SchematicBlock`
- [ ] Remove `LeaderCallout`-related props from `SchematicBlockProps` if any were added
- [ ] Add `achievements: string[]` to `SchematicBlockProps` (passed from WorkSchematic)
- [ ] Add mobile achievement list below summary paragraph (`.mobile-achievements` CSS class, `display: none` on desktop, `display: block` on ≤639px)
- [ ] Each mobile achievement: `→ text` in `--fs-small`, `var(--ink-2)`, font-sans
- [ ] Keep existing mobile stack chips behavior (plain STACK · X · Y mono line)
- [ ] Remove `Chip` import if only used for mobile stack (replace with plain text)
- [ ] Run `npx tsc --noEmit` — zero errors before Task 6

---

### Task 6: Swap DotGrid for StarBackground in page.tsx

**Files:**
- Modify: `app/work/page.tsx`
- Delete: `components/work/DotGrid.tsx`

- [ ] Replace `import DotGrid` with `import StarBackground` in `app/work/page.tsx`
- [ ] Replace `<DotGrid />` with `<StarBackground />` in JSX
- [ ] Delete `components/work/DotGrid.tsx`
- [ ] Run `npm run build` — zero errors, zero warnings before Task 7

---

### Task 7: Visual verification and mobile check

- [ ] Run `npm run dev`, open `/work` on desktop
- [ ] Verify no horizontal scrollbar at any viewport width (320px → 1440px)
- [ ] Verify callout appears in right column on hover, fades correctly between roles
- [ ] Verify achievements show (placeholder text fine) — `→` prefix in orange, text in ink
- [ ] Verify stars twinkle in background (check both daylight and midnight moods)
- [ ] Resize to ≤639px: verify single column, callout hidden, achievements visible inside blocks
- [ ] Enable macOS Reduce Motion → stars static, callout appears instantly, everything functional
- [ ] Run `npm run build` — final clean build

---

### Task 8: [Final] Move plan to completed

- [ ] Confirm no `console.log` in new components
- [ ] Confirm all `// TODO: replace` achievement placeholders in place
- [ ] `mv docs/plans/20260517-work-polish-stars-achievements.md docs/plans/completed/`

---

## Post-Completion

**Content pass (user):**
- Replace all `// TODO: replace` achievement placeholders in `lib/work-nodes.ts` with real outcomes
- 2–3 per role, 1–2 per project, one line each, declarative past tense

**Browser verification:**
- Chrome DevTools device emulation: 375px (iPhone SE), 768px (iPad), 1280px (laptop)
- Safari mobile: tap behavior (no hover), achievements visible inside blocks
- Test rapid hover between blocks — no ghost callouts, smooth fade transitions
- Dark mode / midnight mood: stars readable against dark background
