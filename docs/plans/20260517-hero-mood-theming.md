# Hero Page Mood-Aware Theming

## Overview

The hero page is permanently locked to midnight mode because `data-mood="midnight"` is hardcoded on the hero root div in `app/page.tsx`. The global mood toggle (DocBar → `<html data-mood="...">`) is overridden locally and never reaches the hero. Additionally, all Three.js colors in `NeuralOrbit.tsx` (stars, comets, planet labels) are hardcoded for dark backgrounds.

This plan removes the local override and makes the affected visual elements mood-aware. The `SunDisc`, crosshair lines, orange `pointLight`, and corner label are intentionally kept as the brand orange (`#C8551B`) across all moods — the orange sun is the single focal accent of the scene and should remain consistent.

---

## Context (from discovery)

- **Files involved:** `app/page.tsx`, `components/Hero/NeuralOrbit.tsx`
- **Root cause:** `data-mood="midnight"` on line 14 of `app/page.tsx` — scoped CSS override wins over `<html>` global
- **Three.js hardcoded values to fix:** `StarLayerPoints` (`#E8F0FF`), `CometBody` trail (`0xc8d8ff`) + head (`#E8F0FF`), `PlanetRing` label bg (`rgba(18,20,24,0.88)`)
- **Intentionally mood-invariant (brand orange):** `SunDisc` core/glow, crosshair `Line` elements, `pointLight` color, corner label `rgba(200,85,27,0.55)`
- **Canvas is already transparent** — `background: "transparent"` on `<Canvas>` means the HTML `--paper` background shows through automatically once the override is removed
- **`HeroCopy` already uses `var(--ink)` / `var(--ink-2)`** — text colors auto-adapt, no changes needed there
- **SSR non-issue** — `OrbitClient.tsx` uses `dynamic(..., { ssr: false })`, so `NeuralOrbit` only runs client-side; `document` is always available

---

## Development Approach

- **Testing:** Regular — visual in browser + `npx tsc --noEmit` + `npm run build`
- No new npm packages
- Complete each task before moving to the next
- Reduced-motion: all existing reduced-motion handling preserved

---

## Progress Tracking

- Mark completed items with `[x]` immediately when done
- Add newly discovered tasks with ➕
- Document blockers with ⚠️

---

## Solution Overview

**`app/page.tsx`:** Remove `data-mood="midnight"` from the hero div. Replace the hardcoded dark gradient on `.hero-copy-inner` with CSS custom property expressions that auto-adapt to any mood.

**`NeuralOrbit.tsx`:** Add a `useMood()` hook using a lazy `useState` initializer (reads current mood immediately, no flash) + `MutationObserver` for live changes. Pass `mood` prop through `NeuralOrbit → OrbitScene → StarField / CometSystem / PlanetRing`. Each component maps mood to its correct color.

---

## Technical Details

### `useMood()` hook (add to `NeuralOrbit.tsx`)
```ts
type Mood = 'daylight' | 'midnight' | 'blueprint';

function readMoodAttr(): Mood {
  const attr = document.documentElement.getAttribute('data-mood');
  return attr === 'midnight' || attr === 'blueprint' ? attr : 'daylight';
}

function useMood(): Mood {
  // Lazy initializer reads current mood immediately — no one-frame flash on load
  const [mood, setMood] = useState<Mood>(readMoodAttr);
  useEffect(() => {
    const mo = new MutationObserver(() => setMood(readMoodAttr()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mood'] });
    return () => mo.disconnect();
  }, []);
  return mood;
}
```

### Color mappings
```
                    DAYLIGHT                  MIDNIGHT              BLUEPRINT
Stars:              #1B1814 (dark ink)        #E8F0FF               #E8F0FF
Comet trail:        #8B4000 (dark brown)      #C8D8FF               #88BBFF
Comet head color:   #C8551B (orange)          #E8F0FF               #B8D8FF
Comet head emissive:#E07030                   #C8D8FF               #88BBFF
Label background:   rgba(241,233,214,0.90)    rgba(18,20,24,0.88)   rgba(15,37,64,0.90)
```

Planet ring colors (Earth blue, Uranus teal, Jupiter amber, deep violet, Saturn gold) are vibrant enough on all backgrounds — unchanged.

### Trail color reactivity (confirmed)
drei `Trail` creates its `MeshLineMaterial` inside `React.useMemo([..., color, ...])`. When the `color` prop changes, the material is fully recreated and applied in the same frame. The declarative React prop approach works correctly — no imperative `.color.set()` needed.

### `.hero-copy-inner` gradient fix
```css
/* Before (hardcoded midnight): */
background: linear-gradient(90deg, rgba(22,24,28,0.78) 0%, rgba(22,24,28,0.45) 75%, transparent 100%);

/* After (mood-aware): */
background: linear-gradient(
  90deg,
  color-mix(in srgb, var(--paper) 78%, transparent) 0%,
  color-mix(in srgb, var(--paper) 45%, transparent) 75%,
  transparent 100%
);
```

