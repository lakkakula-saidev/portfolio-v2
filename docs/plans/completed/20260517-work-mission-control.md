# Work Page — "Mission Control" 3D Split Layout

## Overview

Replace the current flat `/work` page with a split-screen "Mission Control" layout. Left 45% is a slim interactive text rail. Right 55% is a Three.js canvas showing project/role nodes as glowing 3D panels floating in space, connected by orange circuit lines over a slowly rotating dot-grid backdrop.

**The key interaction:** hovering a row in the left rail highlights the corresponding 3D card on the right (it flies toward the camera and glows brighter). Hovering a 3D card highlights the left row. This bidirectional link is what makes it awe-striking — the two panels feel like one system.

**Integrates with:** existing Three.js stack (already loaded for hero — no new npm packages), design tokens in `globals.css`, existing `RailRow`/`LivePill` primitives, `OrbitFallback` for the SSR boundary.

---

## Context (from discovery)

- **Files to change:** `app/work/page.tsx`, `components/primitives/RailRow.tsx`
- **Files to create:** `components/work/WorkScene.tsx`, `components/work/WorkRail.tsx`, `components/work/WorkCanvas.tsx`, `lib/work-nodes.ts`
- **Existing pattern to follow:** `components/Hero/OrbitClient.tsx` (dynamic import + fallback), `components/Hero/NeuralOrbit.tsx` (canvas structure, useFrame lerp, Html overlay from drei)
- **Dependencies:** `@react-three/fiber`, `@react-three/drei`, `three` — all already installed
- **Tokens in play:** `--orange` (#C8551B), `--paper-2`, `--ink-2`, `--font-mono`, `--fs-mono-label`

---

## Development Approach

- **Testing approach:** Regular (visual — no unit test framework configured; verification is `npm run build` + browser)
- Complete each task fully before moving to the next
- No new npm packages
- `"use client"` only on components that use hooks or browser APIs
- All animation via `transform`/`opacity` + `useFrame` lerp — never layout properties
- Keep `app/work/page.tsx` as a server component (metadata export); push interactivity into child client components
- Mark placeholder content with `// TODO` comments for user to fill in

---

## Progress Tracking

- Mark completed items with `[x]` immediately when done
- Add newly discovered tasks with ➕ prefix
- Document issues/blockers with ⚠️ prefix

---

## Solution Overview

**Six artifacts, built in dependency order:**

1. `lib/work-nodes.ts` — shared data (WorkNode[] array + TypeScript interface). Single source of truth consumed by both the text rail and the 3D canvas.
2. `components/work/WorkRail.tsx` — left-side interactive text rail (client). Hover fires `onHover(id)`. Active row gets orange left-border + 4px text shift.
3. `components/work/WorkScene.tsx` — Three.js scene (client). Receives `activeId` + `onHover`. Renders cards, grid, circuit lines.
4. `components/work/WorkCanvas.tsx` — thin SSR boundary wrapper: `dynamic(() => import('./WorkScene'), { ssr: false })` + `<OrbitFallback />`.
5. `app/work/page.tsx` — rewired: CSS grid split, shared `activeId` state in a new `"use client"` wrapper, wires WorkRail ↔ WorkCanvas.
6. Polish pass — lerp quality, reduced-motion, mobile stacking, TypeScript clean build.

**Key design decisions:**
- `activeId` state lives in a thin `WorkPageClient` wrapper component inside `page.tsx`, so the page file can keep its `export const metadata` (server component requirement).
- 3D node positions are hand-laid constants in `work-nodes.ts` for visual balance — no procedural layout algorithm (YAGNI).
- Circuit lines connect each project node back to its parent role node using a `roleId` field on WorkNode.
- The background grid uses a `Points` geometry (20×20 sparse dots on XZ plane), not a shader — simpler and matches project patterns.

---

## Technical Details

### WorkNode interface

```ts
export interface WorkNode {
  id: string;                // stable kebab slug, used as React key + activeId
  type: "role" | "project";
  year: string;              // "2023 →" for live, "2023" for closed, "2023–2024" for range
  title: string;
  company?: string;
  summary: string;           // one declarative sentence
  stack: string[];
  href?: string;             // /work/[slug] if deep-dive exists
  isLive?: boolean;          // renders LivePill
  roleId?: string;           // for projects: parent role's id → circuit line target
  // 3D
  position: [number, number, number];
  color: string;             // domain accent color (matches hero palette)
}
```

### Domain color map (matches NeuralOrbit NODES)

| category | color   | note               |
|----------|---------|--------------------|
| ai       | #4A90D9 | Earth blue         |
| cloud    | #7DE8E8 | Uranus teal        |
| backend  | #C88B3A | Jupiter amber      |
| frontend | #9B59FF | deep violet        |
| data     | #E8C97A | Saturn gold        |
| infra    | #C8551B | orange (same as sun) |

### 3D card geometry

```
BoxGeometry: [2.4, 1.4, 0.04]    — thin display panel
Material: MeshStandardMaterial
  color: #1E2127 (paper-2 midnight)
  emissive: node.color
  emissiveIntensity: 0.05 (resting) → 0.4 (active)  lerp factor 0.08
  roughness: 0.6, metalness: 0.1
Border: EdgesGeometry + LineSegments
  color: node.color
  opacity: 0.3 (resting) → 0.8 (active)             lerp factor 0.08
Z position: 0 (resting) → 0.6 (active)              lerp factor 0.08
Html overlay: drei <Html center distanceFactor={8}>
  title: 9px mono, node.color
  year:  8px mono, ink-2
```

### Background grid

```
Points geometry: 21×21 = 441 points, spacing 0.8, on XZ plane (y=0)
PointsMaterial: color #C9C0AC (ink-2), size 0.025, opacity 0.15
Rotation: group.rotation.y += 0.0007 per frame (~90s full revolution)
```

### Circuit lines

```
drei <Line> from project.position → parent role.position
color: #C8551B (orange)
opacity: 0.2 (resting) → 0.5 (active)
lineWidth: 0.5
```

### Split layout CSS

```
Desktop (≥640px):
  display: grid
  grid-template-columns: 45fr 55fr
  min-height: 100vh

Mobile (<640px):
  display: flex; flex-direction: column
  canvas: height 340px, flex-shrink 0
  rail: order 1 (top), canvas: order 2 (bottom)
```

### Camera

```
position: [0, 2.5, 8]
fov: 52
No OrbitControls — fixed camera, no user panning
```

---

## What Goes Where

**Implementation Steps** — all code changes in this repo  
**Post-Completion** — manual content + browser verification

---

## Implementation Steps

### Task 1: Define WorkNode data and types

**Files:**
- Create: `lib/work-nodes.ts`

- [ ] Define and export `WorkNode` interface with all fields (id, type, year, title, company, summary, stack, href, isLive, roleId, position, color)
- [ ] Define `WORK_NODES: WorkNode[]` array with all 3 roles + 5 projects from current `page.tsx`
- [ ] Assign hand-laid `position` values for visual balance in 3D space:
  - Roles: spread across left column of canvas (x: -2.5 to -1.5, y: 1.5 to -1.5)
  - Projects: spread across right column (x: 0.5 to 2.5, y: 2 to -2)
- [ ] Assign `color` per domain: AI→#4A90D9, cloud→#7DE8E8, backend→#C88B3A, frontend→#9B59FF, data→#E8C97A
- [ ] Add `roleId` to each project pointing to its parent role's `id`
- [ ] Mark all `summary` fields with `// TODO: replace with real outcome sentence`
- [ ] Run `npm run build` — verify no TypeScript errors before Task 2

---

### Task 2: Build WorkRail (interactive text rail)

**Files:**
- Create: `components/work/WorkRail.tsx`

- [ ] `"use client"` directive
- [ ] Accept props: `nodes: WorkNode[]`, `activeId: string | null`, `onHover: (id: string | null) => void`
- [ ] Render two sections: EMPLOYMENT (type==="role") and SELECTED PROJECTS (type==="project"), each with a mono section header + hairline rule matching current page style
- [ ] For each node, render a row: year column (120px, mono, ink-2) + body column (title, company, summary, stack chips)
- [ ] Render `<LivePill />` in year column when `isLive === true`
- [ ] Wrap title in `<a>` when `href` exists; hover: paddingLeft 4px + orange underline (220ms, existing RailRow pattern)
- [ ] On `onMouseEnter` of each row: call `onHover(node.id)`; on `onMouseLeave`: call `onHover(null)`
- [ ] Active row style: add `border-left: 1.5px solid var(--orange)` + `padding-left: 8px` transition (200ms)
- [ ] Stack line: mono UPPERCASE chips matching current `STACK · X · Y` format
- [ ] Run `npm run build` — no TS errors before Task 3

---

### Task 3: Build WorkScene (Three.js canvas scene)

**Files:**
- Create: `components/work/WorkScene.tsx`

- [ ] `"use client"` directive; import Canvas, useFrame from @react-three/fiber; Html, Line from @react-three/drei; THREE from three
- [ ] Accept props: `nodes: WorkNode[]`, `activeId: string | null`, `onHover: (id: string | null) => void`
- [ ] Implement `BackgroundGrid` sub-component:
  - Create 21×21 Points geometry (441 points, 0.8 spacing on XZ plane, y=−1.5)
  - PointsMaterial: color #C9C0AC, size 0.025, opacity 0.15, transparent, depthWrite false
  - Wrap in `<group>` ref; useFrame: `ref.current.rotation.y += 0.0007`
- [ ] Implement `WorkCard` sub-component accepting `node`, `isActive`, `onHover`:
  - BoxGeometry [2.4, 1.4, 0.04], MeshStandardMaterial (dark bg, emissive = node.color)
  - useRef for mesh + edgesMesh + lineMat; useFrame lerps: emissiveIntensity, edgeOpacity, position.z
  - EdgesGeometry + LineSegments for glowing border
  - drei `<Html center distanceFactor={8}>`: title (9px mono, node.color) + year (8px mono, #C9C0AC)
  - `onPointerEnter`: cursor pointer + `onHover(node.id)`; `onPointerLeave`: `onHover(null)`
- [ ] Implement circuit `<Line>` connections:
  - For each node where `roleId` exists, draw a Line from node.position to parent role's position
  - Color: #C8551B; lineWidth: 0.5; opacity changes with activeId (0.2 resting, 0.5 active)
  - Use a `CircuitLines` sub-component accepting nodes + activeId
- [ ] Assemble `WorkSceneInner` with lights (ambient 0.4, point [0,5,2] intensity 0.8):
  - `<BackgroundGrid />`, `<CircuitLines />`, all `<WorkCard />` nodes
- [ ] Export default `WorkScene` wrapping in `<Canvas camera={{ position:[0,2.5,8], fov:52 }} style={{ background:'transparent' }} dpr={[1,1.5]} gl={{ antialias:true, alpha:true }}`
- [ ] Run `npm run build` — no TS errors before Task 4

---

### Task 4: Build WorkCanvas (SSR boundary wrapper)

**Files:**
- Create: `components/work/WorkCanvas.tsx`

- [ ] `"use client"` directive
- [ ] `dynamic(() => import('./WorkScene'), { ssr: false, loading: () => <OrbitFallback /> })`
- [ ] Import `OrbitFallback` from `@/components/Hero/OrbitFallback` (reuse existing)
- [ ] Export default `WorkCanvas` passing through all props (`nodes`, `activeId`, `onHover`)
- [ ] Run `npm run build` — no TS errors before Task 5

---

### Task 5: Rewire app/work/page.tsx with split layout

**Files:**
- Modify: `app/work/page.tsx`
- Create: `components/work/WorkPageClient.tsx` (thin client wrapper for shared state)

- [ ] Create `components/work/WorkPageClient.tsx` as `"use client"`:
  - `useState<string | null>(null)` for `activeId`
  - Renders the split CSS grid layout
  - Left cell: `<WorkRail nodes={WORK_NODES} activeId={activeId} onHover={setActiveId} />`
  - Right cell: `<WorkCanvas nodes={WORK_NODES} activeId={activeId} onHover={setActiveId} />`
  - Mobile: flex-col, canvas below (order 2, height 340px)
- [ ] In `app/work/page.tsx` (server component, keeps `export const metadata`):
  - Remove all ROLES/PROJECTS arrays (now in `lib/work-nodes.ts`)
  - Remove ScrollDot, WorkCallout imports
  - Keep page wrapper div with `position: relative`, corner FIG label, page header (TRACK RECORD / h1)
  - Render `<WorkPageClient />` below the page header
- [ ] Verify corner FIG label still positions correctly with new layout (adjust `top` if needed)
- [ ] Run `npm run build` — no TS errors before Task 6

---

### Task 6: Polish — animations, reduced-motion, mobile

**Files:**
- Modify: `components/work/WorkScene.tsx`
- Modify: `components/work/WorkCanvas.tsx`
- Modify: `components/work/WorkRail.tsx`

- [ ] In `WorkScene.tsx`: add `useReducedMotion` hook (same pattern as `NeuralOrbit.tsx` — `window.matchMedia`):
  - When reduced: stop grid rotation (`rotation.y` stays fixed)
  - When reduced: disable all lerp animations (snap to resting state immediately)
  - When reduced: hide `BackgroundGrid` entirely (set visible false)
- [ ] In `WorkScene.tsx`: ensure `onPointerEnter`/`onPointerLeave` on Canvas sets `document.body.style.cursor`
- [ ] In `WorkCanvas.tsx`: ensure the canvas wrapper div has `height: 100%` on desktop, `height: 340px` on mobile (via inline style or class)
- [ ] In `WorkRail.tsx`: verify active-row left-border transition uses `var(--dur-fast)` (200ms) and `var(--ease-out)` — no hardcoded values
- [ ] Run `npm run build` — clean TypeScript
- [ ] Run `npm run dev`, open `/work`, manually verify:
  - Split layout renders correctly on desktop (≥640px)
  - Hovering a rail row highlights the correct 3D card
  - Hovering a 3D card highlights the correct rail row
  - Grid rotates in background
  - LivePill renders on current role
  - Mobile (≤639px): rail on top, canvas below, no broken layout

---

### Task 7: [Final] Verify build and tidy

**Files:**
- Modify: `docs/plans/20260517-work-mission-control.md`

- [ ] Run `npm run build` — zero errors, zero warnings
- [ ] Confirm no `console.log` left in work components
- [ ] Confirm all `// TODO: replace` copy markers are in place in `lib/work-nodes.ts`
- [ ] Move plan: `mv docs/plans/20260517-work-mission-control.md docs/plans/completed/`

---

## Post-Completion

**Content pass (user action required):**
- Replace all `// TODO: replace with real outcome sentence` in `lib/work-nodes.ts`
- Adjust hand-laid `position` values in `lib/work-nodes.ts` after seeing the 3D layout in browser — fine-tune for visual balance
- Add real project deep-dive pages at `/work/[slug]` for any linked nodes

**Browser verification checklist:**
- Desktop: split layout, bidirectional hover sync between rail and canvas
- Mobile Safari: canvas 340px height, no overflow
- Reduced-motion (macOS Accessibility → Reduce Motion): grid static, cards don't animate, rail transitions still work
- Dark mode: `data-mood="midnight"` — all canvas HTML overlays readable

**Performance check:**
- Canvas should hold 60fps on mid-tier laptop (no OrbitControls, minimal geometry, single rAF loop via useFrame)
- dpr capped at 1.5 (already set on Canvas)
