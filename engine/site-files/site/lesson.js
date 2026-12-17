/* Shared behaviour for lesson pages: languages, clickable diagrams and quizzes.
   Works offline. Pages link it with a relative path, e.g. ../../site/lesson.js */
// ---- Languages ----
// The page's first language is the lang of its <html> tag, e.g. <html lang="en">.
// For a second language, write the text twice:
//   <p lang="en">English text.</p><p lang="de">Deutscher Text.</p>
// Only the language chosen on the course site shows (?lang=xx in the address,
// or the last choice kept in this browser). Page scripts can use
// T("first language text", "second language text").
(function () {
  var ok = function (c) { return /^[a-z]{2,3}(-[a-z0-9]{2,8})?$/i.test(c || "") ? c.toLowerCase() : ""; };
  var page = ok(document.documentElement.getAttribute("lang")) || "en";
  var m = /[?&]lang=([a-zA-Z-]+)/.exec(location.search), lang = ok(m && m[1]);
  if (!lang) { try { lang = ok(localStorage.getItem("course-lang")); } catch (e) {} }
  if (!lang) lang = page;
  window.LESSON_LANG = lang;
  window.LESSON_PAGE_LANG = page;
  window.T = function (first, second) { return lang !== page && second ? second : first; };
  document.documentElement.classList.add("lang-" + lang);
  if (lang !== page) document.documentElement.classList.add("lang-second");
  // show only the chosen language; text without a lang mark shows always
  var st = document.createElement("style");
  st.id = "lesson-lang-style";
  st.textContent = "html:not(.pe-both) body [lang]:not(:lang(" + lang + ")){display:none!important}";
  (document.head || document.documentElement).appendChild(st);
  // site/custom.css (your own colours and labels) is used by lessons too
  var me = document.currentScript && document.currentScript.src;
  if (me) { var l = document.createElement("link"); l.rel = "stylesheet"; l.href = me.replace(/[^\/]*$/, "custom.css"); document.head.appendChild(l); }
  // site/translations.js: words of lesson pages in the second language (lesson: { score: ".." })
  if (me && lang !== page) { var sc = document.createElement("script"); sc.src = me.replace(/[^\/]*$/, "translations.js"); document.head.appendChild(sc); }
})();

(function () {
  "use strict";

  function each(list, fn) { Array.prototype.forEach.call(list, fn); }

  // ---- Clickable diagrams ----
  // <div class="diagram">
  //   <svg> ... <g data-part="motor"> ... </g> ... </svg>
  //   <div class="parts">
  //     <p class="start">Click a part of the drawing.</p>
  //     <div data-for="motor"><h4>Motor</h4><p>Text...</p></div>
  //   </div>
  // </div>
  each(document.querySelectorAll(".diagram"), function (d) {
    var parts = d.querySelectorAll("[data-part]");
    var infos = d.querySelectorAll(".parts > [data-for]");
    var start = d.querySelector(".parts > .start");
    var chips = document.createElement("div");
    chips.className = "chips";
    function show(name) {
      each(parts, function (p) { p.classList.toggle("on", p.getAttribute("data-part") === name); });
      each(infos, function (i) { i.classList.toggle("on", i.getAttribute("data-for") === name); });
      each(chips.children, function (c) { c.classList.toggle("on", c.getAttribute("data-name") === name); });
      if (start) start.style.display = "none";
    }
    each(infos, function (i) {
      var name = i.getAttribute("data-for");
      var h = i.querySelector("h4");
      var b = document.createElement("button");
      b.type = "button"; b.className = "chip"; b.setAttribute("data-name", name);
      if (h) b.innerHTML = h.innerHTML; else b.textContent = name;
      b.onclick = function () { show(name); };
      chips.appendChild(b);
    });
    each(parts, function (p) {
      p.addEventListener("click", function () { show(p.getAttribute("data-part")); });
    });
    if (infos.length) d.appendChild(chips);
  });

  // ---- Pictures: hide a figure whose image file is missing ----
  each(document.querySelectorAll("figure img"), function (img) {
    function hide() { img.closest("figure").style.display = "none"; }
    if (img.complete && img.naturalWidth === 0 && img.src) hide();
    img.addEventListener("error", hide);
  });

  // ---- Quizzes ----
  // <ol class="quiz">
  //   <li><p>Question?</p>
  //     <ul><li>Wrong answer</li><li class="right">Right answer</li></ul>
  //     <p class="why">Why the right answer is right.</p></li>
  // </ol>
  each(document.querySelectorAll(".quiz"), function (quiz) {
    var qs = quiz.children;
    var score = document.createElement("p");
    score.className = "quiz-score";
    var answered = 0, correct = 0;
    each(qs, function (q) {
      var opts = q.querySelectorAll("ul > li");
      each(opts, function (o) {
        o.addEventListener("click", function () {
          if (q.classList.contains("answered")) return;
          q.classList.add("answered");
          var right = o.classList.contains("right");
          o.classList.add(right ? "picked-right" : "picked-wrong");
          each(opts, function (x) { if (x.classList.contains("right")) x.classList.add("show-right"); });
          answered++; if (right) correct++;
          var tr = window.COURSE_TRANSLATIONS && window.COURSE_TRANSLATIONS.lesson;
          score.textContent = ((window.LESSON_LANG !== window.LESSON_PAGE_LANG && tr && tr.score) || "Score: {right} of {answered} answered ({total} questions)")
            .replace("{right}", correct).replace("{answered}", answered).replace("{total}", qs.length);
          if (answered === 1) quiz.parentNode.insertBefore(score, quiz.nextSibling);
        });
      });
    });
  });
})();
