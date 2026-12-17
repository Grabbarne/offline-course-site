/* Visual page editor for the course editor (program mode).
   Opens an interactive page as it looks, without running its program, so its text
   can be clicked and changed, pictures swapped, and blocks moved, added or removed.
   Saves the page straight into the Site folder (a backup goes into site/backups/pages). */
(function () {
  "use strict";
  var H = null, P = null; // host helpers, page state

  var UI = {
    back: ["Back"], save: ["Save page"], undo: ["Undo"],
    show: ["Show"], both: ["Both"],
    up: ["Move up"], down: ["Move down"], dup: ["Copy"], del: ["Delete"],
    add: ["+ Add after"], addEnd: ["+ Add at the end"],
    pic: ["Replace picture"], svgText: ["Change drawing text"],
    li: ["+ List point"], right: ["Make this the right answer"],
    help: ["Click a block to select it, then click into its text to type. Pictures: click one, then Replace picture. Text on drawings: click it, then Change drawing text."],
    nothing: ["Nothing selected"],
    built: ["Most of this page is drawn by its own program, so it shows (almost) empty here. Use \"Edit text\" for its texts and pictures."],
    saved: ["Page saved in the Site folder. Press \"Save and publish\" to give it to the students."],
    unsaved: ["This page has changes that are not saved. Leave without saving?"],
    leave: ["Leave"], cancel: ["Cancel"],
    conflict: ["This page was changed on the server since you opened it. Save yours anyway? (The other version goes into the backups.)"],
    saveAnyway: ["Save mine"],
    tHeading: ["Heading"], tText: ["Text"], tList: ["List"], tTip: ["Tip box"], tWarn: ["Watch out box"],
    tSafety: ["Safety box"], tNote: ["Note box"], tPic: ["Picture"], tFold: ["Fold-out question"],
    tQuiz: ["Quiz question"], tLine: ["Divider line"],
    newText: ["New text."], newHead: ["New heading"], point: ["A point"],
    caption: ["Caption"], question: ["The question?"], answer: ["The answer."],
    wrong: ["A wrong answer"], rightA: ["The right answer"], why: ["Why it is right."],
    svgHead: ["Text on the drawing"], ok: ["OK"], failed: ["Saving failed:"],
    lead: ["Text on this drawing"]
  };
  function t(k) { var v = UI[k]; return v ? v[0] : k; }
  // the site's languages: { l1, l2 (or ""), l1Label, l2Label }
  function LG() { return H.langs(); }
  function $(id) { return document.getElementById(id); }

  var TEXT_SEL = "p,h1,h2,h3,h4,h5,h6,li,summary,figcaption,td,th,label,dt,dd,blockquote,strong,small,span[lang],div[lang],.kicker,caption";
  var HARD = "svg,input,select,textarea,button,canvas,img,video,iframe,script,table";
  function peCss() {
    var g = LG(), c = "";
    if (g.l2) {
      c += "html.pe-v1 body [lang]:not(:lang(" + g.l1 + ")){display:none!important}" +
        "html.pe-v2 body [lang]:not(:lang(" + g.l2 + ")){display:none!important}" +
        "html.pe-both body [lang]{display:revert!important}" +
        "html.pe-both body [lang=" + g.l2 + "]{background:rgba(33,122,138,.07)}" +
        "html.pe-both body [lang=" + g.l2 + "]::before{content:'" + g.l2Label + " ';font:700 9px Arial;color:#217a8a;vertical-align:super}";
    }
    return c + PE_CSS;
  }
  var PE_CSS = "" +
    ".pe-hover{outline:2px dashed rgba(232,116,42,.55)!important;outline-offset:3px;cursor:pointer}" +
    ".pe-sel{outline:3px solid #e8742a!important;outline-offset:3px}" +
    "[contenteditable=true]{cursor:text;min-height:1em}[contenteditable=true]:focus{outline:2px solid #217a8a!important;background:rgba(255,255,200,.35)}" +
    ".pe-img{outline:3px solid #6a3fa0!important}.pe-svgt{fill:#e8742a!important}" +
    "a{pointer-events:auto}";

  // new blocks: with a second language every text is written twice (lang="xx"),
  // the second copy starts as the same words, ready to be translated
  function blockHtml(type, picSrc) {
    var g = LG(), e = function (k) { return UI[k][0]; }, u = function (k) { return "[" + g.l2Label + "] " + UI[k][0]; };
    var c = function (cls) { return cls ? ' class="' + cls + '"' : ""; };
    var pair = function (tag, k, cls) {
      if (!g.l2) return "<" + tag + c(cls) + ">" + e(k) + "</" + tag + ">";
      return "<" + tag + c(cls) + ' lang="' + g.l1 + '">' + e(k) + "</" + tag + ">\n<" + tag + c(cls) + ' lang="' + g.l2 + '">' + u(k) + "</" + tag + ">";
    };
    var span = function (k) { return g.l2 ? '<span lang="' + g.l1 + '">' + e(k) + '</span><span lang="' + g.l2 + '">' + u(k) + "</span>" : e(k); };
    switch (type) {
      case "heading": return "<h2>" + span("newHead") + "</h2>";
      case "text": return pair("p", "newText");
      case "list": return g.l2 ? '<ul lang="' + g.l1 + '">\n  <li>' + e("point") + '</li>\n</ul>\n<ul lang="' + g.l2 + '">\n  <li>' + u("point") + "</li>\n</ul>" : "<ul>\n  <li>" + e("point") + "</li>\n</ul>";
      case "tip": case "warn": case "safety": case "note": return '<div class="' + type + '">\n' + pair("p", "newText") + "\n</div>";
      case "pic": return '<figure style="margin:16px 0"><img src="' + picSrc + '" alt="" style="max-width:100%;height:auto;border-radius:8px">\n<figcaption>' + span("caption") + "</figcaption></figure>";
      case "fold": return "<details>\n<summary>" + span("question") + "</summary>\n" + pair("p", "answer") + "\n</details>";
      case "quiz": return '<ol class="quiz">\n  <li>\n    <p>' + span("question") + "</p>\n    <ul>\n      <li>" + span("wrong") + '</li>\n      <li class="right">' + span("rightA") + "</li>\n      <li>" + span("wrong") + '</li>\n    </ul>\n    <p class="why">' + span("why") + "</p>\n  </li>\n</ol>";
      case "line": return "<hr>";
    }
    return "";
  }

  // ------------------------------------------------------------------ open
  async function open(path, host) {
    H = host;
    var src;
    try { src = await H.readText(path); } catch (e) { H.toast(String(e.message || e), true); return; }
    var dir = path.indexOf("/") >= 0 ? path.slice(0, path.lastIndexOf("/")) : "";
    var name = path.split("/").pop();
    P = { path: path, dir: dir, name: name, orig: src, doctype: (src.match(/^\s*<!doctype[^>]*>/i) || ["<!doctype html>"])[0].trim(),
          view: !LG().l2 ? "v1" : H.lang() === LG().l2 ? "v2" : "both", sel: null, img: null, svgt: null, undo: [], dirty: false };
    document.body.classList.add("pe-open");
    render();
    var base = H.siteBase + (dir ? dir.split("/").map(encodeURIComponent).join("/") + "/" : "");
    var withBase = src.replace(/<head([^>]*)>/i, '<head$1><base href="' + base + '" data-pe="1"><style data-pe="1">' + peCss() + "</style>");
    if (withBase === src) withBase = '<base href="' + base + '" data-pe="1"><style data-pe="1">' + peCss() + "</style>" + src;
    var f = $("peFrame");
    f.onload = function () { setup(); };
    f.srcdoc = withBase;
  }

  function render() {
    var main = $("main");
    main.innerHTML = '<div class="pe-wrap"><div class="pe-bar">' +
      '<button class="btn ghost" id="peBack">&#8592; ' + t("back") + '</button><b class="pe-name">' + H.esc(P.name) + "</b>" +
      (LG().l2 ? '<span class="pe-views">' + t("show") + ': <button data-v="v1">' + H.esc(LG().l1Label) + '</button><button data-v="v2">' + H.esc(LG().l2Label) + '</button><button data-v="both">' + t("both") + "</button></span>" : "") +
      '<button class="btn ghost" id="peUndo" disabled>' + t("undo") + '</button><button class="btn" id="peSave" disabled>' + t("save") + "</button></div>" +
      '<div class="pe-tools" id="peTools"></div><p class="pe-help" id="peHelp">' + t("help") + "</p>" +
      '<iframe id="peFrame" class="pe-frame" sandbox="allow-same-origin"></iframe></div>';
    $("peBack").onclick = close;
    $("peSave").onclick = save;
    $("peUndo").onclick = undo;
    Array.prototype.forEach.call(main.querySelectorAll(".pe-views button"), function (b) { b.onclick = function () { P.view = b.getAttribute("data-v"); applyView(); }; });
    tools();
  }
  function doc() { var f = $("peFrame"); return f && f.contentDocument; }
  function container(d) { d = d || doc(); return d.querySelector("main.page") || d.querySelector(".page") || d.querySelector("main") || d.body; }

  function setup() {
    var d = doc(); if (!d) return;
    P.htmlClass = d.documentElement.getAttribute("class");
    applyView();
    var c = container(d), txt = (c.innerText || "").replace(/\s+/g, " ").trim();
    if (txt.length < 250) { var hp = $("peHelp"); hp.textContent = t("built"); hp.classList.add("warn"); }
    d.addEventListener("mouseover", function (e) { var b = blockOf(e.target); clearCls("pe-hover"); if (b) b.classList.add("pe-hover"); });
    d.addEventListener("mouseout", function () { clearCls("pe-hover"); });
    d.addEventListener("click", onClick, true);
    d.addEventListener("submit", function (e) { e.preventDefault(); }, true);
    d.addEventListener("keydown", onKey, true);
    d.addEventListener("paste", function (e) {
      if (!e.target.closest || !e.target.closest("[contenteditable=true]")) return;
      e.preventDefault();
      var text = (e.clipboardData || window.clipboardData).getData("text/plain");
      d.execCommand("insertText", false, text);
    }, true);
    d.addEventListener("input", function () { markDirty(); }, true);
    var tt = null, later = function () { clearTimeout(tt); tt = setTimeout(tools, 60); };
    d.addEventListener("mouseup", later, true);
    d.addEventListener("keyup", later, true);
  }
  function applyView() {
    var d = doc(); if (!d) return;
    var h = d.documentElement;
    h.classList.remove("pe-v1", "pe-v2", "pe-both");
    h.classList.add(P.view === "v2" ? "pe-v2" : P.view === "v1" ? "pe-v1" : "pe-both");
    Array.prototype.forEach.call(document.querySelectorAll(".pe-views button"), function (b) { b.classList.toggle("on", b.getAttribute("data-v") === P.view); });
  }
  function clearCls(c) { var d = doc(); if (!d) return; Array.prototype.forEach.call(d.querySelectorAll("." + c), function (x) { x.classList.remove(c); }); }

  // a block is a direct child of the page's content area
  function blockOf(el) {
    var c = container(); if (!el || !c || el === c || !c.contains(el)) return null;
    while (el && el.parentNode !== c) el = el.parentNode;
    return el && el.nodeType === 1 && !/^(SCRIPT|STYLE)$/.test(el.tagName) ? el : null;
  }
  // a paragraph written twice (first language, then second) moves as one
  function unitOf(b) {
    if (!b) return [];
    var g = LG(), l = b.getAttribute("lang"), n = b.nextElementSibling, p = b.previousElementSibling;
    if (g.l2 && l === g.l1 && n && n.getAttribute("lang") === g.l2 && n.tagName === b.tagName) return [b, n];
    if (g.l2 && l === g.l2 && p && p.getAttribute("lang") === g.l1 && p.tagName === b.tagName) return [p, b];
    return [b];
  }

  function onClick(e) {
    var a = e.target.closest && e.target.closest("a"); if (a) e.preventDefault();
    if (e.target.closest && e.target.closest("[contenteditable=true]")) return; // typing
    var d = doc(), b = blockOf(e.target);
    if (e.target.tagName === "SUMMARY" || (e.target.closest && e.target.closest("summary"))) e.preventDefault();
    clearCls("pe-img"); clearCls("pe-svgt"); P.img = null; P.svgt = null;
    if (e.target.tagName === "IMG") { P.img = e.target; e.target.classList.add("pe-img"); }
    var st = e.target.closest && e.target.closest("text,tspan");
    if (st && st.ownerSVGElement) { P.svgt = st.tagName.toLowerCase() === "tspan" ? st : st; st.classList.add("pe-svgt"); }
    select(b);
    // make the clicked text editable right away
    var te = e.target.closest && e.target.closest("[contenteditable=true]");
    if (te) te.focus();
  }
  function onKey(e) {
    var ed = e.target.closest && e.target.closest("[contenteditable=true]");
    if (ed && e.key === "Enter") { e.preventDefault(); doc().execCommand("insertLineBreak"); }
    if (e.key === "Escape") { select(null); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !ed) { e.preventDefault(); undo(); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); save(); }
  }
  function select(b) {
    var d = doc(); if (!d) return;
    // stop editing the old block
    Array.prototype.forEach.call(d.querySelectorAll("[contenteditable]"), function (x) { x.removeAttribute("contenteditable"); });
    clearCls("pe-sel");
    P.sel = b;
    if (b) {
      snapshot();
      unitOf(b).forEach(function (u) { u.classList.add("pe-sel"); editable(u); });
    }
    tools();
  }
  function editable(root) {
    var list = root.matches(TEXT_SEL) ? [root] : [];
    list = list.concat(Array.prototype.slice.call(root.querySelectorAll(TEXT_SEL)));
    list.forEach(function (el) {
      if (el.querySelector(HARD) || el.closest("svg")) return;
      var p = el.parentElement, marked = false;
      while (p && p !== root.parentElement) { if (p.getAttribute("contenteditable") === "true") { marked = true; break; } p = p.parentElement; }
      if (!marked) el.setAttribute("contenteditable", "true");
    });
  }

  // ------------------------------------------------------------------ toolbar for the selection
  function tools() {
    var el = $("peTools"); if (!el) return;
    var h = "", b = P.sel;
    if (b) {
      h += '<button class="btn ghost sm" data-pe="up">&#8593; ' + t("up") + '</button><button class="btn ghost sm" data-pe="down">&#8595; ' + t("down") + "</button>" +
        '<button class="btn ghost sm" data-pe="dup">' + t("dup") + '</button><button class="btn ghost sm danger" data-pe="del">' + t("del") + "</button>";
      if (P.img) h += '<button class="btn sm" data-pe="pic">' + t("pic") + "</button>";
      if (P.svgt || (b.querySelector && b.querySelector("svg text"))) h += '<button class="btn sm" data-pe="svg">' + t("svgText") + "</button>";
      var d = doc(), sel = d && d.getSelection && d.getSelection(), node = sel && sel.anchorNode, li = node && (node.nodeType === 1 ? node : node.parentElement);
      li = li && li.closest && li.closest("li");
      if (li && b.contains(li)) {
        h += '<button class="btn ghost sm" data-pe="li">' + t("li") + "</button>";
        if (li.closest(".quiz ul")) h += '<button class="btn ghost sm" data-pe="right">' + t("right") + "</button>";
      }
    } else h += '<span class="pe-none">' + t("nothing") + "</span>";
    h += '<span class="pe-sp"></span><select id="peAdd"><option value="">' + (b ? t("add") : t("addEnd")) + "</option>" +
      [["heading", "tHeading"], ["text", "tText"], ["list", "tList"], ["pic", "tPic"], ["tip", "tTip"], ["warn", "tWarn"], ["safety", "tSafety"], ["note", "tNote"], ["fold", "tFold"], ["quiz", "tQuiz"], ["line", "tLine"]]
        .map(function (o) { return '<option value="' + o[0] + '">' + t(o[1]) + "</option>"; }).join("") + "</select>";
    el.innerHTML = h;
    Array.prototype.forEach.call(el.querySelectorAll("[data-pe]"), function (x) { x.onmousedown = function (e) { e.preventDefault(); }; x.onclick = function () { act(x.getAttribute("data-pe")); }; });
    $("peAdd").onchange = function () { var v = this.value; this.value = ""; if (v) addBlock(v); };
  }

  async function act(a) {
    var b = P.sel, d = doc(); if (!d) return;
    if (a === "pic") return replacePic();
    if (a === "svg") return svgText();
    var sel = d.getSelection(), node = sel && sel.anchorNode, li = node && (node.nodeType === 1 ? node : node.parentElement);
    li = li && li.closest && li.closest("li");
    if (!b) return;
    var unit = unitOf(b);
    snapshot();
    if (a === "up") { var prev = unit[0].previousElementSibling; if (prev) { var pu = unitOf(prev); unit.forEach(function (u) { pu[0].parentNode.insertBefore(u, pu[0]); }); } }
    if (a === "down") { var nx = unit[unit.length - 1].nextElementSibling; if (nx) { var nu = unitOf(nx), after = nu[nu.length - 1]; unit.slice().reverse().forEach(function (u) { after.parentNode.insertBefore(u, after.nextSibling); }); } }
    if (a === "dup") { var last = unit[unit.length - 1]; unit.slice().reverse().forEach(function (u) { var c = u.cloneNode(true); last.parentNode.insertBefore(c, last.nextSibling); }); }
    if (a === "del") { unit.forEach(function (u) { u.remove(); }); P.sel = null; }
    if (a === "li" && li) { var c2 = li.cloneNode(true); c2.classList.remove("right"); li.parentNode.insertBefore(c2, li.nextSibling); }
    if (a === "right" && li) { Array.prototype.forEach.call(li.parentNode.children, function (x) { x.classList.toggle("right", x === li); }); }
    markDirty();
    if (P.sel) { P.sel.scrollIntoView({ block: "nearest" }); select(P.sel); P.undo.pop(); } else tools();
  }
  async function addBlock(type) {
    var d = doc(); if (!d) return;
    var picSrc = "";
    if (type === "pic") { picSrc = await uploadPic(); if (!picSrc) return; }
    snapshot();
    var tmp = d.createElement("div"); tmp.innerHTML = blockHtml(type, picSrc);
    var c = container(d), unit = P.sel ? unitOf(P.sel) : null, ref = unit ? unit[unit.length - 1].nextSibling : null;
    var first = null;
    Array.prototype.slice.call(tmp.childNodes).forEach(function (n) {
      var nl = d.createTextNode("\n"); c.insertBefore(nl, ref);
      c.insertBefore(n, ref); if (!first && n.nodeType === 1) first = n;
    });
    markDirty();
    if (first) { first.scrollIntoView({ block: "center" }); select(first); P.undo.pop(); }
  }
  async function uploadPic() {
    var f = (await H.pickFiles(false))[0]; if (!f) return "";
    if (!/^image\//.test(f.type)) { H.toast("?", true); return ""; }
    var folder = (P.dir ? P.dir + "/" : "") + P.name.replace(/\.[^.]+$/, "") + " files";
    var nm = await H.uniqueName(folder, H.folderSafe(f.name).replace(/\s+/g, " ") || "picture.jpg");
    await H.writeFile(folder + "/" + nm, f);
    return encodeURIComponent(P.name.replace(/\.[^.]+$/, "") + " files") + "/" + encodeURIComponent(nm);
  }
  async function replacePic() {
    var img = P.img; if (!img) return;
    var src = await uploadPic(); if (!src) return;
    snapshot();
    img.setAttribute("src", src); img.removeAttribute("srcset");
    markDirty();
  }
  async function svgText() {
    var d = doc(), b = P.sel; if (!b) return;
    var texts = P.svgt ? [P.svgt] : Array.prototype.slice.call(b.querySelectorAll("svg text")).filter(function (x) { return !x.querySelector("tspan") || true; });
    texts = texts.slice(0, 60);
    var h = '<p class="ed-hint">' + t("lead") + "</p>" + texts.map(function (x, i) { return '<label class="fld"><input name="s' + i + '" value="' + H.esc(x.textContent) + '"></label>'; }).join("");
    var r = await H.modal(t("svgHead"), h, [{ label: t("ok") }, { label: t("cancel"), ghost: true }]);
    if (r.i !== 0) return;
    snapshot();
    var changed = false;
    texts.forEach(function (x, i) {
      var v = r.values["s" + i]; if (v === undefined || v === x.textContent) return;
      if (x.children.length) { x.firstElementChild.textContent = v; Array.prototype.slice.call(x.children, 1).forEach(function (c) { c.textContent = ""; }); }
      else x.textContent = v;
      changed = true;
    });
    if (changed) markDirty(); else P.undo.pop();
  }

  // ------------------------------------------------------------------ undo, dirty, save
  function snapshot() { var c = container(); if (!c) return; P.undo.push(c.innerHTML); if (P.undo.length > 60) P.undo.shift(); var u = $("peUndo"); if (u) u.disabled = false; }
  function undo() {
    var c = container(); if (!c || !P.undo.length) return;
    c.innerHTML = P.undo.pop(); P.sel = null; P.img = null; P.svgt = null;
    clearCls("pe-sel"); Array.prototype.forEach.call(doc().querySelectorAll("[contenteditable]"), function (x) { x.removeAttribute("contenteditable"); });
    markDirty(); tools();
    $("peUndo").disabled = !P.undo.length;
  }
  function markDirty() { P.dirty = true; var s = $("peSave"); if (s) s.disabled = false; }
  function cleanHtml() {
    var d = doc().cloneNode(true);
    Array.prototype.forEach.call(d.querySelectorAll("[data-pe]"), function (x) { x.remove(); });
    Array.prototype.forEach.call(d.querySelectorAll("[contenteditable]"), function (x) { x.removeAttribute("contenteditable"); });
    ["pe-sel", "pe-hover", "pe-img", "pe-svgt"].forEach(function (c) { Array.prototype.forEach.call(d.querySelectorAll("." + c), function (x) { x.classList.remove(c); if (!x.getAttribute("class")) x.removeAttribute("class"); }); });
    if (P.htmlClass === null) d.documentElement.removeAttribute("class"); else d.documentElement.setAttribute("class", P.htmlClass);
    return P.doctype + "\n" + d.documentElement.outerHTML + "\n";
  }
  async function save() {
    if (!P || !P.dirty) return;
    var out = cleanHtml();
    try {
      var cur = await H.readText(P.path);
      if (cur !== P.orig) {
        var r = await H.modal("", "<p>" + H.esc(t("conflict")) + "</p>", [{ label: t("saveAnyway"), danger: true }, { label: t("cancel"), ghost: true }]);
        if (r.i !== 0) return;
      }
      await H.writeFile("site/backups/pages/" + P.name.replace(/\.[^.]+$/, "") + " " + H.stamp() + ".html", cur);
      await H.writeFile(P.path, out);
      P.orig = out; P.dirty = false; $("peSave").disabled = true;
      H.toast(t("saved"));
    } catch (e) { H.toast(t("failed") + " " + (e.message || e), true); }
  }
  async function close() {
    if (P && P.dirty) {
      var r = await H.modal("", "<p>" + H.esc(t("unsaved")) + "</p>", [{ label: t("leave"), danger: true }, { label: t("cancel"), ghost: true }]);
      if (r.i !== 0) return;
    }
    P = null; H.close();
  }
  window.COURSE_PAGE_EDITOR = { open: open, isOpen: function () { return !!P; }, _blockHtml: blockHtml, _clean: function () { return cleanHtml(); } };
})();
