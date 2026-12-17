/* Webket — faq.js
   A simple accordion: one question open at a time (click again to close it). Real buttons, so Tab / Enter / Space
   work, and aria-expanded is kept in sync. Arrow keys / Home / End move between questions. */
(function () {
  "use strict";

  Array.prototype.forEach.call(document.querySelectorAll(".faq"), function (sec) {
    var items = Array.prototype.slice.call(sec.querySelectorAll(".q"));
    var btns = items.map(function (q) { return q.querySelector(".q__btn"); });

    function set(i, open) {
      items[i].classList.toggle("is-open", open);
      btns[i].setAttribute("aria-expanded", open ? "true" : "false");
    }
    function toggle(i) {
      var willOpen = !items[i].classList.contains("is-open");
      items.forEach(function (_, k) { set(k, false); });
      if (willOpen) set(i, true);
    }

    btns.forEach(function (b, i) {
      b.addEventListener("click", function () { toggle(i); });
      b.addEventListener("keydown", function (e) {
        var k = e.key, to = -1;
        if (k === "ArrowDown") to = (i + 1) % btns.length;
        else if (k === "ArrowUp") to = (i - 1 + btns.length) % btns.length;
        else if (k === "Home") to = 0;
        else if (k === "End") to = btns.length - 1;
        if (to > -1) { e.preventDefault(); btns[to].focus(); }
      });
    });
  });
})();
