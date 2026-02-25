# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a custom storefront theme for the **Salla e-commerce platform** (Arabic language, RTL layout). The project consists of three main files that customize and enhance the default Salla store interface:

- `index.html` - Main HTML structure with Salla web components (~16,800 lines)
- `alitqan.js` - Custom JavaScript for UI enhancements (~900 lines)
- `alitqan.css` - Custom styling and layout overrides (~1,800 lines)

**No build process required** - Files are deployed directly to Salla platform. Changes to these files are immediately reflected after upload to the Salla store theme editor.

## Development Workflow

### Making Changes

1. **Direct file editing** - This is a vanilla HTML/CSS/JS project with no build step
2. **Local testing** - Open `index.html` in a browser, but note that Salla web components won't fully work without the Salla platform backend
3. **Version control** - Use git to track changes (already initialized)
4. **Deployment** - Upload modified files through Salla store admin panel

### Testing Changes

- **Local preview**: Limited functionality due to Salla component dependencies
- **Salla preview mode**: Use Salla's theme editor preview feature for accurate testing
- **Test on actual store**: Changes should be tested on the live store or staging environment

## Architecture

### JavaScript Module Structure

The codebase follows a **modular pattern** using object literals wrapped in an IIFE (Immediately Invoked Function Expression). Each major UI component is encapsulated in its own module object:

```javascript
(function() {
  "use strict";

  const CONFIG = { /* selectors, delays, placeholders */ };
  const STATE = { /* initialization flags, observers */ };

  const Header = { init(), restructure(), ... };
  const HeroSlider = { init(), loadSwiper(), extractSlideData(), ... };
  const LogosSlider = { init(), restructure() };
  const BestOffersSection = { init(), waitForElements(), restructure() };
  const ProductCards = { init(), process(), enhanceAddToCartButton(), ... };
  const BigDevicesBanners = { init() };
  const FullBannerSection = { init() };
  const FooterAndWhatsApp = { init() };
  const Footer = { init() };

  initialize(); // Main initialization function
})();
```

### Key Modules

