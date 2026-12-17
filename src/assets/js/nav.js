/* Webket — nav.js. Scrolled state, light/dark flip, brand scrolls to top on the home page. */
(function () {
  "use strict";

  var nav = document.querySelector("[data-nav]");
  if (!nav) return;
  var pill = nav.querySelector(".nav__pill");
  var lights = [];

  // The bar flips by what is behind its middle, not by how far the page has scrolled.
  function read() {
    nav.classList.toggle("is-scrolled", window.scrollY > 8);
    var box = pill.getBoundingClientRect();
    var probe = box.top + box.height / 2;
    nav.classList.toggle("is-light", lights.some(function (s) {
      var r = s.getBoundingClientRect();
      return r.top <= probe && r.bottom >= probe;
    }));
  }

  function collect() {
    lights = Array.prototype.slice.call(document.querySelectorAll("[data-light-nav]"));
    read();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", collect);
  else collect();
  window.addEventListener("scroll", read, { passive: true });
  window.addEventListener("resize", read);

  // On the home page the brand walks back to the top; elsewhere it stays a normal link.
  var brand = nav.querySelector("[data-home]");
  if (brand) {
    brand.addEventListener("click", function (e) {
      var strip = function (p) { return p.replace(/\/$/, ""); };
      if (strip(location.pathname) !== strip(new URL(brand.href, location.origin).pathname)) return;
      e.preventDefault();
      var quiet = window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        document.documentElement.classList.contains("no-motion");
      window.scrollTo({ top: 0, behavior: quiet ? "auto" : "smooth" });
    });
  }
})();
