# Stack Page — 3D PCB Circuit Board Redesign

## Overview

Full replacement of the Stack page visual system. Desktop gets a 3D PCB (printed circuit board) rendered in Three.js via React Three Fiber — a flat board tilted in perspective with 5 component blocks, a center CPU block, and copper traces connecting related technologies. Mobile gets a vertical "trace spine" layout: an SVG circuit line running down the left side with animated traveling dot, category sections expanding on tap.

The goal is a page where the visual **is** the content — the PCB is not decoration, it is the schematic of the engineer's mind. No planet, no abstract shapes.

## Context

- `app/stack/page.tsx` — thin wrapper with spec plate overlay, renders StackClient
- `components/stack/StackClient.tsx` — mobile detection, renders StackScene or StackFallback
- `components/stack/StackScene.tsx` — **REPLACE**: ringed planet Three.js scene
- `components/stack/StackFallback.tsx` — **REPLACE**: chip list rows (mobile)
- `components/stack/SolarStarField.tsx` — **DELETE**: no longer used
- Packages available: `@react-three/fiber` ^9.6.1, `@react-three/drei` ^10.7.7, `three` ^0.184.0

## Development Approach

- **Testing approach**: Regular (code first — this is a visual/3D component, no unit test framework applies to Three.js scenes)
- Complete each task fully before moving to next
- Verify visually in browser after each task
- Reduced-motion fallback must be verified with `prefers-reduced-motion: reduce` in devtools
- Mood switching (DAY/MID/BPT) must be verified after each visual task

## Solution Overview

### Desktop PCB Layout

```
┌─────────────────────────────────────────────────────┐
│ ✛ ─────────────────────────────────────────── ✛     │
│                                                      │
│  ┌──────────┐  ══════════════════  ┌────────────┐   │
│  │LANGUAGES │══╗               ╔══│  AI & ML   │   │
│  │   01     │  ║  ┌──────────┐ ║  │  02  ◈     │   │
│  └──────────┘  ╚══│ ENG-001  │═╝  └────────────┘   │
│                   │  (CPU)   │                      │
│  ┌──────────┐  ╔══│          │═╗  ┌────────────┐   │
│  │  CLOUD   │══╝  └──────────┘ ╚══│  BACKEND   │   │
│  │   03     │  ══════════════════  │  04        │   │
│  └──────────┘                     └────────────┘   │
│                  ┌────────────┐                     │
│                  │ FRONTEND   │                     │
│                  │   05       │                     │
│                  └────────────┘                     │
│ ✛ ─────────────────────────────────────────── ✛    │
│  ENG-001 · SAIDEV LAKKAKULA · REV 2026.05          │
└─────────────────────────────────────────────────────┘
```

Board tilted ~15° on X axis. Slow Y auto-rotation. Hover component → lifts in Z, traces glow orange, Html overlay shows all items. Scroll (wheel event captured on Canvas, `preventDefault()` to avoid page scroll) nudges Y rotation.

**Scroll architecture note:** The old 250vh sticky container from the ringed planet scene is removed. `StackClient` renders the scene at `100vh` only. Scroll-to-rotate is handled by capturing `wheel` events directly on the Canvas element with `{ passive: false }` + `e.preventDefault()` so the page does not scroll while the board is in view.

### Mobile Trace Spine Layout

```
 ●  FIG.05 · PARTS MANIFEST
 │
 ●  01 · LANGUAGES
 │  ─────────────────────────
 │  TypeScript  Python  Kotlin
 │  Dart  SQL  Java
 │
 ●  02 · AI & ML  ◈
 │  ─────────────────────────
 │  RAG pipelines  LangChain
 │  ...
 │
 ○  (traveling orange dot animates on load)
```

### Mood Palette

| Mood | Board | Traces | Component blocks | Background |
|------|-------|--------|-----------------|------------|
| daylight | `#E8DFC8` (warm off-white) | `#1B1814` (ink) | `#D4C9A8` | `var(--paper)` |
| midnight | `#1E2128` (dark gray) | `#A0B0C8` (steel) | `#252830` | `var(--paper)` |
| blueprint | `#0A1E38` (deep navy) | `#FFB45A` (amber) | `#0F2540` | `var(--paper)` |

