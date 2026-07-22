# Globe Hint Label & Infinite Rotation Fix

## Overview
Two interaction bugs in the Travels globe (`TravelsScene.tsx`):

1. **Hint label overlaps the globe** — "CLICK A CITY · DRAG TO ROTATE" is centred (`left: 50%`) and collides with the globe at narrower viewports. Move it left-aligned to match page margins.

2. **Globe auto-rotates infinitely after viewport resize** — when DevTools narrows the viewport, `pointercancel` may fire which resets `dragging=false` but preserves `velX`. After momentum decays, the unconditional auto-rotation (`rot.y += delta * 0.09` when `selectedIdx === null`) starts and never stops. Fix: disable auto-rotation permanently once the user has touched the globe (`hasInteracted` ref), and add `onPointerLeave` to guarantee drag cleanup on pointer exit.

## Context (from discovery)
- **File**: `components/travel/TravelsScene.tsx` — single file, all changes here
- **Hint label**: line 526 — `left: "50%", transform: "translateX(-50%)"`
- **Pointer handlers**: lines 425–466 — `handlePointerDown`, `handlePointerMove`, `handlePointerUp`
- **Auto-rotation**: line 264 inside `GlobeGroup.useFrame` — `rot.y += delta * 0.09`
- **GlobeGroup props**: lines 217–220 — needs a new `hasInteractedRef` prop

## Development Approach
- Regular (visual/interaction fix — no unit tests applicable)
- One logical change per task, verify in browser after each
- No new files, no new dependencies

## Testing Strategy
- Manual browser verification only (Three.js interaction, no unit test surface)
- Test at full width and at narrow DevTools viewport

## Progress Tracking
- mark completed items with `[x]` immediately when done
- add ➕ prefix for newly discovered tasks
- add ⚠️ prefix for blockers

## Solution Overview
- Left-align hint label to `left: var(--margin-desk)`, remove centering transform
- Add `hasInteractedRef = useRef(false)` in `TravelsScene`; set to `true` in `handlePointerDown`
- Pass `hasInteractedRef` into `GlobeGroup` as a new prop
- Guard auto-rotation: `} else if (selectedIdx === null && !hasInteractedRef.current)`
- Add `onPointerLeave={handlePointerUp}` on the canvas div to flush drag state on pointer exit

## Technical Details

### hasInteracted ref flow
```
TravelsScene
  hasInteractedRef = useRef(false)
  handlePointerDown      → hasInteractedRef.current = true  (drag/click on canvas)
  setSelectedIdx(i) call → hasInteractedRef.current = true  (city marker click via R3F)
  → passed to GlobeGroup as prop

GlobeGroup.useFrame
  before: } else if (selectedIdx === null) { rot.y += delta * 0.09 }
  after:  } else if (selectedIdx === null && !hasInteractedRef.current) { rot.y += delta * 0.09 }
```

City marker clicks go through the R3F mesh `onClick`, not the div's `handlePointerDown`, so
`hasInteractedRef` must also be set when a city is selected — otherwise auto-rotation resumes
when the panel is closed.

### onPointerLeave
Reuses `handlePointerUp` — resets `active`, `dragging`, releases pointer capture if held.
Guard: call `setGrabbing(false)` only when `d.active || d.dragging` was true to avoid
a no-op re-render every time the pointer exits the canvas without an active drag.

## Implementation Steps

### Task 1: Left-align the hint label

**Files:**
- Modify: `components/travel/TravelsScene.tsx`

- [ ] line 526: remove `left: "50%"` and `transform: "translateX(-50%)"`
- [ ] add `left: "var(--margin-desk)"` in its place
- [ ] verify hint appears bottom-left and does not overlap globe at any viewport width

### Task 2: Add hasInteracted ref and wire into all interaction entry points

**Files:**
- Modify: `components/travel/TravelsScene.tsx`

- [ ] add `const hasInteractedRef = useRef(false)` near other refs (line ~408)
- [ ] in `handlePointerDown` (line ~425): add `hasInteractedRef.current = true` as first line of the handler body
- [ ] wrap the `setSelectedIdx` call (line ~519 `onSelect={setSelectedIdx}`) in an inline arrow that also sets `hasInteractedRef.current = true` — city marker clicks bypass the div handler so must set the ref here
- [ ] guard `setGrabbing(false)` in `handlePointerUp`: only call it when `d.active || d.dragging` was true (check before resetting the flags)
- [ ] add `onPointerLeave={handlePointerUp}` to the canvas div (line ~503) alongside existing pointer handlers

### Task 3: Pass hasInteractedRef to GlobeGroup and guard auto-rotation

**Files:**
- Modify: `components/travel/TravelsScene.tsx`

- [ ] add `hasInteractedRef: React.RefObject<boolean>` to `GlobeGroup` props type (line ~217)
- [ ] pass `hasInteractedRef={hasInteractedRef}` at the `<GlobeGroup ...>` call site (line ~517)
- [ ] destructure `hasInteractedRef` inside `GlobeGroup`
- [ ] line 264: change condition from `selectedIdx === null` to `selectedIdx === null && !hasInteractedRef.current`
- [ ] verify: globe auto-rotates on fresh load, stops permanently after first drag, does not resume after resize

### Task 4: Verify acceptance criteria

- [ ] hint label is bottom-left, not overlapping globe at 640px, 900px, 1440px widths
- [ ] globe auto-rotates on first load (no interaction yet)
- [ ] after one drag: globe stops auto-rotating permanently
- [ ] resize viewport in DevTools while globe is still (no drag in progress): rotation does not start
- [ ] resize viewport in DevTools mid-drag: drag releases cleanly, momentum decays, no auto-rotation resumes
- [ ] city click + close: globe stays still (no auto-rotation after interaction)
- [ ] move plan to `docs/plans/completed/`

## Post-Completion

**Manual verification:**
- Test on Safari (pointer capture behaviour differs from Chrome)
- Test reduced-motion: globe should not auto-rotate when `prefers-reduced-motion: reduce` is set (consider adding that guard in a follow-up)
