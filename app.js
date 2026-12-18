(function () {
  "use strict";

  /* ---------- Header, nav, reveal ---------- */

  var header = document.querySelector(".site-head");
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  var links = nav ? Array.prototype.slice.call(nav.querySelectorAll("a")) : [];

  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-solid", window.scrollY > 40);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    links.forEach(function (a) {
      a.addEventListener("click", function () {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  var reveal = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveal.forEach(function (el) { io.observe(el); });
  } else {
    reveal.forEach(function (el) { el.classList.add("in"); });
  }

  var sections = links
    .map(function (a) { return document.querySelector(a.getAttribute("href")); })
    .filter(Boolean);

  function setActive(id) {
    links.forEach(function (a) {
      a.classList.toggle("is-active", a.getAttribute("href") === "#" + id);
    });
  }

  if ("IntersectionObserver" in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, { rootMargin: "-35% 0px -55% 0px" });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Photo galleries ---------- */

  var gals = Array.prototype.slice.call(document.querySelectorAll("[data-gal]"));
  gals.forEach(function (gal) {
    var main = gal.querySelector(".gal__main");
    var cap = gal.querySelector(".gal__cap");
    var count = gal.querySelector(".gal__count");
    var thumbs = Array.prototype.slice.call(gal.querySelectorAll(".gal__thumb"));
    var prev = gal.querySelector(".gal__nav--prev");
    var next = gal.querySelector(".gal__nav--next");
    var name = gal.getAttribute("data-name") || "";
    var index = 0;
    if (!main || !thumbs.length) return;

    function show(i) {
      if (i < 0) i = thumbs.length - 1;
      if (i >= thumbs.length) i = 0;
      var t = thumbs[i];
      index = i;
      main.src = t.getAttribute("data-src");
      main.alt = t.getAttribute("data-alt") || "";
      if (cap) cap.textContent = (name ? name + " / " : "") + (t.getAttribute("data-cap") || "");
      if (count) count.textContent = (i + 1) + " / " + thumbs.length;
      thumbs.forEach(function (b, j) {
        b.classList.toggle("is-active", j === i);
        b.setAttribute("aria-pressed", j === i ? "true" : "false");
      });
    }

    thumbs.forEach(function (t, i) {
      t.addEventListener("click", function () { show(i); });
    });
    if (prev) prev.addEventListener("click", function () { show(index - 1); });
    if (next) next.addEventListener("click", function () { show(index + 1); });
    gal.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") show(index - 1);
      if (e.key === "ArrowRight") show(index + 1);
    });
    show(0);
  });

  /* ---------- Configurator ---------- */

  var cfg = document.getElementById("configure");
  if (!cfg) return;

  var HOMES = {
    ridge: {
      name: "Ridge 1850", env: "Mountain baseline", sqft: 1850, beds: 3, baths: 2.5,
      price: 391000, rate: 165, days: 6, weeks: 9, power: "12 kW solar / 30 kWh"
    },
    river: {
      name: "River 1500", env: "Lake and river baseline", sqft: 1500, beds: 2, baths: 2,
      price: 322000, rate: 170, days: 5, weeks: 7, power: "9 kW solar / 20 kWh"
    },
    tide: {
      name: "Tide 1350", env: "Ocean baseline", sqft: 1350, beds: 2, baths: 2,
      price: 305000, rate: 180, days: 4, weeks: 6, power: "10 kW solar / 25 kWh"
    },
    usonian: {
      name: "Usonian 5000", env: "Courtyard baseline, town edge", sqft: 5000, beds: 4, baths: 3.5,
      price: 795000, rate: 150, days: 8, weeks: 16, power: "24 kW solar / 60 kWh"
    },
    mesa: {
      name: "Mesa 1650", env: "High desert baseline", sqft: 1650, beds: 3, baths: 2,
      price: 330000, rate: 175, days: 5, weeks: 8, power: "14 kW solar / 40 kWh"
    },
    grove: {
      name: "Grove 1400", env: "Woodland baseline", sqft: 1400, beds: 2, baths: 2,
      price: 295000, rate: 170, days: 4, weeks: 6, power: "8 kW solar / 30 kWh"
    },
    orchard: {
      name: "Orchard 2200", env: "Working land baseline", sqft: 2200, beds: 3, baths: 2.5,
      price: 420000, rate: 165, days: 6, weeks: 10, power: "16 kW solar / 40 kWh"
    },
    loft: {
      name: "Loft 1900", env: "City lot baseline", sqft: 1900, beds: 3, baths: 2.5,
      price: 365000, rate: 170, days: 5, weeks: 9, power: "12 kW solar / 30 kWh"
    }
  };

  // Functions and rooms. Price follows the design rate ($ per sq ft), unless fixed.
  var FUNCTIONS = [
    { id: "office", name: "Home office", sqft: 160, beds: 0, baths: 0, desc: "A quiet room, wired for two desks." },
    { id: "guest", name: "Guest suite", sqft: 280, beds: 1, baths: 1, desc: "Bedroom, closet, and its own bath." },
    { id: "primary2", name: "Second primary suite", sqft: 320, beds: 1, baths: 1, desc: "A larger suite with a walk-in closet and full bath." },
    { id: "bunk", name: "Bunk room", sqft: 220, beds: 1, baths: 0, desc: "A big shared bedroom for family and guests." },
    { id: "bedroom", name: "Extra bedroom", sqft: 180, beds: 1, baths: 0, desc: "A quiet bedroom with a closet and a full-height window." },
    { id: "dining", name: "Dining room", sqft: 200, beds: 0, baths: 0, desc: "A separate room for a long table, open to the kitchen." },
    { id: "gym", name: "Gym and sauna", sqft: 220, beds: 0, baths: 0, desc: "A training room with a built-in sauna." },
    { id: "studio", name: "Studio or workshop", sqft: 320, beds: 0, baths: 0, desc: "A large flexible room with a separate outside door." },
    { id: "library", name: "Library or reading room", sqft: 160, beds: 0, baths: 0, desc: "Built-in shelves and a quiet seat by the glass." },
    { id: "elevator", name: "Elevator", sqft: 0, beds: 0, baths: 0, price: 68000, desc: "Two stops. A small lift shaft tucked in beside the hall." },
    { id: "saferoom", name: "Safe room", sqft: 0, beds: 0, baths: 0, price: 26000, desc: "Hardened room with its own air supply and link." },
    { id: "wine", name: "Wine room", sqft: 0, beds: 0, baths: 0, price: 21000, desc: "Cooled, glass-front room beside the dining area." }
  ];

  // Add-ons. Items with sqft grow the conditioned area.
  var ADDONS = [
    { id: "furniture", name: "Maker furniture set", price: 12000, desc: "Tables, chairs, shelves, and a bench cut and finished by our robots." },
    { id: "powerpod", name: "Power Pod", price: 22000, desc: "Lifts the battery to 60 kWh with a larger inverter. Days of backup." },
    { id: "compute", name: "Compute Pod", price: 48000, desc: "Liquid-cooled compute rack with heat recovery into the slab and hot water." },
    { id: "casita", name: "Casita 700", price: 168000, sqft: 700, beds: 1, baths: 1, desc: "A 700 sq ft guest house with its own kitchenette and bath." },
    { id: "geothermal", name: "Geothermal loop", price: 34000, desc: "Ground loop for lower heating and cooling bills." },
    { id: "garage", name: "2-car garage", price: 46000, desc: "Matched to the house cladding, with room for two cars and gear." },
    { id: "generator", name: "Whole-home backup generator", price: 19000, desc: "A second backup source beside the battery." },
    { id: "outdoor", name: "Outdoor kitchen and fire terrace", price: 24000, desc: "Cook, dine, and sit outside on a hard terrace." },
    { id: "porch", name: "Screened porch", price: 19000, desc: "A roofed porch with fine mesh screens and a wide door to the house." },
    { id: "roofdeck", name: "Roof deck", price: 32000, desc: "A flat deck on the roof with a stair, a rail, and a shade sail." },
    { id: "glass", name: "Electrochromic glass", price: 16000, desc: "Glass that tints on demand to cut glare and heat." },
    { id: "security", name: "Security and camera package", price: 9500, desc: "Cameras, door sensors, and a local recorder." },
    { id: "ev", name: "EV charger and prewire", price: 4500, desc: "A 48 amp charger in the garage or carport." }
  ];

  var BAY_SQFT = 400;

  var FINISHES = [
    { id: "signature", name: "Signature" },
    { id: "oak", name: "Warm oak" },
    { id: "timber", name: "Dark timber" }
  ];

  var state = { design: "ridge", picked: {}, bay: 0, second: false, land: false, finish: "signature" };

  function round500(n) { return Math.round(n / 500) * 500; }
  function money(n) { return "$" + Math.round(n).toLocaleString("en-US"); }
  function signed(n) { return "+" + money(n); }

  function itemPrice(home, item) {
    if (typeof item.price === "number") return item.price;
    return round500(home.rate * item.sqft);
  }

  function findItem(id) {
    for (var i = 0; i < FUNCTIONS.length; i++) if (FUNCTIONS[i].id === id) return FUNCTIONS[i];
    for (var j = 0; j < ADDONS.length; j++) if (ADDONS[j].id === id) return ADDONS[j];
    return null;
  }

  function findFinish(id) {
    for (var i = 0; i < FINISHES.length; i++) if (FINISHES[i].id === id) return FINISHES[i];
    return FINISHES[0];
  }

  /* ---------- Plan memory: URL query and local storage ---------- */

  var STORE_KEY = "gridworks-plan-v1";
  var query = window.location.search || "";

  function applyPicked(ids) {
    state.picked = {};
    (ids || []).forEach(function (id) { if (findItem(id)) state.picked[id] = true; });
  }

  function clampBay(n) {
    n = parseInt(n, 10);
    if (isNaN(n)) return 0;
    return Math.max(0, Math.min(6, n));
  }

  function loadState() {
    if (query.length > 1) {
      var p = new URLSearchParams(query);
      if (HOMES[p.get("d")]) state.design = p.get("d");
      state.finish = findFinish(p.get("finish")).id;
      applyPicked((p.get("p") || "").split(","));
      state.bay = clampBay(p.get("bay"));
      state.second = p.get("second") === "1";
      state.land = p.get("land") === "1";
      storeState();
      return;
    }
    var raw = null;
    try { raw = JSON.parse(window.localStorage.getItem(STORE_KEY) || "null"); } catch (err) { raw = null; }
    if (!raw || typeof raw !== "object") return;
    if (HOMES[raw.design]) state.design = raw.design;
    state.finish = findFinish(raw.finish).id;
    var rawPicked = raw.picked;
    if (!Array.isArray(rawPicked)) {
      rawPicked = rawPicked && typeof rawPicked === "object"
        ? Object.keys(rawPicked).filter(function (id) { return rawPicked[id]; })
        : [];
    }
    applyPicked(rawPicked);
    state.bay = clampBay(raw.bay);
    state.second = !!raw.second;
    state.land = !!raw.land;
  }

  function planQuery() {
    var parts = ["d=" + state.design];
    var picked = Object.keys(state.picked).filter(function (id) { return state.picked[id]; });
    if (picked.length) parts.push("p=" + picked.join(","));
    if (state.bay) parts.push("bay=" + state.bay);
    if (state.second) parts.push("second=1");
    if (state.land) parts.push("land=1");
    if (state.finish && state.finish !== "signature") parts.push("finish=" + state.finish);
    return parts.join("&");
  }

  function baseUrl() {
    return window.location.href.split("?")[0].split("#")[0];
  }

  function storeState() {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify({
        design: state.design, picked: state.picked, bay: state.bay,
        second: state.second, land: state.land, finish: state.finish
      }));
    } catch (err) {}
  }

  function save() {
    storeState();
    try {
      window.history.replaceState(null, "", baseUrl() + "?" + planQuery() + window.location.hash);
    } catch (err) {}
  }

  function metaText(home, item) {
    var parts = [];
    if (item.sqft) parts.push("+" + item.sqft.toLocaleString("en-US") + " sq ft");
    if (item.beds) parts.push("+" + item.beds + " bed");
    if (item.baths) parts.push("+" + item.baths + " bath");
    if (!parts.length) parts.push("Fixed price");
    return parts.join(" / ");
  }

  function optionMarkup(home, item, kind) {
    var price = itemPrice(home, item);
    return (
      '<label class="opt">' +
        '<input type="checkbox" data-kind="' + kind + '" data-id="' + item.id + '"' +
          (state.picked[item.id] ? " checked" : "") + " />" +
        '<span class="opt__body">' +
          '<span class="opt__title"><span>' + item.name + "</span>" +
          '<span class="opt__price">' + signed(price) + "</span></span>" +
          '<span class="opt__meta">' + metaText(home, item) + "</span>" +
          '<span class="opt__meta">' + item.desc + "</span>" +
        "</span>" +
      "</label>"
    );
  }

  function renderOptions() {
    var h = HOMES[state.design];
    document.getElementById("fn-list").innerHTML = FUNCTIONS.map(function (item) {
      return optionMarkup(h, item, "fn");
    }).join("");
    document.getElementById("addon-list").innerHTML = ADDONS.map(function (item) {
      return optionMarkup(h, item, "addon");
    }).join("");
    renderScale();
  }

  function renderScale() {
    var h = HOMES[state.design];
    var bayPrice = round500(h.rate * BAY_SQFT);
    var secondPrice = round500(h.price * 0.88);
    document.getElementById("project-list").innerHTML =
      '<div class="scale">' +
        '<div class="scale__t"><b>Extra 400 sq ft module</b>' +
          "<span>One more 400 sq ft section of house. Leave it open, or pair it with a room above. Up to 6.</span></div>" +
        '<div class="stepper">' +
          '<button type="button" data-step="-1" aria-label="Remove one module">&minus;</button>' +
          '<output id="bay-out" aria-live="polite">' + state.bay + "</output>" +
          '<button type="button" data-step="1" aria-label="Add one module">+</button>' +
        "</div>" +
        '<div class="scale__price" id="bay-price">' + signed(state.bay * bayPrice) + "</div>" +
      "</div>" +
      '<div class="scale">' +
        '<div class="scale__t"><b>Second home on the lot</b>' +
          "<span>A second " + h.name + " that shares the site scan and site work. Save 12%. Good for family or rental.</span></div>" +
        '<label class="switch"><input type="checkbox" id="second-home"' + (state.second ? " checked" : "") +
          " /><span>Add</span></label>" +
        '<div class="scale__price" id="second-price">' + signed(state.second ? secondPrice : 0) + "</div>" +
      "</div>";
  }

  function calc() {
    var h = HOMES[state.design];
    var total = h.price;
    var sqft = h.sqft;
    var beds = h.beds;
    var baths = h.baths;
    var lines = [{ name: h.name + " base house", price: h.price }];
    lines.push({ name: "Finish package: " + findFinish(state.finish).name, price: null });

    Object.keys(state.picked).forEach(function (id) {
      if (!state.picked[id]) return;
      var item = findItem(id);
      if (!item) return;
      var p = itemPrice(h, item);
      total += p;
      sqft += item.sqft || 0;
      beds += item.beds || 0;
      baths += item.baths || 0;
      lines.push({ name: item.name, price: p });
    });

    if (state.bay > 0) {
      var bayPrice = round500(h.rate * BAY_SQFT) * state.bay;
      total += bayPrice;
      sqft += BAY_SQFT * state.bay;
      lines.push({ name: "Extra module x" + state.bay, price: bayPrice });
    }

    if (state.second) {
      var secondPrice = round500(h.price * 0.88);
      total += secondPrice;
      sqft += h.sqft;
      beds += h.beds;
      baths += h.baths;
      lines.push({ name: "Second home on the lot", price: secondPrice });
    }

    if (state.land) {
      lines.push({ name: "Land match through our land partner, included in the site scan", price: null });
    }

    var added = sqft - h.sqft;
    var days = h.days + Math.ceil(added / 900) + (state.second ? 3 : 0);
    var weeks = h.weeks + Math.ceil(added / 1200) + (state.second ? 2 : 0);

    return {
      home: h, total: total, sqft: sqft, beds: beds, baths: baths,
      rate: total / sqft, days: days, weeks: weeks, lines: lines
    };
  }

  function update() {
    var r = calc();
    var c = cfg;

    document.getElementById("sum-name").textContent = r.home.name;
    document.getElementById("sum-env").textContent = r.home.env;
    document.getElementById("sum-price").textContent = money(r.total);
    document.getElementById("sum-rate").textContent = money(r.rate) + " per sq ft, all-in target";
    document.getElementById("sum-sqft").textContent = r.sqft.toLocaleString("en-US") + " sq ft";
    document.getElementById("sum-beds").textContent = String(r.beds);
    document.getElementById("sum-baths").textContent = String(r.baths);
    document.getElementById("sum-days").textContent = String(r.days) + " days";
    document.getElementById("sum-weeks").textContent = String(r.weeks) + " weeks";
    document.getElementById("sum-power").textContent = r.home.power;

    var list = document.getElementById("sum-list");
    list.innerHTML = r.lines.map(function (l) {
      var right = l.price === null ? "Included" : money(l.price);
      return "<li><span>" + l.name + "</span><span>" + right + "</span></li>";
    }).join("");

    var bayOut = document.getElementById("bay-out");
    var bayPrice = document.getElementById("bay-price");
    var secondPrice = document.getElementById("second-price");
    if (bayOut) bayOut.textContent = String(state.bay);
    if (bayPrice) bayPrice.textContent = signed(state.bay * round500(r.home.rate * BAY_SQFT));
    if (secondPrice) secondPrice.textContent = signed(state.second ? round500(r.home.price * 0.88) : 0);

    // Keep the design and finish radios in sync
    Array.prototype.forEach.call(document.querySelectorAll('input[name="design"]'), function (radio) {
      radio.checked = radio.value === state.design;
    });
    Array.prototype.forEach.call(document.querySelectorAll('input[name="finish"]'), function (radio) {
      radio.checked = radio.value === state.finish;
    });
    var landBox = document.getElementById("land-match");
    if (landBox) landBox.checked = state.land;
  }

  cfg.addEventListener("change", function (e) {
    var t = e.target;
    if (t.name === "design") {
      state.design = t.value;
      renderOptions();
      update();
      save();
      return;
    }
    if (t.name === "finish") {
      state.finish = findFinish(t.value).id;
      update();
      save();
      return;
    }
    if (t.id === "second-home") {
      state.second = t.checked;
      update();
      save();
      return;
    }
    if (t.id === "land-match") {
      state.land = t.checked;
      update();
      save();
      return;
    }
    if (t.getAttribute("data-kind")) {
      state.picked[t.getAttribute("data-id")] = t.checked;
      update();
      save();
    }
  });

  cfg.addEventListener("click", function (e) {
    var btn = e.target.closest ? e.target.closest("[data-step]") : null;
    if (!btn) return;
    var step = parseInt(btn.getAttribute("data-step"), 10);
    state.bay = clampBay(state.bay + step);
    renderScale();
    update();
    save();
  });

  var shareNote = document.getElementById("share-note");
  var shareTimer = null;

  function showShareNote(msg) {
    if (!shareNote) return;
    shareNote.textContent = msg;
    if (shareTimer) clearTimeout(shareTimer);
    shareTimer = setTimeout(function () { shareNote.textContent = ""; }, 6000);
  }

  function copyPlanLink() {
    var link = baseUrl() + "?" + planQuery() + "#configure";

    function done(ok) {
      showShareNote(ok ? "Link copied. Open it to see this plan." : "Could not copy the link. Copy it from the address bar.");
    }

    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = link;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
      document.body.removeChild(ta);
      done(ok);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(link).then(function () { done(true); }, fallback);
    } else {
      fallback();
    }
  }

  var shareBtn = document.getElementById("share-plan");
  if (shareBtn) shareBtn.addEventListener("click", copyPlanLink);

  Array.prototype.forEach.call(document.querySelectorAll("[data-build]"), function (btn) {
    btn.addEventListener("click", function () {
      var id = btn.getAttribute("data-build");
      if (!HOMES[id]) return;
      state.design = id;
      renderOptions();
      update();
      save();
      cfg.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  document.getElementById("reset-plan").addEventListener("click", function () {
    state.design = "ridge";
    state.picked = {};
    state.bay = 0;
    state.second = false;
    state.land = false;
    state.finish = "signature";
    var landBox = document.getElementById("land-match");
    if (landBox) landBox.checked = false;
    renderOptions();
    update();
    if (shareNote) shareNote.textContent = "";
    try { window.localStorage.removeItem(STORE_KEY); } catch (err) {}
    try { window.history.replaceState(null, "", baseUrl()); } catch (err) {}
  });

  function printPlan() {
    var r = calc();
    var rows = r.lines.map(function (l) {
      var right = l.price === null ? "Included" : money(l.price);
      return "<tr><td>" + l.name + "</td><td style='text-align:right'>" + right + "</td></tr>";
    }).join("");
    var html =
      "<!doctype html><html><head><meta charset='utf-8'><title>GRIDWORKS plan: " + r.home.name + "</title>" +
      "<style>body{font-family:Georgia,serif;color:#171614;max-width:720px;margin:40px auto;padding:0 24px;line-height:1.5}" +
      "h1{font-size:44px;font-weight:500;margin:0 0 4px}h2{font-family:system-ui,sans-serif;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#a4612b;margin:28px 0 8px}" +
      "table{width:100%;border-collapse:collapse;font-family:system-ui,sans-serif;font-size:14px}td,th{padding:8px 0;border-bottom:1px solid #d6cfc1;text-align:left}" +
      ".total td{font-weight:600;font-size:18px;border-bottom:0}.meta{font-family:system-ui,sans-serif;font-size:13px;color:#6b665d}" +
      ".fine{font-family:system-ui,sans-serif;font-size:11px;color:#6b665d;margin-top:28px;line-height:1.5}</style></head><body>" +
      "<h1>GRIDWORKS</h1><p class='meta'>Your house plan / concept plan / " + new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) + "</p>" +
      "<h2>Design</h2><p><strong>" + r.home.name + "</strong>, " + r.home.env + "<br />" +
      r.sqft.toLocaleString("en-US") + " sq ft / " + r.beds + " beds / " + r.baths + " baths<br />" +
      "Target schedule: " + r.days + " site days, " + r.weeks + " weeks from permit to keys<br />" +
      "Power: " + r.home.power + ", home manager included</p>" +
      "<h2>Your choices</h2><table>" + rows +
      "<tr class='total'><td>All-in target, land not included</td><td style='text-align:right'>" + money(r.total) + "</td></tr></table>" +
      "<p class='meta'>" + money(r.rate) + " per sq ft, all-in target.</p>" +
      "<p class='fine'>All prices and schedules are planning targets at 50 or more houses a year. A pilot unit costs more. This is not a quote or a contract. Final pricing follows a free site scan and a written scope. Images are concept renders.</p>" +
      "</body></html>";
    var w = window.open("", "_blank");
    if (!w) { window.print(); return; }
    w.document.open();
    w.document.write(html);
    w.document.close();
    w.focus();
    setTimeout(function () { w.print(); }, 300);
  }

  document.getElementById("print-plan").addEventListener("click", printPlan);

  loadState();
  renderOptions();
  update();
})();