1. **Header** (alitqan.js:101-171)
   - Hides default top navbar
   - Restructures navigation to add custom search and contact button
   - Creates WhatsApp contact button (https://wa.me/966536833010)

2. **HeroSlider** (alitqan.js:174-340)
   - Dynamically loads Swiper.js library from CDN
   - Extracts slide data from existing Salla slider
   - Rebuilds slider with coverflow effect and custom navigation
   - Uses fallback data if no slides found

3. **LogosSlider** (alitqan.js:342-403)
   - Restructures logos section layout
   - Adds divider lines and custom icon styling
   - Uses placeholder during loading

4. **BestOffersSection** (alitqan.js:405-498)
   - Combines banners and product slider into single section
   - Waits for both elements before restructuring
   - Adds custom title "الشاشات" (Screens)

5. **ProductCards** (alitqan.js:501-693)
   - Enhances product cards with custom add-to-cart buttons
   - Uses IntersectionObserver for lazy processing
   - Handles cleanup to prevent memory leaks
   - Processes Salla web components after rendering

6. **FooterAndWhatsApp** (alitqan.js:760-795)
   - Adds floating WhatsApp button with pulse animation
   - Positioned fixed at bottom-right

7. **Footer** (alitqan.js:796-833)
   - Adds custom footer logo
   - Handles responsive image sizing

### Initialization Pattern

Each module is initialized based on document ready state:

```javascript
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => Module.init());
} else {
  Module.init();
}
```

### Module Execution Order

Modules initialize at different lifecycle stages to ensure dependencies are met:

1. **DOMContentLoaded** - Runs when HTML is parsed (before images/styles fully loaded):
   - Header (alitqan.js:1100-1104)
   - HeroSlider (alitqan.js:1106-1110)
   - LogosSlider (alitqan.js:1113-1117)
   - BigDevicesBanners (alitqan.js:1127-1133)
   - ProductCards (alitqan.js:1136-1139) - Sets up observers early
   - FullBannerSection (alitqan.js:1142-1148)
   - FooterAndWhatsApp (alitqan.js:1151-1157)
   - Footer (alitqan.js:1160-1164)

2. **window.load** - Runs after all resources (images, styles) are loaded:
   - BestOffersSection (alitqan.js:1120-1124) - Waits for full page load before restructuring

3. **Deferred initialization** - ProductCards init is called again after BestOffersSection completes:
   - BestOffersSection triggers ProductCards.init() after 300ms (alitqan.js:573-575)
   - Ensures product cards in dynamically created sections are processed

**Important**: The order matters because:
- BestOffersSection moves DOM elements, so it needs to run after initial layout
- ProductCards needs to process cards both initially and after BestOffersSection restructures
- Header modifications should happen early to prevent layout shift

### State Management

- **STATE.initialized**: Tracks which modules have been initialized to prevent duplicate runs
- **STATE.observers**: Stores IntersectionObserver instances for proper cleanup

### Configuration-Driven Design

The codebase uses a centralized CONFIG object (alitqan.js:5-75) for all configuration values:

**Benefits:**
- Single source of truth for all settings
- Easy localization (all Arabic text in `CONFIG.text`)
- Simple environment switching (change phone number, CDN URLs, etc. in one place)
- No magic strings scattered throughout code

**Key Configuration Groups:**
```javascript
CONFIG = {
  selectors: { /* All DOM query selectors */ },
  placeholders: { /* Loading placeholder heights */ },
  delays: { /* Timing constants */ },
  contact: {
    phone: "966536833010",
    getWhatsAppURL() { return `https://wa.me/${this.phone}`; }
  },
  text: { /* All user-facing strings */ },
  cdn: { /* External library URLs */ },
  assets: { /* Image/icon URLs */ },
  fallbackSlides: [ /* Default hero slider content */ ]
}
```

**When modifying:**
- Always check CONFIG first before changing hardcoded values
- Use `CONFIG.text` functions for dynamic strings (e.g., `CONFIG.text.slideTitle(index)`)
- Add new configuration values to appropriate section in CONFIG

### Utilities

- `debounce(func, delay)` - Debounces function calls (alitqan.js:92-98)
- `createPlaceholder(height, className)` - Creates loading placeholders with shimmer animation (alitqan.js:101-113)
- `waitForElement(selector, callback, maxRetries)` - Polls for element existence with retry logic, defaults to 15 retries at 300ms intervals (alitqan.js:116-139)

## CSS Architecture

The stylesheet follows a **component-based approach** with clear section markers:

### Main Sections

1. **Header Styles** (alitqan.css:1-340)
   - Sticky header with shadow
   - Custom search bar with expand animation
   - Contact button styling
   - Mobile responsive adjustments

2. **Hero Slider** (alitqan.css:341-580)
   - Coverflow effect styles
   - Navigation buttons and pagination
   - Gradient overlays on slides
   - Responsive breakpoints for mobile

3. **Logos Slider** (alitqan.css:581-720)
   - Title and divider styling
   - Grid layout for logos
   - Hover effects

4. **Banners Section** (alitqan.css:721-950)
   - Combined section layout
   - Banner grid responsive design
   - Custom title positioning

5. **Product Cards** (alitqan.css:951-1400)
   - Custom add-to-cart button styles
   - Card hover effects
   - Price and discount styling

6. **Footer** (alitqan.css:1401-1650)
   - Footer features section
   - Custom logo placement
   - Social links styling

7. **WhatsApp Button** (alitqan.css:1651-1739)
   - Fixed positioning
   - Pulse animation keyframes
   - Mobile responsive sizing

### Key CSS Patterns

- RTL (right-to-left) layout throughout
- Heavy use of CSS Grid and Flexbox
- Shimmer loading animations
- Responsive breakpoints at 768px and 1024px
- CSS custom properties for colors (though minimal usage)

## Salla Platform Integration

This theme works with **Salla web components**, which are custom elements prefixed with `salla-`:

- `salla-button` - Custom button component
- `salla-cart-summary` - Shopping cart display
- `salla-search` - Search functionality
- `salla-products-slider` - Product carousel
- `salla-add-product-button` - Add to cart buttons

These components are part of Salla's theming system and are hydrated client-side.

## Important Considerations

### When Modifying JavaScript

1. **Respect initialization state** - Check `STATE.initialized` before re-running modules
2. **Clean up observers** - Always disconnect IntersectionObservers before page unload
3. **Use waitForElement** - Salla components load asynchronously; wait for them before manipulation
4. **Preserve RTL direction** - All text and layout should support right-to-left Arabic
5. **Test responsive breakpoints** - Mobile behavior differs significantly from desktop

### When Modifying CSS

1. **Maintain RTL support** - Use logical properties or right/left swaps appropriately
2. **Preserve Salla component styling** - Don't override core Salla component internals
3. **Keep section markers** - Comments like `/* ========== Start Header ============*/` help navigation
4. **Test mobile responsiveness** - Many sections have `@media (max-width: 768px)` rules

### When Modifying HTML

1. **Don't edit Salla components directly** - The HTML contains Salla web components that are auto-generated
2. **Preserve data attributes** - Salla uses custom data attributes for functionality
3. **Keep Arabic content** - All user-facing text is in Arabic

## Common Modification Scenarios

### Changing Contact WhatsApp Number
The WhatsApp phone number is centralized in the CONFIG object:
- Update `CONFIG.contact.phone` (alitqan.js:33-38)
- This automatically updates both the header contact button and floating WhatsApp button

### Modifying Hero Slider Settings
- Adjust Swiper config in `HeroSlider.initSwiper()` at alitqan.js:315-373
- Update fallback slides in `CONFIG.fallbackSlides` (alitqan.js:55-74)
- Modify Swiper CDN versions in `CONFIG.cdn` if needed

### Changing UI Text and Labels
All user-facing text is centralized in `CONFIG.text` (alitqan.js:39-47):
- `CONFIG.text.contactUs` - Header contact button text
- `CONFIG.text.addToCart` - Product card button text
- `CONFIG.text.screens` - Best offers section title
- Modify these for easy localization or text changes

### Customizing Product Card Behavior
- **Button text**: Modify `CONFIG.text.addToCart` to change add-to-cart button text
- **Button styling**: Update CSS in alitqan.css:1276-1299
- **Shadow DOM access**: Product card enhancements in `ProductCards.performModifications()` (alitqan.js:782-866)
- **Retry logic**: Adjust retry count and delays in `ProductCards.scheduleRetry()` if shadow DOM takes longer to load

### Adjusting Loading Placeholders
- Change placeholder heights in `CONFIG.placeholders` (alitqan.js:21-26)
- Modify shimmer animation in `createPlaceholder()` function (alitqan.js:101-113)
- Adjust loading state CSS for hero slider (alitqan.css:336-365)

## Performance Notes

- **Swiper.js loads dynamically** - Only loaded when needed for hero slider
- **IntersectionObserver** - Used for lazy processing of product cards
- **Debouncing** - Applied to scroll/resize handlers
- **Cleanup on unload** - Prevents memory leaks by disconnecting observers

## Error Handling and Fallback Strategies

The codebase implements defensive programming with multiple fallback mechanisms:

### HeroSlider Fallbacks
1. **CDN failure**: If Swiper.js fails to load from CDN, shows original Salla slider (alitqan.js:231-238)
2. **Initialization failure**: If Swiper constructor throws error, shows original Salla slider (alitqan.js:366-371)
3. **No slider data**: Uses hardcoded fallback slides from `CONFIG.fallbackSlides` (alitqan.js:272-274)
4. **DOM timing issues**: Multiple initialization attempts with setTimeout delays

### ProductCards Retry Logic
- **Shadow DOM not ready**: Exponential backoff retry (100ms → 200ms → 400ms → 800ms → 1600ms)
- **Max retries**: 5 attempts before giving up silently
- **Graceful degradation**: If shadow DOM access fails, card still displays with default Salla styling
- **Validation**: Checks for shadow root and button elements before modification

### BestOffersSection Timeouts
- **10-second timeout**: Removes loading placeholders even if products fail to load (alitqan.js:604-612)
- **MutationObserver**: Watches for product cards to appear before removing placeholders
- **Multiple sliders**: Each slider processed independently, tracked in Set to prevent duplicates

### General Error Handling
- **Null checks**: All modules check if required elements exist before proceeding
- **Try-catch blocks**: Used in critical sections like Swiper initialization and DOM manipulation
- **Console logging**: Errors logged with module prefix for easier debugging
- **Early returns**: Functions return early if prerequisites not met, avoiding cascading failures

### CSS Layout Reservations
- **Placeholder heights**: Reserve space before JS loads to prevent layout shift
- **Min-height rules**: Applied to sections to maintain layout stability
- **Shimmer animations**: Visual feedback during loading states
- **Transition classes**: `.hero-loaded`, `.combined` added when ready to prevent FOUC (Flash of Unstyled Content)

## Browser Compatibility

This code assumes modern browser support for:
- **ES6+ syntax**: const, arrow functions, template literals, destructuring
- **DOM APIs**: MutationObserver, IntersectionObserver, customElements.whenDefined
- **CSS features**: Grid, Flexbox, CSS animations, transforms, backdrop-filter
- **Web Components**: Shadow DOM access for Salla components
- **Network**: Fetch API for dynamic CDN loading

**Minimum browser versions** (estimated):
- Chrome 61+, Safari 10.1+, Firefox 60+, Edge 79+
- No IE11 support due to ES6 syntax and modern DOM APIs

## Known Issues and Warnings

### Critical Issues

1. **Multiple Best Offers Sliders** - The HTML contains multiple slider IDs (`#best-offers-3-slider`, `#best-offers-4-slider`, etc.). The JavaScript now handles all sliders dynamically using `CONFIG.selectors.bestOffersSlider` selector pattern (`[id^="best-offers-"][id$="-slider"]`). Each slider is tracked in `STATE.initialized.bestOffersSliders` Set to prevent duplicate processing.

