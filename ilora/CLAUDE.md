# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Ilora** (إيلورا) is a custom storefront theme for the **Salla e-commerce platform** — an Arabic RTL resin-art store (`https://ellooraa14.com`). The three local files (`index.html`, `script.js`, `style.css`) are uploaded through the Salla theme editor and served from Salla's CDN. `index.html` is a full-page snapshot of the rendered store; the live customization code lives in `script.js` and `style.css`.

## File Layout

```
ilora/
├── index.html      # Full rendered store page (~11,972 lines). Read-only reference — not edited locally.
├── script.js       # Custom JS for header/footer/hero/best-sellers/featured-products DOM manipulation (~616 lines)
├── style.css       # Custom CSS overrides for header, hero, best sellers, featured products sections (~1296 lines)
├── test.html       # Scratch file — isolated DOM snippets for testing selectors locally. Not deployed.
└── CLAUDE.md       # This file
```

## No Build Process

Vanilla HTML/CSS/JS. No package manager, bundler, or compilation. Files are deployed by uploading through the Salla store admin panel. Validate JS syntax locally with `node -c script.js`.

## How script.js and style.css Are Loaded

They are **not** `<link>`/`<script>` referenced in `index.html`. Salla uploads them to its CDN and injects them automatically:
- JS: `https://cdn.assets.salla.network/themes/customization/1634932171/1298199463/1588133031.js`
- CSS: `https://cdn.assets.salla.network/themes/customization/1634932171/1298199463/1588133031.css`

The theme ID is `1247874246` and the Salla theme version referenced in `index.html` is `1.303.0`.

## Architecture — script.js

Follows the same **IIFE + module-object** pattern as the sibling `alitqan` store. Structure:

```
IIFE ("use strict")
  CONFIG              — selectors, placeholder heights, delays, Arabic text labels
  STATE               — initialization flags (hero, logos, bestSellers, featuredProducts), observer refs
  debounce()          — standard debounce
  createPlaceholder() — shimmer skeleton div (scaffolding, not currently used)
  waitForElement()    — callback-based polling for a selector (default 15 × 300ms). Usage: waitForElement(selector, callback)
  Header              — hides top navbar, reparents user menu + cart into nav, clones search
  Hero                — combines two fixed-banner sections into a custom two-column layout with stacked images
  BestSellers         — injects premium-grid class, sets up staggered fade-in, watches for re-hydration
  FeaturedProducts    — restructures .s-block--tabs-produtcs product cards (moves wishlist btn to footer)
  Footer              — replaces footer store-name heading with a logo wrapper div
  initialize()        — wires all modules on DOMContentLoaded or immediately
  beforeunload        — disconnects STATE.observers
```

### Notes on Header.restructure()

The restructure method does three things in order: (1) removes a duplicate `salla-search` modal if one was already hydrated, (2) clones the original `salla-search` from `.top-navbar` (which is hidden) into the nav, and (3) reparents `salla-user-menu` and `salla-cart-summary` into a new `.custom-nav-right-actions` container. The order of children in the new container is: user menu → cart → search (left-to-right in LTR terms; reversed visually in RTL).

### Initialization Guard Pattern

Each module checks `document.readyState` before deciding whether to attach a `DOMContentLoaded` listener or call `init()` directly:

```javascript
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => Module.init());
} else {
  Module.init();
}
```

### CONFIG Object

All configurable values live here — selectors, placeholder heights, retry timing, and Arabic text labels. Add new values to the appropriate group rather than hardcoding. Note: `createPlaceholder` is defined but not currently used — it's scaffolding for future modules. `waitForElement` is actively used by `Hero`, `BestSellers`, and `FeaturedProducts` modules.

### waitForElement() — Critical Usage Note

`waitForElement` uses a **callback pattern**, NOT a Promise:
```javascript
// ✅ Correct
waitForElement(CONFIG.selectors.mySection, (el) => { ... });

// ❌ Wrong — will throw "callback is not a function"
waitForElement(CONFIG.selectors.mySection).then(...)
```

### Hero Module

Combines the first two `.s-block--fixed-banner` sections into a custom hero layout with:
- Two-column flexbox (images left, text right in RTL)
- Stacked image frames with gold borders at alternating angles
- Fade-in-up animation on the text content triggered by IntersectionObserver
- Hides original banner sections with `.hero-source-hidden` class

### BestSellers Module

Transforms the horizontal product cards section into a premium grid:
- Injects `.premium-grid` class onto `.s-products-list-horizontal-cards`
- Sets `--stagger-delay` CSS variable on each card for sequential fade-in
- Uses IntersectionObserver to trigger `.fade-in-visible` class on scroll
- Watches for Salla re-hydration via MutationObserver and re-applies classes if wrapper is recreated

### FeaturedProducts Module

Restructures product cards inside `.s-block--tabs-produtcs` (the tabs-based featured products section):
- Uses `waitForCards()` retry loop (20 × 300ms) because Salla injects cards asynchronously after the section shell loads — the section exists before the cards do
- Moves `salla-button.s-product-card-wishlist-btn` from the image area into `.s-product-card-content-footer` (renamed `.custom-add-to-cart-wrapper`) so it sits beside the add-to-cart button
- Forces `position: static` on the moved button via inline styles to override Salla's absolute positioning
- Marks each processed card with `data-restructured="true"` to prevent re-processing
- MutationObserver on the section catches cards added when the user switches tabs; a 10-second periodic interval catches anything that slips through
- **Key DOM manipulation rule**: When moving a node that lives inside a container you plan to clear with `innerHTML = ""`, always clone or reparent it **before** clearing — clearing destroys the reference

