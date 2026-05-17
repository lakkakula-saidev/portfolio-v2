# 01 · Design Principles

Five rules. Everything else in this spec bends to these. If a build decision
contradicts one of them, the principle wins.

---

## P1 — Engineer first, enthusiast second

The site is for hiring managers, collaborators, and other engineers. Rockets,
trains, and orbits show up as **motifs**, never as the headline. If a planet
competes with a project for attention, the planet loses.

**Test:** A visitor who hates space should still find the site useful within 5 s.

## P2 — Calm, not quiet

Reserved palette, generous space, one orbital motion. But every page has a clear
point of focus. Calm comes from confidence in the hierarchy, not from emptiness.

**Test:** Squint at any page. One thing should be obviously the most important.

## P3 — Words do the heavy lifting

Helvetica Neue + IBM Plex Mono. Real sentences, written like mission notes.
Annotations behave like field markings, not UI labels. Copy is short,
declarative, specific.

**Test:** No sentence on the site uses the word "passionate", "leverage",
"solutions", or "world-class". No section header is a single word unless that
word is on the IA tree (Work, Stack, Notes, Field, Contact).

## P4 — 3D as gesture, not gimmick

One hero diagram with real (or convincingly faux) depth. Everywhere else:
parallax, layered rules, shadowed paper. **Never block the user behind a model
that has to load.** The hero is decorative until it loads — copy and CTAs are
visible immediately.

**Test:** Visitor on a throttled cable connection sees readable content within
1.2 s of LCP. The orbital diagram is allowed to fade in afterward.

## P5 — Always one fixed thing in motion

The hero's outer ring rotates continuously at ~110 s (one full revolution).
This is the only continuous animation on the site. It signals "alive" without
demanding attention.

**Test:** On any non-hero page, screen-recording for 5 s should produce zero
motion frames (excluding user-driven scroll/hover).

---

## What we are explicitly avoiding

- Hero illustrations of photoreal rockets / spacecraft / satellites.
- A "personality intro" paragraph above the fold ("hi, I'm Sai!").
- 3D models loaded before HTML/CSS.
- Emoji. Particle systems. Lens flares. Cursor trails.
- Generic icon sets (Heroicons / Feather / Lucide / Material).
- Gradients on text. Gradient backgrounds wider than 200 px.
- Skeleton screens that don't match the final layout.
- "Get in touch" forms. Use a `mailto:`.
- A blog with no real writing in it. If `/notes` has nothing yet, hide it.
