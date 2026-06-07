# Contact Page Redesign — OptionAC (desktop) + MobileOptionB (mobile)

## Overview
Replace the current bare-bones contact page with a fully designed two-view implementation:
- **Desktop** (`ContactScene`): two-column layout — photo portrait left with schematic annotations, right side ESTABLISH CONNECTION header + typewriter-reveal channel rows + circuit-trace pulse on hover
- **Mobile** (`ContactMobile`): full-bleed photo background with ink gradient overlay, content floating over the bottom half
- A `ContactClient` wrapper handles mobile detection and mounts the correct view
- `app/contact/page.tsx` is simplified to just metadata + `<ContactClient />`

## Context (from discovery)
- Files to create: `components/contact/ContactScene.tsx`, `components/contact/ContactMobile.tsx`, `components/contact/ContactClient.tsx`
- Files to modify: `app/contact/page.tsx`
- Source designs: `components/contact/previews/OptionAC.tsx` (desktop), `components/contact/previews/MobileOptionB.tsx` (mobile)
- Pattern reference: `components/stack/StackClient.tsx` — mobile detection, dynamic import, height:100vh wrapper for scene
- Keyframe animations already in `app/globals.css`: `blink-cursor`, `contact-trace`, `pulse-dot`
- No new npm packages required

## Development Approach
- **Testing approach**: Regular (visual UI — no unit tests needed for pure presentational components)
- Complete each task fully before moving to the next
- Run `npx tsc --noEmit` after every file to catch type errors immediately
- No backwards-compatibility shims — the old contact page content is fully replaced

## Solution Overview
Follow the exact same pattern as the Stack page split:
1. `ContactClient` (client component) — `useEffect` checks `window.innerWidth < 640`, renders `<ContactScene>` (desktop) or `<ContactMobile>` (mobile/SSR). Desktop is wrapped in `height:100vh, overflow:hidden`.
2. `ContactScene` — ported from `OptionAC.tsx`, export renamed, real contact details, `next/image` for photo with graceful placeholder fallback.
3. `ContactMobile` — ported from `MobileOptionB.tsx`, export renamed, real contact details, `next/image` for photo with graceful placeholder fallback, channel rows are `<a>` tags.
4. `app/contact/page.tsx` — strip all absolute-positioned overlays, render `<ContactClient />` inside a `position:relative, minHeight:100vh` div.

## Real Contact Details
- EMAIL: `lakkakula.saidev@gmail.com` → `mailto:lakkakula.saidev@gmail.com`
- GITHUB: `@lakkakula-saidev` → `https://github.com/lakkakula-saidev`
- LINKEDIN: `/in/saidev-lakkakula` → `https://linkedin.com/in/saidev-lakkakula`

## Photo Handling
- Path: `public/photo.jpg` (user will drop image in); `next/image` src is `"/photo.jpg"` (Next.js serves public files from root)
- Use `next/image` with `fill` + `objectFit: cover` inside the photo frame div
- Keep the styled placeholder div as a sibling — visible when photo file is absent
- `next/image` `onError` or simply rely on file presence (placeholder is always rendered under the image layer)

## Technical Details

### ContactScene (desktop)
- Two-column CSS grid: `gridTemplateColumns: "2fr 3fr"`, gap 56px, max-width 900px, vertically centred in 100vh
- Left: photo frame `aspectRatio: 3/4`, `position:relative`, `overflow:hidden` — `next/image fill`, corner marks, dimension hairlines, crosshair, scanline overlay, coord annotation, placeholder text
- Below photo: annotation strip — name, Munich coords, pulsing ONLINE dot
- Right: static header (ESTABLISH CONNECTION → OPEN TO → RESPONSE TIME), hairline, then channel rows
- Channel rows: `revealedChannels` state, `useEffect` setTimeout cascade (110ms each, starts at 400ms), `opacity`+`translateY` transition
- Hover: border orange, trace-pulse `<div>` with `animation: contact-trace`, arrow slides right
- Blinking `_` cursor after all channels revealed
- `useMood()` hook — not needed (design uses CSS vars which adapt automatically)

### ContactMobile (mobile)
- Full-bleed photo: `position:absolute, inset:0`, `next/image fill objectFit:cover`
- Ink gradient overlay: `linear-gradient(to top, var(--ink) 45%, ... transparent 80%)`
- Scanline texture over photo
- Corner marks at screen edges (inset 14px)
- Coordinate + FIG label top-right, ONLINE dot top-left
- Content anchored `position:absolute, bottom:0` — name, location, header block, hairline, channel `<a>` rows with `backdropFilter:blur(8px)`
- Page height: `height:100vh` (no scroll needed — content fits in one screen)

