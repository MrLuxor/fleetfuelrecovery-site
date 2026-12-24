(function () {
  "use strict";

  var MI_RATE_2026 = 0.524;
  var IRS_CLEAR_DIESEL = 0.243;
  var COMBINED_OFFROAD = 0.767;
  var LOOKBACK_FACTOR = 1.5;
  var CONTACT_EMAIL = "info@fleetfuelrecovery.com";
  var ESTIMATE_KEY = "ffr-estimate";

  var navToggle = document.getElementById("nav-toggle");
  var siteNav = document.getElementById("site-nav");

  function money(value) {
    return value.toLocaleString("en-US", {
      style: "currency",
      currency: "USD"
    });
  }

  function gallons(value) {
    return (
      value.toLocaleString("en-US", {
        maximumFractionDigits: 2
      }) + " gal"
    );
  }

  function readNumber(id) {
    var el = document.getElementById(id);
    var n = parseFloat(el && el.value);
    if (!isFinite(n) || n < 0) {
      return 0;
    }
    return n;
  }

  function selectedCategory() {
    var select = document.getElementById("pto-category");
    if (!select) {
      return { rate: 0, label: "" };
    }
    var option = select.options[select.selectedIndex];
    return {
      rate: parseFloat(select.value) || 0,
      label: option ? option.getAttribute("data-label") || option.text : ""
    };
  }

  function computeEstimate() {
    var category = selectedCategory();
    var trucks = readNumber("pto-trucks");
    var gallonsPerTruck = readNumber("pto-gallons");
    var ptoAnnualGallons = trucks * gallonsPerTruck;
    var eligibleGallons = ptoAnnualGallons * category.rate;
    var ptoAnnual = eligibleGallons * MI_RATE_2026;
    var ptoLookback = ptoAnnual * LOOKBACK_FACTOR;

    var offroadGallons = readNumber("offroad-gallons");
    var offroadMi = offroadGallons * MI_RATE_2026;
    var offroadIrs = offroadGallons * IRS_CLEAR_DIESEL;
    var offroadCombined = offroadGallons * COMBINED_OFFROAD;

    var combinedAnnual = ptoAnnual + offroadCombined;
    var combinedLookback = combinedAnnual * LOOKBACK_FACTOR;

    return {
      category: category,
      trucks: trucks,
      gallonsPerTruck: gallonsPerTruck,
      ptoAnnualGallons: ptoAnnualGallons,
      eligibleGallons: eligibleGallons,
      ptoAnnual: ptoAnnual,
      ptoLookback: ptoLookback,
      offroadGallons: offroadGallons,
      offroadMi: offroadMi,
      offroadIrs: offroadIrs,
      offroadCombined: offroadCombined,
      combinedAnnual: combinedAnnual,
      combinedLookback: combinedLookback
    };
  }

  function setText(id, value) {
    var el = document.getElementById(id);
    if (el) {
      el.textContent = value;
    }
  }

  function renderEstimate() {
    if (!document.getElementById("pto-category")) {
      return null;
    }
    var est = computeEstimate();
    setText("pto-eligible-gallons", gallons(est.eligibleGallons));
    setText("pto-annual", money(est.ptoAnnual));
    setText("pto-lookback", money(est.ptoLookback));
    setText("offroad-mi", money(est.offroadMi));
    setText("offroad-irs", money(est.offroadIrs));
    setText("offroad-combined", money(est.offroadCombined));
    setText("sum-pto-annual", money(est.ptoAnnual));
    setText("sum-offroad", money(est.offroadCombined));
    setText("sum-annual", money(est.combinedAnnual));
    setText("sum-lookback", money(est.combinedLookback));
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

  ["pto-category", "pto-trucks", "pto-gallons", "offroad-gallons"].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) {
      el.addEventListener("input", renderEstimate);
      el.addEventListener("change", renderEstimate);
    }
  });

  function fleetTypeFromCategory(label) {
    if (/refuse|garbage/i.test(label)) {
      return "Refuse & Waste Haulers";
    }
    if (/ready-mix|concrete/i.test(label)) {
      return "Ready-Mix & Concrete";
    }
    if (/wrecker|tow/i.test(label)) {
      return "Towing & Recovery";
    }
    if (/masonry|log/i.test(label)) {
      return "Masonry & Logging";
    }
    return "Other PTO / Auxiliary";
  }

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
      "Estimator prefill (illustrative, 2026 published rates):",
      "PTO category: " + est.category.label + " (" + est.category.rate * 100 + "%)",
      "PTO trucks: " + est.trucks,
      "Annual diesel gallons per truck: " + est.gallonsPerTruck,
      "PTO eligible gallons: " + est.eligibleGallons,
      "PTO annual 2026 MI refund: " + money(est.ptoAnnual),
      "PTO illustrative 18-month lookback: " + money(est.ptoLookback),
      "Off-road clear diesel gallons: " + est.offroadGallons,
      "Off-road 2026 MI refund: " + money(est.offroadMi),
      "Off-road federal IRS refund: " + money(est.offroadIrs),
      "Off-road combined: " + money(est.offroadCombined),
      "Combined annual estimate: " + money(est.combinedAnnual),
      "Combined illustrative 18-month lookback: " + money(est.combinedLookback)
    ].join("\n");
  }

  function applyEstimateToForm(est) {
    if (!est || !document.getElementById("intake-form")) {
      return;
    }

    if (est.trucks > 0) {
      document.getElementById("unit-count").value = String(est.trucks);
      setFleetType(fleetTypeFromCategory(est.category.label));
    }
    if (est.offroadGallons > 0) {
      setFleetType("Commercial Contractors / Off-road equipment");
    }

    var monthly = (est.ptoAnnualGallons + est.offroadGallons) / 12;
    if (monthly > 0) {
      document.getElementById("monthly-gallons").value = String(Math.round(monthly * 100) / 100);
    }

    var notes = document.getElementById("notes");
    if (notes && !notes.value.trim()) {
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
    prefillBtn.addEventListener("click", function () {
      var est = renderEstimate();
      if (!est) {
        return;
      }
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
      "Please contact me about a Michigan PTO / off-road fuel-tax refund review."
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

  renderEstimate();
})();
