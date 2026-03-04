(function () {
  "use strict";

  /* ================ Configuration & State ================ */
  const CONFIG = {
    selectors: {
      footer: "footer",
      productCard: "custom-salla-product-card",
      productCardBottomBtn: ".bottom-add-to-cart .s-button-element",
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
      productCardCartSVG: `<svg class="nq-cart-icon" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M1.5 1.5H2.8c.82 0 1.48.7 1.41 1.52l-.62 7.58a1.85 1.85 0 0 0 1.85 2h8.42c1.1 0 2.06-.9 2.15-2l.41-5.67c.09-1.25-.89-2.31-2.15-2.31H4.42" stroke="currentColor" stroke-width="1.4" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12.4" cy="17" r=".95" stroke="currentColor" stroke-width="1.4"/><circle cx="6.25" cy="17" r=".95" stroke="currentColor" stroke-width="1.4"/><path d="M6.8 6H16.5" stroke="currentColor" stroke-width="1.4" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      productCardAddLabel: "أضف للسلة",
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
      productCardMutation: null,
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

  /* =============== Product Card ===============*/
  const ProductCard = {
    init() {
      // Process any cards already in the DOM
      this.processAll();

      // Watch for dynamically inserted cards (tab switches, infinite scroll, etc.)
      STATE.observers.productCardMutation = new MutationObserver(
        (mutations) => {
          let hasNew = false;
          mutations.forEach((m) => {
            m.addedNodes.forEach((node) => {
              if (node.nodeType !== 1) return;
              if (node.matches && node.matches(CONFIG.selectors.productCard)) {
                this.processCard(node);
                hasNew = true;
              } else if (node.querySelectorAll) {
                node
                  .querySelectorAll(CONFIG.selectors.productCard)
                  .forEach((card) => {
                    this.processCard(card);
                    hasNew = true;
                  });
              }
            });
          });
        },
      );

      STATE.observers.productCardMutation.observe(document.body, {
        childList: true,
        subtree: true,
      });
    },

    processAll() {
      document
        .querySelectorAll(CONFIG.selectors.productCard)
        .forEach((card) => this.processCard(card));
    },

    processCard(card) {
      if (card.dataset.nqInit) return;
      card.dataset.nqInit = "true";

      // Inject cart icon + label into the bottom add-to-cart button
      const btn = card.querySelector(CONFIG.selectors.productCardBottomBtn);
      if (btn) {
        this.upgradeBottomButton(btn);
      }
    },

    upgradeBottomButton(btn) {
      if (btn.dataset.nqCartInit) return;
      btn.dataset.nqCartInit = "true";

      const textSpan = btn.querySelector(".s-button-text");
      if (!textSpan) return;

      // Clear existing content (oversized SVG or bare text) and rebuild
      textSpan.innerHTML =
        CONFIG.text.productCardCartSVG +
        `<span>${CONFIG.text.productCardAddLabel}</span>`;
    },
  };

  /* =============== Testimonials Slider ===============*/
  const Testimonials = {
    init() {
      waitForElement(".s-block--custom-testimonials", (section) => {
        this.fixSwiper(section);
      });
    },

    fixSwiper(section) {
      const sliderHost = section.querySelector("salla-slider");
      if (!sliderHost) return;

      const tryFix = () => {
        const swiperEl = sliderHost.querySelector(".swiper");
        if (!swiperEl || !swiperEl.swiper) return false;

        const swiper = swiperEl.swiper;

        // Force 1 slide per view, disable centering
        swiper.params.centeredSlides = false;
        swiper.params.slidesPerView = 1;
        swiper.params.spaceBetween = 0;
        if (swiper.originalParams) {
          swiper.originalParams.centeredSlides = false;
          swiper.originalParams.slidesPerView = 1;
          swiper.originalParams.spaceBetween = 0;
        }
        if (swiper.params.breakpoints) {
          Object.keys(swiper.params.breakpoints).forEach((bp) => {
            swiper.params.breakpoints[bp].slidesPerView = 1;
            swiper.params.breakpoints[bp].centeredSlides = false;
            swiper.params.breakpoints[bp].spaceBetween = 0;
          });
        }

        swiper.update();

        // Force slide widths
        sliderHost.querySelectorAll(".swiper-slide").forEach((slide) => {
          slide.style.setProperty("width", "100%", "important");
          slide.style.setProperty("flex", "0 0 100%", "important");
          slide.style.setProperty("max-width", "100%", "important");
        });

        swiper.slideTo(swiper.activeIndex, 0);
        swiper.update();

        // Move avatar into name_wrapper, inject rating numbers, build arrows
        this.restructureCards(section);
        this.injectRatingNumbers(section);
        this.buildFloatingArrows(section, swiper);

        return true;
      };

      let retries = 0;
      const retryFix = () => {
        const done = tryFix();
        if (done || retries >= CONFIG.delays.maxRetries) return;
        retries++;
        setTimeout(retryFix, CONFIG.delays.retryInterval);
      };

      retryFix();
    },

    restructureCards(section) {
      section
        .querySelectorAll(".s-reviews-testimonial__inner")
        .forEach((inner) => {
          if (inner.querySelector(".km-author-right")) return;

          const avatarEl = inner.querySelector(
            ".s-reviews-testimonial__avatar img",
          );
          const nameWrapper = inner.querySelector(
            ".s-reviews-testimonial__name_wrapper",
          );
          if (!nameWrapper) return;

          // Build a wrapper for avatar + name on the right side
          const authorRight = document.createElement("div");
          authorRight.className = "km-author-right";

          // Clone avatar image into this wrapper
          if (avatarEl) {
            const imgClone = avatarEl.cloneNode(true);
            authorRight.appendChild(imgClone);
          }

          // Move the info (name h2) into authorRight
          const infoEl = nameWrapper.querySelector(
            ".s-reviews-testimonial__info",
          );
          if (infoEl) {
            authorRight.appendChild(infoEl);
          }

          // Prepend authorRight into nameWrapper (rating stays inside nameWrapper, now on left)
          nameWrapper.insertBefore(authorRight, nameWrapper.firstChild);
        });
    },

    injectRatingNumbers(section) {
      section.querySelectorAll("salla-rating-stars").forEach((el) => {
        if (el.querySelector(".km-rating-number")) return;
        const value = parseFloat(el.getAttribute("value") || "0");
        const label = document.createElement("span");
        label.className = "km-rating-number";
        label.textContent = value.toFixed(1);
        // Insert before the stars wrapper
        el.insertBefore(label, el.firstChild);
      });
    },

    buildFloatingArrows(section, swiper) {
      const container = section.querySelector(".s-reviews-container");
      if (!container || container.querySelector(".km-arrow")) return;

      const makeArrow = (dir) => {
        const btn = document.createElement("button");
        btn.className = `km-arrow km-arrow--${dir}`;
        btn.setAttribute("aria-label", dir === "next" ? "التالي" : "السابق");
        btn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#555" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="${dir === "prev" ? "9 18 15 12 9 6" : "15 18 9 12 15 6"}"></polyline></svg>`;

        btn.addEventListener("click", () => {
          if (dir === "prev") {
            swiper.slideNext();
          } else {
            swiper.slidePrev();
          }
          updateArrows();
        });
        return btn;
      };

      const prevBtn = makeArrow("prev");
      const nextBtn = makeArrow("next");
      container.appendChild(nextBtn);
      container.appendChild(prevBtn);

      const updateArrows = () => {
        nextBtn.disabled = swiper.isBeginning;
        prevBtn.disabled = swiper.isEnd;
      };

      swiper.on("slideChange", updateArrows);
      updateArrows();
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
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", boot);
    } else {
      boot();
    }
  }

  function boot() {
    ProductCard.init();
    Testimonials.init();
    Footer.init();
  }

  /* ======================== Cleanup on Page Unload ======================== */
  window.addEventListener("beforeunload", () => {
    Object.values(STATE.observers).forEach((observer) => {
      if (observer) observer.disconnect();
    });
  });

  initialize();
})();
