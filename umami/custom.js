"use strict";

(function () {
  /* ======================== Config ======================== */
  const CONFIG = {
    selectors: {
      header: "header.store-header",
      mainNav: "#mainnav .inner > .container > div > div:nth-child(2)",
      topNavbarSearch: ".top-navbar .header-search salla-search",
      mobileMenuBtn: ".mburger",
      mobileMenuIcon: "i.sicon-menu",
      heroBanner: ".s-block--full-banner",
      heroHeading: ".s-block--full-banner h2",
      productsSection:
        ".s-products-list, salla-products-list, [class*='product']",
    },
    text: {
      heroBtn: "اشتر الآن",
      heroBtnAriaLabel: "انتقل إلى قسم المنتجات",
    },
    delays: {
      maxRetries: 15,
      retryInterval: 300,
    },
    footerText: {
      tagline: "متخصصون في بيع أجود أنواع البهارات",
      byUsageTitle: "حسب الاستخدام",
      byFlavorTitle: "حسب النكهة",
      brandName: "UMAMI",
      byUsageLinks: [
        { text: "بهارات اللحوم", href: "https://umamistore.shop/categories" },
        { text: "بهارات الأرز", href: "https://umamistore.shop/categories" },
        { text: "بهارات المشويات", href: "https://umamistore.shop/categories" },
        {
          text: "بهارات المخبوزات",
          href: "https://umamistore.shop/categories",
        },
        { text: "بهارات الحساء", href: "https://umamistore.shop/categories" },
      ],
      byFlavorLinks: [
        { text: "نكهة حارة", href: "https://umamistore.shop/categories" },
        { text: "نكهة معطرة", href: "https://umamistore.shop/categories" },
        { text: "نكهة حامضة", href: "https://umamistore.shop/categories" },
        { text: "نكهة دخانية", href: "https://umamistore.shop/categories" },
        { text: "خلطات مميزة", href: "https://umamistore.shop/categories" },
      ],
    },
  };

  /* ======================== Utility ======================== */
  function waitForElement(selector, callback, maxRetries, retryInterval) {
    maxRetries = maxRetries || CONFIG.delays.maxRetries;
    retryInterval = retryInterval || CONFIG.delays.retryInterval;
    let retries = 0;

    (function check() {
      const el = document.querySelector(selector);
      if (el) return callback(el);
      if (++retries < maxRetries) setTimeout(check, retryInterval);
    })();
  }

  /* ======================== Header ======================== */
  const Header = {
    init() {
      const header = document.querySelector(CONFIG.selectors.header);
      if (!header) return;

      this.hideTopNavbar(header);
      this.restructureRightActions(header);
      this.replaceMobileMenuIcon();
    },

    hideTopNavbar(header) {
      const topNavbar = header.querySelector(".top-navbar");
      if (topNavbar) topNavbar.style.display = "none";
    },

    restructureRightActions(header) {
      const navRight = header.querySelector(CONFIG.selectors.mainNav);
      if (!navRight) return;

      // Remove duplicate search modal if it exists
      const searchModals = document.querySelectorAll(
        "salla-search .s-search-modal",
      );
      if (searchModals.length > 1) searchModals[1].remove();

      // Grab existing elements
      const originalSearch = document.querySelector(
        CONFIG.selectors.topNavbarSearch,
      );
      const originalUserMenu = navRight.querySelector("salla-user-menu");
      const originalCart = navRight.querySelector("salla-cart-summary");

      // Build new right-actions wrapper
      const newRightActions = document.createElement("div");
      newRightActions.className = "custom-nav-right-actions";

      if (originalUserMenu) newRightActions.appendChild(originalUserMenu);
      if (originalCart) newRightActions.appendChild(originalCart);

      if (originalSearch) {
        const searchClone = originalSearch.cloneNode(true);
        searchClone.className = "custom-header-search hydrated";
        newRightActions.appendChild(searchClone);
      }

      // Inject the custom cart icon element (styled via CSS)
      const cartSummaryWrapper = newRightActions.querySelector(
        ".s-cart-summary-wrapper",
      );
      if (cartSummaryWrapper) {
        const cartIconEl = document.createElement("span");
        cartIconEl.id = "header-s-cart-icon";
        cartSummaryWrapper.prepend(cartIconEl);
      }

      navRight.innerHTML = "";
      navRight.appendChild(newRightActions);
    },

    replaceMobileMenuIcon() {
      const btn = document.querySelector(CONFIG.selectors.mobileMenuBtn);
      if (!btn) return;

      const icon = btn.querySelector(CONFIG.selectors.mobileMenuIcon);
      if (!icon) return;

      // Grid / dots icon (same as ilora)
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("width", "24");
      svg.setAttribute("height", "24");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("fill", "none");

      const pathData = [
        "M17.5401 9.06014C15.7701 9.06014 14.3301 7.62014 14.3301 5.85014C14.3301 4.08014 15.7701 2.64014 17.5401 2.64014C19.3101 2.64014 20.7501 4.08014 20.7501 5.85014C20.7501 7.62014 19.3101 9.06014 17.5401 9.06014ZM17.5401 4.13014C16.6001 4.13014 15.8301 4.90014 15.8301 5.84014C15.8301 6.78014 16.6001 7.55014 17.5401 7.55014C18.4801 7.55014 19.2501 6.78014 19.2501 5.84014C19.2501 4.90014 18.4801 4.13014 17.5401 4.13014Z",
        "M6.46001 9.06014C4.69001 9.06014 3.25 7.62014 3.25 5.85014C3.25 4.08014 4.69001 2.64014 6.46001 2.64014C8.23001 2.64014 9.67 4.08014 9.67 5.85014C9.67 7.62014 8.23001 9.06014 6.46001 9.06014ZM6.46001 4.13014C5.52001 4.13014 4.75 4.90014 4.75 5.84014C4.75 6.78014 5.52001 7.55014 6.46001 7.55014C7.40001 7.55014 8.17 6.78014 8.17 5.84014C8.17 4.90014 7.41001 4.13014 6.46001 4.13014Z",
        "M17.5401 21.3702C15.7701 21.3702 14.3301 19.9302 14.3301 18.1602C14.3301 16.3902 15.7701 14.9502 17.5401 14.9502C19.3101 14.9502 20.7501 16.3902 20.7501 18.1602C20.7501 19.9302 19.3101 21.3702 17.5401 21.3702ZM17.5401 16.4402C16.6001 16.4402 15.8301 17.2102 15.8301 18.1502C15.8301 19.0902 16.6001 19.8602 17.5401 19.8602C18.4801 19.8602 19.2501 19.0902 19.2501 18.1502C19.2501 17.2102 18.4801 16.4402 17.5401 16.4402Z",
        "M6.46001 21.3702C4.69001 21.3702 3.25 19.9302 3.25 18.1602C3.25 16.3902 4.69001 14.9502 6.46001 14.9502C8.23001 14.9502 9.67 16.3902 9.67 18.1602C9.67 19.9302 8.23001 21.3702 6.46001 21.3702ZM6.46001 16.4402C5.52001 16.4402 4.75 17.2102 4.75 18.1502C4.75 19.0902 5.52001 19.8602 6.46001 19.8602C7.40001 19.8602 8.17 19.0902 8.17 18.1502C8.17 17.2102 7.41001 16.4402 6.46001 16.4402Z",
      ];

      pathData.forEach(function (d) {
        const path = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "path",
        );
        path.setAttribute("d", d);
        path.setAttribute("fill", "#292D32");
        svg.appendChild(path);
      });

      icon.replaceWith(svg);
    },
  };

  /* ======================== Hero ======================== */
  const Hero = {
    init() {
      waitForElement(CONFIG.selectors.heroHeading, function (heading) {
        Hero.injectCTAButton(heading);
        Hero.setupSmoothScroll();
      });
    },

    injectCTAButton(heading) {
      if (document.getElementById("hero-cta-btn")) return;

      const btn = document.createElement("a");
      btn.id = "hero-cta-btn";
      btn.href = "#products";
      btn.className = "hero-cta-button";
      btn.textContent = CONFIG.text.heroBtn;
      btn.setAttribute("role", "button");
      btn.setAttribute("aria-label", CONFIG.text.heroBtnAriaLabel);

      heading.parentNode.appendChild(btn);
    },

    setupSmoothScroll() {
      const btn = document.getElementById("hero-cta-btn");
      if (!btn) return;

      btn.addEventListener("click", function (e) {
        e.preventDefault();

        const target =
          document.querySelector(".s-products-list") ||
          document.querySelector("salla-products-list") ||
          document.querySelector('[class*="product"]');

        if (target) {
          const headerH =
            (document.querySelector("header") || {}).offsetHeight || 0;
          const top =
            target.getBoundingClientRect().top +
            window.pageYOffset -
            headerH -
            20;
          window.scrollTo({ top: top, behavior: "smooth" });

          if (typeof salla !== "undefined" && salla.event) {
            salla.event.dispatch("hero::cta_clicked", {
              target: "products",
              timestamp: new Date().toISOString(),
            });
          }
        } else {
          const main = document.getElementById("main-content");
          if (main) main.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    },
  };

  /* ======================== Features Section ======================== */
  const Features = {
    init() {
      waitForElement(".s-block--features", function (section) {
        Features.injectTitle(section);
      });
    },

    injectTitle(section) {
      if (section.querySelector(".features-section-title")) return;

      const title = document.createElement("h2");
      title.className = "features-section-title";
      title.textContent = "لماذا تختارنا";

      section.insertBefore(title, section.firstChild);
    },
  };

  /* ======================== About Section ======================== */
  const About = {
    config: {
      title: "عن أومامي",
      body: "اخترنا اسم أومامي ليعكس الطعم الخامس الغني الذي يكمل كل النكهات. متجرنا في يقدّم بهارات أصلية مختارة بعناية، لتحويل كل وجبة إلى تجربة طهي لا تُنسى. نؤمن أن التوابل ليست مجرد إضافات، بل سر النكهة والذكريات في كل طبق.",
      imgSrc:
        "https://cdn.files.salla.network/homepage/1174289352/c1941ff7-15a6-4b2f-a115-efac807a851c.webp",
      imgAlt: "بهارات أومامي",
    },

    init() {
      waitForElement(".s-block--fixed-banner", function (section) {
        if (section.querySelector(".about-umami")) return;
        About.build(section);
      });
    },

    build(section) {
      const container = section.querySelector(".container");
      if (!container) return;

      // Wrapper
      const wrap = document.createElement("div");
      wrap.className = "about-umami";

      // Text column (right in RTL)
      const textCol = document.createElement("div");
      textCol.className = "about-umami__text";

      const title = document.createElement("h2");
      title.className = "about-umami__title";
      title.textContent = About.config.title;

      const body = document.createElement("p");
      body.className = "about-umami__body";
      body.textContent = About.config.body;

      textCol.appendChild(title);
      textCol.appendChild(body);

      // Image column (left in RTL)
      const imgWrap = document.createElement("div");
      imgWrap.className = "about-umami__image-wrap";

      const img = document.createElement("img");
      img.src = About.config.imgSrc;
      img.alt = About.config.imgAlt;
      img.loading = "lazy";

      imgWrap.appendChild(img);

      // RTL: text first in DOM = visually on the right
      wrap.appendChild(textCol);
      wrap.appendChild(imgWrap);

      container.appendChild(wrap);
    },
  };

  /* ======================== Promo Banner ======================== */
  const PromoBanner = {
    init() {
      waitForElement(".s-block--banners", function (section) {
        section.className += " promo-banner-section";
        const originalLink = section.querySelector(".banner-entry");

        const bgUrl = originalLink ? originalLink.dataset.bg || "" : "";
        if (bgUrl) {
          section.dataset.promoImg = bgUrl;

          const img = new Image();
          img.src = bgUrl;
          img.onload = function () {
            section.dataset.promoLoaded = "true";
          };

          const heading = document.createElement("h2");
          heading.className = "custom-promo-heading";
          heading.textContent = "وفّر 10٪ واستمتع بطعم أومامي";
          section.appendChild(heading);

          const container = document.createElement("div");
          container.className = "custom-promo-banner";
          container.style.backgroundImage = "url(" + bgUrl + ")";
          container.style.backgroundSize = "cover";
          container.style.backgroundPosition = "center";
          section.appendChild(container);
        }
      });
    },
  };

  /* ======================== Reviews Section ======================== */
  const Reviews = {
    init() {
      waitForElement(".s-block--testimonials", function (section) {
        section.classList.add("reviews-enhanced");
        waitForElement(
          ".s-reviews-testimonial__inner",
          function () {
            Reviews.enhanceCards();
            Reviews.watchForNewSlides();
            Reviews.fixSwiper();
          },
          20,
          400,
        );
      });
    },

    enhanceCards() {
      document
        .querySelectorAll(".s-reviews-testimonial__inner:not([data-enhanced])")
        .forEach(function (inner) {
          inner.dataset.enhanced = "1";

          // 1. Move avatar into name_wrapper (before info)
          var avatar = inner.querySelector(".s-reviews-testimonial__avatar");
          var nameWrapper = inner.querySelector(".s-reviews-testimonial__info");
          const infoWrapper = document.createElement("div");
          const rateing = inner.querySelector(
            ".s-reviews-testimonial__name_wrapper",
          );
          infoWrapper.className = "s-reviews-testimonial__info_wrapper";

          if (avatar && nameWrapper) {
            infoWrapper.appendChild(avatar);
            infoWrapper.appendChild(nameWrapper);
            infoWrapper.appendChild(rateing);

            nameWrapper.insertBefore(avatar, nameWrapper.firstChild);
            inner.appendChild(infoWrapper);
          }

          // 2. Replace salla-rating-stars with numeric badge
          var ratingContainer = inner.querySelector(
            ".s-reviews-testimonial__rating",
          );
          var stars =
            ratingContainer &&
            ratingContainer.querySelector("salla-rating-stars");
          var value = stars ? stars.getAttribute("value") || "5" : "5";
          if (ratingContainer && stars) {
            stars.classList.add("reviews-stars-hidden");
            var badge = document.createElement("span");
            badge.className = "reviews-rating-badge";
            badge.innerHTML =
              '<span class="reviews-rating-score">' +
              parseFloat(value).toFixed(1) +
              "</span>" +
              '<span class="reviews-rating-star" aria-hidden="true">&#9733;</span>';
            ratingContainer.appendChild(badge);
          }
        });
    },

    watchForNewSlides() {
      var wrapper = document.querySelector(
        ".s-block--testimonials .swiper-wrapper",
      );
      if (!wrapper) return;
      var observer = new MutationObserver(function () {
        Reviews.enhanceCards();
      });
      observer.observe(wrapper, { childList: true });
      setTimeout(function () {
        observer.disconnect();
      }, 10000);
    },

    fixSwiper() {
      waitForElement(
        ".s-block--testimonials .swiper",
        function (swiperEl) {
          var swiper = swiperEl.swiper;
          if (!swiper) return;
          swiper.params.slidesPerView = 1;
          swiper.params.slidesPerGroup = 1;
          swiper.params.breakpoints = {};
          swiper.update();
        },
        20,
        300,
      );
    },
  };

  /* ======================== Footer ======================== */
  const Footer = {
    init() {
      waitForElement(".store-footer", function (footer) {
        if (footer.dataset.footerEnhanced) return;
        footer.dataset.footerEnhanced = "1";
        Footer.replaceLogo(footer);
        Footer.addTagline(footer);
        Footer.injectExtraColumns(footer);
        Footer.restructureBottomBar(footer);
        Footer.enhanceContacts(footer);
        Footer.injectShippingLink(footer);
      });
    },

    replaceLogo(footer) {
      var brandCol = footer.querySelector(
        ".store-footer__inner .container > div:first-child",
      );
      if (!brandCol) return;
      var logoAnchor = brandCol.querySelector("a");
      if (!logoAnchor || logoAnchor.querySelector(".footer-logo-img")) return;
      var h3 = logoAnchor.querySelector("h3");
      if (h3) h3.style.display = "none";
      var img = document.createElement("img");
      img.src =
        "https://res.cloudinary.com/dp3p3jbcg/image/upload/v1770812824/Mask_group_1_aeojik.png";
      img.alt = "Umami";
      img.className = "footer-logo-img";
      img.loading = "lazy";
      logoAnchor.prepend(img);
    },

    addTagline(footer) {
      var brandCol = footer.querySelector(
        ".store-footer__inner .container > div:first-child",
      );
      if (!brandCol || brandCol.querySelector(".footer-tagline")) return;
      var logoAnchor = brandCol.querySelector("a");
      var tagline = document.createElement("p");
      tagline.className = "footer-tagline";
      tagline.textContent = CONFIG.footerText.tagline;
      if (logoAnchor) {
        logoAnchor.parentNode.insertBefore(tagline, logoAnchor.nextSibling);
      }
    },

    _buildNavColumn(title, links) {
      var col = document.createElement("div");
      col.className = "footer-custom-col";
      var h3 = document.createElement("h3");
      h3.className = "footer-col-title";
      h3.textContent = title;
      col.appendChild(h3);
      var ul = document.createElement("ul");
      ul.className = "footer-nav-list";
      links.forEach(function (item) {
        var li = document.createElement("li");
        var a = document.createElement("a");
        a.href = item.href;
        a.textContent = item.text;
        a.className = "footer-nav-link";
        li.appendChild(a);
        ul.appendChild(li);
      });
      col.appendChild(ul);
      return col;
    },

    injectExtraColumns(footer) {
      var grid = footer.querySelector(".store-footer__inner .container");
      if (!grid || grid.querySelector(".footer-custom-col")) return;
      var appsIcons = grid.querySelector("salla-apps-icons");

      const contactIconsCol = grid.querySelector("div:has(salla-contacts)");

      var byUsageCol = Footer._buildNavColumn(
        CONFIG.footerText.byUsageTitle,
        CONFIG.footerText.byUsageLinks,
      );
      var byFlavorCol = Footer._buildNavColumn(
        CONFIG.footerText.byFlavorTitle,
        CONFIG.footerText.byFlavorLinks,
      );
      if (appsIcons) {
        grid.insertBefore(byUsageCol, contactIconsCol);
        grid.insertBefore(byFlavorCol, contactIconsCol);
        appsIcons.style.display = "none";
      } else {
        grid.insertBefore(byUsageCol, contactIconsCol);
        grid.insertBefore(byFlavorCol, contactIconsCol);
      }

      if (contactIconsCol) {
      }
    },

    enhanceContacts(footer) {
      var contactSlot = footer.querySelector("#contact-slot");
      if (!contactSlot || contactSlot.dataset.contactsEnhanced) return;
      contactSlot.dataset.contactsEnhanced = "1";

      // Rebuild existing phone item as icon-only
      var phoneItem = contactSlot.querySelector(".s-contacts-item");
      if (phoneItem) {
        phoneItem.classList.add("contact-icon-btn");
        phoneItem.setAttribute("aria-label", "اتصل بنا");
        phoneItem.setAttribute("title", "+966503281173");
        phoneItem.innerHTML =
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6.62 10.79a15.053 15.053 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      }

      // Email icon
      var emailItem = document.createElement("a");
      emailItem.href = "mailto:info@umamistore.shop";
      emailItem.className = "s-contacts-item contact-icon-btn";
      emailItem.setAttribute("aria-label", "راسلنا عبر البريد");
      emailItem.setAttribute("title", "info@umamistore.shop");
      emailItem.innerHTML =
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="4" width="20" height="16" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M2 7l10 7 10-7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
      contactSlot.appendChild(emailItem);

      // Instagram icon
      var igItem = document.createElement("a");
      igItem.href = "https://www.instagram.com/umami.store_sa";
      igItem.className = "s-contacts-item contact-icon-btn";
      igItem.target = "_blank";
      igItem.rel = "noreferrer";
      igItem.setAttribute("aria-label", "انستقرام");
      igItem.setAttribute("title", "@umami.store_sa");
      igItem.innerHTML =
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="2" width="20" height="20" rx="5" stroke="currentColor" stroke-width="1.5"/><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.5"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>';
      contactSlot.appendChild(igItem);

      // Wrap all icon buttons in a flex row
      contactSlot.classList.add("contact-icons-row");
    },

    injectShippingLink(footer) {
      var menuList = footer.querySelector(".s-menu-footer-list");
      if (!menuList || menuList.querySelector(".footer-shipping-link")) return;
      var a = document.createElement("a");
      a.href = "https://umamistore.shop/shipping";
      a.target = "_self";
      a.className = "s-menu-footer-item footer-shipping-link";
      a.textContent = "الشحن و التوصيل";
      menuList.appendChild(a);
    },

    restructureBottomBar(footer) {
      var bottomBar = null;
      footer.childNodes.forEach(function (node) {
        if (
          node.nodeType === 1 &&
          !node.classList.contains("store-footer__inner")
        ) {
          bottomBar = node;
        }
      });
      if (!bottomBar || bottomBar.dataset.footerBarDone) return;
      bottomBar.dataset.footerBarDone = "1";
      bottomBar.classList.add("footer-bottom-bar");
      if (!bottomBar.querySelector(".footer-brand-text")) {
        var brand = document.createElement("span");
        brand.className = "footer-brand-text";
        brand.textContent = CONFIG.footerText.brandName;
        bottomBar.prepend(brand);
      }
    },
  };

  /* ======================== Product Filter Icon ======================== */
  var ProductFilter = {
    init: function () {
      waitForElement("select#product-filter", function (select) {
        if (select.parentNode.classList.contains("product-filter-wrapper"))
          return;
        var wrapper = document.createElement("div");
        wrapper.className = "product-filter-wrapper";
        var icon = document.createElement("i");
        icon.className = "sicon-filter product-filter-icon";
        select.parentNode.insertBefore(wrapper, select);
        wrapper.appendChild(icon);
        wrapper.appendChild(select);
      });
    },
  };

  /* ======================== Analytics Helper ======================== */
  function trackInteraction(action, label) {
    if (typeof dataLayer !== "undefined") {
      dataLayer.push({
        event: "custom_interaction",
        event_category: "Umami Store",
        event_action: action,
        event_label: label,
      });
    }
  }

  window.umamiTrack = trackInteraction;

  /* ======================== Boot ======================== */
  function boot() {
    // Header can initialize immediately — DOM is already available
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", function () {
        Header.init();
      });
    } else {
      Header.init();
    }

    // Hero waits for Salla if available, falls back to DOMContentLoaded
    if (typeof Salla !== "undefined") {
      Salla.onReady(function () {
        Hero.init();
        Features.init();
        About.init();
        PromoBanner.init();
        Reviews.init();
        Footer.init();
        ProductFilter.init();
      });
    } else if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", function () {
        Hero.init();
        Features.init();
        About.init();
        PromoBanner.init();
        Reviews.init();
        Footer.init();
        ProductFilter.init();
      });
    } else {
      Hero.init();
      Features.init();
      About.init();
      PromoBanner.init();
      Reviews.init();
      Footer.init();
    }
  }

  boot();
})();
