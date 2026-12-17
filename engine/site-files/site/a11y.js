/* Display settings for the course site: dark mode, easy-to-read font, text size.
   Shared by the site, the lessons and the editor. Kept in this browser
   (localStorage "course-a11y"). OpenDyslexic font: SIL Open Font License, see fonts/OFL.txt. */
(function () {
  "use strict";
  var KEY = "course-a11y";
  var me = document.currentScript && document.currentScript.src || "";
  var base = me ? me.replace(/[^\/]*$/, "") : "";
  function get() { try { var v = JSON.parse(localStorage.getItem(KEY) || "{}"); return { theme: v.theme === "dark" ? "dark" : "light", font: v.font === "dyslexic" ? "dyslexic" : "normal", size: [1, 1.15, 1.3].indexOf(+v.size) >= 0 ? +v.size : 1 }; } catch (e) { return { theme: "light", font: "normal", size: 1 }; } }
  var DARK_VARS = "--ink:#e6e9ed;--ink-2:#b8c2c9;--ink-3:#8d9aa2;--line:#2f3942;--bg:#121519;--panel:#1c2128;--soft:#1c2128;--navy:#0b0d10;" +
    "--teal:#62bccb;--teal-soft:#15363c;--orange:#f08a45;--orange-soft:#3a2516;--green:#5cc98a;--green-soft:#173826;--red:#ff8a80;--red-soft:#3d1d1a;color-scheme:dark;";
  var CSS = "@font-face{font-family:'OpenDyslexic';src:url('" + base + "fonts/opendyslexic-latin-400-normal.woff2') format('woff2');font-weight:400}" +
    "@font-face{font-family:'OpenDyslexic';src:url('" + base + "fonts/opendyslexic-latin-700-normal.woff2') format('woff2');font-weight:700}" +
    "html[data-font=dyslexic] body, html[data-font=dyslexic] button, html[data-font=dyslexic] input, html[data-font=dyslexic] textarea, html[data-font=dyslexic] select{font-family:'OpenDyslexic','Segoe UI',Arial,sans-serif!important;line-height:1.65}" +
    "html[data-font=dyslexic] svg text{font-family:'OpenDyslexic','Segoe UI',Arial,sans-serif}" +
    /* pages that use the course colours */
    "html[data-theme=dark].a11y-vars{" + DARK_VARS + "}" +
    "html[data-theme=dark].a11y-vars body{background:var(--bg);color:var(--ink)}" +
    "html[data-theme=dark].a11y-vars code,html[data-theme=dark].a11y-vars kbd,html[data-theme=dark].a11y-vars .num,html[data-theme=dark].a11y-vars .count{background:#2a323a;color:var(--ink)}" +
    "html[data-theme=dark].a11y-vars details,html[data-theme=dark].a11y-vars .diagram .parts,html[data-theme=dark].a11y-vars .chip,html[data-theme=dark].a11y-vars .quiz ul li,html[data-theme=dark].a11y-vars .result,html[data-theme=dark].a11y-vars .btn.ghost,html[data-theme=dark].a11y-vars .modal-box{background:var(--panel)}" +
    "html[data-theme=dark].a11y-vars input,html[data-theme=dark].a11y-vars select,html[data-theme=dark].a11y-vars textarea{background:#151a1f;color:var(--ink);border-color:#3a444e}" +
    "html[data-theme=dark].a11y-vars .search input:focus{background:#151a1f;color:var(--ink)}" +
    "html[data-theme=dark].a11y-vars .tag.net,html[data-theme=dark].a11y-vars .tag.org{background:#2a323a;color:var(--ink)}" +
    "html[data-theme=dark].a11y-vars .warn,html[data-theme=dark].a11y-vars .ed-warn{background:#3a2a12;border-color:#7a5a20}" +
    "html[data-theme=dark].a11y-vars .px-cell textarea,html[data-theme=dark].a11y-vars .fld input,html[data-theme=dark].a11y-vars .fld textarea,html[data-theme=dark].a11y-vars .fld select{background:#151a1f;color:var(--ink)}" +
    "html[data-theme=dark].a11y-vars svg{filter:none}" +
    "html[data-theme=dark].a11y-vars .imgwrap img,html[data-theme=dark].a11y-vars .vframe iframe.web{background:#fff}" +
    /* pages with their own colours: invert, then turn pictures back */
    "html[data-theme=dark].a11y-invert{filter:invert(.92) hue-rotate(180deg);background:#fff}" +
    "html[data-theme=dark].a11y-invert img,html[data-theme=dark].a11y-invert video,html[data-theme=dark].a11y-invert picture,html[data-theme=dark].a11y-invert canvas,html[data-theme=dark].a11y-invert iframe{filter:invert(1) hue-rotate(180deg)}" +
    /* the settings button and panel */
    ".a11y-btn{flex:none;font:inherit;font-size:14px;font-weight:700;color:#fff;background:rgba(255,255,255,.12);border:0;border-radius:8px;padding:6px 10px;cursor:pointer}" +
    ".a11y-btn:hover{background:rgba(255,255,255,.25)}" +
    ".a11y-pop{position:fixed;z-index:90;background:#fff;color:#1f2a30;border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.3);padding:12px 14px;width:260px;font-size:14px}" +
    "html[data-theme=dark] .a11y-pop{background:#1c2128;color:#e6e9ed}" +
    ".a11y-pop b{display:block;font-size:12px;text-transform:uppercase;letter-spacing:.4px;opacity:.7;margin:8px 0 4px}" +
    ".a11y-pop .row{display:flex;gap:6px}.a11y-pop button{flex:1;font:inherit;font-size:13px;padding:6px 4px;border:1px solid #9fb3bb;background:transparent;color:inherit;border-radius:7px;cursor:pointer}" +
    ".a11y-pop button.on{background:#217a8a;border-color:#217a8a;color:#fff}";
  function apply() {
    var s = get(), h = document.documentElement;
    h.setAttribute("data-theme", s.theme);
    h.setAttribute("data-font", s.font);
    h.style.zoom = s.size === 1 ? "" : String(s.size);
    if (document.body && !h.classList.contains("a11y-vars") && !h.classList.contains("a11y-invert")) {
      var v = getComputedStyle(h).getPropertyValue("--ink");
      h.classList.add(v && v.trim() ? "a11y-vars" : "a11y-invert");
    }
  }
  var st = document.createElement("style"); st.id = "a11y-style"; st.textContent = CSS;
  (document.head || document.documentElement).appendChild(st);
  apply();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", apply); else apply();
  window.addEventListener("load", apply);
  window.addEventListener("storage", function (e) { if (e.key === KEY) apply(); });
  function set(k, v) { var s = get(); s[k] = v; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} apply(); tell(); }
  // pass the setting on to pages shown inside the site (same origin only)
  function tell() {
    Array.prototype.forEach.call(document.querySelectorAll("iframe"), function (f) {
      try { var w = f.contentWindow; if (w && w.COURSE_A11Y) w.COURSE_A11Y.refresh(); } catch (e) {}
    });
  }
  // labels; a second language can override them in site/translations.js (a11y: { colours: "..." })
  function L(k, d) { var t = window.COURSE_TRANSLATIONS, c = window.COURSE_LANGS; return (t && t.a11y && t.a11y[k] && c && c.isSecond()) ? t.a11y[k] : d; }
  function addButton(where, before) {
    if (!where) return;
    var b = document.createElement("button"); b.type = "button"; b.className = "a11y-btn"; b.textContent = "Aa";
    b.title = L("title", "Display: dark mode, easy-to-read font, text size");
    where.insertBefore(b, before || null);
    var pop = null;
    function close() { if (pop) { pop.remove(); pop = null; } }
    b.onclick = function (e) {
      e.stopPropagation();
      if (pop) return close();
      var s = get();
      pop = document.createElement("div"); pop.className = "a11y-pop";
      var r = b.getBoundingClientRect();
      pop.style.top = (r.bottom + 6) + "px"; pop.style.right = Math.max(8, window.innerWidth - r.right) + "px";
      function row(label, key, opts) {
        return "<b>" + label + '</b><div class="row">' + opts.map(function (o) { return '<button data-k="' + key + '" data-v="' + o[0] + '" class="' + (String(s[key]) === String(o[0]) ? "on" : "") + '">' + o[1] + "</button>"; }).join("") + "</div>";
      }
      pop.innerHTML = row(L("colours", "Colours"), "theme", [["light", L("light", "Light")], ["dark", L("dark", "Dark")]]) +
        row(L("font", "Font"), "font", [["normal", L("normal", "Normal")], ["dyslexic", L("easy", "Easy to read")]]) +
        row(L("size", "Text size"), "size", [[1, "A"], [1.15, "A+"], [1.3, "A++"]]);
      pop.onclick = function (ev) {
        ev.stopPropagation();
        var t = ev.target.closest("button[data-k]"); if (!t) return;
        var k = t.getAttribute("data-k"), v = t.getAttribute("data-v");
        set(k, k === "size" ? +v : v);
        Array.prototype.forEach.call(pop.querySelectorAll('button[data-k="' + k + '"]'), function (x) { x.classList.toggle("on", x === t); });
      };
      document.body.appendChild(pop);
    };
    document.addEventListener("click", close);
  }
  window.COURSE_A11Y = { get: get, set: set, refresh: apply, addButton: addButton };
})();
