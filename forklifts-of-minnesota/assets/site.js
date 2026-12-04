// Site-replica demo page behaviour. No company facts, no tracking, no network calls of its own.
(function () {
  "use strict";

  // Phone menu
  var burger = document.querySelector(".burger");
  var nav = document.getElementById("site-nav");
  if (burger && nav) {
    burger.addEventListener("click", function () {
      var open = burger.getAttribute("aria-expanded") !== "true";
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      nav.classList.toggle("open", open);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) { burger.click(); burger.focus(); }
    });
  }

  // Floating layout: the headline invitation and the dock toggle open a small "Try asking" bubble.
  var tips = document.getElementById("dock-tips");
  var dock = document.querySelector(".voice-dock");
  var openers = document.querySelectorAll('[aria-controls="dock-tips"]');
  function setTips(open) {
    if (!tips) { return; }
    tips.hidden = !open;
    if (dock && dock.classList.contains("tips-only")) { dock.hidden = !open; }
    openers.forEach(function (b) { b.setAttribute("aria-expanded", open ? "true" : "false"); });
  }
  openers.forEach(function (b) {
    b.addEventListener("click", function () {
      var opening = tips && tips.hidden;
      setTips(opening);
      if (opening && dock && b.classList.contains("hero-invite")) {
        dock.classList.remove("pulse"); void dock.offsetWidth; dock.classList.add("pulse");
      }
    });
  });
  var close = document.querySelector(".dock-close");
  if (close) { close.addEventListener("click", function () { setTips(false); }); }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && tips && !tips.hidden) { setTips(false); } });

  // Suggested questions. The GHL widget runs in its own frame, so the page can't speak or type into it;
  // a chip tells the visitor what to say once the call is running.
  var status = document.getElementById("chip-status");
  var live = document.querySelector('#ghl-chat-slot[data-widget="live"], .voice-dock[data-widget="live"]');
  var voice = document.body.getAttribute("data-mode") === "voice";
  function say(msg) { if (status) { status.textContent = msg; } }

  document.querySelectorAll(".chip").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var q = btn.getAttribute("data-q") || btn.textContent;
      if (!live) { say("The AI receptionist isn't connected in this preview yet."); return; }
      say(voice ? "Start the call, then ask: “" + q + "”" : "Open the chat and ask: “" + q + "”");
    });
  });
})();
