# Stack Page — Mission Console Ringed Planet

## Overview

Replace the solar system 3D scene on `/stack` with a "Mission Console Viewing a Ringed Planet" design. The root cause failure of the solar system was using `<Html>` portals inside Three.js for content — refs don't trigger re-renders so opacity-driven labels were always invisible. The new architecture enforces a hard separation: **3D is atmosphere only, HTML is content**.

The 3D canvas renders a massive ringed planet (deep blue-violet) dominating the right half of the viewport, with amber flat disc ring, stars, and orange key light — pure geometry, zero `<Html>`. Skill panels are DOM elements absolutely positioned over the canvas, animated in on mount via CSS transitions.

## Context (from discovery)

- **Project**: Next.js 16 / React 19 / TypeScript 5, Tailwind v4 with CSS custom properties
- **Files to delete**: `SolarPlanet.tsx`, `CertBody.tsx`, `SolarSun.tsx` (all used `<Html>` for content)
- **File to rewrite**: `StackScene.tsx` — Canvas + inline planet/ring + DOM overlay
- **Files to keep unchanged**: `SolarStarField.tsx`, `StackFallback.tsx`, `StackClient.tsx`, `app/stack/page.tsx`
- **Chip component**: `components/primitives/Chip.tsx` — accepts `{ label: string }`, uses CSS vars (`--paper-2`, `--ink`, `--ink-2`)
- **Mood/motion hooks**: established pattern — `useMood()` (MutationObserver on `html[data-mood]`), `useReducedMotion()` (matchMedia)

## Development Approach

- **Testing approach**: Visual verification only — no test runner exists in this project (no jest/vitest in package.json). Each task verified by running `npm run build` + manual browser check.
- Complete each task fully before moving to the next
- No `<Html>` from `@react-three/drei` in the new scene — this is a hard constraint
- CSS transitions only for mount animation (no framer-motion, no GSAP)

## Testing Strategy

- **No automated tests**: No test runner installed. All verification is manual.
- **Build check**: `npm run build` after each task — zero TypeScript errors required before proceeding
- **Visual verification**: Manual browser check after each task (see Task 4 acceptance criteria)

## Progress Tracking

- Mark completed items with `[x]` immediately when done
- Add newly discovered tasks with ➕ prefix
- Document issues/blockers with ⚠️ prefix

## Solution Overview

**Architecture:**
```
StackClient.tsx (unchanged)
  └─ <div style="position:relative; height:250vh">
       └─ <div style="position:sticky; top:0; height:100vh; overflow:hidden">
            └─ StackScene.tsx  ← REWRITTEN
                 ├─ <div style="position:relative; width:100%; height:100%; background:#16181C">
                 │    ├─ <Canvas style="position:absolute; inset:0">   ← atmosphere only
                 │    │    ├─ ambientLight
                 │    │    ├─ pointLight [-6,4,6]
                 │    │    ├─ SolarStarField         ← reused
                 │    │    └─ <group position=[3.5,-0.5,0]>  ← co-rotates planet+ring
                 │    │         ├─ planet sphere mesh (rotation.y driven by useFrame)
                 │    │         └─ ring RingGeometry (rotation-x fixed, DoubleSide)
                 │    └─ <div style="position:absolute; inset:0">  ← DOM overlay
                 │         └─ 6× SkillPanel  (CSS grid, forced midnight colors)
```

**Key decisions:**
- Planet + ring wrapped in a shared `<group>` so ring co-rotates with planet axis
- Ring uses `THREE.RingGeometry` (flat disc), not `TorusGeometry` (O-ring hoop) — correct planetary ring appearance
- Panels are plain `<div>` elements with inline styles; `data-mood="midnight"` forced on overlay wrapper so `<Chip>` CSS vars render midnight-correct regardless of global mood
- Mount animation: `visible` useState + CSS transition; `useReducedMotion()` sets `transitionDuration: '0ms'` on all panels
- Canvas wrapper `div` has `background: #16181C` to prevent black flash before WebGL first render

## Technical Details

