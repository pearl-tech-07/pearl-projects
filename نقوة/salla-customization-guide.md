# Salla Theme Customization Guide
## Professional Rules & Constraints for the نقوة Project

---

## 1. The Constraint Model — Understand It First

Salla gives you exactly **two text fields** in the theme dashboard:

| Field | Maps to | Injected |
|---|---|---|
| Custom CSS | `style.css` | After all theme stylesheets |
| Custom JS | `script.js` | After `app.js`, `home.js`, all theme scripts |

This is not a local dev environment. There is no build step, no bundler, no hot reload.
**Both files are copied and pasted verbatim into Salla.** That is the entire deployment pipeline.

Consequences:
- No `import` / `export` / `require` — plain ES5/ES6 only
- No SCSS, PostCSS, or any preprocessor syntax in CSS
- No npm packages
- External CDN scripts are allowed only if the Salla CSP permits them (test first)
- `app/` is read-only reference — it is a snapshot of what Salla renders, not something you deploy

---

## 2. Load Order — Non-Negotiable

```
product-card.js   ← loaded in <head> as defer
main-menu.js      ← loaded in <head> as defer
─────────────────────────────────────────────
swiper.min.js     ← loaded near </body>
swiper-element-bundle.min.js
app.js            ← defer, near </body>
web-components.js ← defer, near </body>
custom-salla-products-list.js ← defer
─────────────────────────────────────────────
[Custom JS]       ← your script.js, after all of the above
[Custom CSS]      ← your style.css, after all theme CSS
```

What this guarantees:
- By the time `script.js` runs, `Salla`, `Swiper`, and all Web Components are defined
- By the time `style.css` applies, all theme rules are already in the cascade
- `DOMContentLoaded` may have already fired — always guard with `readyState` check

What this does NOT guarantee:
- That Web Components are **hydrated** (their internal DOM is ready) — they hydrate async
- That Swiper instances are **initialised** on their `.swiper` elements — also async
- That dynamically rendered content (product cards from API) is in the DOM

**Rule:** Never assume a DOM element exists at the moment your code runs. Always poll or observe.

---

## 3. CSS Rules

### 3.1 Override Strategy (in strict priority order)

**Level 1 — CSS variable on `:root` (always try this first)**
```css
:root {
  --color-primary: #cab37d;
  --font-main: "Cairo";
}
```
Every `color: var(--color-primary)` rule in the theme will update automatically.
The theme's CSS is written as dual-fallback: `color: #414042; color: var(--color-primary)` —
the variable always wins in every supported browser.

**Level 2 — Same selector, last-wins**
`style.css` loads after all theme CSS. A selector with equal specificity wins by source order.
```css
.s-block--categories .swiper-slide { border-radius: 18px; }
```

**Level 3 — Add one ancestor for specificity**
Only when Level 2 doesn't work because the theme uses a multi-class or ID selector.
```css
body .s-reviews-testimonial { padding: 36px 48px; }
```

**Level 4 — `!important`**
Use only for:
- Salla Web Component shadow DOM internals (no other way in)
- Tailwind `!important` utilities the theme uses that you must override

Never spray `!important` broadly. If you find yourself needing it on more than 2–3 rules in a section, step back and re-examine specificity.

### 3.2 CSS Variables Reference

All variables set in the theme's inline `<style>` block (the correct override targets):

