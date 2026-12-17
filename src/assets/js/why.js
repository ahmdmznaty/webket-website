/* Webket — why.js
   Plays the numbers (odometers, ring, dots, segments, shield) EVERY time the section comes into view:
   when you leave it everything resets to its start state, so the next visit plays it again.
   Without JS, or with motion off, the final numbers simply stay as written in the HTML. */
(function () {
  "use strict";

  var root = document.documentElement;
  var quiet = root.classList.contains("no-motion") ||
    (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  if (quiet || !("IntersectionObserver" in window)) return;

  function init(sec) {
    var nums = Array.prototype.slice.call(sec.querySelectorAll("[data-count]")); // optional plain-text counters
    var render = function (el, v) { el.textContent = Math.round(v) + (el.getAttribute("data-suffix") || ""); };
    var token = 0, playing = false;

    function reset() { // out of view: back to the start state (instantly, nobody sees it)
      token++; playing = false;
      sec.classList.remove("is-counting");
      sec.classList.add("will-count");
      nums.forEach(function (el) { render(el, 0); });
    }

    function run() {
      if (playing) return;
      playing = true;
      var mine = ++token;
      sec.classList.remove("will-count");
      sec.classList.add("is-counting");
      nums.forEach(function (el, i) {
        var to = parseFloat(el.getAttribute("data-count")), start = performance.now() + 150 + i * 130, dur = 1600;
        (function frame(now) {
          if (mine !== token) return; // we left and came back: this loop is stale
          var t = Math.min(1, Math.max(0, (now - start) / dur));
          render(el, to * (1 - Math.pow(1 - t, 3))); // ease-out
          if (t < 1) requestAnimationFrame(frame);
        })(performance.now());
      });
    }

    reset();
    new IntersectionObserver(function (entries) {
      var e = entries[0];
      if (e.isIntersecting && e.intersectionRatio >= 0.35) run();
      else if (!e.isIntersecting) reset();
    }, { threshold: [0, 0.35] }).observe(sec);
  }

  Array.prototype.forEach.call(document.querySelectorAll(".why"), init);
})();
