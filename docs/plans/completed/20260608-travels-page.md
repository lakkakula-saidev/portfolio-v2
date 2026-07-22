# Travels Page — Production Implementation

## Overview

Build the production `/travels` page: a full-viewport interactive globe showing visited cities as orange dot markers, with country borders rendered as Three.js `LineSegments` (visited countries orange, unvisited countries hairline dim). Clicking a city marker rotates the globe to face it and opens a right-side panel with city info and a photo carousel.

The visual design is confirmed as **Option A — Schematic Outlines** from the preview session. The preview at `components/travel/previews/OptionA_Outlines.tsx` is the reference — production is that component with preview chrome stripped and real data/photos wired up.

**What it solves:** Gives the portfolio a "places" section that shows the person behind the engineer — grounded, precise, not touristic. The engineering aesthetic (circuit-trace borders, schematic annotations, orange accent) is continuous with the rest of the portfolio.

**Integration:** New route `/travels`, new nav link in DocBar, new entry in the portfolio's page set.

## Context (from discovery)

- **Preview reference:** `components/travel/previews/OptionA_Outlines.tsx` — fully working, just needs production wiring
- **Shared geo utilities:** `components/travel/world-data.ts` — `decodeTopojson`, `buildCountryMask`, `splitAtAntimeridian`, `buildFibonacciPoints`, `sampleMask`, `latLonToVec3`, `vec3ToLatLon` — all tested visually in preview
- **World data:** `public/world-110m.json` — Natural Earth 1:110m TopoJSON, 107 kb, already in repo
- **Pattern reference:** `components/stack/StackClient.tsx` + `app/stack/page.tsx` — exact architecture to mirror
- **Nav:** `components/layout/DocBar.tsx` — `NAV_LINKS` array, add one entry
- **Design tokens:** `app/globals.css` — all spacing, color, type vars used throughout

## Development Approach

- **Testing approach:** Regular (visual UI — no unit test framework applies to Three.js/canvas scenes; data module gets a lightweight integrity test)
- Complete each task fully before moving to the next
- Run `npx tsc --noEmit` after every file — zero errors required before proceeding
- No backwards-compatibility shims — this is a new page with no prior production code

## Solution Overview

```
lib/travel-data.ts                    ← single source of truth for cities + photos
app/travels/page.tsx                  ← metadata + <TravelsClient />
components/travel/
  world-data.ts                       ← geo utilities (moved from previews/ — permanent home)
  TravelsClient.tsx                   ← mobile detection (mirrors StackClient exactly)
  TravelsScene.tsx                    ← globe (OptionA_Outlines minus preview chrome)
  TravelsFallback.tsx                 ← mobile: vertical city timeline list
components/layout/DocBar.tsx          ← +TRAVELS nav link
public/travels/[city-slug]/[n].jpg    ← photo drop convention (user populates)
```

### Import boundaries (critical — do not cross)
- `TravelsScene` imports **city data** (`TRAVEL_CITIES`, `VISITED_IDS`, `TravelCity`, stats) exclusively from `lib/travel-data.ts`
- `TravelsScene` imports **geo utilities only** (`loadWorldData`, `latLonToVec3`, `buildCountryMask`, etc.) from `components/travel/world-data.ts`
- The `City` type from the old `previews/world-data.ts` is **not used in production** — all city typing uses `TravelCity` from `lib/travel-data.ts`

### Key design decisions
- **`world-data.ts` moves to `components/travel/`** — out of `previews/` path so production imports don't depend on a "preview" directory. Preview files update their imports accordingly.
- **Data model lives in `lib/`** not `components/` — shared data, not a component
- **No new npm packages** — Three.js + R3F already installed
- **Photo fallback:** `next/image` renders above a styled placeholder div; placeholder always rendered as background layer — no `onError` handler needed
- **Stats annotation computed from data** — numbers derived from `TRAVEL_CITIES` at module level, never hardcoded strings
- **`TravelsClient` desktop branch renders the `dynamic()`-imported `TravelsScene` constant** — same pattern as StackClient line 6–9; not a second direct import

## Technical Details

### Data model (`lib/travel-data.ts`)

```ts
export interface TravelCity {
  name: string;          // display name; slug = toSlug(name)
  countryCode: string;   // ISO 3166-1 alpha-2 (e.g. "DE") — shown in panel header
  countryId: string;     // ISO 3166-1 numeric string (e.g. "276") — used to color borders
  lat: number;
  lon: number;
  note: string;          // one-line context shown under coordinates
  photos: string[];      // filenames in public/travels/[slug]/  e.g. ["01.jpg","02.jpg"]
}

/** URL-safe slug: lowercase, spaces → hyphens */
export function toSlug(name: string): string {
  return name.toLowerCase().replace(/\s+/g, "-");
}
```

**ISO numeric reference comment in the file (common countries to add later):**
```
// Common ISO numeric codes for future cities:
// DE=276  IN=356  GB=826  AE=784  SG=702  NL=528
// US=840  FR=250  IT=380  ES=724  JP=392  AU=036
// CA=124  TH=764  GR=300  PT=620  MX=484  BR=076
```