2. **Shadow DOM Dependencies** - Product card enhancements rely on Salla component internal structure (Shadow DOM). If Salla updates their components, the following may break:
   - Button text modifications (`ProductCards.performModifications()` at alitqan.js:782-866)
   - Icon SVG replacement (shopping bag → cart icon)
   - The code includes retry logic with exponential backoff (up to 5 retries) to handle delayed shadow DOM rendering
   - Validation checks exist for missing shadow DOM elements - warnings logged but doesn't crash

3. **JS-Created Elements** - Approximately 35% of CSS (~600-700 lines) targets elements created by JavaScript:
   - `.hero-swiper`, `.bk-slider` (HeroSlider module)
   - `.custom-header-search`, `.custom-contact-btn` (Header module)
   - `#custom-combined-section`, `.custom-combined-section` (BestOffersSection - creates multiple instances)
   - `.whatsapp-button` (FooterAndWhatsApp)
   - **Impact**: Users without JavaScript enabled will see:
     - Original Salla components (unmodified)
     - Loading placeholders that don't disappear
     - Missing custom features (WhatsApp button, custom search, etc.)
   - **Mitigation**: Layout reservations in CSS (min-height on sections) prevent major layout shifts

4. **Z-Index Layering** - Custom header search results require careful z-index management to appear above hero slider:
   - Header/search: z-index 1000-10002
   - Hero slider: z-index 1
   - If search results appear behind content, check alitqan.css:507-559