```css
/* Brand */
--color-primary           /* all primary UI colour */
--color-primary-dark      /* hover/active states */
--color-primary-light     /* subtle tints */
--color-primary-reverse   /* text on primary bg */
--font-main               /* body typeface */

/* Header */
--header-bg                        /* nav background */
--header-text-color                /* nav links */
--header-transparent-text-color    /* text when header is transparent */
--header-logo-width                /* desktop logo */
--header-logo-width-mobile         /* mobile logo */

/* Footer */
--footer-bg
--footer-text-color
--footer-first-section-bg          /* upper footer panel */
--footer-second-section-bg         /* lower footer panel */
--footer-first-section-text-color
--footer-second-section-text-color
--footer-second-section-title-color

/* Product Card */
--product-card-bg
--product-card-image-bg
--product-card-text-color
--product-card-btn-bg
--product-card-btn-color
--product-card-border-radius
--product-card-gap
--product-card-image-aspect-ratio  /* default: 3/4 */
--product-card-title-color
--product-card-line-clamp
--product-card-title-font-weight

/* Layout */
--genaral-border-radius            /* note: intentional typo in theme */
--genaral-buttons-border-radius
--genaral-inputs-border-radius
```

### 3.3 Class Naming

All custom classes must be prefixed `nq-` to avoid collision with:
- Tailwind classes (single words like `container`, `flex`, `hidden`)
- Salla component classes (`s-block`, `s-slider`, `s-button`, etc.)
- Web Component internal classes

```css
/* Good */
.nq-testimonial-arrow { ... }
.nq-footer-logo { ... }

/* Bad — collides with Tailwind */
.container { ... }
.flex-center { ... }
```

### 3.4 RTL Rules

The entire store runs `dir="rtl"`. Apply RTL-aware CSS:

```css
/* Use logical properties */
margin-inline-start: 1rem;   /* not margin-right */
padding-inline-end: 0.5rem;  /* not padding-left */
inset-inline-start: 0;       /* not left */
border-inline-end: 1px solid; /* not border-right */
```

When you must use directional properties (e.g., `transform: translateX()`), account for the RTL flip:
- In RTL, "forward/next" visually is to the **left** (negative X)
- Arrow buttons: prev = right side, next = left side

### 3.5 Web Components and Shadow DOM

Salla Web Components (`salla-*`, `aui-*`, `swiper-container`) render some content in Shadow DOM.

**What you CAN style from outside:**
- CSS variables that the component reads (the `--s-*` namespace)
- `::part()` pseudo-elements if the component exposes them
- **Light DOM children** — content slotted into the component is styled normally

**What you CANNOT style from outside:**
- Internal element structure inside a closed shadow root
- Classes that live inside the shadow tree

**Finding exposed parts:** In DevTools, select a `salla-*` element, look for `part="..."` attributes inside its shadow root. Example:
```css
swiper-container::part(button-prev) { border-radius: 50%; }
```

**salla-rating-stars** — renders stars as Light DOM `<span>` elements with class `s-rating-stars-btn-star`. Fully CSS-targetable.

**salla-cart-summary** — renders `.s-cart-summary-wrapper`, `.s-cart-summary-count`, `.s-cart-summary-total` in Light DOM. Fully CSS-targetable.

**custom-salla-product-card** — is a custom Web Component (`customElements.define`) from `product-card.js`. Its inner content is Light DOM. Target `.s-product-card-image`, `.s-product-card-actions`, `.s-product-badge`, etc. normally.

### 3.6 Swiper-Specific CSS

Salla uses **two different Swiper integration patterns** simultaneously:

1. **`salla-slider` (theme component)** — wraps a `.swiper` div with class `s-slider-container`. Arrows are `.s-slider-prev` / `.s-slider-next`. Fully CSS-targetable.

2. **`swiper-container` (Web Component / Swiper Element)** — used in newer blocks like `aui-slider`. Renders in Shadow DOM. Reach arrows with `::part(button-prev)` and `::part(button-next)`.

Do not mix up these two patterns — different CSS selectors apply to each.

### 3.7 Tailwind Compatibility

The theme uses **Tailwind v3 JIT**. Know these constraints:
- Opacity syntax: `rgba(255, 255, 255, 0.5)` — **not** `rgb(255 255 255 / 0.5)`
- Arbitrary values in HTML: `bg-[var(--footer-first-section-bg)]` — these compile to inline-style-like specificity, hard to override. Use the variable itself.
- Do not add Tailwind classes in JS-injected HTML — they won't be in the JIT-compiled CSS. Use your own `nq-*` classes or inline styles for dynamic elements.

