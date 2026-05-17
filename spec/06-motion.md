# 06 · Motion

Two regimes coexist. Mix them up and the site stops feeling intentional.

---

## Two regimes

### Celestial — linear

Anything orbital. Planets, rings, satellites. **Linear** easing only. Planets do
not ease.

| Element            | Duration  | Easing | Direction | Notes                       |
|--------------------|-----------|--------|-----------|-----------------------------|
| Hero ring R1       | 38 s      | linear | forward   | Holds active nav node.      |
| Hero ring R2       | 64 s      | linear | reverse   | Counter-rotates.            |
| Hero ring R3       | 110 s     | linear | forward   | Slowest. Default focus.     |
| Center disc glow   | 6 s       | sine   | pulse     | Opacity 0.7 → 1.0 → 0.7.    |
| Background grid    | —         | —      | —         | **Never moves.**            |

### Human — eased

Anything triggered by a user. `cubic-bezier(0.2, 0.7, 0.2, 1)` at 280–600 ms.

| Action             | Duration  | Easing                          |
|--------------------|-----------|---------------------------------|
| Hover lift         | 200 ms    | ease-out                        |
| Section enter      | 480 ms    | cubic-bezier(.2, .7, .2, 1)     |
| Page transition    | 600 ms    | cubic-bezier(.2, .7, .2, 1)     |
| Underline draw     | 220 ms    | ease-out                        |
| Cursor lerp        | 60 fps    | lerp factor 0.15                |

---

## Scroll choreography

The hero responds to scroll in exactly two ways:

1. **Opacity** 1 → 0.35 between scroll positions 0 → 400 px.
2. **Y-translate** 0 → -12 % over the same range.

After 400 px, rotation pauses (animation-play-state: paused), and the diagram
is muted entirely. Resume on scroll-up past 400 px.

Implement with IntersectionObserver or a `scrollY` throttled to RAF. No GSAP, no
Locomotive, no Lenis. The plain APIs are sufficient.

---

## Reduced motion

When `prefers-reduced-motion: reduce`:

- Stop **all** ring rotation. (`animation-play-state: paused`)
- Replace the orbital diagram's nav-by-node with a small radial fallback (5
  buttons in a tight cluster — see `07-components.md → RadialNav`).
- Disable parallax and cursor-lerps entirely.
- Keep underline-draws — they aid scanning, not motion-sickness.
- Cap all transitions at 120 ms or instant.
- The center-disc glow pulse is disabled.

This is a hard requirement, not a nice-to-have. Test with macOS / iOS / Windows
reduce-motion settings turned on.

---

## What we never animate

- Body text.
- Section headings on enter (no slide-ins).
- Card backgrounds on hover (no fills).
- Form inputs.
- Skeleton screens.

---

## Performance

- Use `transform` and `opacity` only. Never animate `width`, `height`, `top`,
  `left`, or any property that triggers layout.
- `will-change: transform` on the rotating rings. Nowhere else.
- One `requestAnimationFrame` loop max. Don't spin up per-element rAF loops.
- 60 fps on mid-tier mobile. Test on a real device, not just devtools.