Hover/active trace glow always uses `#C8551B` (orange) across all moods.

## Implementation Steps

---

### Task 1: Mobile — StackFallback trace spine

**Files:**
- Modify: `components/stack/StackFallback.tsx`

**Design:**
- Left column: absolute SVG (1px vertical line, filled circle at each section, outline circle for cert section)
- Right column (with left padding for spine): section blocks per category — all sections always visible (no accordion; adding collapse/expand adds complexity for zero benefit since default state is all-open)
- Items rendered as inline chips (reuse existing `Chip` primitive)
- Traveling orange dot: CSS `@keyframes` translates a dot from top to bottom of spine over 1.2s on mount; `prefers-reduced-motion` skips animation

**SVG spine node positions:** Use `useRef` per section header + `useLayoutEffect` to measure each section header's `offsetTop` relative to the container. Store measured Y positions in state. Re-measure on window resize. This ensures nodes stay aligned with sections regardless of item count. SVG `height` = container `scrollHeight`.

- [ ] Rewrite `StackFallback.tsx` — outer layout with `position: relative` container, absolute SVG spine on left, content column with `paddingLeft` for spine width
- [ ] Implement ref-based spine measurement: `useRef` array for section headers, `useLayoutEffect` to measure `offsetTop` per section, store in state; add resize listener that re-measures
- [ ] Render SVG spine: `<line>` from y=0 to container height, `<circle r="4">` at each measured Y position (filled for categories, outline for certs)
- [ ] Add traveling orange dot: absolutely positioned `<div>` with `animation: travelDot 1.2s ease-out forwards` (CSS keyframes in `<style>` tag); check `window.matchMedia('(prefers-reduced-motion: reduce)')` and skip animation if true
- [ ] Render 5 category sections: index mono label, category name, hairline rule, chip items — all visible, no accordion
- [ ] Add certs panel below sections with double-border schematic style (matching existing design)
- [ ] Verify `prefers-reduced-motion`: dot animation must not run, sections must still render correctly
- [ ] Verify all 3 moods: spine line, dot, and chip colors must adapt to `var(--ink)` / `var(--orange)`

---

### Task 2: Desktop — PCB board shell and decorations

**Files:**
- Modify: `components/stack/StackScene.tsx` (full rewrite — keep file, replace contents)

**Start fresh:** delete all ringed planet logic. Set up:
- R3F `<Canvas>` with orthographic-ish perspective camera (FOV ~35, position `[0, 2, 10]`)
- `<ambientLight>` + `<pointLight>` at top-right (simulates workshop lighting)
- PCB board: `<mesh>` with `BoxGeometry(8, 5, 0.08)` rotated `X: -0.26` (~15°)
- Board material: `MeshStandardMaterial` with color from mood, roughness 0.8, metalness 0.1

Board decorations (all as child `<group>` of the board mesh so they rotate with it):
- Silkscreen border: 4 `<Line>` segments (or single `<Line>` with 5 closed-rect points) inset 0.15 from board edges, same plane as board top face — use drei `<Line>` consistently (not `<lineSegments>` which requires manual BufferGeometry setup)
- 4 corner registration marks: thin `+` crosshairs using `<Line>` from drei, positioned at corners
- 4 drill holes: `<mesh>` with `CircleGeometry(0.06)` with dark material, at corners slightly inset
- Silkscreen text "ENG-001 · SAIDEV LAKKAKULA · REV 2026.05": `<Html>` from drei, positioned near bottom edge, styled with `font-family: var(--font-mono)`, `font-size: 9px`, `opacity: 0.5`

Mood detection: read `document.documentElement.dataset.mood` on mount + listen for attribute changes via `MutationObserver`. Store in React state, pass colors down.

- [ ] Scaffold new `StackScene.tsx`: Canvas setup, camera, lights — confirm blank scene renders
- [ ] Add PCB board mesh with correct geometry, material, and X tilt
- [ ] Add silkscreen border using drei `<Line>` (5 points forming closed rectangle, inset 0.15 from board edges)
- [ ] Add 4 corner registration marks (`+` crosshairs) using `<Line>` from drei
- [ ] Add 4 drill holes (`<CircleGeometry>` meshes at corners)
- [ ] Add silkscreen text overlay via `<Html>` at board bottom edge
- [ ] Implement mood detection (MutationObserver) and wire board material color to mood state
- [ ] Verify board renders correctly in all 3 moods

