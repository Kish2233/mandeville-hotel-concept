// The Mandeville Hotel — concept redesign. Shared behaviour for all pages.
// Booking flow is a MOCK only: no network call, no real engine.
// A production build would POST step data to the HotelREZ (h-rez.com) API here.
(function () {
  "use strict";

  var ROOMS = {
    room: { name: "Rooms", price: 199 },
    riviera: { name: "Riviera Rooms", price: 249 },
    suite: { name: "Suites", price: 349 }
  };

  var ROOM_GALLERIES = {
    room: [
      { src: "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=1400&q=80&auto=format&fit=crop", alt: "A classic Mandeville Room with warm textiles" },
      { src: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=1400&q=80&auto=format&fit=crop", alt: "Detail of a Mandeville Room nightstand" }
    ],
    riviera: [
      { src: "https://images.unsplash.com/photo-1590675560125-0d832b9d719e?w=1400&q=80&auto=format&fit=crop", alt: "A Riviera Room with warm French Riviera tones" },
      { src: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=1400&q=80&auto=format&fit=crop", alt: "A Riviera Room with city view" }
    ],
    suite: [
      { src: "https://images.unsplash.com/photo-1631049552057-403cdb8f0658?w=1400&q=80&auto=format&fit=crop", alt: "A Mandeville Suite with separate sitting area" },
      { src: "https://images.unsplash.com/photo-1629140727571-9b5c6f6267b4?w=1400&q=80&auto=format&fit=crop", alt: "A spacious, elegant Mandeville Suite" }
    ]
  };

  var MAP_PINS = {
    mandeville: {
      label: "The Mandeville",
      dist: "You are here",
      title: "The Mandeville Hotel",
      desc: "Mandeville Place, Marylebone, W1U 2BE — home base, and where Reform is waiting downstairs.",
      link: "https://www.google.com/maps/search/?api=1&query=Mandeville+Place+Marylebone+London"
    },
    scotts: {
      label: "Scott's",
      dist: "6 min walk",
      title: "Scott's",
      desc: "The seafood institution regulars have been dressing up for since 1851 — still the classic Mayfair table.",
      link: null
    },
    sabor: {
      label: "Sabor",
      dist: "10 min walk",
      title: "Sabor",
      desc: "Regional Spanish cooking with a counter worth queuing for — go for the rice, stay for the sherry list.",
      link: null
    },
    "indian-accent": {
      label: "Indian Accent",
      dist: "9 min walk",
      title: "Indian Accent",
      desc: "Modern Indian cooking that rewrites the rulebook — one of the more interesting tasting menus in the city.",
      link: null
    },
    highstreet: {
      label: "High Street",
      dist: "3 min walk",
      title: "Marylebone High Street",
      desc: "Independent boutiques, galleries and Daunt Books, all within a short, genuinely pleasant stroll.",
      link: null
    }
  };

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  document.addEventListener("DOMContentLoaded", function () {
    initNavToggle();
    initReveal();
    initRoomTabs();
    initBookingModal();
    setMinDates();
    initHeroParallax();
    initStatCounters();
    initRoomGalleries();
    initVillageMap();
    initBookEstimate();
  });

  // ---------- mobile nav ----------
  function initNavToggle() {
    var toggle = document.querySelector(".nav-toggle");
    var panel = document.querySelector(".mobile-panel");
    if (!toggle || !panel) return;
    toggle.addEventListener("click", function () {
      var open = panel.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    panel.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        panel.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // ---------- scroll reveal ----------
  function initReveal() {
    var items = document.querySelectorAll("[data-reveal]");
    if (!items.length) return;
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    items.forEach(function (el) { io.observe(el); });
  }

  // ---------- rooms page quick-nav tabs ----------
  function initRoomTabs() {
    var tabs = document.querySelectorAll(".room-tab");
    if (!tabs.length) return;
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        tabs.forEach(function (t) { t.setAttribute("aria-selected", "false"); });
        tab.setAttribute("aria-selected", "true");
        var targetId = tab.getAttribute("data-target");
        var target = targetId && document.getElementById(targetId);
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });
  }

  // ---------- default date fields to today / tomorrow ----------
  function setMinDates() {
    var today = new Date();
    var tomorrow = new Date(today.getTime() + 86400000);
    var iso = function (d) { return d.toISOString().slice(0, 10); };
    document.querySelectorAll('input[type="date"]').forEach(function (input) {
      input.min = iso(today);
      if (!input.value) {
        input.value = input.classList.contains("checkout-field") ? iso(tomorrow) : iso(today);
      }
    });
  }

  // ---------- booking modal (mock multi-step flow) ----------
  function initBookingModal() {
    var overlay = document.getElementById("booking-modal-overlay");
    if (!overlay) return;
    var modal = overlay.querySelector(".modal");
    var closeBtn = overlay.querySelector(".modal-close");
    var steps = overlay.querySelectorAll(".modal-step");
    var stepDots = overlay.querySelectorAll(".modal-steps span");
    var stepIndex = 0;
    var lastFocused = null;

    var state = { checkin: "", checkout: "", guests: "2", room: "room" };

    function openModal(trigger, forcedRoom) {
      lastFocused = trigger || document.activeElement;
      syncFromBookBar();
      if (forcedRoom && ROOMS[forcedRoom]) {
        state.room = forcedRoom;
        var forcedRadio = modal.querySelector('input[name="roomChoice"][value="' + forcedRoom + '"]');
        if (forcedRadio) forcedRadio.checked = true;
      }
      stepIndex = 0;
      renderStep();
      overlay.classList.add("is-open");
      overlay.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      var firstField = modal.querySelector("input, select, button.modal-close");
      if (firstField) firstField.focus();
    }

    function closeModal() {
      overlay.classList.remove("is-open");
      overlay.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (lastFocused && lastFocused.focus) lastFocused.focus();
      resetFlow();
    }

    function resetFlow() {
      stepIndex = 0;
      var form = document.getElementById("booking-confirm-form");
      if (form) form.reset();
      renderStep();
    }

    function syncFromBookBar() {
      var ci = document.querySelector('.book-bar input[name="checkin"]');
      var co = document.querySelector('.book-bar input[name="checkout"]');
      var g = document.querySelector('.book-bar select[name="guests"]');
      var r = document.querySelector('.book-bar select[name="room"]');
      if (ci && ci.value) state.checkin = ci.value;
      if (co && co.value) state.checkout = co.value;
      if (g && g.value) state.guests = g.value;
      if (r && r.value) state.room = r.value;
      var mci = document.getElementById("modal-checkin");
      var mco = document.getElementById("modal-checkout");
      var mg = document.getElementById("modal-guests");
      if (mci) mci.value = state.checkin || mci.value;
      if (mco) mco.value = state.checkout || mco.value;
      if (mg) mg.value = state.guests || mg.value;
      var radio = modal.querySelector('input[name="roomChoice"][value="' + state.room + '"]');
      if (radio) radio.checked = true;
    }

    function renderStep() {
      steps.forEach(function (s, i) {
        s.classList.toggle("is-active", i === stepIndex);
        s.hidden = i !== stepIndex;
      });
      stepDots.forEach(function (dot, i) {
        dot.classList.toggle("done", i <= stepIndex);
      });
      if (stepIndex === 2) {
        buildSummary();
        var confirmed = document.getElementById("booking-confirmed");
        var precheck = document.getElementById("booking-precheck");
        if (confirmed) confirmed.hidden = true;
        if (precheck) precheck.hidden = false;
      }
    }

    function nights() {
      if (!state.checkin || !state.checkout) return 1;
      var a = new Date(state.checkin), b = new Date(state.checkout);
      var diff = Math.round((b - a) / 86400000);
      return diff > 0 ? diff : 1;
    }

    function buildSummary() {
      var room = ROOMS[state.room] || ROOMS.room;
      var n = nights();
      var total = room.price * n;
      var fmt = function (d) {
        if (!d) return "—";
        var dt = new Date(d + "T00:00:00");
        return dt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
      };
      document.getElementById("summary-dates").textContent = fmt(state.checkin) + " → " + fmt(state.checkout) + " (" + n + " night" + (n > 1 ? "s" : "") + ")";
      document.getElementById("summary-guests").textContent = state.guests + (state.guests === "1" ? " guest" : " guests");
      document.getElementById("summary-room").textContent = room.name;
      document.getElementById("summary-total").textContent = "£" + total.toLocaleString("en-GB");
      var ref = "MH-" + new Date().getFullYear() + "-" + Math.random().toString(36).slice(2, 7).toUpperCase();
      document.getElementById("summary-ref").textContent = ref;
    }

    overlay.querySelectorAll("[data-open-booking]").forEach(function () {});
    document.querySelectorAll("[data-open-booking]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        openModal(btn, btn.dataset.room);
      });
    });

    closeBtn.addEventListener("click", closeModal);
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) closeModal();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && overlay.classList.contains("is-open")) closeModal();
    });

    overlay.querySelectorAll("[data-step-next]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var currentStep = steps[stepIndex];
        var invalidField = currentStep.querySelector("input:invalid, select:invalid");
        if (invalidField) {
          invalidField.reportValidity();
          return;
        }
        if (stepIndex === 0) {
          state.checkin = document.getElementById("modal-checkin").value;
          state.checkout = document.getElementById("modal-checkout").value;
          state.guests = document.getElementById("modal-guests").value;
        }
        if (stepIndex === 1) {
          var checked = modal.querySelector('input[name="roomChoice"]:checked');
          if (checked) state.room = checked.value;
        }
        stepIndex = Math.min(stepIndex + 1, steps.length - 1);
        renderStep();
        var heading = steps[stepIndex].querySelector("h3, h4");
        if (heading) heading.setAttribute("tabindex", "-1"), heading.focus();
      });
    });

    overlay.querySelectorAll("[data-step-back]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        stepIndex = Math.max(stepIndex - 1, 0);
        renderStep();
      });
    });

    var confirmForm = document.getElementById("booking-confirm-form");
    if (confirmForm) {
      confirmForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var precheck = document.getElementById("booking-precheck");
        var confirmed = document.getElementById("booking-confirmed");
        if (precheck) precheck.hidden = true;
        if (confirmed) confirmed.hidden = false;
        var heading = confirmed && confirmed.querySelector("h3, h4");
        if (heading) { heading.setAttribute("tabindex", "-1"); heading.focus(); }
      });
    }

    var doneBtn = document.getElementById("booking-done");
    if (doneBtn) doneBtn.addEventListener("click", closeModal);
  }

  // ---------- hero parallax (text layer only; background Ken Burns is pure CSS) ----------
  function initHeroParallax() {
    var inner = document.querySelector(".hero-inner");
    if (!inner || prefersReducedMotion()) return;
    var ticking = false;
    function update() {
      var y = Math.min(window.scrollY, 700) * 0.12;
      inner.style.setProperty("--parallax", y.toFixed(1) + "px");
      ticking = false;
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
  }

  // ---------- animated stat counters ----------
  function initStatCounters() {
    var nums = document.querySelectorAll(".stat-num[data-count-to]");
    if (!nums.length) return;
    function animate(el) {
      var target = parseInt(el.getAttribute("data-count-to"), 10) || 0;
      var prefix = el.getAttribute("data-prefix") || "";
      var suffix = el.getAttribute("data-suffix") || "";
      if (prefersReducedMotion()) { el.textContent = prefix + target + suffix; return; }
      var start = null;
      var duration = 1200;
      function step(ts) {
        if (!start) start = ts;
        var progress = Math.min((ts - start) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = prefix + Math.round(eased * target) + suffix;
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    if (!("IntersectionObserver" in window)) {
      nums.forEach(animate);
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { animate(entry.target); io.unobserve(entry.target); }
      });
    }, { threshold: 0.6 });
    nums.forEach(function (el) { io.observe(el); });
  }

  // ---------- room gallery lightbox ----------
  function initRoomGalleries() {
    var overlay = document.getElementById("gallery-lightbox-overlay");
    if (!overlay) return;
    var imgEl = overlay.querySelector(".lightbox-img");
    var captionEl = overlay.querySelector(".lightbox-caption");
    var closeBtn = overlay.querySelector(".lightbox-close");
    var prevBtn = overlay.querySelector(".lightbox-prev");
    var nextBtn = overlay.querySelector(".lightbox-next");
    var state = { images: [], index: 0, trigger: null };

    function render() {
      var item = state.images[state.index];
      imgEl.src = item.src;
      imgEl.alt = item.alt;
      captionEl.textContent = (state.index + 1) + " / " + state.images.length + " — " + item.alt;
    }
    function open(images, trigger) {
      state = { images: images, index: 0, trigger: trigger };
      render();
      overlay.classList.add("is-open");
      overlay.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      closeBtn.focus();
    }
    function close() {
      overlay.classList.remove("is-open");
      overlay.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (state.trigger) state.trigger.focus();
    }
    function next() { state.index = (state.index + 1) % state.images.length; render(); }
    function prev() { state.index = (state.index - 1 + state.images.length) % state.images.length; render(); }

    document.querySelectorAll("[data-open-gallery]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        var images = ROOM_GALLERIES[btn.dataset.room];
        if (images) open(images, btn);
      });
    });
    closeBtn.addEventListener("click", close);
    nextBtn.addEventListener("click", next);
    prevBtn.addEventListener("click", prev);
    overlay.addEventListener("click", function (e) { if (e.target === overlay) close(); });
    document.addEventListener("keydown", function (e) {
      if (!overlay.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    });
  }

  // ---------- interactive village map ----------
  function initVillageMap() {
    var pins = document.querySelectorAll(".map-pin");
    var detail = document.getElementById("map-detail");
    if (!pins.length || !detail) return;

    function renderPin(key) {
      var data = MAP_PINS[key];
      if (!data) return;
      var linkHtml = data.link
        ? '<a class="btn btn-ghost" href="' + data.link + '" target="_blank" rel="noopener">Get directions</a>'
        : "";
      detail.innerHTML =
        '<span class="guide-dist">' + data.dist + '</span>' +
        "<h3>" + data.title + "</h3>" +
        "<p>" + data.desc + "</p>" +
        linkHtml;
    }
    pins.forEach(function (pin) {
      pin.addEventListener("click", function () {
        pins.forEach(function (p) { p.setAttribute("aria-pressed", "false"); });
        pin.setAttribute("aria-pressed", "true");
        renderPin(pin.dataset.pin);
      });
    });
  }

  // ---------- livelier sticky booking bar: live price estimate ----------
  function initBookEstimate() {
    var bar = document.querySelector(".book-bar");
    var estimateEl = document.getElementById("book-estimate");
    if (!bar || !estimateEl) return;
    var ci = bar.querySelector('input[name="checkin"]');
    var co = bar.querySelector('input[name="checkout"]');
    var roomSel = bar.querySelector('select[name="room"]');

    function update() {
      var room = ROOMS[roomSel.value] || ROOMS.room;
      var n = 1;
      if (ci.value && co.value) {
        var diff = Math.round((new Date(co.value) - new Date(ci.value)) / 86400000);
        n = diff > 0 ? diff : 1;
      }
      var total = room.price * n;
      estimateEl.innerHTML = "<strong>£" + total.toLocaleString("en-GB") + "</strong>" + " est. total";
    }
    [ci, co, roomSel].forEach(function (el) { if (el) el.addEventListener("change", update); });
    update();
  }
})();
