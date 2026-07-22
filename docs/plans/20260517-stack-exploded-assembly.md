# Stack Page — Exploded Assembly Diagram

## Overview

Replace the current ringed planet 3D scene on `/stack` with an "Exploded Assembly Diagram" design. A low-poly icosahedron sits at the center as the "core system". Five flat PCB-like module prisms radiate outward from it — one per skill group — connected by hairline orange leader lines. The entrance animation assembles the diagram on mount; scroll turns the whole assembly like a turntable.

This design matches the project's "70s NASA × mechanical schematic" aesthetic: it feels like an engineering exploded-view drawing animated in 3D. Skills content stays in DOM panels (the lesson from all previous iterations — **3D is atmosphere, HTML is content**).

## Context (from discovery)

- **Project**: Next.js 16 / React 19 / TypeScript 5, Tailwind v4 with CSS custom properties
- **File to delete**: `components/stack/SolarStarField.tsx` (no longer used — no star field in this design)
- **File to rewrite**: `components/stack/StackScene.tsx`
- **Files unchanged**: `StackFallback.tsx`, `StackClient.tsx` (250vh sticky container), `app/stack/page.tsx`
- **Dependencies**: `@react-three/drei` already installed — `<Line>` component available for leader lines
- **Chip component**: `components/primitives/Chip.tsx` — `{ label: string }`, uses CSS vars

## Development Approach

- **Testing approach**: Visual verification only — no test runner in this project
- Complete each task fully before moving to next; `npm run build` must pass after each task
- No `<Html>` from `@react-three/drei` — hard constraint
- CSS transitions only for panel entrance animation

## Testing Strategy

- **No automated tests**: No jest/vitest installed. Verification is `npm run build` + manual browser check per task.

## Progress Tracking

- Mark completed items with `[x]` immediately when done
- Add newly discovered tasks with ➕ prefix
- Document issues/blockers with ⚠️ prefix

## Solution Overview

**Architecture:**
```
StackClient.tsx (unchanged — 250vh + sticky 100vh)
  └─ StackScene.tsx  ← REWRITTEN
       ├─ <div style="position:relative; width:100%; height:100%; background: moodBg">
       │    ├─ <Canvas style="position:absolute; inset:0">     ← atmosphere only
       │    │    ├─ ambientLight + pointLight
       │    │    ├─ <group ref={sceneGroupRef}>                ← scroll-rotated
       │    │    │    ├─ Icosahedron (core)
       │    │    │    ├─ 5× Module prisms (ref array)
       │    │    │    └─ 5× <Line> leader lines
       │    │    └─ ScrollRotator (useFrame component)
       │    └─ <div style="position:absolute; inset:0">        ← DOM overlay
       │         ├─ Row 1 grid: Cloud | AI & ML (2×) | Languages
       │         ├─ Row 2 grid: Backend | Frontend
       │         └─ Certs strip (centered, below)
```

**Key decisions:**
- `activeIndex` ref (not state) bridges DOM hover ↔ Three.js emissive — no re-renders
- Module entrance: clock-based (`elapsedRef`) drives lerp progress per module, staggered by index
- Leader lines: point array `[[0,0,0], modulePos]` — progress animates second point from [0,0,0] outward
- `useReducedMotion()`: sets all progress to 1.0 immediately on first frame
- Icosahedron core: separate `coreScaleRef` lerps 0→1 in first 0.3s

## Technical Details

**Module positions (final world-space):**
```
AI & ML:          [-0.5,  0.4, 0]
Cloud & DevOps:   [-3.5,  1.8, 0]
Languages:        [ 3.2,  1.6, 0]
Backend:          [-3.0, -1.8, 0]
Frontend & Mobile:[ 2.8, -1.6, 0]
```

**Module geometry:** `BoxGeometry(1.2, 0.06, 0.7)` — flat PCB prism  
**Module material:** `color="#2A2E38"`, `emissive="#C8551B"`, `emissiveIntensity=0.05` (lerps to 0.5 on hover)  
**Core geometry:** `icosahedronGeometry args={[0.6, 1]}` — low-poly, ~20 faces  
**Core materials:** two meshes — solid (`color="#1A1E28"`, `emissive="#C8551B"`, `emissiveIntensity=0.3`) + wireframe overlay (`wireframe=true`, `color="#C8551B"`, `opacity=0.4`)  
**Leader lines:** drei `<Line>` — `points={[[0,0,0], modulePos]}`, `color="#C8551B"`, `lineWidth={0.8}`, `opacity={0.4}`, `transparent`