---

## Implementation Steps

### Task 1: Fix hero page — remove mood override + adapt gradient

**Files:**
- Modify: `app/page.tsx`

- [ ] Remove `data-mood="midnight"` attribute from the `.hero-root` div (line 14)
- [ ] Replace `.hero-copy-inner` gradient hardcoded `rgba(22, 24, 28, ...)` values with `color-mix(in srgb, var(--paper) 78%, transparent)` and `color-mix(in srgb, var(--paper) 45%, transparent)`
- [ ] Run `npx tsc --noEmit` — zero errors before Task 2

---

### Task 2: Add `useMood()` hook + wire mood prop through OrbitScene

**Files:**
- Modify: `components/Hero/NeuralOrbit.tsx`

- [ ] Add `type Mood` alias and `readMoodAttr()` helper
- [ ] Add `useMood()` hook with lazy `useState(readMoodAttr)` initializer + `MutationObserver` (no `read()` call in `useEffect` — lazy init handles first read)
- [ ] Add `mood: Mood` prop to `OrbitScene` — pass from `NeuralOrbit` via `useMood()`
- [ ] Add `mood: Mood` prop to `StarField` — thread through `OrbitScene`
- [ ] Add `mood: Mood` prop to `CometSystem` + `CometBody` — thread through `OrbitScene`
- [ ] Add `mood: Mood` prop to `PlanetRing` — thread through `OrbitScene` NODES map
- [ ] Run `npx tsc --noEmit` — zero errors before Task 3

---

### Task 3: Update StarField colors per mood

**Files:**
- Modify: `components/Hero/NeuralOrbit.tsx`

- [ ] In `StarLayerPoints`, add `mood: Mood` to props interface
- [ ] Map mood → star color: daylight `#1B1814`, midnight/blueprint `#E8F0FF`
- [ ] Pass computed color to `<pointsMaterial color={starColor} />` replacing hardcoded `#E8F0FF`
- [ ] Pass `mood` from `StarField` to each `StarLayerPoints` instance
- [ ] Run `npx tsc --noEmit` — zero errors before Task 4

---

### Task 4: Update CometBody colors per mood

**Files:**
- Modify: `components/Hero/NeuralOrbit.tsx`

- [ ] In `CometBody`, map mood → trail color: daylight `#8B4000`, midnight `#C8D8FF`, blueprint `#88BBFF`
- [ ] Map mood → head color: daylight `#C8551B`, midnight `#E8F0FF`, blueprint `#B8D8FF`
- [ ] Map mood → head emissive: daylight `#E07030`, midnight `#C8D8FF`, blueprint `#88BBFF`
- [ ] Pass computed colors to `<Trail color={trailColor}>` and `<meshStandardMaterial color={headColor} emissive={headEmissive} />`
- [ ] Run `npx tsc --noEmit` — zero errors before Task 5

---

### Task 5: Update PlanetRing label backgrounds per mood

**Files:**
- Modify: `components/Hero/NeuralOrbit.tsx`

- [ ] In `PlanetRing`, add `mood: Mood` to props interface
- [ ] Map mood → label background: daylight `rgba(241,233,214,0.90)`, midnight `rgba(18,20,24,0.88)`, blueprint `rgba(15,37,64,0.90)`
- [ ] Replace hardcoded `background: "rgba(18, 20, 24, 0.88)"` in `<Html>` label style with mood-computed value
- [ ] Run `npx tsc --noEmit` — zero errors before Task 6

---

### Task 6: Visual verification + build

- [ ] Run `npm run dev`, open `/` (home/hero page)
- [ ] Switch to **DAY** — verify cream background, dark ink stars, orange/brown comets, cream label panels
- [ ] Switch to **MID** — verify dark background, bright blue-white stars, blue comet trails (current look preserved)
- [ ] Switch to **BPT** — verify navy background, bright stars, blue-tinted comets, navy label panels
- [ ] Verify comet trails animate correctly and update color on mood switch without flicker
- [ ] Hover a planet node in each mode — verify label popup readable in all modes
- [ ] Enable `prefers-reduced-motion` in DevTools — verify mood switching still works with animations paused
- [ ] Resize to ≤639px — verify mobile layout correct in all modes
- [ ] Run `npm run build` — zero errors, zero warnings

---

### Task 7: [Final] Move plan to completed

- [ ] Confirm no `console.log` in modified files
- [ ] `mv docs/plans/20260517-hero-mood-theming.md docs/plans/completed/`

---

## Post-Completion

**Daylight ambient light tuning (optional):**
The `ambientLight intensity={0.4}` and `pointLight intensity={0.8}` were tuned for the dark midnight background. On cream daylight, planet nodes may appear slightly dim or washed out. If needed, pass `mood` to `OrbitScene`'s lights and boost `ambientLight` to `0.6` in daylight mode.