### ContactClient
```tsx
"use client";
import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import ContactMobile from "./ContactMobile";

const ContactScene = dynamic(() => import("./ContactScene"), {
  ssr: false,
  loading: () => <ContactMobile />,
});

export default function ContactClient() {
  const [isMobile, setIsMobile] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);
  if (!mounted || isMobile) return <ContactMobile />;
  return (
    <div style={{ height: "100vh", overflow: "hidden" }}>
      <ContactScene />
    </div>
  );
}
```

## Implementation Steps

### Task 1: Create ContactScene (desktop)

**Files:**
- Create: `components/contact/ContactScene.tsx`

- [ ] Copy structure from `components/contact/previews/OptionAC.tsx`
- [ ] Rename default export to `ContactScene`
- [ ] Replace placeholder CHANNELS data with real details — add `href` field to each entry (email: `mailto:lakkakula.saidev@gmail.com`, github: `https://github.com/lakkakula-saidev`, linkedin: `https://linkedin.com/in/saidev-lakkakula`)
- [ ] Add `next/image` import; replace placeholder div with `<Image src="/photo.jpg" fill style={{ objectFit:"cover" }} alt="Saidev Lakkakula" priority />` inside photo frame; keep placeholder text div beneath as fallback visible when file absent
- [ ] Ensure `CornerMarks` component uses full border values (no borderColor + borderSide mixing)
- [ ] Make channel rows `<a>` tags with `href`, `target="_blank"` for GitHub/LinkedIn, `rel="noopener noreferrer"`, `textDecoration:"none"`
- [ ] Run `npx tsc --noEmit` — zero errors required

### Task 2: Create ContactMobile (mobile)

**Files:**
- Create: `components/contact/ContactMobile.tsx`

- [ ] Copy structure from `components/contact/previews/MobileOptionB.tsx`
- [ ] Rename default export to `ContactMobile`
- [ ] Replace placeholder CHANNELS data with real details (email, github, linkedin)
- [ ] Add `next/image` import; replace photo placeholder div with `<Image src="/photo.jpg" fill style={{ objectFit:"cover" }} alt="Saidev Lakkakula" priority />` as absolute layer (LCP content — `priority` required); keep placeholder text beneath
- [ ] Remove the phone frame wrapper divs (390px border) — `ContactMobile` is full-width in production
- [ ] Set root div to `position:"relative", height:"100vh", overflow:"hidden"` (full viewport, no scroll)
- [ ] Verify `CornerMarks` uses full border values (no shorthand mixing)
- [ ] Run `npx tsc --noEmit` — zero errors required

### Task 3: Create ContactClient (orchestrator)

**Files:**
- Create: `components/contact/ContactClient.tsx`

- [ ] Create client component with `useState` for `isMobile` + `mounted`
- [ ] `useEffect`: `setMounted(true)`, inline `check` sets `isMobile` from `window.innerWidth < 640`, add/remove resize listener
- [ ] Dynamic import `ContactScene` with `ssr:false`, `loading: () => <ContactMobile />`
- [ ] Before mount or on mobile: return `<ContactMobile />`
- [ ] Desktop: return `<div style={{ height:"100vh", overflow:"hidden" }}><ContactScene /></div>`
- [ ] Run `npx tsc --noEmit` — zero errors required

### Task 4: Update app/contact/page.tsx

**Files:**
- Modify: `app/contact/page.tsx`

- [ ] Remove existing page body: delete the two-column grid layout, the `Button` import from `@/components/primitives/Button`, and all JSX inside the return (the current page has a flex+grid CTA layout, not overlays)
- [ ] Import `ContactClient` from `@/components/contact/ContactClient`
- [ ] Replace page body with `<div style={{ position:"relative", minHeight:"100vh" }}><ContactClient /></div>`
- [ ] Keep existing `Metadata` export unchanged
- [ ] Run `npx tsc --noEmit` — zero errors required

### Task 5: Verify acceptance criteria

- [ ] Desktop view (`>= 640px`): photo portrait left, ESTABLISH CONNECTION header, channels slide in with typewriter, hover fires circuit-trace pulse + orange border, blinking cursor after reveal
- [ ] Mobile view (`< 640px`): full-bleed photo (or placeholder), ink gradient, content floats over bottom, channel rows are clickable `<a>` links
- [ ] All three links navigate correctly: email opens mail client, GitHub + LinkedIn open in new tab
- [ ] No console errors (no borderColor/borderSide mixing warnings)
- [ ] Floating navbar does not overlap content (desktop: cards are vertically centred in 100vh; mobile: content anchored bottom)
- [ ] Run `npx tsc --noEmit` — zero errors

## Post-Completion

**Manual steps:**
- Drop your photo at `/public/photo.jpg` — the placeholder disappears automatically once the file exists
- Verify the photo looks good at both the 3:4 desktop portrait crop and the full-bleed mobile treatment
- Test on an actual mobile device or DevTools 375px viewport to confirm the gradient + layout hold
- Consider adding a `priority` prop to `next/image` since this is above-the-fold content on mobile