**Entrance timing (clock-based, useFrame):**
```
t < 0.3s  → coreScaleRef lerps 0→1
t > 0.2s  → module[i] progress lerps 0→1, stagger = i * 0.2s
t > 0.6s  → leader line[i] point lerps [0,0,0] → modulePos
HTML panels → CSS transition stagger via delay prop (0, 80, 160, 240, 320ms)
```

**Scroll rotation:** `sceneGroupRef.current.rotation.y = lerp(current, scrollY * 0.008, min(delta*3, 1))`  
Pauses when `activeIndex.current !== null`.

**Mood background colors:**
- midnight: `#16181C`
- blueprint: `#0F2540`
- daylight: `#F1E9D6`

**Panel grid (DOM):**
```
Row 1 (3-col grid):  [Cloud & DevOps] [AI & ML — gridColumn:1/3] [Languages]
Row 2 (2-col grid):  [Backend]        [Frontend & Mobile]
Below:               [Certs strip — centered, amber border]
```

Wait — gridColumn:1/3 on AI&ML means it spans columns 1+2 in a 3-col grid. The visual order needs:
- Col 1 = Cloud, Col 2+3 = AI & ML is wrong. Correct:
- Col 1+2 = AI & ML (gridColumn:1/3), Col 3 = Languages, with Cloud in row below?

Re-reading brainstorm: "Row 1: Cloud & DevOps (left) | AI & ML 2×-width (center) | Languages (right)"
This means: Cloud=col1, AI&ML spans col2+col3... but that's only 4 columns. 

Correct interpretation for 3-col grid where AI&ML is 2× width:
Use 4-col grid: Cloud(col1) | AI&ML(col2+col3) | Languages(col4)
OR: AI&ML uses gridColumn:'2/4' in a 4-col grid.

Simplest: use a 4-column grid with `grid-template-columns: 1fr 1fr 1fr 1fr`:
- Cloud: col 1
- AI & ML: col 2-3 (gridColumn: '2/4')  
- Languages: col 4

Row 2 in the same 4-col grid:
- Backend: col 1-2 (gridColumn: '1/3')
- Frontend: col 3-4 (gridColumn: '3/5')

This gives symmetric layout matching the 3D module positions.

**Panel style (mood-adaptive):**
- `background: var(--paper-2)`
- `border: var(--border-hairline-width) solid var(--ink-2)`
- `borderRadius: var(--radius-1)`
- `padding: 14px 16px`
- `position: relative` (for corner ticks)
- Header: `var(--font-mono)`, `fontSize: 10px`, `color: var(--ink-2)`, index + ` · ` + label

## What Goes Where

**Implementation Steps** — code changes  
**Post-Completion** — manual browser verification

## Implementation Steps

### Task 1: Delete SolarStarField and rewrite StackScene — 3D core + modules

**Files:**
- Delete: `components/stack/SolarStarField.tsx`
- Modify: `components/stack/StackScene.tsx`

- [ ] grep to confirm `SolarStarField` is only imported by `StackScene.tsx`
- [ ] delete `components/stack/SolarStarField.tsx`
- [ ] replace entire `StackScene.tsx` — add `useMood()`, `useReducedMotion()` hooks (copy from current file before overwrite)
- [ ] add mood-background wrapper `<div>` with `background` set from mood lookup
- [ ] add `<Canvas camera={{ fov: 55, position: [0, 0, 14] }} style={{ position:'absolute', inset:0 }}>`
- [ ] add `<ambientLight intensity={0.3} />` and `<pointLight position={[5, 5, 5]} intensity={0.8} />`
- [ ] add `<group ref={sceneGroupRef}>` containing the whole assembly
- [ ] add `ScrollRotator` component (reads `sceneGroupRef`, `activeIndex`, `reducedMotion` — same pattern as old StackScene)
- [ ] add icosahedron core: two meshes (solid + wireframe), `coreScaleRef` driven by useFrame entrance
- [ ] add 5 module prisms: `boxGeometry args={[1.2, 0.06, 0.7]}`, `meshStandardMaterial`, position lerped from [0,0,0] to final via `moduleProgressRef[i]`
- [ ] add 5 `<Line>` leader lines: points computed from `moduleProgressRef[i]` (second point lerps outward)
- [ ] add `moduleMatRefs` array — useFrame lerps emissiveIntensity based on `activeIndex.current`
- [ ] add entrance clock logic in useFrame: `elapsedRef.current += delta`, drive all progress refs
- [ ] `useReducedMotion()` check: if true, set all progress refs to 1.0 on first frame
- [ ] run `npm run build` — zero TypeScript errors before Task 2