---

## 4. JavaScript Rules

### 4.1 File Structure

One IIFE, always. All code lives inside it.

```js
(function () {
  'use strict';

  /* ── CONFIG ─────────────────────────────── */
  const CONFIG = { /* all hardcoded values */ };

  /* ── STATE ──────────────────────────────── */
  const STATE = {
    initialized: {},
    observers: {},
  };

  /* ── UTILITIES ──────────────────────────── */
  // waitForElement, debounce, etc.

  /* ── MODULES ────────────────────────────── */
  // Named object literals with init() methods

  /* ── BOOT ───────────────────────────────── */
  function initialize() { /* wire up all modules */ }
  initialize();

  /* ── CLEANUP ────────────────────────────── */
  window.addEventListener('beforeunload', () => {
    Object.values(STATE.observers).forEach(o => o && o.disconnect());
  });

})();
```

Never add a second IIFE or a top-level `window.onload` handler. All new modules go inside the existing wrapper.

### 4.2 CONFIG Object — Mandatory

Every hardcoded value goes in `CONFIG`. Not inline. This includes:
- CSS selectors
- Timing constants (delays, retry counts)
- Arabic text strings
- SVG markup strings
- Fallback URLs

```js
const CONFIG = {
  selectors: {
    testimonials: '.s-block--custom-testimonials',
    footer: 'footer',
  },
  delays: {
    retryInterval: 300,
    maxRetries: 15,
    debounce: 100,
  },
  text: {
    prevLabel: 'السابق',
    nextLabel: 'التالي',
  },
};
```

### 4.3 Initialization Pattern

Guard against both early and late DOM readiness:

```js
function initialize() {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => Module.init());
  } else {
    Module.init(); // DOM already ready
  }
}
```

### 4.4 When to Use `Salla.onReady()` vs `DOMContentLoaded`

| Scenario | Use |
|---|---|
| Manipulating DOM structure | `DOMContentLoaded` |
| Accessing `salla.cart`, `salla.product`, `salla.user` | `Salla.onReady()` |
| Listening to platform events (`cart:updated`, etc.) | `Salla.onReady()` |
| Reading `salla.config.get()` or `salla.lang.get()` | `Salla.onReady()` |
| Patching Swiper params on a `salla-slider` | `DOMContentLoaded` + `waitForElement` |

`Salla.onReady()` fires after the framework initialises — the config object it passes contains `page.slug`, `page.title`, `user.type`, and other store state.

### 4.5 Waiting for Async DOM

Web Components hydrate asynchronously. Swiper instances initialise asynchronously. Always poll:

```js
function waitForElement(selector, callback, maxRetries = CONFIG.delays.maxRetries) {
  let retries = 0;
  const check = () => {
    const el = document.querySelector(selector);
    if (el) { callback(el); return; }
    if (++retries < maxRetries) setTimeout(check, CONFIG.delays.retryInterval);
  };
  check();
}
```

For Swiper specifically, wait until `el.swiper` is populated:

```js
function waitForSwiper(swiperEl, callback, maxRetries) {
  let retries = 0;
  const check = () => {
    if (swiperEl.swiper) { callback(swiperEl.swiper); return; }
    if (++retries < maxRetries) setTimeout(check, CONFIG.delays.retryInterval);
  };
  check();
}
```

### 4.6 Module Pattern

Each feature is a named object with an `init()` method. Keep modules independent — no cross-module calls except through shared utilities.

```js
const MyFeature = {
  init() {
    if (STATE.initialized.myFeature) return; // guard against double-init
    waitForElement(CONFIG.selectors.myTarget, (el) => {
      this.setup(el);
      STATE.initialized.myFeature = true;
    });
  },
  setup(el) { /* ... */ },
};
```

