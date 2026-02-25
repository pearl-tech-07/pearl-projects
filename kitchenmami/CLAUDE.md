# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**KitchenMami** is a custom storefront theme for the **Salla e-commerce platform** — an Arabic RTL food/grocery store. The three local files (`index.html`, `script.js`, `style.css`) are uploaded through the Salla theme editor and served from Salla's CDN. `index.html` is a full-page snapshot of the rendered store; live customization code lives in `script.js` and `style.css`.

## File Layout

```
kitchenmami/
├── index.html      # Full rendered store page. Read-only reference — not edited locally.
├── script.js       # Custom JS for all DOM manipulation (~860 lines)
├── style.css       # Custom CSS overrides (~963 lines)
└── CLAUDE.md       # This file
```

## No Build Process

Vanilla HTML/CSS/JS. No package manager, bundler, or compilation. Files are deployed by uploading through the Salla store admin panel. Validate JS syntax locally with `node -c script.js`.

## How script.js and style.css Are Loaded

They are **not** `<link>`/`<script>` referenced in `index.html`. Salla uploads them to its CDN and injects them automatically. `index.html` is only a reference snapshot for understanding DOM structure and selector paths.

## Architecture — script.js

Single IIFE with `"use strict"`. Structure:

```
IIFE ("use strict")
  CONFIG              — selectors, placeholder heights, delays, Arabic text labels
  STATE               — initialization flags (hero, logos, etc.), observer refs
  debounce()          — standard debounce utility
  createPlaceholder() — shimmer skeleton div (defined but not currently used)
  waitForElement()    — callback-based polling for a selector (default 15 × 300ms)
  Header              — hides top navbar, reparents user menu + cart + search into nav; replaces mobile menu icon with custom SVG
  CategriesSection    — adds background images to category cards, forces 2-per-row on mobile via Swiper API
  BestOffersSlider    — forces 2 slides per row on mobile for .s-block--best-offers sections
  Banners             — restructures .s-block--fixed-banner (not first) into 3-image collage + text column layout
  GlobalLogic         — appends RTL arrow SVG to the "load more" title link
  AboutUsSection      — merges 2nd and 3rd .s-block--fixed-banner.wide-placeholder into a custom "About Us" section
  Footer              — replaces footer store-name heading with a logo wrapper div
  initialize()        — wires all modules on DOMContentLoaded or immediately
  beforeunload        — disconnects STATE.observers
```

### Initialization Guard Pattern

Each module checks `document.readyState` before deciding whether to attach a `DOMContentLoaded` listener or call `init()` directly:

```javascript
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => Module.init());
} else {
  Module.init();
}
```

### waitForElement() — Critical Usage Note

Uses a **callback pattern**, NOT a Promise:
```javascript
// ✅ Correct
waitForElement(".my-selector", (el) => { ... });

// ❌ Wrong — will throw "callback is not a function"
waitForElement(".my-selector").then(...)
```

### Header Module

`Header.restructure()` does three things in order:
1. Removes a duplicate `salla-search` modal if already hydrated
2. Reparents `salla-user-menu` and `salla-cart-summary` into a new `.custom-nav-right-actions` container
3. Clones `salla-search` from `.top-navbar` (hidden) into the new nav container

Order of children in `.custom-nav-right-actions`: user menu → cart → search.

`Header.replaceMobileMenuIcon()` replaces the `.mburger i.sicon-menu` element with a 4-dot grid SVG icon.

### CategriesSection Module

Maps Arabic category titles (بهارات, مخللات, etc.) to Cloudinary image URLs via `categoryImages` object. For each `.slide--cat-entry`:
1. Removes the default icon
2. Sets `backgroundImage` directly on the card element
3. Wraps the title in a `.custom-cat-overlay` div

Also calls `forceTwoSlidesOnMobile()` which uses Swiper's internal `swiper.params` API to override `slidesPerView` to 2 on ≤768px. Stores original values under `swiper.__kmDefaultSlidesPerView` and `swiper.__kmDefaultSpaceBetween` to restore on resize. Uses a MutationObserver (`STATE.observers.categoriesSlider`) to reapply on DOM changes.

### BestOffersSlider Module

Same mobile-2-slides pattern for `.s-block--best-offers` sections, but uses `!important` inline styles because Salla overrides are stronger here. Uses `STATE.observers.tabsProductsSlider`.

### Banners Module

Targets `.s-block--fixed-banner:not(:first-of-type)` (the second fixed-banner section). Extracts 3 image URLs from `.banner-entry` elements, hides the original `.grid`, and builds:
- `.custom-banners-wrapper` — flex row (image col + text col)
- `.custom-banners-collage` — overlapping card layout (frame + main card + top-small card + landscape-bottom card)
- `.custom-banners-text-inner` — heading + body from `CONFIG.text`

Uses IntersectionObserver to stagger card animations (150ms apart) and fade in text on scroll.

### AboutUsSection Module

Targets banners at index 1 and 2 of `.s-block--fixed-banner.wide-placeholder` (index 0 is the hero). Extracts image `src` from each, injects inline `<style>` tag for its layout (⚠ anti-pattern — new additions should use `style.css`), builds a new `<section class="custom-about-section">` with two-column layout, and replaces the two original sections in the DOM.

