(function () {
  "use strict";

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

  window.addEventListener("pageshow", function () {
    renderEstimate();
  });

  renderEstimate();
})();