### 4.7 Salla Event API

Dispatching events (triggering Salla UI actions):
```js
salla.event.dispatch('search::open');
salla.event.dispatch('login::open');
salla.event.dispatch('localization::open');
salla.event.dispatch('cart::open');
```

Subscribing to events:
```js
salla.event.on('product:added', (data) => { /* data.product */ });
salla.event.on('cart:updated', (data) => { /* data.cart */ });
salla.event.on('user:login', (data) => { /* data.user */ });
salla.event.on('page:loaded', () => { /* SPA navigation */ });
```

Note: Events are namespaced with `::` (dispatch) or `:` (listen). Do not confuse the two styles.

### 4.8 Page Detection

```js
// Via body class (available immediately)
document.body.classList.contains('index')    // home
document.body.classList.contains('product')  // product page
document.body.classList.contains('category') // listing page
document.body.classList.contains('cart')     // cart page
document.body.classList.contains('profile')  // user profile

// Via Salla config (available after Salla.onReady)
Salla.onReady((config) => {
  const slug = config.page.slug; // 'index', 'product', 'category', etc.
});
```

### 4.9 DOM Manipulation Safety Rules

**Never** manipulate a DOM node before checking it exists:
```js
// Bad
document.querySelector('.target').style.display = 'none';

// Good
const el = document.querySelector('.target');
if (el) el.style.display = 'none';
```

**Never** re-run initialisation on a node that's already been processed. Use a data attribute or a `STATE.initialized` flag:
```js
if (el.dataset.nqInit) return;
el.dataset.nqInit = 'true';
// now do your work
```

**Never** use `innerHTML` with untrusted data. For injecting custom HTML, use `createElement` + `appendChild` or set `textContent`. SVG strings from your own `CONFIG` are fine via `innerHTML`.

### 4.10 Observer Cleanup

Every `MutationObserver` and `IntersectionObserver` you create must be stored in `STATE.observers` and disconnected on `beforeunload`:

```js
STATE.observers.myFeature = new MutationObserver(callback);
STATE.observers.myFeature.observe(target, { childList: true, subtree: true });
```

The global cleanup handler in `script.js` already handles this:
```js
window.addEventListener('beforeunload', () => {
  Object.values(STATE.observers).forEach(o => o && o.disconnect());
});
```

---

## 5. Working with Salla Web Components

### 5.1 Component Hydration Timing

All Salla components start as `visibility: hidden`. When a component is ready, the `.hydrated` class is added and `visibility: inherit` kicks in. This is intentional — **do not fight it**.

To know when a component is ready:
```js
// Option 1: wait for .hydrated class via MutationObserver
// Option 2: use waitForElement with a selector that requires .hydrated
waitForElement('salla-slider.hydrated', (el) => { ... });

// Option 3: wait for inner DOM that only exists post-hydration
waitForElement('salla-slider .swiper', (el) => { ... });
```

### 5.2 salla-slider

This is the primary carousel component used for categories, testimonials, and image sliders.

Structure after hydration:
```
salla-slider.hydrated
  └── div.s-slider-block__title      (nav arrows live here)
      └── div.s-slider-block__title-nav
          ├── button.s-slider-prev
          └── button.s-slider-next
  └── div.swiper.s-slider-container
      └── div.swiper-wrapper.s-slider-swiper-wrapper
          └── div.swiper-slide (repeated)
```

The Swiper instance is at `swiperContainerEl.swiper`.

When patching Swiper params (e.g., forcing `slidesPerView: 1`), you must update both `params` and `originalParams`, then call `swiper.update()`:
```js
swiper.params.slidesPerView = 1;
if (swiper.originalParams) swiper.originalParams.slidesPerView = 1;
if (swiper.params.breakpoints) {
  Object.keys(swiper.params.breakpoints).forEach(bp => {
    swiper.params.breakpoints[bp].slidesPerView = 1;
  });
}
swiper.update();
```

