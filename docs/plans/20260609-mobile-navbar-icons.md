# Mobile Navbar Icons

## Overview
Replace text labels in the DocBar navbar with icons on mobile (< 768px). On desktop (>= 768px) the layout stays exactly as it is today. Fixes the overflow caused by long labels like "TRAVEL LOG" on narrow viewports.

**Success criteria:** navbar fits within a 375px viewport without horizontal overflow or text truncation.

- **Library:** lucide-react (not yet installed)
- **Icon mapping:** WORK → Briefcase, STACK → Cpu, TRAVEL LOG → Globe, CONTACT → Mail
- **Active state:** icon color = `var(--orange)`, full opacity
- **Inactive state:** `var(--ink)` color, 70% opacity (matches existing `opacity: 0.7` on desktop links)
- **No orange dot on nav items** — icon highlight replaces the dot indicator
- **SL logo orange dot** (pulsing, 6px) is unrelated — must be preserved as-is

## Context (from discovery)
- **Primary file:** `components/layout/DocBar.tsx`
- **Pattern:** all styles are inline (no external CSS file) — must stay consistent
- **Current active indicator:** 5px orange dot rendered inline before the label — remove this from nav links only
- **Current inactive opacity:** `0.7` on nav link text — use same value for icons
- **MoodToggle** sits on the right — not affected
- **Logo "SL"** sits on the left — not affected (its pulsing orange dot stays)

## Development Approach
- **Testing approach:** Regular (code first, visual verify)
- Single file change + one package install
- No unit tests — pure UI change. Visual verification in Task 3 serves as acceptance check.

## Solution Overview
Render **both** the icon and the text label inside each nav link. Use a `<style>` tag injected inside the `<header>` to apply `@media (max-width: 767px)` rules that hide the text/dot and show the icon, with the inverse for desktop. This is zero-JS for the responsive split — no `useState`, no `useEffect`, no resize listener — eliminating hydration flicker entirely.

Key design:
- Each nav link renders: `[icon] [dot (active only)] [label]`
- CSS at `<= 767px`: hide `.nav-label` and `.nav-dot`, show `.nav-icon`
- CSS at `>= 768px`: hide `.nav-icon`, show `.nav-label` (and `.nav-dot` when active)
- Icon active color: `var(--orange)` via inline `color` prop; inactive: `var(--ink)` at 0.7 opacity

## Implementation Steps

### Task 1: Install lucide-react

**Files:**
- Modify: `package.json` (via npm install)

- [ ] run `npm install lucide-react` in project root
- [ ] verify it appears in `package.json` dependencies

---

### Task 2: Update DocBar with CSS-driven icon/text toggle

**Files:**
- Modify: `components/layout/DocBar.tsx`

- [ ] import `Briefcase`, `Cpu`, `Globe`, `Mail` from `lucide-react`
- [ ] add `icon` field (the lucide component) to each entry in `NAV_LINKS` array
- [ ] inject a `<style>` block inside `<header>` with:
  - `@media (max-width: 767px)`: `.nav-label { display: none }`, `.nav-dot { display: none }`, `.nav-icon { display: flex }`
  - `@media (min-width: 768px)`: `.nav-icon { display: none }`, `.nav-label { display: inline }`, `.nav-dot { display: inline-block }` (active only)
- [ ] in each nav `<Link>`, render:
  - `<span className="nav-icon">` wrapping `<Icon size={18} />` — color `var(--orange)` if active, else `var(--ink)` at opacity 0.7
  - `<span className="nav-dot">` (the existing 5px orange dot, desktop active only)
  - `<span className="nav-label">` wrapping the text label
- [ ] verify no TypeScript errors (`Icon` type from lucide-react: `LucideIcon`)

---

### Task 3: Visual verification

- [ ] desktop (≥ 768px): text labels visible, orange dot on active item, logo dot intact — unchanged from today
- [ ] mobile (< 768px): icons only, active icon is orange, inactive icons are `var(--ink)` at 0.7 opacity
- [ ] all 4 routes work: WORK (Briefcase), STACK (Cpu), TRAVEL LOG (Globe), CONTACT (Mail)
- [ ] mood toggle still visible on right on mobile
- [ ] no horizontal overflow at 375px viewport width
- [ ] no flash of text labels on mobile page load

---

### Task 4: [Final] Wrap up

- [ ] move this plan to `docs/plans/completed/`

## Post-Completion

**Manual verification on device:**
- Open `http://192.168.178.122:3000` on Apple device
- Navigate to each page and confirm the correct icon lights up orange
- Rotate device (portrait + landscape) and confirm breakpoint behaves correctly
