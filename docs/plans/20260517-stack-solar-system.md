# Stack Page — Solar System Redesign

## Overview

Replace the 3D floating schematic planes on `/stack` with a solar system scene. Each skill group becomes an orbiting planet. The camera sits near the ecliptic plane (inside the system), giving planets scale and presence. Hover a planet to bloom its chip-moons outward. Scroll rotates the entire system to reveal different planets.

**Problem it solves:** The floating planes are visually strong but feel like a separate design language from the rest of the site. The solar system connects directly to the NeuralOrbit hero — hero is the map, Stack page is the territory.

**Key features:**
- Central orange sun pulsing with emissive light
- 5 planets orbiting at different radii/speeds, each a skill group
- Hover bloom: chips fan outward from planet on hover (only one planet at a time)
- 3 certification torus bodies on innermost orbit (fastest, amber/gold)
- Scroll rotates entire scene on Y axis — different planets drift into foreground
- Mood-aware: star color, background adapt; planet colors fixed (brand palette)
- `StackFallback`, `StackClient`, `app/stack/page.tsx` — all unchanged

**Integrates with:** existing `useMood()` pattern, `useReducedMotion()` hook, `dynamic()` import in StackClient, Chip primitive, design tokens in globals.css

---

## Context (from discovery)

- **Files to create:** `components/stack/SolarPlanet.tsx`, `components/stack/SolarSun.tsx`, `components/stack/CertBody.tsx`
- **Files to rewrite:** `components/stack/StackScene.tsx`
- **Files to delete:** `components/stack/StackPlane.tsx`, `components/stack/StackCertPanel.tsx`
- **Files unchanged:** `components/stack/StackFallback.tsx`, `components/stack/StackClient.tsx`, `app/stack/page.tsx`
- **Related patterns:**
  - `NeuralOrbit.tsx` — `useMood()`, `useReducedMotion()`, `useFrame`, drei `<Html>`, `THREE.BufferGeometry` stars
  - `StackPlane.tsx` — `hoveredRef` DOM-driven hover pattern, `bloomProgress` lerp in `useFrame`
  - `StackScene.tsx` — `<Canvas>` setup, scroll integration, scene group pattern
- **Dependencies:** `@react-three/fiber`, `@react-three/drei`, `three` — all installed. No new packages.

---

## Development Approach

- **Testing approach:** Regular — visual in browser + `npx tsc --noEmit` + `npm run build`
- Complete each task fully before moving to the next
- CSS: CSS custom properties only — no Tailwind arbitrary values
- `"use client"` only on components that need browser APIs (all Three.js components)
- Duplicate `useMood()` / `useReducedMotion()` locally in each file (avoids coupling)

---

## Progress Tracking

- Mark completed items with `[x]` immediately when done
- Add newly discovered tasks with ➕ prefix
- Document blockers with ⚠️ prefix

---

## Solution Overview

**Architecture:**

```
StackScene.tsx (rewrite)
  ├── StarField (BufferGeometry Points, ~200 stars, mood-aware color)
  ├── SolarSun (orange sphere + glow ring + pointLight, pulsing emissive)
  ├── ScrollRotator (reads window.scrollY → lerps group.rotation.y)
  └── <group> (scene root — rotated by scroll)
        ├── SolarPlanet × 5 (orbiting planets with hover bloom chips)
        └── CertBody × 3 (torus, innermost orbit r=1.2, amber)
```

**Scroll → rotation mapping:**
- `group.rotation.y = lerp(current, scrollY * 0.01, 0.06)` per frame
- Full 2π sweep at ~630px scroll
- Pauses when `activePlanetRef.current !== null` (any planet hovered)

**Planet bloom mechanic:**
- `activePlanetRef`: shared `useRef<number | null>` passed to all planets
- Each `SolarPlanet` checks `activePlanetRef.current === ownIndex` to know if it's active
- `bloomRef`: local `useRef<number>` (0→1), lerped in `useFrame` based on active state
- Each chip child `<group>` positioned at `[cos(angle) * chipRadius * bloom, sin(angle) * chipRadius * bloom, 0.1]`
- `distanceFactor={6}` on `<Html>` for consistent chip sizing

---

## Technical Details

