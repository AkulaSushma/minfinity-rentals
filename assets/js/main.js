/* ==========================================================================
   minFinity — interactions
   Vanilla JS, no dependencies.
   ========================================================================== */
(function () {
  "use strict";

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- Header state ---------- */
  var header = $("#siteHeader");
  function onScroll() {
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile navigation ---------- */
  var navToggle = $("#navToggle");
  var mobileNav = $("#mobileNav");

  function closeNav() {
    mobileNav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    mobileNav.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
  navToggle.addEventListener("click", function () {
    var open = navToggle.getAttribute("aria-expanded") === "true";
    if (open) { closeNav(); return; }
    mobileNav.classList.add("is-open");
    navToggle.setAttribute("aria-expanded", "true");
    mobileNav.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  });
  $$(".mobile-nav a").forEach(function (a) {
    a.addEventListener("click", closeNav);
  });
  window.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeNav();
      closeModal();
    }
  });

  /* ---------- Reveal on scroll ---------- */
  var revealables = $$("[data-reveal]");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Count-up stats ---------- */
  var counters = $$("[data-count]");
  if (counters.length && "IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        cio.unobserve(el);
        var target = parseInt(el.getAttribute("data-count"), 10);
        var suffix = el.getAttribute("data-suffix") || "";
        var start = null;
        var dur = 1100;
        function tick(ts) {
          if (!start) start = ts;
          var p = Math.min((ts - start) / dur, 1);
          var eased = 1 - Math.pow(1 - p, 3);
          var pad = target < 10 ? "0" : "";
          el.textContent = pad + Math.round(eased * target) + suffix;
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* ---------- Inventory accordion ---------- */
  $$(".item__head").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var item = btn.closest(".item");
      var isOpen = item.classList.contains("open");
      $$(".item.open").forEach(function (other) {
        other.classList.remove("open");
        $(".item__head", other).setAttribute("aria-expanded", "false");
      });
      if (!isOpen) {
        item.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ---------- Pro Studio Equipment Showcase (Hi-5 Setup) ---------- */
  var showcase = $("#hi5Showcase");
  if (showcase) {
    var tabs = $$(".pro-tab", showcase);
    var slides = $$(".pro-slide", showcase);
    var matrixItems = $$(".pro-matrix__item", showcase);
    var currentSlide = 0;

    function activateSlide(idx) {
      if (idx === "all") {
        showcase.classList.add("is-matrix-view");
        tabs.forEach(function (t) { t.classList.toggle("is-active", t.getAttribute("data-view") === "all"); });
        return;
      }

      showcase.classList.remove("is-matrix-view");
      var num = parseInt(idx, 10);
      currentSlide = num;

      tabs.forEach(function (t) {
        t.classList.toggle("is-active", t.getAttribute("data-view") === String(num));
      });

      slides.forEach(function (s, i) {
        s.classList.toggle("is-active", i === num);
      });

      matrixItems.forEach(function (m, i) {
        m.classList.toggle("is-selected", i === num);
      });
    }

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function (e) {
        e.stopPropagation();
        var view = tab.getAttribute("data-view");
        activateSlide(view);
      });
    });

    matrixItems.forEach(function (m) {
      m.addEventListener("click", function (e) {
        e.stopPropagation();
        var target = m.getAttribute("data-target");
        activateSlide(target);
      });
    });

    // Touch swipe support for mobile studio stage
    var stageViewport = $(".pro-stage__viewport", showcase);
    if (stageViewport) {
      var touchStartX = 0;
      var touchEndX = 0;

      stageViewport.addEventListener("touchstart", function (e) {
        touchStartX = e.changedTouches[0].screenX;
      }, { passive: true });

      stageViewport.addEventListener("touchend", function (e) {
        touchEndX = e.changedTouches[0].screenX;
        var diff = touchStartX - touchEndX;
        if (Math.abs(diff) > 45) {
          if (diff > 0) {
            // Swipe left -> Next slide
            var next = (currentSlide + 1) % slides.length;
            activateSlide(next);
          } else {
            // Swipe right -> Prev slide
            var prev = (currentSlide - 1 + slides.length) % slides.length;
            activateSlide(prev);
          }
        }
      }, { passive: true });
    }
  }

  /* ---------- Inventory filters ---------- */
  var chips = $$(".chip[data-filter]");
  var items = $$(".item");
  var emptyMsg = $("#inventoryEmpty");

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      chips.forEach(function (c) {
        c.classList.remove("is-active");
        c.setAttribute("aria-pressed", "false");
      });
      chip.classList.add("is-active");
      chip.setAttribute("aria-pressed", "true");

      var filter = chip.getAttribute("data-filter");
      var shown = 0;
      items.forEach(function (item) {
        var match = filter === "all" || item.getAttribute("data-cat") === filter;
        item.classList.toggle("is-hidden", !match);
        if (match) { shown++; item.classList.add("in"); }
      });
      emptyMsg.hidden = shown !== 0;
    });
  });

  /* ---------- Inquiry builder ---------- */
  var inquiry = [];
  var bar = $("#inquiryBar");
  var countEl = $("#inquiryCount");
  var WA_NUMBER = "919515939569";
  var EMAIL = "sampath.vision@gmail.com";

  function renderInquiry() {
    countEl.textContent = inquiry.length + (inquiry.length === 1 ? " item" : " items");
    bar.classList.toggle("is-visible", inquiry.length > 0);
  }

  $$(".add-btn").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var name = btn.getAttribute("data-item");
      var idx = inquiry.indexOf(name);
      if (idx === -1) {
        inquiry.push(name);
        btn.classList.add("is-added");
      } else {
        inquiry.splice(idx, 1);
        btn.classList.remove("is-added");
      }
      renderInquiry();
    });
  });

  /* ---------- Enquiry Modal ---------- */
  var modal = $("#enquiryModal");
  var modalEquip = $("#modalEquipment");
  var modalClose = $("#modalClose");
  var modalWA = $("#modalWhatsApp");
  var modalEmail = $("#modalEmail");

  function formatDateHuman(dStr) {
    if (!dStr) return "";
    var parts = dStr.split("-");
    if (parts.length !== 3) return dStr;
    var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    var d = parseInt(parts[2], 10);
    var m = months[parseInt(parts[1], 10) - 1] || parts[1];
    var y = parts[0];
    return d + " " + m + " " + y;
  }

  function openModal() {
    // Populate equipment tags
    modalEquip.innerHTML = "";
    inquiry.forEach(function (name) {
      var tag = document.createElement("span");
      tag.className = "modal__eq-tag";
      tag.textContent = name;
      modalEquip.appendChild(tag);
    });

    // Set today as min date
    var today = new Date().toISOString().split("T")[0];
    var startInput = $("#mStartDate");
    var endInput = $("#mEndDate");
    if (startInput) {
      startInput.min = today;
      if (!startInput.value) startInput.value = today;
    }
    if (endInput) {
      endInput.min = startInput ? startInput.value : today;
      if (!endInput.value) endInput.value = startInput ? startInput.value : today;
    }

    modal.classList.add("is-open");
    document.body.style.overflow = "hidden";
    // Focus first input
    setTimeout(function () { $("#mName").focus(); }, 100);
  }

  var startEl = $("#mStartDate");
  var endEl = $("#mEndDate");
  if (startEl && endEl) {
    startEl.addEventListener("change", function () {
      endEl.min = startEl.value;
      if (!endEl.value || endEl.value < startEl.value) {
        endEl.value = startEl.value;
      }
    });
  }

  function closeModal() {
    modal.classList.remove("is-open");
    document.body.style.overflow = "";
  }

  function getDatesFormatted() {
    var s = $("#mStartDate") ? $("#mStartDate").value : "";
    var e = $("#mEndDate") ? $("#mEndDate").value : "";
    if (!s) return "";
    var sHuman = formatDateHuman(s);
    if (!e || e === s) return sHuman + " (1 Day)";
    var eHuman = formatDateHuman(e);

    // Calculate duration in days
    var d1 = new Date(s);
    var d2 = new Date(e);
    var diffTime = Math.abs(d2 - d1);
    var diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return sHuman + " to " + eHuman + " (" + diffDays + " Days)";
  }

  function buildMessage() {
    var name = $("#mName").value.trim();
    var company = $("#mCompany").value.trim();
    var shootDates = getDatesFormatted();
    var notes = $("#mNotes").value.trim();

    var lines = [];
    lines.push("*Equipment Rental Inquiry — minFinity*");
    lines.push("");
    if (name) lines.push("Name: " + name);
    if (company) lines.push("Production: " + company);
    if (shootDates) lines.push("Shoot Dates: " + shootDates);
    lines.push("");
    if (inquiry.length > 0) {
      lines.push("Equipment Required:");
      inquiry.forEach(function (item) {
        lines.push("• " + item);
      });
      lines.push("");
    }
    if (notes) {
      lines.push("Notes: " + notes);
      lines.push("");
    }
    lines.push("Looking forward to your response.");
    return lines.join("\n");
  }

  function validateModal() {
    var name = $("#mName").value.trim();
    var startD = $("#mStartDate") ? $("#mStartDate").value : "";
    var endD = $("#mEndDate") ? $("#mEndDate").value : "";
    if (!name) { $("#mName").focus(); return false; }
    if (!startD) { if ($("#mStartDate")) $("#mStartDate").focus(); return false; }
    if (!endD) { if ($("#mEndDate")) $("#mEndDate").focus(); return false; }
    return true;
  }

  // Inquiry bar click -> open modal
  $("#inquiryBtn").addEventListener("click", function () {
    if (inquiry.length > 0) {
      openModal();
    }
  });

  modalClose.addEventListener("click", closeModal);
  modal.addEventListener("click", function (e) {
    if (e.target === modal) closeModal();
  });

  // WhatsApp send
  modalWA.addEventListener("click", function () {
    if (!validateModal()) return;
    var msg = buildMessage();
    var url = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg);
    window.open(url, "_blank");
    closeModal();
  });

  // Email send
  modalEmail.addEventListener("click", function () {
    if (!validateModal()) return;
    var name = $("#mName").value.trim();
    var company = $("#mCompany").value.trim();
    var subject = "Equipment Rental Inquiry" + (name ? " — " + name : "") + (company ? " (" + company + ")" : "");
    var body = buildMessage();
    window.location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    closeModal();
  });

})();
