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

  document.addEventListener("DOMContentLoaded", function () {
    initNavToggle();
    initReveal();
    initRoomTabs();
    initBookingModal();
    setMinDates();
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

    function openModal(trigger) {
      lastFocused = trigger || document.activeElement;
      syncFromBookBar();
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
        if (btn.dataset.room && ROOMS[btn.dataset.room]) state.room = btn.dataset.room;
        openModal(btn);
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
})();