### Planet data
```ts
{ label: "AI & ML",           color: "#4A90D9", radius: 0.75, orbitRadius: 2.2, speed:  1/25, displayIndex: "02", isPrimary: true  }
{ label: "CLOUD & DEVOPS",    color: "#7DE8E8", radius: 0.65, orbitRadius: 3.4, speed: -1/38, displayIndex: "03" }
{ label: "LANGUAGES",         color: "#E8C97A", radius: 0.60, orbitRadius: 4.4, speed:  1/55, displayIndex: "01" }
{ label: "BACKEND",           color: "#C88B3A", radius: 0.55, orbitRadius: 5.2, speed: -1/70, displayIndex: "04" }
{ label: "FRONTEND & MOBILE", color: "#9B59FF", radius: 0.50, orbitRadius: 6.2, speed:  1/90, displayIndex: "05" }
```

### Initial phases (spread planets around orbit on load)
```ts
AI_ML: 0, CLOUD: Math.PI * 0.4, LANGUAGES: Math.PI * 0.9,
BACKEND: Math.PI * 1.4, FRONTEND: Math.PI * 1.8
```

### SolarSun emissive pulse
```ts
// in useFrame:
const t = Math.sin(clock.getElapsedTime() * (Math.PI / 3)); // 6s period
mat.emissiveIntensity = 0.3 + (t * 0.5 + 0.5) * 0.5; // 0.3 → 0.8
// skip if reducedMotion (fixed at 0.5)
```

### StarField
- 200 stars, seeded random (seed 99), spread `x: ±30, y: ±15, z: ±30`
- `pointsMaterial size=0.05`
- Color: `daylight → #1B1814 opacity 0.25`, `midnight/blueprint → #E8F0FF opacity 0.7`
- Static geometry (scene rotation gives free parallax)

### CertBody orbit
- 3 tori at phases `0, 2π/3, 4π/3` on `r=1.2`
- Speed: `1/18` (fast inner orbit, ~18s full rotation)
- Hover: `+1.5Z` toward camera + `<Html>` label: `≡ CERT NAME` + `VERIFIED · YEAR`
- Hover DOM-driven via `<Html>` wrapper `onMouseEnter/Leave → hoveredRef`

### Reduced motion
- Planets at fixed positions (initial phases, no `phase += delta * speed`)
- No sun pulse (emissiveIntensity fixed at 0.5)
- No scroll rotation
- Hover bloom still works (user-triggered — not continuous motion)

---

## What Goes Where

**Implementation Steps** — code changes in this repo
**Post-Completion** — manual verification steps

---

## Implementation Steps

### Task 1: Create SolarSun component

**Files:**
- Create: `components/stack/SolarSun.tsx`

- [ ] `"use client"` — needs `useFrame`, `useRef`
- [ ] Copy `useMood()` + `useReducedMotion()` hooks (local, no coupling)
- [ ] Orange sphere: `<mesh>` with `<sphereGeometry args={[0.5, 32, 32]}` + `<meshStandardMaterial ref={matRef} color="#C8551B" emissive="#E07030" emissiveIntensity={0.5} />`
- [ ] Emissive pulse in `useFrame`: `matRef.current.emissiveIntensity = 0.3 + (sin(t * π/3) * 0.5 + 0.5) * 0.5` — skip if `reducedMotion`
- [ ] Glow ring: slightly larger `<mesh>` behind sphere (`<sphereGeometry args={[0.65, 16, 16]}`) with `<meshStandardMaterial color="#E07030" transparent opacity={0.08} side={THREE.BackSide} />`
- [ ] `<pointLight position={[0,0,0]} color="#E07030" intensity={1.2} />`
- [ ] Run `npx tsc --noEmit` — zero errors before Task 2

---

### Task 2: Create StarField component (inline in StackScene or separate)

**Files:**
- Create: `components/stack/SolarStarField.tsx`