### Task 2: Add HTML skill panel overlay

**Files:**
- Modify: `components/stack/StackScene.tsx`

- [ ] define `MODULES` constant (5 entries: index, label, isPrimary, items, panelDelay)
- [ ] define `CERTS` constant (3 entries: cert, year)
- [ ] add `const [visible, setVisible] = useState(false)` + `useEffect(() => setVisible(true), [])`
- [ ] add `activeIndex` ref, wire to DOM panels via `onMouseEnter`/`onMouseLeave`
- [ ] add overlay `<div style={{ position:'absolute', inset:0, pointerEvents:'none', padding:'40px 48px', display:'flex', flexDirection:'column', gap:'10px' }}>`
- [ ] Row 1: 4-col grid — Cloud(col1), AI&ML(col2-3), Languages(col4)
- [ ] Row 2: 4-col grid — Backend(col1-2), Frontend(col3-4)
- [ ] each panel: `position:'relative'`, `background:'var(--paper-2)'`, `border: 'var(--border-hairline-width) solid var(--ink-2)'`, `padding:'14px 16px'`, `borderRadius:'var(--radius-1)'`, `pointerEvents:'auto'`
- [ ] entrance animation per panel: `opacity: visible?1:0`, `transform: visible?'none':'translateY(-12px)'`, `transition: \`opacity 0.4s ease-out ${delay}ms, transform 0.4s ease-out ${delay}ms\``
- [ ] reduced motion: `transitionDuration: '0ms'` when `useReducedMotion()` returns true
- [ ] add 4 corner tick `<span>` per panel (same pattern as ringed planet — TL/TR/BL/BR, `6×6px`, `rgba` of `var(--ink)` at 30%)
- [ ] panel header: mono `10px`, `var(--ink-2)`, index + ` · ` + label; `◈` in `var(--orange)` for isPrimary
- [ ] chips: `<Chip label={item} />` wrapped in flex row with gap
- [ ] Certs strip: centered below row 2, amber `border-color:#C8904A`, `≡ CERT` + `VERIFIED · YEAR` list
- [ ] run `npm run build` — zero TypeScript errors

### Task 3: Verify acceptance criteria

- [ ] `npm run dev` → open `http://localhost:3000/stack`
- [ ] entrance animation plays: core appears → modules eject → lines draw in → panels fade up
- [ ] all 5 skill panels visible with readable chip content
- [ ] AI & ML panel is 2× wider in row 1
- [ ] hover a panel → corresponding 3D module glows brighter (orange emissive)
- [ ] scroll rotates the 3D assembly (turntable); rotation pauses while panel is hovered
- [ ] switch to Daylight mood → background becomes cream, panels adapt via CSS vars
- [ ] switch to Blueprint mood → dark navy background, panels adapt
- [ ] resize < 640px → StackFallback renders (no canvas)
- [ ] DevTools → prefers-reduced-motion: reduce → everything appears instantly, no animation
- [ ] no console errors or React warnings
- [ ] `npm run build` passes with zero TypeScript errors

### Task 4: [Final] Cleanup and plan completion

**Files:**
- Move: `docs/plans/20260517-stack-exploded-assembly.md` → `docs/plans/completed/`

- [ ] confirm no dead imports remain in `StackScene.tsx`
- [ ] `mkdir -p docs/plans/completed` and move this plan file

## Post-Completion

**Manual visual verification:**
- Check composition at 1280px, 1440px, 1920px viewport widths
- Verify leader lines visually connect core to module prism positions
- Check entrance animation timing feels snappy but not jarring (total ~1.2s)
- Verify `backdrop-filter` not needed (panels use opaque `var(--paper-2)` — no blur required here)
- Check panel legibility in all three mood themes