### 5.3 custom-salla-product-card

This is a custom element from `product-card.js`. It is used everywhere products appear.
Its Light DOM structure:
```
custom-salla-product-card
  └── div.s-product-card-image
      ├── a > img.s-product-card-image-cover.main-image   (main image)
      ├── a > img.s-product-card-image-cover.hover-image  (hover image)
      ├── div.s-product-badge                              (labels)
      ├── salla-button.s-product-card-wishlist-btn        (wishlist)
      └── div.s-product-card-actions
          ├── salla-button.quick-view-btn
          └── salla-add-product-button > salla-button     (add to cart)
  └── div.s-product-card-content (title, price, etc.)
```

Product data is passed as a JSON attribute: `product-card[product='{"id":...}']`

### 5.4 salla-reviews / salla-rating-stars

`salla-reviews` renders testimonial cards entirely in Light DOM. The structure:
```
salla-reviews
  └── div.s-reviews-container
      └── salla-slider (with the testimonials)
          └── swiper-slide
              └── div.s-reviews-testimonial
                  └── div.s-reviews-testimonial__inner
                      ├── div.s-reviews-testimonial__avatar > img
                      └── div.s-reviews-testimonial__text
                          ├── p (review text)
                          └── div.s-reviews-testimonial__name_wrapper
                              ├── div.s-reviews-testimonial__info > h2
                              └── div.s-reviews-testimonial__rating
                                  └── salla-rating-stars
```

`salla-rating-stars` renders stars as Light DOM `<span class="s-rating-stars-btn-star">` elements. The `value` attribute holds the numeric rating. Stars have `.s-rating-stars-selected` when filled.

### 5.5 salla-cart-summary

Renders in Light DOM inside `.header-icon.cartIcon`:
```
salla-cart-summary
  └── a.s-cart-summary-wrapper
      └── div#s-cart-icon
          └── i.s-cart-summary-icon (the cart icon glyph)
      └── span.s-cart-summary-count   (item count badge)
      └── p.s-cart-summary-content
          └── b.s-cart-summary-total  (formatted total price)
```

### 5.6 aui-mega-menu

Desktop navigation. Uses `--header-text-color` and `--aui-mega-menu-*` CSS variables for theming. Internal styling is mostly in a `<style>` block inside the element. You can override via higher-specificity external CSS but be precise — the component has its own cascade.

### 5.7 aui-slider

Used in the "slider-with-background-image" blocks. Wraps a `swiper-container` Web Component. Arrow buttons are accessible via:
```css
swiper-container::part(button-prev) { ... }
swiper-container::part(button-next) { ... }
```
The `swiper-container` itself is not a `salla-slider` — do not apply `s-slider-*` selectors to it.

---

## 6. The Header

The header in this theme (`header.store-header`) has no `.top-navbar`. It is a single-level nav.

```
header.store-header.transparent-header
  └── div#mainnav.main-nav-container   (height: 72px)
      └── div.inner
          └── div.container.header-inner
              ├── button.headerMenuIcon        ← mobile hamburger (inline SVG)
              ├── div.headerLogo               ← .navbar-brand img (main + transparent logo)
              ├── div.hidden.headerMegaMenu    ← desktop nav (aui-mega-menu)
              ├── div.header-icon.searchIcon   ← dispatches search::open
              ├── div.header-icon.authIcon     ← button[aria-label="user-icon"] dispatches login::open
              ├── a.header-icon.wishlistIcon   ← links to /wishlist
              └── div.header-icon.cartIcon     ← salla-cart-summary
```

Key facts:
- `window.header_is_sticky = "1"` is set before the framework loads. Do not touch it.
- The `transparent-header` class adds a second logo (`.transparent-header-logo`) that shows on transparent backgrounds
- The hamburger is `button.headerMenuIcon` with an SVG — **not** `a.mburger i.sicon-menu`
- The auth button is `button[aria-label="user-icon"]` — **not** `salla-user-menu`
- Header height is inline-styled as 72px on `#mainnav`

