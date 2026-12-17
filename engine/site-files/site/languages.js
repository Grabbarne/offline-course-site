/* Languages of the course site (engine file, replaced by updates).
   The languages come from this line near the top of site/course-list.js:
       site-languages: en English | de Deutsch
   (a button label of your own: "de=DEU Deutsch").
   The first one is the main language. With a second one, the site shows a
   language switch (top right) and every title can be written in both.
   Only one language listed = no switch.
   Words of the site itself (buttons, labels) in the second language come from
   site/translations.js (yours, never replaced by updates). */
(function () {
  "use strict";
  function parse(text) {
    var list = [], m = String(text || "").match(/^[ \t]*site-languages[ \t]*:[ \t]*(.+)$/im);
    if (m) m[1].split("|").forEach(function (part) {
      // "de Deutsch", or with an own button label: "de=DEU Deutsch"
      var w = part.trim().split(/\s+/), first = (w.shift() || "").split("="), code = first[0].toLowerCase(), label = (first[1] || "").trim();
      if (/^[a-z]{2,3}(-[a-z0-9]{2,8})?$/.test(code) && list.length < 2 && !list.some(function (l) { return l.code === code; }))
        list.push({ code: code, name: w.join(" ") || code.toUpperCase(), label: label || code.toUpperCase() });
    });
    if (!list.length) list.push({ code: "en", name: "English", label: "EN" });
    return list;
  }
  var KEY = "course-lang";
  var L = {
    parse: parse,
    list: [], first: null, second: null, current: "",
    load: function (text) {
      L.list = parse(text); L.first = L.list[0]; L.second = L.list[1] || null;
      var c = L.first.code;
      try { var s = localStorage.getItem(KEY); if (L.list.some(function (l) { return l.code === s; })) c = s; } catch (e) {}
      L.current = c;
      return L;
    },
    isSecond: function () { return !!L.second && L.current === L.second.code; },
    set: function (code) {
      if (!L.list.some(function (l) { return l.code === code; })) return;
      L.current = code;
      try { localStorage.setItem(KEY, code); } catch (e) {}
    },
    // words of the site in the second language, from site/translations.js
    tr: function (group, key) {
      var t = window.COURSE_TRANSLATIONS || {};
      return L.isSecond() && t[group] && t[group][key] ? t[group][key] : "";
    },
    // fill a language switch: <div class="lang-switch" id="langSwitch"></div>
    fillSwitch: function (el, onChange) {
      if (!el) return;
      if (!L.second) { el.style.display = "none"; el.innerHTML = ""; return; }
      el.style.display = "";
      el.innerHTML = L.list.map(function (l) {
        return '<button type="button" data-lang="' + l.code + '" title="' + l.name.replace(/"/g, "&quot;") + '">' + l.label + "</button>";
      }).join("");
      Array.prototype.forEach.call(el.querySelectorAll("button"), function (b) {
        b.classList.toggle("on", b.getAttribute("data-lang") === L.current);
        b.onclick = function () { L.set(b.getAttribute("data-lang")); L.fillSwitch(el, onChange); if (onChange) onChange(L.current); };
      });
    }
  };
  L.load(window.COURSE_LIST);
  window.COURSE_LANGS = L;
})();
