# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Umami** (أومامي – بهارات ترفع كل طبق لمستوى جديد) is a spice and seasoning e-commerce store hosted on the **Salla platform** (a Saudi Arabian e-commerce SaaS). The live store URL is `https://salla.sa/umami.store` (redirects to `https://umamistore.shop`). The site is Arabic RTL (`lang="ar"`, `dir="rtl"`).

This project lives in a monorepo alongside three sibling Salla stores (`alitqan/`, `taylan/`, `ilora/`). There is no shared code or build tooling between them.

## Repository Structure

```
umami/
├── index.html      # Full store page (~4,379 lines) — all HTML with inline styles and scripts
├── custom.js       # ALL custom JavaScript — the only JS file to edit
├── custom.css      # ALL custom CSS — the only CSS file to edit
├── script.js       # Salla theme bundle (DO NOT EDIT — CDN download, ~6,095 lines)
├── style.css       # Salla theme CSS (DO NOT EDIT — CDN download, ~31,454 lines)
└── CLAUDE.md       # This file
```

**`script.js` and `style.css` are read-only** CDN snapshots. All custom work goes in `custom.js` and `custom.css`, which are already linked in `index.html`.

## Custom Code Architecture

### `custom.js` — IIFE, `"use strict"`, module pattern

All code lives inside one IIFE. Structure:

```
CONFIG          — selectors, text strings, retry delays
waitForElement  — polls DOM until selector matches (maxRetries × retryInterval ms)
Header          — moves salla-search into custom nav wrapper, replaces menu icon
Hero            — injects CTA button into .s-block--full-banner
Features        — rebuilds .s-block--features items with custom icon/text markup
About           — injects .about-umami section after .s-block--features
PromoBanner     — extracts bgUrl from hidden .banner-entry, exposes as data-promo-img,
                  injects .custom-promo-heading and .custom-promo-banner into .s-block--banners
Analytics       — window.umamiTrack(action, label) → pushes to dataLayer
boot()          — Header runs on DOMContentLoaded; Hero/Features/About/PromoBanner
                  run inside Salla.onReady (or DOMContentLoaded fallback)
```

**Key pattern:** Every module calls `waitForElement(selector, callback)` which retries up to `CONFIG.delays.maxRetries` (15) times at `CONFIG.delays.retryInterval` (300ms) intervals. This handles Salla's async rendering.

**Promo Banner image URL** is available as:
- `document.querySelector('.s-block--banners').dataset.promoImg` — set by JS after init
- `document.querySelector('.s-block--banners .banner-entry').dataset.bg` — raw Salla attribute

### `custom.css` — Section blocks, numbered

| Block | Selector scope | Purpose |
|---|---|---|
| 1. Header | `header`, `.custom-nav-*`, `#mainnav` | Sticky header, custom nav layout |
| 2. Hero | `.s-block--full-banner`, `.hero-*` | Full-banner overlay, CTA button |
| 3. Features | `.s-block--features`, `.feature-*` | 3-column feature grid |
| 4. Accessibility & Print | — | Focus rings, print reset |
| 5. About | `.about-umami*` | Split image+text about section |
| 6. Promo Banner | `.promo-banner-section`, `.custom-promo-*` | Red pill-shaped banner with circle image |