---

## 7. The Footer

```
footer.footer-2.bg-white
  └── div.grid.grid-cols-1.lg:grid-cols-2
      ├── div.bg-[var(--footer-first-section-bg)]   ← left panel (tagline text)
      └── div.bg-[var(--footer-second-section-bg)]  ← right panel
          ├── img.logo                               ← store logo
          ├── div.grid.grid-cols-3                   ← contact / links / empty
          │   ├── salla-contacts
          │   └── salla-menu[source="footer"]
          ├── salla-social                           ← social icons
          ├── button[dispatches localization::open]  ← language/currency selector
          └── salla-payments                         ← payment icons
```

The footer does **not** have a `.store-footer__inner > .container > div > a > h3` structure — that was from a different theme. The logo in the footer is an `<img>` directly in the right panel's top section.

---

## 8. Key Page Sections (Home Page)

| Section | Selector | Notes |
|---|---|---|
| Fixed banner | `section.s-block.s-block--fixed-banner` | Full-width promotional image |
| Categories | `section.s-block.s-block--categories` | `salla-slider` with category links |
| Products/Tabs | `section.s-block.s-block--tabs-produtcs` | Tabbed product grid with `custom-salla-product-card` |
| Content dividers | `section.divider-section.s-block` | Separator sections |
| Product grids | `section.s-block.container` with `.s-block__title` | Multiple product listing sections |
| Testimonials | `section.s-block.s-block--testimonials` | `salla-reviews` → `salla-slider` |
| Slider with bg | `section.s-block.slider-with-background-image` | `aui-slider` > `swiper-container` |

Product grids display `custom-salla-product-card` elements in a CSS Grid (`grid-template-columns: repeat(5, 1fr); gap: 4px`).

---

## 9. Workflow

```
1. IDENTIFY    Read app/index.html to find the exact selector, structure, and
               CSS variables involved. Never guess selectors.

2. DESIGN      Decide the minimal override needed:
               - CSS var?  → :root override
               - Style only? → CSS rule in style.css
               - DOM change? → JS module in script.js

3. WRITE       Add to style.css or script.js.
               CSS: add to the relevant named section with a comment header.
               JS: add a new module object, call init() from initialize().

4. TEST        Paste style.css into Salla dashboard Custom CSS field.
               Paste script.js into Salla dashboard Custom JS field.
               Save. Hard refresh on the live store.

5. COMMIT      Only commit style.css and script.js.
               Never commit changes to app/.
```

### Section header format for CSS

```css
/* ========== [Section Name] ========== */

/* your rules */

/* ========== End [Section Name] ========== */
```

### Adding a new JS module

1. Define the module object above `initialize()`
2. Add its `init()` call inside `initialize()`
3. If it uses observers, add a key for it in `STATE.observers`
4. If it has a double-init risk, add a key in `STATE.initialized`

---

## 10. Hard Constraints — Never Violate

| Constraint | Reason |
|---|---|
| Never edit `app/` files | They are read-only reference snapshots, not deployed files |
| Never use `document.write()` | Destroys the document |
| Never re-set `window.header_is_sticky`, `window.is_rtl`, `window.locale` | Set by Salla before your code runs |
| Never monkey-patch `Salla.*` or `salla.*` internals | Breaks platform functionality unpredictably |
| Never import/require/export | Not supported — plain scripts only |
| Never add a second IIFE | All code in the existing wrapper |
| Never target `salla-user-menu` | This theme uses a plain `button[aria-label="user-icon"]` |
| Never apply Tailwind classes to JS-injected elements | They won't be in the compiled CSS |
| Never use hardcoded values inline in JS | All constants go in `CONFIG` |
| Never style without reading the source first | Guessed selectors waste time and break things |
