# Stack Page — 3D Floating Schematic Planes

## Overview

Replace the current flat chip list at `/stack` with a fully 3D, scroll-driven Three.js scene. Each skill group is a floating schematic plane arranged in a fan layout above a receding grid. The camera descends through the scene as the user scrolls, revealing all groups and a separate certifications panel at the bottom.

**Problem it solves:** The current page is a flat list of chips — visually forgettable and indistinguishable from any other portfolio skills page. The redesign makes the stack feel like an engineering manifest viewed from inside a technical bay.

**Key features:**
- Scroll-driven camera (lerp Y descent through scene)
- 5 group planes in fan layout — AI & ML front-and-center (primary domain)
- Certifications as a separate tilted double-bordered panel (not chips)
- Spec plate HTML overlay (renders before 3D loads — no LCP penalty)
- Mobile fallback (< 640px): flat 2D schematic layout, no canvas
- Reduced-motion fallback: planes appear immediately, no drift, camera fixed

**Integrates with:** existing `useMood()` pattern, `useReducedMotion()` hook, `dynamic()` import pattern, `Chip` primitive, design tokens in `globals.css`

---

## Context (from discovery)

- **Files to create:** `components/stack/StackFallback.tsx`, `components/stack/StackPlane.tsx`, `components/stack/StackCertPanel.tsx`, `components/stack/StackScene.tsx`, `components/stack/StackClient.tsx`
- **Files to modify:** `app/stack/page.tsx`
- **Related patterns:**
  - `OrbitClient.tsx` — `dynamic(() => import(...), { ssr: false, loading: () => <Fallback /> })` pattern
  - `NeuralOrbit.tsx` — `useMood()` hook, `useReducedMotion()` hook, `useFrame`, drei `<Html>`
  - `app/page.tsx` — HTML overlay over canvas (HeroCopy over OrbitClient)
  - `StarBackground.tsx` — mood-aware canvas, `MutationObserver` pattern
- **Dependencies:** `@react-three/fiber`, `@react-three/drei`, `three` — all already installed
- **No new npm packages**

---

## Development Approach

- **Testing approach:** Regular — visual in browser + `npx tsc --noEmit` + `npm run build` (no unit test framework configured)
- Complete each task fully before moving to the next
- CSS: all inline styles using CSS custom properties — no Tailwind arbitrary values
- `"use client"` only on components that need browser APIs
- Mark placeholder copy with `// TODO:` comments where real content TBD

---

## Progress Tracking

- Mark completed items with `[x]` immediately when done
- Add newly discovered tasks with ➕ prefix
- Document blockers with ⚠️ prefix

---

## Solution Overview

**Architecture:**

```
app/stack/page.tsx
  ├── <SpecPlate />          HTML overlay, position: absolute, z-index 1
  │                          Renders before 3D loads — no LCP penalty
  └── <StackClient />        "use client" wrapper
        ├── mobile (<640px)  → <StackFallback /> (flat 2D schematic)
        └── desktop          → dynamic import → <StackScene />
              ├── <Canvas>   sticky canvas, 100vh, scroll-driven camera
              │    ├── Grid ground plane (schematic grid, ink-2, 15% opacity)
              │    ├── Ambient + Point lighting (mood-aware)
              │    ├── <StackPlane /> × 5 (group planes in fan layout)
              │    └── <StackCertPanel /> (tilted, double-bordered)
              └── scroll height div (250vh) controls camera range
```

**Scroll mechanism:**
- Outer div: `height: 250vh, position: relative`
- Canvas wrapper: `position: sticky, top: 0, height: 100vh`
- `useFrame` reads `window.scrollY` directly (no React state, no re-renders)
- Camera Y: `lerp(current, -scrollY * 0.012, 0.06)` — smooth descent

**Plane fan layout (top-down view):**
```
         CAMERA ↓ (18° pitch)

   [LANGUAGES]          [FRONTEND]
         \                  /
          \                /
       [AI & ML]                ← center, Z = +1.5 (closest)
          /                \
         /                  \
  [CLOUD & DEVOPS]      [BACKEND]


        [╔═ CERTIFICATIONS ═╗]  ← below all groups, Z-rotated 5°
```

---

## Technical Details

### Scene constants
```ts
CAMERA_FOV = 45
CAMERA_POSITION = [0, 4, 8]   // elevated ~18° looking down
CAMERA_ROTATION_X = -0.3      // ~18° tilt

PLANE_WIDTH = 5.5
PLANE_HEIGHT = 3.2

// Fan positions [x, y, z]
AI_ML:        [0,    0,  1.5]  // front-center
LANGUAGES:    [-3.5, 0,  0.5]  // front-left
FRONTEND:     [3.5,  0,  0.5]  // front-right
CLOUD:        [-3.2, 0, -1.5]  // back-left
BACKEND:      [3.2,  0, -1.5]  // back-right

CERT_PANEL:   [0, -3.5, 0]    // below groups, z-rot 0.087 (5°)
```

