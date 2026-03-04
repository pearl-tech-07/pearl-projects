# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## Project Overview

**نقوة** (Nqwa) is a Saudi gifting & distribution e-commerce store on the Salla platform.

- Live store: `https://nqwa-sa.com`
- Salla theme: **Luxe** — version `1.40.0`, base theme ID `1739537572`
- Customization layer theme ID: `2060574316` (store-specific overlay)
- Store language: Arabic (`dir="rtl"`, `lang="ar"`)

---

## Repository Structure

```
app/        — READ-ONLY. Live snapshot of the rendered theme for selector/structure reference.
              Never edit these files.
style.css   — All CSS customizations   → paste into Salla dashboard "Custom CSS" field
script.js   — All JS customizations    → paste into Salla dashboard "Custom JS" field
```

The `app/` files are rendered output from Salla's CDN:
- `https://cdn.assets.salla.network/themes/1739537572/1.40.0/app.css`
- `https://cdn.assets.salla.network/themes/1739537572/1.40.0/app.js`
- `https://cdn.assets.salla.network/themes/1739537572/1.40.0/home.js`

The actual custom code already injected live is served from:
- `https://cdn.assets.salla.network/themes/customization/683934959/2060574316/1474753333.js`
- `https://cdn.assets.salla.network/themes/customization/683934959/2060574316/1474753333.css`

---

## The Customization Model

Salla exposes exactly **two injection points** in the theme dashboard:
1. **Custom CSS** field → maps to `style.css`
2. **Custom JS** field → maps to `script.js`

Both files are pasted directly into Salla. There is no build step, no bundler, no transpiler.

**Guaranteed load order:**
```
app.css  →  app.js  →  home.js  →  [custom CSS]  →  [custom JS]
```

- `style.css` loads **after** all theme CSS — equal specificity always wins, `!important` rarely needed
- `script.js` loads **after** `app.js` and `home.js` — `Salla.*` global is already available

---

## Design System

These CSS variables are set in the theme's inline `<style>` block (see `app/index.html` ~line 1331) and are the correct override targets:

| Variable | Default value | Purpose |
|---|---|---|
| `--color-primary` | `#504e4e` | All primary-colored UI elements |
| `--color-primary-dark` | `#2a2828` | Hover/dark states |
| `--color-primary-light` | `#767474` | Subtle accents |
| `--color-primary-reverse` | `#ffffff` | Text on primary bg |
| `--font-main` | `DINNextLTArabic-Regular` | Body font |
| `--header-bg` | `#ffffff` | Header background |
| `--header-text-color` | `#000000` | Nav text |
| `--header-logo-width` | `35px` | Desktop logo width |
| `--header-logo-width-mobile` | `35px` | Mobile logo width |
| `--footer-bg` | `#000` | Footer background |
| `--footer-first-section-bg` | `#141414` | Upper footer bg |
| `--footer-second-section-bg` | `#000000` | Lower footer bg |
| `--footer-first-section-text-color` | `#ac8f59` | Upper footer text |
| `--footer-second-section-title-color` | `#ac8f59` | Footer heading color |
| `--product-card-bg` | `#f3f4f6` | Product card background |
| `--product-card-btn-bg` | `#ac8f59` | Add-to-cart button bg |
| `--product-card-title-color` | `#ac8f59` | Product title color |
| `--product-card-image-aspect-ratio` | `3/4` | Card image ratio |
| `--genaral-border-radius` | `3px` | Default border radius |
| `--genaral-buttons-border-radius` | `5px` | Button border radius |
| `--genaral-inputs-border-radius` | `10px` | Input border radius |

**Overriding design tokens** — always prefer `:root` variable overrides in `style.css`:
```css
:root {
  --color-primary: #cab37d;
  --font-main: "Cairo";
}
```

The theme's CSS fallbacks are written as `color: #414042; color: var(--color-primary)` — the variable always wins in modern browsers.

**Font**: Cairo is loaded via Google Fonts (`@import` at top of `style.css`). The theme default is `DINNextLTArabic-Regular` from Salla CDN.

**Breakpoints**: sm ≥ 640px, md ≥ 768px, lg ≥ 1024px, xl ≥ 1280px (Tailwind v3).