**Derived stats (computed at module level, not hardcoded):**
```ts
export const VISITED_IDS    = new Set(TRAVEL_CITIES.map(c => c.countryId));
export const CITY_COUNT     = TRAVEL_CITIES.length;
export const COUNTRY_COUNT  = VISITED_IDS.size;
export const CONTINENT_COUNT = /* static map from countryCode → continent, count unique */;
```

### Globe stats annotation format
```
8 CITIES · 6 COUNTRIES · 4 CONTINENTS
```
Rendered as mono label above the `h1`, same position as `TRACK RECORD` on the work page.

### Photo path convention
```
public/travels/hamburg/01.jpg
public/travels/hyderabad/01.jpg
public/travels/new-york/01.jpg    ← spaces → hyphens via toSlug()
```
Photo src in `next/image`: `"/travels/${toSlug(city.name)}/${photo}"`

### Mobile fallback layout
Vertical scrollable list. Left border `0.5px solid var(--orange)` as timeline spine. Each city row:
- City name: `var(--fs-h3)`, weight 700
- Country code + note: mono label, opacity 0.45
- Coordinate line: mono annotation, opacity 0.28
- Hairline separator between rows

### TravelsScene type changes from preview
- All `city: City` types → `city: TravelCity` from `lib/travel-data.ts`
- All `city.frames` references → `city.photos.length`
- `CITIES` import → `TRAVEL_CITIES` from `lib/travel-data.ts`
- `VISITED_IDS` import → from `lib/travel-data.ts`
- Geo utility imports remain from `components/travel/world-data.ts`

### Mood detection in TravelsScene
Preserved exactly from preview: `useEffect` reads `document.documentElement.dataset.mood`, `MutationObserver` watches `data-mood` attribute changes — same pattern as existing NeuralOrbit + StackScene.

## Implementation Steps

---

### Task 1: Move `world-data.ts` to its permanent location

**Files:**
- Move: `components/travel/previews/world-data.ts` → `components/travel/world-data.ts`
- Update imports in: `components/travel/previews/OptionA_Outlines.tsx`, `OptionB_Density.tsx`, `OptionC_Texture.tsx`, `GlobePreview.tsx`

- [ ] Move `components/travel/previews/world-data.ts` to `components/travel/world-data.ts`
- [ ] Update import path in `OptionA_Outlines.tsx`: `"./world-data"` → `"../world-data"`
- [ ] Update import path in `OptionB_Density.tsx`: `"./world-data"` → `"../world-data"`
- [ ] Update import path in `OptionC_Texture.tsx`: `"./world-data"` → `"../world-data"`
- [ ] Update import path in `GlobePreview.tsx`: `"./world-data"` → `"../world-data"`
- [ ] Run `npx tsc --noEmit` — zero errors required

---

### Task 2: Create `lib/travel-data.ts`

**Files:**
- Create: `lib/travel-data.ts`
- Create: `lib/__tests__/travel-data.test.ts` (data integrity test)

- [ ] Define `TravelCity` interface and `toSlug()` helper
- [ ] Add `TRAVEL_CITIES` array with all 8 cities: Hamburg, Munich, Berlin, Hyderabad, London, Dubai, Singapore, Amsterdam — each with `photos: []` (empty until user drops files)
- [ ] Export `VISITED_IDS`, `CITY_COUNT`, `COUNTRY_COUNT`, `CONTINENT_COUNT`
- [ ] Add ISO numeric reference comment block for common future countries
- [ ] Write data integrity test (`lib/__tests__/travel-data.test.ts`): assert `CITY_COUNT === 8`, all lat in `[-90, 90]`, all lon in `[-180, 180]`, `COUNTRY_COUNT <= CITY_COUNT`, `CONTINENT_COUNT >= 1`, `toSlug("New York") === "new-york"`
- [ ] Run `npx tsc --noEmit` — zero errors required

---

### Task 3: Create `components/travel/TravelsFallback.tsx`

**Files:**
- Create: `components/travel/TravelsFallback.tsx`

- [ ] Import `TRAVEL_CITIES`, `CITY_COUNT`, `COUNTRY_COUNT`, `CONTINENT_COUNT` from `lib/travel-data.ts`
- [ ] Render page header: `"${CITY_COUNT} CITIES · ${COUNTRY_COUNT} COUNTRIES · ${CONTINENT_COUNT} CONTINENTS"` mono label + `h1` "Travels"
- [ ] Render vertical city list with left orange spine border (`0.5px solid var(--orange)`)
- [ ] Each row: city name (`var(--fs-h3)`, weight 700), country code + note (mono label, opacity 0.45), lat/lon coordinate (mono annotation, opacity 0.28)
- [ ] Hairline separators between rows + corner registration marks
- [ ] Spacing: `paddingTop: "calc(48px + var(--space-7))"` to clear floating navbar
- [ ] Run `npx tsc --noEmit` — zero errors required

---

### Task 4: Create `components/travel/TravelsScene.tsx`

**Files:**
- Create: `components/travel/TravelsScene.tsx`