### Plane mesh
- Surface: `<meshStandardMaterial transparent opacity={0.85} color={paperColor} />`
- Border frame: 4 thin `<mesh>` box geometry edges (1px equivalent), ink-colored
- On hover: `position.z += 0.4` (lerp), border emissive `0 → 0.15` orange
- `<Html>` content: group header + dimension rule + `<Chip>` components

### useMood color mapping
```ts
paperColor:   daylight=#F1E9D6  midnight=#1E2127  blueprint=#143258
inkColor:     daylight=#1B1814  midnight=#F1E9D6  blueprint=#E8F0FF
borderEmissive: always #C8551B (orange) on hover
ambientIntensity: daylight=0.6  midnight=0.4  blueprint=0.5
```

### Enter animation
- Each plane starts at `y = -8`, animates to target Y over 600ms
- Stagger: `planeIndex * 80ms` delay
- Implemented in `useFrame` with elapsed time + index offset
- Reduced motion: skip animation, set to target position immediately

### Idle drift
- Scene group rotates on Y axis using delta-based rotation: `groupRef.current.rotation.y += delta * 0.08` (~80s full rotation, frame-rate independent)
- Paused under reduced-motion

### Hover trigger mechanism
- Hover is **DOM-driven** from the `<Html>` element — meshes keep `pointer-events: none` (avoids R3F raycaster conflicts with Html)
- `<Html>` wrapper div uses `onMouseEnter`/`onMouseLeave` → sets `hoveredRef.current = true/false` (a ref, not state, to avoid R3F re-render issues)
- `useFrame` reads `hoveredRef.current` to lerp mesh Z and border emissive intensity

### Camera control during scroll descent
- Camera controller in `useFrame` uses `camera.position.y` lerp AND `camera.lookAt(0, camera.position.y - 4, 0)` — camera always looks 4 units below its current position, maintaining consistent 18° pitch as it descends
- Reduced-motion: camera stays fixed at `[0, 4, 8]`, no scroll response
- Scroll target is `window.scrollY` (document-level scroll, not a container). Verify the app layout has no `overflow: hidden/auto` parent that would prevent window scroll

### drei `<Html>` + sticky canvas risk
- **Known risk:** drei `<Html>` portals are positioned relative to the canvas container. With `position: sticky` canvas, the portal div must match the sticky container dimensions exactly
- `<Html>` from drei correctly handles sticky containers when the canvas `style` has explicit `width: 100%; height: 100%` and the sticky wrapper has no `transform` applied
- **Verify in Task 7:** scroll slowly and confirm `<Html>` chip panels stay locked to their parent mesh position throughout scroll range. If drift occurs, add `portal={document.body}` prop to each `<Html>` as a fix

### Grid ground plane
- Use drei `<Grid>` component (not `<gridHelper>`) — it supports `opacity` and `transparent` directly as props
- `<Grid args={[40, 40]} cellColor={inkColor} sectionColor={inkColor} fadeDistance={25} fadeStrength={1} cellSize={1} sectionSize={3} />`
- Positioned at `y = -2.5`

---

## What Goes Where

**Implementation Steps** — code changes in this repo  
**Post-Completion** — manual verification steps

---

## Implementation Steps

### Task 1: Create StackFallback component

**Files:**
- Create: `components/stack/StackFallback.tsx`

- [ ] Create `components/stack/StackFallback.tsx` — stateless component (no hooks, no interactivity; used as dynamic() loading fallback and mobile render path)
- [ ] Render the flat schematic layout: spec plate block + numbered group sections + cert panel
- [ ] Spec plate: mono bordered block, `SYSTEM · SAIDEV LAKKAKULA · ENG-001`, `REVISION · 2026.05 · STATUS · OPERATIONAL`, `SUBSYSTEMS · 5 · TOTAL COMPONENTS · 28`
- [ ] Groups: numbered `01 · LANGUAGES` etc. with hairline rule + `<Chip>` components from existing primitive
- [ ] Cert panel: double-bordered box, `FIELD CERTIFICATIONS · 3` header, `≡` prefixed mono text lines (not chips)
- [ ] All styling via CSS custom properties only — no arbitrary values
- [ ] Run `npx tsc --noEmit` — zero errors before Task 2

---

### Task 2: Create StackPlane component

**Files:**
- Create: `components/stack/StackPlane.tsx`

