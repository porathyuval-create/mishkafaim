# MISHKAFAIM

Premium-eyewear brand landing page. Pure HTML5 + CSS3 + vanilla JS — no build step, no framework. Open `index.html` in any modern browser.

## Aesthetic
Minimal Swiss + subtle glassmorphism. Black / cream / charcoal with a single gold accent (`#C9A961`). Fraunces for headlines, Inter for body, JetBrains Mono for labels and numerals.

## Structure

```
mishkafaim/
├── index.html
├── css/
│   ├── reset.css         normalize + reduced-motion guard
│   ├── style.css         tokens, layout, every section
│   └── animations.css    @keyframes + small transitions
├── js/
│   ├── main.js           page-load, cursor, magnetic buttons, AOS, bento touch
│   └── animations.js     GSAP + ScrollTrigger choreography
├── images/
│   ├── logo.jpg
│   └── products/
│       ├── B.jpg  / B-model.jpg          Benjamin Onyx
│       ├── B2.jpg / B2-model.jpg         Benjamin Tortoise (hero)
│       ├── B3.jpg / B3-model.jpg         Benjamin Slate
│       ├── B4.jpg / B4-model.jpg         Benjamin Mint (story section)
│       └── B5.jpg / B5-model.jpg         Benjamin Amber
└── README.md
```

## Sections

1. **Hero** — Asymmetric 40/60 split. Tortoise model shot floats inside a slow-rotating glass ring; headline reveals word-by-word.
2. **Sticky horizontal scroll** — Five Benjamin colorways pinned full-viewport. Each card crossfades product → model as it crosses center. Counter `001/005` tracks position.
3. **Expanding image story** — Mint product shot starts at 300 px, expands to full viewport while crossfading to the model image. Letters of "CRAFTED WITH PRECISION" reveal in sync. Three glassmorphism cards overlay once fully expanded.
4. **Bento grid** — Five asymmetric cells (Tortoise as 2×2 hero, Amber as 2×1 wide, three 1×1s). Hover crossfades product → model with a gold border and label fade-in. On touch devices, tap toggles instead.
5. **Philosophy** — Cream background, the brand quote in Fraunces italic. Lines mask-reveal on scroll via IntersectionObserver.
6. **Footer** — Four columns: brand, Shop, Company, Connect. Glassmorphism newsletter input with gold submit, inline-SVG social icons.

## Animation system

| Effect | Library | File |
| --- | --- | --- |
| Page-load split overlay | GSAP timeline | `main.js` |
| Custom cursor (60 px, blend-mode: difference) | GSAP smooth follow | `main.js` |
| Magnetic buttons (100 px range, elastic return) | GSAP | `main.js` |
| Hero words fade-up (0.15 s stagger) | GSAP | `animations.js` |
| Hero image float (4 s yoyo) | GSAP + CSS fallback | `animations.js` |
| Pinned horizontal scroll + per-card crossfade | GSAP ScrollTrigger | `animations.js` |
| Expanding image + letter reveal + crossfade | GSAP ScrollTrigger | `animations.js` |
| Section copy fade-ups | AOS | `main.js` |
| Philosophy line mask reveal | IntersectionObserver | `main.js` + `animations.css` |
| Clip-path image reveals | CSS class swap | `animations.css` |

All animations respect `prefers-reduced-motion`. Custom cursor is auto-disabled on touch devices and below 768 px.

## Responsive behaviour (≤ 768 px)

- Hero stacks vertically; font sizes reduced.
- Horizontal pinned scroll collapses into a vertical stack of cards. Model images fade in automatically (no scroll-driven crossfade).
- Bento becomes 2-column; hover replaced by tap-to-toggle.
- Custom cursor disabled.
- Expanding story falls back to a static stack of image + cards.

## Performance notes

- Hero image and first horizontal-scroll cards are preloaded (`<link rel="preload">`).
- All other product images use `loading="lazy"`.
- `will-change: transform / opacity` is applied to animated layers.
- Transitions standardize on `cubic-bezier(0.65, 0, 0.35, 1)`.
- GSAP `ScrollTrigger.refresh()` is called on `load` and `resize` so pin distances recompute when images finish decoding.

## Running locally

```bash
# Just open it
open index.html

# Or, recommended (some browsers throttle file:// fetches and fonts):
python3 -m http.server 8000
# then visit http://localhost:8000
```

A static server is preferable because the Google Fonts and unpkg/cdnjs requests work more reliably over `http://` than `file://`.

## Browser support
Tested visually for: Chrome / Edge / Safari (latest), Firefox (latest). Backdrop-filter is used for glassmorphism — Firefox supports it as of 103+.

## Notes for editors
- Brand tokens live in `:root` at the top of `css/style.css`. Change palette there.
- To add a new frame: add `BX.jpg` + `BX-model.jpg` to `images/products/`, then add (a) a new `.hcard` in `index.html`, (b) a new `.bento__cell`. Counter total `/005` will need updating in `index.html`.
- The expanding story section is hard-coded to the Mint pair (`B4`). To switch products, change the two `<img>` sources inside `.story__image`.
