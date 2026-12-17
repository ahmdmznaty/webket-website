/* Webket — services.js
   Runs once for EVERY .services section on the page (the layout variants share this behavior).
   A real tablist (click, arrow keys). Tab, preview scene and details change together.

   Timing: it ALWAYS keeps running while the section is in view (motion allowed).
     - automatic change  → the gold timeline starts at once, and the next service slides in when it finishes;
     - the user picks one → it is HELD for ~4s (no timeline), then the gold timeline runs and it slides on.
   The tab row and the tag rows are one-line scrollers: they follow the active tab automatically, and can also be
   scrolled by hand (touch, mouse wheel, or dragging with the mouse). */
(function () {
  "use strict";

  var root = document.documentElement;
  var rtl = root.getAttribute("dir") === "rtl";
  var quiet = root.classList.contains("no-motion") ||
    (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var DUR = 6000, HOLD = 4000;

  function init(sec) {
    var tabsEl = sec.querySelector(".tabs");
    var tabs = Array.prototype.slice.call(sec.querySelectorAll(".tab"));
    var panels = Array.prototype.slice.call(sec.querySelectorAll(".info__p"));
    var scenes = Array.prototype.slice.call(sec.querySelectorAll(".sc"));
    var tagN = sec.querySelector("[data-stage-n]");
    var tagName = sec.querySelector("[data-stage-name]");
    var cur = 0, holdTimer = 0, timer = 0, inView = false;
    if (!tabs.length) return;

    /* ---------- timeline ---------- */
    function play() {
      void sec.offsetWidth; // restart the progress animation
      sec.style.setProperty("--dur", DUR + "ms");
      sec.classList.add("is-playing");
      timer = setTimeout(function () { select(cur + 1, false); }, DUR);
    }
    function restart(hold) {
      clearTimeout(holdTimer); clearTimeout(timer);
      sec.classList.remove("is-playing");
      if (quiet || !inView) return;
      if (hold) holdTimer = setTimeout(play, HOLD); else play();
    }

    /* ---------- selection ---------- */
    function centerTab(tab) { // scroll the TAB ROW only (never the page) so the active tab is centred
      if (!tabsEl || tabsEl.scrollWidth <= tabsEl.clientWidth + 1) return;
      var c = tabsEl.getBoundingClientRect(), t = tab.getBoundingClientRect();
      tabsEl.scrollBy({ left: (t.left + t.width / 2) - (c.left + c.width / 2), behavior: quiet ? "auto" : "smooth" });
    }
    function select(i, manual, focus) {
      cur = (i + tabs.length) % tabs.length;
      tabs.forEach(function (t, k) {
        var on = k === cur;
        t.classList.toggle("is-active", on);
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        if (on && focus) t.focus({ preventScroll: true });
      });
      panels.forEach(function (p, k) { p.classList.toggle("is-active", k === cur); });
      scenes.forEach(function (s, k) { s.classList.toggle("is-active", k === cur); });
      if (tagN) tagN.textContent = (cur + 1 < 10 ? "0" : "") + (cur + 1);
      if (tagName) tagName.textContent = tabs[cur].getAttribute("data-name");
      centerTab(tabs[cur]);
      var tags = panels[cur] && panels[cur].querySelector(".tags");
      if (tags) tags.scrollLeft = 0;
      restart(!!manual);
    }

    var moved = false; // set by drag-scrolling, so a drag never counts as a click
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { if (!moved) select(i, true); });
      t.addEventListener("keydown", function (e) {
        var k = e.key, fwd = rtl ? "ArrowLeft" : "ArrowRight", back = rtl ? "ArrowRight" : "ArrowLeft";
        if (k === fwd || k === "ArrowDown") { e.preventDefault(); select(cur + 1, true, true); }
        else if (k === back || k === "ArrowUp") { e.preventDefault(); select(cur - 1, true, true); }
        else if (k === "Home") { e.preventDefault(); select(0, true, true); }
        else if (k === "End") { e.preventDefault(); select(tabs.length - 1, true, true); }
      });
    });

    /* ---------- one-line scrollers: mouse wheel + drag (touch already works natively) ---------- */
    function scroller(el) {
      var sign = rtl ? -1 : 1;
      el.addEventListener("wheel", function (e) { // vertical wheel → sideways, only while it can still move
        if (el.scrollWidth <= el.clientWidth + 1 || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
        var max = el.scrollWidth - el.clientWidth, p = sign * el.scrollLeft;
        if ((e.deltaY > 0 && p < max - 1) || (e.deltaY < 0 && p > 1)) { e.preventDefault(); el.scrollLeft += sign * e.deltaY; }
      }, { passive: false });

      var down = false, startX = 0, startLeft = 0;
      el.addEventListener("pointerdown", function (e) {
        if (e.pointerType !== "mouse" || e.button !== 0 || el.scrollWidth <= el.clientWidth + 1) return;
        down = true; moved = false; startX = e.clientX; startLeft = el.scrollLeft;
      });
      window.addEventListener("pointermove", function (e) {
        if (!down) return;
        var dx = e.clientX - startX;
        if (Math.abs(dx) > 5) moved = true;
        if (moved) el.scrollLeft = startLeft - dx;
      });
      window.addEventListener("pointerup", function () { if (down) { down = false; setTimeout(function () { moved = false; }, 0); } });
    }
    if (tabsEl) scroller(tabsEl);
    Array.prototype.forEach.call(sec.querySelectorAll(".tags"), scroller);

    /* ---------- only run while the section is on screen ---------- */
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        var was = inView;
        inView = entries[0].isIntersecting;
        if (inView !== was) restart(false);
      }, { threshold: 0.3 }).observe(sec);
    }

    select(0, false);
  }

  Array.prototype.forEach.call(document.querySelectorAll(".services"), init);
})();
