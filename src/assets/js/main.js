/* Webket — main.js (shared behavior). Plain JS, no dependencies.
   Header/nav behavior is added together with the new header. */
(function () {
  "use strict";

  var root = document.documentElement;

  // In-page navigation, lozicore style: JS, never href="#id" (no hash ever appears in the address bar).
  // <button data-scroll="contact"> walks to the element with that id. scrollIntoView already obeys
  // scroll-padding-top (clears the floating nav) and scroll-behavior (turned off for reduced motion).
  document.addEventListener("click", function (event) {
    var trigger = event.target.closest("[data-scroll]");
    if (!trigger) return;
    var target = document.getElementById(trigger.getAttribute("data-scroll"));
    if (target) target.scrollIntoView();
    else window.scrollTo({ top: document.body.scrollHeight });
  });

  // Scroll reveal for [data-reveal] (skipped entirely when motion is off)
  var items = document.querySelectorAll("[data-reveal]");
  var motionOff = root.classList.contains("no-motion") ||
    (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  if (items.length) {
    if (motionOff || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-in"); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { entry.target.classList.add("is-in"); io.unobserve(entry.target); }
        });
      }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
      items.forEach(function (el) { io.observe(el); });
    }
  }
})();
