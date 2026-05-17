# 05 · Section Blueprints

Wireframes for the six non-hero pages. Each section is documented with: goal,
layout sketch, copy contract, behavior, and a "what to show off" note.

The visual companion in `/Portfolio Design Spec.html` § 08 has these as live
wireframes.

---

## A · About

**Route:** `/about`
**Goal:** Answer "who is this person, where are they, what do they do" without
a portrait.

### Layout

```
┌──────────────────────────────────────────────────────────────┐
│  H1 ──── mission statement (2 lines)        [LOC · YEAR mono]│
│                                                              │
│  Lede paragraph (one sentence)                               │
│  Body paragraph 1                              ┌───────────┐ │
│                                                │ NOW       │ │
│  Body paragraph 2                              │ BEFORE    │ │
│                                                │ STACK     │ │
│                                                │ BASED     │ │
│                                                │ WRITING   │ │
│                                                │ CONTACT   │ │
│                                                └───────────┘ │
│                                                                │
│  [Resume PDF →]                                              │
└──────────────────────────────────────────────────────────────┘
```

- Left column: 7/12. H1, lede, two body paragraphs.
- Right column: 5/12. A "mission card" — a vertical list of `LABEL · value`
  mono rows. Six rows, in this order, exact labels:
  `NOW`, `BEFORE`, `STACK`, `BASED`, `WRITING`, `CONTACT`.

### Copy contract

- Lede: **one sentence**. The thesis of who you are.
- Body: **two paragraphs, max**. If you need three, write tighter.
- No "passionate", "leverage", "I love". Specifics or nothing.

### What it shows off

- The mission card. It prints well, it reads like a parts label, and it
  doubles as a CV at-a-glance.

### What it does NOT have

- A photo. Identity is type + the orbit diagram, not a face.
- A "fun fact" section.
- A skills list. That's `/stack`.

---

## B · Work · Timeline

**Route:** `/work`
**Goal:** List roles. Prove track record. Newest first.

### Layout — the "rail"

Each role is one rail row. Two columns, no exceptions.

```
┌── YEAR ──┬── BODY ─────────────────────────────────────────────┐
│ 2024 →   │ Senior Software Engineer · {company}                │
│ (mono)   │ Distributed systems, scheduling, observability.     │
│          │ STACK · GO · POSTGRES · K8S                         │
├──────────┼─────────────────────────────────────────────────────┤
│ 2022     │ Software Engineer · {prev}                          │
│          │ Infra and reliability for the data plane.            │
│          │ STACK · GO · GRPC · KAFKA                            │
└──────────┴─────────────────────────────────────────────────────┘
```

- Year column: 120 px wide, mono, ink-2.
- Body column: flex.
- Hairline rule between rows. Heavy rule above the first and below the last row.

### Copy contract

- **One sentence per role.** If you need two, write it shorter.
- Stack chip line is mono UPPERCASE, bullet-separated.
- Year is the start year. `2024 →` means "current". `2020-2022` means closed.

### Behavior

- A scroll-driven orange dot tracks down the left margin as the user reads.
- Each title is a link to `/work/[slug]` only if a deep-dive page exists.
  Otherwise it's plain text — **do not fake links**.
- Hover on a linked row: title shifts 4 px right, orange underline draws in
  220 ms.

---

## C · Stack

**Route:** `/stack`
**Goal:** Parts manifest. Show range without bragging.

### Layout

Four labeled groups, vertically stacked. Each group is a UPPERCASE mono header
followed by a wrap of mono chips with an orange dot.

```
─── LANGUAGES ─────────────────────────────────────
[● Go] [● Rust] [● TypeScript] [● Python] [● Elixir] [● SQL]

─── RUNTIMES & INFRA ──────────────────────────────
[● Kubernetes] [● Linux] [● gRPC] [● Kafka] [● Postgres] [● Redis] [● Terraform]

─── FRONTEND (WHEN NEEDED) ────────────────────────
[● React] [● Three.js] [● Vite] [● Tailwind]

─── PRACTICE ──────────────────────────────────────
[● Distributed systems] [● Observability] [● SRE] [● Perf eng.] [● API design]
```

