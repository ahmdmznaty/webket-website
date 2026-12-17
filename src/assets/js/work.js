/* Webket — work.js
   The Portfolio: filter chips show / hide the cover cards by field. The chips are a one-line scroller
   (the mouse wheel and dragging with the mouse move it sideways; touch already works natively).
   The "Your project, next" card (data-field="*") is always visible. */
(function () {
  "use strict";

  var root = document.documentElement;
  var rtl = root.getAttribute("dir") === "rtl";
  var quiet = root.classList.contains("no-motion") ||
    (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  Array.prototype.forEach.call(document.querySelectorAll(".work"), function (sec) {
    var bar = sec.querySelector(".wfilter");
    var chips = Array.prototype.slice.call(sec.querySelectorAll(".wchip"));
    var cards = Array.prototype.slice.call(sec.querySelectorAll(".wk"));

    // the chips row: wheel + drag
    if (bar) {
      var sign = rtl ? -1 : 1, down = false, dragged = false, sx = 0, sl = 0;
      bar.addEventListener("wheel", function (e) {
        if (bar.scrollWidth <= bar.clientWidth + 1 || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
        var max = bar.scrollWidth - bar.clientWidth, p = sign * bar.scrollLeft;
        if ((e.deltaY > 0 && p < max - 1) || (e.deltaY < 0 && p > 1)) { e.preventDefault(); bar.scrollLeft += sign * e.deltaY; }
      }, { passive: false });
      bar.addEventListener("pointerdown", function (e) {
        if (e.pointerType !== "mouse" || e.button !== 0 || bar.scrollWidth <= bar.clientWidth + 1) return;
        down = true; dragged = false; sx = e.clientX; sl = bar.scrollLeft;
      });
      window.addEventListener("pointermove", function (e) {
        if (!down) return;
        var dx = e.clientX - sx;
        if (Math.abs(dx) > 6) dragged = true;
        if (dragged) bar.scrollLeft = sl - dx;
      });
      window.addEventListener("pointerup", function () { if (down) { down = false; setTimeout(function () { dragged = false; }, 0); } });
      bar.addEventListener("click", function (e) { if (dragged) { e.preventDefault(); e.stopPropagation(); } }, true); // a drag is never a click
    }

    function apply(f) {
      chips.forEach(function (c) {
        var on = c.getAttribute("data-f") === f;
        c.classList.toggle("is-active", on);
        c.setAttribute("aria-pressed", on ? "true" : "false");
      });
      cards.forEach(function (c) {
        var fld = c.getAttribute("data-field"), show = f === "all" || fld === f || fld === "*";
        if (show) {
          if (c.hidden) { c.hidden = false; c.classList.add("is-off"); void c.offsetWidth; }
          c.classList.remove("is-off");
        } else {
          c.classList.add("is-off");
          setTimeout(function () { if (c.classList.contains("is-off")) c.hidden = true; }, quiet ? 0 : 300);
        }
      });
    }
    chips.forEach(function (c) { c.addEventListener("click", function () { apply(c.getAttribute("data-f")); }); });
  });
})();