### GlobalLogic Module

Finds `.s-slider-block__title-left` and appends a left-arrow SVG icon to the "view more" link. Contains debug `console.log` calls that should be cleaned up.

### CONFIG Object

All configurable values — selectors, placeholder heights, retry timing, and Arabic text labels. Add new values to the appropriate group rather than hardcoding.

**Note:** `BestOffersSlider.init()` also has a stray `console.log({ sections })` — remove before production.

## Architecture — style.css

Single file organized into sections. Styles target elements created by `script.js` (`.custom-*` classes) or override Salla component internals (`.s-*` classes, icons via `::before` SVG data URIs).

Key sections:
- **Header** — sticky + shadow, hides `.top-navbar`
- **Nav right actions** — `.custom-nav-right-actions` uses `flex-direction: row-reverse` for RTL ordering
- **Search bar** — collapses to 40px icon circle, expands to 280px pill on focus; icon centered when collapsed, pinned left when expanded
- **User menu** — 45×45px icon-only trigger; person-outline SVG via `::before`; avatar/name/chevron hidden
- **Cart icon** — custom SVG via `::before`; red circular count badge (`.s-cart-summary-count`); total text revealed on hover
- **Footer** — dark background `#2c241b` for light-footer theme
- **Hero** — two-column layout: 55% image column (absolute-positioned `<img>`), 45% content column with fade-in via `.visible` class. Content column has a decorative background image from Cloudinary.
- **Categories Section** — `.custom-cat-card` with background-image, `.custom-cat-overlay` gradient, gold accent line `::before` on hover; forced 2-per-row on mobile via CSS fallback
- **Global styles** — `.swiper-wrapper { justify-content: center }`, container max-width 1330px at ≥1280px, tab product slider mobile 2-per-row
- **Responsive** — 1024px & 768px hide search bar; 768px & 480px adjust cart/user-menu sizing

## Color Palette

| Token | Value | Usage |
|---|---|---|
| Primary | `#dcb387` | Brand gold, search border on focus, cart total text, CTA buttons, category accent |
| Primary dark | `#b79571` | Button hover state |
| Primary light | `#e2c09b` | — |
| Accent (cart badge) | `#ef4444` | Cart count badge |
| Search bg | `#ddeaff` | Search input background on focus |
| Text | `#1d1f1f` | Offers link, hero heading |
| Text muted | `#6b7280` | Search placeholder, hero phone |
| Hover neutral | `#f3f4f6` | User menu + cart wrapper hover background |
| Footer bg | `#2c241b` | Dark footer background |
| Font | `"Cairo"` | `--font-main` variable (Google Fonts, imported at top of style.css) |

## Salla Web Components

`index.html` uses 80+ `salla-*` custom elements that hydrate client-side. Key ones touched by `script.js`:

- `salla-search` — cloned from `.top-navbar` into main nav
- `salla-cart-summary` — repositioned; internal icon styled via CSS overrides
- `salla-user-menu` — repositioned; trigger collapsed to icon-only
- `salla-slider` — Swiper-based slider; accessed via `sliderHost.querySelector(".swiper").swiper` for param overrides

**Salla component quirks:**
- Components hydrate asynchronously. Use `waitForElement` + `STATE.initialized` guards to prevent double-runs.
- Salla may apply inline styles that override CSS. Use JS `element.style.property` or `setProperty(..., "important")` to win over inline styles.
- Do **not** modify Salla component internals directly. Use CSS overrides or DOM reparenting.
- Swiper instances are accessible at `swiperContainer.swiper` after hydration. Store original param values before overriding to support resize restoration.

## Sibling Projects (same git repo)

| Directory | Platform | Relevance |
|---|---|---|
| `alitqan/` | Salla | Most mature Salla customization. Has `ProductCards`, `HeroSlider`, `BestOffersSection` modules — good reference. |
| `ilora/` | Salla | Most detailed CLAUDE.md. Same IIFE+module pattern with `BestSellers` and `FeaturedProducts` modules. |
| `umami/` | Zid | Different platform (jQuery + Slick). Different patterns. |
| `taylan/` | Zid | Slider reinitialization patterns. |

No shared code or build tooling between them.

## When Modifying

- **JS**: Add new modules as object literals inside the IIFE following the `Header`/`Footer` pattern. Use `waitForElement` for anything depending on Salla components loading. Guard with `STATE.initialized` flags. Wire up in `initialize()` with the standard readyState check pattern. Register new observers in `STATE.observers`.
- **CSS**: Add new sections with `/* ========== Section Name ========== */` comment markers. Target JS-created class names (`.custom-*`) or Salla shadow-DOM-exposed classes (`.s-*`). Maintain consistent responsive breakpoints (1024px, 768px, 480px). Do **not** inject `<style>` tags from JS (see `AboutUsSection` as the existing anti-pattern to avoid).
- **index.html**: Read-only DOM structure reference. Use it to discover selector paths; don't edit it.
- **Observers**: Register in `STATE.observers` and disconnect in the `beforeunload` handler.
- **Category images**: Add new categories to `CategriesSection.categoryImages` keyed by exact Arabic title text.