### Rules

- Group by what they **do**, not by brand affinity.
- Cap each group at ~8 items so the page stays scannable.
- Chips: see `07-components.md`. 10.5 px mono, no icons.
- Order within a group: most-frequently-used first.

### What it does NOT have

- Skill bars / percentages / years-of-experience.
- Logos.
- A separate "uses" page.

---

## D · Writing · Notes

**Route:** `/notes`
**Goal:** A list of essays. Mix engineering and non-engineering.

### Layout

Reuse the timeline rail. Same component, different content.

```
┌── DATE ──┬── BODY ─────────────────────────────────────────────┐
│ 2026·04  │ On wall-clock honesty                               │
│          │ Why most schedulers lie about latency, and the      │
│          │ smallest fix.                                       │
├──────────┼─────────────────────────────────────────────────────┤
│ 2025·11  │ Backpressure for the rest of us                     │
│          │ A field guide to slowing down without falling over. │
└──────────┴─────────────────────────────────────────────────────┘
```

- Date is `YYYY·MM` in mono.
- Title links to `/notes/[slug]`.
- One-line summary in ink-2.
- Mix of engineering posts and personal essays (trains, hardware, etc.). One
  non-technical post per ~3 technical ones.

### Essay pages (`/notes/[slug]`)

- Single column, **62 ch max-width**.
- MDX with custom components for callouts, code blocks, asides.
- Code blocks: paper-2 background, hairline border, no shadow.
- An "← back to notes" link at top + bottom.

---

## E · Field Notebook (Interests)

**Route:** `/field`
**Goal:** Show what fascinates this person outside work. **Read-only.** No
clicks. No links.

### Layout

Four cards in a row on desktop, 2×2 on tablet, 1×4 stacked on mobile.

```
┌─────────┬─────────┬─────────┬─────────┐
│ AERO    │ ORBIT   │ MECH    │ RAIL    │  ← orange mono key, 10.5 px
│         │         │         │         │
│ [photo] │ [photo] │ [photo] │ [photo] │  ← hatched until real photo
│         │         │         │         │
│ Title   │ Title   │ Title   │ Title   │  ← sans 18 px
│ caption │ caption │ caption │ caption │  ← mono 10.5 px ink-2
└─────────┴─────────┴─────────┴─────────┘
```

- Card aspect ratio: 1 / 1.2.
- Photo area is a hatched placeholder until real photos exist. Do **not** use
  stock photos or AI-generated illustrations.
- Four cards. **Not five.** The constraint is the design.

### Categories (these exact four)

| Key    | Title                  | Caption                                          |
|--------|------------------------|--------------------------------------------------|
| AERO   | Rocketry & aerospace   | Apollo-era diagrams, modern propulsion writing.  |
| ORBIT  | The solar system       | Tracking missions, planet phase clocks.          |
| MECH   | Engines & mechanisms   | Diesels, cutaways, exploded views.               |
| RAIL   | Long-distance rail     | Overnight routes, signaling systems.             |

---

## F · Contact

**Route:** `/contact`
**Goal:** Make it trivial to send one email.

### Layout

Looks like the back of a postcard.

```
┌──────────────────────────────────────────────────────────────┐
│                                                              │
│  Let's build something.            │   ┌── FOOTER ───────┐  │
│  (H2, 42 px)                       │   │ © 2026 SAIDEV   │  │
│                                    │   │ LAST UPDATED ·  │  │
│  [{email}]  [GITHUB]  [LINKEDIN]   │   │ BUILT WITH ·    │  │
│  (orange + ghost buttons)          │   │ COMMIT · abc123 │  │
│                                    │   └─────────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

- Email button: orange-filled, mono, the actual email string.
  `mailto:` link, no obfuscation. (If spam becomes a problem, swap to a
  client-side reveal — but ship plain `mailto:` for v1.)
- Socials: ghost buttons. Mono UPPERCASE labels. No icons.
- Footer card on the right doubles as the always-on site footer on every
  other page.

### What it does NOT have

- A contact form.
- A calendar embed (Cal.com / Calendly).
- A captcha.
- A "your message was sent!" confirmation page.
