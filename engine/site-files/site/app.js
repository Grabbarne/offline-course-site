/* Course site. Works offline from a folder, a file server or a USB stick.
   All content comes from site/course-list.js. No network calls.
   Languages: see site/languages.js (one or two, switched with the button top right). */
(function () {
  "use strict";

  var VIEWABLE = { pdf: 1, png: 1, jpg: 1, jpeg: 1, gif: 1, webp: 1, svg: 1, mp4: 1, webm: 1, txt: 1, html: 1, htm: 1 };

  // ---------- language ----------
  var LANGS = window.COURSE_LANGS, LANG = LANGS.current;
  function isL2() { return LANGS.isSecond(); }

  var UI = {
    sub: ["Course material"],
    search: ["Search files"],
    overview: ["Overview"],
    modules: ["Modules"],
    more: ["More"],
    interactive: ["Interactive"],
    homeLead: ["Course material for every module: slides, documents, interactive lessons, videos and calculators. Click a card to open it."],
    file: ["file"], files: ["files"], noFiles: ["No files yet"],
    hours: ["Planned hours"], h: ["h"],
    empty: ["No material has been added here yet."],
    emptyHint: ["To add a file, put it in the folder below and add a line for it in site/course-list.js. See README.txt."],
    folder: ["Folder"],
    newTab: ["New tab"], fullscreen: ["Full screen"],
    prev: ["Prev"], next: ["Next"],
    opensNewTab: ["Opens in a new tab"],
    needsNet: ["Needs internet"],
    download: ["Download the original file"],
    searchTitle: ["Search"], found: ["found"],
    listErr: ["Check site/course-list.js:"],
    only: ["only in English"],
    pages: ["Pages"],
    instr: ["Instructors only"],
    tagLink: ["LINK"], tagFolder: ["FOLDER"], folderFiles: ["files in this folder and its folders"],
    folderEmpty: ["This folder is empty."], folderNoIndex: ["The list of this folder is not ready yet. Open the Course editor and press \"Save and publish\"."],
    locBtn: ["Where is this file?"], locHead: ["This file opens in its own program"],
    locWhere: ["The browser cannot open this file itself. It is in this folder:"],
    locCopy: ["Copy folder path"], locCopied: ["Copied"], locClose: ["Close"], locDownload: ["Download a copy instead"],
    locSteps: ["Press the Windows key + E to open Explorer.|Click the address bar at the top, press Ctrl + V, then press Enter.|Double-click the file to open it."],
    locWeb: ["On the server, the file is in this folder of the course site:"],
    locOpening: ["Opening Explorer at the file..."], locOpened: ["Explorer is open at the file. Look at the taskbar if you don't see it."],
    locNoOpen: ["Explorer could not be opened from here. Copy the folder path instead."], locExplorer: ["Open in Explorer again"],
    folderFilter: ["Find a file in this folder"], open: ["Open"], up: ["Up"], folders: ["Folders"], tagPage: ["PAGE"], tagVideo: ["VIDEO"]
  };
  // words in the second language come from site/translations.js (ui: { key: "text" })
  function t(key) { return LANGS.tr("ui", key) || (UI[key] ? UI[key][0] : key); }

  // Group and heading names: write "Main ~ Second language" in the list, or put
  // common words once in site/translations.js (words: { "slides": "..." }).
  function word(s) {
    if (s.indexOf(" ~ ") >= 0) { var p = s.split(" ~ "); return isL2() ? p[1].trim() : p[0].trim(); }
    if (isL2()) { var w = LANGS.tr("words", s.toLowerCase()); if (w) return w; }
    return s;
  }

  // ---------- parse the list ----------
  function parse(text) {
    var sections = [], errors = [], cur = null, lastModule = null, lastItem = null, site = {};
    String(text || "").split(/\r?\n/).forEach(function (raw, i) {
      var line = raw.trim();
      if (!line || line.charAt(0) === "#") return;
      var sm = !cur && line.match(/^site-(title|title-l2|intro|intro-l2|mark|languages)\s*:\s*(.*)$/i);
      if (sm) { site[sm[1].toLowerCase()] = sm[2].trim(); return; }
      var head = line.match(/^(SECTION|MODULE|SUB)\s*:\s*(.+)$/i);
      if (head) {
        var kind = head[1].toLowerCase();
        var parts = head[2].split("|");
        var title = parts[0].trim(), heading = "";
        if (kind === "sub" && title.indexOf(">") >= 0) { heading = title.split(">")[0].trim(); title = title.split(">").slice(1).join(">").trim(); }
        var folder = (parts[1] || "").trim().replace(/^\/+|\/+$/g, "");
        cur = { kind: kind, title: title, heading: heading || "Pages", folder: folder, l2: "", about: "", aboutL2: "", hours: "", color: "", icon: "", instr: false, items: [], subs: [] };
        var num = title.match(/^(\d+)\s+(.*)$/);
        if (kind === "module" && num) { cur.num = num[1]; cur.name = num[2]; } else { cur.name = title; }
        if (kind === "sub") {
          if (!lastModule) { errors.push("Line " + (i + 1) + ": SUB must come after a MODULE or SECTION."); cur = null; return; }
          cur.parent = lastModule; lastModule.subs.push(cur);
          cur.id = lastModule.id + "--" + slug(title);
        } else {
          cur.id = slug((kind === "module" ? "m" : "s") + "-" + title);
          lastModule = cur;
        }
        sections.push(cur); lastItem = null;
        return;
      }
      var meta = line.match(/^(l2|about|about-l2|hours|color|icon|instructors)\s*:\s*(.*)$/i);
      if (meta && cur) {
        var k = meta[1].toLowerCase(), v = meta[2].trim();
        if (k === "about-l2") cur.aboutL2 = v; else if (k === "instructors") cur.instr = /^(yes|true|1|x)$/i.test(v); else cur[k] = v;
        return;
      }
      var instr = false;
      if (line.charAt(0) === "!") { instr = true; line = line.replace(/^!+\s*/, ""); }
      if (!cur) { errors.push("Line " + (i + 1) + " comes before any SECTION or MODULE line."); return; }
      var p = line.split("|").map(function (s) { return s.trim(); });
      // "L2 | file.pdf | original.pptx" = the second-language version of the line above
      if (/^l2$/i.test(p[0]) && p.length > 1) {
        if (!lastItem) { errors.push("Line " + (i + 1) + ": an L2 line must come right after the line of its main-language file."); return; }
        lastItem.l2Path = resolve(cur.folder, p[1]);
        lastItem.l2Name = baseName(p[1]);
        lastItem.l2Ext = ext(p[1]);
        lastItem.l2Original = p[2] ? resolve(cur.folder, p[2]) : "";
        lastItem.l2OrigExt = p[2] ? ext(p[2]) : "";
        return;
      }
      var group, file, original;
      if (p.length === 1) { group = "Files"; file = p[0]; } else { group = p[0] || "Files"; file = p[1]; original = p[2] || ""; }
      if (!file) { errors.push("Line " + (i + 1) + " has no file name."); return; }
      // "File.html ~ Title in the second language" gives a file a second-language title
      var l2Title = "";
      if (!/^[a-z]+:\/\//i.test(file) && file.indexOf(" ~ ") > 0) { l2Title = file.split(" ~ ")[1].trim(); file = file.split(" ~ ")[0].trim(); }
      var isLink = /^[a-z]+:\/\//i.test(file);
      if (!isLink && /\/$/.test(file)) {
        // "Group | Folder name/" = a whole folder that students can browse
        var fpath = resolve(cur.folder, file).replace(/\/+$/, "");
        lastItem = { instr: instr || !!(cur.instr || (cur.parent && cur.parent.instr)), group: group, path: fpath, original: "", folder: true,
          link: false, youtube: false, name: (l2Title ? fpath.split("/").pop() + " ~ " + l2Title : fpath.split("/").pop()), ext: "", origExt: "" };
        cur.items.push(lastItem);
        return;
      }
      var linkTitle = "";
      if (isLink) { linkTitle = original || ""; original = ""; }
      lastItem = {
        instr: instr || !!(cur.instr || (cur.parent && cur.parent.instr)),
        group: group, path: resolve(cur.folder, file), original: original ? resolve(cur.folder, original) : "",
        link: isLink, youtube: isLink && /(^|\.)(youtube\.com|youtu\.be)\//i.test(file.replace(/^[a-z]+:\/\//i, "")),
        name: isLink ? (linkTitle || file.replace(/^[a-z]+:\/\//i, "").split("/")[0]) : baseName(file) + (l2Title ? " ~ " + l2Title : ""),
        ext: isLink ? "" : ext(file), origExt: original ? ext(original) : ""
      };
      cur.items.push(lastItem);
    });
    return { sections: sections, errors: errors, site: site };
  }
  function resolve(folder, file) {
    if (/^[a-z]+:\/\//i.test(file)) return file;
    if (file.charAt(0) === "/") return file.replace(/^\/+/, "");
    return folder ? folder + "/" + file : file;
  }
  function baseName(f) { return f.split("/").pop().replace(/\.[^.]+$/, ""); }
  function ext(f) { var m = f.match(/\.([a-z0-9]+)$/i); return m ? m[1].toLowerCase() : ""; }
  function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "x"; }
  function href(path) { return /^[a-z]+:\/\//i.test(path) ? path : path.split("/").map(encodeURIComponent).join("/"); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  var data = parse(window.COURSE_LIST);
  var sections = data.sections;
  var tops = sections.filter(function (s) { return s.kind !== "sub"; });
  var modules = tops.filter(function (s) { return s.kind === "module"; });
  var others = tops.filter(function (s) { return s.kind === "section"; });

  // ---------- language-aware item fields ----------
  function L(it) {
    var two = isL2() && it.l2Path;
    return {
      path: two ? it.l2Path : it.path, name: two ? it.l2Name : word(it.name), ext: two ? it.l2Ext : it.ext,
      original: two ? it.l2Original : it.original, origExt: two ? it.l2OrigExt : it.origExt
    };
  }
  function secTitle(s) { return isL2() && s.l2 ? s.l2 : s.name; }
  function secAbout(s) { return isL2() && s.aboutL2 ? s.aboutL2 : s.about; }
  function hoursText(h) { return isL2() ? h.replace(/theory/g, LANGS.tr("words", "theory") || "theory").replace(/practice/g, LANGS.tr("words", "practice") || "practice") : h; }
  function total(s) { var n = s.items.length; s.subs.forEach(function (c) { n += total(c); }); return n; }
  // ---------- files the browser cannot open: show where they are instead of downloading ----------
  function locAttr(path) { return 'href="' + href(path) + '" data-loc="' + esc(path) + '"'; }
  function winFolder(path) {
    // the folder on disk / on the server share, when the site is opened as a folder (file://)
    if (location.protocol !== "file:") return null;
    try {
      var u = new URL(href(path), location.href), p = decodeURIComponent(u.pathname);
      p = p.replace(/\/[^\/]*$/, "");
      if (u.host) return "\\\\" + u.host + p.replace(/\//g, "\\");
      if (/^\/[a-z]:/i.test(p)) return p.slice(1).replace(/\//g, "\\");
      return p;
    } catch (e) { return null; }
  }
  function copyText(text, btn) {
    function done() { btn.textContent = t("locCopied") + " \u2713"; }
    function old() { var ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); done(); } catch (e) {} ta.remove(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, old); else old();
  }
  // the full folder of a file: from the address of the page (opened as a folder), or from
  // site/site-path.js, which the Course editor writes into every copy of the site
  function fullFolder(path) {
    var w = winFolder(path); if (w) return w;
    var base = window.COURSE_SITE_PATH; if (!base) return null;
    var sep = base.indexOf("\\") >= 0 ? "\\" : "/", dirs = path.split("/").slice(0, -1);
    return base.replace(/[\\\/]+$/, "") + (dirs.length ? sep + dirs.join(sep) : "");
  }
  function showLoc(path) {
    var name = path.split("/").pop(), win = fullFolder(path), rel = path.split("/").slice(0, -1).join(" \u203a ");
    var ed = window.EDITOR_SERVER && window.EDITOR_SERVER.token;
    var box = document.createElement("div"); box.className = "locwrap";
    box.innerHTML = '<div class="locbox" role="dialog" aria-modal="true"><h2>' + esc(t("locHead")) + '</h2><p class="locname">' + esc(name) + "</p>" +
      (ed ? '<p class="locmsg" data-msg>' + esc(t("locOpening")) + "</p>" : "") +
      (win ? "<p>" + esc(t("locWhere")) + '</p><div class="locpath"><code>' + esc(win) + '</code><button class="btn" data-copy>' + esc(t("locCopy")) + "</button></div>" +
        (ed ? "" : "<ol>" + t("locSteps").split("|").map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol>")
        : "<p>" + esc(t("locWeb")) + '</p><div class="locpath"><code>' + esc(rel || "/") + "</code></div>") +
      '<div class="locacts">' + (ed ? '<button class="btn ghost" data-reveal>' + esc(t("locExplorer")) + "</button>" : "") +
      '<a class="btn ghost" href="' + href(path) + '" download>' + esc(t("locDownload")) + '</a><button class="btn" data-close>' + esc(t("locClose")) + "</button></div></div>";
    function close() { box.remove(); document.removeEventListener("keydown", onKey); }
    function onKey(e) { if (e.key === "Escape") close(); }
    // opened from the Course editor: the editor program can open Explorer at the file
    function reveal() {
      var m = box.querySelector("[data-msg]");
      fetch("/api/reveal", { method: "POST", headers: { "X-Editor-Token": ed }, body: JSON.stringify({ path: path }) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); if (m) m.textContent = t("locOpened"); })
        .catch(function () { if (m) m.textContent = t("locNoOpen"); });
    }
    box.addEventListener("click", function (e) {
      if (e.target === box || e.target.hasAttribute("data-close")) close();
      else if (e.target.hasAttribute("data-copy")) copyText(win, e.target);
      else if (e.target.hasAttribute("data-reveal")) reveal();
    });
    document.addEventListener("keydown", onKey);
    document.body.appendChild(box);
    if (ed) reveal();
    var b = box.querySelector("[data-copy]") || box.querySelector("[data-close]"); if (b) b.focus();
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[data-loc]");
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); showLoc(a.getAttribute("data-loc"));
  });
  function viewable(it) { return !it.link && !it.folder && !!VIEWABLE[L(it).ext]; }
  function withLang(path, e) { return /^html?$/.test(e) ? href(path) + "?lang=" + LANG : href(path); }

  var $main = document.getElementById("main"), $side = document.getElementById("sidebar"), $search = document.getElementById("search");

  function fileIcon(it) {
    if (it.youtube) return '<span class="ficon yt">YT</span>';
    if (it.link) return '<span class="ficon web">' + t("tagLink") + '</span>';
    if (it.folder) return '<span class="ficon fold">' + t("tagFolder") + "</span>";
    var e = L(it).ext;
    if (e === "html" || e === "htm") return '<span class="ficon web">' + t("tagPage") + "</span>";
    if (e === "mp4" || e === "webm") return '<span class="ficon vid">' + t("tagVideo") + "</span>";
    var cls = e === "pdf" ? "pdf" : /pptx?|key|odp/.test(e) ? "ppt" : /docx?|odt|md|txt/.test(e) ? "doc" : /xlsx?|ods|csv/.test(e) ? "xls" : "other";
    return '<span class="ficon ' + cls + '">' + esc((e || "file").toUpperCase().slice(0, 4)) + "</span>";
  }
  function badges(it) {
    var b = it.link ? '<span class="tag net">' + t("needsNet") + "</span>" : "";
    if (it.instr) b += '<span class="tag instr">' + t("instr") + "</span>";
    return b;
  }
  function find(id) { for (var i = 0; i < sections.length; i++) if (sections[i].id === id) return sections[i]; return null; }

  // ---------- chrome ----------
  function applyChrome() {
    document.documentElement.lang = LANG;
    document.getElementById("brandSub").textContent = t("sub");
    var st = data.site || {}, bt = document.querySelector(".brand-text");
    if (bt && (st.title || st["title-l2"])) bt.firstChild.textContent = ((isL2() && st["title-l2"]) || st.title) + " ";
    $search.placeholder = t("search");
    document.title = ((isL2() && st["title-l2"]) || st.title || "Course") + "";
    var mk = document.getElementById("brandMark");
    if (mk) mk.textContent = st.mark || ((st.title || "Course").match(/[A-Za-z0-9\u00C0-\uFFFF]+/g) || ["C"]).slice(0, 3).map(function (w) { return w.charAt(0).toUpperCase(); }).join("");
  }
  LANGS.fillSwitch(document.getElementById("langSwitch"), function (code) {
    LANG = code; applyChrome(); buildSidebar(); route();
  });

  // ---------- sidebar ----------
  function navLink(s, sub) {
    var n = total(s);
    return '<a class="nav-item' + (sub ? " nav-sub" : "") + '" data-id="' + s.id + '" href="#/' + s.id + '">' +
      (s.icon ? '<span class="num icon"' + colStyle(s) + ">" + esc(s.icon) + "</span>" : s.num ? '<span class="num"' + colStyle(s) + ">" + esc(s.num) + "</span>" : '<span class="num dot"></span>') +
      '<span class="nav-name">' + esc(secTitle(s)) + "</span>" +
      '<span class="count' + (n ? "" : " zero") + '">' + n + "</span></a>";
  }
  function colStyle(s) { return s.color && /^#[0-9a-f]{3,8}$/i.test(s.color) ? ' style="background:' + s.color + ';color:#fff"' : ""; }
  function navBlock(s) {
    var h = navLink(s, false);
    if (s.subs.length) {
      h += '<div class="nav-children" data-parent="' + s.id + '">';
      s.subs.forEach(function (c) { h += navLink(c, true); });
      h += "</div>";
    }
    return h;
  }
  function buildSidebar() {
    var first = others.filter(function (s) { return /course plan/i.test(s.title); });
    var rest = others.filter(function (s) { return first.indexOf(s) < 0; });
    var h = '<a class="nav-item home" data-id="" href="#/"><span class="num dot"></span><span class="nav-name">' + t("overview") + "</span></a>";
    first.forEach(function (s) { h += navBlock(s); });
    if (modules.length) { h += '<div class="nav-head">' + t("modules") + "</div>"; modules.forEach(function (s) { h += navBlock(s); }); }
    if (rest.length) { h += '<div class="nav-head">' + t("more") + "</div>"; rest.forEach(function (s) { h += navBlock(s); }); }
    $side.innerHTML = h;
  }
  function markNav(id) {
    var s = id ? find(id) : null, open = s ? (s.parent ? s.parent.id : s.id) : "";
    Array.prototype.forEach.call($side.querySelectorAll(".nav-item"), function (a) { a.classList.toggle("active", a.getAttribute("data-id") === id); });
    Array.prototype.forEach.call($side.querySelectorAll(".nav-children"), function (c) { c.classList.toggle("open", c.getAttribute("data-parent") === open); });
  }

  // ---------- views ----------
  function fileRow(s, it, idx) {
    var f = L(it);
    if (it.link) {
      return '<div class="file"><a class="file-main" href="' + esc(it.path) + '" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">' + fileIcon(it) +
        '<span class="file-name">' + esc(f.name) + badges(it) + '</span></a><span class="file-actions"><span class="small-note">' + t("opensNewTab") + "</span></span></div>";
    }
    if (it.folder) {
      var fl = folderList(it), cnt = fl ? fl.length : 0;
      return '<div class="file"><a class="file-main" href="#/' + s.id + "/" + idx + '">' + fileIcon(it) +
        '<span class="file-name">' + esc(f.name) + badges(it) + '</span></a><span class="file-actions"><span class="small-note">' + cnt + " " + t("files") + "</span></span></div>";
    }
    var canView = viewable(it);
    return '<div class="file"><a class="file-main" ' + (canView ? 'href="#/' + s.id + "/" + idx + '"' : locAttr(f.path)) + ">" + fileIcon(it) +
      '<span class="file-name">' + esc(f.name) + badges(it) + "</span></a><span class=\"file-actions\">" +
      (canView ? '<a class="btn ghost" href="' + withLang(f.path, f.ext) + '" target="_blank" rel="noopener">' + t("newTab") + "</a>" : "") +
      (f.original ? '<a class="btn ghost" ' + locAttr(f.original) + ' title="' + t("locBtn") + '">' + esc(f.origExt.toUpperCase()) + " &#128193;</a>" : "") +
      "</span></div>";
  }
  function groupsOf(items) {
    var order = [], map = {};
    items.forEach(function (it, idx) { if (!map[it.group]) { map[it.group] = []; order.push(it.group); } map[it.group].push({ it: it, idx: idx }); });
    return order.map(function (g) { return { name: g, list: map[g] }; });
  }

  function viewHome() {
    var st = data.site || {}, ttl = (isL2() && st["title-l2"]) || st.title || "Course", intro = (isL2() && st["intro-l2"]) || st.intro || t("homeLead");
    var h = '<section class="hero"><h1>' + esc(ttl) + '</h1><p class="lead">' + esc(intro).replace(/\\n/g, "<br>") + "</p></section>";
    if (data.errors.length) h += '<div class="warn"><strong>' + t("listErr") + "</strong><br>" + data.errors.map(esc).join("<br>") + "</div>";
    var quick = others.filter(function (s) { return total(s); });
    if (quick.length) {
      h += '<div class="quick">';
      quick.forEach(function (s) { h += '<a class="chip" href="#/' + s.id + '">' + esc(secTitle(s)) + " <span>" + total(s) + "</span></a>"; });
      h += "</div>";
    }
    var web = [], seen = {};
    sections.forEach(function (s) {
      s.items.forEach(function (it, idx) {
        if (/^html?$/.test(it.ext) && !seen[it.path]) { seen[it.path] = 1; web.push({ s: s, it: it, idx: idx }); }
      });
    });
    if (web.length) {
      h += '<h2 class="h2">' + t("interactive") + '</h2><div class="cards web-cards">';
      web.forEach(function (x) {
        var where = x.s.parent ? secTitle(x.s.parent) + " › " + secTitle(x.s) : (x.s.num ? x.s.num + " " : "") + secTitle(x.s);
        h += '<a class="card" href="#/' + x.s.id + "/" + x.idx + '"><div class="card-body"><div class="card-kind">' + esc(word(x.it.group)) + '</div><div class="card-title">' + esc(L(x.it).name) + '</div><div class="card-meta">' + esc(where) + "</div></div></a>";
      });
      h += "</div>";
    }
    h += '<h2 class="h2">' + t("modules") + '</h2><div class="cards">';
    modules.forEach(function (s) {
      var n = total(s);
      h += '<a class="card" href="#/' + s.id + '"' + (s.color ? ' style="border-left:5px solid ' + esc(s.color) + '"' : "") + '><div class="card-num"' + (s.color ? ' style="color:' + esc(s.color) + '"' : "") + ">" + esc(s.icon || s.num || "") + '</div><div class="card-body"><div class="card-title">' + esc(secTitle(s)) + (s.instr ? ' <span class="tag instr">' + t("instr") + "</span>" : "") + "</div>" +
        '<div class="card-meta">' + (n ? n + " " + (n === 1 ? t("file") : t("files")) : t("noFiles")) + (s.hours ? " · " + esc(hoursText(s.hours)) + " " + t("h") : "") + "</div></div></a>";
    });
    h += "</div>";
    $main.innerHTML = h;
    markNav("");
  }

  function viewSection(s) {
    var crumbs = '<a href="#/">' + t("overview") + "</a>" + (s.parent ? ' › <a href="#/' + s.parent.id + '">' + esc((s.parent.num ? s.parent.num + " " : "") + secTitle(s.parent)) + "</a>" : "");
    var h = '<div class="crumbs">' + crumbs + '</div><header class="sec-head">' + (s.num ? '<div class="big-num"' + colStyle(s) + ">" + esc(s.num) + "</div>" : "") +
      "<div><h1>" + (s.icon ? esc(s.icon) + " " : "") + esc(secTitle(s)) + (s.instr || (s.parent && s.parent.instr) ? ' <span class="tag instr">' + t("instr") + "</span>" : "") + "</h1>" + (secAbout(s) ? '<p class="about">' + esc(secAbout(s)) + "</p>" : "") +
      (s.hours ? '<p class="hours">' + t("hours") + ": " + esc(hoursText(s.hours)) + "</p>" : "") + "</div></header>";
    // sub-page buttons, grouped by heading
    if (s.subs.length) {
      var heads = [], byHead = {};
      s.subs.forEach(function (c) { if (!byHead[c.heading]) { byHead[c.heading] = []; heads.push(c.heading); } byHead[c.heading].push(c); });
      heads.forEach(function (hd) {
        h += '<h2 class="group">' + esc(word(hd === "Pages" ? t("pages") : hd)) + '</h2><div class="subcards">';
        byHead[hd].forEach(function (c) {
          var n = total(c);
          h += '<a class="subcard" href="#/' + c.id + '"><span class="subcard-title">' + esc(secTitle(c)) + "</span>" +
            (secAbout(c) ? '<span class="subcard-about">' + esc(secAbout(c)) + "</span>" : "") +
            '<span class="subcard-meta">' + (n ? n + " " + (n === 1 ? t("file") : t("files")) : t("noFiles")) + "</span></a>";
        });
        h += "</div>";
      });
    }
    if (!s.items.length && !s.subs.length) {
      h += '<div class="empty"><p>' + t("empty") + '</p><p class="hint">' + t("emptyHint") + "<br>" + t("folder") + ": <code>" + esc(s.folder) + "</code></p></div>";
    }
    groupsOf(s.items).forEach(function (g) {
      h += '<h2 class="group">' + esc(word(g.name)) + '</h2><div class="files">';
      g.list.forEach(function (x) { h += fileRow(s, x.it, x.idx); });
      h += "</div>";
    });
    $main.innerHTML = h;
    markNav(s.id);
  }

  // ---------- folder browser (folders put on the site as one line) ----------
  function folderList(it) { var F = window.COURSE_FOLDERS; return F && F[it.path] ? F[it.path] : null; }
  function sizeText(n) { return n < 1024 ? n + " B" : n < 1048576 ? Math.round(n / 1024) + " KB" : (n / 1048576).toFixed(1) + " MB"; }
  function fileLink(full, name, extra) {
    var e = ext(name), canView = !!VIEWABLE[e];
    var p = withLang(full, e);
    return '<a class="file-main" ' + (canView ? 'href="' + p + '" target="_blank" rel="noopener"' : locAttr(full)) + ">" +
      '<span class="ficon ' + (e === "pdf" ? "pdf" : /pptx?|key|odp/.test(e) ? "ppt" : /docx?|odt|md|txt/.test(e) ? "doc" : /xlsx?|ods|csv/.test(e) ? "xls" : /html?/.test(e) ? "web" : /mp4|webm/.test(e) ? "vid" : "other") + '">' +
      esc((e || "file").toUpperCase().slice(0, 4)) + "</span>" + '<span class="file-name">' + esc(name) + (extra || "") + "</span></a>";
  }
  function viewFolder(s, idx, sub, filter) {
    var it = s.items[idx], list = folderList(it), f = L(it);
    sub = (sub || "").replace(/^\/+|\/+$/g, "");
    var base = "#/" + s.id + "/" + idx;
    var crumbs = '<a href="#/' + s.id + '">' + esc((s.num ? s.num + " " : "") + secTitle(s)) + "</a> › " +
      (sub ? '<a href="' + base + '">' + esc(f.name) + "</a>" : "<b>" + esc(f.name) + "</b>");
    var acc = "";
    sub.split("/").filter(Boolean).forEach(function (part, i, arr) {
      acc += (acc ? "/" : "") + part;
      crumbs += " › " + (i === arr.length - 1 ? "<b>" + esc(part) + "</b>" : '<a href="' + base + "/" + encodeURIComponent(acc).replace(/%2F/g, "/") + '">' + esc(part) + "</a>");
    });
    var h = '<div class="crumbs">' + crumbs + '</div><h1><span class="ficon fold">' + t("tagFolder") + "</span> " + esc(sub ? sub.split("/").pop() : f.name) + badges(it) + "</h1>";
    if (!list) { $main.innerHTML = h + '<div class="empty"><p>' + t("folderNoIndex") + "</p></div>"; markNav(s.id); return; }
    h += '<p class="about">' + list.length + " " + t("folderFiles") + '</p><div class="folder-filter"><input id="folderQ" type="search" placeholder="' + esc(t("folderFilter")) + '" value="' + esc(filter || "") + '"></div><div id="folderBody"></div>';
    $main.innerHTML = h;
    function body(q) {
      var out = "", pre = sub ? sub + "/" : "";
      if (q) {
        var words = q.toLowerCase().split(/\s+/).filter(Boolean), hits = list.filter(function (x) { var l = x[0].toLowerCase(); return x[0].indexOf(pre) === 0 && words.every(function (w) { return l.indexOf(w) >= 0; }); });
        out += '<p class="about">' + hits.length + " " + t("found") + '</p><div class="files">';
        hits.slice(0, 500).forEach(function (x) {
          var rel = x[0].slice(pre.length), dir = rel.indexOf("/") >= 0 ? rel.slice(0, rel.lastIndexOf("/")) : "";
          out += '<div class="file">' + fileLink(it.path + "/" + x[0], rel.split("/").pop(), dir ? ' <span class="small-note">' + esc(dir) + "</span>" : "") + '<span class="file-actions"><span class="small-note">' + sizeText(x[1]) + "</span></span></div>";
        });
        return out + "</div>";
      }
      var dirs = {}, files = [];
      list.forEach(function (x) {
        if (x[0].indexOf(pre) !== 0) return;
        var rest = x[0].slice(pre.length), i = rest.indexOf("/");
        if (i >= 0) { var d = rest.slice(0, i); dirs[d] = (dirs[d] || 0) + 1; } else files.push(x);
      });
      var dn = Object.keys(dirs).sort(function (a, b) { return a.localeCompare(b, undefined, { numeric: true }); });
      if (!dn.length && !files.length) return '<div class="empty"><p>' + t("folderEmpty") + "</p></div>";
      if (dn.length) {
        out += '<div class="files">';
        dn.forEach(function (d) {
          out += '<div class="file"><a class="file-main" href="' + base + "/" + encodeURIComponent(pre + d).replace(/%2F/g, "/") + '"><span class="ficon fold">' + t("tagFolder") + '</span><span class="file-name">' + esc(d) + '</span></a><span class="file-actions"><span class="small-note">' + dirs[d] + " " + t("files") + "</span></span></div>";
        });
        out += "</div>";
      }
      if (files.length) {
        out += '<div class="files">';
        files.sort(function (a, b) { return a[0].localeCompare(b[0], undefined, { numeric: true }); }).forEach(function (x) {
          out += '<div class="file">' + fileLink(it.path + "/" + x[0], x[0].slice(pre.length)) + '<span class="file-actions"><span class="small-note">' + sizeText(x[1]) + "</span></span></div>";
        });
        out += "</div>";
      }
      return out;
    }
    var fb = document.getElementById("folderBody"), q = document.getElementById("folderQ"), tm;
    fb.innerHTML = body(filter);
    q.addEventListener("input", function () { clearTimeout(tm); tm = setTimeout(function () { fb.innerHTML = body(q.value.trim()); }, 120); });
    markNav(s.id);
  }

  function viewFile(s, idx) {
    var it = s.items[idx];
    if (!it || it.link || !viewable(it)) return viewSection(s);
    var f = L(it);
    var list = [];
    s.items.forEach(function (x, i) { if (viewable(x)) list.push(i); });
    var pos = list.indexOf(idx), prev = pos > 0 ? list[pos - 1] : null, next = pos >= 0 && pos < list.length - 1 ? list[pos + 1] : null;
    var src = withLang(f.path, f.ext), body;
    if (/^(png|jpe?g|gif|webp|svg)$/.test(f.ext)) body = '<div class="imgwrap"><img src="' + src + '" alt="' + esc(f.name) + '"></div>';
    else if (/^(mp4|webm)$/.test(f.ext)) body = '<video src="' + src + '" controls preload="metadata"></video>';
    else body = '<iframe src="' + src + '" title="' + esc(f.name) + '"' + (/^html?$/.test(f.ext) ? ' class="web"' : "") + "></iframe>";
    $main.innerHTML = '<div class="viewer"><div class="vbar">' +
      '<a class="btn" href="#/' + s.id + '">&#8592; ' + esc((s.num ? s.num + " " : "") + secTitle(s)) + "</a>" +
      '<div class="vtitle">' + fileIcon(it) + "<span>" + esc(f.name) + "</span>" + badges(it) + "</div>" +
      '<div class="vactions">' +
      (prev !== null ? '<a class="btn ghost" href="#/' + s.id + "/" + prev + '">&#8249; ' + t("prev") + "</a>" : "") +
      (next !== null ? '<a class="btn ghost" href="#/' + s.id + "/" + next + '">' + t("next") + " &#8250;</a>" : "") +
      '<button class="btn" id="fsBtn">' + t("fullscreen") + "</button>" +
      '<a class="btn ghost" href="' + src + '" target="_blank" rel="noopener">' + t("newTab") + "</a>" +
      (f.original ? '<a class="btn ghost" ' + locAttr(f.original) + ' title="' + t("locBtn") + '">' + esc(f.origExt.toUpperCase()) + " &#128193;</a>" : "") +
      '</div></div><div class="vframe" id="vframe">' + body + "</div></div>";
    document.getElementById("fsBtn").onclick = function () {
      var el = document.getElementById("vframe"), fn = el.requestFullscreen || el.webkitRequestFullscreen;
      if (fn) fn.call(el); else window.open(src, "_blank");
    };
    markNav(s.id);
    document.body.classList.add("viewing");
  }

  function viewSearch(q) {
    var words = q.toLowerCase().split(/\s+/).filter(Boolean), hits = [], fhits = [];
    sections.forEach(function (s) {
      s.items.forEach(function (it, idx) {
        var hay = (it.name + " " + (it.l2Name || "") + " " + it.group + " " + word(it.group) + " " + s.title + " " + s.l2 + (s.parent ? " " + s.parent.title + " " + s.parent.l2 : "")).toLowerCase();
        if (words.every(function (w) { return hay.indexOf(w) >= 0; })) hits.push({ s: s, it: it, idx: idx });
        var fl = it.folder && folderList(it);
        if (fl) fl.forEach(function (x) { var l = x[0].toLowerCase(); if (fhits.length < 300 && words.every(function (w) { return l.indexOf(w) >= 0; })) fhits.push({ s: s, it: it, x: x }); });
      });
    });
    var h = "<h1>" + t("searchTitle") + ": " + esc(q) + '</h1><p class="about">' + hits.length + " " + t("found") + '</p><div class="files">';
    hits.forEach(function (x) {
      h += '<div class="hit-where">' + esc((x.s.parent ? secTitle(x.s.parent) + " › " : "") + secTitle(x.s)) + " · " + esc(word(x.it.group)) + "</div>" + fileRow(x.s, x.it, x.idx);
    });
    h += "</div>";
    if (fhits.length) {
      h += '<h2 class="group">' + t("folders") + " (" + fhits.length + (fhits.length >= 300 ? "+" : "") + ')</h2><div class="files">';
      fhits.forEach(function (y) {
        var rel = y.x[0], dir = rel.indexOf("/") >= 0 ? rel.slice(0, rel.lastIndexOf("/")) : "";
        h += '<div class="hit-where">' + esc(secTitle(y.s)) + " · " + esc(L(y.it).name) + (dir ? " / " + esc(dir) : "") + "</div>" +
          '<div class="file">' + fileLink(y.it.path + "/" + rel, rel.split("/").pop()) + '<span class="file-actions"><span class="small-note">' + sizeText(y.x[1]) + "</span></span></div>";
      });
      h += "</div>";
    }
    $main.innerHTML = h;
    markNav(null);
  }

  // ---------- routing ----------
  function route() {
    document.body.classList.remove("viewing", "menu-open");
    var q = $search.value.trim();
    if (q) { viewSearch(q); return; }
    var hash = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
    var parts = hash.split("/"), s = parts[0] ? find(parts[0]) : null;
    if (!s) viewHome();
    else if (parts.length > 1 && parts[1] !== "" && s.items[parseInt(parts[1], 10)] && s.items[parseInt(parts[1], 10)].folder) viewFolder(s, parseInt(parts[1], 10), parts.slice(2).join("/"));
    else if (parts.length > 1 && parts[1] !== "") viewFile(s, parseInt(parts[1], 10));
    else viewSection(s);
    $main.scrollTop = 0; window.scrollTo(0, 0);
  }
  var timer;
  $search.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(route, 120); });
  $search.addEventListener("keydown", function (e) { if (e.key === "Escape") { $search.value = ""; route(); } });
  document.getElementById("menuBtn").onclick = function () { document.body.classList.toggle("menu-open"); };
  window.addEventListener("hashchange", function () { $search.value = ""; route(); });

  applyChrome();
  buildSidebar();
  route();
})();
