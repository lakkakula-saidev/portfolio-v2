# Travels Page — 5 Bug Fixes & Enhancements

## Overview

Five focused fixes to the `/travels` globe page:

1. **Reverse rotation bug** — clicking a city unwinds accumulated auto-rotation backwards
2. **Mobile flash (FOUC)** — brief mobile list flashes before globe loads on desktop
3. **Rename to "Travel Log"** — h1, metadata, page header annotation text
4. **Globe below navbar** — globe canvas starts at top-0, gets clipped under the 64px navbar
5. **Draggable globe** — add mouse + touch drag-to-rotate with momentum decay

**Success criteria:** See Task 6 acceptance checklist.
**Files changed:** `TravelsScene.tsx`, `TravelsClient.tsx`, `TravelsFallback.tsx`, `app/travels/page.tsx`

---

## Root cause analysis

### Bug 1 — Reverse rotation
`targetY.current = -c.lon * Math.PI/180` sets an **absolute** rotation target. After auto-rotating, `rotation.y` is a large accumulated float (e.g. `9.4` radians after several seconds). The lerp animates from `9.4 → -0.17` — going backwards through all accumulated rotations.

**Fix:** Compute the **shortest-path delta** modulo 2π:
```ts
const desired = -c.lon * Math.PI / 180;
const curr = groupRef.current.rotation.y;
const diff = ((desired - curr) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI;
targetY.current = curr + diff;   // always < π radians away from curr
```

`targetX` does not need the same treatment: the `0.28` damping factor keeps the absolute target range to `≈ ±0.44 rad` (Hamburg to Hyderabad), well under π, so there is no reverse-overshoot risk on the X axis.

### Bug 2 — FOUC
`TravelsClient` renders `<TravelsFallback />` while `!mounted`. On desktop this briefly shows the mobile list before the dynamic import resolves. Fix: return `null` when `!mounted` — the browser paints nothing instead of the wrong layout. Only show `TravelsFallback` for confirmed mobile.

### Bug 3 — Rename
Simple text replacement. Route stays `/travels`. The silkscreen `TRAVEL LOG · REV 2026` already uses the correct name.

### Bug 4 — Globe clipped by navbar
Navbar: `position: fixed; top: 16px; height: 48px` → total `64px`. The Canvas starts at y=0, behind the navbar.

Fix: In `TravelsClient.tsx`, wrapper → `height: calc(100vh - 64px)`, `marginTop: 64px`. In `TravelsScene.tsx`, outer container → `height: 100%` (fills the wrapper). Canvas → explicit `height: "100%"`. The loading state div also uses `height: "100vh"` and must be changed to `height: "100%"`.

The `64px` value is hardcoded in two places. Mitigate with a shared CSS variable `--nav-offset` defined in `globals.css` and referenced in both files. (No other full-viewport page needs this because the globe is the only page where content must stay strictly below the navbar.)

Page header overlay: changes from `top: calc(64px + var(--space-6))` → `top: var(--space-6)` (now relative to the shifted container).

Corner marks at `top: 16, bottom: 16`: no change needed — they use `position: absolute` relative to the container, which is correctly offset. `CityPanel` at `top: 0, bottom: 0` similarly: no change needed.

### Bug 5 — Draggable globe

**Design:**
- Pointer events on the outer container div (works for both mouse and touch via pointer events API)
- **Click vs drag threshold (5px):** Track cumulative movement in `onPointerMove`. Only enter drag mode after `totalTravel > 5px`. Do NOT call `setPointerCapture` until after the threshold — this ensures clicks on city markers are not intercepted.
- `pointerdown`: record start position, reset travel, reset velocity
- `pointermove`: accumulate travel; once threshold crossed, enter drag mode, apply delta to rotation
- `pointerup / pointercancel`: set `isDragging=false`, release capture, leave velocity intact for momentum
- **Momentum decay (critical):** Do NOT zero `velX/velY` during active drag. Use the `velX/velY` directly each frame (`rot.y += velX * 0.005`) and leave them intact. After pointer-up, the momentum branch reads the last frame's velocity and decays it `* 0.90` per frame. Zeroing during drag would kill momentum on release.
- Drag cancels any active focus animation (`focusing.current = false`)
- **CityPanel isolation:** `CityPanel` div gets `onPointerDown={(e) => e.stopPropagation()}` so dragging inside the panel does not rotate the globe