- [ ] `"use client"` — needs `useMemo`, `useEffect`, mood awareness
- [ ] Props: `mood: Mood`
- [ ] Generate 200 star positions using seeded random (seed 99): `x ∈ [-30,30], y ∈ [-15,15], z ∈ [-30,30]` — use `Float32Array` for BufferAttribute
- [ ] `useMemo` on geometry (positions don't change)
- [ ] `pointsMaterial`: `size={0.05}`, color = `mood === "daylight" ? "#1B1814" : "#E8F0FF"`, `transparent`, `opacity={mood === "daylight" ? 0.25 : 0.7}`
- [ ] `<points>` with `<bufferGeometry>` + `<bufferAttribute attach="attributes-position" ... />`
- [ ] `useEffect` to update material color when mood changes (imperatively on `matRef.current`)
- [ ] Run `npx tsc --noEmit` — zero errors before Task 3

---

### Task 3: Create SolarPlanet component

**Files:**
- Create: `components/stack/SolarPlanet.tsx`

- [ ] `"use client"` — needs `useFrame`, `useRef`
- [ ] Props interface: `label`, `displayIndex`, `items: string[]`, `isPrimary`, `color`, `radius`, `orbitRadius`, `speed`, `initialPhase`, `planetIndex`, `activePlanetRef: React.MutableRefObject<number | null>`, `reducedMotion`
- [ ] Copy `useMood()` locally (for paper/ink HTML label colors)
- [ ] Orbit: `phaseRef = useRef(initialPhase)` — in `useFrame`: `phaseRef.current += delta * speed` (skip increment if `reducedMotion`). Planet group position: `[cos(phase) * orbitRadius, 0, sin(phase) * orbitRadius]`
- [ ] `bloomRef = useRef(0)` — lerped 0→1 when `activePlanetRef.current === planetIndex`, 1→0 otherwise
- [ ] Planet Z push: `groupRef.current.position.z` target = `sin(phase) * orbitRadius + (bloom * 2)` — actually push toward camera from current orbit pos: add `[0,0, bloom * 2]` in world space. Simpler: separate `zOffsetRef`, lerp 0→2 on bloom
- [ ] Planet emissive: lerps `0.05 → 0.45` based on bloom
- [ ] Chip positions: N = items.length. For each chip `i`, angle = `(i / N) * 2π`. Child `<group>` position: `[cos(angle) * (radius + 1.2) * bloom, sin(angle) * (radius + 1.2) * bloom, 0.1]`
- [ ] Each chip child: `<Html center distanceFactor={6}>` wrapping a div with `onMouseEnter/Leave` → sets `activePlanetRef.current = planetIndex / null`. Inside: orange dot + mono label text
- [ ] Planet label `<Html>` above planet (y offset = radius + 0.3): shows `displayIndex · LABEL` + item count, fades in with bloom (CSS opacity = bloom)
- [ ] Planet mesh: `<sphereGeometry args={[radius, 24, 24]}` + `<meshStandardMaterial ref={matRef} color={color} emissive={color} emissiveIntensity={0.05} />`
- [ ] Hover trigger: planet mesh itself uses `onPointerEnter/Leave` R3F events (mesh IS hittable — no `pointer-events: none` on the sphere, only on the orbit path). Sets `activePlanetRef.current`
- [ ] Run `npx tsc --noEmit` — zero errors before Task 4

---

### Task 4: Create CertBody component

**Files:**
- Create: `components/stack/CertBody.tsx`

- [ ] `"use client"` — needs `useFrame`, `useRef`
- [ ] Props: `cert: string`, `year: string`, `certIndex: number` (0,1,2), `reducedMotion: boolean`
- [ ] Copy `useMood()` locally
- [ ] Orbit phase: `phaseRef = useRef(certIndex * (2 * Math.PI / 3))` — increments `+= delta * (1/18)` per frame (skip if `reducedMotion`)
- [ ] Group position in `useFrame`: `[cos(phase) * 1.2, 0, sin(phase) * 1.2]`
- [ ] Torus mesh: `<torusGeometry args={[0.15, 0.05, 8, 16]}` + `<meshStandardMaterial color="#D89A2E" emissive="#D89A2E" emissiveIntensity={0.2} />`
- [ ] Tumble: in `useFrame`, `meshRef.current.rotation.x += delta * 0.4; meshRef.current.rotation.y += delta * 0.6` (skip if `reducedMotion`)
- [ ] `hoveredRef = useRef(false)` — DOM-driven via `<Html>` wrapper `onMouseEnter/Leave`
- [ ] Z push: lerp `zOffsetRef` 0→1.5 on hover
- [ ] `<Html>` label (visible only when hovered — CSS `opacity = hoveredRef lerp`): `≡ {cert}` + `VERIFIED · {year}` in mono
- [ ] Apply `zOffsetRef` to group Z position each frame
- [ ] Run `npx tsc --noEmit` — zero errors before Task 5

---

### Task 5: Rewrite StackScene

**Files:**
- Modify (full rewrite): `components/stack/StackScene.tsx`

- [ ] Remove all imports of `StackPlane`, `StackCertPanel`, `Grid`, `useThree`, `CameraController`, `SceneGroup`
- [ ] Import `SolarPlanet`, `SolarSun`, `SolarStarField`, `CertBody`
- [ ] Copy `useMood()` + `useReducedMotion()` locally
- [ ] Define `PLANETS` array with all 5 planet configs (color, radius, orbitRadius, speed, initialPhase, items, label, displayIndex, isPrimary)
- [ ] Define `CERTS` array: `[{ cert: "...", year: "2024" }, ...]`
- [ ] `activePlanetRef = useRef<number | null>(null)` — passed to all SolarPlanets
- [ ] `ScrollRotator` component inside Canvas: `useFrame` reads `window.scrollY`, lerps `groupRef.current.rotation.y` toward `scrollY * 0.01`; skip if `reducedMotion` OR `activePlanetRef.current !== null`
- [ ] `<Canvas camera={{ fov: 55, position: [0, 0.5, 14] }} gl={{ antialias: true }} style={{ width: "100%", height: "100%", background: paperColor }}`
- [ ] Inside Canvas: `<ambientLight intensity={ambientIntensity} />`, `<SolarSun />`, `<SolarStarField mood={mood} />`
- [ ] Scene `<group ref={sceneGroupRef}>`: mount all `<SolarPlanet>` instances + `<CertBody>` instances
- [ ] Run `npx tsc --noEmit` — zero errors before Task 6

---

### Task 6: Delete old files + verify build

**Files:**
- Delete: `components/stack/StackPlane.tsx`
- Delete: `components/stack/StackCertPanel.tsx`

- [ ] Delete `components/stack/StackPlane.tsx`
- [ ] Delete `components/stack/StackCertPanel.tsx`
- [ ] Run `npx tsc --noEmit` — confirm no dangling imports
- [ ] Run `npm run build` — clean build, zero errors

---

### Task 7: Visual verification

- [ ] Run `npm run dev`, open `/stack`
- [ ] Verify solar system loads: central orange sun, 5 planets orbiting, stars in background
- [ ] Verify scroll: scrolling rotates the system, different planets come to foreground
- [ ] Hover each planet: chips bloom outward in a fan, planet glows, label appears
- [ ] Verify only one planet blooms at a time (hovering second collapses first)
- [ ] Hover cert bodies (inner orbit): torus body moves forward, label appears with `≡` prefix
- [ ] Verify cert tori tumble on their axes while orbiting
- [ ] Switch moods (daylight/midnight/blueprint): star color + background adapts; planet colors fixed
- [ ] Enable macOS Reduce Motion: planets at fixed positions, no rotation, hover bloom still works
- [ ] Resize to ≤639px: `StackFallback` renders (flat schematic) — canvas not loaded
- [ ] Verify spec plate overlay (from page.tsx) still readable over solar system background
- [ ] Run `npm run build` — zero errors, zero warnings

---

### Task 8: [Final] Move plan

- [ ] Remove any `console.log` statements from all new/modified files
- [ ] Move this plan to `docs/plans/completed/20260517-stack-solar-system.md`

---

## Post-Completion

**Performance check:**
- Measure LCP on `/stack` — spec plate must be visible before canvas loads (unchanged from previous implementation)
- Test on mid-tier device (Chrome devtools 4× CPU throttle) — solar system should hold 60fps
- 5 planets + 3 cert bodies + 200 stars = moderate Three.js scene; should be fine but verify

**Tuning pass (optional):**
- Adjust `chipRadius` (currently `planet_radius + 1.2`) if chips overlap on smaller planets
- Adjust `distanceFactor` on `<Html>` if chips read too large/small at camera distance
- Planet initial phases may need tweaking so AI&ML is most prominent on load (facing camera)

**Mood check:**
- All three moods: star visibility, sun glow, chip legibility, cert label contrast
- Blueprint mood (navy): confirm star/planet contrast sufficient for WCAG AA
