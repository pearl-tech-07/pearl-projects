(function () {
  "use strict";

  /* ================ Configuration & State ================ */
  const CONFIG = {
    selectors: {
      header: "header.store-header",
      heroSlider: ".s-block--hero-slider",
      logosSlider: ".s-block--logos-slider",
      bannersSection: ".s-block--banners",
      bestOffersSlider: '[id^="best-offers-"][id$="-slider"]', // Dynamic: matches all best-offers sliders
      combinedSection: "#custom-combined-section",
      productCard: ".s-products-slider-card.swiper-slide",
      sallaButtonAddToCart: "salla-button",
      bigDevices: "section.s-block.s-block--banners.container",
      fullBannerSection:
        "section.s-block.s-block--full-banner.s-block--full-bg",
      footerFeaturesSection: "section.s-block.s-block--features.container",
      footer: "footer",
      categoriesSlider: ".s-block--categories .slide--cat-entry",
    },
    placeholders: {
      heroHeight: "700px",
      logosHeight: "200px",
      bestOffersHeight: "330px",
      productCardsHeight: "400px",
    },
    delays: {
      swiperInit: 200,
      debounce: 100,
      maxRetries: 15,
      retryInterval: 300,
    },
    contact: {
      phone: "966536833010",
      getWhatsAppURL() {
        return `https://wa.me/${this.phone}`;
      },
    },
    text: {
      contactUs: "تواصل معنا",
      contactViaWhatsApp: "تواصل معنا عبر واتساب",
      screens: "الشاشات",
      addToCart: "أضف للسلة",
      discoverMore: "اكتشف المزيد",
      slideTitle: (index) => `عنوان السلايد ${index}`,
      slideDescription: (index) => `وصف قصير للسلايد ${index}`,
    },
    cdn: {
      swiperCSS: "https://cdn.jsdelivr.net/npm/swiper@8/swiper-bundle.min.css",
      swiperJS: "https://cdn.jsdelivr.net/npm/swiper@8/swiper-bundle.min.js",
    },
    assets: {
      whatsappIcon: "https://roaaj.sa/svg-image-1.svg",
    },
    fallbackSlides: [
      {
        image:
          "https://cdn.salla.sa/form-builder/lXtUWE2FRmCXN14IHMmWMvWfC2YwmDy9bStNcXWb.png",
        title: "عنوان السلايد الأول",
        description: "وصف قصير للسلايد الأول",
      },
      {
        image:
          "https://cdn.salla.sa/form-builder/uAQLwWnvXsmOKMBotqIj9KOKOAc2sXcdwupLlSvY.png",
        title: "عنوان السلايد الثاني",
        description: "وصف قصير للسلايد الثاني",
      },
      {
        image:
          "https://cdn.files.salla.network/homepage/1103914182/ca333a22-ecbe-40eb-abf1-05f138dbd709.webp",
        title: "عنوان السلايد الثالث",
        description: "وصف قصير للسلايد الثالث",
      },
    ],
  };

  const STATE = {
    initialized: {
      hero: false,
      logos: false,
      bestOffers: false,
      bestOffersSliders: new Set(), // Track which sliders have been processed
      products: false,
    },
    observers: {
      bestOffers: null,
      products: null,
    },
  };

  /* ======================== Utility: Debounce ======================== */
  function debounce(func, delay) {
    let timer = null;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => func.apply(this, args), delay);
    };
  }

  /* ======================== Utility: Create Placeholder ======================== */
  function createPlaceholder(height, className = "") {
    const placeholder = document.createElement("div");
    placeholder.className = `custom-placeholder ${className}`;
    placeholder.style.cssText = `
      min-height: ${height};
      background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
      background-size: 200% 100%;
      animation: shimmer 1.5s infinite;
      border-radius: 8px;
      margin-bottom: 20px;
    `;
    return placeholder;
  }

  /* ======================== Utility: Wait for Element with Retry ======================== */
  function waitForElement(
    selector,
    callback,
    maxRetries = CONFIG.delays.maxRetries,
  ) {
    let retries = 0;

    const checkElement = () => {
      const element = document.querySelector(selector);

      if (element) {
        callback(element);
        return true;
      }

      retries++;
      if (retries < maxRetries) {
        setTimeout(checkElement, CONFIG.delays.retryInterval);
      }
      return false;
    };

    checkElement();
  }

  /* ======================== Header ======================== */
  const Header = {
    init() {
      const header = document.querySelector(CONFIG.selectors.header);
      if (!header) return;

      this.hideTopNavbar();
      this.restructure();
    },

    hideTopNavbar() {
      const topNavbar = document.querySelector(".top-navbar");
      if (topNavbar) {
        topNavbar.style.display = "none";
      }
    },

    restructure() {
      const header = document.querySelector(CONFIG.selectors.header);
      const navRightActions = header.querySelector(
        "#mainnav .inner > .container > div > div:nth-child(2)",
      );

      if (!navRightActions) return;
      const searchExists = document.querySelectorAll(
        "salla-search .s-search-modal",
      );

      if (searchExists.length > 1) {
        searchExists[1].remove();
      }

      const originalSearch = document.querySelector(
        ".top-navbar .header-search salla-search",
      );
      const originalCart = navRightActions.querySelector("salla-cart-summary");

      const newRightActions = document.createElement("div");
      newRightActions.className = "custom-nav-right-actions";

      if (originalSearch) {
        const searchClone = originalSearch.cloneNode(true);
        searchClone.className = "custom-header-search hydrated";
        newRightActions.appendChild(searchClone);
      }

      const contactBtn = this.createContactButton();
      newRightActions.appendChild(contactBtn);

      if (originalCart) {
        newRightActions.appendChild(originalCart);
      }

      navRightActions.innerHTML = "";
      navRightActions.appendChild(newRightActions);
    },

    createContactButton() {
      const btn = document.createElement("a");
      btn.href = CONFIG.contact.getWhatsAppURL();
      btn.target = "_blank";
      btn.rel = "noopener noreferrer";
      btn.className = "custom-contact-btn";
      btn.setAttribute("aria-label", CONFIG.text.contactViaWhatsApp);

      const btnText = document.createElement("span");
      btnText.textContent = CONFIG.text.contactUs;

      btn.appendChild(btnText);

      return btn;
    },
  };

  /* ======================== Hero Slider ======================== */
  const HeroSlider = {
    loadSwiper(callback) {
      if (typeof Swiper !== "undefined") {
        callback();
        return;
      }

      const css = document.createElement("link");
      css.rel = "stylesheet";
      css.href = CONFIG.cdn.swiperCSS;
      document.head.appendChild(css);

      const script = document.createElement("script");
      script.src = CONFIG.cdn.swiperJS;
      script.onload = () => callback();
      script.onerror = () => {
        console.error(
          "HeroSlider: Failed to load Swiper library from CDN - showing fallback slider",
        );
        // Show original Salla slider as fallback
        this.showFallbackSlider();
      };
      document.head.appendChild(script);
    },

    extractSlideData() {
      const oldSlider = document.querySelector(CONFIG.selectors.heroSlider);
      if (!oldSlider) return null;

      const oldSlides = oldSlider.querySelectorAll(".swiper-slide");
      const slidesData = [];

      oldSlides.forEach((slide, index) => {
        const overlayBg = slide.querySelector(".overlay-bg");
        const title = slide.querySelector("h2");
        const description = slide.querySelector("p");

        const bgImage = overlayBg
          ? overlayBg.style.backgroundImage.replace(
              /url\(['"]?(.+?)['"]?\)/i,
              "$1",
            )
          : "";

        slidesData.push({
          image: bgImage,
          title: title
            ? title.textContent.trim()
            : CONFIG.text.slideTitle(index + 1),
          description: description
            ? description.textContent.trim()
            : CONFIG.text.slideDescription(index + 1),
        });
      });

      // Fallback data if no slides found
      if (slidesData.length === 0) {
        slidesData.push(...CONFIG.fallbackSlides);
      }

      return slidesData;
    },

    buildHTML(slidesData) {
      let html = `
        <div class="bk-slider">
          <div class="swiper hero-swiper">
            <div class="swiper-wrapper">
      `;

      slidesData.forEach((slide) => {
        html += `
          <div class="swiper-slide" style="background-image: url('${slide.image}');">
            <div class="slide-content">
              <h2>${slide.title}</h2>
              <p>${slide.description}</p>
            </div>
          </div>
        `;
      });

      html += `
            </div>
          </div>
          <div class="navigations-actions">
            <div class="swiper-button-prev">
              <i class="sicon-arrow-left"></i>
            </div>
            <div class="swiper-pagination"></div>
            <div class="swiper-button-next">
              <i class="sicon-arrow-right"></i>
            </div>
          </div>
        </div>
      `;

      return html;
    },

    initSwiper(swiperContainer) {
      // Validate container element
      if (!swiperContainer) {
        console.error(
          "HeroSlider: No container element provided to initSwiper",
        );
        return null;
      }

      // Verify element is in DOM
      if (!document.contains(swiperContainer)) {
        console.error("HeroSlider: Container element not in DOM");
        return null;
      }

      try {
        const swiperInstance = new Swiper(swiperContainer, {
          effect: "coverflow",
          grabCursor: true,
          centeredSlides: true,
          slidesPerView: "auto",
          loop: true,
          speed: 600,
          coverflowEffect: {
            rotate: 0,
            slideShadows: false,
            depth: 50,
            scale: 0.95,
          },
          pagination: {
            el: ".swiper-pagination",
            clickable: true,
          },
          navigation: {
            nextEl: ".swiper-button-next",
            prevEl: ".swiper-button-prev",
          },
          on: {
            init: () => {
              // Remove placeholder immediately when Swiper initializes
              const sliderSection = document.querySelector(
                CONFIG.selectors.heroSlider,
              );
              if (sliderSection) {
                sliderSection.classList.add("hero-loaded");
              }
            },
          },
        });

        return swiperInstance;
      } catch (error) {
        console.error("HeroSlider: Error initializing Swiper:", error);
        // Fallback: show original Salla slider
        this.showFallbackSlider();
        return null;
      }
    },

    showFallbackSlider() {
      const oldSlider = document.querySelector(CONFIG.selectors.heroSlider);
      if (!oldSlider) return;

      const sallaSlider = oldSlider.querySelector("salla-slider");
      if (sallaSlider) {
        sallaSlider.style.display = "block";
        console.warn("HeroSlider: Falling back to original Salla slider");
      }
    },

    rebuild() {
      const oldSlider = document.querySelector(CONFIG.selectors.heroSlider);
      if (!oldSlider || STATE.initialized.hero) return;

      const slidesData = this.extractSlideData();
      if (!slidesData) return;

      const newHTML = this.buildHTML(slidesData);
      oldSlider.innerHTML = newHTML;

      // Get the container element directly after insertion
      const swiperContainer = oldSlider.querySelector(".hero-swiper");

      // Use setTimeout to ensure DOM has fully updated
      setTimeout(() => {
        if (swiperContainer) {
          const swiperInstance = this.initSwiper(swiperContainer);

          // Backup: Add class after a short delay if Swiper init callback didn't fire
          setTimeout(() => {
            oldSlider.classList.add("hero-loaded");
          }, 100);

          STATE.initialized.hero = true;
        } else {
          console.error(
            "HeroSlider: Failed to find .hero-swiper after HTML insertion",
          );
          this.showFallbackSlider();
          oldSlider.classList.add("hero-loaded");
        }
      }, CONFIG.delays.swiperInit);
    },

    init() {
      this.loadSwiper(() => {
        setTimeout(() => this.rebuild(), 0);
      });
    },
  };

  /* ======================== Logos Slider ======================== */
  const LogosSlider = {
    init() {
      if (STATE.initialized.logos) return;

      const section = document.querySelector(CONFIG.selectors.logosSlider);
      if (!section) return;

      this.restructure();
    },

    restructure() {
      const title = document.querySelector(
        ".s-block--logos-slider .container .s-block__title",
      );
      const grid = document.querySelector(
        ".s-block--logos-slider .container div.grid",
      );
      const link = document.querySelector(
        ".s-block--logos-slider .container .s-block__title a.s-block__display-all",
      );
      const icon = document.querySelector(
        ".s-block--logos-slider .container .s-block__title a.s-block__display-all i",
      );

      if (!title || !grid || !link || !icon) return;

      // Create wrapper for link and icon
      const wrapper = document.createElement("div");
      wrapper.className = "s-block__title_link--wrapper";
      wrapper.appendChild(link);
      wrapper.appendChild(icon);
      title.appendChild(wrapper);

      // Update icon class
      icon.classList.remove("sicon-arrow-left");
      icon.classList.add("sicon-caret-left-circle");

      // Add divider line
      const section = document.querySelector(
        ".s-block--logos-slider .container",
      );
      const divider = document.createElement("hr");
      divider.className = "divider-line";
      section.insertBefore(divider, grid);

      STATE.initialized.logos = true;
    },
  };

  /* ======================== Best Offers Section ======================== */
  const BestOffersSection = {
    init() {
      if (STATE.initialized.bestOffers) return;
      this.waitForElements();
    },

    waitForElements() {
      let bannersFound = false;
      let slidersToProcess = [];

      const checkAndInit = () => {
        if (
          bannersFound &&
          slidersToProcess.length > 0 &&
          !STATE.initialized.bestOffers
        ) {
          this.restructureAll(slidersToProcess);
        }
      };

      // Find all best-offers sliders dynamically
      const findAllSliders = () => {
        const sliders = document.querySelectorAll(
          CONFIG.selectors.bestOffersSlider,
        );
        if (sliders.length > 0) {
          slidersToProcess = Array.from(sliders);
          checkAndInit();
        } else {
          // Retry after delay if no sliders found yet
          setTimeout(findAllSliders, CONFIG.delays.retryInterval);
        }
      };

      findAllSliders();
    },

    createCustomTitle() {
      // Create custom title element
      const titleWrapper = document.createElement("div");
      titleWrapper.className = "s-slider-block__title";

      const titleRight = document.createElement("div");
      titleRight.className = "s-slider-block__title-right";
      titleRight.id = "s-slider-block__title";

      const titleHeading = document.createElement("h2");
      titleHeading.textContent = CONFIG.text.screens;

      titleRight.appendChild(titleHeading);
      titleWrapper.appendChild(titleRight);

      return titleWrapper;
    },

    restructureAll(sliders) {
      const bannersSection = document.querySelector(
        CONFIG.selectors.bannersSection,
      );

      if (!bannersSection || sliders.length === 0) return;

      // Process each slider individually
      sliders.forEach((sliderSection, index) => {
        // Skip if already processed
        if (STATE.initialized.bestOffersSliders.has(sliderSection.id)) {
          return;
        }

        this.restructureSingle(sliderSection, bannersSection, index);
        STATE.initialized.bestOffersSliders.add(sliderSection.id);
      });

      STATE.initialized.bestOffers = true;

      // Initialize product cards processor after all sections are ready
      setTimeout(() => {
        ProductCards.init();
      }, 300);
    },

    restructureSingle(sliderSection, bannersSection, index) {
      if (!sliderSection) {
        console.warn("BestOffersSection: sliderSection is null - skipping");
        return;
      }

      if (!sliderSection.parentNode) {
        console.warn(
          "BestOffersSection: sliderSection has no parent node - may already be removed",
        );
        return;
      }

      const sliderContainer = sliderSection.querySelector(
        "salla-products-slider",
      );

      if (!sliderContainer) {
        console.warn(
          `BestOffersSection: No salla-products-slider found in ${sliderSection.id} - skipping restructure`,
        );
        return;
      }

      // Create new wrapper section with unique ID
      const newWrapper = document.createElement("section");
      newWrapper.id = `custom-combined-section-${sliderSection.id}`;
      newWrapper.classList.add(
        "s-block",
        "container",
        "custom-combined-section",
      );
      newWrapper.style.cssText = "padding-top: 3rem; padding-bottom: 3rem;";

      // Insert before banners for the first slider, or after previous wrapper for subsequent sliders
      try {
        if (index === 0) {
          if (bannersSection && bannersSection.parentNode) {
            bannersSection.parentNode.insertBefore(newWrapper, bannersSection);
          } else {
            console.warn(
              "BestOffersSection: Cannot insert first wrapper - banners section missing parent",
            );
            return;
          }
        } else {
          sliderSection.parentNode.insertBefore(newWrapper, sliderSection);
        }
      } catch (error) {
        console.error(
          "BestOffersSection: Error inserting wrapper section:",
          error,
        );
        return;
      }

      // ✅ 1. Add custom title FIRST
      const customTitle = this.createCustomTitle();
      newWrapper.appendChild(customTitle);

      // ✅ 2. Add banners section (only for the first slider)
      if (index === 0 && bannersSection) {
        newWrapper.appendChild(bannersSection);
      }

      // ✅ 3. Add slider container
      newWrapper.appendChild(sliderContainer);

      // Remove old slider section (which removes the old title automatically)
      try {
        if (sliderSection.parentNode) {
          sliderSection.parentNode.removeChild(sliderSection);
        }
      } catch (error) {
        console.error(
          "BestOffersSection: Error removing old slider section:",
          error,
        );
      }
    },
  };

  /* ======================== Product Cards Processor ======================== */
  const ProductCards = {
    processingQueue: new Set(),
    debounceTimer: null,
    observer: null,
    retryQueue: new Map(), // Track retry attempts: card -> { count, lastAttempt }

    // SVG Icon Constant
    cartIconSVG: `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g clip-path="url(#clip0_257_879)">
      <path d="M22.713 4.077C22.4317 3.73944 22.0796 3.46795 21.6815 3.28182C21.2835 3.09568 20.8494 2.99946 20.41 3H4.242L4.2 2.649C4.11405 1.91942 3.76338 1.24673 3.21449 0.758478C2.6656 0.270223 1.95663 0.000341793 1.222 0L1 0C0.734784 0 0.48043 0.105357 0.292893 0.292893C0.105357 0.48043 0 0.734784 0 1C0 1.26522 0.105357 1.51957 0.292893 1.70711C0.48043 1.89464 0.734784 2 1 2H1.222C1.46693 2.00003 1.70334 2.08996 1.88637 2.25272C2.06941 2.41547 2.18634 2.63975 2.215 2.883L3.591 14.583C3.73385 15.7998 4.31848 16.9218 5.23391 17.736C6.14934 18.5502 7.33185 19 8.557 19H19C19.2652 19 19.5196 18.8946 19.7071 18.7071C19.8946 18.5196 20 18.2652 20 18C20 17.7348 19.8946 17.4804 19.7071 17.2929C19.5196 17.1054 19.2652 17 19 17H8.557C7.93806 16.9983 7.3348 16.8051 6.82994 16.4471C6.32507 16.089 5.94331 15.5835 5.737 15H17.657C18.8293 15.0001 19.9643 14.5882 20.8638 13.8364C21.7633 13.0846 22.37 12.0407 22.578 10.887L23.363 6.533C23.4414 6.10101 23.4237 5.65707 23.3114 5.23264C23.1991 4.80821 22.9948 4.41368 22.713 4.077ZM21.4 6.178L20.614 10.532C20.4891 11.225 20.1245 11.852 19.5839 12.3032C19.0433 12.7544 18.3612 13.0011 17.657 13H5.419L4.478 5H20.41C20.5569 4.99912 20.7022 5.03062 20.8355 5.09226C20.9689 5.15389 21.087 5.24415 21.1815 5.35661C21.276 5.46907 21.3446 5.60097 21.3824 5.74294C21.4201 5.8849 21.4262 6.03344 21.4 6.178Z" fill="white"/>
      <path d="M7.00012 24.0006C8.10469 24.0006 9.00011 23.1052 9.00011 22.0006C9.00011 20.8961 8.10469 20.0006 7.00012 20.0006C5.89555 20.0006 5.00012 20.8961 5.00012 22.0006C5.00012 23.1052 5.89555 24.0006 7.00012 24.0006Z" fill="white"/>
      <path d="M17 24.0006C18.1046 24.0006 19 23.1052 19 22.0006C19 20.8961 18.1046 20.0006 17 20.0006C15.8954 20.0006 15 20.8961 15 22.0006C15 23.1052 15.8954 24.0006 17 24.0006Z" fill="white"/>
      </g>
      <defs>
      <clipPath id="clip0_257_879">
      <rect width="24" height="24" fill="white"/>
      </clipPath>
      </defs>
    </svg>
  `,

    init() {
      if (STATE.initialized.products) return;

      // Process existing cards immediately
      this.processAllCards();

      // Setup observer for dynamic cards
      this.setupObserver();

      // Listen to Salla events if available
      if (window.Salla?.event) {
        window.Salla.event.on?.("product::loaded", () =>
          this.processAllCards(),
        );
        window.Salla.event.on?.("component::products::loaded", () =>
          this.processAllCards(),
        );
      }

      STATE.initialized.products = true;
    },

    processSingleCard(card) {
      // Skip if already processed or in queue
      if (
        card.getAttribute("data-cards-processed") === "true" ||
        this.processingQueue.has(card)
      ) {
        return false;
      }

      this.processingQueue.add(card);

      // Wait for custom element to be defined
      if (customElements && card.tagName.includes("-")) {
        customElements
          .whenDefined(card.tagName.toLowerCase())
          .then(() => this.performModifications(card))
          .catch(() => {
            this.processingQueue.delete(card);
          });
      } else {
        this.performModifications(card);
      }

      return true;
    },

    performModifications(card) {
      if (card.getAttribute("data-cards-processed") === "true") {
        this.processingQueue.delete(card);
        return;
      }

      requestAnimationFrame(() => {
        try {
          // 1. Replace "Add to Cart" button text
          const sallaButton = card.querySelector(
            "salla-add-product-button salla-button",
          );

          if (!sallaButton) {
            console.warn(
              "ProductCards: salla-button not found in card - skipping modifications",
            );
            card.setAttribute("data-cards-processed", "true");
            this.processingQueue.delete(card);
            return;
          }

          // Access shadow DOM with validation
          const shadowRoot = sallaButton.shadowRoot;
          if (!shadowRoot) {
            // Shadow DOM not ready - schedule retry with exponential backoff
            this.scheduleRetry(card);
            return;
          }

          const buttonElement = shadowRoot.querySelector(".s-button-element");
          if (!buttonElement) {
            console.warn(
              "ProductCards: .s-button-element not found in shadow DOM - Salla may have changed component structure",
            );
            card.setAttribute("data-cards-processed", "true");
            this.processingQueue.delete(card);
            return;
          }

          // Modify button text with validation
          const buttonText = buttonElement.querySelector(
            ".s-button-text span:last-child",
          );
          if (buttonText) {
            if (buttonText.textContent.trim() !== CONFIG.text.addToCart) {
              buttonText.textContent = CONFIG.text.addToCart;
            }
          } else {
            console.warn(
              "ProductCards: Button text element not found - text modification skipped",
            );
          }

          // 2. Replace shopping bag icon with validation
          const bagIcon = buttonElement.querySelector("i.sicon-shopping-bag");
          if (bagIcon) {
            const tempDiv = document.createElement("div");
            tempDiv.innerHTML = this.cartIconSVG.trim();
            const svgElement = tempDiv.firstElementChild;

            if (svgElement) {
              // Copy classes if needed
              svgElement.classList.add("text-base");
              bagIcon.replaceWith(svgElement);
            } else {
              console.warn(
                "ProductCards: Failed to create SVG element from template",
              );
            }
          } else {
            // Icon might not exist in all button states - this is normal
            // console.debug("ProductCards: Shopping bag icon not found - may be loading state");
          }

          // 3. Add discount badge if product is on sale
          this.addDiscountBadge(card);

          card.setAttribute("data-cards-processed", "true");
          this.processingQueue.delete(card);
          this.retryQueue.delete(card); // Clear retry tracking on success
        } catch (error) {
          console.error("ProductCards: Error modifying card:", error);
          card.setAttribute("data-cards-processed", "true");
          this.processingQueue.delete(card);
          this.retryQueue.delete(card);
        }
      });
    },

    addDiscountBadge(card) {
      const priceContainer = card.querySelector(".s-product-card-sale-price");
      if (!priceContainer) return;

      // Check if badge already exists
      if (priceContainer.querySelector(".discount-badge")) return;

      // Get new price (h4) and old price (span)
      const newPriceElement = priceContainer.querySelector("h4");
      const oldPriceElement = priceContainer.querySelector("span");

      console.log({ newPriceElement, oldPriceElement });

      if (!newPriceElement || !oldPriceElement) return;

      // Extract numeric values from text content
      const newPriceText = newPriceElement.textContent.trim();
      const oldPriceText = oldPriceElement.textContent.trim();

      // Parse numbers (handles Arabic and English numerals)
      const newPrice = parseFloat(newPriceText.replace(/[^\d.]/g, ""));
      const oldPrice = parseFloat(oldPriceText.replace(/[^\d.]/g, ""));

      if (isNaN(newPrice) || isNaN(oldPrice) || oldPrice <= newPrice) return;

      // Calculate discount percentage
      const discountAmount = oldPrice - newPrice;
      const discountPercent = Math.round((discountAmount / oldPrice) * 100);

      // Create discount badge
      const badge = document.createElement("span");
      badge.className = "discount-badge";
      badge.textContent = `-${discountPercent}%`;

      // Insert at the beginning of price container
      priceContainer.insertBefore(badge, priceContainer.firstChild);
    },

    scheduleRetry(card) {
      const maxRetries = 5;
      const retryInfo = this.retryQueue.get(card) || {
        count: 0,
        lastAttempt: Date.now(),
      };

      // Increment retry count
      retryInfo.count++;

      if (retryInfo.count > maxRetries) {
        // Max retries reached - give up silently
        card.setAttribute("data-cards-processed", "true");
        this.processingQueue.delete(card);
        this.retryQueue.delete(card);
        return;
      }

      // Calculate delay with exponential backoff: 100ms, 200ms, 400ms, 800ms, 1600ms
      const delay = 100 * Math.pow(2, retryInfo.count - 1);
      retryInfo.lastAttempt = Date.now();
      this.retryQueue.set(card, retryInfo);

      // Log only on first retry to reduce console spam
      if (retryInfo.count === 1) {
        console.debug(
          `ProductCards: Shadow DOM not ready, will retry (attempt ${retryInfo.count}/${maxRetries})`,
        );
      }

      // Schedule retry
      this.processingQueue.delete(card); // Remove from processing queue
      setTimeout(() => {
        this.processingQueue.delete(card); // Ensure it's removed before retry
        this.performModifications(card);
      }, delay);
    },

    processAllCards() {
      const cards = document.querySelectorAll(CONFIG.selectors.productCard);
      let processedCount = 0;

      cards.forEach((card) => {
        if (this.processSingleCard(card)) {
          processedCount++;
        }
      });

      return processedCount;
    },

    handleMutations(mutations) {
      let shouldProcess = false;

      for (const mutation of mutations) {
        if (mutation.type === "childList" && mutation.addedNodes.length > 0) {
          for (const node of mutation.addedNodes) {
            if (node.nodeType !== Node.ELEMENT_NODE) continue;

            // Check if it's a card or contains cards
            if (
              node.matches?.(CONFIG.selectors.productCard) ||
              node.querySelector?.(CONFIG.selectors.productCard)
            ) {
              shouldProcess = true;
              break;
            }
          }
        }

        if (shouldProcess) break;
      }

      if (shouldProcess) {
        this.debouncedProcess();
      }
    },

    setupObserver() {
      if (this.observer) {
        this.observer.disconnect();
      }

      this.debouncedProcess = debounce(() => {
        this.processAllCards();
      }, CONFIG.delays.debounce);

      this.observer = new MutationObserver((mutations) => {
        this.handleMutations(mutations);
      });

      this.observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: false,
        characterData: false,
      });

      STATE.observers.products = this.observer;
    },

    cleanup() {
      if (this.observer) {
        this.observer.disconnect();
      }
      this.processingQueue.clear();
      this.retryQueue.clear();
    },
  };

  /* ======================== Big Devices Banners ======================== */
  const BigDevicesBanners = {
    init() {
      const section = document.querySelector(CONFIG.selectors.bigDevices);
      if (!section) return;
      this.restructure();
    },

    restructure() {
      const bannersArticles = document.querySelectorAll(".banner-entry");

      if (bannersArticles.length === 0) return;

      bannersArticles.forEach((article) => {
        const textContainer = article.querySelector(".banner-entry__text");

        const href = article.href;
        article.style.cursor = "pointer";

        const newLink = document.createElement("a");
        newLink.textContent = CONFIG.text.discoverMore;
        newLink.className = "custom-banner-link";
        newLink.href = href;
        article.querySelector("p").remove();

        if (textContainer) {
          textContainer.appendChild(newLink);
        }
      });
    },
  };

  /*============= full Banner Section ================ */
  const FullBannerSection = {
    init() {
      const section = document.querySelector(
        CONFIG.selectors.fullBannerSection,
      );
      const footerFeatures = document.querySelector(
        CONFIG.selectors.footerFeaturesSection,
      );
      if (!section || !footerFeatures) return;
      this.restructure();
    },

    restructure() {
      const container = document.querySelector(
        CONFIG.selectors.fullBannerSection,
      );

      const footerFeatures = document.querySelector(
        CONFIG.selectors.footerFeaturesSection,
      );

      if (container && footerFeatures) {
        container.appendChild(footerFeatures);
      }
    },
  };

  /* ======================== Footer & WhatsApp ======================== */
  const FooterAndWhatsApp = {
    init() {
      this.fixFooterLayout();
      this.injectWhatsAppButton();
    },

    fixFooterLayout() {
      const ulElement = document.querySelector("footer ul");
      const targetContainer = document.querySelector(
        "footer .flex.w-full.flex-col-reverse",
      );

      if (ulElement && targetContainer) {
        targetContainer.appendChild(ulElement);
      }
    },

    injectWhatsAppButton() {
      // Prevent duplicate buttons
      if (document.querySelector(".whatsapp-button")) return;

      const button = document.createElement("a");
      button.href = CONFIG.contact.getWhatsAppURL();
      button.target = "_blank";
      button.classList.add("whatsapp-button");

      const icon = document.createElement("img");
      icon.src = CONFIG.assets.whatsappIcon;
      icon.alt = "WhatsApp";

      button.appendChild(icon);
      document.body.appendChild(button);
    },
  };

  /* =============== Footer ===============*/
  const Footer = {
    init() {
      const footer = document.querySelector(CONFIG.selectors.footer);
      if (!footer) return;
      this.addLogoToFooter();
    },

    addLogoToFooter() {
      const footer = document.querySelector(CONFIG.selectors.footer);

      const wrapper = document.createElement("div");
      wrapper.className = "custom-footer-logo";
      wrapper.style.cssText = "text-align: center; margin-bottom: 1rem;";

      const target = footer.querySelector(
        "footer > div.store-footer__inner > .container > div > a > h3",
      );
      target.outerHTML = wrapper.outerHTML;
    },
  };

  /* ================ Categories Icons ================ */
  const CategoriesIcons = {
    icons: {
      المكيفات: `<svg class="cat-icon-svg" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="6" width="24" height="14" rx="2" stroke="currentColor" stroke-width="2.2" fill="none"/>
        <line x1="16" y1="6" x2="16" y2="20" stroke="currentColor" stroke-width="2"/>
        <circle cx="10" cy="13" r="2.5" stroke="currentColor" stroke-width="1.8" fill="none"/>
        <path d="M22 10 Q24 12 22 14 Q24 16 22 18" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/>
        <path d="M25 9 Q27 12 25 15 Q27 18 25 21" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      </svg>`,

      الثلاجات: `<svg class="cat-icon-svg" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="6" y="3" width="20" height="26" rx="2.5" stroke="currentColor" stroke-width="2.2" fill="none"/>
        <line x1="6" y1="15" x2="26" y2="15" stroke="currentColor" stroke-width="2"/>
        <circle cx="22" cy="10" r="1.2" fill="currentColor"/>
        <circle cx="22" cy="22" r="1.2" fill="currentColor"/>
        <path d="M10 8 L10 12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M10 18 L10 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`,

      الغسالات: `<svg class="cat-icon-svg" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="4" width="26" height="25" rx="2.5" stroke="currentColor" stroke-width="2.2" fill="none"/>
        <circle cx="16" cy="17" r="7.5" stroke="currentColor" stroke-width="2" fill="none"/>
        <circle cx="16" cy="17" r="3.2" stroke="currentColor" stroke-width="1.8" fill="none"/>
        <circle cx="16" cy="17" r="1" fill="currentColor"/>
        <circle cx="8" cy="7" r="1.2" fill="currentColor"/>
        <circle cx="12" cy="7" r="1.2" fill="currentColor"/>
      </svg>`,

      الشاشات: `<svg class="cat-icon-svg" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="4" width="26" height="18" rx="2" stroke="currentColor" stroke-width="2.2" fill="none"/>
        <line x1="16" y1="22" x2="16" y2="27" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="11" y1="27" x2="21" y2="27" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="16" cy="13" r="3" stroke="currentColor" stroke-width="1.8" fill="none"/>
        <circle cx="16" cy="13" r="1" fill="currentColor"/>
      </svg>`,

      الافران: `<svg class="cat-icon-svg" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="5" width="24" height="22" rx="2" stroke="currentColor" stroke-width="2.2" fill="none"/>
        <line x1="4" y1="14" x2="28" y2="14" stroke="currentColor" stroke-width="1.8"/>
        <path d="M8 9 L12 9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <path d="M15 9 L19 9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <path d="M8 19 Q12 17 16 19 Q20 21 24 19" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/>
        <circle cx="24" cy="9" r="1.5" fill="currentColor"/>
      </svg>`,

      الدفايات: `<svg class="cat-icon-svg" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="6" width="26" height="18" rx="2.5" stroke="currentColor" stroke-width="2.2" fill="none"/>
        <line x1="8" y1="6" x2="8" y2="24" stroke="currentColor" stroke-width="1.8"/>
        <line x1="13" y1="6" x2="13" y2="24" stroke="currentColor" stroke-width="1.8"/>
        <line x1="18" y1="6" x2="18" y2="24" stroke="currentColor" stroke-width="1.8"/>
        <line x1="23" y1="6" x2="23" y2="24" stroke="currentColor" stroke-width="1.8"/>
        <path d="M16 2 Q17.5 4 16 6" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/>
        <path d="M20 1 Q21.5 3.5 20 6" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      </svg>`,
    },

    init() {
      const entries = document.querySelectorAll(
        CONFIG.selectors.categoriesSlider,
      );
      if (!entries.length) {
        waitForElement(CONFIG.selectors.categoriesSlider, () => this.replace());
        return;
      }
      this.replace();
    },

    replace() {
      const entries = document.querySelectorAll(
        CONFIG.selectors.categoriesSlider,
      );
      entries.forEach((entry) => {
        const label = entry.querySelector("h2");
        const icon = entry.querySelector("i[class^='sicon-']");
        if (!label || !icon) return;
        const svg = this.icons[label.textContent.trim()];
        if (svg) icon.outerHTML = svg;
      });
    },
  };

  /*  ======================== Main Initialization ======================== */
  function initialize() {
    // Initialize Header
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => Header.init());
    } else {
      Header.init();
    }
    // Initialize Categories Icons
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () =>
        CategoriesIcons.init(),
      );
    } else {
      CategoriesIcons.init();
    }

    // Initialize Hero Slider
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => HeroSlider.init());
    } else {
      HeroSlider.init();
    }

    // Initialize Logos Slider
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => LogosSlider.init());
    } else {
      LogosSlider.init();
    }

    // Initialize Best Offers (smart wait)
    if (window.addEventListener) {
      window.addEventListener("load", () => BestOffersSection.init());
    } else {
      BestOffersSection.init();
    }

    // Initialize Big Devices Banners
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () =>
        BigDevicesBanners.init(),
      );
    } else {
      BigDevicesBanners.init();
    }

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => ProductCards.init());
    } else {
      ProductCards.init();
    }

    // Initialize Full Banner Section
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () =>
        FullBannerSection.init(),
      );
    } else {
      FullBannerSection.init();
    }

    // Initialize Footer & WhatsApp
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () =>
        FooterAndWhatsApp.init(),
      );
    } else {
      FooterAndWhatsApp.init();
    }

    // Initialize Footer Logo
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => Footer.init());
    } else {
      Footer.init();
    }
  }

  /* ======================== Cleanup on Page Unload ======================== */
  window.addEventListener("beforeunload", () => {
    ProductCards.cleanup();

    // Cleanup all observers
    Object.values(STATE.observers).forEach((observer) => {
      if (observer) observer.disconnect();
    });
  });

  initialize();
})();
