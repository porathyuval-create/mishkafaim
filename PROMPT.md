# MISHKAFAIM — Design Brief

> A self-contained design + technical brief for any AI coding agent (Cursor, Replit Agent, Lovable, Bolt, v0, Claude Code) that picks up this project. Read this first, then explore the code.

---

## 1. Brand

- **Name**: MISHKAFAIM
- **Category**: Premium eyewear (sunglasses + optical)
- **Aesthetic**: Minimal Swiss with subtle glassmorphism accents. Editorial, confident, restrained.
- **Audience**: All ages, premium positioning.
- **Voice in copy**: Quiet, deliberate, slightly literary. Short sentences. Avoid superlatives. e.g. *"The opening note — quiet, certain, unimpeachable."*

## 2. Stack constraints

- **Pure HTML5 + CSS3 + vanilla JS.** No build step, no npm.
- **No frameworks** (no React/Vue/Svelte).
- Allowed via CDN: **GSAP 3.12+** (with `ScrollTrigger`), **AOS 2.3**, Google Fonts.
- Everything must run by opening `index.html` directly.

If you must migrate to a framework, preserve every visual + animation behaviour described below. The design tokens, copy, and choreography are the contract — the underlying tech is replaceable.

## 3. Design tokens (`:root` in `css/style.css`)

```css
--color-black:      #0A0A0A;   /* dominant dark surface */
--color-cream:      #FAFAF7;   /* dominant light surface */
--color-charcoal:   #1A1A1A;   /* secondary dark, used in alternating sections */
--color-gold:       #C9A961;   /* the ONLY accent. used sparingly */
--color-gold-muted: #8A7340;   /* gold variant on cream backgrounds */

--glass-bg:     rgba(255,255,255,0.08);
--glass-border: rgba(255,255,255,0.15);
--glass-blur:   blur(20px);
```

Never introduce another accent color. Gold is the entire personality.

## 4. Typography

- **Headlines**: `"Fraunces"` (Google Fonts) — weight 300 default, 600 for impact, italic for emphasis (often in gold).
- **Body**: `"Inter"` 400/500.
- **Labels, numerals, eyebrows**: `"JetBrains Mono"` 400.
- Base font: `17px`. Letter-spacing: `-0.02em` on headlines, `0.15em–0.22em` on small-caps mono labels.
- Hero headline size: `clamp(3rem, 8vw, 7rem)`. Section titles: `clamp(2rem, 4vw, 3.5rem)`.

## 5. Image system

Images live in `images/products/`. Naming convention:
- `<id>.jpg` = product on white background (vertical 9:16 studio shot)
- `<id>-model.jpg` = matching model close-up (same vertical aspect)

A pair is referenced by base ID. The site's signature effect is the **product → model crossfade** — repeated across hero (in spirit), the horizontal scroll, the expanding-story section, and the bento grid. Treat this crossfade as the brand's defining motion.

Currently present:
- `B` / `B-model` — Benjamin Onyx (black)
- `B2` / `B2-model` — Benjamin Tortoise
- `B3` / `B3-model` — Benjamin Slate
- `B4` / `B4-model` — Benjamin Mint
- `B5` / `B5-model` — Benjamin Amber
- `Herosection.jpg` — editorial dual-model hero shot (used in hero circle)
- `2examples.jpg`, `2examples-model1.jpg`, `2examples-model2.jpg` — used in the expanding-story section as a 3-stage sequence

To add a new frame: drop `BX.jpg` + `BX-model.jpg`, then add a `.hcard` in the horizontal scroll and a `.bento__cell` in the bento grid. Update the counter total in `index.html`.

## 6. Sections (in order)

### 6.1 Hero (full viewport, black)
- Asymmetric 40/60 grid (text / image).
- Left:
  - Eyebrow: `"EST. 2025 • PREMIUM EYEWEAR"` (mono, gold, wide tracking).
  - Headline: **"See the world, differently."** — last word italic + gold. Words enter one by one (GSAP fade-up, 0.15 s stagger) **after the page-load split overlay finishes (~1.4 s delay).**
  - Lede paragraph (cream, ≤420 px).
  - Two buttons: gold filled + ghost (gold border). Both `magnetic`.