**Planet geometry:**
- Sphere: `radius=3, widthSegments=48, heightSegments=48`, inside `<group position={[3.5, -0.5, 0]}>`
- Material: `color=#4A5A8A, roughness=0.7, metalness=0.15, emissive=#2A3A6A, emissiveIntensity=0.08`
- Y rotation per frame: `group.rotation.y += delta * (Math.PI * 2 / 200)` — rotates both planet + ring together (skipped if reducedMotion)

**Ring geometry:**
- `RingGeometry`: `innerRadius=3.8, outerRadius=4.6, thetaSegments=64` — flat disc, not a torus
- Material: `color=#C8904A, roughness=0.4, metalness=0.3, emissive=#C8904A, emissiveIntensity=0.12, side=THREE.DoubleSide`
- Initial rotation: `rotation-x={Math.PI * 0.42}` (set in JSX, not animated separately)

**Lighting:**
- `<ambientLight intensity={0.25} />`
- `<pointLight position={[-6, 4, 6]} color="#E07030" intensity={1.4} distance={30} decay={2} />`

**Panel grid layout (6 panels, CSS grid on a 3-column base):**
```
Row 1: [AI & ML — gridColumn:'1/3'] [CLOUD & DEVOPS] [LANGUAGES]
Row 2: [BACKEND]                    [FRONTEND & MOBILE]  [CERTS — amber]
```
Grid: `display:grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; max-width: 680px`
AI & ML panel: `gridColumn: '1 / 3'`

**Mount animation (with reduced-motion support):**
- `const [visible, setVisible] = useState(false)` → `useEffect(() => setVisible(true), [])`
- `const reducedMotion = useReducedMotion()`
- Each panel transition duration: `reducedMotion ? '0ms' : '500ms'`
- Each panel: `opacity: visible ? 1 : 0`, `transform: visible ? 'none' : 'translateX(-24px)'`
- Delays (skipped when reducedMotion): 0, 80, 160, 240, 320, 400ms

**Chip forced midnight context:**
- Overlay wrapper: `<div data-mood="midnight" style={{ position: 'absolute', inset: 0, ... }}>`
- This ensures `--paper-2`, `--ink`, `--ink-2` resolve to midnight values for `<Chip>` regardless of global mood

**Corner ticks (inline spans, 4 per panel):**
- 4 absolute `<span>` elements (TL, TR, BL, BR), each `6×6px` with 2 border sides, `rgba(241,233,214,0.3)`

## What Goes Where

**Implementation Steps** — code changes in this codebase  
**Post-Completion** — manual visual verification in browser

## Implementation Steps

### Task 1: Rewrite StackScene.tsx — delete old imports, 3D canvas (planet + ring + stars)

**Files:**
- Modify: `components/stack/StackScene.tsx`
- Delete: `components/stack/SolarPlanet.tsx`
- Delete: `components/stack/CertBody.tsx`
- Delete: `components/stack/SolarSun.tsx`

- [x] grep to confirm `SolarPlanet`, `CertBody`, `SolarSun` are only imported by `StackScene.tsx`
- [x] delete `components/stack/SolarPlanet.tsx`, `CertBody.tsx`, `SolarSun.tsx`
- [x] replace entire `StackScene.tsx` content — removes all imports of deleted files atomically
- [x] add `useMood()` hook (copy pattern from current `StackScene.tsx` before overwrite)
- [x] add `useReducedMotion()` hook (copy pattern from current `StackScene.tsx` before overwrite)
- [x] add wrapper `<div style={{ position: 'relative', width: '100%', height: '100%', background: '#16181C' }}>`
- [x] add `<Canvas camera={{ fov: 50, position: [0, 0, 12] }} gl={{ antialias: true }} style={{ position: 'absolute', inset: 0 }}>`
- [x] add `<ambientLight intensity={0.25} />`
- [x] add `<pointLight position={[-6, 4, 6]} color="#E07030" intensity={1.4} distance={30} decay={2} />`
- [x] add `<SolarStarField mood={mood} />` (reused import, no changes to that file)
- [x] add `<group ref={groupRef} position={[3.5, -0.5, 0]}>` — both planet and ring inside
- [x] add planet mesh inside group: `<sphereGeometry args={[3, 48, 48]} />`
- [x] add ring mesh inside group: `<ringGeometry args={[3.8, 4.6, 64]} />`, `rotation-x={Math.PI * 0.42}`, `side={THREE.DoubleSide}`
- [x] add `useFrame` to rotate `groupRef.current.rotation.y += delta * (Math.PI * 2 / 200)` (skip if reducedMotion)
- [x] verify no `Html` import from `@react-three/drei` exists in the file
- [x] run `npm run build` — must pass with zero TypeScript errors before Task 2