## Architecture — style.css

Single file organized into three major sections. Styles target elements created by `script.js` (`.custom-*` classes) or override Salla component internals (`.s-*` classes, icons via `::before` SVG data URIs).

Key sections:
- **Header** — sticky + shadow, hides `.top-navbar`
- **Nav right actions** — `.custom-nav-right-actions` uses a 3-column CSS Grid (overriding an earlier flexbox declaration in the same file). Each column centers its child.
- **Search bar** — collapses to a 40px icon circle, expands to 280px pill on focus; search icon is centered when collapsed, pinned to left when expanded (works correctly in RTL)
- **User menu** — collapses to a 45×45px icon-only trigger; avatar/name/chevron hidden; person-outline SVG injected via `::before`
- **Cart icon** — Salla's bag icon hidden; SVG cart injected via `::before` on `#s-cart-icon`; red circular count badge (`.s-cart-summary-count`); total text revealed on `.s-cart-summary-wrapper:hover`
- **Hero Section** — two-column layout with stacked image frames (gold borders at alternating angles via `::before`/`::after`/`.custom-hero-frame-third`); text column fades in via `.visible` class; responsive breakpoints at 900px & 600px stack columns and scale images
- **Best Sellers Premium Grid** — 3-column CSS Grid (`.premium-grid`) with gold-bordered image-only cards; staggered fade-in via `--stagger-delay` variable; hover lifts card with shadow; hides cards beyond 3rd; responsive: 768px → 2 columns, 480px → 1 column
- **Featured Products** — `.custom-add-to-cart-wrapper` flex container for side-by-side add-to-cart + wishlist; `.custom-fav-btn` overrides Salla's absolute positioning to `static`; hides the original wishlist button that remains on the image using `display:none` + `visibility:hidden` + offscreen positioning
- **Responsive breakpoints** — 1024px & 768px hide search; 768px scales cart icon down; 480px shrinks user menu; Hero, Best Sellers, and Featured Products have dedicated responsive rules

## Color Palette

| Token | Value | Usage |
|---|---|---|
| Primary | `#1959a1` | — |
| Primary dark | `#154f90` | — |
| Brand green | `#518f7e` | Cart total text, user menu dropdown icons |
| Brand green (btn) | `#6ea293` | Hero CTA button background |
| Best sellers heading | `#2d4f43` | Section title |
| Accent (cart badge) | `#ef4444` | Cart count badge |
| Search bg | `#ddeaff` | Search input background on focus |
| Gold frame | `#c5a367` | Hero image borders, product card borders |
| Gold frame hover | `#d4b96a` | Product card border on hover |
| Text | `#1d1f1f` | Hero heading, offers link |
| Text muted | `#6b7280` | Search placeholder |
| Hover dark | `#0f3c70` | — |

## Salla Web Components

`index.html` uses 80+ `salla-*` custom elements (cart, search, product cards, sliders, etc.). They hydrate client-side and use Shadow DOM. Key ones touched by `script.js`:

- `salla-search` — cloned from `.top-navbar` into the main nav
- `salla-cart-summary` — repositioned; internal icon hidden via CSS, replaced with custom SVG
- `salla-button.s-product-card-wishlist-btn` — reparented from image area to footer in FeaturedProducts
- `salla-add-product-button` — footer add-to-cart button; lives inside `.s-product-card-content-footer`
- `custom-salla-product-card` — the product card custom element; cards are injected asynchronously after the section shell loads

**Salla component quirks:**
- Components hydrate asynchronously and may re-render after your DOM changes. Always use `data-restructured="true"` guards.
- Salla applies `position: absolute` as inline styles on `.s-product-card-wishlist-btn`. To override, set `element.style.position = "static"` in JS — CSS `!important` alone may not win.
- Cloning a `salla-add-product-button` with `cloneNode(true)` works for display but the cloned component may not re-fire Salla events. Prefer reparenting the original node over cloning when the button needs to function.

Do **not** modify Salla component internals directly. Use CSS overrides or DOM reparenting.

## Sibling Projects (same git repo)

| Directory | Platform | Relevance |
|---|---|---|
| `alitqan/` | Salla | Most mature Salla customization. Has `ProductCards`, `HeroSlider`, `BestOffersSection` modules — good reference for extending ilora. |
| `umami/` | Zid | Different platform (jQuery + Slick). Different patterns. |
| `taylan/` | Zid | Slider reinitialization patterns. |

No shared code or build tooling between them.

## When Modifying

- **JS**: Add new modules as object literals inside the IIFE following the `Header`/`Hero`/`BestSellers`/`Footer` pattern. Use `waitForElement` for anything that depends on Salla components loading. Guard with `STATE.initialized` flags to prevent double-runs. Wire up new modules in the `initialize()` function with the standard readyState check pattern.
- **CSS**: Add new sections with `/* ========== Section Name ========== */` comment markers (10 equals signs). Target JS-created class names (`.custom-*`) or Salla shadow-DOM-exposed classes (`.s-*`). Maintain consistent responsive breakpoints (1024px, 900px, 768px, 600px, 480px).
- **index.html**: This is a CDN-rendered snapshot. Don't edit it to change store behavior — edit `script.js` / `style.css` instead. Use it as a reference for DOM structure and selector paths.
- **Observers**: When adding IntersectionObserver or MutationObserver, register them in `STATE.observers` and ensure they're disconnected in the `beforeunload` handler.
