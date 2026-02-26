# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

This repository contains the **compiled/built output** of a Salla e-commerce platform theme called **theme-luxe** for the store **نقوة** (Nqwa) at nqwa-sa.com. The original source files (SCSS, TypeScript, Twig/template files) are **not present** in this repo — only the webpack build artifacts are tracked here.

## Architecture

### What this repo contains

- `app/index.html` — A large (838KB) rendered HTML snapshot of the store's homepage, with all analytics tags, Salla web components, and Swiper styles inlined.
- `app/app.js`, `app/home.js`, `app/product-card.js`, `app/web-components.js`, `app/main-menu.js`, `app/custom-salla-products-list.js` — Webpack 5 development-mode bundles (built with `eval` devtool, so they contain embedded source maps). Not intended to be human-readable.
- `app/app.css` — Compiled CSS bundle from `src/assets/styles/app.scss` (SCSS + Tailwind CSS with `@apply` directives).
- `style.css` / `script.js` (root) — Empty placeholder files.

### Salla Platform

The theme runs on the **Salla** e-commerce platform. It uses Salla's custom HTML web components extensively:
- `salla-product-card`, `salla-products-list`, `salla-products-slider`
- `salla-button`, `salla-modal`, `salla-drawer`
- `salla-cart-summary`, `salla-quick-buy`, `salla-quantity-input`
- `salla-menu`, `salla-search`, `salla-user-menu`
- And many more — all defined via `salla-*` custom elements

Theme assets are served from Salla's CDN: `cdn.assets.salla.network/themes/1739537572/1.40.0/`

### Key Libraries (from bundle source maps)

- **Swiper 12.1.0** — Touch slider/carousel
- **MMenu Light** — Off-canvas mobile navigation
- **Tailwind CSS** — Used via SCSS `@apply` directives (not utility classes directly in HTML)
- **Babel 7** + **TypeScript** — Transpilation
- **pnpm** — Package manager (inferred from `.pnpm` paths in node_modules)

### Localization

The page is fully RTL with `lang="ar" dir="rtl"`. All UI text is in Arabic. CSS includes dedicated RTL/LTR sections.

## Working with this repo

Since source files are absent, modifications should target:
1. **`app/index.html`** — For structural changes to page layout and Salla component configuration
2. **`app/app.css`** — For style overrides (this is a compiled file; changes must be made carefully and will be overwritten by a theme rebuild)
3. **`style.css`** (root) — Intended as a custom CSS override file injected alongside the theme

There is no build pipeline in this repository. The webpack bundles are outputs from the upstream theme-luxe source project.
