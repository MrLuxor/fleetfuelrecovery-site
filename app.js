(function () {
  "use strict";

  // Once-per-session branded splash overlay. Injected by JS only, so the
  // static HTML and page content stay fully visible for crawlers and no-JS visitors.
  (function initSplash() {
    var KEY = "ffr_splash_seen";
    var VISIBLE_MS = 1200;
    var FADE_MS = 350;
    try {
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }
    } catch (e) {}
    try {
      if (window.sessionStorage.getItem(KEY) === "1") {
        return;
      }
      window.sessionStorage.setItem(KEY, "1");
    } catch (e) {
      // Storage unavailable: still show once for this page load.
    }

    var splash = document.createElement("div");
    splash.className = "ffr-splash";
    splash.id = "ffr-splash";
    splash.setAttribute("aria-hidden", "true");
    splash.innerHTML =
      '<div class="ffr-splash-inner">' +
      '<img class="ffr-splash-mark" src="favicon.svg" width="112" height="112" alt="" decoding="async">' +
      '<p class="ffr-splash-name">Fleet Fuel Recovery</p>' +
      '<p class="ffr-splash-tag">Michigan Commercial Fuel-Tax Recovery</p>' +
      '<div class="ffr-splash-bar"><span></span></div>' +
      "</div>";

    function mount() {
      var host = document.body || document.documentElement;
      if (host && !document.getElementById("ffr-splash")) {
        host.appendChild(splash);
      }
    }
    mount();

    function remove() {
      if (splash.parentNode) {
        splash.parentNode.removeChild(splash);
      }
    }

    window.setTimeout(function () {
      splash.classList.add("is-leaving");
      window.setTimeout(remove, FADE_MS + 50);
    }, VISIBLE_MS);

    // Back/forward cache restore: never leave a stale overlay behind.
    window.addEventListener("pageshow", function (event) {
      if (event.persisted) {
        remove();
      }
    });
  })();

  function startApp() {

  var MI_RATE_2026 = 0.524;
  var IRS_CLEAR_DIESEL = 0.243;
  var COMBINED_OFFROAD = MI_RATE_2026 + IRS_CLEAR_DIESEL;
  var RANGE_LOW = 0.75;
  var RANGE_HIGH = 1.15;
  var CONTACT_EMAIL = "info@fleetfuelrecovery.com";
  var ESTIMATE_KEY = "ffr-estimate";

  var FLEET_PROFILES = {
    refuse: { ptoShare: 0.3, offroadShare: 0, label: "Refuse & Waste Haulers" },
    readymix: { ptoShare: 0.3, offroadShare: 0, label: "Ready-Mix & Concrete" },
    wreckers: { ptoShare: 0.3, offroadShare: 0, label: "Towing & Recovery" },
    construction: { ptoShare: 0.15, offroadShare: 0.35, label: "Construction & Excavation" },
    utility: { ptoShare: 0.15, offroadShare: 0.2, label: "Utility & Hydrovac" },
    masonry: { ptoShare: 0.2, offroadShare: 0, label: "Masonry & Logging" },
    logging: { ptoShare: 0.2, offroadShare: 0, label: "Masonry & Logging" },
    offroad: { ptoShare: 0, offroadShare: 1, label: "Off-road equipment" }
  };

  var navToggle = document.getElementById("nav-toggle");
  var siteNav = document.getElementById("site-nav");

  function money(value) {
    return value.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0
    });
  }

  function readNumber(id) {
    var el = document.getElementById(id);
    var n = parseFloat(el && el.value);
    if (!isFinite(n) || n < 0) {
      return 0;
    }
    return n;
  }

  function selectedFleet() {
    var select = document.getElementById("fleet-type");
    var key = select ? select.value : "refuse";
    return FLEET_PROFILES[key] || FLEET_PROFILES.refuse;
  }

  function roundToHundred(value) {
    return Math.round(value / 100) * 100;
  }

  function computeEstimate() {
    var profile = selectedFleet();
    var units = readNumber("truck-count");
    var gallons = readNumber("annual-gallons");
    var ptoGallons = gallons * profile.ptoShare;
    var offroadGallons = gallons * profile.offroadShare;
    var point = ptoGallons * MI_RATE_2026 + offroadGallons * COMBINED_OFFROAD;
    var low = roundToHundred(point * RANGE_LOW);
    var high = roundToHundred(point * RANGE_HIGH);

    if (high < low) {
      high = low;
    }

    return {
      profile: profile,
      units: units,
      gallons: gallons,
      point: point,
      low: low,
      high: high
    };
  }

  function setText(id, value) {
    var el = document.getElementById(id);
    if (el) {
      el.textContent = value;
    }
  }

  function renderEstimate() {
    if (!document.getElementById("fleet-type")) {
      return null;
    }
    var est = computeEstimate();
    if (est.gallons <= 0) {
      setText("refund-range", "Enter fleet details");
    } else {
      setText("refund-range", money(est.low) + " – " + money(est.high));
    }
    return est;
  }

  function closeNav() {
    if (!siteNav || !navToggle) {
      return;
    }
    siteNav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener("click", function () {
      var open = siteNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    siteNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeNav);
    });
  }

  ["fleet-type", "truck-count", "annual-gallons"].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) {
      el.addEventListener("input", renderEstimate);
      el.addEventListener("change", renderEstimate);
    }
  });

  function setFleetType(value) {
    var boxes = document.querySelectorAll('input[name="fleet-type"]');
    boxes.forEach(function (box) {
      if (box.value === value) {
        box.checked = true;
      }
    });
  }

  function estimateNotes(est) {
    return [
      "Estimator prefill (illustrative range):",
      "Fleet type: " + est.profile.label,
      "Truck / equipment count: " + est.units,
      "Annual diesel gallons: " + est.gallons,
      "Estimated potential refund range: " + money(est.low) + " – " + money(est.high)
    ].join("\n");
  }

  function applyEstimateToForm(est) {
    if (!est || !document.getElementById("intake-form")) {
      return;
    }

    if (est.units > 0) {
      document.getElementById("unit-count").value = String(est.units);
    }
    if (est.profile && est.profile.label) {
      setFleetType(est.profile.label);
    }

    var monthly = est.gallons / 12;
    if (monthly > 0) {
      document.getElementById("monthly-gallons").value = String(Math.round(monthly));
    }

    var notes = document.getElementById("notes");
    if (notes && !notes.value.trim() && est.gallons > 0) {
      notes.value = estimateNotes(est);
    }
  }

  function readStoredEstimate() {
    try {
      var raw = sessionStorage.getItem(ESTIMATE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      return null;
    }
  }

  var prefillBtn = document.getElementById("prefill-review");
  if (prefillBtn) {
    prefillBtn.addEventListener("click", function (event) {
      var est = renderEstimate();
      if (!est) {
        return;
      }
      event.preventDefault();
      try {
        sessionStorage.setItem(ESTIMATE_KEY, JSON.stringify(est));
      } catch (err) {
        /* sessionStorage may be unavailable; contact page still works without prefill */
      }
      window.location.href = "contact.html";
    });
  }

  function selectedFleetTypes() {
    return Array.prototype.map
      .call(document.querySelectorAll('input[name="fleet-type"]:checked'), function (box) {
        return box.value.replace(/&amp;/g, "&");
      });
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function buildSummary(data) {
    return [
      "Fleet Fuel Recovery — Fleet Review Request",
      "----------------------------------------",
      "Name: " + data.name,
      "Company: " + data.company,
      "Fleet type: " + (data.fleetTypes.length ? data.fleetTypes.join(", ") : "Not specified"),
      "Trucks / equipment units: " + data.units,
      "Estimated monthly diesel gallons: " + data.monthlyGallons,
      "Email: " + data.email,
      "Phone: " + data.phone,
      "Notes:",
      data.notes || "(none)",
      "",
      "Please contact me about a Michigan fuel-tax refund review."
    ].join("\n");
  }

  function mailtoHref(subject, body) {
    return (
      "mailto:" +
      CONTACT_EMAIL +
      "?subject=" +
      encodeURIComponent(subject) +
      "&body=" +
      encodeURIComponent(body)
    );
  }

  var intakeForm = document.getElementById("intake-form");
  var formError = document.getElementById("form-error");
  var confirmPanel = document.getElementById("confirm-panel");
  var summaryOutput = document.getElementById("summary-output");
  var copyBtn = document.getElementById("copy-summary");
  var copyStatus = document.getElementById("copy-status");
  var mailtoAgain = document.getElementById("mailto-again");
  var lastSummary = "";

  if (intakeForm) {
    applyEstimateToForm(readStoredEstimate());

    intakeForm.addEventListener("submit", function (event) {
      event.preventDefault();
      formError.hidden = true;
      formError.textContent = "";

      var data = {
        name: document.getElementById("full-name").value.trim(),
        company: document.getElementById("company").value.trim(),
        fleetTypes: selectedFleetTypes(),
        units: document.getElementById("unit-count").value.trim(),
        monthlyGallons: document.getElementById("monthly-gallons").value.trim(),
        email: document.getElementById("email").value.trim(),
        phone: document.getElementById("phone").value.trim(),
        notes: document.getElementById("notes").value.trim()
      };

      var missing = [];
      if (!data.name) missing.push("name");
      if (!data.company) missing.push("company");
      if (!data.fleetTypes.length) missing.push("fleet type");
      if (!data.units) missing.push("number of trucks / equipment units");
      if (!data.monthlyGallons) missing.push("estimated monthly diesel gallons");
      if (!data.email) missing.push("email");
      if (!data.phone) missing.push("phone");

      if (missing.length) {
        formError.hidden = false;
        formError.textContent = "Please complete: " + missing.join(", ") + ".";
        return;
      }

      if (!isValidEmail(data.email)) {
        formError.hidden = false;
        formError.textContent = "Please enter a valid email address.";
        return;
      }

      lastSummary = buildSummary(data);
      var subject = "Fleet Review Request — " + data.company;
      var href = mailtoHref(subject, lastSummary);

      summaryOutput.textContent = lastSummary;
      confirmPanel.hidden = false;
      mailtoAgain.setAttribute("href", href);
      copyStatus.textContent = "";
      confirmPanel.scrollIntoView({ behavior: "smooth", block: "start" });

      window.location.href = href;
    });
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "absolute";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy");
        resolve();
      } catch (err) {
        reject(err);
      }
      document.body.removeChild(area);
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      if (!lastSummary) {
        return;
      }
      copyText(lastSummary)
        .then(function () {
          copyStatus.textContent = "Summary copied to the clipboard.";
        })
        .catch(function () {
          copyStatus.textContent = "Copy failed. Select the summary text and copy it manually.";
        });
    });
  }


  /* URL pre-fill: calculator.html?trucks=30&type=ready-mix (optional &gallons=)
     Pre-fills the controls and shows the estimate on load, with no clicks needed. */
  var TYPE_SLUGS = {
    refuse: "refuse",
    "refuse-hauler": "refuse",
    "refuse-haulers": "refuse",
    "refuse-truck": "refuse",
    waste: "refuse",
    "waste-hauler": "refuse",
    "waste-haulers": "refuse",
    "waste-hauling": "refuse",
    "waste-management": "refuse",
    garbage: "refuse",
    trash: "refuse",
    rolloff: "refuse",
    "roll-off": "refuse",
    "roll-off-dumpster": "refuse",
    "roll-off-dumpsters": "refuse",
    dumpster: "refuse",
    dumpsters: "refuse",
    recycling: "refuse",
    disposal: "refuse",
    readymix: "readymix",
    "ready-mix": "readymix",
    "ready-mix-concrete": "readymix",
    "redi-mix": "readymix",
    redimix: "readymix",
    concrete: "readymix",
    "concrete-mixer": "readymix",
    mixer: "readymix",
    cement: "readymix",
    "concrete-pump": "readymix",
    "concrete-pumping": "readymix",
    "concrete-pumper": "readymix",
    pump: "readymix",
    wreckers: "wreckers",
    wrecker: "wreckers",
    tow: "wreckers",
    towing: "wreckers",
    "tow-truck": "wreckers",
    "heavy-tow": "wreckers",
    "heavy-duty-towing": "wreckers",
    recovery: "wreckers",
    "tow-recovery": "wreckers",
    "towing-recovery": "wreckers",
    construction: "construction",
    excavation: "construction",
    excavating: "construction",
    "site-work": "construction",
    aggregate: "construction",
    aggregates: "construction",
    "aggregate-delivery": "construction",
    gravel: "construction",
    dump: "construction",
    "dump-truck": "construction",
    "dump-trucks": "construction",
    utility: "utility",
    hydrovac: "utility",
    "hydro-vac": "utility",
    septic: "utility",
    "septic-sewer": "utility",
    vacuum: "utility",
    "vacuum-truck": "utility",
    "vac-truck": "utility",
    vac: "utility",
    "portable-restroom": "utility",
    "portable-toilet": "utility",
    propane: "utility",
    "propane-delivery": "utility",
    fuel: "utility",
    "fuel-delivery": "utility",
    "heating-fuel": "utility",
    boom: "utility",
    "boom-truck": "utility",
    bucket: "utility",
    "bucket-truck": "utility",
    masonry: "masonry",
    "masonry-boom": "masonry",
    brick: "masonry",
    block: "masonry",
    logging: "logging",
    log: "logging",
    lumber: "logging",
    timber: "logging",
    offroad: "offroad",
    "off-road": "offroad",
    "off-road-equipment": "offroad",
    equipment: "offroad"
  };

  /* Illustrative starting gallons per truck per year, used only when the link
     gives a truck count but no gallons. The visitor can edit the gallons field. */
  var DEFAULT_ANNUAL_GALLONS_PER_TRUCK = {
    refuse: 9600,
    readymix: 9600,
    wreckers: 3600,
    construction: 6000,
    utility: 7800,
    masonry: 4200,
    logging: 4200,
    offroad: 6000
  };

  function normalizeSlug(raw) {
    return String(raw || "")
      .trim()
      .toLowerCase()
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function resolveFleetType(raw) {
    var slug = normalizeSlug(raw);
    if (!slug) {
      return null;
    }
    if (Object.prototype.hasOwnProperty.call(TYPE_SLUGS, slug)) {
      return TYPE_SLUGS[slug];
    }
    var compact = slug.replace(/-/g, "");
    var keys = Object.keys(TYPE_SLUGS);
    for (var i = 0; i < keys.length; i++) {
      if (keys[i].replace(/-/g, "") === compact) {
        return TYPE_SLUGS[keys[i]];
      }
    }
    /* Longer labels such as "septic-pumping-vacuum-trucks": use the known slug
       that appears earliest (ties go to the longest match). */
    var padded = "-" + slug + "-";
    var best = null;
    for (var j = 0; j < keys.length; j++) {
      var at = padded.indexOf("-" + keys[j] + "-");
      if (at === -1 || keys[j].length < 3) {
        continue;
      }
      if (best === null || at < best.at || (at === best.at && keys[j].length > best.len)) {
        best = { at: at, len: keys[j].length, value: TYPE_SLUGS[keys[j]] };
      }
    }
    if (best) {
      return best.value;
    }
    return null;
  }

  function firstParam(params, names) {
    for (var i = 0; i < names.length; i++) {
      if (params.has(names[i])) {
        var v = params.get(names[i]);
        if (v !== null && String(v).trim() !== "") {
          return v;
        }
      }
    }
    return null;
  }

  function parseCount(raw) {
    if (raw === null) {
      return null;
    }
    var cleaned = String(raw).replace(/[,\s]/g, "");
    var n = parseFloat(cleaned);
    if (!isFinite(n)) {
      return null;
    }
    return n;
  }

  function clampToInput(el, n) {
    var min = el && el.min !== "" ? parseFloat(el.min) : 0;
    var max = el && el.max !== "" ? parseFloat(el.max) : Infinity;
    if (!isFinite(min)) {
      min = 0;
    }
    n = Math.round(n);
    if (n < min) {
      n = min;
    }
    if (isFinite(max) && n > max) {
      n = max;
    }
    return n;
  }

  function highlightResult() {
    var panel = document.querySelector(".calc-summary");
    if (!panel) {
      return;
    }
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var rect = panel.getBoundingClientRect();
    var inView = rect.top >= 0 && rect.bottom <= (window.innerHeight || document.documentElement.clientHeight);
    if (!inView && panel.scrollIntoView) {
      panel.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    }
    panel.classList.add("is-prefilled");
    window.setTimeout(function () {
      panel.classList.remove("is-prefilled");
    }, 3000);
  }

  function applyQueryPrefill() {
    var select = document.getElementById("fleet-type");
    var trucksEl = document.getElementById("truck-count");
    var gallonsEl = document.getElementById("annual-gallons");
    if (!select || !trucksEl || !gallonsEl || !window.URLSearchParams) {
      return false;
    }

    var params;
    try {
      params = new URLSearchParams(window.location.search);
    } catch (err) {
      return false;
    }

    var typeRaw = firstParam(params, ["type", "fleet", "fleet-type", "fleet_type"]);
    var trucksRaw = firstParam(params, ["trucks", "truck", "units", "count"]);
    var gallonsRaw = firstParam(params, ["gallons", "annual-gallons", "annual_gallons"]);
    if (typeRaw === null && trucksRaw === null && gallonsRaw === null) {
      return false;
    }

    var applied = false;

    var fleetKey = typeRaw !== null ? resolveFleetType(typeRaw) : null;
    if (fleetKey) {
      var hasOption = Array.prototype.some.call(select.options, function (opt) {
        return opt.value === fleetKey;
      });
      if (hasOption) {
        select.value = fleetKey;
        applied = true;
      }
    }

    var trucks = parseCount(trucksRaw);
    if (trucks !== null) {
      trucksEl.value = String(clampToInput(trucksEl, trucks));
      applied = true;
    }

    var gallons = parseCount(gallonsRaw);
    var estimatedGallons = false;
    if (gallons !== null && gallons > 0) {
      gallonsEl.value = String(clampToInput(gallonsEl, gallons));
      applied = true;
    } else if (trucks !== null && readNumber("truck-count") > 0 && readNumber("annual-gallons") <= 0) {
      var perTruck = DEFAULT_ANNUAL_GALLONS_PER_TRUCK[select.value] || DEFAULT_ANNUAL_GALLONS_PER_TRUCK.refuse;
      gallonsEl.value = String(clampToInput(gallonsEl, readNumber("truck-count") * perTruck));
      estimatedGallons = true;
    }

    if (!applied) {
      return false;
    }

    var note = document.getElementById("prefill-note");
    if (note) {
      note.hidden = !estimatedGallons;
      if (estimatedGallons) {
        gallonsEl.addEventListener("input", function () {
          note.hidden = true;
        });
      }
    }

    renderEstimate();
    highlightResult();
    return true;
  }

  function bootQueryPrefill() {
    applyQueryPrefill();
  }

  window.addEventListener("pageshow", function () {
    renderEstimate();
  });

  renderEstimate();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootQueryPrefill);
  } else {
    bootQueryPrefill();
  }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startApp);
  } else {
    startApp();
  }
})();