**Drag sensitivity:** `0.005 rad/px` for Y (longitude), `0.003 rad/px` for X (latitude). Latitude clamped to `[-Math.PI/2 * 0.6, Math.PI/2 * 0.6]` (±54°) to prevent pole flip.

**Shared state via ref** (not React state — no re-render on each frame):
```ts
const dragRef = useRef({
  isDragging: false,
  dragging: false,   // true only after threshold crossed
  startX: 0, startY: 0,
  lastX: 0, lastY: 0,
  velX: 0, velY: 0,
  travel: 0,
});
```
`GlobeGroup` receives `dragRef` as a prop, typed as `React.RefObject<DragState>`.

---

## Implementation Steps

### Task 1 — Fix reverse rotation

**Files:**
- Modify: `components/travel/TravelsScene.tsx`

- [ ] In `GlobeGroup`'s `useEffect` (triggered when `selectedIdx` changes), replace the absolute `targetY` with a shortest-path delta:
  ```ts
  const c = TRAVEL_CITIES[selectedIdx];
  const desired = -c.lon * (Math.PI / 180);
  const curr = groupRef.current?.rotation.y ?? 0;
  const diff = ((desired - curr) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI;
  targetY.current = curr + diff;
  targetX.current = c.lat * (Math.PI / 180) * 0.28;  // absolute is safe — range < ±0.44 rad
  focusing.current = true;
  ```
- [ ] Run `npx tsc --noEmit` — zero errors

---

### Task 2 — Fix FOUC

**Files:**
- Modify: `components/travel/TravelsClient.tsx`

- [ ] Split the `if (!mounted || isMobile)` guard into two:
  ```tsx
  if (!mounted) return null;
  if (isMobile) return <TravelsFallback />;
  ```
- [ ] Run `npx tsc --noEmit` — zero errors

---

### Task 3 — Rename to "Travel Log"

**Files:**
- Modify: `app/travels/page.tsx`
- Modify: `components/travel/TravelsScene.tsx`
- Modify: `components/travel/TravelsFallback.tsx`

- [ ] `app/travels/page.tsx`: metadata `title` → `"Travel Log — Saidev Lakkakula"`
- [ ] `TravelsScene.tsx`: `<h1>` text → `"Travel Log"`
- [ ] `TravelsFallback.tsx`: `<h1>` text → `"Travel Log"`
- [ ] Run `npx tsc --noEmit` — zero errors

---

### Task 4 — Globe below navbar

**Files:**
- Modify: `app/globals.css`
- Modify: `components/travel/TravelsClient.tsx`
- Modify: `components/travel/TravelsScene.tsx`

- [ ] In `app/globals.css`, add `--nav-offset: 64px;` to the `:root` block (documents the 16px top + 48px height derived value)
- [ ] `TravelsClient.tsx` desktop wrapper: `height: "100vh"` → `height: "calc(100vh - var(--nav-offset))"`, add `marginTop: "var(--nav-offset)"`
- [ ] `TravelsScene.tsx` outer container: `height: "100vh"` → `height: "100%"`
- [ ] `TravelsScene.tsx` Canvas: add `style={{ width: "100%", height: "100%" }}`
- [ ] `TravelsScene.tsx` loading state div: `height: "100vh"` → `height: "100%"`
- [ ] `TravelsScene.tsx` page header overlay: `top: "calc(64px + var(--space-6))"` → `top: "var(--space-6)"`
- [ ] Corner marks `top: 16/bottom: 16`: no change needed (position: absolute relative to container, correctly offset)
- [ ] `CityPanel` `top: 0, bottom: 0`: no change needed
- [ ] Run `npx tsc --noEmit` — zero errors

---

