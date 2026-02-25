(function () {
  "use strict";

  /* ================ Configuration & State ================ */
  const CONFIG = {
    selectors: {
      header: "header.store-header",
      footer: "footer",
      bestSellersWrapper: ".s-products-list-horizontal-cards",
      featuredProductsSection: ".s-block--tabs-produtcs",
      bannersSection: ".s-block--banners",
      productCardSection: ".s-block--best-offers",
      ramadanBanner: ".s-block--fixed-banner:not(.hero-source-hidden)",
    },
    placeholders: {
      heroHeight: "700px",
      productCardsHeight: "400px",
    },
    delays: {
      swiperInit: 200,
      debounce: 100,
      maxRetries: 15,
      retryInterval: 300,
      bestSellersStagger: 120,
    },
    text: {
      screens: "الشاشات",
      addToCart: "أضف للسلة",
      discoverMore: "اكتشف المزيد",
      slideTitle: (index) => `عنوان السلايد ${index}`,
      slideDescription: (index) => `وصف قصير للسلايد ${index}`,
      heroHeading: "شغل يدوي بتفاصيل تفرق ..<br>مو بس هديه.. ذكرى تدوم للعمر.",
      heroBtn: "اشتري الآن",
      bestSellersTitles: ["حامل للقرآن", "مباخر", "سلاسل"],
      bannersHeading: `عندما تصلهم الهدية...
لن يروا مجرد قطعة عاديه`,
      bannersBody: `بهدوء سيفتحون العلبة، وتلمع التفاصيل لويبتسموا دون أن يشعروا..
لأنها رسالة تقول: "اخترتك بعناية".
قطعة صُنعت خصيصاً لتليق بذوقهم، ومهما مرت السنوات، سيبقى الشعور الأول عند فتحها لا يُنسى.
من متجر "إيلورا".. نحن لا نُهدي مجرد قطعة، بل نُهدي إحساساً يبقى.`,
      ramadanHeading: `سنواتٌ من الحفظ...
وتكرارٍ لا يُملّ،
ودموعِ فرحٍ عند آخر آية.`,
      ramadanBody: `ولأن حفظ كتاب الله إنجاز لا يُشبه أي إنجاز،
صنعنا هذه القطعة لتكون تذكارًا يليق بحافظ القرآن.
حامل أنيق... وفاصل يرافق كل مراجعة،
وهدية تقول:
'فخورون بك... وبنور القرآن في صدرك'.
`,
      cartIconSVG: `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1.6665 1.6665H3.11651C4.01651 1.6665 4.72484 2.4415 4.64984 3.33317L3.95817 11.6332C3.8415 12.9915 4.9165 14.1582 6.28316 14.1582H15.1582C16.3582 14.1582 17.4082 13.1748 17.4998 11.9832L17.9498 5.73317C18.0498 4.34984 16.9998 3.22483 15.6082 3.22483H4.84984" stroke="white" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.5417 18.3333C14.117 18.3333 14.5833 17.867 14.5833 17.2917C14.5833 16.7164 14.117 16.25 13.5417 16.25C12.9664 16.25 12.5 16.7164 12.5 17.2917C12.5 17.867 12.9664 18.3333 13.5417 18.3333Z" stroke="white" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M6.87516 18.3333C7.45046 18.3333 7.91683 17.867 7.91683 17.2917C7.91683 16.7164 7.45046 16.25 6.87516 16.25C6.29987 16.25 5.8335 16.7164 5.8335 17.2917C5.8335 17.867 6.29987 18.3333 6.87516 18.3333Z" stroke="white" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M7.5 6.6665H17.5" stroke="white" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    },
  };

  const STATE = {
    initialized: {
      hero: false,
      logos: false,
      bestSellers: false,
      featuredProducts: false,
      banners: false,
      productCard: false,
      ramadanBanner: false,
    },
    observers: {
      products: null,
      hero: null,
      bestSellers: null,
      bestSellersRehydration: null,
      featuredProducts: null,
      banners: null,
      productCard: null,
      ramadanBanner: null,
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
      this.replaceMobileMenuIcon();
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
      const originalUserMenu =
        navRightActions.querySelector("salla-user-menu") ||
        navRightActions.querySelector("button[aria-label='user-icon']");
      const originalCart = navRightActions.querySelector("salla-cart-summary");

      const newRightActions = document.createElement("div");
      newRightActions.className = "custom-nav-right-actions";

      console.log("Original Search:", originalSearch);
      if (originalUserMenu) {
        newRightActions.appendChild(originalUserMenu);
      }

      if (originalCart) {
        newRightActions.appendChild(originalCart);
      }

      if (originalSearch) {
        const searchClone = originalSearch.cloneNode(true);
        searchClone.className = "custom-header-search hydrated";
        newRightActions.appendChild(searchClone);
      }

      navRightActions.innerHTML = "";
      navRightActions.appendChild(newRightActions);
    },

    replaceMobileMenuIcon() {
      const mobileMenuBtn = document.querySelector(".mburger");
      if (!mobileMenuBtn) return;

      // Find the icon element inside the button
      const iconElement = mobileMenuBtn.querySelector("i.sicon-menu");
      if (!iconElement) return;

      // Create the new SVG element
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("width", "24");
      svg.setAttribute("height", "24");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("fill", "none");

      // Create all path elements
      const paths = [
        "M17.5401 9.06014C15.7701 9.06014 14.3301 7.62014 14.3301 5.85014C14.3301 4.08014 15.7701 2.64014 17.5401 2.64014C19.3101 2.64014 20.7501 4.08014 20.7501 5.85014C20.7501 7.62014 19.3101 9.06014 17.5401 9.06014ZM17.5401 4.13014C16.6001 4.13014 15.8301 4.90014 15.8301 5.84014C15.8301 6.78014 16.6001 7.55014 17.5401 7.55014C18.4801 7.55014 19.2501 6.78014 19.2501 5.84014C19.2501 4.90014 18.4801 4.13014 17.5401 4.13014Z",
        "M6.46001 9.06014C4.69001 9.06014 3.25 7.62014 3.25 5.85014C3.25 4.08014 4.69001 2.64014 6.46001 2.64014C8.23001 2.64014 9.67 4.08014 9.67 5.85014C9.67 7.62014 8.23001 9.06014 6.46001 9.06014ZM6.46001 4.13014C5.52001 4.13014 4.75 4.90014 4.75 5.84014C4.75 6.78014 5.52001 7.55014 6.46001 7.55014C7.40001 7.55014 8.17 6.78014 8.17 5.84014C8.17 4.90014 7.41001 4.13014 6.46001 4.13014Z",
        "M17.5401 21.3702C15.7701 21.3702 14.3301 19.9302 14.3301 18.1602C14.3301 16.3902 15.7701 14.9502 17.5401 14.9502C19.3101 14.9502 20.7501 16.3902 20.7501 18.1602C20.7501 19.9302 19.3101 21.3702 17.5401 21.3702ZM17.5401 16.4402C16.6001 16.4402 15.8301 17.2102 15.8301 18.1502C15.8301 19.0902 16.6001 19.8602 17.5401 19.8602C18.4801 19.8602 19.2501 19.0902 19.2501 18.1502C19.2501 17.2102 18.4801 16.4402 17.5401 16.4402Z",
        "M6.46001 21.3702C4.69001 21.3702 3.25 19.9302 3.25 18.1602C3.25 16.3902 4.69001 14.9502 6.46001 14.9502C8.23001 14.9502 9.67 16.3902 9.67 18.1602C9.67 19.9302 8.23001 21.3702 6.46001 21.3702ZM6.46001 16.4402C5.52001 16.4402 4.75 17.2102 4.75 18.1502C4.75 19.0902 5.52001 19.8602 6.46001 19.8602C7.40001 19.8602 8.17 19.0902 8.17 18.1502C8.17 17.2102 7.41001 16.4402 6.46001 16.4402Z",
      ];

      paths.forEach((d) => {
        const path = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "path",
        );
        path.setAttribute("d", d);
        path.setAttribute("fill", "#292D32");
        svg.appendChild(path);
      });

      // Replace the icon element with the SVG
      iconElement.replaceWith(svg);
    },
  };

  /* ======================== Hero ======================== */
  const Hero = {
    init() {
      if (STATE.initialized.hero) return;

      // Wait for both fixed-banner sections to be in the DOM
      waitForElement(".s-block--fixed-banner", () => {
        const banners = document.querySelectorAll(
          "section.s-block.s-block--fixed-banner",
        );
        if (banners.length < 2) return;

        STATE.initialized.hero = true;
        this.build(banners[0], banners[1]);
      });
    },

    build(banner1, banner2) {
      const img1 = banner1.querySelector("img");
      const img2 = banner2.querySelector("img");
      if (!img1 || !img2) return;

      const parentNode = banner1.parentNode;

      // --- Build hero wrapper ---
      const hero = document.createElement("section");
      hero.className = "custom-hero";

      const container = document.createElement("div");
      container.className = "container";

      // -- Image stack column --
      const imagesWrap = document.createElement("div");
      imagesWrap.className = "custom-hero-images";

      const mainImg = document.createElement("img");
      mainImg.src = img2.dataset.src || img2.src || "resin art";
      mainImg.className = "custom-hero-img-main";
      const secImg = document.createElement("img");
      secImg.src = img1.dataset.src || img1.src;
      secImg.alt = img2.alt || "resin art";
      secImg.className = "custom-hero-img-secondary";

      const thirdFrame = document.createElement("div");
      thirdFrame.className = "custom-hero-frame-third";

      imagesWrap.appendChild(thirdFrame);
      imagesWrap.appendChild(mainImg);
      imagesWrap.appendChild(secImg);

      // -- Text + CTA column --
      const content = document.createElement("div");
      content.className = "custom-hero-content";

      const heading = document.createElement("h2");
      heading.innerHTML = CONFIG.text.heroHeading;

      const btn = document.createElement("a");
      btn.href = "/products";
      btn.className = "custom-hero-btn";
      btn.textContent = CONFIG.text.heroBtn;

      content.appendChild(heading);
      content.appendChild(btn);

      // -- Assemble (RTL: images first in DOM = visually on the left) --
      container.appendChild(content);
      container.appendChild(imagesWrap);
      hero.appendChild(container);

      // -- Insert before banner1, then hide original banners --
      parentNode.insertBefore(hero, banner1);
      banner1.classList.add("hero-source-hidden");
      banner2.classList.add("hero-source-hidden");

      // -- Intersection Observer: fade-in-up on content --
      this.observeContent(content);
    },

    observeContent(contentEl) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.25 },
      );

      observer.observe(contentEl);
      STATE.observers.hero = observer;
    },
  };

  /* ======================== Best Sellers ======================== */
  const BestSellers = {
    init() {
      if (STATE.initialized.bestSellers) return;

      // waitForElement polls every 300ms up to 15 retries (4.5s window).
      // Targets the wrapper div that only exists after salla-products-list hydrates.
      waitForElement(CONFIG.selectors.bestSellersWrapper, (wrapper) => {
        if (STATE.initialized.bestSellers) return;
        STATE.initialized.bestSellers = true;

        this.injectClasses(wrapper);
        this.setupStaggeredObserver(wrapper);
        this.watchForRehydration(wrapper);
      });
    },

    injectClasses(wrapper) {
      wrapper.classList.add("premium-grid");

      const cards = wrapper.querySelectorAll(
        ":scope > custom-salla-product-card",
      );
      cards.forEach((card, i) => {
        card.style.setProperty(
          "--stagger-delay",
          `${i * CONFIG.delays.bestSellersStagger}ms`,
        );

        // Extract and display product title below the card
        this.addProductTitle(card, i);
      });
    },

    addProductTitle(card, index) {
      // Check if title already exists
      if (card.querySelector(".custom-product-title")) return;

      // Use custom title from CONFIG based on card index
      const titleText = CONFIG.text.bestSellersTitles[index] || "";
      if (!titleText) return;

      // Create title element
      const titleDiv = document.createElement("div");
      titleDiv.className = "custom-product-title";
      titleDiv.textContent = titleText;

      // Append to card
      card.appendChild(titleDiv);
    },

    setupStaggeredObserver(wrapper) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("fade-in-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.15 },
      );

      wrapper
        .querySelectorAll(":scope > custom-salla-product-card")
        .forEach((card) => observer.observe(card));

      STATE.observers.bestSellers = observer;
    },

    watchForRehydration(wrapper) {
      const productsList = wrapper.parentElement; // <salla-products-list>
      if (!productsList) return;

      const rehydrationWatcher = new MutationObserver((mutations) => {
        for (const mutation of mutations) {
          for (const node of mutation.addedNodes) {
            // A new wrapper appeared — Salla re-rendered the list
            if (
              node.classList &&
              node.classList.contains("s-products-list-wrapper")
            ) {
              // Disconnect old observer if still alive
              if (STATE.observers.bestSellers) {
                STATE.observers.bestSellers.disconnect();
                STATE.observers.bestSellers = null;
              }
              // Re-apply classes, titles, and observer to the fresh wrapper
              this.injectClasses(node);
              this.setupStaggeredObserver(node);
              // Continue watching on the same parent
              break;
            }
          }
        }
      });

      rehydrationWatcher.observe(productsList, { childList: true });
      STATE.observers.bestSellersRehydration = rehydrationWatcher;
    },
  };

  /* =============== Banners Section ===============*/
  const Banners = {
    init() {
      if (STATE.initialized.banners) return;
      waitForElement(CONFIG.selectors.bannersSection, (section) => {
        if (STATE.initialized.banners) return;
        STATE.initialized.banners = true;
        this.restructure(section);
      });
    },

    restructure(section) {
      const urls = this.extractPhotoURLs(section);
      // Need all 3 images
      if (!urls.main || !urls.topSmall || !urls.bottomLandscape) return;

      // Hide original grid
      const grid = section.querySelector(".grid");
      if (grid) grid.classList.add("banners-grid-hidden");

      // Build wrapper: image col (right in RTL) + text col (left in RTL)
      const wrapper = document.createElement("div");
      wrapper.className = "custom-banners-wrapper";

      const imageCol = document.createElement("div");
      imageCol.className = "custom-banners-image-col";
      imageCol.appendChild(this.buildDotGrid());
      imageCol.appendChild(this.buildCollage(urls));

      const textCol = document.createElement("div");
      textCol.className = "custom-banners-text-col";
      const inner = this.buildTextColumn();
      textCol.appendChild(inner);

      wrapper.appendChild(imageCol);
      wrapper.appendChild(textCol);
      section.appendChild(wrapper);

      this.setupObservers(wrapper);
    },

    extractPhotoURLs(section) {
      const banners = section.querySelectorAll(".banner-entry");
      const getURL = (el) => {
        if (!el) return null;
        if (el.dataset.bg) return el.dataset.bg;
        const m = el.style.backgroundImage.match(/url\(["']?([^"')]+)["']?\)/);
        return m ? m[1] : null;
      };
      // banners[0] = large main, banners[1] = small top-right, banners[2] = landscape bottom
      return {
        main: getURL(banners[0]),
        topSmall: getURL(banners[1]),
        bottomLandscape: getURL(banners[2]),
      };
    },

    buildDotGrid() {
      const el = document.createElement("div");
      el.className = "custom-banners-dot-grid";
      return el;
    },

    buildCollage(urls) {
      const collage = document.createElement("div");
      collage.className = "custom-banners-collage";

      // Green frame behind main image
      const frame = document.createElement("div");
      frame.className = "custom-banners-frame";

      // Main tall card (center)
      const main = document.createElement("div");
      main.className = "custom-banners-card custom-banners-card--main";
      main.style.backgroundImage = `url("${urls.main}")`;

      // Small top-right card (overlapping top)
      const topSmall = document.createElement("div");
      topSmall.className = "custom-banners-card custom-banners-card--top";
      topSmall.style.backgroundImage = `url("${urls.topSmall}")`;

      // Landscape bottom card (overlapping base of main)
      const bottom = document.createElement("div");
      bottom.className = "custom-banners-card custom-banners-card--bottom";
      bottom.style.backgroundImage = `url("${urls.bottomLandscape}")`;

      collage.appendChild(frame);
      collage.appendChild(main);
      collage.appendChild(topSmall);
      collage.appendChild(bottom);
      return collage;
    },

    buildTextColumn() {
      const inner = document.createElement("div");
      inner.className = "custom-banners-text-inner";

      const h2 = document.createElement("h2");
      h2.className = "custom-banners-heading";
      h2.textContent = CONFIG.text.bannersHeading;

      const p = document.createElement("p");
      p.className = "custom-banners-body";
      p.textContent = CONFIG.text.bannersBody;

      inner.appendChild(h2);
      inner.appendChild(p);
      return inner;
    },

    setupObservers(wrapper) {
      // Staggered entrance animation for images + fade-in for text
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            // Animate all cards with stagger
            const cards = entry.target.querySelectorAll(".custom-banners-card");
            cards.forEach((card, i) => {
              setTimeout(() => card.classList.add("visible"), i * 150);
            });
            // Animate text
            const text = entry.target.querySelector(
              ".custom-banners-text-inner",
            );
            if (text) {
              setTimeout(() => text.classList.add("visible"), 100);
            }
            observer.unobserve(entry.target);
          });
        },
        { threshold: 0.2 },
      );
      observer.observe(wrapper);
      STATE.observers.banners = observer;
    },
  };

  /* =============== Featured Products ===============*/
  const FeaturedProducts = {
    init() {
      if (STATE.initialized.featuredProducts) return;

      waitForElement(CONFIG.selectors.featuredProductsSection, (section) => {
        // Wait for cards to load with retry mechanism
        this.waitForCards(section);
        this.watchForTabChanges(section);
        STATE.initialized.featuredProducts = true;
      });
    },

    waitForCards(section, retries = 0, maxRetries = 20) {
      const cards = section.querySelectorAll("custom-salla-product-card");

      if (cards.length > 0) {
        this.restructureCards(section);
      } else if (retries < maxRetries) {
        setTimeout(() => {
          this.waitForCards(section, retries + 1, maxRetries);
        }, 300);
      } else {
      }
    },

    restructureCards(section) {
      const cards = section.querySelectorAll(".s-product-card-entry");

      cards.forEach((card) => {
        this.restructureSingleCard(card);
      });
    },

    restructureSingleCard(card) {
      // Skip if already restructured
      if (card.dataset.restructured === "true") return;

      // Try multiple selectors for the wishlist button
      let favBtn = card.querySelector(
        "salla-button.s-product-card-wishlist-btn",
      );

      // If not found, try without the salla-button prefix
      if (!favBtn) {
        favBtn = card.querySelector(".s-product-card-wishlist-btn");
      }

      const addToCartBtnWrapper = card.querySelector(
        ".s-product-card-content-footer",
      );

      // Validate both elements exist
      if (!favBtn) {
        card.dataset.restructured = "true"; // Mark to prevent retry
        return;
      }

      if (!addToCartBtnWrapper) {
        card.dataset.restructured = "true"; // Mark to prevent retry
        return;
      }

      // Add classes
      favBtn.classList.add("custom-fav-btn");
      addToCartBtnWrapper.classList.add("custom-add-to-cart-wrapper");

      // Move favBtn inside addToCartBtnWrapper
      try {
        // addToCartBtnWrapper.appendChild(favBtn);
        // addToCartBtnWrapper.insertAdjacentElement("beforeend", favBtn);
        addToCartBtnWrapper.insertBefore(
          favBtn,
          addToCartBtnWrapper.firstChild,
        );
      } catch (error) {
        console.error("❌ Error moving button:", error);
      }

      // Mark as restructured
      card.dataset.restructured = "true";
    },

    watchForTabChanges(section) {
      // Watch for new cards appearing anywhere in the section
      const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          mutation.addedNodes.forEach((node) => {
            // Direct card node
            if (
              node.nodeType === 1 &&
              node.tagName === "CUSTOM-SALLA-PRODUCT-CARD"
            ) {
              this.restructureSingleCard(node);
            }
            // Cards inside added container
            else if (node.nodeType === 1 && node.querySelectorAll) {
              const cards = node.querySelectorAll("custom-salla-product-card");
              if (cards.length > 0) {
                cards.forEach((card) => this.restructureSingleCard(card));
              }
            }
          });
        });
      });

      // Watch the entire section for any changes
      observer.observe(section, {
        childList: true,
        subtree: true,
      });

      STATE.observers.featuredProducts = observer;

      // Periodic check for any missed cards (fallback)
      const periodicCheck = setInterval(() => {
        const allCards = section.querySelectorAll("custom-salla-product-card");
        let restructuredCount = 0;

        allCards.forEach((card) => {
          if (card.dataset.restructured !== "true") {
            this.restructureSingleCard(card);
            restructuredCount++;
          }
        });

        if (restructuredCount > 0) {
        }
      }, 1000);

      // Clear interval after 10 seconds (cards should be loaded by then)
      setTimeout(() => {
        clearInterval(periodicCheck);
      }, 10000);
    },
  };

  /* =============== Product Card  ===============*/
  const ProductCard = {
    init() {
      if (STATE.initialized.productCard) return;

      waitForElement(CONFIG.selectors.productCardSection, (section) => {
        if (STATE.initialized.productCard) return;
        STATE.initialized.productCard = true;

        this.waitForCards(section);
        this.watchForNewCards(section);
      });
    },

    waitForCards(section, retries = 0, maxRetries = 25) {
      const cards = section.querySelectorAll(".s-product-card-entry");

      if (cards.length > 0) {
        this.restructureAll(cards);
      } else if (retries < maxRetries) {
        setTimeout(
          () => this.waitForCards(section, retries + 1, maxRetries),
          300,
        );
      }
    },

    restructureAll(cards) {
      cards.forEach((card) => {
        this.restructure(card);
      });
    },

    restructure(card) {
      if (card.dataset.restructured === "true") return;

      const contentWrapper = card.querySelector(".s-product-card-content");
      const cardDesc = card.querySelector(".s-product-card-content-main");
      const cardPrice = card.querySelector(".s-product-card-content-sub");

      if (!contentWrapper || !cardDesc || !cardPrice) return;

      card.dataset.restructured = "true";
      this.applyWrapper(contentWrapper, cardDesc, cardPrice);

      // Salla re-renders card internals after hydration — watch and re-apply
      this.watchCardContent(card, contentWrapper);
    },

    applyWrapper(contentWrapper, cardDesc, cardPrice) {
      // Skip if wrapper already applied
      if (contentWrapper.querySelector(".custom-card-content")) return;

      const cardContent = document.createElement("div");
      cardContent.className = "custom-card-content";
      cardContent.appendChild(cardDesc);
      cardContent.appendChild(cardPrice);
      contentWrapper.insertBefore(cardContent, contentWrapper.firstChild);

      this.replaceCartIcon(contentWrapper);
    },

    replaceCartIcon(contentWrapper) {
      const icon = contentWrapper.querySelector("i.sicon-shopping-bag");
      if (!icon || icon.dataset.replaced === "true") return;

      const span = document.createElement("span");
      span.innerHTML = CONFIG.text.cartIconSVG;
      span.dataset.replaced = "true";
      icon.replaceWith(span);
    },

    watchCardContent(card, contentWrapper) {
      let debounceTimer = null;

      const observer = new MutationObserver(() => {
        // Salla wiped the wrapper — re-apply after it settles
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
          const desc = card.querySelector(".s-product-card-content-main");
          const price = card.querySelector(".s-product-card-content-sub");
          if (desc && price) {
            this.applyWrapper(contentWrapper, desc, price);
          }
        }, 50);
      });

      observer.observe(contentWrapper, { childList: true });
    },

    watchForNewCards(section) {
      const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType !== 1) return;

            if (node.tagName === "CUSTOM-SALLA-PRODUCT-CARD") {
              this.restructure(node);
            } else if (node.querySelectorAll) {
              node
                .querySelectorAll("custom-salla-product-card")
                .forEach((card) => this.restructure(card));
            }
          });
        });
      });

      observer.observe(section, { childList: true, subtree: true });
      STATE.observers.productCard = observer;
    },
  };

  /* ======================== Ramadan Banner ======================== */
  const RamadanBanner = {
    init() {
      if (STATE.initialized.ramadanBanner) return;

      waitForElement(CONFIG.selectors.ramadanBanner, (section) => {
        if (STATE.initialized.ramadanBanner) return;
        STATE.initialized.ramadanBanner = true;
        this.restructure(section);
      });
    },

    restructure(section) {
      const picture = section.querySelector("picture");
      if (!picture) return;

      const imgSrc =
        "https://res.cloudinary.com/dp3p3jbcg/image/upload/v1771344649/c4af00f7d7b1bacd4ca2538f2be6f9cf6e0dca7d_ekzd0q.png";
      const mobileSrc =
        "https://res.cloudinary.com/dp3p3jbcg/image/upload/v1771344649/c4af00f7d7b1bacd4ca2538f2be6f9cf6e0dca7d_ekzd0q.png";

      // Hide original banner link content
      const link = section.querySelector("a.banner");
      if (link) link.classList.add("ramadan-banner-original-hidden");

      // Build custom layout
      const wrapper = document.createElement("div");
      wrapper.className = "ramadan-banner-wrapper";

      // Left side — arch image frame + sparkles
      const imageCol = document.createElement("div");
      imageCol.className = "ramadan-banner-image-col";

      const sparkles = document.createElement("div");
      sparkles.className = "ramadan-banner-sparkles";
      sparkles.innerHTML = `
       <svg width="73" height="73" viewBox="0 0 73 73" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M36.5 3.70703C31.625 19.0076 19.6723 31.1334 4.26758 36.1592L3.22461 36.5L4.26758 36.8408C19.672 41.8665 31.6248 53.9919 36.5 69.292C41.3752 53.9919 53.328 41.8665 68.7324 36.8408L69.7764 36.5L68.7324 36.1592C53.3277 31.1334 41.375 19.0076 36.5 3.70703Z" fill="#D39C4A" stroke="#F9F9F7" stroke-width="2"/>
      </svg>

        <svg width="30" height="30" viewBox="0 0 73 73" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M36.5 3.70703C31.625 19.0076 19.6723 31.1334 4.26758 36.1592L3.22461 36.5L4.26758 36.8408C19.672 41.8665 31.6248 53.9919 36.5 69.292C41.3752 53.9919 53.328 41.8665 68.7324 36.8408L69.7764 36.5L68.7324 36.1592C53.3277 31.1334 41.375 19.0076 36.5 3.70703Z" fill="#D39C4A" stroke="#F9F9F7" stroke-width="2"/>
        </svg>

        <svg width="24" height="24" viewBox="0 0 73 73" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M36.5 3.70703C31.625 19.0076 19.6723 31.1334 4.26758 36.1592L3.22461 36.5L4.26758 36.8408C19.672 41.8665 31.6248 53.9919 36.5 69.292C41.3752 53.9919 53.328 41.8665 68.7324 36.8408L69.7764 36.5L68.7324 36.1592C53.3277 31.1334 41.375 19.0076 36.5 3.70703Z" fill="#D39C4A" stroke="#F9F9F7" stroke-width="2"/>
        </svg>

      `;

      const archFrame = document.createElement("div");
      archFrame.className = "ramadan-banner-arch";

      const img = document.createElement("img");
      img.src = imgSrc;
      img.alt = "رمضان";
      img.className = "ramadan-banner-img";

      archFrame.appendChild(img);
      imageCol.appendChild(sparkles);
      imageCol.appendChild(archFrame);

      // Right side — text
      const textCol = document.createElement("div");
      textCol.className = "ramadan-banner-text-col";

      const heading = document.createElement("h2");
      heading.className = "ramadan-banner-heading";
      heading.textContent = CONFIG.text.ramadanHeading;

      const body = document.createElement("p");
      body.className = "ramadan-banner-body";
      // Replace \n with <br> for the two-paragraph feel
      body.innerHTML = CONFIG.text.ramadanBody.replace(/\n/g, "<br>");

      textCol.appendChild(heading);
      textCol.appendChild(body);

      wrapper.appendChild(imageCol);
      wrapper.appendChild(textCol);

      const container = section.querySelector(".container");
      container.appendChild(wrapper);

      // Animate in on scroll
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              wrapper.classList.add("ramadan-banner-visible");
              observer.disconnect();
            }
          });
        },
        { threshold: 0.2 },
      );
      observer.observe(section);
      STATE.observers.ramadanBanner = observer;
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

      const existingLogo = document.querySelector(".navbar-brand img");

      const logoSrc = existingLogo
        ? existingLogo.dataset.src || existingLogo.src
        : "https://res.cloudinary.com/dp3p3jbcg/image/upload/v1771333063/346e0bd1ca98c01002c458bff56de34c37a78ea5_1_bfd2rb.png";

      const wrapper = document.createElement("div");
      wrapper.className = "custom-footer-logo";
      wrapper.style.cssText = "text-align: center; margin-bottom: 1rem;";
      const img = document.createElement("img");
      img.src = logoSrc;
      img.alt = "Store Logo";
      img.style.maxHeight = "100px";
      wrapper.appendChild(img);

      const target = footer.querySelector(
        "footer > div.store-footer__inner > .container > div > a > h3",
      );
      target.outerHTML = wrapper.outerHTML;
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

    // Initialize Hero
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => Hero.init());
    } else {
      Hero.init();
    }

    // Initialize Best Sellers
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => BestSellers.init());
    } else {
      BestSellers.init();
    }

    // Initialize Banners
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => Banners.init());
    } else {
      Banners.init();
    }

    // Initialize Featured Products
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () =>
        FeaturedProducts.init(),
      );
    } else {
      FeaturedProducts.init();
    }
    // Initialize Product Card
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => ProductCard.init());
    } else {
      ProductCard.init();
    }

    // Initialize Ramadan Banner
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => RamadanBanner.init());
    } else {
      RamadanBanner.init();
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
    Object.values(STATE.observers).forEach((observer) => {
      if (observer) observer.disconnect();
    });
  });

  initialize();
})();
