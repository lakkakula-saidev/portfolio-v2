# Stack Page — Alternative Concepts (Drafts)

> Brainstormed 2026-06-06. Option B (PCB Circuit Board) was selected for implementation.
> These two alternatives are preserved as future reference or for other pages.

---

## Draft A — 3D Exploded Assembly Diagram

**Core idea:** 5 floating 3D panels radiating from a center point, each face showing its tech items. Based on the earlier plan in `docs/plans/20260517-stack-exploded-assembly.md`.

**Layout sketch:**
```
                     ┌──────────┐
                    /│  AI & ML │\
                   / └──────────┘ \
     ┌──────────┐ /                \ ┌──────────────┐
     │LANGUAGES │·····[  CORE  ]·····│ CLOUD/DEVOPS │
     └──────────┘ \                / └──────────────┘
                   \ ┌──────────┐ /
                    \│ BACKEND  │/
                     └──────────┘
```

**The moment:** You're examining the internals of a machine — like a CAD exploded view.

**Key interaction:**
- Scroll = turntable rotation
- Hover a panel = it flies forward, others recede
- Leader lines in orange connect panel to center, draw in on load

**Reference:** Apple M2 chip exploded renders, Haynes manual in Three.js.

**Trade-off:** Leader lines and panel text can be hard to read at steep angles. The plan already exists so implementation effort is lower than other options.

**Stack:** Three.js (already in project), React Three Fiber, no new packages needed.

---

## Draft C — 3D Floating HUD Panels

**Core idea:** 5 panels floating at different Z-depths, staggered in a cascade. Mouse movement creates parallax. Scroll drives camera forward — you fly through each panel layer.

**Layout sketch:**
```
         ┌──────────────────┐
    near  │  01 · LANGUAGES  │  ← closest to camera
         │  TS · PY · KT    │
         └──────────────────┘
              ┌──────────────────┐
         mid  │  02 · AI & ML    │
              │  RAG · LC · OAI  │
              └──────────────────┘
                   ┌──────────────────┐
         far       │  03 · CLOUD      │
                   └──────────────────┘
```

**The moment:** Like looking into a holographic briefing room — infinite depth.

**Key interaction:**
- Mouse parallax: nearer panels shift more than far panels
- Scroll: camera flies forward through each layer
- Hover panel: it brightens, label and items sharpen into focus

**Reference:** TARS interface panels from Interstellar, Stripe dashboard depth, Vercel's project grid.

**Trade-off:** Most readable of the three options, most likely to look polished quickly. Less dramatic than the PCB — a recruiter might not remember it the same way. But safest execution path.

**Stack:** Three.js + CSS 3D transforms, no new packages.