### Important Notes

- **CONFIG object**: Contains all selectors, delays, and configuration. Recent updates centralized phone numbers and text strings here for easier maintenance. Organized into sections:
  - `CONFIG.selectors` - DOM query selectors
  - `CONFIG.placeholders` - Loading placeholder heights
  - `CONFIG.delays` - Timing constants (debounce, retry intervals)
  - `CONFIG.contact` - WhatsApp contact info with helper method
  - `CONFIG.text` - All user-facing text for localization
  - `CONFIG.cdn` - External library URLs (Swiper.js)
  - `CONFIG.assets` - Image/icon URLs
  - `CONFIG.fallbackSlides` - Default hero slider content

- **STATE.initialized**: Tracks initialization state per module to prevent duplicate runs. `STATE.initialized.bestOffersSliders` uses a Set to track individual slider IDs since multiple can exist on the page.

- **Fallback Mechanisms**:
  - HeroSlider: Shows original Salla slider if Swiper fails to load or initialize (alitqan.js:374-383, 408-416)
  - ProductCards: Retry logic with exponential backoff if shadow DOM not ready
  - BestOffersSection: Timeout fallback (10s) to remove placeholders even if products don't load

- **RTL Layout**: All modifications must preserve right-to-left text direction for Arabic content. CSS uses `right`/`left` properties explicitly rather than logical properties to ensure RTL compatibility.

