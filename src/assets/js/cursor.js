/* Webket — cursor.js. The site-wide custom cursor (fine pointers only).
   Skipped on touch devices and on weak devices (motion off), where the native cursor stays. */
(function () {
  "use strict";

  var root = document.documentElement;
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  if (root.classList.contains("no-motion")) return;
  var instant = window.matchMedia("(prefers-reduced-motion: reduce)").matches; // no easing lag

  var el = document.createElement("div");
  el.className = "cur";
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = '<div class="cur__ring"><b></b></div><div class="cur__dot"><b></b></div>';
  var ring = el.querySelector(".cur__ring");
  var dot = el.querySelector(".cur__dot");

  // Top layer, so the cursor stays above the video popup (a modal dialog also lives in the top layer).
  var topLayer = "showPopover" in el;
  if (topLayer) el.setAttribute("popover", "manual");
  document.body.appendChild(el);
  var show = function () { if (topLayer) { try { el.hidePopover(); } catch (e) {} try { el.showPopover(); } catch (e) {} } };
  show();
  document.addEventListener("cursor:refresh", show);

  root.classList.add("has-cur");

  var tx = -100, ty = -100, rx = -100, ry = -100, running = false;
  var hero = document.querySelector(".hero");
  var rtl = root.getAttribute("dir") === "rtl";
  var LINK = "a, button, [data-scroll], [data-video-open], summary, label, input, select, textarea, [role='button']";

  function tick() {
    rx += (tx - rx) * (instant ? 1 : 0.2);
    ry += (ty - ry) * (instant ? 1 : 0.2);
    ring.style.transform = "translate3d(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px,0)";
    dot.style.transform = "translate3d(" + tx + "px," + ty + "px,0)";
    if (Math.abs(tx - rx) > 0.1 || Math.abs(ty - ry) > 0.1) requestAnimationFrame(tick); else running = false;
  }

  document.addEventListener("pointermove", function (e) {
    tx = e.clientX; ty = e.clientY;
    if (!el.classList.contains("is-on")) { rx = tx; ry = ty; el.classList.add("is-on"); }
    if (!running) { running = true; requestAnimationFrame(tick); }

    var t = e.target instanceof Element ? e.target : null;
    el.classList.toggle("is-link", !!(t && t.closest(LINK)));
    el.classList.toggle("is-light", !!(t && t.closest(".s-light, .nav.is-light")));

    // First half of the hero (the chaos half) turns the cursor into a scribble
    var chaos = false;
    if (hero && !root.classList.contains("film-open")) {
      var r = hero.getBoundingClientRect();
      if (e.clientY >= r.top && e.clientY <= r.bottom) {
        var mid = r.left + r.width / 2;
        chaos = rtl ? e.clientX > mid : e.clientX < mid;
      }
    }
    el.classList.toggle("is-chaos", chaos);
  }, { passive: true });

  document.addEventListener("pointerdown", function () { el.classList.add("is-down"); });
  document.addEventListener("pointerup", function () { el.classList.remove("is-down"); });
  document.documentElement.addEventListener("pointerleave", function () { el.classList.remove("is-on"); });
  document.documentElement.addEventListener("pointerenter", function () { el.classList.add("is-on"); });
})();
