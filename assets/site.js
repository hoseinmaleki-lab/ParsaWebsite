(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var menu = document.getElementById("menu");
  var toggle = document.getElementById("menu-toggle");
  var label = toggle && toggle.querySelector(".menu-label");
  var blur = document.querySelector(".menu-blur");
  var soundBtn = document.getElementById("sound");
  var soundState = document.getElementById("sound-state");
  var frame = document.getElementById("sound-frame");
  var keep = document.getElementById("keep");
  var open = false;
  var soundOn = false;
  var widget = null;
  var widgetReady = false;
  var track = "https://soundcloud.com/parsaferdowsi/lalaee";
  var player = "https://w.soundcloud.com/player/?url=" + encodeURIComponent(track) + "&color=%23000000&auto_play=true&hide_related=true&show_comments=false&show_user=false&show_reposts=false&show_teaser=false&visual=false";

  function syncChrome() {
    var home = document.body.classList.contains("home");
    var chapters = document.querySelectorAll(".chapter");
    var light = false;

    if (home && !open && chapters.length) {
      var mark = window.innerHeight * 0.5;
      for (var i = chapters.length - 1; i >= 0; i--) {
        var rect = chapters[i].getBoundingClientRect();
        if (rect.top <= mark && rect.bottom > mark) {
          light = chapters[i].classList.contains("light");
          break;
        }
      }
    }

    document.body.classList.toggle("light-chrome", light);

    if (!keep) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    keep.hidden = window.scrollY >= max - 32;
  }

  function setMenu(next) {
    open = next;
    document.body.classList.toggle("show-menu", open);
    if (menu) {
      menu.setAttribute("aria-hidden", open ? "false" : "true");
      if (open) menu.removeAttribute("inert");
      else menu.setAttribute("inert", "");
    }
    if (toggle) toggle.setAttribute("aria-expanded", open ? "true" : "false");
    if (label) label.textContent = open ? "close" : "menu";
    if (open) {
      var first = menu && menu.querySelector(".nav a");
      if (first) first.focus();
    } else if (toggle && document.activeElement && menu && menu.contains(document.activeElement)) {
      toggle.focus();
    }
    syncChrome();
  }

  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      setMenu(!open);
    });
    if (blur) {
      blur.addEventListener("click", function () {
        setMenu(false);
      });
    }
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && open) {
        event.preventDefault();
        setMenu(false);
        if (toggle) toggle.focus();
        return;
      }
      if (!open || event.key !== "Tab") return;
      var items = [toggle].concat(Array.prototype.slice.call(menu.querySelectorAll("a, button")));
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  function loadApi() {
    return new Promise(function (resolve, reject) {
      if (window.SC && window.SC.Widget) {
        resolve();
        return;
      }
      var script = document.createElement("script");
      script.src = "https://w.soundcloud.com/player/api.js";
      script.onload = function () { resolve(); };
      script.onerror = function () { reject(); };
      document.head.appendChild(script);
    });
  }

  function markSound(on) {
    soundOn = on;
    if (soundBtn) soundBtn.setAttribute("aria-pressed", on ? "true" : "false");
    if (soundState) soundState.textContent = on ? "on" : "off";
  }

  function playSound() {
    if (!frame) {
      window.location.href = track;
      return;
    }
    markSound(true);
    if (widget && widgetReady) {
      widget.play();
      return;
    }
    if (!frame.getAttribute("src")) frame.setAttribute("src", player);
    var timer = window.setTimeout(function () {
      if (!widgetReady && soundOn) window.location.href = track;
    }, 6000);
    loadApi().then(function () {
      if (!window.SC || !window.SC.Widget) {
        window.location.href = track;
        return;
      }
      widget = window.SC.Widget(frame);
      widget.bind(window.SC.Widget.Events.READY, function () {
        widgetReady = true;
        window.clearTimeout(timer);
        if (soundOn) widget.play();
        else widget.pause();
      });
    }).catch(function () {
      window.clearTimeout(timer);
      window.location.href = track;
    });
  }

  function stopSound() {
    markSound(false);
    if (widget && widgetReady) {
      try { widget.pause(); } catch (error) { /* widget may already be gone */ }
    }
  }

  if (soundBtn) {
    soundBtn.addEventListener("click", function () {
      if (soundOn) stopSound();
      else playSound();
    });
  }

  if (keep) {
    keep.addEventListener("click", function () {
      window.scrollBy({
        top: window.innerHeight,
        behavior: reduce ? "auto" : "smooth"
      });
    });
  }

  window.addEventListener("scroll", syncChrome, { passive: true });
  window.addEventListener("resize", syncChrome);
  syncChrome();
})();
