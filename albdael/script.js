(function () {
  "use strict";

  /* ================ Configuration & State ================ */
  const CONFIG = {
    selectors: {
      header: "header.store-header",
      footer: "footer",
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
      heroBtn: "يرجى الحجز قبل الموعد بأسبوع.",
      heroLogoText: "كيتشن مامي",
      heroPhone: "+966557358860",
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
      categoriesSlider: null,
      tabsProductsSlider: null,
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

  /* =============== Product Card ===============*/
  const ProductCard = {
    init() {
      waitForElement(".s-product-card-content", () => {
        this.processAll();
        this.observe();
      });
    },

    processAll() {
      document
        .querySelectorAll(".s-product-card-content")
        .forEach((wrapper) => {
          if (wrapper.querySelector(".km-price-clone")) return;

          const mainElement = wrapper.querySelector(
            ".s-product-card-content-main",
          );
          const priceElement = wrapper.querySelector(
            ".s-product-card-content-sub",
          );

          if (mainElement && priceElement) {
            const priceClone = priceElement.cloneNode(true);
            priceClone.classList.add("km-price-clone");
            mainElement.appendChild(priceClone);
          }
        });
    },

    observe() {
      if (STATE.observers.productCard) return;

      STATE.observers.productCard = new MutationObserver(
        debounce(() => this.processAll(), CONFIG.delays.debounce),
      );

      STATE.observers.productCard.observe(document.body, {
        childList: true,
        subtree: true,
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

    // Initialize Product Card
    // if (document.readyState === "loading") {
    //   document.addEventListener("DOMContentLoaded", () => ProductCard.init());
    // } else {
    //   ProductCard.init();
    // }
  }

  /* ======================== Cleanup on Page Unload ======================== */
  window.addEventListener("beforeunload", () => {
    Object.values(STATE.observers).forEach((observer) => {
      if (observer) observer.disconnect();
    });
  });

  initialize();
})();