- Right:
  - A **circular** image frame (image-wrap is `border-radius: 50%`, `aspect-ratio: 1/1`, `clamp(360px, 40vw, 600px)`).
  - The image (`Herosection.jpg`) is cropped to fit the circle via `object-fit: cover` + `object-position: center 30%`.
  - Behind it: a slightly larger glassmorphism ring (`hero__ring`) with a slow 60 s rotation and a conic gold-gradient halo.
  - The image-wrap floats yoyo (GSAP, y −20 ↔ 20, 4 s, `sine.inOut`).
- Bottom-center: scroll indicator (1 px gold line that pulses, with mono `"SCROLL"` label).

### 6.2 Sticky horizontal scroll — Featured Models
- GSAP `ScrollTrigger.pin(.horizontal)` with the inner track translated `-X` proportional to scroll.
- One `.hcard` per product pair (currently 5). Each card is `70vw` wide, full viewport tall.
- Cards alternate background: cream → charcoal → cream → charcoal → cream.
- **Per-card crossfade logic** (critical): the model image opacity is computed from the **horizontal scroll's overall progress**, divided into N equal windows (one per card). For card `i`, opacity rises linearly from `0` to `1` across `[i/N, (i + 0.7)/N]` of total progress. This ensures the **first card also shows the product before crossfading** (a naïve per-card ScrollTrigger fails here because card 1 starts already on-screen when the pin engages).
- A fixed counter top-right reads `00X / 005` and updates as each card's window becomes active.
- Right half of each card: huge mono number, Fraunces frame name (color italic in gold), description, gold price, "View frame →" link, mono italic muse line.

### 6.3 Expanding image story — "Crafted with Precision"
- Pinned over `+=250%` of viewport (extra room for 3 image stages).
- Image starts at 300 px, expands linearly to full viewport (`100vw × 100vh`) by scroll end.
- **Three image layers, three-stage crossfade:**
  - `0.00 – 0.30` progress → only `2examples.jpg` (two pairs of vintage frames on metal) visible.
  - `0.30 – 0.55` → fade in `2examples-model1.jpg` (model with amber pair).
  - `0.55 – 0.80` → fade in `2examples-model2.jpg` (model with blue pair).
  - `0.80 – 1.00` → final image stays, three glassmorphism cards fade in over it.
- Title "CRAFTED WITH PRECISION" reveals letter-by-letter across the first 70 % of scroll. Letters fade + translateY 20 → 0.
- Three glass cards (at end): unicode icons `◈ ✦ ◯`, Fraunces title, 2–3 line description. Content: Italian Acetate / Hand-Set Hinges / Zeiss Optics.

### 6.4 Bento grid — The Collection
- Section title: **"Five frames. _One philosophy._"** (italic + gold-muted on "One philosophy.")
- **5 equal cells in a single row on desktop.** Each cell `aspect-ratio: 4/5`, identical size. No 2×2, no 2×1 — symmetry is the point.
- Tablet (≤1024 px): reflows to 3 on top + 2 centered on bottom (via 6-col grid with cells spanning 2 each, with rules to center the bottom row).
- Mobile (≤768 px): 2 columns; if the 5th cell ends up alone, it centers at 50 % width.
- Each cell: product image visible by default. On hover: crossfade to model image, scale 1.08 on model, gold border (1 px) appears, slight dark gradient overlay at bottom for label legibility. Label (gold mono number + Fraunces frame name) fades up.
- On touch devices: tap to toggle (`.is-touched` class), single-active behaviour.

### 6.5 Philosophy
- Cream background, black text.
- Quote in Fraunces italic 300, `clamp(2rem, 5vw, 4rem)`. Three lines:
  - "Eyewear is the only accessory"
  - "you wear on your face."
  - **"Make it count."** (italic, gold-muted)
- Reveal on scroll: each line is wrapped in an `overflow: hidden` div; inner span translates 100 % → 0, staggered 0.15 s per line. Driven by IntersectionObserver, not GSAP.
- Signature below: `"— MISHKAFAIM"` in mono with wide tracking.

### 6.6 Footer
- Black background, cream text.
- 4 columns: Brand (logo + tagline) / Shop / Company / Connect.
- Newsletter input is a pill-shaped glassmorphism field with a gold `→` submit button.
- Three social icons (inline SVG): Instagram, Pinterest, Email.
- Bottom strip: copyright + tagline, mono caps, low opacity.

## 7. Global motion language

