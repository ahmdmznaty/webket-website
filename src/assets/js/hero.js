/* Webket — hero.js
   1. Order fan: places the six cards on two orbit rings and draws the arcs + spokes from the hub.
   2. Cursor light: lights the BACKGROUND textures only (never text or icons), per half.
   3. Video popup: animated in and out. */
(function () {
  "use strict";

  var root = document.documentElement;
  var hero = document.querySelector(".hero");
  var quiet = root.classList.contains("no-motion") ||
    (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  // 1. Order fan. Everything is measured from the hub (on the seam, at the bottom), so the same code
  //    works at every size, and in RTL (the svg is mirrored by CSS; cards use logical insets).
  if (hero) {
    var side = hero.querySelector(".scene__order");
    var svg = side && side.querySelector(".fan");
    var cards = side ? Array.prototype.slice.call(side.querySelectorAll(".card-o")) : [];
    var NS = "http://www.w3.org/2000/svg";
    var el = function (tag, attrs) {
      var n = document.createElementNS(NS, tag);
      for (var k in attrs) n.setAttribute(k, attrs[k]);
      svg.appendChild(n);
      return n;
    };
    var build = function () {
      var W = side.clientWidth, H = side.clientHeight;
      if (!W || !H) return;
      var drop = parseFloat(getComputedStyle(hero).getPropertyValue("--hub-drop")) || 44;
      var oy = H - drop; // hub centre, measured from the top of the side
      var pts = [], rings = [];
      if (W >= 300) {
        var inner = { x: 0.5 * W, y: 0.5 * oy }, outer = { x: 0.9 * W, y: 0.88 * oy };
        [[inner, 22], [inner, 52], [inner, 78], [outer, 12], [outer, 36], [outer, 60]].forEach(function (a) {
          var t = a[1] * Math.PI / 180;
          pts.push([a[0].x * Math.cos(t), oy - a[0].y * Math.sin(t)]);
        });
        rings = [inner, outer];
      } else { // narrow screens: a staggered climb up the half, still fanning out of the hub
        [[0.4, 0.1], [0.84, 0.2], [0.38, 0.36], [0.84, 0.48], [0.4, 0.62], [0.84, 0.76]].forEach(function (z) {
          pts.push([z[0] * W, oy * (1 - z[1])]);
        });
      }
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      svg.setAttribute("viewBox", "0 0 " + W + " " + H);

      pts.forEach(function (p, i) {
        el("line", { class: "spoke", x1: 0, y1: oy, x2: p[0], y2: p[1] });
        el("line", { class: "pulse", pathLength: 100, x1: 0, y1: oy, x2: p[0], y2: p[1], style: "--d:" + (-i * 0.7) + "s" });
      });
      rings.forEach(function (r, i) {
        var d = "M " + r.x + " " + H + " L " + r.x + " " + oy + " A " + r.x + " " + r.y + " 0 0 0 0 " + (oy - r.y); // starts at the section's bottom edge
        el("path", { class: "arc" + (i ? " arc--out" : ""), d: d });
        el("path", { class: "arc-run" + (i ? " arc-run--b" : ""), pathLength: 100, d: d });
        for (var a = 6; a < 90; a += 6) { // dial ticks along the ring
          var t = a * Math.PI / 180;
          el("circle", { class: "tick", r: 1.4, cx: r.x * Math.cos(t), cy: oy - r.y * Math.sin(t) });
        }
      });
      cards.forEach(function (c, i) {
        if (!pts[i]) return;
        c.style.setProperty("--x", pts[i][0] + "px");
        c.style.setProperty("--y", pts[i][1] + "px");
      });
    };
    if (side && svg && cards.length) {
      build();
      if ("ResizeObserver" in window) new ResizeObserver(build).observe(side); else window.addEventListener("resize", build);
    }
  }

  // 2. Cursor light (desktop pointers only, motion allowed). Each half gets pointer coordinates in its own
  //    space, so the light bleeds across the seam and changes character: hatching on one side, gold dots on the other.
  if (hero && !quiet && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    var halves = Array.prototype.slice.call(hero.querySelectorAll(".half"));
    var frame = 0, px = 0, py = 0;
    var paint = function () {
      frame = 0;
      halves.forEach(function (half) {
        var r = half.getBoundingClientRect();
        half.style.setProperty("--cx", (px - r.left) + "px");
        half.style.setProperty("--cy", (py - r.top) + "px");
        half.style.setProperty("--on", "1");
      });
    };
    hero.addEventListener("pointermove", function (e) {
      px = e.clientX; py = e.clientY;
      if (!frame) frame = requestAnimationFrame(paint);
    });
    hero.addEventListener("pointerleave", function () {
      halves.forEach(function (half) { half.style.setProperty("--on", "0"); });
    });
  }

  // 3. Video popup. The video is only SHOWN (paused) behind a cover with a Play button; it starts when the visitor
  //    clicks anywhere on it. The file comes from data-video-src on .film__frame (loaded only when the popup opens).
  var film = document.getElementById("video");
  if (!film || typeof film.showModal !== "function") return;
  var frameEl = film.querySelector(".film__frame");
  var cover = frameEl.querySelector(".film__cover");
  var vid = null;
  var closing = false;

  function play() { if (vid) { vid.currentTime = 0; vid.controls = true; frameEl.classList.add("is-playing"); vid.play(); } }

  function open() {
    var src = frameEl.getAttribute("data-video-src");
    frameEl.classList.remove("is-playing");
    if (src && !vid) {
      vid = document.createElement("video");
      vid.preload = "metadata"; vid.playsInline = true; vid.controls = false;
      vid.src = src + "#t=0.001"; // shows the first frame instead of black
      vid.addEventListener("ended", function () { vid.controls = false; frameEl.classList.remove("is-playing"); vid.currentTime = 0; });
      frameEl.insertBefore(vid, frameEl.firstChild);
    }
    closing = false;
    root.classList.add("film-open");
    film.showModal();
    document.dispatchEvent(new Event("cursor:refresh")); // keep the custom cursor above the modal
    requestAnimationFrame(function () { requestAnimationFrame(function () { film.classList.add("is-shown"); }); });
  }

  function close() {
    if (closing || !film.open) return;
    closing = true;
    film.classList.remove("is-shown");
    setTimeout(function () { film.close(); }, quiet ? 0 : 380); // let the exit animation play
  }

  film.addEventListener("close", function () {
    root.classList.remove("film-open");
    if (vid) { vid.pause(); vid.removeAttribute("src"); vid.load(); vid.remove(); vid = null; } // stops playback and the download
    frameEl.classList.remove("is-playing");
    closing = false;
  });
  film.addEventListener("cancel", function (e) { e.preventDefault(); close(); }); // Esc key
  film.addEventListener("click", function (e) { if (e.target === film) close(); }); // backdrop click
  film.querySelector(".film__close").addEventListener("click", close);
  cover.addEventListener("click", play);
  document.querySelectorAll("[data-video-open]").forEach(function (b) { b.addEventListener("click", open); });
})();