- **Performance Considerations**:
  - IntersectionObserver used for lazy processing of product cards
  - Debouncing on mutation observers (100ms default)
  - Swiper.js loaded dynamically only when hero slider is present
  - Cleanup handlers prevent memory leaks (disconnects observers on page unload)

## Commit History Context

Recent significant architectural changes:

- **Best offers refactor**: Changed from hardcoded single slider (`#best-offers-4-slider`) to dynamic multi-slider support using pattern matching. Each slider now tracked independently in `STATE.initialized.bestOffersSliders` Set.

- **CONFIG centralization**: Moved hardcoded strings, phone numbers, and configuration into centralized CONFIG object for easier maintenance and localization.

- **Hero slider reliability**: Added multiple fallback mechanisms - CDN loading error handling, Swiper initialization validation, and graceful degradation to original Salla slider.

- **Product cards retry logic**: Implemented exponential backoff retry system to handle delayed shadow DOM rendering in Salla components.

**Git workflow**: Standard git commands work. Check `git log` for detailed commit history. Current branch shown in git status is `main`.

## Debugging Tips

1. **Check browser console** - Modules log initialization and errors with prefixes (e.g., "HeroSlider:", "ProductCards:")
   - Look for warnings about missing elements or shadow DOM access failures
   - Retry attempts are logged only on first retry to reduce console spam

2. **Verify Salla components loaded** - Use DevTools to check if `<salla-*>` elements have rendered
   - Salla components load asynchronously and use shadow DOM
   - `waitForElement()` utility retries up to 15 times (300ms intervals) to find elements

3. **Inspect Shadow DOM** - Product card modifications require Shadow DOM access
   - Open DevTools → Enable "Show user agent shadow DOM" in Settings
   - Navigate to `salla-add-product-button > salla-button > #shadow-root > .s-button-element`
   - Check if structure matches expectations in `ProductCards.performModifications()`

4. **Best Offers Section debugging**:
   - Multiple sliders may exist - check `STATE.initialized.bestOffersSliders` Set
   - Watch for "restructureSingle" console logs showing which sliders are processed
   - 10-second timeout fallback removes placeholders even if products don't load

5. **Hero Slider issues**:
   - If slider doesn't appear, check if `.hero-loaded` class is added to `.s-block--hero-slider`
   - If Swiper CDN fails, original Salla slider should show as fallback
   - Check Network tab for Swiper.js and CSS CDN loading

6. **Test without JS** - Disable JavaScript to see what content is JS-dependent
   - Original Salla components should still display
   - Custom features (WhatsApp button, modified header) will be missing
   - Loading placeholders won't disappear

7. **Mobile testing** - Many components have different mobile layouts
   - Test responsive breakpoints: 1280px, 1024px, 768px, 630px, 480px
   - WhatsApp button repositions on mobile (bottom: 109px instead of 20px)
   - Header search hidden on screens < 1024px

8. **CSS specificity conflicts**:
   - Use DevTools "Computed" tab to see which styles are applied
   - Many custom styles use `#custom-combined-section` or `.custom-combined-section` prefix for specificity
   - Check if `!important` flags are necessary (minimal usage in codebase)

## File References

- **codebase_audit.md** - Comprehensive analysis of selector usage, CSS lifecycle, and technical debt
- **.claude/settings.local.json** - Local Claude Code settings (not committed)