### Task 5 — Draggable globe

**Files:**
- Modify: `components/travel/TravelsScene.tsx`

- [ ] Define `DragState` type and `dragRef` in `TravelsScene`:
  ```ts
  type DragState = {
    active: boolean; dragging: boolean;
    startX: number; startY: number;
    lastX: number; lastY: number;
    velX: number; velY: number;
    travel: number;
  };
  const dragRef = useRef<DragState>({
    active: false, dragging: false,
    startX: 0, startY: 0, lastX: 0, lastY: 0,
    velX: 0, velY: 0, travel: 0,
  });
  const [grabbing, setGrabbing] = useState(false);
  ```
- [ ] Add pointer event handlers on the outer container div (NOT on Canvas — the Canvas needs events for R3F raycasting):
  - `onPointerDown`: set `active=true`, record `startX/Y`, `lastX/Y`, reset `travel/velX/velY`
  - `onPointerMove`: if `!active` return; accumulate `travel += hypot(dx, dy)`; if `travel > 5` and `!dragging`: set `dragging=true`, `setPointerCapture`, `setGrabbing(true)`; if `dragging`: update `velX/velY` as current-delta, update `lastX/Y` (do NOT zero velX/velY here)
  - `onPointerUp/Cancel`: `active=false`, `dragging=false`, `setGrabbing(false)`, `releasePointerCapture` if was captured
- [ ] Add `cursor: grabbing ? "grabbing" : "grab"` to the outer container style
- [ ] Pass `dragRef` to `GlobeGroup` as `dragRef: React.RefObject<DragState>`
- [ ] In `GlobeGroup.useFrame`, apply drag + momentum BEFORE the focus/auto-rotate block:
  ```ts
  const drag = dragRef.current;
  if (drag.dragging) {
    // Apply this frame's delta
    rot.y += drag.velX * 0.005;
    rot.x += drag.velY * 0.003;
    rot.x  = Math.max(-Math.PI / 2 * 0.6, Math.min(Math.PI / 2 * 0.6, rot.x));
    // velX/velY intentionally NOT zeroed — preserved for momentum on release
    focusing.current = false;
  } else if (Math.abs(drag.velX) > 0.05 || Math.abs(drag.velY) > 0.05) {
    // Momentum decay (fires after release while velocity is non-trivial)
    rot.y += drag.velX * 0.005;
    rot.x += drag.velY * 0.003;
    rot.x  = Math.max(-Math.PI / 2 * 0.6, Math.min(Math.PI / 2 * 0.6, rot.x));
    drag.velX *= 0.90;
    drag.velY *= 0.90;
  } else if (focusing.current) {
    // ... existing lerp logic
  } else if (selectedIdx === null) {
    rot.y += delta * 0.09;
  }
  ```
- [ ] Add `onPointerDown={(e) => e.stopPropagation()}` to the `CityPanel` outer div so dragging inside the panel does not rotate the globe
- [ ] Run `npx tsc --noEmit` — zero errors

---

### Task 6 — Acceptance criteria

- [ ] Click Hamburg after 10+ seconds of auto-rotation → globe rotates **forward** (shortest path), never in reverse
- [ ] Hard refresh on desktop → globe loads directly with no mobile list flash
- [ ] `<h1>` reads "Travel Log" on both desktop globe and mobile fallback
- [ ] Globe canvas starts flush below navbar; no globe visible under/behind navbar
- [ ] Loading state also fits below navbar (no 100vh overflow)
- [ ] Drag left/right → globe longitude rotates in drag direction
- [ ] Drag up/down → globe tilts on X, clamped — no pole flip
- [ ] Release with motion → globe coasts and decays naturally (momentum visible)
- [ ] Click a city without moving pointer → panel opens normally (click not swallowed by drag)
- [ ] Drag inside CityPanel → globe does not rotate; panel content scrolls normally
- [ ] Mood switching still works (DAY/MID/BPT colors update)
- [ ] `npx tsc --noEmit` — zero errors

---

## Post-Completion

- Move this plan to `docs/plans/completed/`