- [ ] Copy full structure from `components/travel/previews/OptionA_Outlines.tsx`
- [ ] Replace city data imports: `CITIES` → `TRAVEL_CITIES`, `VISITED_IDS` → from `lib/travel-data.ts`; update geo utility imports to `../world-data`
- [ ] Replace all `City` type annotations with `TravelCity` from `lib/travel-data.ts`
- [ ] Replace all `city.frames` with `city.photos.length`
- [ ] Remove `OPTION A · SCHEMATIC OUTLINES` debug label; replace with stats annotation string computed from `CITY_COUNT`, `COUNTRY_COUNT`, `CONTINENT_COUNT`
- [ ] In `CityPanel` photo strip: render each `photo` in `city.photos` as a card with `next/image` (fill, objectFit cover, src: `/travels/${toSlug(city.name)}/${photo}`, alt: city name) layered above a styled placeholder `<div>` (same corner-mark placeholder as preview); if `city.photos.length === 0` show a single placeholder card
- [ ] Add silkscreen annotation bottom-right: `"ENG-001 · SAIDEV LAKKAKULA · TRAVEL LOG · REV 2026"`
- [ ] Verify mood detection `useEffect` / `MutationObserver` is present and reads `document.documentElement.dataset.mood`
- [ ] Run `npx tsc --noEmit` — zero errors required

---

### Task 5: Create `components/travel/TravelsClient.tsx`

**Files:**
- Create: `components/travel/TravelsClient.tsx`

- [ ] Mirror `components/stack/StackClient.tsx` exactly: `"use client"`, `useState` for `isMobile` + `mounted`
- [ ] `useEffect`: `setMounted(true)`, check `window.innerWidth < 640`, add/remove resize listener
- [ ] `const TravelsScene = dynamic(() => import("./TravelsScene"), { ssr: false, loading: () => <TravelsFallback /> })`
- [ ] Before mount or mobile → return `<TravelsFallback />`
- [ ] Desktop → return `<div style={{ height: "100vh", overflow: "hidden" }}><TravelsScene /></div>` where `TravelsScene` is the dynamic-imported constant
- [ ] Run `npx tsc --noEmit` — zero errors required

---

### Task 6: Create `app/travels/page.tsx`

**Files:**
- Create: `app/travels/page.tsx`

- [ ] Export `metadata`: `title: "Travels — Saidev Lakkakula"`, description: `"Cities visited, coordinates logged. Interactive globe showing places that shaped the work."`
- [ ] Default export renders `<div style={{ position: "relative", minHeight: "100vh" }}><TravelsClient /></div>`
- [ ] No `StarBackground` — globe is its own visual context
- [ ] Run `npx tsc --noEmit` — zero errors required

---

### Task 7: Add TRAVELS to DocBar

**Files:**
- Modify: `components/layout/DocBar.tsx`

- [ ] Add `{ href: "/travels", label: "TRAVELS" }` to `NAV_LINKS` array (after STACK, before CONTACT)
- [ ] Confirm active-state orange dot appears when `pathname === "/travels"`
- [ ] Run `npx tsc --noEmit` — zero errors required

---

### Task 8: Acceptance criteria

- [ ] `/travels` loads and shows the globe (desktop ≥ 640 px)
- [ ] Globe auto-rotates; orange outlines visible on DE, IN, GB, AE, SG, NL borders
- [ ] Unvisited country borders visible as hairline dim lines
- [ ] Fibonacci dot cloud visible with land/ocean distinction
- [ ] 8 orange city marker dots at correct geographic coordinates
- [ ] Clicking a city: globe lerps to face it, right panel slides in with spring easing
- [ ] Panel shows: country code, city name, lat/lon, note, photo placeholders (or real images)
- [ ] `× CLOSE` collapses panel; globe resumes auto-rotation
- [ ] Mobile (< 640 px): TravelsFallback renders — vertical list, no globe
- [ ] TRAVELS link in DocBar → active orange dot on `/travels` route
- [ ] Mood switching (DAY/MID/BPT): dot cloud colors and border tones adapt
- [ ] Bottom-right silkscreen annotation visible
- [ ] Stats annotation reflects actual data counts
- [ ] `npx tsc --noEmit` — zero errors
- [ ] No console errors in any mode

---

### Task 9: Cleanup

**Files:**
- Move: `docs/plans/20260608-travels-page.md` → `docs/plans/completed/20260608-travels-page.md`

- [ ] Move this plan to `docs/plans/completed/`

## Post-Completion

**Manual steps:**
- Drop photos into `public/travels/[city-slug]/` — e.g. `public/travels/hamburg/01.jpg`
- Test photo loading: visit `/travels`, click Hamburg, verify image renders (vs placeholder)
- Test on actual mobile device — fallback list should scroll cleanly
- Verify globe performance: if jank, reduce dot count in `TravelsScene` from 6 000 to 4 000
- Test in Safari (WebGL context differs from Chrome)

**Adding future cities (reference):**
1. Add one object to `TRAVEL_CITIES` in `lib/travel-data.ts`
2. Drop photos into `public/travels/[toSlug(cityName)]/`
3. Stats annotation updates automatically; globe dot + country border appear automatically