### Task 2: Add HTML skill panel overlay to StackScene.tsx

**Files:**
- Modify: `components/stack/StackScene.tsx`

- [x] define `PANELS` constant: 6 entries with `{ label, index, isPrimary?, items, isCert? }`
- [x] define `CERTS` constant: 3 entries with `{ cert, year }`
- [x] add `const [visible, setVisible] = useState(false)` + `useEffect(() => setVisible(true), [])`
- [x] add overlay `<div data-mood="midnight" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', padding: '48px 40px' }}>` inside wrapper div, after Canvas
- [x] implement grid: `display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'12px', maxWidth:'680px'`
- [x] each panel div: `position:'relative'`, `background:'rgba(22,24,28,0.88)'`, `backdropFilter:'blur(8px)'`, `border:'1px solid rgba(241,233,214,0.12)'`, `padding:'16px 18px'`, `borderRadius:'2px'`, `pointerEvents:'auto'`
- [x] AI & ML panel: `gridColumn: '1 / 3'`
- [x] each panel: `opacity: visible ? 1 : 0`, `transform: visible ? 'none' : 'translateX(-24px)'`, `transition: \`opacity ${dur} ease-out ${delay}ms, transform ${dur} ease-out ${delay}ms\`` where `dur = reducedMotion ? '0ms' : '500ms'`
- [x] add 4 corner tick `<span>` elements per panel (TL: border-top+border-left, TR: border-top+border-right, BL: border-bottom+border-left, BR: border-bottom+border-right), each `6×6px`, `rgba(241,233,214,0.3)`
- [x] panel header: mono font, `fontSize:'10px'`, `letterSpacing:'0.12em'`, index + ` · ` + label; `◈` in orange for isPrimary; amber `#C8904A` accent for certs panel
- [x] skill panels: chip row using `<Chip label={item} />` from `@/components/primitives/Chip`
- [x] certs panel: list items `≡ CERT NAME` on one line + `VERIFIED · YEAR` in amber beneath, no Chip component
- [x] run `npm run build` — zero TypeScript errors required

### Task 3: Verify acceptance criteria

- [ ] `npm run build` completes with no TypeScript errors
- [ ] `npm run dev` — open `http://localhost:3000/stack`
- [ ] ringed planet visible on right half of viewport, flat disc ring tilted at ~42°
- [ ] planet and ring co-rotate (ring stays aligned with planet as it rotates)
- [ ] all 6 panels slide in from left on page load, staggered timing visible
- [ ] panels are readable — white text crisp on dark backdrop-blur background
- [ ] AI & ML panel is 2× wider than other panels in row 1
- [ ] hover over panels works (cursor pointer, `pointerEvents: auto`)
- [ ] switch mood to Daylight and Blueprint — star field color changes, panel backgrounds stay dark (forced midnight)
- [ ] chips inside panels render with dark background + light text (midnight mode forced correctly)
- [ ] resize to < 640px — StackFallback renders instead of 3D canvas
- [ ] open DevTools → Rendering → Emulate CSS `prefers-reduced-motion: reduce` — planet stops rotating, panels still appear (instantly, no transition)
- [ ] no console errors or React warnings

### Task 4: [Final] Cleanup and plan completion

**Files:**
- Move: `docs/plans/20260517-stack-ringed-planet.md` → `docs/plans/completed/`

- [ ] confirm no dead imports remain in `StackScene.tsx` or any other stack component
- [ ] `mkdir -p docs/plans/completed` and move this plan file there

## Post-Completion

**Manual visual verification:**
- Check planet crop on different viewport widths (1280px, 1440px, 1920px) — planet should always be partially cropped on right
- Verify `backdrop-filter: blur(8px)` renders in Chrome, Safari, Firefox latest
- Check panel legibility at the zone where panels overlap the planet's left edge (if any)
- Verify mount animation feels smooth and not jarring at 60fps
- Verify no WebGL black flash before first render (background `#16181C` should show immediately)
