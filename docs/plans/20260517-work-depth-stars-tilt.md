# Work Page Visual Depth — Star Visibility + Parallax + 3D Card Tilt

## Overview

Two targeted improvements to the work page:

1. **StarBackground visibility fix + parallax** — stars are currently invisible on the daylight (cream) background. Fix by reading `--ink` dynamically so stars always contrast against the active mood. Add parallax: near stars drift faster on scroll, distant stars barely move — creates genuine depth without Three.js.
2. **CSS 3D card tilt** — SchematicBlock cards tilt subtly (±4°/±2°) as the cursor moves across them, like Linear's feature cards. Makes blocks feel physical and grounded in space.

---

## Context (from discovery)

- **Files involved:** `components/work/StarBackground.tsx`, `components/work/SchematicBlock.tsx`
- **Theme system:** `globals.css` defines three moods via `data-mood` on `<html>` — daylight (default/no attribute), midnight, blueprint. `--ink` flips between dark and light per mood.
- **Existing rAF loop:** `StarBackground` already runs a `requestAnimationFrame` loop — parallax scrollY read can piggyback on it, no new scroll listener needed.
- **Reduced-motion:** `StarBackground` already checks `prefers-reduced-motion` — tilt must also respect it.
- **No new packages** — CSS transforms + canvas 2D only.

---

## Development Approach

- **Testing:** Regular — visual in browser + `npm run build` + `npx tsc --noEmit`
- Complete each task fully before moving to the next
- No new npm packages
- Mobile-first: tilt only fires on pointer (mouse) devices — `onMouseMove` doesn't fire on touch
- Reduced-motion: tilt disabled, stars static (already handled)

---

## Progress Tracking

- Mark completed items with `[x]` immediately when done
- Add newly discovered tasks with ➕
- Document blockers with ⚠️

---

## Solution Overview

**StarBackground:** Replace hardcoded `#E8F0FF` with a runtime color read from `--ink`. A `MutationObserver` on `document.documentElement` watches `data-mood` — on change, re-read ink color and trigger a redraw. Opacity tiers split by mood: daylight uses 10/6/3% (dark ink on cream = subtle stipple), midnight/blueprint uses 65/45/28% (light ink on dark = full starfield). Parallax: each star's canvas Y position = `star.y * height + scrollY * tier.multiplier` — read `window.scrollY` inside the existing rAF loop.

**SchematicBlock tilt:** `onMouseMove` computes `(clientX - rect.left) / rect.width` and `(clientY - rect.top) / rect.height`, maps to `rotateY(±4deg) rotateX(±2deg)`. State held in a `useRef` (no re-render on every mouse move). `onMouseLeave` resets transform to identity. `perspective: 1000px` on `.role-section`, `transform-style: preserve-3d` + `will-change: transform` on `.schematic-block`. Reduced-motion flag read on mount — if true, skip all tilt logic entirely.

---

## Technical Details

### Star opacity tiers by mood
```
mood === "daylight" (no data-mood attribute):
  Near   (15): baseOpacity 0.10, twinkleAmp 0.04
  Mid    (35): baseOpacity 0.06, twinkleAmp 0.02
  Distant(40): baseOpacity 0.03, twinkleAmp 0.01

mood === "midnight" | "blueprint":
  Near   (15): baseOpacity 0.65, twinkleAmp 0.20
  Mid    (35): baseOpacity 0.45, twinkleAmp 0.13
  Distant(40): baseOpacity 0.28, twinkleAmp 0.08
```

### Parallax multipliers
```
Near:    scrollY * 0.08  (moves most — feels closest)
Mid:     scrollY * 0.04
Distant: scrollY * 0.02  (barely moves — feels infinite)
```

### Tilt formula
```ts
const x = (clientX - rect.left) / rect.width   // 0–1
const y = (clientY - rect.top)  / rect.height  // 0–1
rotateY = (x - 0.5) * 8   // –4deg to +4deg
rotateX = -(y - 0.5) * 4  // –2deg to +2deg
```

---

## Implementation Steps

### Task 1: Fix StarBackground — dynamic ink color + mood-aware opacity