- [ ] `"use client"` — needs `useFrame`, `useRef`, `useState` from R3F/React
- [ ] Props interface: `label: string`, `index: number`, `items: string[]`, `isPrimary?: boolean`, `position: [number, number, number]`, `rotation?: [number, number, number]`
- [ ] Import `useMood()` and `useReducedMotion()` patterns from NeuralOrbit (copy the hook, same implementation)
- [ ] Plane surface mesh: `<mesh>` with `<planeGeometry args={[5.5, 3.2]}` + `<meshStandardMaterial transparent opacity={0.85} color={paperColor} />`
- [ ] Border frame: 4 `<mesh>` children with `<boxGeometry>` for top/bottom/left/right edges, ink-colored material
- [ ] Hover state: `hoveredRef = useRef(false)` — set via `<Html>` wrapper `onMouseEnter`/`onMouseLeave` (DOM-driven, not R3F raycaster). `useFrame` reads ref to lerp mesh Z toward `hoveredRef.current ? position[2] + 0.4 : position[2]`
- [ ] Border emissive: `useFrame` lerps `emissiveIntensity` 0→0.15 when `hoveredRef.current`, 0.15→0 when false
- [ ] Enter animation: `useFrame` with `clock.getElapsedTime()` — before `enterDone`, lerp Y from -8 to `position[1]`; stagger via `index * 0.08` seconds offset; skip (set immediately) if `reducedMotion`
- [ ] `<Html>` content inside plane mesh: wrapper div with `onMouseEnter`/`onMouseLeave` hooks, group header (`01 · LANGUAGES` mono), item count, `<Chip>` components in flex-wrap, `distanceFactor={8}` on `<Html>` for consistent chip sizing
- [ ] `isPrimary` prop: renders `◈ PRIMARY SYSTEM` annotation in orange mono next to header
- [ ] `pointer-events: none` on all mesh elements; `pointer-events: auto` on `<Html>` wrapper div only
- [ ] Run `npx tsc --noEmit` — zero errors before Task 3

---

### Task 3: Create StackCertPanel component

**Files:**
- Create: `components/stack/StackCertPanel.tsx`

- [ ] `"use client"` — needs `useFrame`
- [ ] Props interface: `certs: string[]`, `position: [number, number, number]`
- [ ] Panel mesh: `<mesh rotation={[0, 0, 0.087]}` (5° Z tilt) with `<planeGeometry args={[6, 2.2]}` + translucent paper surface
- [ ] Double border frame: outer border (heavy, `--border-heavy-width` equivalent) + inner border offset by 4px — both ink-colored box geometry edges
- [ ] Enter animation: same `useFrame` lerp pattern as StackPlane, index = 5 (last, after all group planes)
- [ ] `<Html>` content: `FIELD CERTIFICATIONS · 3` header in orange mono + each cert as `≡ [CERT NAME]` in mono — no chips
- [ ] Hover: panel translates +0.3 toward camera (same lerp pattern)
- [ ] Run `npx tsc --noEmit` — zero errors before Task 4

---

### Task 4: Create StackScene component

**Files:**
- Create: `components/stack/StackScene.tsx`

- [ ] `"use client"` — Three.js scene root
- [ ] Import `Canvas`, `useFrame`, `useThree` from `@react-three/fiber`; `Html`, `Grid` from `@react-three/drei`
- [ ] Copy `useMood()` and `useReducedMotion()` hook implementations from NeuralOrbit into this file (duplication preferred over coupling)
- [ ] `<Canvas>` setup: `camera={{ fov: 45, position: [0, 4, 8] }}`, `style={{ width: '100%', height: '100%' }}`, `gl={{ alpha: true }}` for transparent background
- [ ] Camera controller component inside Canvas: reads `window.scrollY` in `useFrame`, lerps `camera.position.y = lerp(camera.position.y, 4 - scrollY * 0.012, 0.06)`, then calls `camera.lookAt(0, camera.position.y - 4, 0)` to maintain consistent 18° downward pitch during scroll. Fixed (no-op) under reduced-motion
- [ ] Verify scroll uses `window.scrollY` (document-level). Note: app layout.tsx must not have `overflow: hidden` on body/html — confirm before building
- [ ] Scene group with idle Y-axis drift: `groupRef.current.rotation.y += delta * 0.08` (frame-rate independent), skip if reduced-motion
- [ ] Grid ground plane: drei `<Grid args={[40, 40]} cellColor={inkColor} sectionColor={inkColor} fadeDistance={25} fadeStrength={1} />` at `position={[0, -2.5, 0]}` — supports opacity natively
- [ ] Ambient light: mood-aware intensity (daylight 0.6, midnight 0.4, blueprint 0.5), `color={paperColor}`
- [ ] Point light: `position={[4, 6, 4]}`, `color="#E07030"`, `intensity={0.8}`
- [ ] Mount all 5 `<StackPlane>` components at their fan positions (constants defined at top of file)
- [ ] Mount `<StackCertPanel>` at `[0, -3.5, 0]`
- [ ] Define `GROUPS` data array (same content as current `app/stack/page.tsx` GROUPS, minus CERTIFICATIONS)
- [ ] Define `CERTS` array for StackCertPanel
- [ ] Run `npx tsc --noEmit` — zero errors before Task 5

