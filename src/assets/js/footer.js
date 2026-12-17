/* Webket — footer.js
   The contact form of the standing footer.

   1. COUNTRY-CODE PICKER (like lozicore's): a button with the flag and the code, a searchable list of ~240
      countries (names come from the browser, in the page's language), and the national number next to it.
      The whole control is left-to-right: a phone number can't re-order itself, and neither may the code before it.
   2. SENDING. This is a static site, so there is no server to post to yet. Two modes:
        - If <form data-endpoint="https://..."> is set (any service that accepts a JSON POST), the form is sent there
          in the background and the page never moves.
        - If not (today), the form opens the visitor's email app with the message already written, addressed to
          data-to. Nothing is lost, and nothing is faked: the status line says what really happened.
      The address bar is never touched (no ?status=, no #contact). */
(function () {
  "use strict";

  var form = document.querySelector(".closing__form");
  if (!form) return;

  /* ---------- the countries: ISO code → calling code ---------- */
  var DIALS = "AF:93,AL:355,DZ:213,AS:1684,AD:376,AO:244,AI:1264,AG:1268,AR:54,AM:374,AW:297,AU:61,AT:43,AZ:994,BS:1242,BH:973,BD:880,BB:1246,BY:375,BE:32,BZ:501,BJ:229,BM:1441,BT:975,BO:591,BA:387,BW:267,BR:55,VG:1284,BN:673,BG:359,BF:226,BI:257,KH:855,CM:237,CA:1,CV:238,KY:1345,CF:236,TD:235,CL:56,CN:86,CO:57,KM:269,CG:242,CD:243,CK:682,CR:506,CI:225,HR:385,CU:53,CW:599,CY:357,CZ:420,DK:45,DJ:253,DM:1767,DO:1809,EC:593,EG:20,SV:503,GQ:240,ER:291,EE:372,SZ:268,ET:251,FK:500,FO:298,FJ:679,FI:358,FR:33,GF:594,PF:689,GA:241,GM:220,GE:995,DE:49,GH:233,GI:350,GR:30,GL:299,GD:1473,GP:590,GU:1671,GT:502,GN:224,GW:245,GY:592,HT:509,HN:504,HK:852,HU:36,IS:354,IN:91,ID:62,IR:98,IQ:964,IE:353,IL:972,IT:39,JM:1876,JP:81,JO:962,KZ:7,KE:254,KI:686,XK:383,KW:965,KG:996,LA:856,LV:371,LB:961,LS:266,LR:231,LY:218,LI:423,LT:370,LU:352,MO:853,MG:261,MW:265,MY:60,MV:960,ML:223,MT:356,MH:692,MQ:596,MR:222,MU:230,MX:52,FM:691,MD:373,MC:377,MN:976,ME:382,MS:1664,MA:212,MZ:258,MM:95,NA:264,NR:674,NP:977,NL:31,NC:687,NZ:64,NI:505,NE:227,NG:234,NU:683,KP:850,MK:389,MP:1670,NO:47,OM:968,PK:92,PW:680,PS:970,PA:507,PG:675,PY:595,PE:51,PH:63,PL:48,PT:351,PR:1787,QA:974,RE:262,RO:40,RU:7,RW:250,SH:290,KN:1869,LC:1758,PM:508,VC:1784,WS:685,SM:378,ST:239,SA:966,SN:221,RS:381,SC:248,SL:232,SG:65,SX:1721,SK:421,SI:386,SB:677,SO:252,ZA:27,KR:82,SS:211,ES:34,LK:94,SD:249,SR:597,SE:46,CH:41,SY:963,TW:886,TJ:992,TZ:255,TH:66,TL:670,TG:228,TK:690,TO:676,TT:1868,TN:216,TR:90,TM:993,TC:1649,TV:688,VI:1340,UG:256,UA:380,AE:971,GB:44,US:1,UY:598,UZ:998,VU:678,VA:379,VE:58,VN:84,WF:681,YE:967,ZM:260,ZW:263";
  var FIRST = ["SA", "EG", "AE", "KW", "QA", "BH", "OM", "JO", "LB", "IQ", "SY", "PS", "YE", "LY", "DZ", "MA", "TN", "SD"]; // Arab world first
  var lang = document.documentElement.lang || "en";
  var names = null;
  try { names = new Intl.DisplayNames([lang], { type: "region" }); } catch (e) { names = null; }

  var flag = function (iso) { return iso.replace(/./g, function (c) { return String.fromCodePoint(127397 + c.charCodeAt(0)); }); };
  var countries = DIALS.split(",").map(function (p) {
    var a = p.split(":"), iso = a[0], name = iso;
    try { if (names) name = names.of(iso) || iso; } catch (e) {}
    return { iso: iso, dial: "+" + a[1], name: name, flag: flag(iso) };
  });
  countries.sort(function (x, y) {
    var fx = FIRST.indexOf(x.iso), fy = FIRST.indexOf(y.iso);
    if (fx > -1 || fy > -1) return (fx > -1 ? fx : 999) - (fy > -1 ? fy : 999);
    return x.name.localeCompare(y.name, lang);
  });

  /* ---------- the picker ---------- */
  var box = form.querySelector("[data-phone]");
  var dialInput, current;
  if (box) {
    dialInput = box.querySelector("[data-phone-dial]");
    var toggle = box.querySelector("[data-phone-toggle]");
    var flagEl = box.querySelector("[data-phone-flag]");
    var codeEl = box.querySelector("[data-phone-code]");
    var panel = box.querySelector("[data-phone-panel]");
    var search = box.querySelector("[data-phone-search]");
    var list = box.querySelector("[data-phone-list]");
    var number = box.querySelector(".tel__number");
    var built = false;

    var find = function (iso) { return countries.filter(function (c) { return c.iso === iso; })[0]; };
    var choose = function (c) {
      current = c;
      flagEl.textContent = c.flag; codeEl.textContent = c.dial; dialInput.value = c.dial;
      Array.prototype.forEach.call(list.children, function (li) {
        var on = li.getAttribute("data-iso") === c.iso;
        li.firstChild.setAttribute("aria-selected", on ? "true" : "false");
      });
    };

    var build = function () {
      if (built) return; built = true;
      countries.forEach(function (c) {
        var li = document.createElement("li");
        li.setAttribute("data-iso", c.iso);
        li.setAttribute("data-q", (c.name + " " + c.iso + " " + c.dial).toLowerCase());
        var b = document.createElement("button");
        b.type = "button"; b.className = "tel__opt"; b.setAttribute("role", "option"); b.setAttribute("aria-selected", "false");
        b.innerHTML = '<span class="tel__flag"></span><span class="tel__name"></span><b></b>';
        b.children[0].textContent = c.flag; b.children[1].textContent = c.name; b.children[2].textContent = c.dial;
        b.addEventListener("click", function () { choose(c); close(); number.focus(); });
        li.appendChild(b); list.appendChild(li);
      });
      if (current) choose(current);
    };

    var filter = function () {
      var q = search.value.trim().toLowerCase().replace(/^\+/, ""), shown = 0, first = null;
      Array.prototype.forEach.call(list.children, function (li) {
        var hit = !q || li.getAttribute("data-q").indexOf(q) > -1;
        li.hidden = !hit;
        if (hit) { shown++; if (!first) first = li; }
      });
      list.setAttribute("data-empty", shown ? "" : "1");
      return first;
    };

    var open = function () {
      build();
      search.value = ""; filter();
      var card = box.closest(".closing__card").getBoundingClientRect(), me = box.getBoundingClientRect();
      panel.classList.toggle("is-up", card.bottom - me.bottom < 300 && me.top - card.top > 300); // open upward when there is no room below
      panel.hidden = false; toggle.setAttribute("aria-expanded", "true"); box.classList.add("is-open");
      var on = list.querySelector('[aria-selected="true"]');
      if (on) on.scrollIntoView({ block: "center" });
      search.focus({ preventScroll: true });
    };
    var close = function () {
      panel.hidden = true; toggle.setAttribute("aria-expanded", "false"); box.classList.remove("is-open");
    };

    toggle.addEventListener("click", function () { panel.hidden ? open() : close(); });
    search.addEventListener("input", filter);
    search.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); var li = filter(); if (li) li.firstChild.click(); }
      if (e.key === "ArrowDown") { e.preventDefault(); var f = list.querySelector("li:not([hidden]) button"); if (f) f.focus(); }
    });
    list.addEventListener("keydown", function (e) {
      var li = e.target.closest("li"); if (!li) return;
      var step = e.key === "ArrowDown" ? "nextElementSibling" : e.key === "ArrowUp" ? "previousElementSibling" : null;
      if (!step) return;
      e.preventDefault();
      var n = li[step]; while (n && n.hidden) n = n[step];
      if (n) n.firstChild.focus(); else if (step === "previousElementSibling") search.focus();
    });
    box.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) { close(); toggle.focus(); } });
    document.addEventListener("pointerdown", function (e) { if (!panel.hidden && !box.contains(e.target)) close(); });

    // Arabic-Indic digits typed on an Arabic keyboard become ordinary digits
    number.addEventListener("input", function () {
      var v = number.value.replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 0x660; }).replace(/[۰-۹]/g, function (d) { return d.charCodeAt(0) - 0x6F0; });
      if (v !== number.value) number.value = v;
    });

    // the default country is always Egypt (+20)
    choose(find("EG"));
  }

  /* ---------- sending ---------- */
  var status = form.querySelector(".closing__status");
  var btn = form.querySelector(".closing__send");
  var to = form.getAttribute("data-to") || "";

  function say(kind, text) {
    status.className = "closing__status" + (kind ? " is-" + kind : "");
    status.textContent = text || "";
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!form.reportValidity()) return;
    var f = new FormData(form);
    if (f.get("website")) return; // honeypot: a bot filled the hidden field
    var endpoint = form.getAttribute("data-endpoint") || ""; // read now, so it can be set at any time
    var national = (f.get("phone") || "").toString().trim();
    var data = {
      name: (f.get("name") || "").toString().trim(),
      email: (f.get("email") || "").toString().trim(),
      phone: national ? ((f.get("dial") || "") + " " + national).trim() : "",
      message: (f.get("message") || "").toString().trim(),
      lang: document.documentElement.lang || "en"
    };

    if (endpoint) {
      btn.disabled = true; say("", "…");
      fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) })
        .then(function (r) { if (!r.ok) throw new Error("bad status"); say("ok", form.getAttribute("data-ok")); form.reset(); if (box) choose(current); })
        .catch(function () { say("err", form.getAttribute("data-err")); })
        .then(function () { btn.disabled = false; });
      return;
    }

    var lines = [data.name, data.email, data.phone, "", data.message].filter(function (x, i) { return i === 3 || x; });
    var subject = form.getAttribute("data-subject") || "Project enquiry";
    window.location.href = "mailto:" + to + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\n"));
    say("ok", form.getAttribute("data-mail"));
  });
})();