---

### Task 3: Desktop — Component blocks and copper traces (static)

**Files:**
- Modify: `components/stack/StackScene.tsx`

Component block positions (relative to board center, in board local space):
```
LANGUAGES    (-2.8,  1.2, 0.05)  size: (1.6, 0.8, 0.06)
AI_ML        ( 2.8,  1.2, 0.05)  size: (1.8, 0.8, 0.06)  ← slightly larger (PRIMARY)
CLOUD        (-2.8, -1.0, 0.05)  size: (1.6, 0.8, 0.06)
BACKEND      ( 2.8, -1.0, 0.05)  size: (1.6, 0.8, 0.06)
FRONTEND     ( 0.0, -1.5, 0.05)  size: (1.6, 0.8, 0.06)  ← moved up from -1.8 to avoid crowding silkscreen text
CPU (center) ( 0.0,  0.1, 0.05)  size: (1.0, 0.6, 0.08)  ← taller, center
```
Silkscreen text "ENG-001..." placed at Y=-2.3 (board bottom edge at Y=-2.5), leaving 0.5 clearance below FRONTEND block bottom edge (Y=-1.5 - 0.4 = -1.9).

Component label overlay: `<Html>` centered on each block, two lines:
- Line 1: index in mono (e.g., `01`) at 8px, opacity 0.5
- Line 2: category name in mono at 9px, bold-ish tracking