---

### Task 5: Create StackClient wrapper

**Files:**
- Create: `components/stack/StackClient.tsx`

- [ ] `"use client"` directive
- [ ] Mobile detection: `const [isMobile, setIsMobile] = useState(false)` — `useEffect` reads `window.innerWidth < 640`, add resize listener, cleanup on unmount
- [ ] `const StackScene = dynamic(() => import('./StackScene'), { ssr: false, loading: () => <StackFallback /> })`
- [ ] Return `<StackFallback />` when `isMobile`, else `<StackScene />`
- [ ] Wrapper div: `position: relative; height: 250vh` — provides scroll height for camera traversal
- [ ] Inner sticky div: `position: sticky; top: 0; height: 100vh; overflow: hidden` — holds the canvas
- [ ] Run `npx tsc --noEmit` — zero errors before Task 6

---

### Task 6: Rewire app/stack/page.tsx

**Files:**
- Modify: `app/stack/page.tsx`

- [ ] Remove current `GROUPS` data, `Chip` import, and all existing JSX
- [ ] Import `StackClient` from `@/components/stack/StackClient`
- [ ] Spec plate: render as `position: absolute, top: calc(48px + var(--space-6)), left: var(--margin-desk), z-index: 1` — HTML overlay outside the canvas
- [ ] Spec plate content: eyebrow `FIG. 05 · PARTS MANIFEST`, bordered box with `SYSTEM · SAIDEV LAKKAKULA · ENG-001`, `REVISION · 2026.05 · STATUS · OPERATIONAL`, `SUBSYSTEMS · 5 · TOTAL COMPONENTS · 28` — all mono, all CSS custom properties
- [ ] FIG corner label: top-right, same pattern as hero corner label (`position: absolute`, mono, orange-muted)
- [ ] Page root: `position: relative; min-height: 100vh` — anchors the absolute spec plate
- [ ] `<StackClient />` renders below/behind the spec plate (z-index 0)
- [ ] Run `npx tsc --noEmit` — zero errors
- [ ] Run `npm run build` — clean build

---

### Task 7: Visual verification

- [ ] Run `npm run dev`, open `/stack` in browser
- [ ] Verify spec plate renders immediately before 3D loads (visible during canvas lazy-load)
- [ ] Verify all 5 group planes appear in fan layout, AI & ML front-and-center
- [ ] Verify enter animation — planes fly up with stagger on page load
- [ ] Verify scroll-driven camera — scrolling descends through the scene smoothly, pitch stays consistent throughout
- [ ] Verify `<Html>` chip panels stay locked to their parent mesh positions while scrolling (no drift/lag). If drift occurs: add `portal={document.body}` prop to each `<Html>` as fix
- [ ] Verify idle Y-axis drift (subtle — barely perceptible over ~80s)
- [ ] Verify hover on each plane — forward translation + orange emissive glow (triggered by mouse entering `<Html>` area)
- [ ] Verify certifications panel — tilted, double-bordered, `≡` prefixed text, no chips
- [ ] Switch moods (daylight / midnight / blueprint) — verify plane colors, lighting, chip colors adapt
- [ ] Enable macOS "Reduce Motion" — verify no enter animation, no drift, camera fixed at top
- [ ] Resize to ≤639px — verify StackFallback renders (flat schematic, no canvas)
- [ ] Verify spec plate readable on all three moods
- [ ] Run `npm run build` — zero TypeScript errors, zero warnings

---

### Task 8: [Final] Tidy and move plan

- [ ] Remove any `console.log` statements from all new files
- [ ] Ensure `// TODO:` comments mark any placeholder content for real copy
- [ ] Move this plan to `docs/plans/completed/20260517-stack-3d-schematic-planes.md`

---

## Post-Completion

**Content pass:**
- Replace `SAIDEV LAKKAKULA · ENG-001` spec plate with real engineer ID if desired
- Verify GROUPS data matches current real stack (content in StackScene.tsx)
- Verify cert names are accurate and up to date

**Performance check:**
- Measure LCP on `/stack` — spec plate must be visible before canvas loads
- Check on real mobile device (not just devtools resize) — StackFallback should render
- Test on mid-tier Android (Chrome devtools CPU throttle 4×) — 60fps in 3D scene

**Mood check:**
- Toggle all three moods and verify plane materials, lighting, chip colors, cert panel all read correctly
- Blueprint mood: navy background — verify plane opacity doesn't make content unreadable
