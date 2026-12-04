/*====================================================
  Aipot - Main Script

  Index
  01. Helpers
  02. Preloader
  03. Mobile menu
  04. After open
  05. Focus trap
  06. Sticky header
  07. Tabs
  08. Card stack
  09. Side menu
  10. Search popup
  11. Scroll spy
  12. TOC dropdown
  13. Quantity stepper
  14. Progress bars
  15. Demo forms
  16. Load more
  17. Accordion
  18. Character count
  19. Switch
  20. Pricing switch
  21. Sliders
  22. Counter settings
  23. Cubic bezier
  24. Counter ease
  25. Count decimals
  26. Format counter value
  27. Measure counter digits
  28. Spin counter wheel
  29. Smoothstep
  30. Counter wheel width
  31. Build counter wheels
  32. Counter animation
  33. Stagger reveal
  34. Scroll animations
  35. Orbit settings
  36. Orbit
  37. Counter init
  38. Theme mode
  39. Apply theme
  40. Theme preference
  41. Theme switcher
  42. Smooth scroll
  43. Scroll to top
  44. Reduced motion videos
  45. Isolate numbers
  46. Init
  47. Public API
======================================================*/

(() => {
  "use strict";

  /*====================================================
    01. Helpers
  ======================================================*/
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  /*====================================================
    02. Preloader
  ======================================================*/
  // Real progress: the page's images and web fonts, finishing on window load (all content loaded).
  // The number glides after the real value so it never jumps, then the preloader lifts away
  // and calls onDone so the entrance animations start in view
  const PRELOADER_EASE = 200;
  const PRELOADER_MIN_SPEED = 0.05;
  const PRELOADER_MAX_SPEED = 0.2;
  const PRELOADER_TIMEOUT = 15000;

  const trackPageAssets = () => {
    const assets = { total: 1, done: 1 };
    const settle = () => assets.done++;
    $$("img")
      .filter((img) => img.loading !== "lazy")
      .forEach((img) => {
        assets.total++;
        if (img.complete) return settle();
        img.addEventListener("load", settle, { once: true });
        img.addEventListener("error", settle, { once: true });
      });
    if (document.fonts) {
      assets.total++;
      document.fonts.ready.then(settle, settle);
    }
    return assets;
  };

  const initPreloader = (onDone) => {
    const root = document.documentElement;
    const loader = $("[data-preloader]");
    if (!loader || !root.classList.contains("cs_preload")) {
      root.classList.remove("cs_preload");
      loader?.remove();
      onDone();
      return;
    }

    const count = $("[data-preloader-count]", loader);
    const status = $("[data-preloader-status]", loader);
    const steps = status?.dataset.preloaderStatus.split("|") ?? [];
    const assets = trackPageAssets();
    let loaded = document.readyState === "complete";
    let shown = 0;
    let last = performance.now();

    if (!loaded) addEventListener("load", () => (loaded = true), { once: true });
    setTimeout(() => (loaded = true), PRELOADER_TIMEOUT);

    const finish = () => {
      root.classList.add("cs_preload_done");
      onDone();
      let removed = false;
      const remove = () => {
        if (removed) return;
        removed = true;
        loader.remove();
        root.classList.remove("cs_preload", "cs_preload_done");
      };
      loader.addEventListener("transitionend", (event) => event.target === loader && remove());
      setTimeout(remove, 1500);
    };

    const tick = (now) => {
      // 100% only on window load - assets the count can't see (CSS backgrounds, video posters) still hold it at 99%
      const target = loaded ? 100 : Math.min(99, (assets.done / assets.total) * 100);
      const gap = target - shown;
      const dt = now - last;
      last = now;
      if (gap > 0) shown += Math.min(gap, PRELOADER_MAX_SPEED * dt, Math.max(PRELOADER_MIN_SPEED * dt, (gap * dt) / PRELOADER_EASE));

      const value = shown > 99.9 ? 100 : Math.floor(shown);
      loader.style.setProperty("--progress", (shown / 100).toFixed(3));
      if (count) count.textContent = value;
      const step = steps[Math.min(steps.length - 1, Math.floor((value / 100) * steps.length))];
      if (status && step && status.textContent !== step) status.textContent = step;

      if (value < 100) requestAnimationFrame(tick);
      else finish();
    };
    requestAnimationFrame(tick);
  };

  /*====================================================
    03. Mobile menu
  ======================================================*/
  const initMobileMenu = () => {
    const header = $("[data-header]");
    const toggle = header && $("[data-menu-toggle]", header);
    if (!toggle) return;

    const desktop = matchMedia("(min-width: 1280px)");

    const setOpen = (isOpen) => {
      header.classList.toggle("cs_is_open", isOpen);
      toggle.setAttribute("aria-expanded", String(isOpen));
    };

    toggle.addEventListener("click", () =>
      setOpen(!header.classList.contains("cs_is_open"))
    );

    const carets = $$("[data-submenu-toggle]", header);
    const setSubmenu = (button, isOpen) => {
      button.parentElement.classList.toggle("cs_is_open", isOpen);
      button.setAttribute("aria-expanded", String(isOpen));
    };
    const closeSubmenus = (except) =>
      carets.forEach((button) => button !== except && setSubmenu(button, false));

    carets.forEach((button) =>
      button.addEventListener("click", () => {
        const isOpen = !button.parentElement.classList.contains("cs_is_open");
        if (desktop.matches) closeSubmenus(button);
        setSubmenu(button, isOpen);
      })
    );

    document.addEventListener("click", (event) => {
      if (desktop.matches && !event.target.closest("[data-menu] li")) closeSubmenus();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !desktop.matches) return;
      const open = carets.find((button) => button.parentElement.classList.contains("cs_is_open"));
      if (!open) return;
      closeSubmenus();
      if (open.parentElement.contains(document.activeElement)) open.focus();
    });

    $$("[data-menu] a", header).forEach((link) =>
      link.addEventListener("click", () => setOpen(false))
    );
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !header.classList.contains("cs_is_open")) return;
      setOpen(false);
      toggle.focus();
    });
    desktop.addEventListener("change", () => {
      setOpen(false);
      closeSubmenus();
    });
  };

  /*====================================================
    04. After open
  ======================================================*/
  const afterOpen = (callback) => requestAnimationFrame(() => requestAnimationFrame(callback));

  /*====================================================
    05. Focus trap
  ======================================================*/
  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

  const trapFocus = (container, event) => {
    if (event.key !== "Tab") return;
    const items = $$(FOCUSABLE, container).filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  /*====================================================
    06. Sticky header
  ======================================================*/
  const initStickyHeader = () => {
    const header = $("[data-header]");
    if (!header) return;

    const inFlow = getComputedStyle(header).position !== "absolute";
    let isSticky = false;
    let height = header.offsetHeight;

    const update = () => {
      const shouldStick = scrollY > height + 100;
      if (shouldStick === isSticky) return;
      isSticky = shouldStick;

      if (inFlow) header.style.minHeight = isSticky ? `${height}px` : "";
      header.classList.toggle("cs_is_sticky", isSticky);
    };

    if ("ResizeObserver" in window) {
      new ResizeObserver(() => {
        if (isSticky) return;
        height = header.offsetHeight;
        update();
      }).observe(header);
    }

    update();
    addEventListener("scroll", update, { passive: true });
  };

  /*====================================================
    07. Tabs
  ======================================================*/
  const initTabs = () => {
    const canHover = matchMedia("(hover: hover)");

    $$("[data-tabs]").forEach((group) => {
      const tabs = $$("[data-tab]", group);
      const panels = $$("[data-tab-panel]", group);
      const clickOnly = group.dataset.tabs === "click";

      const activate = (index) => {
        tabs.forEach((tab, i) => {
          const active = i === index;
          tab.classList.toggle("cs_is_active", active);
          if (tab.getAttribute("role") === "tab") tab.setAttribute("aria-selected", String(active));
          panels[i]?.classList.toggle("cs_is_active", active);
          panels[i]?.setAttribute("aria-hidden", String(!active));
        });
      };

      tabs.forEach((tab, index) => {
        tab.addEventListener("click", (e) => {
          if (tab.matches("a[href]") && !tab.classList.contains("cs_is_active")) e.preventDefault();
          activate(index);
        });
        tab.addEventListener("focus", () => activate(index));
        tab.addEventListener("mouseenter", () => !clickOnly && canHover.matches && activate(index));
      });
    });
  };

  /*====================================================
    08. Card stack
  ======================================================*/
  const initCardStack = () => {
    $$("[data-stack]").forEach((root) => {
      const items = $$("[data-stack-item]", root);
      if (items.length < 2) return;

      let front = 0;

      const render = () =>
        items.forEach((item, i) => {
          const pos = (i - front + items.length) % items.length;
          item.dataset.pos = pos > 2 ? "hidden" : String(pos);
          item.inert = pos !== 0;
          item.setAttribute("aria-hidden", String(pos !== 0));
        });

      const go = (step) => {
        front = (front + step + items.length) % items.length;
        render();
      };

      $("[data-stack-prev]", root)?.addEventListener("click", () => go(-1));
      $("[data-stack-next]", root)?.addEventListener("click", () => go(1));

      let startX = null;
      const stack = items[0].parentElement;
      stack.addEventListener("pointerdown", (event) => (startX = event.clientX));
      stack.addEventListener("pointerup", (event) => {
        if (startX === null) return;
        const distance = event.clientX - startX;
        if (Math.abs(distance) > 50) go(distance < 0 ? 1 : -1);
        startX = null;
      });
      stack.addEventListener("pointercancel", () => (startX = null));

      render();
    });
  };

  /*====================================================
    09. Side menu
  ======================================================*/
  const initOffcanvas = () => {
    const panel = $("[data-offcanvas]");
    if (!panel) return;
    let opener = null;

    const setOpen = (isOpen) => {
      panel.classList.toggle("cs_is_open", isOpen);
      panel.setAttribute("aria-hidden", String(!isOpen));
      document.body.classList.toggle("cs_side_menu_open", isOpen);
      if (isOpen) afterOpen(() => $(".cs_side_menu_close", panel)?.focus());
      else opener?.focus();
    };

    $$("[data-side-menu-open]").forEach((button) =>
      button.addEventListener("click", () => {
        opener = button;
        setOpen(true);
      })
    );
    $$("[data-offcanvas-close]", panel).forEach((el) => el.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", (e) => {
      if (!panel.classList.contains("cs_is_open")) return;
      if (e.key === "Escape") setOpen(false);
      else trapFocus(panel, e);
    });
  };

  /*====================================================
    10. Search popup
  ======================================================*/
  const initSearch = () => {
    const popup = $("[data-search]");
    if (!popup) return;
    const input = $(".cs_search_popup_input", popup);
    let opener = null;

    const setOpen = (isOpen) => {
      popup.classList.toggle("cs_is_open", isOpen);
      popup.setAttribute("aria-hidden", String(!isOpen));
      document.body.classList.toggle("cs_search_open", isOpen);
      if (isOpen) afterOpen(() => input?.focus({ preventScroll: true }));
      else opener?.focus();
    };

    $$("[data-search-open]").forEach((button) =>
      button.addEventListener("click", () => {
        opener = button;
        setOpen(true);
      })
    );
    $$("[data-search-close]", popup).forEach((el) => el.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", (e) => {
      if (!popup.classList.contains("cs_is_open")) return;
      if (e.key === "Escape") setOpen(false);
      else trapFocus(popup, e);
    });
  };

  /*====================================================
    11. Scroll spy
  ======================================================*/
  const initScrollSpy = () => {
    $$("[data-scrollspy]").forEach((list) => {
      const links = $$('a[href^="#"]', list);
      const targets = links.map((a) => document.getElementById(a.hash.slice(1))).filter(Boolean);
      if (!targets.length || !("IntersectionObserver" in window)) return;

      const setActive = (id) =>
        links.forEach((a) => a.classList.toggle("cs_is_active", a.hash === "#" + id));

      const observer = new IntersectionObserver(
        (entries) => {
          const visible = entries.filter((e) => e.isIntersecting);
          if (visible.length) setActive(visible[0].target.id);
        },
        { rootMargin: "0px 0px -70% 0px" }
      );
      targets.forEach((t) => observer.observe(t));
    });
  };

  /*====================================================
    12. TOC dropdown
  ======================================================*/
  const initTocDropdown = () => {
    const desktop = window.matchMedia("(min-width: 992px)");

    $$("[data-toc-toggle]").forEach((btn) => {
      const widget = btn.closest(".cs_widget");
      const list = document.getElementById(btn.getAttribute("aria-controls"));
      if (!widget || !list) return;

      const setOpen = (open) => {
        widget.classList.toggle("cs_is_open", open);
        btn.setAttribute("aria-expanded", String(open));
      };
      const sync = () => {
        btn.disabled = desktop.matches;
        setOpen(desktop.matches);
      };

      btn.addEventListener("click", () => setOpen(!widget.classList.contains("cs_is_open")));
      list.addEventListener("click", (e) => {
        if (!desktop.matches && e.target.closest("a")) setOpen(false);
      });
      desktop.addEventListener("change", sync);
      sync();
    });
  };

  /*====================================================
    13. Quantity stepper
  ======================================================*/
  const initQty = () => {
    $$("[data-qty]").forEach((box) => {
      const input = $("input", box);
      if (!input) return;
      $$("[data-qty-step]", box).forEach((btn) =>
        btn.addEventListener("click", () => {
          const min = Number(input.min) || 0;
          const max = Number(input.max) || Infinity;
          const next = (Number(input.value) || 0) + Number(btn.dataset.qtyStep);
          input.value = String(Math.min(max, Math.max(min, next)));
          input.dispatchEvent(new Event("change", { bubbles: true }));
        })
      );
    });
  };

  /*====================================================
    14. Progress bars
  ======================================================*/
  const initProgress = () => {
    $$("[data-progress]").forEach((bar) => {
      const value = Math.min(100, Math.max(0, Number(bar.dataset.progress) || 0));
      bar.style.width = `${value}%`;
    });
  };

  /*====================================================
    15. Demo forms
  ======================================================*/
  const initDemoForms = () => {
    $$("form[data-demo-form]").forEach((form) =>
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const button = $('[type="submit"], button:not([type])', form);
        form.reset();
        if (!button || button.disabled) return;
        const label = button.innerHTML;
        button.textContent = "Thank you!";
        button.disabled = true;
        setTimeout(() => {
          button.innerHTML = label;
          button.disabled = false;
        }, 3000);
      })
    );
  };

  /*====================================================
    16. Load more
  ======================================================*/
  const initLoadMore = () => {
    $$("[data-load-more]").forEach((button) => {
      const target = document.getElementById(button.getAttribute("aria-controls"));
      if (!target) return;
      const step = Number(button.dataset.loadMore) || 3;

      button.addEventListener("click", () => {
        const items = $$(":scope > [hidden]", target).slice(0, step);
        items.forEach((item) => {
          item.hidden = false;
          item.classList.add("cs_is_loaded");
        });
        if ($(":scope > [hidden]", target)) return;
        const first = items[0];
        if (first) {
          first.tabIndex = -1;
          first.focus({ preventScroll: true });
        }
        button.parentElement.remove();
      });
    });
  };

  /*====================================================
    17. Accordion
  ======================================================*/
  const initAccordion = () => {
    $$("[data-accordion]").forEach((accordion) => {
      const items = $$("[data-accordion-item]", accordion);

      items.forEach((item) => {
        const toggle = $("[data-accordion-toggle]", item);
        toggle?.addEventListener("click", () => {
          if (item.classList.contains("cs_is_open")) return;
          items.forEach((other) => {
            const isTarget = other === item;
            other.classList.toggle("cs_is_open", isTarget);
            $("[data-accordion-toggle]", other)?.setAttribute("aria-expanded", String(isTarget));
          });
        });
      });
    });
  };

  /*====================================================
    18. Character count
  ======================================================*/
  const initCharCount = () => {
    $$("textarea[data-char-count]").forEach((field) => {
      const counter = $(`[data-char-count-for="${field.id}"]`);
      if (!counter) return;
      const update = () => {
        counter.textContent = `${field.value.length}/${field.maxLength}`;
      };
      field.addEventListener("input", update);
      update();
    });
  };

  /*====================================================
    19. Switch
  ======================================================*/
  const initSwitches = () => {
    $$("[data-switch]").forEach((toggle) => {
      toggle.addEventListener("click", () => {
        toggle.setAttribute("aria-checked", String(toggle.getAttribute("aria-checked") !== "true"));
      });
    });
  };

  /*====================================================
    20. Pricing switch
  ======================================================*/
  const initPricingToggle = () => {
    $$("[data-pricing]").forEach((block) => {
      const toggle = $("[data-pricing-toggle]", block);
      if (!toggle) return;

      const setYearly = (yearly) => {
        toggle.setAttribute("aria-checked", String(yearly));
        $$("[data-monthly]", block).forEach((price) => {
          price.textContent = yearly ? price.dataset.yearly : price.dataset.monthly;
          isolateNumbers(price);
        });
      };

      toggle.addEventListener("click", () => setYearly(toggle.getAttribute("aria-checked") !== "true"));
      $$("[data-pricing-set]", block).forEach((label) => {
        label.addEventListener("click", () => setYearly(label.dataset.pricingSet === "yearly"));
      });
    });
  };

  /*====================================================
    21. Sliders
  ======================================================*/
  const swiperInit = () => {
    if (typeof Swiper === "undefined") return;

    const TIERS = [
      ["xsm", 451],
      ["sm", 576],
      ["md", 768],
      ["lg", 992],
      ["xl", 1280],
      ["xxl", 1536],
    ];
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const int = (el, key, fallback) => {
      const value = parseInt(el.dataset[key], 10);
      return Number.isNaN(value) ? fallback : value;
    };
    const on = (el, key) => el.dataset[key] === "1";
    const pad = (number) => (number < 10 ? "0" + number : number);

    const ladder = (el, suffix, base) => {
      let carried = base;
      return TIERS.map(([name, width]) => {
        carried = int(el, name + suffix, carried);
        return [width, carried];
      });
    };

    $$(".swiper").forEach((slider) => {
      const wrapper = $(".swiper-wrapper", slider);
      if (!wrapper) return;

      const slides = $$(".swiper-slide", wrapper);
      const marquee = on(slider, "marquee");
      const variable = on(slider, "variableWidth");
      const loop = marquee || on(slider, "loop");
      const touch = slider.dataset.touch !== "0";
      const effect = slider.dataset.effect || "slide";
      const auto = marquee || variable;
      const base = auto
        ? "auto"
        : int(slider, "slidesPerView", int(slider, "baseSlides", 1));
      const gap = int(slider, "gap", 24);
      const steps = auto ? null : ladder(slider, "Slides", base);
      const gaps = ladder(slider, "Gap", gap);

      const breakpoints = Object.fromEntries(
        TIERS.map(([, width], tier) => [
          width,
          {
            slidesPerView: steps ? steps[tier][1] : base,
            spaceBetween: gaps[tier][1],
          },
        ])
      );

      const find = (selector) =>
        slider.querySelector(selector) ||
        slider.parentElement?.querySelector(selector);
      const prev = find(".cs_slider_prev");
      const next = find(".cs_slider_next");
      const dots =
        slider.dataset.pagination !== "0" &&
        find(".swiper-pagination, .cs_slider_dots");

      const autoplay = marquee
        ? {
            delay: 0,
            disableOnInteraction: false,
            pauseOnMouseEnter: slider.dataset.hoverPause !== "0",
          }
        : on(slider, "autoplay") && {
            delay: int(slider, "autoplayDelay", 3000),
            disableOnInteraction: false,
          };

      const options = {
        slidesPerView: base,
        spaceBetween: gap,
        breakpoints,
        direction:
          slider.dataset.direction === "vertical" ? "vertical" : "horizontal",
        speed: int(slider, "speed", marquee ? 4000 : 600),
        loop,
        effect,
        initialSlide: int(slider, "initialSlide", 0),
        autoHeight: on(slider, "autoHeight"),
        centeredSlides: on(slider, "center"),
        parallax: on(slider, "parallax"),
        keyboard: { enabled: on(slider, "keyboard") },
        mousewheel: { enabled: on(slider, "mousewheel") },
        allowTouchMove: touch,
        grabCursor: touch,
        watchOverflow: true,
        watchSlidesProgress: true,
        autoplay: !still.matches && autoplay,
      };

      switch (effect) {
        case "fade":
          options.fadeEffect = { crossFade: true };
          break;
        case "coverflow":
          options.coverflowEffect = {
            rotate: 50,
            stretch: 0,
            depth: 100,
            modifier: 1,
            slideShadows: true,
          };
          break;
        case "flip":
          options.flipEffect = { slideShadows: true };
          break;
        case "cube":
          options.cubeEffect = {
            shadow: true,
            slideShadows: true,
            shadowOffset: 20,
            shadowScale: 0.94,
          };
          break;
        case "cards":
          options.cardsEffect = { slideShadows: true };
          break;
        case "creative":
          options.creativeEffect = {
            prev: { shadow: true, translate: [0, 0, -400] },
            next: { translate: ["100%", 0, 0] },
          };
          break;
      }

      if (marquee) {
        options.navigation = false;
        options.pagination = false;
      } else {
        if (prev && next) {
          options.navigation = { prevEl: prev, nextEl: next };
          options.a11y = {
            prevSlideMessage: prev.getAttribute("aria-label") || "Previous",
            nextSlideMessage: next.getAttribute("aria-label") || "Next",
          };
        }
        if (dots)
          options.pagination = {
            el: dots,
            clickable: true,
            type: ["bullets", "progressbar"].includes(
              slider.dataset.paginationType
            )
              ? slider.dataset.paginationType
              : "fraction",
            ...(slider.dataset.fraction === "plain"
              ? {
                  renderFraction: (current, total) =>
                    `<span class="${current}"></span>/<span class="${total}"></span>`,
                }
              : { formatFractionCurrent: pad, formatFractionTotal: pad }),
          };
      }

      if (variable)
        slides.forEach((slide) => {
          slide.style.width = "auto";
          slide.style.flexShrink = 0;
        });

      if (loop && variable && !slider.dataset.loopFilled) {
        const originals = [...slides];
        const setWidth = originals.reduce((sum, slide) => sum + slide.offsetWidth + gap, 0);
        for (let total = setWidth; setWidth > 0 && total < window.innerWidth * 2; total += setWidth) {
          originals.forEach((slide) => {
            const copy = slide.cloneNode(true);
            wrapper.append(copy);
            slides.push(copy);
          });
        }
        slider.dataset.loopFilled = "1";
      }

      slider.swiper?.destroy(true, true);
      const instance = new Swiper(slider, options);

      if (marquee) wrapper.style.transitionTimingFunction = "linear";

      const updateArrows = () => {
        if (!prev || !next) return;
        let perView = base;
        TIERS.forEach(
          ([, width]) =>
            innerWidth >= width && (perView = breakpoints[width].slidesPerView)
        );
        const stepped = loop || perView === "auto" || slides.length > perView;
        prev.hidden = !stepped;
        next.hidden = !stepped;
      };

      updateArrows();
      instance.on("resize breakpoint", updateArrows);

      const images = slider.dataset.slideImages
        ? $$(`${slider.dataset.slideImages} > *`)
        : [];
      if (images.length) {
        const syncImages = () =>
          images.forEach((image, index) =>
            image.classList.toggle("cs_is_active", index === instance.realIndex)
          );
        syncImages();
        instance.on("realIndexChange", syncImages);
      }
    });
  };

  /*====================================================
    22. Counter settings
  ======================================================*/
  const COUNTER_DEFAULT_DURATION = 3500;
  const COUNTER_WHEEL_DELAYS = [120, 320];
  const COUNTER_WIDTH_EASE = 0.25;
  const COUNTER_LINE_HEIGHT = 1.1;

  /*====================================================
    23. Cubic bezier
  ======================================================*/
  const cubicBezier = (x1, y1, x2, y2) => {
    const at = (a, b, t) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
    return (x) => {
      let lo = 0;
      let hi = 1;
      for (let i = 0; i < 20; i++) {
        const mid = (lo + hi) / 2;
        if (at(x1, x2, mid) < x) lo = mid;
        else hi = mid;
      }
      return at(y1, y2, (lo + hi) / 2);
    };
  };

  /*====================================================
    24. Counter ease
  ======================================================*/
  const counterEase = cubicBezier(0.25, 0.1, 0.25, 1);

  /*====================================================
    25. Count decimals
  ======================================================*/
  const countDecimals = (n) => {
    const match = /^-?\d+(?:\.(\d+))?(?:e([+-]\d+))?$/i.exec(String(n));
    if (!match) return 0;
    const [, frac = "", exp = 0] = match;
    return Math.min(20, Math.max(0, frac.length - Number(exp)));
  };

  /*====================================================
    26. Format counter value
  ======================================================*/
  const formatCounterValue = (intPart, fracPart, negative) =>
    (negative ? "-" : "") +
    intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",") +
    (fracPart ? `.${fracPart}` : "");

  /*====================================================
    27. Measure counter digits
  ======================================================*/
  const measureCounterDigits = (el, wheels) => {
    const fontSize = parseFloat(getComputedStyle(el).fontSize) || 1;
    return Array.from(
      wheels[0].strip.children,
      (span) => span.getBoundingClientRect().width / fontSize
    );
  };

  /*====================================================
    28. Spin counter wheel
  ======================================================*/
  const spinCounterWheel = (wheel, value, width) => {
    const digit = ((value % 10) + 10) % 10;
    const index = wheel.down ? 10 - digit : digit;
    wheel.strip.style.marginTop = `${-index * COUNTER_LINE_HEIGHT}em`;
    if (width != null) wheel.el.style.width = `${width}em`;
  };

  /*====================================================
    29. Smoothstep
  ======================================================*/
  const smoothstep = (t) => {
    const x = Math.min(Math.max(t, 0), 1);
    return x * x * (3 - 2 * x);
  };

  /*====================================================
    30. Counter wheel width
  ======================================================*/
  const counterWheelWidth = (wheel, widths, progress) => {
    const steady = Math.max(...widths);
    const startW = widths[0];
    const endW = widths[wheel.finalDigit];
    if (progress < COUNTER_WIDTH_EASE) {
      return startW + (steady - startW) * smoothstep(progress / COUNTER_WIDTH_EASE);
    }
    const outT = (progress - (1 - COUNTER_WIDTH_EASE)) / COUNTER_WIDTH_EASE;
    return steady + (endW - steady) * smoothstep(outT);
  };

  /*====================================================
    31. Build counter wheels
  ======================================================*/
  const buildCounterWheels = (el, places, digits, negative, tail, value) => {
    if (!places.length || digits.some(Number.isNaN)) return null;

    const label = document.createElement("span");
    label.className = "cs_counter_label";
    label.textContent = value;

    const reel = document.createElement("span");
    reel.className = "cs_counter_reel";
    reel.setAttribute("aria-hidden", "true");

    if (negative) reel.append("-");
    const number = document.createElement("span");
    number.className = "cs_counter_digits";

    const wheels = places.map((place, i) => {
      const wheelEl = document.createElement("span");
      wheelEl.className = "cs_counter_wheel";
      const strip = document.createElement("span");
      strip.className = "cs_counter_strip";
      const down = i % 2 === 1;
      strip.append(
        ...(down ? "09876543210" : "01234567890").split("").map((digit) => {
          const span = document.createElement("span");
          span.textContent = digit;
          return span;
        })
      );
      wheelEl.append(strip);
      number.append(wheelEl);

      if (places[i + 1] !== undefined) {
        if (place === 0) number.append(".");
        else if (place % 3 === 0) number.append(",");
      }

      const wheel = {
        place,
        finalDigit: digits[i],
        down,
        delay: COUNTER_WHEEL_DELAYS[i % 2],
        el: wheelEl,
        strip,
      };
      spinCounterWheel(wheel, 0);
      return wheel;
    });

    reel.append(number);
    if (tail) reel.append(tail);
    el.replaceChildren(label, reel);
    return wheels;
  };

  /*====================================================
    32. Counter animation
  ======================================================*/
  function counterAnimation(element, target, duration, suffix) {
    const el =
      typeof element === "string" ? document.querySelector(element) : element;
    if (!el) return;

    const to = Number(target);
    if (!Number.isFinite(to)) return;

    const time =
      Number(duration) > 0 ? Number(duration) : COUNTER_DEFAULT_DURATION;
    const tail = suffix == null ? "" : String(suffix);
    const [intPart, fracPart = ""] = Math.abs(to)
      .toFixed(countDecimals(to))
      .split(".");
    const digits = (intPart + fracPart).split("").map(Number);
    const places = [];
    for (let place = intPart.length - 1; place >= -fracPart.length; place--) {
      places.push(place);
    }

    const value = formatCounterValue(intPart, fracPart, to < 0) + tail;
    const wheels = buildCounterWheels(el, places, digits, to < 0, tail, value);
    if (!wheels) {
      el.textContent = value;
      return;
    }

    let widths = measureCounterDigits(el, wheels);
    let settled = false;

    const gradient = el.closest(".cs_text_gradient");
    let flip = false;
    const repaint = () => {
      if (!gradient) return;
      flip = !flip;
      gradient.style.backgroundPositionX = flip ? "0.01px" : "0px";
    };
    const settle = () => {
      settled = true;
      widths = measureCounterDigits(el, wheels);
      wheels.forEach((wheel) =>
        spinCounterWheel(wheel, wheel.finalDigit, widths[wheel.finalDigit])
      );
      repaint();
    };

    document.fonts?.ready.then(() => {
      if (!wheels[0].el.isConnected) return;
      if (settled) settle();
      else widths = measureCounterDigits(el, wheels);
    });

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      settle();
      return;
    }

    const lastDelay = Math.max(...wheels.map((wheel) => wheel.delay));
    const start = performance.now();
    const step = (now) => {
      const elapsed = now - start;

      if (elapsed >= time + lastDelay) {
        settle();
        return;
      }

      wheels.forEach((wheel) => {
        const progress = Math.min(Math.max((elapsed - wheel.delay) / time, 0), 1);
        spinCounterWheel(
          wheel,
          (10 + wheel.finalDigit) * counterEase(progress),
          counterWheelWidth(wheel, widths, progress)
        );
      });
      repaint();

      requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  }

  /*====================================================
    33. Stagger reveal
  ======================================================*/
  const initRevealStagger = () => {
    const groups = $$("[data-reveal-stagger]");
    if (!groups.length || !("IntersectionObserver" in window)) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ isIntersecting, target }) => {
          if (!isIntersecting) return;
          target.classList.add("cs_is_revealed");
          observer.unobserve(target);
        });
      },
      { threshold: 0.2 }
    );

    groups.forEach((group) => {
      const step = Number(group.dataset.revealStep) || 150;
      Array.from(group.children).forEach((child, i) =>
        child.style.setProperty("--reveal-delay", `${i * step}ms`)
      );
      group.classList.add("cs_is_reveal_ready");
      observer.observe(group);
    });
  };

  /*====================================================
    34. Scroll animations
  ======================================================*/
  const ANIMATE_TARGETS = [
    [".cs_section_label", "wipe"],
    [".cs_section_title, .cs_page_banner_title", "split-lines"],
  ];
  const ANIMATE_SKIP = ".swiper, [data-stack], [data-reveal-stagger], [data-orbit], [data-header], [data-offcanvas], [data-search]";
  const ANIMATE_CARD = /^cs_[a-z0-9_]+_card$/;

  const splitWords = (heading) => {
    const words = [];
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const parts = child.data.split(/(\s+)/).filter(Boolean).map((part) => {
            if (/^\s+$/.test(part)) return part;
            const word = document.createElement("span");
            word.className = "cs_split_word";
            word.textContent = part;
            words.push(word);
            return word;
          });
          child.replaceWith(...parts);
        } else if (child.nodeType === Node.ELEMENT_NODE && child.tagName !== "BR") {
          if (child.matches(".cs_text_gradient, bdi, img, svg, i")) {
            child.classList.add("cs_split_word");
            words.push(child);
          } else walk(child);
        }
      });
    };
    walk(heading);

    let line = -1;
    let top = null;
    words.forEach((word) => {
      const y = word.getBoundingClientRect().top;
      if (top === null || Math.abs(y - top) > 4) {
        line++;
        top = y;
      }
      word.style.setProperty("--line", line);
    });
    return words;
  };

  const initScrollAnimations = () => {
    if (!("IntersectionObserver" in window)) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const usable = (el) => !el.parentElement?.closest(ANIMATE_SKIP) && !el.matches(ANIMATE_SKIP);

    ANIMATE_TARGETS.forEach(([selector, type]) =>
      $$(selector).forEach((el) => {
        if (!el.dataset.animate && usable(el)) el.dataset.animate = type;
      })
    );

    $$('[class*="_card"]').forEach((el) => {
      if (el.dataset.animate || !usable(el)) return;
      if (![...el.classList].some((name) => ANIMATE_CARD.test(name))) return;
      if (el.parentElement.closest("[data-animate]")) return;
      el.dataset.animate = "fade-up";
    });

    const items = $$("[data-animate]").filter((el) => el.dataset.animate !== "none");
    if (!items.length) return;

    const siblings = new Map();
    items.forEach((el) => {
      if (el.dataset.animateDelay) {
        el.style.setProperty("--animate-delay", `${Number(el.dataset.animateDelay) || 0}ms`);
      } else if (el.dataset.animate === "fade-up") {
        const index = siblings.get(el.parentElement) || 0;
        siblings.set(el.parentElement, index + 1);
        el.style.setProperty("--animate-delay", `${200 + (index % 5) * 200}ms`);
      }
    });

    const play = (el) => {
      if (el.dataset.animate === "split-lines") {
        const original = el.innerHTML;
        const words = splitWords(el);
        let ended = 0;
        const done = (event) => {
          if (!event.target.classList.contains("cs_split_word")) return;
          if (++ended < words.length) return;
          el.removeEventListener("animationend", done);
          el.innerHTML = original;
        };
        if (words.length) el.addEventListener("animationend", done);
      }
      if (el.dataset.animate === "wipe") {
        const wipe = document.createElement("span");
        wipe.className = "cs_wipe";
        wipe.append(...el.childNodes);
        el.append(wipe);
        const done = (event) => {
          if (event.target !== wipe || event.pseudoElement !== "::after") return;
          wipe.removeEventListener("animationend", done);
          wipe.replaceWith(...wipe.childNodes);
        };
        wipe.addEventListener("animationend", done);
      }
      el.classList.add("cs_is_animated");
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ isIntersecting, target }) => {
          if (!isIntersecting) return;
          observer.unobserve(target);
          play(target);
        });
      },
      { rootMargin: "0px 0px -10% 0px" }
    );

    document.documentElement.classList.add("cs_anim_ready");
    items.forEach((el) => observer.observe(el));
  };

  /*====================================================
    35. Orbit settings
  ======================================================*/
  const ORBIT_STAGE = { width: 1440, height: 558 };
  const ORBIT_ARCS = [
    { cx: 720, cy: 743.5, r: 743, dir: 1 },
    { cx: 720, cy: 711.9, r: 616.2, dir: -1 },
    { cx: 720, cy: 680, r: 488.6, dir: 1 },
  ];
  const ORBIT_DURATION = 60;
  const ORBIT_WRAP = 80;
  const ORBIT_FADE = [66, 78];

  /*====================================================
    36. Orbit
  ======================================================*/
  const initOrbit = () => {
    const lists = $$("[data-orbit]");
    if (!lists.length) return;

    const desktop = matchMedia("(min-width: 768px)");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");

    lists.forEach((list) => {
      const logos = $$("[data-orbit-arc]", list).map((el) => ({
        el,
        arc: ORBIT_ARCS[Number(el.dataset.orbitArc)] || ORBIT_ARCS[0],
        start: Number(el.dataset.orbitAngle) || 0,
        size: 0,
      }));
      if (!logos.length) return;

      const duration = Number(list.dataset.orbitDuration) > 0 ? Number(list.dataset.orbitDuration) : ORBIT_DURATION;
      const speed = (ORBIT_WRAP * 2) / duration;

      let visible = false;
      let frame = 0;
      let elapsed = 0;
      let last = 0;

      const measure = () => {
        const scale = ORBIT_STAGE.width / (list.offsetWidth || ORBIT_STAGE.width);
        logos.forEach((logo) => (logo.size = logo.el.offsetWidth * scale));
      };

      const place = () => {
        logos.forEach((logo) => {
          const { arc, el, size } = logo;
          const span = ORBIT_WRAP * 2;
          const travelled = logo.start + arc.dir * speed * elapsed;
          const angle = ((((travelled + ORBIT_WRAP) % span) + span) % span) - ORBIT_WRAP;
          const rad = (angle * Math.PI) / 180;
          const x = arc.cx + arc.r * Math.sin(rad) - size / 2;
          const y = arc.cy - arc.r * Math.cos(rad) - size / 2;
          const [fadeFrom, fadeTo] = ORBIT_FADE;
          const fade = Math.min(Math.max((Math.abs(angle) - fadeFrom) / (fadeTo - fadeFrom), 0), 1);
          el.style.insetInlineStart = `${(x / ORBIT_STAGE.width) * 100}%`;
          el.style.top = `${(y / ORBIT_STAGE.height) * 100}%`;
          el.style.opacity = String(1 - fade * fade * (3 - 2 * fade));
        });
      };

      const tick = (now) => {
        elapsed += Math.min(now - last, 100) / 1000;
        last = now;
        place();
        frame = requestAnimationFrame(tick);
      };

      const update = () => {
        cancelAnimationFrame(frame);
        frame = 0;
        if (!desktop.matches) {
          logos.forEach(({ el }) =>
            ["inset-inline-start", "top", "opacity"].forEach((prop) => el.style.removeProperty(prop))
          );
          return;
        }
        measure();
        place();
        if (visible && !reduced.matches) {
          last = performance.now();
          frame = requestAnimationFrame(tick);
        }
      };

      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        update();
      }).observe(list);

      desktop.addEventListener("change", update);
      reduced.addEventListener("change", update);
      let resizeFrame = 0;
      window.addEventListener("resize", () => {
        if (resizeFrame) return;
        resizeFrame = requestAnimationFrame(() => {
          resizeFrame = 0;
          if (desktop.matches) measure();
        });
      });
    });
  };

  /*====================================================
    37. Counter init
  ======================================================*/
  const counterInit = () => {
    const counters = $$(".cs_counter[data-count-to]");
    if (!counters.length) return;

    if (!("IntersectionObserver" in window)) {
      counters.forEach((el) => {
        const { duration, suffix } = el.dataset;
        counterAnimation(el, (el.dataset.countTo || "").replace(/,/g, ""), duration, suffix);
      });
      return;
    }

    const targetOf = (el) => (el.dataset.countTo || "").replace(/,/g, "");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ isIntersecting, target }) => {
          if (!isIntersecting) return;
          const { duration, suffix } = target.dataset;
          counterAnimation(target, targetOf(target), duration, suffix);
          observer.unobserve(target);
        });
      },
      { threshold: 0.3 }
    );

    counters.forEach((el) => {
      counterAnimation(el, 0, 1);
      observer.observe(el);
    });
  };

  /*====================================================
    38. Theme mode
  ======================================================*/
  const getThemeMode = () => {
    try {
      const mode = new URLSearchParams(location.search).get("theme") || localStorage.getItem("aipot-theme");
      return mode === "light" || mode === "dark" ? mode : "system";
    } catch {
      return "system";
    }
  };

  /*====================================================
    39. Apply theme
  ======================================================*/
  const applyTheme = (mode) => {
    const root = document.documentElement;
    const dark = mode === "dark" || (mode === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
    if (dark) root.dataset.theme = "dark";
    else delete root.dataset.theme;
  };

  /*====================================================
    40. Theme preference
  ======================================================*/
  const applyThemePreference = () => {
    applyTheme(getThemeMode());
    try {
      const dir = new URLSearchParams(location.search).get("dir") || localStorage.getItem("aipot-dir");
      if (dir === "rtl") document.documentElement.dir = "rtl";
    } catch {}
  };

  /*====================================================
    41. Theme switcher
  ======================================================*/
  const initThemeSwitcher = () => {
    const root = document.documentElement;
    const store = (key, value) => {
      try {
        localStorage.setItem(key, value);
        return true;
      } catch {
        return false;
      }
    };

    const modes = {
      system: { icon: "ri-computer-line", label: "Device theme" },
      light: { icon: "ri-sun-line", label: "Light theme" },
      dark: { icon: "ri-moon-line", label: "Dark theme" },
    };
    const order = Object.keys(modes);

    const switcher = document.createElement("div");
    switcher.className = "cs_theme_switcher";
    switcher.innerHTML = `
      <button type="button" data-theme-toggle></button>
      <button type="button" data-dir-toggle aria-label="Toggle text direction"></button>`;
    document.body.append(switcher);

    const themeBtn = $("[data-theme-toggle]", switcher);
    let mode = getThemeMode();

    const renderTheme = () => {
      const { icon, label } = modes[mode];
      applyTheme(mode);
      themeBtn.innerHTML = `<i class="${icon}" aria-hidden="true"></i>`;
      themeBtn.title = label;
      themeBtn.setAttribute("aria-label", `${label} (click to change)`);
    };
    renderTheme();

    themeBtn.addEventListener("click", () => {
      mode = order[(order.indexOf(mode) + 1) % order.length];
      store("aipot-theme", mode);
      renderTheme();
    });

    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
      if (mode === "system") applyTheme(mode);
    });

    const dirBtn = $("[data-dir-toggle]", switcher);
    const renderDir = () => (dirBtn.textContent = root.dir === "rtl" ? "LTR" : "RTL");
    renderDir();

    dirBtn.addEventListener("click", () => {
      const next = root.dir === "rtl" ? "ltr" : "rtl";
      if (!store("aipot-dir", next)) {
        root.dir = next;
        renderDir();
        return;
      }
      const url = new URL(location.href);
      url.searchParams.delete("dir");
      location.replace(url);
    });
  };

  /*====================================================
    42. Smooth scroll
  ======================================================*/
  let lenis = null;

  const initSmoothScroll = () => {
    if (!window.Lenis || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    lenis = new Lenis({ autoRaf: true, anchors: true, allowNestedScroll: true });

    // Pause while the side menu or search popup locks the page
    const body = document.body;
    const sync = () =>
      body.classList.contains("cs_side_menu_open") || body.classList.contains("cs_search_open")
        ? lenis.stop()
        : lenis.start();
    new MutationObserver(sync).observe(body, { attributeFilter: ["class"] });
  };

  /*====================================================
    43. Scroll to top
  ======================================================*/
  const initScrollTop = () => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cs_scroll_top";
    btn.setAttribute("aria-label", "Scroll to top");
    btn.innerHTML = '<i class="ri-arrow-up-line" aria-hidden="true"></i>';
    document.body.append(btn);

    const toggle = () => btn.classList.toggle("cs_is_visible", scrollY > 400);
    toggle();
    addEventListener("scroll", toggle, { passive: true });

    btn.addEventListener("click", () => {
      if (lenis) return lenis.scrollTo(0);
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
    });
  };

  /*====================================================
    44. Reduced motion videos
  ======================================================*/
  const initReducedMotionVideos = () => {
    const videos = $$("video[autoplay]");
    if (!videos.length) return;

    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () =>
      videos.forEach((video) => {
        if (still.matches) video.pause();
        else video.play().catch(() => {});
      });

    if (still.matches) update();
    still.addEventListener("change", update);
  };

  /*====================================================
    45. Isolate numbers
  ======================================================*/
  const NUM_PATTERN =
    /(?<![\p{L}\p{N}.,])([€$£]?)([-−]?)([+±]?\d(?:[\d.,]*\d)?)([KMBdh]?[%+]?)(?![\p{L}\p{N}])/gu;
  const NUM_SKIP = "script, style, textarea, .cs_counter, .cs_num, a[href^='tel:'], a[href^='mailto:']";

  const isolateNumbers = (root) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (node) =>
        node.parentElement.closest(NUM_SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);

    nodes.forEach((node) => {
      const parts = [];
      let last = 0;
      for (const { 0: token, 1: before, 2: minus, 3: digits, 4: after, index } of node.data.matchAll(
        NUM_PATTERN
      )) {
        if (!before && !minus && !after && !/^[+±]/.test(digits)) continue;
        const num = document.createElement("bdi");
        num.className = "cs_num";
        const ltr = document.createElement("bdi");
        ltr.dir = "ltr";
        ltr.textContent = digits;
        num.append(...[before + minus, ltr, after].filter(Boolean));
        parts.push(node.data.slice(last, index), num);
        last = index + token.length;
      }
      if (!parts.length) return;
      parts.push(node.data.slice(last));
      node.replaceWith(...parts.filter((part) => part !== ""));
    });
  };

  /*====================================================
    46. Init
  ======================================================*/
  applyThemePreference();
  isolateNumbers(document.body);
  initThemeSwitcher();
  initSmoothScroll();
  initScrollTop();
  initReducedMotionVideos();
  initMobileMenu();
  initStickyHeader();
  initTabs();
  initCardStack();
  initPricingToggle();
  initSwitches();
  initCharCount();
  initAccordion();
  initOffcanvas();
  initSearch();
  initScrollSpy();
  initTocDropdown();
  initQty();
  initProgress();
  initDemoForms();
  initLoadMore();
  swiperInit();
  initOrbit();
  initPreloader(() => {
    initRevealStagger();
    initScrollAnimations();
    counterInit();
  });

  /*====================================================
    47. Public API
  ======================================================*/
  window.Aipot = { swiperInit, counterAnimation, isolateNumbers, get lenis() { return lenis; } };
})();