Traces: `<Line>` from drei (`lineWidth: 2`, using drei's `Line2` under the hood which supports width > 1px) connecting:
- CPU center → each of 5 components (5 lines, right-angle path via midpoint)
- LANGUAGES → AI_ML (horizontal run near top)
- AI_ML → CLOUD (vertical run on right side)
- LANGUAGES → BACKEND (right-angle path)

Start with just the 5 CPU-to-component traces. Add the 3 inter-component traces only if the board looks sparse — they increase hover state complexity significantly.

Trace routing: use L-shaped paths (2 segments, one horizontal one vertical) to mimic real PCB routing. Pass `points` array with 3 points each (start, corner, end).

Stagger load animation: each component block starts at `scale=[0,0,0]` and springs to `scale=[1,1,1]` using R3F's `useSpring` from `@react-spring/three` — **check if `@react-spring/three` is installed first**. If not, use manual `useFrame` lerp instead (no new packages).

- [ ] Check if `@react-spring/three` is in `package.json` — if not, plan manual lerp approach
- [ ] Define `COMPONENTS` data array with positions, sizes, labels, and trace connections
- [ ] Render 6 component block meshes as children of board group
- [ ] Add `<Html>` label overlay on each block (index + category name)
- [ ] Add CPU center block with distinct size and "ENG-001" label
- [ ] Implement L-shaped trace routing: compute midpoint for each connection, render `<Line>` with 3 points
- [ ] Add stagger load animation (spring or lerp) — board first, then components 0-80ms apart
- [ ] Verify static layout looks correct at expected camera angle

---

### Task 4: Desktop — Interactions (hover, rotate, scroll)

**Files:**
- Modify: `components/stack/StackScene.tsx`

Hover state: `useState<number | null>(null)` — stores index of hovered component.

On hover component:
- Component mesh: lerp Z position from `base` to `base + 0.2` in `useFrame`
- Traces **from** that component: color lerps to `#C8551B` (orange); traces from non-hovered components lerp back to base trace color
- `<Html>` detail overlay appears (separate from label): shows all tech items in a small panel below/above the block; styled to match schematic aesthetic (mono font, hairline border)

Auto-rotate: `useFrame` increments board group `rotation.y` by `0.001` per frame when `!hovered && !reducedMotion`.

Scroll → Y nudge: `useEffect` adds `wheel` event listener directly on the `<Canvas>` DOM element with `{ passive: false }`; call `e.preventDefault()` to stop page scroll; add `delta * 0.0008` to a target Y rotation ref; `useFrame` lerps current rotation toward target. This replaces the old 250vh sticky container scroll mechanism entirely.

Hover pause: set `isHovered` flag on `onPointerEnter` / `onPointerLeave` of each component mesh.

Reduced motion: `useEffect` reads `window.matchMedia('(prefers-reduced-motion: reduce)')`. If true: disable auto-rotate, disable Z lift, keep hover overlay.

- [ ] Add `hoveredIndex` state, `onPointerEnter`/`onPointerLeave` handlers on component meshes
- [ ] Implement Z-lift lerp in `useFrame` for hovered component
- [ ] Implement trace color lerp: hovered component's traces → orange, others → base color
- [ ] Add detail `<Html>` overlay panel showing all tech items (renders on hover, positioned above component)
- [ ] Style detail overlay: mono font, hairline border, `var(--paper)` background, `var(--ink)` text
- [ ] Implement auto-rotate in `useFrame` (pauses when `hoveredIndex !== null`)
- [ ] Implement scroll-to-rotate: wheel listener → target Y ref → lerp in useFrame
- [ ] Implement reduced-motion detection, disable rotate + lift when active
- [ ] Verify all interactions in all 3 moods

---

### Task 5: StackClient wiring and cleanup

**Files:**
- Modify: `components/stack/StackClient.tsx`
- Delete: `components/stack/SolarStarField.tsx`

- [ ] Remove the 250vh outer scroll container and `position: sticky` wrapper — replace with simple `height: "100vh"` div wrapping the scene
- [ ] Confirm `StackClient` mobile breakpoint (640px) is still correct — adjust if needed
- [ ] Remove any imports of `SolarStarField` or old scene components
- [ ] Delete `components/stack/SolarStarField.tsx` (no longer used)
- [ ] Confirm `StackScene` loading spinner / `StackFallback` shown during dynamic import
- [ ] Test: resize browser through 640px breakpoint — scene unmounts, fallback mounts cleanly

---

### Task 6: Stack page spec plate update

**Files:**
- Modify: `app/stack/page.tsx`

- [ ] Update spec plate text: "FIG. 06 · PCB MANIFEST" (or keep FIG.05 — pick what fits the page numbering)
- [ ] Measure actual floating navbar bottom edge in devtools (navbar is `top: 16px`, `height: 48px` → bottom at `64px`) — set spec plate `top` to `calc(64px + var(--space-4))` (~80px total) rather than guessing
- [ ] Verify spec plate does not overlap the floating navbar in all 3 moods

---

### Task 7: Acceptance criteria

- [ ] Desktop: PCB board renders in all 3 moods with correct colors
- [ ] Desktop: 5 component blocks + CPU center visible on board
- [ ] Desktop: copper traces render between correct component pairs
- [ ] Desktop: hover lifts component, glows traces orange, shows detail overlay
- [ ] Desktop: auto-rotate works, pauses on hover
- [ ] Desktop: scroll nudges board rotation
- [ ] Desktop: reduced-motion disables rotate + lift, hover overlay still works
- [ ] Mobile (≤640px): trace spine renders with animated traveling dot
- [ ] Mobile: all 5 categories visible with items
- [ ] Mobile: traveling dot animation skipped when `prefers-reduced-motion`
- [ ] Mobile: certs panel renders at bottom
- [ ] All 3 moods verified on both desktop and mobile
- [ ] No console errors in any mode

---

### Task 8: Cleanup and docs

**Files:**
- Modify: `docs/plans/20260606-stack-pcb-circuit-board.md`

- [ ] Move this plan to `docs/plans/completed/`
- [ ] Archive old plan `docs/plans/20260517-stack-exploded-assembly.md` to `docs/plans/completed/` (superseded)

## Post-Completion

**Manual visual QA:**
- Load page on actual mobile device (not just devtools) — check spine SVG height calculation
- Check board in Safari (WebGL context differences from Chrome)
- Verify backdrop blur on floating navbar doesn't clash with PCB canvas background
- Test keyboard navigation: tab through interactive elements (Html overlays must be reachable)

**Performance:**
- Check frame rate on lower-end machines — if auto-rotate causes jank, reduce to `0.0005` per frame
- Three.js `dispose()` must be called on scene teardown (R3F handles this automatically if refs are properly managed)
