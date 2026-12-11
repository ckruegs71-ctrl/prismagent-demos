// Industry demo page behaviour. Written for this template (no third-party code). No tracking, no network calls.
// Scroll work follows three rules: transforms and opacity only, one requestAnimationFrame per frame,
// and nothing moves when the visitor asks for reduced motion.
(function () {
  "use strict";
  var doc = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Phone menu
  var burger = document.querySelector(".burger");
  var nav = document.getElementById("site-nav");
  function setMenu(open) {
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    nav.classList.toggle("open", open);
  }
  if (burger && nav) {
    burger.addEventListener("click", function () { setMenu(burger.getAttribute("aria-expanded") !== "true"); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) { setMenu(false); } });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); burger.focus(); }
    });
  }

  // "Try asking" bubble, opened by the hero invitation and the concierge button.
  var tips = document.getElementById("dock-tips");
  var dock = document.querySelector(".voice-dock");
  var openers = document.querySelectorAll('[aria-controls="dock-tips"]');
  function setTips(open) {
    if (!tips) { return; }
    tips.hidden = !open;
    if (dock) { dock.hidden = !open; }
    openers.forEach(function (b) { b.setAttribute("aria-expanded", open ? "true" : "false"); });
  }
  openers.forEach(function (b) { b.addEventListener("click", function () { setTips(tips && tips.hidden); }); });
  var close = document.querySelector(".dock-close");
  if (close) { close.addEventListener("click", function () { setTips(false); }); }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && tips && !tips.hidden) { setTips(false); } });

  // Suggested questions. The GHL widget runs in its own frame, so the page can't speak or type into it;
  // a chip tells the visitor what to say once the call is running.
  var status = document.getElementById("chip-status");
  var live = document.querySelector('.voice-dock[data-widget="live"]');
  document.querySelectorAll(".chip").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var q = btn.getAttribute("data-q") || btn.textContent;
      if (status) {
        status.textContent = live ? "Start the call, then ask: “" + q + "”"
                                  : "The AI receptionist isn't connected in this preview yet.";
      }
    });
  });

  // Reveal on scroll. Without IntersectionObserver, or with reduced motion, everything is simply visible.
  var reveals = document.querySelectorAll("[data-reveal]");
  if (reduce || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  }
  // Background photos far down the page carry data-src and are fetched when about a screen away.
  var deferred = document.querySelectorAll("img[data-src]");
  function loadNow(el) { el.src = el.getAttribute("data-src"); el.removeAttribute("data-src"); }
  if (!("IntersectionObserver" in window)) {
    deferred.forEach(loadNow);
  } else {
    var dio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { loadNow(en.target); dio.unobserve(en.target); } });
    }, { rootMargin: "700px 0px" });
    deferred.forEach(function (el) { dio.observe(el); });
  }
  window.addEventListener("load", function () { doc.classList.add("loaded"); });
  setTimeout(function () { doc.classList.add("loaded"); }, 1500);

  // Scroll: header state, progress line, hero depth, photo parallax.
  var topbar = document.getElementById("topbar");
  var progress = document.querySelector(".progress");
  var hero = document.querySelector(".hero");
  var heroImg = document.querySelector(".hero-img");
  var heroInner = document.querySelector(".hero-inner");
  var heroShade = document.querySelector(".hero-shade");
  var layers = [].slice.call(document.querySelectorAll("[data-parallax]"));
  var ticking = false;

  function frame() {
    ticking = false;
    var y = window.pageYOffset || 0;
    var vh = window.innerHeight;
    if (topbar) { topbar.classList.toggle("scrolled", y > 24); }
    if (progress) {
      var max = doc.scrollHeight - vh;
      progress.style.transform = "scaleX(" + (max > 0 ? Math.min(1, y / max) : 0).toFixed(4) + ")";
    }
    if (reduce) { return; }
    var small = window.innerWidth < 700;
    if (hero && y < hero.offsetHeight) {
      // The photo travels at about a third of the page speed and eases toward the viewer;
      // the headline leaves a little faster than the page, so the two planes separate.
      var p = y / hero.offsetHeight;
      heroImg.style.transform = "translate3d(0," + (y * (small ? 0.22 : 0.34)).toFixed(1) + "px,0) scale(" + (1.04 + p * 0.07).toFixed(4) + ")";
      heroInner.style.transform = "translate3d(0," + (-y * 0.12).toFixed(1) + "px,0)";
      heroInner.style.opacity = Math.max(0, 1 - p * 1.5).toFixed(3);
      heroShade.style.opacity = (1 + p * 0.5).toFixed(3);
    }
    layers.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -80 || r.top > vh + 80) { return; }
      var mid = (r.top + r.height / 2 - vh / 2) / vh;      // -1 .. 1 as the block crosses the screen
      var range = parseFloat(el.getAttribute("data-parallax")) * (small ? 0.5 : 1);
      el.firstElementChild.style.transform = "translate3d(0," + (-mid * range).toFixed(1) + "px,0)";
    });
  }
  function onScroll() { if (!ticking) { ticking = true; window.requestAnimationFrame(frame); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  frame();
})();