**Files:**
- Modify: `components/work/StarBackground.tsx`

- [ ] Remove hardcoded `STAR_COLOR = "#E8F0FF"` constant
- [ ] Add `readInkColor()` helper: `getComputedStyle(document.documentElement).getPropertyValue('--ink').trim()`
- [ ] Add `getMood()` helper: reads `document.documentElement.getAttribute('data-mood') ?? 'daylight'`
- [ ] Add `getOpacityTiers(mood)` that returns per-tier `baseOpacity` and `twinkleAmp` based on mood
- [ ] In `drawStars`, pass current ink color to `ctx.fillStyle` and use mood-aware opacities
- [ ] Add `MutationObserver` on `document.documentElement` watching `attributes` filter `['data-mood']` — on change, re-read ink + redraw
- [ ] Disconnect `MutationObserver` in cleanup alongside existing `ro.disconnect()` and `cancelAnimationFrame`
- [ ] Run `npx tsc --noEmit` — zero errors

---

### Task 2: Add parallax to StarBackground

**Files:**
- Modify: `components/work/StarBackground.tsx`

- [ ] Add `PARALLAX` multipliers to each tier definition: near `0.08`, mid `0.04`, distant `0.02`
- [ ] In `drawStars(t)`, read `window.scrollY` and offset each star's canvas Y: `star.y * canvas.height + scrollY * tier.parallax`
- [ ] Verify parallax works in reduced-motion mode (static draw at t=0 reads scrollY correctly on mount)
- [ ] Run `npx tsc --noEmit` — zero errors

---

### Task 3: CSS 3D card tilt on SchematicBlock

**Files:**
- Modify: `components/work/SchematicBlock.tsx`

- [ ] Add `useRef<boolean>` for `reducedMotion` — set on mount via `window.matchMedia('(prefers-reduced-motion: reduce)').matches`
- [ ] Add `useRef<HTMLDivElement>` for the block element (`blockRef`)
- [ ] Add `onMouseMove` handler on `.schematic-block`: compute `x/y` from `getBoundingClientRect()`, apply `rotateY((x-0.5)*8deg) rotateX(-(y-0.5)*4deg)` via `blockRef.current.style.transform` — skip if `reducedMotion`
- [ ] Add `onMouseLeave` handler: reset `blockRef.current.style.transform = 'rotateX(0deg) rotateY(0deg)'`
- [ ] Update `.role-section` CSS: add `perspective: 1000px`
- [ ] Update `.schematic-block` CSS: add `transform-style: preserve-3d`, `transition: transform 300ms var(--ease-out)`, `will-change: transform`
- [ ] Add `@media (prefers-reduced-motion: reduce)` CSS override: `.schematic-block { transition: none; will-change: auto }`
- [ ] Run `npx tsc --noEmit` — zero errors

---

### Task 4: Visual verification + build

- [ ] Run `npm run dev`, open `/work` in browser
- [ ] Switch to **daylight** mood — verify stars are visible as subtle dark stipple on cream
- [ ] Switch to **midnight** mood — verify full bright starfield
- [ ] Switch to **blueprint** mood — verify bright stars on navy
- [ ] Scroll the page — verify near stars drift faster than distant stars
- [ ] Hover a SchematicBlock — verify it tilts toward cursor (±4°/±2°)
- [ ] Move mouse away — verify smooth reset to flat
- [ ] Resize to ≤639px (mobile) — verify no tilt on touch, layout correct
- [ ] Enable macOS Reduce Motion — verify stars static, no tilt
- [ ] Run `npm run build` — zero errors, zero warnings

---

### Task 5: [Final] Move plan to completed

- [ ] Confirm no `console.log` in modified files
- [ ] `mv docs/plans/20260517-work-depth-stars-tilt.md docs/plans/completed/`

---

## Post-Completion

**Content pass (user):**
- Verify star visibility across all three moods in real browser (not just dev server)
- Test on Safari — `MutationObserver` and `requestAnimationFrame` behavior should be identical, but worth verifying
- Test rapid mood switching — stars should update color immediately without visual glitch