**Salla icons**: `<i class="sicon-{name}">` — see `sallaicons.css` on the Salla CDN.

---

## CSS Override Strategy

Apply overrides in this order of preference:

1. **CSS variable on `:root`** — cheapest, affects all dependent rules automatically
2. **Same selector as the theme** — `style.css` loads last so equal specificity wins
3. **Add one ancestor** — use only when equal specificity is not enough:
   ```css
   body .s-block--categories .swiper-slide { ... }
   ```
4. **`!important`** — only for Salla Web Component shadow DOM parts with no exposed CSS variable

### Class naming
Prefix all new utility/custom classes with `nq-` to avoid collisions with Tailwind or Salla classes.

### RTL awareness
The entire store is RTL. Use logical CSS properties:
- `margin-inline-start` not `margin-right`
- `padding-inline-end` not `padding-left`
- Tailwind `rtl:` variants appear in the theme — mirror the pattern in custom classes

---

## Key DOM Selectors (from `app/index.html`)

| Element | Selector |
|---|---|
| Page wrapper | `.app-inner` |
| Header | `header.store-header` |
| Main nav container | `#mainnav` |
| Nav inner | `#mainnav .inner` |
| Header container | `#mainnav .inner .container.header-inner` |
| Hamburger button | `button.headerMenuIcon` (contains inline SVG, not sicon) |
| Logo | `.header-icon.headerLogo .navbar-brand img` |
| Mega menu | `.hidden.headerMegaMenu` / `aui-mega-menu` (Web Component) |
| Search icon | `.header-icon.searchIcon` — button dispatches `salla.event.dispatch('search::open')` |
| Auth/user button | `.header-icon.authIcon button[aria-label="user-icon"]` — dispatches `login::open` |
| Wishlist link | `a.header-icon.wishlistIcon` |
| Cart icon wrapper | `.header-icon.cartIcon` |
| Cart component | `salla-cart-summary` |
| Cart link | `.s-cart-summary-wrapper` |
| Cart icon inner | `#s-cart-icon` |
| Cart count | `.s-cart-summary-count` |
| Cart total | `.s-cart-summary-total` |
| Search modal | `.s-search-modal` |
| Main content | `#main-content` |
| Categories section | `section.s-block--categories` |
| Tabs/products block | `section.s-block--tabs-produtcs` |
| Testimonials block | `section.s-block--testimonials` / `section.s-block--custom-testimonials` |
| Footer | `footer` |
| Footer inner | `footer > div.store-footer__inner` |

**Important facts about this theme:**
- The hamburger is `button.headerMenuIcon` containing an inline SVG (3 horizontal paths) — **not** `a.mburger` with `i.sicon-menu`
- The user login is `button[aria-label="user-icon"]` dispatching `login::open` via `salla.event.dispatch` — **not** `salla-user-menu`
- Search is a modal opened by dispatching `search::open` — **not** an inline expanded search bar
- `window.header_is_sticky = "1"` is set before framework load — do not re-set it
- `window.imageZoom = "1"` enables zoom on product images
- `window.is_rtl = true` and `window.locale = "ar"` are set at page end

---

## JS Customization Rules

### Structure
All JS must be wrapped in a **single IIFE** with `'use strict'`:

```js
(function () {
  'use strict';

  // CONFIG, STATE, modules, then initialize()
})();
```

### Entry point pattern (currently used in `script.js`)
```js
function initialize() {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => Module.init());
  } else {
    Module.init();
  }
}
initialize();
```

This project **does not wrap modules in `Salla.onReady()`** — modules initialize on `DOMContentLoaded`. Use `Salla.onReady()` only if you need to access Salla services (cart, product, user APIs).

### Salla API surface
```js
Salla.onReady(cb)                    // fires after Salla framework init; cb receives config
Salla.event.dispatch('event::name')  // fire a platform event (e.g. 'search::open', 'login::open')
salla.event.on('event', cb)          // subscribe to platform events
salla.lang.get('key')                // localised string lookup
salla.config.get('path')             // access config values
salla.cart, salla.product, salla.user // core services
```