| Effect | Library | Trigger |
|---|---|---|
| Page-load split overlay (logo center → vertical split) | GSAP timeline, `power4.inOut` 1.0 s | On `window.load` |
| Custom cursor — 60 px gold ring (`mix-blend-mode: difference`) + 6 px gold dot | GSAP smooth follow, dot 0.05 s / ring 0.45 s | Always (disabled on `(hover: none)` and ≤768 px) |
| Cursor grows to 90 px on `a, button, .hcard, .bento__cell, .glass-card` | CSS class toggle | mouseenter/leave |
| Magnetic buttons | GSAP — strength 0.35, range 100 px, elastic return | `.magnetic` class |
| Hero word fade-up | GSAP stagger 0.15 s, delay 1.4 s | After loader |
| Hero image float | GSAP yoyo `sine.inOut` 4 s | Persistent |
| Hero ring rotation | CSS `spin` 60 s linear infinite | Persistent |
| Horizontal pin + crossfade + counter | GSAP `ScrollTrigger` `containerAnimation` | Scroll |
| Story expand + crossfade + letter reveal | GSAP `ScrollTrigger` `onUpdate` | Scroll |
| Section copy fade-ups | AOS `fade-up`, 600 ms, easing `ease-out-cubic`, 80 px offset, `once: true` | Scroll |
| Philosophy line mask reveal | IntersectionObserver + CSS transform | Scroll |
| Image clip-path reveal | CSS class swap `clip-path: inset(100% 0 0 0) → inset(0)` over 1.2 s | After loader |

**All animations must respect `prefers-reduced-motion: reduce`.** When set: disable cursor, disable float/rotation, snap entrance reveals to final state, drop letter reveals.

Standard transition curve: `cubic-bezier(0.65, 0, 0.35, 1)`.

## 8. Responsive rules

| Breakpoint | Change |
|---|---|
| ≤1024 px | Bento reflows to 3+2 centered. Footer to 2 columns, brand spans full width. |
| ≤768 px  | Body cursor returns to default. Nav links hidden (no menu wired — wire one if you add it). Hero stacks vertically with image first. Hero circle clamps to `min(75vw, 360px)`. Horizontal pinned scroll **collapses to vertical stack** (the JS skips the pin on mobile; cards stack naturally; model images fade in via CSS animation). Bento goes 2-col with the 5th cell centering at 50 % width. Story falls back to static stack of image + cards + letters all visible. |

## 9. Performance

- Preload: hero image + first 2 horizontal cards (in `<head>`).
- `loading="lazy"` on everything below the fold.
- `will-change: transform` / `opacity` on animated layers only.
- `ScrollTrigger.refresh()` called on `load` and `resize` so pin distances stay correct after images decode.

## 10. File map (current)

```
mishkafaim/
├── index.html
├── css/
│   ├── reset.css         normalize + reduced-motion guard
│   ├── style.css         tokens + every section's layout
│   └── animations.css    keyframes + CSS-only reveals
├── js/
│   ├── main.js           loader, cursor, magnetic buttons, AOS, bento touch, philosophy IO
│   └── animations.js     GSAP ScrollTrigger choreography (hero, horizontal, story)
├── images/
│   ├── logo.jpg
│   └── products/         all product + model + special-section images
├── README.md
└── PROMPT.md             ← this file
```

## 11. Do / Don't for AI agents extending this

**Do**:
- Treat the existing tokens, fonts, motion curves, and copy voice as canon.
- Reuse the product → model crossfade idiom for any new section that introduces a frame.
- Keep all dependencies CDN-only; never introduce a build step without explicit user approval.
- Respect `prefers-reduced-motion` for any new motion.

**Don't**:
- Don't add a second accent color. Gold is the entire personality.
- Don't introduce frameworks (React/Vue/Tailwind/etc.) unless the user explicitly asks to migrate.
- Don't replace Fraunces / Inter / JetBrains Mono.
- Don't add tracking pixels, analytics, or third-party widgets without permission.
- Don't change copy tone — keep it terse and literary, not marketing-fluffy.

## 12. Known caveats

- The logo (`images/logo.jpg`) has a white background. It's currently rendered white-on-dark via `filter: invert(1)`. If you produce a transparent PNG/SVG, remove the filter from `.nav__logo`, `.footer__logo`, and `.loader__logo img`.
- The horizontal scroll's pin distance depends on `track.scrollWidth - window.innerWidth`. If you change the number of cards or `flex-basis: 70vw`, the pin auto-adjusts via `invalidateOnRefresh: true`.
- The expanding-story image element's width/height are set inline via JS during scroll. Don't fight it from CSS.