**Design tokens in use** (from Salla's inline `<head>` CSS vars):
- `--color-primary: #ec2d4d` — brand red (Salla var)
- Promo banner uses `#c52640` (darker red) set directly in `custom.css`

## No Build Process

This is a vanilla HTML/CSS/JS site. There is no package manager, bundler, or compilation step. Changes are deployed by uploading files directly through the Salla platform admin panel or via SFTP.

## Architecture

### Salla Platform Integration

- **Store ID:** `1174289352`
- **Store Username:** `umami.store`
- **Theme ID:** `1298199463` (referenced in dataLayer)
- **Theme CDN:** `https://cdn.assets.salla.network/themes/1247874246/1.303.0/`
  - `app.css` → loaded inline in `<head>` (currently saved as `style.css`)
  - `app.js` → loaded via modules (currently saved as `script.js`)
- **Primary CDN:** `https://cdn.salla.network/` and `https://cdn.salla.sa/`

### Key Technologies

All loaded from Salla CDN:

- **Twilight (Salla Web Components):** `https://cdn.salla.network/js/twilight/2.14.353/twilight.esm.js`
  - Core framework providing `<salla-*>` custom elements (product cards, sliders, cart, etc.)
  - Event system via `Salla.onReady()` and `salla.event.dispatchEvents()`
- **Custom Elements:**
  - `<salla-products-list>` — Product grids with infinite scroll
  - `<salla-slider>` — Hero/banner sliders
  - `<salla-add-product-button>` — Add to cart functionality
  - `<salla-menu>`, `<salla-contacts>`, `<salla-social>` — Footer/header components
- **Font:** Cairo (Google Fonts via Cloudflare CDN: `/cf-fonts/v/cairo/5.0.18/`)
- **Icons:** Salla Icons (`https://cdn.salla.network/fonts/sallaicons.css?v=2.0.5`)
- **Lightbox:** FSLightbox (inline styles for image galleries)
- **Video Embed:** lite-youtube (lightweight YouTube embed)
- **Mobile Menu:** Mmenu Light (off-canvas sidebar)

### Analytics & Tracking

- **Google Tag Manager:** `GTM-TGFC6FV` (uses `window.dataLayer`)
- **Salla Events:** Store config and customer data pushed via `salla.event.dispatchEvents()` in inline script (lines 3574–3829)
- **Cookie Management:** Automatic cleanup script preserves essential cookies (GA, FB, Snap, Twitter, etc.) when size exceeds 14KB

### CSS Custom Properties

Defined inline in `<head>` (around line 489):

- `--font-main: "Cairo"`
- `--color-primary: #ec2d4d` (red)
- `--color-primary-dark: #c60727`
- `--color-primary-light: #ff5373`
- `--color-primary-reverse: #fff9ff`

## Page Sections (top to bottom)

| Line Range | Section | Description |
|---|---|---|
| 1–2200 | `<head>` | Meta tags, inline styles (Salla components, FSLightbox, Mmenu, SweetAlert2), Google Fonts, CSS variables, GTM, dataLayer setup |
| 2201–2874 | `<header>` | Top navigation, logo, search, cart, mobile menu trigger |
| 2875 | `<main>` start | Main content wrapper with `id="main-content"` |
| 2880–2900 | Hero banner | Full-width banner section (`.s-block--full-banner`) with background image |
| 2902–3220 | Products section | `<salla-products-list>` with selected products (IDs: 1881557298, 1398152449, 1372398458) |
| 3222–3248 | Features section | 3-column grid (`.s-block--features`) with icons: تسوق آمن, خدمة العملاء, شحن سريع |
| 3250–3253 | Hooks | Salla hook: `<salla-hook name="index:end">` |
| 3254 | `</main>` end | — |
| 3255–3355 | `<footer>` | Store footer with logo, social links, footer menu, contacts, trust badges, copyright |
| 3356–3570 | Inline scripts | Cookie cleanup, Twilight Bundles observer, Salla events dispatcher |
| 3571–4378 | More inline scripts + templates | Event dispatching, store config (JSON), image size calculator template |

## Salla Web Component Patterns

### Salla.onReady

The primary hook for executing code after Salla initializes:

```javascript
Salla.onReady((config) => {
  // config contains store settings, customer data, etc.
  // Safe to interact with salla.* APIs here
});
```

### Event Dispatching

Store configuration and customer data are dispatched via:

```javascript
salla.event.dispatchEvents({
  "twilight::init": { store: {...}, user: {...}, cart: {...} }
});
```

This happens inline around line 3574 after cookie cleanup.

### Product Cards

Custom product cards are rendered with:

```html
<custom-salla-product-card class="s-product-card-entry" id="PRODUCT_ID">
  <!-- Product image, title, price, add-to-cart button -->
</custom-salla-product-card>
```

Wrapped inside `<salla-products-list>` which handles pagination and infinite scroll.

## Development Workflow

### Working with index.html

The file is 4,379 lines. **Always use `offset` and `limit`** when reading it — never try to read it whole.

Key sections:
- `<head>`: Lines 1–2200
- `<header>`: Lines 2201–2874
- `<main>`: Lines 2875–3254
- `<footer>`: Lines 3255–3355
- Inline scripts: Lines 3356–4378

### Adding Custom CSS

Edit `custom.css` directly. Add new blocks following the existing numbered section pattern:

```css
/* ========== N. Section Name ========== */
/* ... rules ... */
/* ========== End Section Name ========== */
```

### Adding Custom JavaScript

Edit `custom.js` directly. Add new module objects inside the IIFE following the existing pattern:

```javascript
const MyModule = {
  init() {
    waitForElement(".target-selector", function (el) {
      MyModule.build(el);
    });
  },
  build(el) {
    // DOM manipulation here
  },
};
```

Then call `MyModule.init()` inside `boot()` alongside the other init calls.

### Things NOT to modify

- Salla CDN script/stylesheet URLs (`cdn.salla.network`, `cdn.assets.salla.network`)
- Inline Twilight initialization scripts (lines 377–395)
- Cookie cleanup script (lines 3420–3570) — preserves marketing/analytics cookies
- `window.dataLayer` setup (lines 498–529) — GTM tracking
- Salla event dispatcher (lines 3574–3829) — core store config
- `<salla-*>` custom element tags — these are managed by Twilight framework

### Common Customizations

**Override product card styling:**
```css
.s-product-card-entry {
  /* Custom styles */
}
```

**Add custom behavior to add-to-cart:**
```javascript
Salla.onReady(() => {
  document.addEventListener('product::added', (event) => {
    console.log('Product added:', event.detail);
    // Custom logic
  });
});
```

**Modify hero banner:**
- Edit section around line 2880
- Change background image in inline `style="background-image: url(...)"`

## Sibling Projects for Reference

This monorepo contains 4 stores:

- **umami/** (this project) — Salla store
- **alitqan/** — Salla store with similar structure
- **taylan/** — Salla store (see for reference patterns)
- **ilora/** — Salla store

All use the same Salla platform and Twilight framework. Code patterns from one can often be adapted to others.

## Store Configuration (from inline JSON)

Key settings from `twilight::init` event (line 3574):

- **Store ID:** `1174289352`
- **Store Country:** Saudi Arabia (SA)
- **Currency:** SAR with custom symbol (ر.س)
- **Arabic Numbers:** Enabled
- **Multilingual:** Disabled (Arabic only)
- **Rating System:** Enabled (product, store, shipping ratings)
- **Blog:** Enabled (likes/comments disabled)
- **Loyalty:** Disabled
- **Tax Number:** Not configured
- **Made in KSA Badge:** Disabled

## Debugging

- **Console Logs:** Check browser console for Salla events (`twilight::initiated`, `product::added`, etc.)
- **Network Tab:** Monitor requests to `api.salla.sa` for cart/product operations
- **Twilight Status:** Check `window.Salla.status` — should be `"ready"` after load
- **Store Config:** Access via `salla.config.all()` after `Salla.onReady()` resolves
