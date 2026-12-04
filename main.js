/* ==================================================================
   Quiet Ledger — page behaviour.
   No dependencies, no build step. If this file fails to load, the
   page still works: links are plain, prices are in the HTML.
   ================================================================== */
(function () {
  "use strict";

  var cfg = window.SITE_CONFIG || {};
  var CURRENCY = (cfg.currency || "$").trim();

  function money(n) {
    var v = Math.round(n).toLocaleString("en-US");
    return CURRENCY + v;
  }

  /* ---------------------------------------------------------------
     1. Price labels
     --------------------------------------------------------------- */
  var priceLabel = (cfg.priceLabel || "").trim();
  if (priceLabel) {
    document.querySelectorAll("[data-price]").forEach(function (el) {
      el.textContent = priceLabel;
    });
  }

  /* ---------------------------------------------------------------
     2. Checkout

     GitHub Pages is static, so there is no server to take card
     details. Polar and Gumroad publish a small script that opens
     their real, secure checkout in a window on top of this page —
     so the buyer never leaves the site, and no keys or card data
     touch this repository.
     --------------------------------------------------------------- */
  var buyUrl = (cfg.checkoutUrl || "").trim();
  var isPlaceholder =
    !buyUrl ||
    buyUrl.indexOf("YOUR-STORE") !== -1 ||
    buyUrl.indexOf("YOUR-CHECKOUT") !== -1 ||
    buyUrl.indexOf("example.com") !== -1;

  function hostOf(u) {
    try { return new URL(u).hostname.toLowerCase(); } catch (e) { return ""; }
  }

  function providerOf(u) {
    var h = hostOf(u);
    if (h.indexOf("polar.sh") !== -1) return "polar";
    if (h.indexOf("gumroad.com") !== -1) return "gumroad";
    if (h.indexOf("payhip.com") !== -1) return "payhip";
    return "other";
  }

  function loadScript(src, onload) {
    var s = document.createElement("script");
    s.src = src;
    s.defer = true;
    if (onload) s.addEventListener("load", onload);
    document.head.appendChild(s);
  }

  if (!isPlaceholder) {
    var buttons = document.querySelectorAll("[data-buy]");
    var provider = providerOf(buyUrl);
    var wantsOverlay = (cfg.checkoutMode || "overlay") === "overlay";

    buttons.forEach(function (el) {
      el.setAttribute("href", buyUrl);
      el.setAttribute("rel", "noopener");
    });

    if (wantsOverlay && provider === "polar") {
      // Polar's embed opens their real checkout in a full-screen window
      // on top of this page — nobody leaves the site. Add your site
      // under Settings -> Embedding in Polar, or the window stays blank.
      buttons.forEach(function (el) {
        el.setAttribute("data-polar-checkout", "");
        el.setAttribute("data-polar-checkout-theme", "light");
      });
      loadScript(
        "https://cdn.jsdelivr.net/npm/@polar-sh/checkout@latest/dist/embed.global.js",
        function () {
          try {
            if (window.Polar && window.Polar.EmbedCheckout) window.Polar.EmbedCheckout.init();
          } catch (e) { /* the plain href above still works */ }
        }
      );
    } else if (wantsOverlay && provider === "gumroad") {
      // gumroad.js opens the product in a window over the page; the
      // buyer then continues to Gumroad's own checkout.
      loadScript("https://gumroad.com/js/gumroad.js");
    }
    // Payhip has no on-page checkout — their buttons navigate to
    // payhip.com. The href above already does that.
  }

  /* ---------------------------------------------------------------
     3. The calculator
     --------------------------------------------------------------- */
  var calc = {
    income: document.querySelector('[data-calc="income"]'),
    rate: document.querySelector('[data-calc="rate"]'),
    expenses: document.querySelector('[data-calc="expenses"]')
  };

  if (calc.income && calc.rate && calc.expenses) {
    var out = {
      income: document.getElementById("inc-out"),
      rate: document.getElementById("rate-out"),
      expenses: document.getElementById("exp-out"),
      tax: document.getElementById("out-tax"),
      exp: document.getElementById("out-exp"),
      yours: document.getElementById("out-yours"),
      year: document.getElementById("out-year"),
      yearTax: document.getElementById("out-year-tax")
    };

    function paintTrack(input) {
      var min = parseFloat(input.min) || 0;
      var max = parseFloat(input.max) || 100;
      var val = parseFloat(input.value);
      var pct = ((val - min) / (max - min)) * 100;
      input.style.setProperty("--fill", pct + "%");
    }

    function update() {
      var income = parseFloat(calc.income.value);
      var rate = parseFloat(calc.rate.value);
      var expenses = parseFloat(calc.expenses.value);

      var tax = income * (rate / 100);
      var yours = Math.max(0, income - tax - expenses);

      if (out.income) out.income.textContent = money(income);
      if (out.rate) out.rate.textContent = rate + "%";
      if (out.expenses) out.expenses.textContent = money(expenses);

      if (out.tax) out.tax.textContent = money(tax);
      if (out.exp) out.exp.textContent = "−" + money(expenses);
      if (out.yours) out.yours.textContent = money(yours);
      if (out.year) out.year.textContent = money(yours * 12);
      if (out.yearTax) out.yearTax.textContent = money(tax * 12);

      [calc.income, calc.rate, calc.expenses].forEach(paintTrack);
    }

    [calc.income, calc.rate, calc.expenses].forEach(function (input) {
      input.addEventListener("input", update);
    });
    update();
  }

  /* ---------------------------------------------------------------
     4. Product tour tabs
     --------------------------------------------------------------- */
  var tablist = document.querySelector('.tabs[role="tablist"]');
  if (tablist) {
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));

    function selectTab(tab) {
      tabs.forEach(function (t) {
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        var on = t === tab;
        t.classList.toggle("is-active", on);
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        if (panel) {
          panel.classList.toggle("is-active", on);
          if (on) { panel.removeAttribute("hidden"); }
          else { panel.setAttribute("hidden", ""); }
        }
      });
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { selectTab(tab); });
      tab.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
        if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === "Home") next = tabs[0];
        if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); next.focus(); selectTab(next); }
      });
    });
  }

  /* ---------------------------------------------------------------
     5. Sticky nav + mobile buy bar
     --------------------------------------------------------------- */
  var nav = document.getElementById("nav");
  var buybar = document.getElementById("buybar");
  var pricing = document.getElementById("pricing");

  function onScroll() {
    if (nav) nav.classList.toggle("is-stuck", window.scrollY > 6);
    if (buybar && !buybar.dataset.forcedHidden) {
      buybar.classList.toggle("is-visible", window.scrollY > 620);
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (buybar && pricing && "IntersectionObserver" in window) {
    // Get out of the way while the pricing section is on screen.
    new IntersectionObserver(function (entries) {
      var visible = entries[0].isIntersecting;
      buybar.dataset.forcedHidden = visible ? "1" : "";
      if (visible) buybar.classList.remove("is-visible");
    }, { threshold: 0.35 }).observe(pricing);
  }

  /* ---------------------------------------------------------------
     6. Gentle reveal on scroll (opt-in: only if the browser can do it)
     --------------------------------------------------------------- */
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if ("IntersectionObserver" in window && !reduce) {
    var targets = document.querySelectorAll(
      ".section-head, .calc, .split, .features, .steps, .table-wrap, .plans, .final-inner"
    );
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

    targets.forEach(function (el) {
      el.classList.add("reveal");
      io.observe(el);
    });
  }

  /* ---------------------------------------------------------------
     7. Footer year
     --------------------------------------------------------------- */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