### Common Salla events
```
product:added      — item added to cart
cart:updated       — cart contents changed
user:login         — customer authenticated
page:loaded        — SPA page transition complete
search::open       — dispatch to open search modal
login::open        — dispatch to open login modal
```

### Page detection
```js
document.body.classList.contains('index')    // home page
document.body.classList.contains('product')  // product detail
document.body.classList.contains('category') // category listing
document.body.classList.contains('cart')     // cart page
// or:
window.dataLayer[0].page.pageName            // 'home', 'product', etc.
```

### Module pattern
Each feature is a named object literal with an `init()` method:
```js
const MyModule = {
  init() {
    waitForElement('.target-selector', (el) => {
      this.doWork(el);
    });
  },
  doWork(el) { /* ... */ }
};
```

### Utility functions (already in `script.js`, reuse them)
- **`waitForElement(selector, callback, maxRetries)`** — polls DOM with `setTimeout` retries (default: 15 retries × 300ms)
- **`debounce(func, delay)`** — standard debounce
- **`createPlaceholder(height, className)`** — shimmer skeleton div

### Never do
- Modify or read files from `app/` to copy logic — read for reference only
- Monkey-patch `Salla.*` internals
- Use `document.write()`
- Re-set `window.header_is_sticky`, `window.is_rtl`, or `window.locale`
- Add a second IIFE — keep all code in the single existing wrapper
- Load external scripts dynamically (Salla CSP may block them)

---

## Salla Platform Gotchas

- **Web Components are `visibility: hidden` until hydrated** — the `<style data-styles="">` block at the top of `<head>` handles this with `.hydrated { visibility: inherit }`. Never fight this timing.
- **Shadow DOM** — Salla components may use Shadow DOM. Reach inside only via exposed CSS variables (`--s-*`) or `::part()` if available.
- **`aui-mega-menu`** is a custom Web Component with internal styles — it uses `--header-text-color` and `--aui-mega-menu-*` variables for theming.
- **Swiper instances** are attached as `.swiper` property on the `.swiper` DOM element after hydration. Access via `el.swiper` after the component is ready.
- **Tailwind v3 JIT** — the theme uses `rgba(R, G, B, opacity)` syntax, not the slash `/` syntax. Match this when writing inline style or referencing Tailwind opacity utilities.
- **`salla-cart-summary`** is a Web Component — count and total live inside it as `.s-cart-summary-count` and `.s-cart-summary-total` in Light DOM (slotted), so they are CSS-targetable.
- **Cloudinary** is used for custom uploaded assets: `https://res.cloudinary.com/dp3p3jbcg/...`

---

## Workflow

1. **Read** the relevant section of `app/index.html` or `app/app.css` to confirm the exact selectors and structure before writing any code.
2. **Write** overrides in `style.css` (CSS) or `script.js` (JS) — never touch `app/`.
3. **Test** by pasting file content into the Salla dashboard custom fields.
4. **Commit** only `style.css` and `script.js`.

---

## Currently Implemented (`style.css` + `script.js`)

### CSS (`style.css`)
- `:root` overrides: font → Cairo (Google Fonts), primary colour palette → gold (`#cab37d`)
- Categories section: custom swiper layout — centred, gapped, category icons hidden, gold text, card background image overlay
- Tabs/products section: centred tab bar, transparent outlined tab buttons in gold
- Testimonials section: full custom layout — 1-slide-per-view forced, avatar moved into name row, floating prev/next arrows outside card, single-star + numeric rating display, mobile responsive

### JS (`script.js`)
- **`Testimonials` module** — waits for `.s-block--custom-testimonials`, patches Swiper params (1-slide, no centering), restructures card DOM (`.km-author-right` wrapper), injects `.km-rating-number` span, builds floating arrow buttons
- **`Footer` module** — replaces footer store-name `<h3>` with a logo `<img>` sourced from `.navbar-brand img` or a Cloudinary fallback URL

### CONFIG object (`script.js`)
All hardcoded values (selectors, delays, Arabic text strings, SVG markup) live in the top-level `CONFIG` object — update values there, not inline.

### STATE object (`script.js`)
Holds `initialized` flags (prevent double-init) and `observers` map (MutationObserver / IntersectionObserver refs). All observers are disconnected on `beforeunload`.
