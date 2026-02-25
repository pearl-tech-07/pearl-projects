(function () {
  "use strict";

  /* ================ Configuration & State ================ */
  const CONFIG = {
    selectors: {
      header: "header.store-header",
      categriesSection: ".s-block--categories",
      bestOffersSliders: ".s-block--best-offers",
      bannersSection: ".s-block--fixed-banner:not(:first-of-type)",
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

  /* =============== Categries Section ===============*/
  const CategriesSection = {
    categoryImages: {
      بهارات:
        "https://res.cloudinary.com/dp3p3jbcg/image/upload/v1771765045/14b22d1e1d39dbee0742b1420b3786972b24dc11_qq6s6r.jpg",
      مخللات:
        "https://res.cloudinary.com/dp3p3jbcg/image/upload/v1771765078/ad75173a656ce13feb1358bf52b94c3c21077315_fd7zgi.jpg",
      "دقوس حار":
        "https://res.cloudinary.com/dp3p3jbcg/image/upload/v1771765094/d112d68bf147964b71094733485b14004919ad2b_gvw1i4.png",
      الاجبان:
        "https://res.cloudinary.com/dp3p3jbcg/image/upload/v1771765096/20c6a4351b955a9982ecc9c183a9255503ed681b_r3ws6y.png",
      لجمالك:
        "https://res.cloudinary.com/dp3p3jbcg/image/upload/v1771765094/b0a2b15fb64041385537958c68d76f5236c54135_sct8y9.png",
    },

    init() {
      const categriesSection = document.querySelector(
        CONFIG.selectors.categriesSection,
      );

      if (!categriesSection) return;

      this.restructure(categriesSection);
      this.forceTwoSlidesOnMobile(categriesSection);
    },

    restructure(categriesSection) {
      const slides = categriesSection.querySelectorAll(".slide--cat-entry");

      slides.forEach((card) => {
        const titleEl = card.querySelector("h2");
        if (!titleEl) return;

        const title = titleEl.textContent.trim();
        const imgUrl = this.categoryImages[title];
        if (!imgUrl) return;

        // Remove the icon
        const icon = card.querySelector("i");
        if (icon) icon.remove();

        // Apply background image to the card itself
        card.style.backgroundImage = `url('${imgUrl}')`;
        card.classList.add("custom-cat-card");

        // Wrap title in overlay
        const overlay = document.createElement("div");
        overlay.className = "custom-cat-overlay";

        const titleClone = titleEl.cloneNode(true);
        overlay.appendChild(titleClone);
        titleEl.remove();
        card.appendChild(overlay);
      });
    },

    forceTwoSlidesOnMobile(categriesSection) {
      const applySlidesLayout = () => {
        const sliderHost = categriesSection.querySelector("salla-slider");
        if (!sliderHost) return false;

        const swiperContainer = sliderHost.querySelector(".swiper");
        const slides = sliderHost.querySelectorAll(".swiper-slide");
        if (!slides.length) return false;

        const isMobile = window.matchMedia("(max-width: 768px)").matches;
        const widthValue = "calc((100% - 10px) / 2)";

        slides.forEach((slide) => {
          if (isMobile) {
            slide.style.width = widthValue;
            slide.style.flex = `0 0 ${widthValue}`;
            slide.style.maxWidth = widthValue;
          } else {
            slide.style.removeProperty("width");
            slide.style.removeProperty("flex");
            slide.style.removeProperty("max-width");
          }
        });

        const swiper = swiperContainer ? swiperContainer.swiper : null;
        if (!swiper) return true;

        if (typeof swiper.__kmDefaultSlidesPerView === "undefined") {
          swiper.__kmDefaultSlidesPerView = swiper.params.slidesPerView;
        }
        if (typeof swiper.__kmDefaultSpaceBetween === "undefined") {
          swiper.__kmDefaultSpaceBetween = swiper.params.spaceBetween || 0;
        }

        swiper.params.slidesPerView = isMobile
          ? 2
          : swiper.__kmDefaultSlidesPerView;
        swiper.params.spaceBetween = isMobile
          ? 10
          : swiper.__kmDefaultSpaceBetween;

        if (swiper.originalParams) {
          swiper.originalParams.slidesPerView = swiper.params.slidesPerView;
          swiper.originalParams.spaceBetween = swiper.params.spaceBetween;
        }

        swiper.updateSlides();
        swiper.updateSize();
        swiper.update();
        return true;
      };

      let retries = 0;
      const retryApply = () => {
        const applied = applySlidesLayout();
        if (applied || retries >= CONFIG.delays.maxRetries) return;
        retries += 1;
        setTimeout(retryApply, CONFIG.delays.retryInterval);
      };

      retryApply();

      const debouncedApply = debounce(
        applySlidesLayout,
        CONFIG.delays.debounce,
      );
      window.addEventListener("resize", debouncedApply);

      if (STATE.observers.categoriesSlider) {
        STATE.observers.categoriesSlider.disconnect();
      }

      STATE.observers.categoriesSlider = new MutationObserver(() => {
        debouncedApply();
      });

      STATE.observers.categoriesSlider.observe(categriesSection, {
        childList: true,
        subtree: true,
      });
    },
  };

  /* =============== Best Offers Slider ===============*/
  const BestOffersSlider = {
    init() {
      const sections = document.querySelectorAll(".s-block--best-offers");
      if (!sections.length) return;
      this.forceTwoSlidesOnMobile(sections);
    },

    forceTwoSlidesOnMobile(sections) {
      const applySlidesLayout = () => {
        const isMobile = window.matchMedia("(max-width: 768px)").matches;
        const widthValue = "calc((100% - 10px) / 2)";

        sections.forEach((section) => {
          const sliderHosts = section.querySelectorAll("salla-slider");

          sliderHosts.forEach((sliderHost) => {
            const swiper =
              sliderHost.swiper || sliderHost.querySelector(".swiper")?.swiper;
            const slides = sliderHost.querySelectorAll(".swiper-slide");

            if (!slides.length) return;

            slides.forEach((slide) => {
              if (isMobile) {
                slide.style.setProperty("width", widthValue, "important");
                slide.style.setProperty(
                  "flex",
                  `0 0 ${widthValue}`,
                  "important",
                );
                slide.style.setProperty("max-width", widthValue, "important");
              } else {
                slide.style.removeProperty("width");
                slide.style.removeProperty("flex");
                slide.style.removeProperty("max-width");
              }
            });

            if (swiper) {
              if (isMobile) {
                swiper.params.slidesPerView = 2;
                swiper.params.spaceBetween = 10;

                if (swiper.params.breakpoints) {
                  Object.keys(swiper.params.breakpoints).forEach((bp) => {
                    if (parseInt(bp) <= 768) {
                      swiper.params.breakpoints[bp].slidesPerView = 2;
                      swiper.params.breakpoints[bp].spaceBetween = 10;
                    }
                  });
                }
              }

              swiper.update();
            }
          });
        });
      };

      let retries = 0;
      const retryApply = () => {
        applySlidesLayout();
        if (retries >= CONFIG.delays.maxRetries) return;
        retries += 1;
        setTimeout(retryApply, CONFIG.delays.retryInterval);
      };

      retryApply();

      const debouncedApply = debounce(
        applySlidesLayout,
        CONFIG.delays.debounce,
      );
      window.addEventListener("resize", debouncedApply);

      if (STATE.observers.tabsProductsSlider) {
        STATE.observers.tabsProductsSlider.disconnect();
      }

      STATE.observers.tabsProductsSlider = new MutationObserver(() => {
        debouncedApply();
      });

      sections.forEach((section) => {
        STATE.observers.tabsProductsSlider.observe(section, {
          childList: true,
          subtree: true,
        });
      });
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

  const GlobalLogic = {
    init() {
      this.handleSliderLoadMore();
    },

    handleSliderLoadMore() {
      const btn = document.querySelector(".s-slider-block__title-left");

      if (!btn) return;

      const icon = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9.57 18.82C9.38 18.82 9.19 18.75 9.04 18.6L2.97 12.53C2.68 12.24 2.68 11.76 2.97 11.47L9.04 5.4C9.33 5.11 9.81 5.11 10.1 5.4C10.39 5.69 10.39 6.17 10.1 6.46L4.56 12L10.1 17.54C10.39 17.83 10.39 18.31 10.1 18.6C9.96 18.75 9.76 18.82 9.57 18.82Z" fill="#6E5A44"/>
              <path d="M20.5 12.75H3.67C3.26 12.75 2.92 12.41 2.92 12C2.92 11.59 3.26 11.25 3.67 11.25H20.5C20.91 11.25 21.25 11.59 21.25 12C21.25 12.41 20.91 12.75 20.5 12.75Z" fill="#6E5A44"/>
              </svg>
`;

      btn.appendChild(
        new DOMParser().parseFromString(icon, "text/html").body.firstChild,
      );

      console.log("Global logic initialized");
    },
  };

  /* =============== About Us Section (Merged Banners) ===============*/
  const AboutUsSection = {
    init() {
      if (STATE.initialized.aboutUsSection) return;

      // Find all sections containing the fixed banner class
      const bannerSections = document.querySelectorAll(
        ".s-block--fixed-banner.wide-placeholder",
      );

      // Ensure we have at least three sections (index 0 is hero, 1 is the first image, 2 is the second image)
      if (bannerSections.length < 3) return;

      STATE.initialized.aboutUsSection = true;

      // Pass the second and third banners
      this.createAboutSection(bannerSections[1], bannerSections[2]);
    },

    createAboutSection(section1, section2) {
      // 1. Extract images from the target sections
      const img1 = section1.querySelector("img")?.src || "";
      const img2 = section2.querySelector("img")?.src || "";

      // Stop execution if images are missing
      if (!img1 || !img2) return;

      // 2. Inject CSS for the specific overlapping layout
      const style = document.createElement("style");
      style.innerHTML = `
        .custom-about-wrapper {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 50px;
          padding: 45px 0;
          flex-wrap: wrap;
        }
        .custom-about-text {
          flex: 1;
          min-width: 300px;
        }
        .custom-about-text h2 {
          font-size: 2.2rem;
          color: #3b2b20; 
          margin-bottom: 44px;
          font-weight: 800;
        }
        .custom-about-text p {
             font-size: 1.05rem;
            line-height: 1.5;
          color: #000;
          font-weight: 600;
        }
        .custom-about-images {
          flex: 1;
          min-width: 300px;
          position: relative;
          min-height: 450px;
          display: flex;
        }
        .img-back {
             width: 460px;
            height: 450px;
            object-fit: cover;
            border-radius: 16px;
            position: relative;
            z-index: 1;
            margin-right: auto;
        }
        .img-front {
        width: 38%;
        height: 240px;
        object-fit: cover;
        border-radius: 16px;
        position: absolute;
        bottom: -19px;
        right: 27px;
        z-index: 2;
        border: none;
        box-shadow: 0 15px 35px rgba(0, 0, 0, 0.1);
         }
        }
        
      
      `;
      document.head.appendChild(style);

      // 3. Define the static text from the design
      const titleText = "عن كيتشن مامي";
      const bodyText = `في كيتشن مامي نرجعك لطعم البيت الأول...<br>
ريحة البهارات اللي تفتح النفس، نكهة الدقوس الحار المتوازن،<br>
والمخللات اللي تكمل السفرة، وأجبان بطعم طبيعي غني.<br>
نختار مكوناتنا بعناية، ونحضر خلطاتنا بروح البيت السعودي الأصيل،<br>
عشان نوصل لك منتج طازج، صادق، ومليان نكهة.<br>
من البهارات اليومية<br>
إلى الدقوس الحار<br>
إلى المخللات والأجبان اللي تكمل سفرتك<br>
كل منتج معمول بحب... عشان كل أكلة تطلع "على أصولها".`;

      // 4. Build the new section
      const aboutWrapper = document.createElement("section");
      aboutWrapper.className = "custom-about-section s-block";

      // Structure of the layout (Text goes first in DOM so it appears on the right in RTL)
      aboutWrapper.innerHTML = `
        <div class="container">
          <div class="custom-about-wrapper">
            
            <div class="custom-about-text">
              <h2>${titleText}</h2>
              <p>${bodyText}</p>
            </div>

            <div class="custom-about-images">
              <img src="${img1}" class="img-back" alt="Kitchen Mami">
              <img src="${img2}" class="img-front" alt="Kitchen Mami Spices">
            </div>

          </div>
        </div>
      `;

      // 5. Inject the new section before the first target section
      section1.parentNode.insertBefore(aboutWrapper, section1);

      // 6. Remove the old separate sections from the DOM
      section1.remove();
      section2.remove();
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

  /* =============== Beauty Banner ===============*/
  const BeautyBanner = {
    init() {
      const all = document.querySelectorAll(
        ".s-block--fixed-banner.wide-placeholder",
      );
      if (!all.length) return;
      const section = all[all.length - 1];
      this.restructure(section);
    },

    restructure(section) {
      // Extract image from the <picture> element
      const img = section.querySelector("img");
      const source = section.querySelector("source");
      if (!img) return;

      const desktopSrc = img.src || img.getAttribute("src");
      const mobileSrc = source ? source.getAttribute("srcset") : desktopSrc;

      // Hide original content
      const originalContent = section.querySelector(".container");
      if (originalContent) {
        originalContent.style.display = "none";
      }

      // Build wrapper
      const wrapper = document.createElement("div");
      wrapper.className = "km-beauty-banner";

      // Left: image
      const imageCol = document.createElement("div");
      imageCol.className = "km-beauty-banner__image";
      const picture = document.createElement("picture");
      const src = document.createElement("source");
      src.setAttribute("media", "(max-width: 767px)");
      src.setAttribute("srcset", mobileSrc);
      const newImg = document.createElement("img");
      newImg.src = desktopSrc;
      newImg.alt = "لجمالك";
      newImg.loading = "lazy";
      picture.appendChild(src);
      picture.appendChild(newImg);
      imageCol.appendChild(picture);

      // Right: text on dark brown bg with icon pattern
      const textCol = document.createElement("div");
      textCol.className = "km-beauty-banner__text";
      const heading = document.createElement("h2");
      heading.textContent = "لجمالك... حنّة، سدر، وعناية من الطبيعة";
      textCol.appendChild(heading);

      wrapper.appendChild(imageCol);
      wrapper.appendChild(textCol);
      section.appendChild(wrapper);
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
      document.querySelectorAll(".s-product-card-content").forEach((wrapper) => {
        if (wrapper.querySelector(".km-price-clone")) return;

        const mainElement = wrapper.querySelector(".s-product-card-content-main");
        const priceElement = wrapper.querySelector(".s-product-card-content-sub");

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

    // Initialize Categries Section
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () =>
        CategriesSection.init(),
      );
    } else {
      CategriesSection.init();
    }

    // Initialize Tabs Products Section
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () =>
        BestOffersSlider.init(),
      );
    } else {
      BestOffersSlider.init();
    }

    // Initialize Global Logic
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => Banners.init());
    } else {
      Banners.init();
    }

    // Initialize Global Logic
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => GlobalLogic.init());
    } else {
      GlobalLogic.init();
    }

    // Initialize Merged Banners
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () =>
        AboutUsSection.init(),
      );
    } else {
      AboutUsSection.init();
    }

    // Initialize Product Card
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => ProductCard.init());
    } else {
      ProductCard.init();
    }

    // Initialize Beauty Banner
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => BeautyBanner.init());
    } else {
      BeautyBanner.init();
    }

    // Initialize Testimonials Slider
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => Testimonials.init());
    } else {
      Testimonials.init();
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
