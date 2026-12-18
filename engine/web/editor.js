/* Course site - content editor (runs inside the Course Site Editor program).
   Edits site/course-list.js and the pages in the Site folder. Works offline. No network calls.
   Older code paths (browser-only mode without the program: folder upload, zip download,
   password) are kept for compatibility; the program never uses the password. */
(function () {
  "use strict";
  var SERVER = window.EDITOR_SERVER || null;   // set when the editor runs inside the Course Site Editor program

  // ---------------------------------------------------------------- language
  // The site's languages (site-languages: line in course-list.js, see site/languages.js).
  // The editor's own words are English.
  var LANGS = window.COURSE_LANGS || { list: [{ code: "en", name: "English", label: "EN" }], first: { code: "en", name: "English", label: "EN" }, second: null, current: "en", isSecond: function () { return false; }, tr: function () { return ""; }, load: function () { return this; }, set: function () {}, fillSwitch: function (el) { if (el) el.style.display = "none"; } };
  var LANG = LANGS.current;
  function isL2() { return LANGS.isSecond(); }
  function L1() { return LANGS.first; }
  function L2() { return LANGS.second || { code: "xx", name: "second language", label: "L2" }; }
  var UI = {
    reopen: ["Open again"],
    reading: ["Reading the files:"],
    opened: ["Opened"],
    filesWord: ["files"],
    applied: ["Changes that are already in the Site folder were cleared"],
    zip: ["Download changes"],
    zipping: ["Making the zip..."],
    noChanges: ["There are no changes to download."],
    zipHead: ["Put the changes on the site"],
    zipSteps: ["<li>Open your <b>Downloads</b> folder. Right-click the new <b>Site changes ... .zip</b> and choose <b>Extract All</b>.</li><li>Press <b>Browse</b>, choose this editor's <b>Site</b> folder and press <b>Extract</b>. If Windows asks, choose <b>Replace the files</b>.</li><li>Press <b>Open again</b> (top left) and pick the Site folder again. The editor then clears the changes that are now in the Site folder.</li><li>Copy the Site folder to the students' folder (see HOW TO USE THE EDITOR.txt).</li>"],
    waiting: ["{n} changed files are saved in this editor but NOT in the Site folder yet. Press \"Download changes\" and unzip it into the Site folder."],
    waitingZipped: ["{n} changed files were downloaded as a zip. After you unzip it into the Site folder, press \"Open again\" so the editor can clear them."],
    forget: ["Throw away changes"],
    forgetQ: ["Throw away all changes that are saved in this editor and not yet in the Site folder? This cannot be undone."],
    keepFailed: ["Could not keep the change in this browser:"],
    title: ["Course editor"],
    kModule: ["Module"], kSub: ["Sub-page"], kSection: ["Section"],
    loginHead: ["Instructor login"],
    loginLead: ["Only instructors can change the course site. Enter the instructor password."],
    password: ["Password"], login: ["Log in"], wrongPw: ["Wrong password."],
    logout: ["Log out"], openSite: ["Open the site"],
    notConnected: ["The Site folder is not open"],
    connected: ["Site folder"],
    connect: ["Open the Site folder"],
    reconnect: ["Reconnect to"],
    connectHelp: ["Press the button, go to this editor's folder, click the folder named Site once and press Upload. Edge then asks \"Upload all files?\": press Upload. Nothing is sent anywhere, the editor only reads the files on this PC."],
    noFsApi: ["This browser cannot save into a folder from this address. Make your changes, press \"Download course-list.js\" and copy that file into the site's \"site\" folder (replace the old one). See EDITOR HOW-TO.txt."],
    wrongFolder: ["That folder has no site\\course-list.js. Choose the folder named Site (it holds index.html)."],
    save: ["Save changes"], saved: ["Saved. Press F5 on the site to see it."],
    nothing: ["No unsaved changes"], unsaved: ["Unsaved changes"],
    download: ["Download course-list.js"],
    downloaded: ["Downloaded. Copy course-list.js into the site's \"site\" folder and replace the old file."],
    conflictHead: ["Someone else saved changes"],
    conflictText: ["The file list in the Site folder is different from the one you started with. If you save now, the other version is replaced (a backup goes into site\\backups)."],
    loadTheirs: ["Load their version (lose mine)"],
    saveMine: ["Save mine anyway"],
    cancel: ["Cancel"], ok: ["OK"], done: ["Done"], del: ["Remove"],
    pages: ["Pages"], modules: ["Modules"], sections: ["Sections"],
    addModule: ["+ Module"], addSection: ["+ Section"], addSub: ["+ Sub-page"],
    titleEn: ["Title ({L1})"], titleL2: ["Title ({L2})"],
    moduleTitleHint: ["Start with the module number, e.g. 12 Extra topic"],
    aboutEn: ["Description ({L1})"], aboutL2: ["Description ({L2})"],
    hours: ["Planned hours"], hoursHint: ["e.g. 4 theory, 8 practice"],
    folder: ["Folder"], headingEn: ["Button heading ({L1})"], headingL2: ["Button heading ({L2})"],
    moveUp: ["Move up"], moveDown: ["Move down"], removePage: ["Remove this page"],
    materials: ["Material on this page"], noItems: ["Nothing listed here yet."],
    subPages: ["Sub-pages"],
    edit: ["Edit"], hide: ["Hide"], show: ["Show"], hidden: ["Hidden"],
    notFound: ["File not found"], l2Version: ["{L2} version"],
    group: ["Group ({L1})"], groupL2: ["Group ({L2}, optional)"],
    groupHint: ["Slides, Reading, Video, Lesson, References...", "Slides, Reading, Video, Lesson, References..."],
    autoL2: ["automatic:"],
    file: ["File"], fileHint: ["File name in this page's folder. Start with / to use a file from another folder."],
    fileTitleL2: ["Title in {L2} (optional)"],
    fileTitleNote: ["In {L1} the file name is shown as the title."],
    original: ["Original to download (optional)"],
    originalHint: ["e.g. the .pptx or .docx of the PDF above"],
    l2File: ["{L2} version of the file (optional)"],
    l2FileHint: ["Shown instead of the file above when the site is in {L2}"],
    l2Original: ["{L2} original to download (optional)"],
    url: ["Web address"], linkTitle: ["Link title ({L1})"], linkTitleL2: ["Link title ({L2}, optional)"],
    upload: ["Upload..."], browse: ["Pick"],
    addHead: ["Add material"], groupForNew: ["Group for new files (remembered for this page)"],
    pickHelp: ["Tick to change the group of several files at once"], pickGrpHelp: ["Click to tick every file in this group"],
    pickAll: ["Tick all"], pickNone: ["Untick all"], pickedN: ["{n} ticked."], pickTip: ["Tick files (or click a group name) to put them in another group in one go."],
    pickRemove: ["Remove ticked from the list"], pickRemoveQ: ["Take {n} ticked lines off this page? The files themselves stay in the folder."],
    pickRemoved: ["{n} lines removed (the files are still in the folder). Press \"Save changes\"."],
    pickFold: ["Show as folders"], pickFoldNone: ["None of the ticked files is inside a sub-folder."],
    pickFolded: ["{n} file lines became {d} folder lines. Press \"Save changes\"."],
    pickIntoDir: ["Move into a folder..."], dirName: ["Folder name"], dirExists: ["a file with that name is already in the folder"],
    pickIntoHelp: ["The ticked files are moved into this folder (it is made if it is not there yet). On the site the folder is one line that students can open and browse."],
    pickIntoDone: ["{n} files moved into {d}."],
    newDir: ["New folder..."], newDirHelp: ["Makes an empty folder in this page's folder and adds it as one line. Then drop files on the page, or tick files and use \"Move into a folder...\"."],
    newDirDone: ["Folder {d} made. Press \"Save changes\"."],
    reveal: ["Show in folder"], revealHelp: ["Opens Explorer at this file"], revealDone: ["Explorer opens at the file (look at the taskbar if you don't see it)."],
    busySave: ["Saving... please wait"], busyPub: ["Publishing: copying the site to the students' folder... please wait"],
    busyWait: ["Still working on the last click. Please wait until the bar at the top is gone."],
    pickTo: ["Put in group"], pickSet: ["Move to group"], pickEmpty: ["Type or choose a group first."], pickDone: ["{n} files are now in {g}. Press \"Save changes\"."],
    uploadFiles: ["Upload files from this PC"],
    uploadNote: ["The files are added to this page's folder (they go into the Site folder with \"Download changes\"):"],
    uploadOffline: ["The Site folder is not open: the lines are added, but copy the files into this folder yourself:"],
    addLink: ["Add a web link"], addByName: ["Add a file by name"],
    unlisted: ["Files in this folder that are not on the site yet"],
    noUnlisted: ["All files in this folder are listed."],
    add: ["Add"], exists: ["A file with this name is already in the folder. Replace it?"],
    replace: ["Replace"], keepBoth: ["Keep both (rename new)"],
    copying: ["Copying"], copied: ["Added"],
    confirmRemoveItem: ["Remove this line from the site? The file itself stays in the folder."],
    confirmRemovePage: ["Remove this page and everything listed on it from the site? The files stay in the folder."],
    newModule: ["New module"], newSection: ["New section"], newSub: ["New sub-page"],
    create: ["Create"], folderMade: ["Folder created"],
    settings: ["Change password"], newPw: ["New password"], newPw2: ["New password again"],
    pwMismatch: ["The passwords are not the same."], pwShort: ["Use at least 6 characters."],
    pwSaved: ["Password changed. It works on the site after \"Download changes\" and unzipping."],
    pwDownloaded: ["Not connected: editor-config.js was downloaded. Copy it into the site's \"site\" folder."],
    defaultPw: ["This site still uses the starting password. Change it now (top right: Change password)."],
    leaveWarn: ["You have unsaved changes."],
    notes: ["Notes in the list file"],
    errBacktick: ["The character ` cannot be used and was replaced."],
    linkLabel: ["Link"], fileLabel: ["File"],
    hiddenHelp: ["Hidden lines stay in the list but students do not see them."],
    saveFailed: ["Saving failed:"], loadedFrom: ["Loaded from"],
    needLink: ["Enter a web address that starts with http:// or https://"],
    needFile: ["Enter a file name."], needTitle: ["Enter a title."],
    notYet: ["Not saved yet. Press \"Save changes\" (top right)."],
    notYetDl: ["Not on the site yet. Press \"Download course-list.js\" and copy it into the site's \"site\" folder."],
    unsavedBig: ["You have changes that are not saved. Press \"Save changes\"."],
    unsavedBigDl: ["Your changes are NOT on the site yet. Press \"Download course-list.js\" and copy the file into the site's \"site\" folder."],
    noUploadOffline: ["Files were NOT added, because the Site folder is not open. Press \"Open the Site folder\" first."],
    savedHard: ["Saved in this editor. When you are done, press \"Download changes\"."],
    backups: ["A backup of the old list is kept in site\\backups."]
  };
  Object.assign(UI, {
    dragHelp: ["Drag to sort. Drop on a page in the left menu to move it there."],
    instrTag: ["Instructors"], instrOn: ["Instructors only"], instrOff: ["Everyone"],
    instrHelp: ["Click to switch: Everyone (students get it) or Instructors only (never published to students)."],
    mvBtn: ["Move"], mvHead: ["Move to another page"], mvTo: ["Move to"],
    mvFiles: ["Also move the file(s) into that page's folder"], mvGo: ["Move"],
    mvDone: ["Moved to"], mvExists: ["There is already a file there:"], mvFailed: ["Could not move:"],
    rnBtn: ["Rename file"], rnHead: ["Rename file"], rnNew: ["New name"], rnGo: ["Rename"],
    rnFolder: ["Rename folder"], rnFolderHelp: ["The folder is renamed on the server and every link is updated."],
    secIcon: ["Icon (optional, e.g. an emoji)"], secIconPh: ["e.g. 🔧"],
    secColor: ["Colour"], secColorNone: ["No colour"], secColorOff: ["Pick a colour to use one"],
    secInstr: ["Instructors only (the whole page and its files are never published to students)"],
    npBtn: ["+ New interactive page"], npHead: ["New interactive page"], npName: ["Name of the page"], npTpl: ["Start from"], npPh: ["e.g. Introduction"],
    peEdit: ["Edit page"],
    updBtn: ["Update..."], updHead: ["Update the editor"], updVersion: ["Version now:"],
    updLead: ["An update changes only the program (the _editor folder) and the engine files of the site. Your pages, files, course list, settings and results stay exactly as they are."],
    updSteps: ["<li>Get the new release zip (for example \"Course Site 1.1.0 update.zip\") and put it somewhere on this PC. Do NOT unzip it.</li><li>Press \"Choose the zip...\" below and pick it.</li><li>Close the black window, then start \"Start Course Editor\" again. The update is installed during the start.</li>"],
    updChoose: ["Choose the zip..."], updBusy: ["Reading the update..."],
    updBad: ["That file is not a Course Site release zip."],
    updDoneHead: ["Update ready"], updDone: ["Version {v} is ready (now {c}). Save your work, close the black window and start \"Start Course Editor\" again to finish the update."],
    updWaiting: ["An update is ready. Close the black window and start the editor again to install it."],
    uploadDir: ["Upload a folder..."],
    dropHint: ["Drag files or whole folders from Explorer and drop them anywhere on this page. Files get a line each. A folder keeps all its folders and files and gets ONE line: students can browse it on the site."],
    dropCopying: ["Copying {n} of {t}:"], dropDone: ["Copied {n} files ({s} were already there). Press \"Save changes\"."],
    dropFailed: ["{f} files could not be copied."],
    dropProbHead: ["Some files were not copied"], dropUnreadable: ["the browser could not read this file, often because the path is too long"],
    dropProbHelp: ["The other files were copied. Usually the reason is a very long folder or file name. Make the names shorter, or copy these files into the page's folder in Explorer, then press F5. Dropping the same folder again only copies what is missing."], dropNoPage: ["Open a page in the left menu first, then drop the files on it."],
    siteBtn: ["Site settings"], siteMark: ["Short mark in the top left corner (1-4 letters)"],
    siteLangs: ["Languages"], siteLangsHelp: ["Write the language code, a space and its name, e.g. \"en English\" or \"de Deutsch\". Your own button label: \"de=DEU Deutsch\". With a second language, the site gets a language switch and every title gets a second box. Leave the second one empty for a site in one language."],
    siteLang1: ["Main language"], siteLang2: ["Second language (optional)"], siteTitle: ["Site title ({L1})"], siteTitleL2: ["Site title ({L2})"],
    siteIntro: ["Welcome text on the front page ({L1})"], siteIntroL2: ["Welcome text on the front page ({L2})"],
    siteOrder: ["Order, colours and icons"], siteOrderHelp: ["Open a module in the left menu: move it up or down, give it an icon and a colour, rename its folder, or make it instructors only. \"+ Module\" and \"+ Section\" add new ones."],
    siteInstr: ["Instructors only"], siteInstrHelp: ["Anything marked \"Instructors only\" stays in this Site folder. \"Save and publish\" leaves it out of the students' folder (and so off the USB sticks)."],
    ffBtn: ["Find and add files"], ffScanning: ["Looking through the Site folder..."],
    ffImpHead: ["Import from another folder"],
    ffImpHelp: ["Copies every file from another folder (for example your old course site on the server) into this Site folder. Files that are already here are not touched. Lines from the old site's list are added too."],
    ffImpPath: ["Folder address (copy it from the Explorer address bar)"], ffImpGo: ["Import"],
    ffImpNeed: ["Paste a folder address first."], ffImpBusy: ["Copying files... this can take a few minutes."],
    ffImpDone: ["Imported: {c} files copied, {s} were already here."], ffImpNoFolder: ["That folder was not found. Check the address."],
    ffMerged: ["Lines added from the old list"],
    ffNew: ["Files in page folders that are not on the site"], ffNone: ["None. Every file is on the site."],
    ffAddAll: ["Add them all"], ffAddSec: ["Add these"], ffAdded: ["Added"],
    ffAddHelp: ["A PDF and a PowerPoint with the same name become one line with a download button. Files that end in ({L1C}) and ({L2C}) with the same name become one line with a {L2} version. Change groups and order afterwards on each page."],
    ffLoose: ["Folders that are not a page yet"], ffLooseHelp: ["Make a page for the folder, with all its files on it. You can rename and move it afterwards."],
    ffMakePage: ["Make a page for it"], ffFiles: ["files"],
    ffHidden: ["Hidden lines whose file is there"], ffHiddenHelp: ["These are on the list but hidden. Show them if they should be on the site."],
    ffShowAll: ["Show them all"],
    pubRemoved: ["{r} old files were removed from the students' folder."],
    setBtn: ["Folders..."], setHead: ["Folders"],
    setFirst: ["Tell the program where the course site is. Copy the address from the Windows Explorer address bar and paste it here."],
    setSite: ["Site folder (the master copy, holds index.html)"],
    setSiteHelp: ["Example: \\\\server\\Instructors\\My Course\\Site"],
    setStudents: ["Students' folder (Publish copies the site here)"],
    setStudentsHelp: ["Files are only added or replaced here, never deleted."],
    setBadSite: ["That Site folder has no site\\course-list.js. Check the address."],
    setSame: ["The students' folder cannot be the same as the Site folder."],
    connected_s: ["Site folder"], notConnected_s: ["The Site folder is not set"],
    pubBtn: ["Save and publish"], pubHead: ["Save and publish"],
    pubLead: ["Copy the Site folder to the students' folder? Only new and changed files are copied. Nothing is deleted there."],
    pubGo: ["Publish"], pubBusy: ["Saving and copying to the students' folder..."],
    pubDone: ["Published: {c} files copied, {u} were already up to date."],
    pubErrors: ["Files that could not be copied:"],
    pubNoTarget: ["Set the students' folder first."],
    savedHard_s: ["Saved in the Site folder (instructors). Press \"Save and publish\" to give it to the students."],
    txSaved_s: ["Page saved in the Site folder (backup in site\\backups\\pages)."],
    notYet_s: ["Not saved yet. Press \"Save changes\" (top right)."],
    uploadNote_s: ["The files are copied into this page's folder:"],
    pwSaved_s: ["Password changed."],
    zipHead_s: ["", ""]
  });
  function t(k) {
    var v = (SERVER && UI[k + "_s"]) || UI[k];
    if (!v) return k;
    return String(v[0]).replace(/\{L1\}/g, L1().name).replace(/\{L2\}/g, L2().name).replace(/\{L1C\}/g, L1().label).replace(/\{L2C\}/g, L2().label);
  }


  // ---------------------------------------------------------------- SHA-256 (pure JS, works without HTTPS)
  var SHA_K = [], SHA_H = [];
  (function () {
    var n = 2, found = 0;
    function frac(x) { return ((x - Math.floor(x)) * 4294967296) >>> 0; }
    while (found < 64) {
      var prime = true;
      for (var d = 2; d * d <= n; d++) if (n % d === 0) { prime = false; break; }
      if (prime) { if (found < 8) SHA_H.push(frac(Math.sqrt(n))); SHA_K.push(frac(Math.cbrt(n))); found++; }
      n++;
    }
  })();
  function sha256(str) {
    var bytes = new TextEncoder().encode(str), l = bytes.length, size = ((l + 9 + 63) >> 6) << 6;
    var m = new Uint8Array(size); m.set(bytes); m[l] = 0x80;
    var dv = new DataView(m.buffer);
    dv.setUint32(size - 4, (l * 8) >>> 0); dv.setUint32(size - 8, Math.floor(l / 0x20000000));
    var H = SHA_H.slice(), w = new Array(64);
    function ror(x, n) { return (x >>> n) | (x << (32 - n)); }
    for (var i = 0; i < size; i += 64) {
      var j;
      for (j = 0; j < 16; j++) w[j] = dv.getUint32(i + j * 4);
      for (j = 16; j < 64; j++) {
        var a = w[j - 15], b = w[j - 2];
        w[j] = (w[j - 16] + (ror(a, 7) ^ ror(a, 18) ^ (a >>> 3)) + w[j - 7] + (ror(b, 17) ^ ror(b, 19) ^ (b >>> 10))) | 0;
      }
      var A = H[0], B = H[1], C = H[2], D = H[3], E = H[4], F = H[5], G = H[6], X = H[7];
      for (j = 0; j < 64; j++) {
        var t1 = (X + (ror(E, 6) ^ ror(E, 11) ^ ror(E, 25)) + ((E & F) ^ (~E & G)) + SHA_K[j] + w[j]) | 0;
        var t2 = ((ror(A, 2) ^ ror(A, 13) ^ ror(A, 22)) + ((A & B) ^ (A & C) ^ (B & C))) | 0;
        X = G; G = F; F = E; E = (D + t1) | 0; D = C; C = B; B = A; A = (t1 + t2) | 0;
      }
      H[0] = (H[0] + A) | 0; H[1] = (H[1] + B) | 0; H[2] = (H[2] + C) | 0; H[3] = (H[3] + D) | 0;
      H[4] = (H[4] + E) | 0; H[5] = (H[5] + F) | 0; H[6] = (H[6] + G) | 0; H[7] = (H[7] + X) | 0;
    }
    return H.map(function (h) { return ("0000000" + (h >>> 0).toString(16)).slice(-8); }).join("");
  }

  // ---------------------------------------------------------------- list file <-> model
  var uidN = 0;
  function uid() { return "u" + (++uidN); }
  var isUrl = function (s) { return /^[a-z]+:\/\//i.test(s); };
  function splitTilde(s) { var i = s.indexOf(" ~ "); return i >= 0 ? [s.slice(0, i).trim(), s.slice(i + 3).trim()] : [s.trim(), ""]; }
  function joinTilde(a, b) { return b ? a + " ~ " + b : a; }

  function innerOf(fileText) {
    var a = fileText.indexOf("`"), b = fileText.lastIndexOf("`");
    if (a < 0 || b <= a) throw new Error("course-list.js does not have the form  window.COURSE_LIST = ` ... `;");
    return fileText.slice(a + 1, b);
  }

  function parseItemLine(line) {
    var instr = false;
    if (line.charAt(0) === "!") { instr = true; line = line.replace(/^!+\s*/, ""); }
    var p = line.split("|").map(function (s) { return s.trim(); });
    if (/^l2$/i.test(p[0]) && p.length > 1) return { l2: true, file: p[1] || "", original: p[2] || "" };
    var it = { type: "item", uid: uid(), hidden: false, instr: instr, group: "Files", groupL2: "", link: false, file: "", url: "", title: "", titleL2: "", original: "", l2File: "", l2Original: "" };
    var file;
    if (p.length === 1) file = p[0];
    else { var g = splitTilde(p[0] || "Files"); it.group = g[0] || "Files"; it.groupL2 = g[1]; file = p[1]; }
    if (!file) return null;
    if (isUrl(file)) {
      it.link = true; it.url = file;
      var tt = splitTilde(p[2] || ""); it.title = tt[0]; it.titleL2 = tt[1];
    } else {
      var f = isUrl(file) ? [file, ""] : splitTilde(file);
      it.file = f[0]; it.titleL2 = f[1]; it.original = p[2] || "";
    }
    return it;
  }

  function parseModel(text) {
    var lines = String(text).split(/\r?\n/), header = [], sections = [], cur = null, lastTop = null, lastItem = null, started = false;
    lines.forEach(function (raw) {
      var line = raw.trim();
      var head = line.match(/^(SECTION|MODULE|SUB)\s*:\s*(.+)$/i);
      if (!started && !head) { header.push(raw); return; }
      if (head) {
        started = true;
        var kind = head[1].toLowerCase(), parts = head[2].split("|"), title = parts[0].trim(), heading = "";
        if (kind === "sub" && title.indexOf(">") >= 0) { heading = title.split(">")[0].trim(); title = title.split(">").slice(1).join(">").trim(); }
        var hd = splitTilde(heading);
        cur = { uid: uid(), kind: kind, title: title, heading: hd[0], headingL2: hd[1], folder: (parts[1] || "").trim().replace(/^\/+|\/+$/g, ""),
                l2: "", about: "", aboutL2: "", hours: "", color: "", icon: "", instr: false, entries: [], subs: [] };
        if (kind === "sub") { if (lastTop) lastTop.subs.push(cur); else { cur.kind = "section"; sections.push(cur); lastTop = cur; } }
        else { sections.push(cur); lastTop = cur; }
        lastItem = null;
        return;
      }
      if (!line) return;
      if (line.charAt(0) === "#") {
        var rest = line.replace(/^#+\s*/, "");
        if (rest.indexOf("|") > 0 && !/^#/.test(rest)) {
          var hi = parseItemLine(rest);
          if (hi && hi.l2 && lastItem) { lastItem.l2File = hi.file; lastItem.l2Original = hi.original; return; }
          if (hi && !hi.l2) { hi.hidden = true; cur.entries.push(hi); lastItem = hi; return; }
        }
        cur.entries.push({ type: "note", uid: uid(), text: raw.trim() });
        return;
      }
      var meta = line.match(/^(l2|about|about-l2|hours|color|icon|instructors)\s*:\s*(.*)$/i);
      if (meta) {
        var k = meta[1].toLowerCase(), v = meta[2].trim();
        if (k === "about-l2") cur.aboutL2 = v; else if (k === "instructors") cur.instr = /^(yes|true|1|x)$/i.test(v); else cur[k] = v;
        return;
      }
      var it = parseItemLine(line);
      if (!it) { cur.entries.push({ type: "note", uid: uid(), text: "# " + line }); return; }
      if (it.l2) { if (lastItem) { lastItem.l2File = it.file; lastItem.l2Original = it.original; } return; }
      cur.entries.push(it); lastItem = it;
    });
    var site = { title: "", titleL2: "", intro: "", introL2: "", mark: "", languages: "" }, keep = [];
    header.forEach(function (l) {
      var m = l.trim().match(/^site-(title|title-l2|intro|intro-l2|mark|languages)\s*:\s*(.*)$/i);
      if (m) { var sk = { "title": "title", "title-l2": "titleL2", "intro": "intro", "intro-l2": "introL2", "mark": "mark", "languages": "languages" }[m[1].toLowerCase()]; site[sk] = /^intro/.test(sk) ? introIn(m[2].trim()) : m[2].trim(); }
      else keep.push(l);
    });
    header = keep;
    while (header.length && !header[header.length - 1].trim()) header.pop();
    while (header.length && !header[0].trim()) header.shift();
    return { header: header, sections: sections, site: site };
  }

  function clean(s) { return String(s == null ? "" : s).replace(/`/g, "'").replace(/[\r\n]+/g, " ").trim(); }
  function cleanPart(s) { return clean(s).replace(/\|/g, "/").replace(/ ~ /g, " - "); }
  function itemLines(it) {
    var pre = (it.hidden ? "# " : "") + (it.instr ? "! " : ""), grp = joinTilde(cleanPart(it.group) || "Files", cleanPart(it.groupL2)), out = [];
    if (/^#/.test(grp) || /^l2$/i.test(grp)) grp = "Files";
    if (it.link) {
      out.push(pre + grp + " | " + cleanPart(it.url) + (it.title || it.titleL2 ? " | " + joinTilde(cleanPart(it.title) || cleanPart(it.url), cleanPart(it.titleL2)) : ""));
    } else {
      out.push(pre + grp + " | " + joinTilde(cleanPart(it.file), cleanPart(it.titleL2)) + (it.original ? " | " + cleanPart(it.original) : ""));
      if (it.l2File) out.push((it.hidden ? "# " : "") + "L2 | " + cleanPart(it.l2File) + (it.l2Original ? " | " + cleanPart(it.l2Original) : ""));
    }
    return out;
  }
  function sectionLines(s) {
    var kw = s.kind === "module" ? "MODULE" : s.kind === "sub" ? "SUB" : "SECTION";
    var title = cleanPart(s.title) || "Untitled";
    if (s.kind === "sub") title = joinTilde(cleanPart(s.heading) || "Pages", cleanPart(s.headingL2)).replace(/>/g, "-") + " > " + title;
    var out = [kw + ": " + title + " | " + clean(s.folder).replace(/\\/g, "/").replace(/\|/g, "-")];
    if (clean(s.l2)) out.push("l2: " + clean(s.l2));
    if (clean(s.about)) out.push("about: " + clean(s.about));
    if (clean(s.aboutL2)) out.push("about-l2: " + clean(s.aboutL2));
    if (clean(s.hours)) out.push("hours: " + clean(s.hours));
    if (clean(s.icon)) out.push("icon: " + clean(s.icon));
    if (/^#[0-9a-f]{3,8}$/i.test(clean(s.color))) out.push("color: " + clean(s.color));
    if (s.instr) out.push("instructors: yes");
    s.entries.forEach(function (e) {
      if (e.type === "note") out.push(e.text.charAt(0) === "#" ? clean(e.text) : "# " + clean(e.text));
      else out = out.concat(itemLines(e));
    });
    return out;
  }
  // The list file is a JavaScript text in backticks: a line break must be written as \\n there
  // (a plain \n would be a real new line and break the list), and \ as \\.
  function introOut(v) { return String(v).trim().replace(/`/g, "'").replace(/\\/g, "\\\\").replace(/\$\{/g, "$ {").replace(/\r?\n/g, "\\\\n"); }
  function introIn(v) { return String(v).replace(/\\\\n|\\n/g, "\n").replace(/\\\\/g, "\\"); }
  function serialize(model) {
    var out = ["window.COURSE_LIST = `"].concat(model.header.map(function (l) { return l.replace(/`/g, "'"); }));
    var st = model.site || {};
    if (clean(st.title) || clean(st.titleL2) || clean(st.intro) || clean(st.introL2) || clean(st.mark) || clean(st.languages)) {
      out.push("");
      if (clean(st.languages)) out.push("site-languages: " + clean(st.languages));
      if (clean(st.mark)) out.push("site-mark: " + clean(st.mark));
      if (clean(st.title)) out.push("site-title: " + clean(st.title));
      if (clean(st.titleL2)) out.push("site-title-l2: " + clean(st.titleL2));
      if (clean(st.intro)) out.push("site-intro: " + introOut(st.intro));
      if (clean(st.introL2)) out.push("site-intro-l2: " + introOut(st.introL2));
    }
    model.sections.forEach(function (s) {
      out.push("", "");
      out = out.concat(sectionLines(s));
      s.subs.forEach(function (c) { out.push(""); out = out.concat(sectionLines(c)); });
    });
    out.push("", "`;", "");
    return out.join("\r\n");
  }

  // ---------------------------------------------------------------- folder access
  /* The editor never writes to the server. It reads the Site folder through the
     browser's "upload a folder" window (read only, nothing leaves the PC), keeps every
     change in this browser (IndexedDB), and "Download changes" gives one zip with only
     the changed files. Unzip it into the Site folder, then copy Site to the students. */
  var root = null, rootName = "", loadedText = null, exists = {};
  var fsApi = true;
  var SITE_BASE = "Site/";            // where the Site folder is, seen from Course editor.html
  var baseFiles = new Map();               // lower-case path -> { path, file }  (the Site folder as opened)
  var over = new Map();               // lower-case path -> { path, blob, time }  (changes not yet in the Site folder)
  var madeDirs = new Map();           // lower-case path -> path  (new empty folders)
  var lastZip = 0;

  function idb(fn, store) {
    return new Promise(function (res, rej) {
      var r = indexedDB.open("course-site-editor", 2);
      r.onupgradeneeded = function () {
        if (!r.result.objectStoreNames.contains("kv")) r.result.createObjectStore("kv");
        if (!r.result.objectStoreNames.contains("outbox")) r.result.createObjectStore("outbox");
      };
      r.onerror = function () { rej(r.error); };
      r.onsuccess = function () {
        var tx = r.result.transaction(store || "kv", "readwrite"), st = tx.objectStore(store || "kv"), q = fn(st);
        tx.oncomplete = function () { res(q && q.result); r.result.close(); }; tx.onerror = function () { rej(tx.error); r.result.close(); };
      };
    });
  }
  function persist(k, v) { return idb(function (st) { return v ? st.put(v, k) : st.delete(k); }, "outbox").catch(function (e) { toast(t("keepFailed") + " " + (e && e.message || e), true); }); }
  function loadOutbox() {
    return new Promise(function (res) {
      idb(function (st) {
        var out = [], c = st.openCursor();
        c.onsuccess = function () { var cur = c.result; if (cur) { out.push([cur.key, cur.value]); cur.continue(); } else res(out); };
        return null;
      }, "outbox").catch(function () { res([]); });
    });
  }
  function kvGet(k) { return idb(function (st) { return st.get(k); }).catch(function () { return null; }); }
  function kvPut(k, v) { return idb(function (st) { return st.put(v, k); }).catch(function () {}); }

  function segs(path) { return String(path).replace(/\\/g, "/").split("/").filter(function (x) { return x && x !== "."; }); }
  function norm(p) { return segs(p).join("/"); }
  function keyOf(p) { return norm(p).toLowerCase(); }
  function notFound(p) { var e = new Error(t("notFound") + ": " + p); e.name = "NotFoundError"; return e; }
  function blobAt(path) {
    var k = keyOf(path), o = over.get(k);
    if (o) return o.blob;
    var b = baseFiles.get(k);
    if (b) return b.file;
    throw notFound(path);
  }
  async function readText(path) { return blobAt(path).text(); }
  async function writeFile(path, data) {
    var blob = data instanceof Blob ? data : new Blob([data], { type: "text/plain;charset=utf-8" });
    if (data instanceof Blob && !(data instanceof File)) blob = data;
    // keep a real copy: a File from a file window can go stale
    if (data instanceof File) blob = new Blob([await data.arrayBuffer()], { type: data.type });
    var k = keyOf(path), rec = { path: norm(path), blob: blob, time: Date.now() };
    over.set(k, rec); await persist(k, rec);
    renderBar();
  }
  async function pathExists(path) { var k = keyOf(path); return over.has(k) || baseFiles.has(k); }
  async function dirAt(path, create) { if (create) { madeDirs.set(keyOf(path), norm(path)); kvPut("dirs", Array.from(madeDirs.values())); } return true; }
  var urlCache = new WeakMap();
  function blobUrl(path) {
    try { var b = blobAt(path), u = urlCache.get(b); if (!u) { u = URL.createObjectURL(b); urlCache.set(b, u); } return u; }
    catch (e) { return SITE_BASE + path.split("/").map(encodeURIComponent).join("/"); }
  }

  function pickFolder() {
    return new Promise(function (resolve) {
      var inp = document.createElement("input"); inp.type = "file"; inp.webkitdirectory = true; inp.multiple = true;
      inp.onchange = function () { resolve(Array.prototype.slice.call(inp.files || [])); };
      inp.click();
    });
  }
  async function connect() {
    var files = await pickFolder();
    if (!files.length) return;
    toast(t("reading") + " " + files.length + " ...");
    // find site/course-list.js; everything above it is the Site folder
    var best = null;
    files.forEach(function (f) {
      var rp = norm(f.webkitRelativePath || f.name);
      if (/(^|\/)site\/course-list\.js$/i.test(rp) && (best === null || rp.length < best.length)) best = rp;
    });
    if (best === null) { toast(t("wrongFolder"), true); return; }
    var prefix = best.slice(0, best.length - "site/course-list.js".length);
    var m = new Map();
    files.forEach(function (f) {
      var rp = norm(f.webkitRelativePath || f.name);
      if (rp.slice(0, prefix.length).toLowerCase() !== prefix.toLowerCase()) return;
      rp = rp.slice(prefix.length);
      if (rp) m.set(rp.toLowerCase(), { path: rp, file: f });
    });
    baseFiles = m; root = true; exists = {};
    rootName = norm(prefix).split("/").pop() || norm(best).split("/")[0] || "Site";
    await reconcile();
    var text = await readText("site/course-list.js");
    if (!(dirty && model)) { loadedText = text; loadModel(innerOf(text)); } else loadedText = loadedText || text;
    renderAll();
    toast(t("opened") + " " + rootName + " (" + baseFiles.size + " " + t("filesWord") + ")");
  }
  /* Drop the changes that are already in the Site folder (the zip was unpacked). */
  async function reconcile() {
    var keys = Array.from(over.keys()), dropped = 0;
    for (var i = 0; i < keys.length; i++) {
      var o = over.get(keys[i]), b = baseFiles.get(keys[i]);
      if (!b || b.file.size !== o.blob.size) continue;
      var same = true;
      if (o.blob.size <= 30 * 1024 * 1024) {
        var x = new Uint8Array(await o.blob.arrayBuffer()), y = new Uint8Array(await b.file.arrayBuffer());
        for (var j = 0; j < x.length; j++) if (x[j] !== y[j]) { same = false; break; }
      }
      if (same) { over.delete(keys[i]); await persist(keys[i], null); dropped++; }
    }
    Array.from(madeDirs.keys()).forEach(function (k) {
      var pre = k + "/"; if (Array.from(baseFiles.keys()).some(function (p) { return p.indexOf(pre) === 0; })) madeDirs.delete(k);
    });
    kvPut("dirs", Array.from(madeDirs.values()));
    if (dropped) toast(t("applied") + ": " + dropped);
  }
  async function forgetChanges() {
    if (!await confirmBox(t("forgetQ"), t("forget"))) return;
    var keys = Array.from(over.keys());
    for (var i = 0; i < keys.length; i++) await persist(keys[i], null);
    over.clear(); madeDirs.clear(); kvPut("dirs", []);
    if (root) { loadedText = await readText("site/course-list.js"); loadModel(innerOf(loadedText)); }
    renderAll();
  }

  // ---------------------------------------------------------------- zip (stored, no compression)
  var CRC = (function () { var c, tab = new Uint32Array(256); for (var n = 0; n < 256; n++) { c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; tab[n] = c >>> 0; } return tab; })();
  function crc32(u8) { var c = 0xFFFFFFFF; for (var i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function dosTime(ms) {
    var d = new Date(ms);
    return { time: (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1),
             date: ((Math.max(d.getFullYear(), 1980) - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate() };
  }
  async function makeZip(entries) {
    var enc = new TextEncoder(), parts = [], central = [], offset = 0;
    for (var i = 0; i < entries.length; i++) {
      var e = entries[i], name = enc.encode(e.path), data = e.dir ? new Uint8Array(0) : new Uint8Array(await e.blob.arrayBuffer());
      var crc = crc32(data), dt = dosTime(e.time || Date.now());
      // Info-ZIP unicode path extra field, for unzip programs that ignore the UTF-8 flag
      var ex = new Uint8Array(9 + name.length), exv = new DataView(ex.buffer);
      exv.setUint16(0, 0x7075, true); exv.setUint16(2, 5 + name.length, true); ex[4] = 1; exv.setUint32(5, crc32(name), true); ex.set(name, 9);
      var lh = new Uint8Array(30), v = new DataView(lh.buffer);
      v.setUint32(0, 0x04034b50, true); v.setUint16(4, 20, true); v.setUint16(6, 0x0800, true); v.setUint16(8, 0, true);
      v.setUint16(10, dt.time, true); v.setUint16(12, dt.date, true); v.setUint32(14, crc, true);
      v.setUint32(18, data.length, true); v.setUint32(22, data.length, true); v.setUint16(26, name.length, true); v.setUint16(28, ex.length, true);
      parts.push(lh, name, ex, data);
      var ch = new Uint8Array(46), w = new DataView(ch.buffer);
      w.setUint32(0, 0x02014b50, true); w.setUint16(4, 20, true); w.setUint16(6, 20, true); w.setUint16(8, 0x0800, true); w.setUint16(10, 0, true);
      w.setUint16(12, dt.time, true); w.setUint16(14, dt.date, true); w.setUint32(16, crc, true);
      w.setUint32(20, data.length, true); w.setUint32(24, data.length, true); w.setUint16(28, name.length, true); w.setUint16(30, ex.length, true);
      w.setUint32(38, e.dir ? 0x10 : 0, true); w.setUint32(42, offset, true);
      central.push(ch, name, ex);
      offset += 30 + name.length + ex.length + data.length;
    }
    var csize = central.reduce(function (a, b) { return a + b.length; }, 0);
    var end = new Uint8Array(22), z = new DataView(end.buffer);
    z.setUint32(0, 0x06054b50, true); z.setUint16(8, entries.length, true); z.setUint16(10, entries.length, true);
    z.setUint32(12, csize, true); z.setUint32(16, offset, true);
    return new Blob(parts.concat(central, [end]), { type: "application/zip" });
  }
  async function downloadChanges() {
    closeOpenForm();
    if (dirty) { await save(); if (dirty) return; }
    var list = Array.from(over.values()).sort(function (a, b) { return a.path.localeCompare(b.path); });
    if (!list.length && !madeDirs.size) { toast(t("noChanges")); return; }
    var lines = ["CHANGES FOR THE COURSE SITE - " + new Date().toString(), "",
      "Unzip this into the Site folder (the folder that holds index.html) and replace the files.",
      "Then copy the Site folder to the students' folder. See HOW TO USE THE EDITOR.txt.", "", "Changed or new files:"];
    list.forEach(function (o) { lines.push("  " + o.path.replace(/\//g, "\\")); });
    if (madeDirs.size) { lines.push("", "New folders:"); madeDirs.forEach(function (p) { lines.push("  " + p.replace(/\//g, "\\")); }); }
    var entries = list.slice();
    madeDirs.forEach(function (p) { entries.push({ path: p + "/", dir: true, time: Date.now() }); });
    entries.push({ path: "CHANGES (you can delete this file).txt", blob: new Blob([lines.join("\r\n") + "\r\n"]), time: Date.now() });
    toast(t("zipping"));
    var zip = await makeZip(entries);
    var a = document.createElement("a"); a.href = URL.createObjectURL(zip); a.download = "Site changes " + stamp() + ".zip";
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 60000);
    lastZip = Date.now(); kvPut("lastZip", lastZip);
    renderBar();
    modal(t("zipHead"), "<ol class=\"ed-steps\">" + t("zipSteps") + "</ol>", [{ label: t("ok") }]);
  }

  // ---------------------------------------------------------------- program mode (Course Site Editor on USB)
  /* The program reads and writes the Site folder itself, so Save goes straight
     into the Site folder and "Publish" copies it to the students' folder. */
  async function api(method, url, body) {
    var r = await fetch(url, { method: method, headers: { "X-Editor-Token": SERVER.token }, body: body, cache: "no-store" });
    if (!r.ok) { var m = ""; try { m = (await r.json()).error; } catch (e) {} var er = new Error(m || ("HTTP " + r.status)); er.status = r.status; er.code = m; throw er; }
    return r;
  }
  function q(p) { return encodeURIComponent(norm(p)); }
  async function settingsBox(first) {
    var r = await modal(t("setHead"), (first ? "<p>" + esc(t("setFirst")) + "</p>" : "") +
      '<label class="fld"><span>' + t("setSite") + '</span><input name="site" value="' + esc(SERVER.site || "") + '" placeholder="\\\\server\\Instructors\\...\\Site"></label>' +
      '<p class="ed-hint">' + t("setSiteHelp") + "</p>" +
      '<label class="fld"><span>' + t("setStudents") + '</span><input name="students" value="' + esc(SERVER.students || "") + '" placeholder="\\\\server\\Students\\...\\My Course"></label>' +
      '<p class="ed-hint">' + t("setStudentsHelp") + "</p>",
      [{ label: t("ok") }, { label: t("cancel"), ghost: true }]);
    if (r.i !== 0) return false;
    try {
      await api("POST", "/api/settings", JSON.stringify({ site: r.values.site, students: r.values.students }));
      location.reload(); return true;
    } catch (e) {
      toast(e.code === "site" ? t("setBadSite") : e.code === "same" ? t("setSame") : (e.message || String(e)), true);
      return settingsBox(first);
    }
  }
  // Update: choose a new release zip; it is unpacked next to the program and
  // swapped in the next time "Start Course Editor" runs. Course content is never touched.
  async function updateBox() {
    var r = await modal(t("updHead"), "<p>" + esc(t("updLead")) + "</p><p><b>" + esc(t("updVersion")) + "</b> " + esc(SERVER.version || "?") + "</p>" +
      '<ol class="ed-steps">' + t("updSteps") + "</ol>", [{ label: t("updChoose") }, { label: t("cancel"), ghost: true }]);
    if (r.i !== 0) return;
    var f = await new Promise(function (res) {
      var inp = document.createElement("input"); inp.type = "file"; inp.accept = ".zip,application/zip";
      inp.onchange = function () { res(inp.files[0] || null); }; inp.click();
    });
    if (!f) return;
    toast(t("updBusy"));
    try {
      var out = await (await api("POST", "/api/update", f)).json();
      SERVER.updateWaiting = true; renderBar();
      await modal(t("updDoneHead"), "<p>" + esc(t("updDone").replace("{v}", out.version).replace("{c}", out.current)) + "</p>", [{ label: t("ok") }]);
    } catch (e) {
      toast(e.code === "notzip" || e.code === "notrelease" ? t("updBad") : t("saveFailed") + " " + (e.message || e), true);
    }
  }
  if (SERVER) {
    SITE_BASE = "/site/";
    readText = async function (path) {
      try { return await (await api("GET", "/api/file?path=" + q(path))).text(); }
      catch (e) { if (e.status === 404) throw notFound(path); throw e; }
    };
    writeFile = async function (path, data) {
      var body = data instanceof Blob ? data : new Blob([data], { type: "text/plain;charset=utf-8" });
      await api("PUT", "/api/file?path=" + q(path), body);
      baseFiles.set(keyOf(path), { path: norm(path), size: body.size });
      renderBar();
    };
    pathExists = async function (path) {
      var k = keyOf(path);
      if (baseFiles.has(k)) return true;
      if (/\/$/.test(path)) { if (allDirs.has(k)) return true; for (var key of baseFiles.keys()) if (key.indexOf(k + "/") === 0) return true; }
      return false;
    };
    dirAt = async function (path, create) { if (create) await api("POST", "/api/mkdir", JSON.stringify({ path: norm(path) })); return true; };
    blobUrl = function (path) { return SITE_BASE + norm(path).split("/").map(encodeURIComponent).join("/") + "?t=" + Date.now(); };
    connect = async function () {
      if (!SERVER.siteOk) return settingsBox(true);
      try {
        var j = await (await api("GET", "/api/list")).json(), m = new Map();
        j.files.forEach(function (f) { m.set(f[0].toLowerCase(), { path: f[0], size: f[1] }); });
        allDirs = new Set((j.dirs || []).map(function (d) { return d.toLowerCase(); }));
        baseFiles = m; root = true; exists = {}; rootName = j.site;
        var text = await readText("site/course-list.js");
        if (!(dirty && model)) { loadedText = text; loadModel(innerOf(text)); } else loadedText = loadedText || text;
        renderAll();
      } catch (e) { toast(t("saveFailed") + " " + (e.message || e), true); }
    };
    downloadChanges = async function () {
      closeOpenForm();
      if (dirty) { await save(); if (dirty) return; }
      if (!SERVER.students) { toast(t("pubNoTarget"), true); return settingsBox(false); }
      if (!SERVER.students) return;
      toast(t("pubBusy"));
      try {
        var j = await (await api("POST", "/api/publish", JSON.stringify(studentPayload()))).json();
        var msg = t("pubDone").replace("{c}", j.copied).replace("{u}", j.unchanged) + (j.removed ? " " + t("pubRemoved").replace("{r}", j.removed) : "");
        if (j.error_count) { modal(t("pubHead"), "<p>" + esc(msg) + "</p><p class=\"ed-err\">" + esc(t("pubErrors")) + " " + j.error_count + "</p><pre style=\"white-space:pre-wrap;font-size:12px\">" + esc(j.errors.join("\n")) + "</pre>", [{ label: t("ok") }]); }
        else toast(msg);
      } catch (e) { toast(t("saveFailed") + " " + (e.message || e), true); }
    };
  }

  // ---------------------------------------------------------------- state
  var model = null, dirty = false, selected = null, editing = null, savedOnce = false;
  function loadModel(inner) { model = parseModel(inner); dirty = false; editing = null; if (!findSec(selected)) selected = model.sections[0] ? model.sections[0].uid : null; }
  function allSections() { var a = []; model.sections.forEach(function (s) { a.push(s); s.subs.forEach(function (c) { a.push(c); }); }); return a; }
  function findSec(id) { if (!model || !id) return null; var a = allSections(); for (var i = 0; i < a.length; i++) if (a[i].uid === id) return a[i]; return null; }
  function parentOf(s) { for (var i = 0; i < model.sections.length; i++) if (model.sections[i].subs.indexOf(s) >= 0) return model.sections[i]; return null; }
  function findItem(s, id) { for (var i = 0; i < s.entries.length; i++) if (s.entries[i].uid === id) return s.entries[i]; return null; }
  function touch() { var was = dirty; dirty = true; renderBar(); if (!was) toast(root ? t("notYet") : t("notYetDl")); }
  function resolvePath(folder, f) { if (!f) return ""; if (isUrl(f)) return f; if (f.charAt(0) === "/") return f.replace(/^\/+/, ""); return folder ? folder + "/" + f : f; }

  // ---------------------------------------------------------------- helpers
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(id) { return document.getElementById(id); }
  function ext(f) { var m = String(f).match(/\.([a-z0-9]+)$/i); return m ? m[1].toLowerCase() : ""; }
  function base(f) { return String(f).replace(/\/+$/, "").split("/").pop(); }
  function stamp() { var d = new Date(), p = function (n) { return ("0" + n).slice(-2); }; return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + "_" + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds()); }
  function secName(s) { return isL2() && s.l2 ? s.l2 : s.title; }
  function grpName(it) { return isL2() ? (it.groupL2 || LANGS.tr("words", it.group.toLowerCase()) || it.group) : it.group; }
  function folderSafe(s) { return clean(s).replace(/[\\/:*?"<>|]+/g, "-").replace(/\s+/g, " ").replace(/^[.\s]+|[.\s]+$/g, ""); }

  var toastTimer;
  function toast(msg, bad) {
    var el = $("toast"); el.textContent = msg; el.className = "toast show" + (bad ? " bad" : "");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.className = "toast"; }, bad ? 9000 : 5000);
  }
  function modal(head, html, buttons) {
    return new Promise(function (resolve) {
      var m = $("modal");
      m.innerHTML = '<div class="modal-box"><h2>' + esc(head) + "</h2><div class=\"modal-body\">" + html + '</div><div class="modal-btns">' +
        buttons.map(function (b, i) { return '<button class="btn' + (b.ghost ? " ghost" : "") + (b.danger ? " danger" : "") + '" data-i="' + i + '">' + esc(b.label) + "</button>"; }).join("") + "</div></div>";
      m.classList.add("show");
      var first = m.querySelector("input"); if (first) first.focus();
      m.onclick = function (e) {
        var b = e.target.closest("button[data-i]"); if (!b) return;
        var vals = {}; Array.prototype.forEach.call(m.querySelectorAll("[name]"), function (x) { vals[x.name] = x.value; });
        m.classList.remove("show"); m.innerHTML = "";
        resolve({ i: +b.getAttribute("data-i"), values: vals });
      };
      m.onkeydown = function (e) { if (e.key === "Enter" && e.target.tagName === "INPUT") { var b = m.querySelector("button[data-i='0']"); if (b) b.click(); } };
    });
  }
  function confirmBox(text, yes) { return modal("", "<p>" + esc(text) + "</p>", [{ label: yes || t("del"), danger: true }, { label: t("cancel"), ghost: true }]).then(function (r) { return r.i === 0; }); }

  // ---------------------------------------------------------------- folder listings
  var SKIP_DIRS = { images: 1, _source: 1, backups: 1, site: 1, node_modules: 1 };
  function skipDir(name) { return SKIP_DIRS[name.toLowerCase()] || / files$/i.test(name); }
  var SKIP_EXT = { js: 1, css: 1, json: 1, ini: 1, db: 1, tmp: 1, lnk: 1 };
  async function listFolder(path, depth, skip) {
    var out = [];
    if (!root) return out;
    var pre = norm(path), preK = pre ? pre.toLowerCase() + "/" : "", seen = {};
    function consider(full) {
      var k = full.toLowerCase();
      if (preK && k.indexOf(preK) !== 0) return;
      var r = full.slice(preK.length), parts = r.split("/");
      if (parts.length - 1 > depth) return;
      for (var i = 0; i < parts.length; i++) {
        var nm = parts[i];
        if (nm.charAt(0) === "." || nm.charAt(0) === "~") return;
        if (i < parts.length - 1) { var dr = parts.slice(0, i + 1).join("/"); if (skipDir(nm) || (skip && skip[dr])) return; }
      }
      var name = parts[parts.length - 1];
      if (SKIP_EXT[ext(name)] || /^(thumbs\.db|desktop\.ini)$/i.test(name) || /^how to .*\.txt$/i.test(name) || /^pictures to save\.txt$/i.test(name)) return;
      if (!seen[r.toLowerCase()]) { seen[r.toLowerCase()] = 1; out.push(r); }
    }
    over.forEach(function (o) { consider(o.path); });
    baseFiles.forEach(function (b) { consider(b.path); });
    return out.sort(function (a, b) { return a.localeCompare(b); });
  }
  function usedPaths() {
    var u = {};
    allSections().forEach(function (s) {
      s.entries.forEach(function (it) {
        if (it.type !== "item" || it.link) return;
        [it.file, it.original, it.l2File, it.l2Original].forEach(function (f) { if (f) u[resolvePath(s.folder, f).toLowerCase()] = 1; });
      });
    });
    // a folder line ("Self study/") covers every file inside that folder
    var dirs = Object.keys(u).filter(function (k) { return /\/$/.test(k); });
    return dirs.length ? new Proxy(u, { get: function (o, k) {
      if (typeof k !== "string") return o[k];
      if (o[k]) return o[k];
      for (var i = 0; i < dirs.length; i++) if (k.indexOf(dirs[i]) === 0) return 1;
      return undefined;
    } }) : u;
  }
  async function checkExists(s) {
    if (!root) return;
    var todo = [];
    s.entries.forEach(function (it) {
      if (it.type !== "item" || it.link) return;
      [it.file, it.original, it.l2File, it.l2Original].forEach(function (f) { var p = resolvePath(s.folder, f); if (p && !(p in exists)) todo.push(p); });
    });
    if (!todo.length) return;
    await Promise.all(todo.map(function (p) { return pathExists(p).then(function (ok) { exists[p] = ok; }); }));
    if (findSec(selected) === s) renderMain();
  }

  // ---------------------------------------------------------------- uploads
  async function uniqueName(dirPath, name) {
    var b = name.replace(/\.[^.]+$/, ""), e = name.slice(b.length), n = 2, cand = name;
    while (await pathExists(resolvePath(dirPath, cand))) cand = b + " (" + n++ + ")" + e;
    return cand;
  }
  async function copyIn(folder, file) {
    var name = file.name, target = resolvePath(folder, name);
    if (await pathExists(target)) {
      var r = await modal(name, "<p>" + esc(t("exists")) + "</p>", [{ label: t("replace"), danger: true }, { label: t("keepBoth") }, { label: t("cancel"), ghost: true }]);
      if (r.i === 2) return null;
      if (r.i === 1) { name = await uniqueName(folder, name); target = resolvePath(folder, name); }
    }
    toast(t("copying") + " " + name + " ...");
    await writeFile(target, file);
    exists[target] = true;
    toast(t("copied") + ": " + name + ". " + t("notYet"));
    return name;
  }
  // ---- whole folders and drag & drop (program mode)
  function pickFolderFiles() {
    return new Promise(function (resolve) {
      var inp = document.createElement("input"); inp.type = "file"; inp.webkitdirectory = true; inp.multiple = true;
      inp.onchange = function () { resolve(Array.prototype.slice.call(inp.files || [])); };
      inp.click();
    });
  }
  // everything dropped: [{ file, rel: "Folder/sub/file.pdf" or "file.pdf" }]
  // Files the browser cannot read (for example very long paths) come back as { rel, error }.
  async function droppedFiles(dt) {
    var out = [], entries = [];
    Array.prototype.forEach.call(dt.items || [], function (x) { var e = x.webkitGetAsEntry && x.webkitGetAsEntry(); if (e) entries.push(e); });
    if (!entries.length) { Array.prototype.forEach.call(dt.files || [], function (f) { out.push({ file: f, rel: f.name }); }); return out; }
    async function walk(entry, prefix) {
      if (entry.isFile) {
        try { var f = await new Promise(function (res, rej) { entry.file(res, rej); }); out.push({ file: f, rel: prefix + f.name }); }
        catch (e) { out.push({ rel: prefix + entry.name, error: t("dropUnreadable") + " (" + (e && (e.message || e.name) || e) + ")" }); }
      } else if (entry.isDirectory) {
        var reader = entry.createReader(), batch;
        do {
          try { batch = await new Promise(function (res, rej) { reader.readEntries(res, rej); }); }
          catch (e) { out.push({ rel: prefix + entry.name + "/", error: t("dropUnreadable") + " (" + (e && (e.message || e.name) || e) + ")" }); batch = []; }
          for (var i = 0; i < batch.length; i++) await walk(batch[i], prefix + entry.name + "/");
        } while (batch.length);
      }
    }
    for (var i = 0; i < entries.length; i++) await walk(entries[i], "");
    return out;
  }
  var SKIP_UP = /(^|\/)(\.[^\/]*|thumbs\.db|desktop\.ini|~\$[^\/]*)$/i;
  // one try again after a short wait: a busy server share can refuse a single write
  async function writeRetry(target, file) {
    try { return await writeFile(target, file); }
    catch (e) { await new Promise(function (r) { setTimeout(r, 1500); }); return writeFile(target, file); }
  }
  // copy dropped/picked files into the page's folder. Loose files get a line each;
  // a folder gets ONE line ("Folder/") that students can browse on the site.
  // A file that cannot be copied never stops the rest: all problems are listed at the end.
  async function dropInto(s, list) {
    list = list.filter(function (x) { return !SKIP_UP.test(x.rel); });
    if (!list.length) return;
    var g = readGroup(), loose = [], dirs = {}, okDirs = {}, done = 0, skipped = 0, problems = [], total = 0;
    list.forEach(function (x) { var i = x.rel.indexOf("/"); if (i < 0) loose.push(x); else { dirs[x.rel.slice(0, i)] = 1; total++; } });
    var n = 0;
    for (var i = 0; i < list.length; i++) {
      var x = list[i];
      if (x.rel.indexOf("/") < 0) continue;
      n++;
      var top = x.rel.slice(0, x.rel.indexOf("/"));
      if (x.error) { problems.push(x.rel + ": " + x.error); continue; }
      var target = resolvePath(s.folder, x.rel);
      if (await pathExists(target)) { skipped++; okDirs[top] = 1; continue; }
      if (n === 1 || n % 5 === 0) toast(t("dropCopying").replace("{n}", n).replace("{t}", total) + " " + x.rel);
      try { await writeRetry(target, x.file); done++; okDirs[top] = 1; }
      catch (e) { problems.push(x.rel + ": " + (e && e.message || e)); }
    }
    for (var j = 0; j < loose.length; j++) {
      if (loose[j].error) { problems.push(loose[j].rel + ": " + loose[j].error); continue; }
      try {
        var nm = await copyIn(s.folder, loose[j].file); if (!nm) continue;
        var ni = newItem({ group: g, file: nm }); s.entries.push(ni); done++;
      } catch (e) { problems.push(loose[j].rel + ": " + (e && e.message || e)); }
    }
    Object.keys(dirs).forEach(function (d) {
      if (!okDirs[d]) return;
      var f = d + "/";
      if (!s.entries.some(function (e) { return e.type === "item" && e.file === f; })) s.entries.push(newItem({ group: "Folders", file: f }));
    });
    exists = {};
    try { await refreshFolder(s); } catch (e) {}
    s.entries.forEach(function (e) { if (e.type === "item" && !e.link && loose.some(function (l) { return l.file && l.file.name === e.file; })) guessCompanions(s, e); });
    touch(); renderSide(); renderMain();
    var msg = t("dropDone").replace("{n}", done).replace("{s}", skipped);
    if (!problems.length) { toast(msg); return; }
    toast(msg + " " + t("dropFailed").replace("{f}", problems.length), true);
    modal(t("dropProbHead"), "<p>" + esc(msg) + "</p><p class=\"ed-err\">" + esc(t("dropFailed").replace("{f}", problems.length)) + "</p><p>" + esc(t("dropProbHelp")) + "</p>" +
      "<pre style=\"white-space:pre-wrap;font-size:12px;max-height:40vh;overflow:auto\">" + esc(problems.slice(0, 300).join("\n") + (problems.length > 300 ? "\n..." : "")) + "</pre>", [{ label: t("ok") }]);
  }
  var dragDepth = 0;
  function isFileDrag(e) { return e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types || [], "Files") >= 0; }
  function dropTarget() { var s = findSec(selected); return SERVER && root && s && !px && !document.body.classList.contains("pe-open") ? s : null; }
  document.addEventListener("dragenter", function (e) { if (!isFileDrag(e) || !dropTarget()) return; dragDepth++; document.body.classList.add("ed-dropping"); });
  document.addEventListener("dragleave", function (e) { if (!isFileDrag(e)) return; dragDepth = Math.max(0, dragDepth - 1); if (!dragDepth) document.body.classList.remove("ed-dropping"); });
  document.addEventListener("dragover", function (e) { if (isFileDrag(e) && dropTarget()) { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; } });
  document.addEventListener("drop", function (e) {
    if (!isFileDrag(e)) return;
    e.preventDefault(); dragDepth = 0; document.body.classList.remove("ed-dropping");
    var s = dropTarget(); if (!s) { toast(t("dropNoPage"), true); return; }
    droppedFiles(e.dataTransfer).then(function (list) { return dropInto(s, list); }).catch(function (err) { toast(t("saveFailed") + " " + (err && err.message || err), true); });
  });

  function pickFiles(multiple) {
    return new Promise(function (resolve) {
      var inp = document.createElement("input"); inp.type = "file"; if (multiple) inp.multiple = true;
      inp.onchange = function () { resolve(Array.prototype.slice.call(inp.files || [])); };
      inp.click();
    });
  }

  // ---------------------------------------------------------------- rendering
  function renderAll() { renderChrome(); renderBar(); renderSide(); renderMain(); }

  function renderChrome() {
    document.documentElement.lang = LANG;
    document.body.classList.toggle("no-l2", !LANGS.second);
    var st0 = (model && model.site) || {};
    document.title = t("title") + (st0.title ? " - " + st0.title : "");
    $("brandSub").textContent = t("title");
    LANGS.fillSwitch($("langSwitch"), function (code) {
      LANG = code; renderChrome(); if (document.body.classList.contains("locked")) showLogin(); else { renderBar(); renderSide(); if (px) renderPx(); else renderMain(true); }
    });
    var mk = document.querySelector(".topbar .brand-mark"); if (mk) mk.textContent = st0.mark || ((st0.title || "Course").match(/[A-Za-z0-9\u00C0-\uFFFF]+/g) || ["C"]).slice(0, 3).map(function (w) { return w.charAt(0).toUpperCase(); }).join("");
    var bt = document.querySelector(".topbar .brand-text"); if (bt && bt.firstChild) bt.firstChild.textContent = (st0.title || "Course") + " ";
    $("openSite").textContent = t("openSite");
  }

  function renderBar() {
    if (!model) return;
    if (SERVER) {
      var hs = '<div class="ed-status ' + (root ? "ok" : "off") + '">';
      hs += root ? "<b>" + t("connected") + ":</b> " + esc(rootName) : "<b>" + t("notConnected") + "</b>";
      hs += ' <button class="btn ghost sm" data-act="settings">' + t("setBtn") + "</button>" +
        ' <button class="btn ghost sm" data-act="update" title="' + esc(t("updVersion") + " " + (SERVER.version || "")) + '">' + t("updBtn") + "</button></div>";
      if (SERVER.updateWaiting) hs += '<div class="ed-unsaved">' + esc(t("updWaiting")) + "</div>";
      hs += '<div class="ed-save"><span class="ed-dirty' + (dirty ? " on" : "") + '">' + (dirty ? t("unsaved") : t("nothing")) + "</span>";
      if (root) hs += '<button class="btn' + (dirty ? "" : " ghost") + '" data-act="save"' + (dirty ? "" : " disabled") + ">" + t("save") + "</button>";
      if (root) hs += '<button class="btn" data-act="zip" title="' + esc(SERVER.students || "") + '">' + t("pubBtn") + "</button>";
      hs += "</div>";
      if (dirty) hs += '<div class="ed-unsaved">' + t("unsavedBig") + "</div>";

      $("edBar").innerHTML = hs;
      return;
    }
    var n = over.size + madeDirs.size;
    var h = '<div class="ed-status ' + (root ? "ok" : "off") + '">';
    if (root) h += "<b>" + t("connected") + ":</b> " + esc(rootName) + ' <button class="btn ghost sm" data-act="connect">' + t("reopen") + "</button>";
    else h += "<b>" + t("notConnected") + '</b> <button class="btn" data-act="connect">' + t("connect") + '</button><div class="ed-help">' + t("connectHelp") + "</div>";
    h += '</div><div class="ed-save"><span class="ed-dirty' + (dirty ? " on" : "") + '">' + (dirty ? t("unsaved") : t("nothing")) + "</span>";
    if (root) h += '<button class="btn' + (dirty ? "" : " ghost") + '" data-act="save"' + (dirty ? "" : " disabled") + ">" + t("save") + "</button>";
    h += '<button class="btn' + (n && !dirty ? "" : " ghost") + '" data-act="zip"' + (n || dirty ? "" : " disabled") + ">" + t("zip") + (n ? " (" + n + ")" : "") + "</button>";
    if (n) h += '<button class="btn ghost sm" data-act="forget">' + t("forget") + "</button>";
    h += "</div>";
    if (dirty) h += '<div class="ed-unsaved">' + t("unsavedBig") + "</div>";
    else if (n) h += '<div class="ed-unsaved">' + (lastZip ? t("waitingZipped") : t("waiting")).replace("{n}", n) + "</div>";

    $("edBar").innerHTML = h;
  }

  function sideLink(s, cls) {
    var n = s.entries.filter(function (e) { return e.type === "item"; }).length;
    var num = s.kind === "module" ? (s.title.match(/^(\d+)/) || [""])[0] : "";
    return '<a class="nav-item ' + (cls || "") + (selected === s.uid ? " active" : "") + '" data-sel="' + s.uid + '" href="#">' +
      '<span class="num' + (num ? "" : " dot") + '">' + esc(num) + '</span><span class="nav-name">' + esc(num ? secName(s).replace(/^\d+\s*/, "") : secName(s)) + "</span>" +
      '<span class="count' + (n ? "" : " zero") + '">' + n + "</span></a>";
  }
  function renderSide() {
    if (!model) return;
    var mods = model.sections.filter(function (s) { return s.kind === "module"; }), secs = model.sections.filter(function (s) { return s.kind !== "module"; });
    var h = '<div class="ed-side-btns ed-side-top"><button class="btn ghost' + (selected === "__site" ? " on" : "") + '" data-act="siteSettings">' + t("siteBtn") + '</button>' +
      (SERVER && root ? '<button class="btn ghost' + (selected === "__find" ? " on" : "") + '" data-act="findFiles">' + t("ffBtn") + "</button>" : "") + "</div>";
    h += '<div class="nav-head">' + t("modules") + "</div>";
    mods.forEach(function (s) { h += sideLink(s); s.subs.forEach(function (c) { h += sideLink(c, "nav-sub ed-sub"); }); });
    h += '<div class="ed-side-btns"><button class="btn ghost" data-act="addModule">' + t("addModule") + "</button></div>";
    h += '<div class="nav-head">' + t("sections") + "</div>";
    secs.forEach(function (s) { h += sideLink(s); s.subs.forEach(function (c) { h += sideLink(c, "nav-sub ed-sub"); }); });
    h += '<div class="ed-side-btns"><button class="btn ghost" data-act="addSection">' + t("addSection") + "</button></div>";
    $("sidebar").innerHTML = h;
  }

  function field(label, key, val, opts) {
    opts = opts || {};
    var id = "f_" + key;
    var input = opts.area ? '<textarea id="' + id + '" data-f="' + key + '" rows="2">' + esc(val) + "</textarea>"
      : '<input id="' + id + '" data-f="' + key + '" value="' + esc(val) + '"' + (opts.list ? ' list="' + opts.list + '"' : "") + (opts.ph ? ' placeholder="' + esc(opts.ph) + '"' : "") + ">";
    return '<label class="fld' + (opts.wide ? " wide" : "") + (/l2/i.test(key) ? " l2f" : "") + '"><span>' + esc(label) + "</span>" + input + (opts.extra || "") + (opts.hint ? "<small>" + esc(opts.hint) + "</small>" : "") + "</label>";
  }

  function ficon(it) {
    if (!it.link && /\/$/.test(it.file || "")) return '<span class="ficon fold">FOLDER</span>';
    if (it.link) return '<span class="ficon ' + (/youtu/.test(it.url) ? "yt" : "web") + '">' + (/youtu/.test(it.url) ? "YT" : "LINK") + "</span>";
    var e = ext(it.file);
    var cls = e === "pdf" ? "pdf" : /pptx?|key|odp/.test(e) ? "ppt" : /docx?|odt|md|txt/.test(e) ? "doc" : /xlsx?|ods|csv/.test(e) ? "xls" : /html?/.test(e) ? "web" : /mp4|webm/.test(e) ? "vid" : "other";
    return '<span class="ficon ' + cls + '">' + esc((/html?/.test(e) ? "PAGE" : e || "file").toUpperCase().slice(0, 5)) + "</span>";
  }
  function missingTag(s, f) { var p = resolvePath(s.folder, f); return root && f && exists[p] === false ? '<span class="tag miss">' + t("notFound") + ": " + esc(base(f)) + "</span>" : ""; }

  function itemRow(s, it, idx, count) {
    if (it.type === "note") return '<div class="ed-note"><code>' + esc(it.text) + '</code><span class="ed-acts"><button class="btn ghost sm" data-act="delItem" data-id="' + it.uid + '">' + t("del") + "</button></span></div>";
    var name = it.link ? (it.title || it.url) : base(it.file);
    var h = '<div class="file ed-item' + (it.hidden ? " is-hidden" : "") + (it.instr ? " is-instr" : "") + (editing === it.uid ? " is-editing" : "") + (picked.has(it.uid) ? " is-picked" : "") + '" draggable="true" data-drag="' + it.uid + '"><span class="ed-handle" title="' + esc(t("dragHelp")) + '">&#8942;&#8942;</span>' +
      '<input type="checkbox" class="ed-pick" data-pick="' + it.uid + '" title="' + esc(t("pickHelp")) + '"' + (picked.has(it.uid) ? " checked" : "") + ">" + ficon(it) +
      '<span class="ed-main"><button type="button" class="ed-grp" data-act="pickGrp" data-g="' + esc(it.group) + '" title="' + esc(t("pickGrpHelp")) + '">' + esc(grpName(it)) + '</button><span class="file-name">' + esc(name) + "</span>" +
      (it.titleL2 ? '<span class="ed-l2">' + esc(it.titleL2) + "</span>" : "") +
      '<span class="ed-tags">' + (it.hidden ? '<span class="tag">' + t("hidden") + "</span>" : "") + (it.instr || s.instr || (parentOf(s) && parentOf(s).instr) ? '<span class="tag instr">' + t("instrTag") + "</span>" : "") +
      (it.l2File ? '<span class="tag l2t">' + t("l2Version") + "</span>" : "") +
      (it.original ? '<span class="tag org">' + esc(ext(it.original).toUpperCase()) + " &#8595;</span>" : "") +
      (it.link ? "" : missingTag(s, it.file) + missingTag(s, it.original) + missingTag(s, it.l2File) + missingTag(s, it.l2Original)) + "</span></span>" +
      '<span class="ed-acts">' +
      '<button class="btn ghost sm" title="' + t("moveUp") + '" data-act="itemUp" data-id="' + it.uid + '"' + (idx === 0 ? " disabled" : "") + ">&#8593;</button>" +
      '<button class="btn ghost sm" title="' + t("moveDown") + '" data-act="itemDown" data-id="' + it.uid + '"' + (idx === count - 1 ? " disabled" : "") + ">&#8595;</button>" +
      (!it.link && /\.html?$/i.test(it.file) && SERVER ? '<button class="btn sm" data-act="pageEdit" data-id="' + it.uid + '">' + t("peEdit") + "</button>" : "") +
      (!it.link && /\.html?$/i.test(it.file) ? '<button class="btn ghost sm" data-act="pageText" data-id="' + it.uid + '">' + t("txEdit") + "</button>" : "") +
      (!it.link && SERVER && root ? '<button class="btn ghost sm" data-act="revealItem" data-id="' + it.uid + '" title="' + esc(t("revealHelp")) + '">' + t("reveal") + "</button>" : "") +
      '<button class="btn ghost sm" data-act="editItem" data-id="' + it.uid + '">' + t("edit") + "</button>" +
      '<button class="btn ghost sm" data-act="moveItem" data-id="' + it.uid + '">' + t("mvBtn") + "</button>" +
      '<button class="btn ghost sm' + (it.instr ? " on" : "") + '" data-act="instrItem" data-id="' + it.uid + '" title="' + esc(t("instrHelp")) + '">' + (it.instr ? t("instrOn") : t("instrOff")) + "</button>" +
      '<button class="btn ghost sm" data-act="hideItem" data-id="' + it.uid + '">' + (it.hidden ? t("show") : t("hide")) + "</button>" +
      '<button class="btn ghost sm danger" data-act="delItem" data-id="' + it.uid + '">' + t("del") + "</button></span></div>";
    if (editing === it.uid) h += itemForm(s, it);
    return h;
  }

  function itemForm(s, it) {
    var up = root ? function (k) { return '<button type="button" class="btn ghost sm" data-act="uploadInto" data-k="' + k + '">' + t("upload") + "</button>"; } : function () { return ""; };
    var auto = LANGS.second ? ((window.COURSE_TRANSLATIONS || {}).words || {})[(it.group || "").toLowerCase()] : "";
    var h = '<div class="ed-form" data-item="' + it.uid + '"><div class="ed-grid">' +
      field(t("group"), "group", it.group, { list: "dlGroups", hint: t("groupHint") }) +
      field(t("groupL2"), "groupL2", it.groupL2, { ph: auto ? t("autoL2") + " " + auto : "" });
    if (it.link) {
      h += field(t("url"), "url", it.url, { wide: true, ph: "https://" }) + field(t("linkTitle"), "title", it.title) + field(t("linkTitleL2"), "titleL2", it.titleL2);
    } else {
      h += field(t("file"), "file", it.file, { wide: true, list: "dlFiles", hint: t("fileHint"), extra: up("file") + (SERVER && root && it.file && !isUrl(it.file) ? '<button type="button" class="btn ghost sm" data-act="renameFile" data-id="' + it.uid + '">' + t("rnBtn") + "</button>" : "") }) +
        field(t("fileTitleL2"), "titleL2", it.titleL2, { hint: t("fileTitleNote") }) +
        field(t("original"), "original", it.original, { list: "dlFiles", hint: t("originalHint"), extra: up("original") }) +
        field(t("l2File"), "l2File", it.l2File, { list: "dlFiles", hint: t("l2FileHint"), extra: up("l2File") }) +
        field(t("l2Original"), "l2Original", it.l2Original, { list: "dlFiles", extra: up("l2Original") });
    }
    h += '</div><div class="ed-form-btns"><button class="btn" data-act="itemDone">' + t("done") + '</button><button class="btn ghost" data-act="itemCancel">' + t("cancel") + "</button></div></div>";
    return h;
  }

  var folderFiles = [], unlisted = [], listedFor = null;
  async function refreshFolder(s) {
    listedFor = s.uid; folderFiles = []; unlisted = [];
    if (!root) return;
    var skip = {};
    s.subs.forEach(function (c) { if (c.folder.indexOf(s.folder + "/") === 0) skip[c.folder.slice(s.folder.length + 1)] = 1; });
    // a sub-page's own folder: skip nothing extra
    var files = await listFolder(s.folder, 2, skip);
    if (listedFor !== s.uid) return;
    folderFiles = files;
    var used = usedPaths();
    unlisted = files.filter(function (f) { return !used[resolvePath(s.folder, f).toLowerCase()]; });
    // a folder copied in with Explorer that nothing uses yet: offer it as ONE folder line
    if (SERVER) {
      var pre = s.folder ? s.folder.toLowerCase() + "/" : "", tops = {}, usedTop = {};
      baseFiles.forEach(function (v, k) {
        if (pre && k.indexOf(pre) !== 0) return;
        var r = v.path.slice(pre.length), i = r.indexOf("/");
        if (i < 0) return;
        var top = r.slice(0, i);
        if (skip[top] || top.charAt(0) === "." || top.charAt(0) === "~" || skipDir(top)) return;
        tops[top] = 1;
      });
      Object.keys(tops).forEach(function (top) {
        if (usedTop[top] || used[resolvePath(s.folder, top + "/").toLowerCase()]) return;
        unlisted = unlisted.filter(function (f) { return f.indexOf(top + "/") !== 0; });
        unlisted.unshift(top + "/");
      });
    }
    renderMain(true);
  }

  function renderMain(fromRefresh) {
    var s = findSec(selected), $m = $("main");
    if (!model) return;
    if (selected === "__site") return renderSite();
    if (selected === "__find") return renderFind(fromRefresh);
    if (!s) { $m.innerHTML = ""; return; }
    var isSub = s.kind === "sub", siblings = isSub ? parentOf(s).subs : model.sections, pos = siblings.indexOf(s);
    var items = s.entries;
    var groups = {}; allSections().forEach(function (x) { x.entries.forEach(function (e) { if (e.type === "item") groups[e.group] = 1; }); });
    var h = '<datalist id="dlGroups">' + Object.keys(groups).map(function (g) { return '<option value="' + esc(g) + '">'; }).join("") + "</datalist>" +
      '<datalist id="dlFiles">' + folderFiles.map(function (f) { return '<option value="' + esc(f) + '">'; }).join("") + "</datalist>";
    h += '<div class="crumbs">' + (isSub ? esc(secName(parentOf(s))) + " › " : "") + esc(t(s.kind === "module" ? "kModule" : s.kind === "sub" ? "kSub" : "kSection")) + "</div>";
    h += '<div class="ed-head"><h1>' + esc(secName(s)) + '</h1><span class="ed-acts">' +
      '<button class="btn ghost sm" data-act="secUp"' + (pos === 0 ? " disabled" : "") + ">&#8593; " + t("moveUp") + "</button>" +
      '<button class="btn ghost sm" data-act="secDown"' + (pos === siblings.length - 1 ? " disabled" : "") + ">&#8595; " + t("moveDown") + "</button>" +
      '<button class="btn ghost sm danger" data-act="secDel">' + t("removePage") + "</button></span></div>";
    h += '<div class="ed-form ed-sec"><div class="ed-grid">' +
      field(t("titleEn"), "s.title", s.title, { hint: s.kind === "module" ? t("moduleTitleHint") : "" }) + field(t("titleL2"), "s.l2", s.l2);
    if (isSub) h += field(t("headingEn"), "s.heading", s.heading, { hint: "e.g. Topics, Examples..." }) + field(t("headingL2"), "s.headingL2", s.headingL2);
    h += field(t("aboutEn"), "s.about", s.about, { area: true }) + field(t("aboutL2"), "s.aboutL2", s.aboutL2, { area: true });
    if (!isSub) h += field(t("hours"), "s.hours", s.hours, { ph: t("hoursHint") });
    h += field(t("folder"), "s.folder", s.folder, { hint: "", extra: SERVER && root && s.folder ? '<button type="button" class="btn ghost sm" data-act="renameFolder">' + t("rnFolder") + "</button>" : "" });
    h += '<label class="fld"><span>' + t("secIcon") + '</span><input data-f="s.icon" value="' + esc(s.icon || "") + '" maxlength="4" placeholder="' + esc(t("secIconPh")) + '"></label>' +
      '<label class="fld"><span>' + t("secColor") + '</span><span class="ed-color"><input type="color" data-f="s.color" value="' + esc(/^#[0-9a-f]{6}$/i.test(s.color || "") ? s.color : "#217a8a") + '">' +
      (s.color ? '<button type="button" class="btn ghost sm" data-act="clearColor">' + t("secColorNone") + "</button>" : '<span class="ed-hint">' + t("secColorOff") + "</span>") + "</span></label>" +
      '<label class="fld ed-check"><input type="checkbox" data-f="s.instr"' + (s.instr ? " checked" : "") + "> <span>" + t("secInstr") + "</span></label>";
    h += "</div></div>";

    if (!isSub) {
      h += '<h2 class="group">' + t("subPages") + '</h2><div class="ed-subs">';
      s.subs.forEach(function (c) { h += '<a href="#" class="chip" data-sel="' + c.uid + '">' + esc((c.heading ? c.heading + " › " : "") + secName(c)) + "</a>"; });
      h += '<button class="btn ghost sm" data-act="addSub">' + t("addSub") + "</button></div>";
    }

    var visible = items.filter(function (e) { return e.type === "item"; });
    h += '<h2 class="group">' + t("materials") + "</h2>";
    if (!items.length) h += '<p class="ed-empty">' + t("noItems") + "</p>";
    else if (visible.some(function (e) { return e.hidden; })) h += '<p class="ed-hint">' + t("hiddenHelp") + "</p>";
    if (pickedFor !== s.uid) { picked.clear(); pickedFor = s.uid; }
    if (visible.length) {
      var np = visible.filter(function (e) { return picked.has(e.uid); }).length;
      h += '<div class="ed-sortbar"><button class="btn ghost sm" data-act="pickAll">' + (np === visible.length ? t("pickNone") : t("pickAll")) + "</button>" +
        '<span class="ed-hint">' + (np ? t("pickedN").replace("{n}", np) : t("pickTip")) + "</span>" +
        (np ? '<label class="fld"><span>' + t("pickTo") + '</span><input id="pickGroup" list="dlGroups" placeholder="' + esc(t("groupHint")) + '"></label><button class="btn sm" data-act="setGroup">' + t("pickSet") + "</button>" +
          (SERVER && root ? '<button class="btn ghost sm" data-act="pickIntoDir">' + t("pickIntoDir") + "</button>" : "") +
          '<button class="btn ghost sm" data-act="pickFold">' + t("pickFold") + "</button>" +
          '<button class="btn ghost sm danger" data-act="pickRemove">' + t("pickRemove") + "</button>" : "") + "</div>";
    }
    h += '<div class="files">';
    items.forEach(function (it, i) { h += itemRow(s, it, i, items.length); });
    h += "</div>";

    // add panel
    h += '<div class="ed-add"><h2 class="group">' + t("addHead") + "</h2>" +
      '<div class="ed-add-row"><label class="fld"><span>' + t("groupForNew") + '</span><input id="newGroup" list="dlGroups" value="' + esc(groupFor(s)) + '" placeholder="' + esc(t("groupHint")) + '"></label>' +
      '<button class="btn" data-act="uploadNew">' + t("uploadFiles") + "</button>" +
      (SERVER && root ? '<button class="btn" data-act="uploadDir">' + t("uploadDir") + "</button>" : "") +
      (SERVER && root ? '<button class="btn ghost" data-act="newDir">' + t("newDir") + "</button>" : "") +
      '<button class="btn ghost" data-act="addByName">' + t("addByName") + "</button>" +
      '<button class="btn ghost" data-act="addLink">' + t("addLink") + "</button>" +
      (SERVER && root ? '<button class="btn ghost" data-act="newPage">' + t("npBtn") + "</button>" : "") + "</div>" +
      '<p class="ed-hint">' + (root ? t("uploadNote") : t("uploadOffline")) + " <code>" + esc(s.folder || "/") + "</code></p>" +
      (SERVER && root ? '<div class="ed-dropzone">' + t("dropHint") + "</div>" : "");
    if (root) {
      h += '<h3 class="ed-h3">' + t("unlisted") + "</h3>";
      if (!unlisted.length) h += '<p class="ed-hint">' + t("noUnlisted") + "</p>";
      else {
        h += '<div class="ed-unlisted">';
        unlisted.forEach(function (f) { h += '<div class="ed-ul"><span>' + esc(f) + '</span><button class="btn ghost sm" data-act="addUnlisted" data-f="' + esc(f) + '">' + t("add") + "</button></div>"; });
        h += "</div>";
      }
    }
    h += "</div>";
    var scroll = $m.scrollTop;
    $m.innerHTML = h;
    $m.scrollTop = scroll;
    if (!fromRefresh) { if (listedFor !== s.uid) { folderFiles = []; unlisted = []; } refreshFolder(s); checkExists(s); }
  }
  var lastGroup = "Files", picked = new Set(), pickedFor = null, allDirs = new Set();
  // files inside sub-folders become ONE folder line per first sub-folder ("Manuals/"), unless
  // isUsed says some file of that sub-folder is already on the site as its own line
  function collapseToFolders(files, isUsed) {
    var out = [], seen = {};
    files.forEach(function (f) {
      var i = f.indexOf("/");
      if (i < 0) { out.push(f); return; }
      var top = f.slice(0, i);
      if (skipDir(top) || (isUsed && isUsed(top))) { out.push(f); return; }
      if (!seen[top.toLowerCase()]) { seen[top.toLowerCase()] = 1; out.push(top + "/"); }
    });
    var nat = function (a, b) { return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }); };
    return out.filter(function (f) { return !/\/$/.test(f); }).sort(nat).concat(out.filter(function (f) { return /\/$/.test(f); }).sort(nat));
  }
  // the category for new files is remembered per page (it used to start as "Slides" everywhere)
  function groupKey(s) { return "course-ed-group:" + (s && s.folder || ""); }
  function groupFor(s) { try { return localStorage.getItem(groupKey(s)) || "Files"; } catch (e) { return "Files"; } }

  // ---------------------------------------------------------------- actions
  function newItem(over) {
    var it = { type: "item", uid: uid(), hidden: false, group: lastGroup || "Files", groupL2: "", link: false, file: "", url: "", title: "", titleL2: "", original: "", l2File: "", l2Original: "" };
    for (var k in over) it[k] = over[k];
    return it;
  }
  function guessCompanions(s, it) {
    // PDF with a .pptx/.docx next to it -> original; "(EN)" with a "(DE)" twin -> second-language version
    var b = it.file.replace(/\.[^.]+$/, "");
    if (!it.original && ext(it.file) === "pdf") {
      folderFiles.some(function (f) { if (f.replace(/\.[^.]+$/, "") === b && /^(pptx|docx|xlsx|odp|odt|md)$/.test(ext(f))) { it.original = f; return true; } return false; });
    }
    var c1 = new RegExp("\\(" + L1().code + "\\)", "i");
    if (LANGS.second && !it.l2File && c1.test(it.file)) {
      var twin = it.file.replace(c1, "(" + L2().code + ")");
      folderFiles.some(function (f) { if (f.toLowerCase() === twin.toLowerCase()) { it.l2File = f; return true; } return false; });
      if (it.l2File && it.original) {
        var tb = it.l2File.replace(/\.[^.]+$/, "");
        folderFiles.some(function (f) { if (f.replace(/\.[^.]+$/, "") === tb && ext(f) === ext(it.original)) { it.l2Original = f; return true; } return false; });
      }
    }
  }
  function readGroup() {
    var g = $("newGroup"); lastGroup = clean(g ? g.value : lastGroup) || "Files";
    try { localStorage.setItem(groupKey(findSec(selected)), lastGroup); } catch (e) {}
    return lastGroup;
  }

  function readForm(form, target) {
    Array.prototype.forEach.call(form.querySelectorAll("[data-f]"), function (inp) {
      var k = inp.getAttribute("data-f"), v = inp.value;
      if (v.indexOf("`") >= 0) { v = v.replace(/`/g, "'"); toast(t("errBacktick")); }
      if (k.indexOf("s.") === 0) return;
      target[k] = k === "file" || k === "original" || k === "l2File" || k === "l2Original" ? v.trim().replace(/\\/g, "/") : v.trim();
    });
  }

  async function onAct(act, el) {
    var s = findSec(selected), it = s && el.getAttribute("data-id") ? findItem(s, el.getAttribute("data-id")) : null, idx = it ? s.entries.indexOf(it) : -1;
    switch (act) {
      case "connect": return connect();
      case "zip": if (busyN) { toast(t("busyWait")); return; } return busy(SERVER ? "busyPub" : "busySave", downloadChanges);
      case "forget": return forgetChanges();
      case "settings": return settingsBox(false);
      case "update": return updateBox();
      case "save": if (busyN) { toast(t("busyWait")); return; } return save();
      case "download": return download();
      case "itemUp": if (idx > 0) { s.entries.splice(idx - 1, 0, s.entries.splice(idx, 1)[0]); touch(); renderMain(true); } return;
      case "itemDown": if (idx >= 0 && idx < s.entries.length - 1) { s.entries.splice(idx + 1, 0, s.entries.splice(idx, 1)[0]); touch(); renderMain(true); } return;
      case "hideItem": it.hidden = !it.hidden; touch(); renderMain(true); return;
      case "instrItem": it.instr = !it.instr; touch(); renderMain(true); return;
      case "moveItem": return moveDialog(s, it, null);
      case "renameFile": return renameFile(s, it);
      case "renameFolder": return renameFolder(s);
      case "clearColor": s.color = ""; touch(); renderSide(); renderMain(true); return;
      case "siteSettings": closeOpenForm(); selected = "__site"; editing = null; renderSide(); renderMain(); return;
      case "findFiles": closeOpenForm(); selected = "__find"; editing = null; renderSide(); renderMain(); return;
      case "ffAddSec": return ffAdd(el.getAttribute("data-sec"));
      case "ffAddAll": return ffAdd(null);
      case "ffShow": return ffShow(el.getAttribute("data-id"));
      case "ffShowAll": return ffShow(null);
      case "ffNewSec": return ffNewSection(el.getAttribute("data-folder"));
      case "ffImport": return ffImport();
      case "newPage": return newPage(s);
      case "pageEdit": return window.COURSE_PAGE_EDITOR.open(resolvePath(s.folder, it.file), peHost());
      case "delItem":
        if (await confirmBox(t("confirmRemoveItem"))) { s.entries.splice(idx, 1); if (editing === it.uid) editing = null; touch(); renderSide(); refreshFolder(s); renderMain(true); }
        return;
      case "pageText": return openPageText(resolvePath(s.folder, it.file));
      case "pxBack": case "pxSave": case "pxMore": case "pxFilter": case "pxUndo": return pxAct(act, el);
      case "pxTab": case "picAdd": case "picReplace": case "picRemove": case "picUndo": case "picUndoNew": case "phUpload": case "phSave":
      case "phUp": case "phDown": case "phHide": case "phRemove": case "phReplace": return picAct(act, el);
      case "editItem": editing = editing === it.uid ? null : it.uid; renderMain(true); return;
      case "itemCancel": {
        var f0 = el.closest(".ed-form"), it0 = findItem(s, f0.getAttribute("data-item"));
        if (it0 && it0.isNew) s.entries.splice(s.entries.indexOf(it0), 1);
        editing = null; renderMain(true); return;
      }
      case "itemDone": {
        var form = el.closest(".ed-form"), target = findItem(s, form.getAttribute("data-item")), tmp = {};
        readForm(form, tmp);
        if (target.link) {
          if (!/^[a-z]+:\/\/\S+$/i.test(tmp.url || "")) { toast(t("needLink"), true); return; }
          if (!tmp.title) tmp.title = tmp.url.replace(/^[a-z]+:\/\//i, "").split("/")[0];
        } else if (!tmp.file) { toast(t("needFile"), true); return; }
        for (var k in tmp) target[k] = tmp[k];
        if (!target.group) target.group = "Files";
        delete target.isNew; editing = null; exists = {};
        touch(); renderSide(); refreshFolder(s); renderMain(true); checkExists(s); return;
      }
      case "uploadInto": {
        var files = await pickFiles(false); if (!files.length) return;
        var nm = await copyIn(s.folder, files[0]); if (!nm) return;
        var inp = el.closest(".fld").querySelector("input"); inp.value = nm;
        refreshFolder(s); return;
      }
      case "uploadDir": {
        var dl = await pickFolderFiles(); if (!dl.length) return;
        return dropInto(s, dl.map(function (f) { return { file: f, rel: f.webkitRelativePath || f.name }; }));
      }
      case "uploadNew": {
        var g = readGroup(), fl = await pickFiles(true); if (!fl.length) return;
        if (!root) toast(t("noUploadOffline"), true);
        for (var i = 0; i < fl.length; i++) {
          var name = fl[i].name;
          if (root) { name = await copyIn(s.folder, fl[i]); if (!name) continue; }
          var ni = newItem({ group: g, file: name });
          s.entries.push(ni);
        }
        if (root) { await refreshFolder(s); s.entries.forEach(function (e) { if (e.type === "item" && !e.link && fl.some(function (f) { return f.name === e.file; })) guessCompanions(s, e); }); }
        touch(); renderSide(); renderMain(); return;
      }
      case "addUnlisted": {
        var uf = el.getAttribute("data-f"), ni2 = newItem({ group: /\/$/.test(uf) ? "Folders" : readGroup(), file: uf });
        if (!/\/$/.test(uf)) guessCompanions(s, ni2);
        s.entries.push(ni2); touch(); renderSide(); refreshFolder(s); renderMain(true); return;
      }
      case "pickAll": {
        var vis = s.entries.filter(function (e) { return e.type === "item"; }), all = vis.every(function (e) { return picked.has(e.uid); });
        vis.forEach(function (e) { if (all) picked.delete(e.uid); else picked.add(e.uid); });
        renderMain(true); return;
      }
      case "pickGrp": {
        var gg = el.getAttribute("data-g"), same = s.entries.filter(function (e) { return e.type === "item" && e.group === gg; });
        var allp = same.every(function (e) { return picked.has(e.uid); });
        same.forEach(function (e) { if (allp) picked.delete(e.uid); else picked.add(e.uid); });
        renderMain(true); return;
      }
      case "revealItem": {
        var ri = findItem(s, el.getAttribute("data-id")); if (!ri) return;
        try { await api("POST", "/api/reveal", JSON.stringify({ path: resolvePath(s.folder, ri.file).replace(/\/+$/, "") })); toast(t("revealDone")); }
        catch (e) { toast(e.status === 404 ? t("notFound") + ": " + ri.file : t("saveFailed") + " " + (e.message || e), true); }
        return;
      }
      case "pickRemove": {
        var nr = s.entries.filter(function (e) { return e.type === "item" && picked.has(e.uid); }).length;
        var cr = await modal(t("pickRemove"), "<p>" + esc(t("pickRemoveQ").replace("{n}", nr)) + "</p>", [{ label: t("pickRemove"), danger: true }, { label: t("cancel"), ghost: true }]);
        if (cr.i !== 0) return;
        s.entries = s.entries.filter(function (e) { return !(e.type === "item" && picked.has(e.uid)); });
        picked.clear(); touch(); renderSide(); refreshFolder(s); renderMain(true);
        toast(t("pickRemoved").replace("{n}", nr)); return;
      }
      case "pickFold": {
        // lines of files in sub-folders -> one folder line per sub-folder (files stay where they are)
        var byTop = {}, firstAt = {}, out = [], nf = 0;
        s.entries.forEach(function (e, i) {
          if (!(e.type === "item" && picked.has(e.uid) && !e.link)) return;
          var f = e.file.replace(/^\/+/, ""), j = f.indexOf("/");
          if (j < 0 || /\/$/.test(f)) return;
          var top = f.slice(0, j); byTop[top] = (byTop[top] || 0) + 1; nf++;
          if (!(top in firstAt)) firstAt[top] = e.uid;
        });
        if (!nf) { toast(t("pickFoldNone"), true); return; }
        s.entries.forEach(function (e) {
          if (e.type === "item" && picked.has(e.uid) && !e.link) {
            var f = e.file.replace(/^\/+/, ""), j = f.indexOf("/");
            if (j >= 0 && !/\/$/.test(f)) {
              var top = f.slice(0, j);
              if (firstAt[top] === e.uid && !s.entries.some(function (o) { return o.type === "item" && o.file === top + "/"; })) out.push(newItem({ group: "Folders", file: top + "/" }));
              return;
            }
          }
          out.push(e);
        });
        s.entries = out; picked.clear(); exists = {}; touch(); renderSide(); refreshFolder(s); renderMain();
        toast(t("pickFolded").replace("{n}", nf).replace("{d}", Object.keys(byTop).length)); return;
      }
      case "pickIntoDir": {
        var rd = await modal(t("pickIntoDir"), '<label class="fld"><span>' + t("dirName") + '</span><input name="d" value="' + esc(readGroup() === "Files" ? "" : lastGroup) + '"></label><p class="ed-hint">' + esc(t("pickIntoHelp")) + "</p>", [{ label: t("ok") }, { label: t("cancel"), ghost: true }]);
        if (rd.i !== 0) return;
        var dn = clean(rd.values.d || "").replace(/[\\\/:*?"<>|]+/g, " ").trim();
        if (!dn) return;
        var dirPath = resolvePath(s.folder, dn), moved2 = 0, fails = [];
        await api("POST", "/api/mkdir", JSON.stringify({ path: dirPath }));
        var mv2 = s.entries.filter(function (e) { return e.type === "item" && picked.has(e.uid) && !e.link; });
        for (var mi = 0; mi < mv2.length; mi++) {
          var e2 = mv2[mi], files2 = [e2.file, e2.original, e2.l2File, e2.l2Original].filter(Boolean);
          try {
            for (var fi = 0; fi < files2.length; fi++) {
              var from = resolvePath(s.folder, files2[fi]);
              if (/\/$/.test(from)) from = from.replace(/\/+$/, "");
              await api("POST", "/api/move", JSON.stringify({ from: from, to: dirPath + "/" + base(files2[fi]) }));
            }
            moved2++;
          } catch (er) { fails.push(base(e2.file) + ": " + (er.code === "exists" ? t("dirExists") : (er.message || er))); picked.delete(e2.uid); }
        }
        // the moved files are now inside the folder: one folder line instead of their lines
        var put = false, out2 = [];
        s.entries.forEach(function (e) {
          if (e.type === "item" && picked.has(e.uid)) { if (!put && !s.entries.some(function (o) { return o.type === "item" && o.file === dn + "/"; })) out2.push(newItem({ group: "Folders", file: dn + "/" })); put = true; return; }
          out2.push(e);
        });
        if (!put && !s.entries.some(function (o) { return o.type === "item" && o.file === dn + "/"; })) out2.push(newItem({ group: "Folders", file: dn + "/" }));
        s.entries = out2; picked.clear();
        await refreshList(); touch(); await save(); renderSide(); refreshFolder(s); renderMain();
        if (fails.length) modal(t("pickIntoDir"), "<p>" + esc(t("pickIntoDone").replace("{n}", moved2).replace("{d}", dn)) + '</p><pre style="white-space:pre-wrap;font-size:12px;max-height:40vh;overflow:auto">' + esc(fails.join("\n")) + "</pre>", [{ label: t("ok") }]);
        else toast(t("pickIntoDone").replace("{n}", moved2).replace("{d}", dn));
        return;
      }
      case "newDir": {
        var rn = await modal(t("newDir"), '<label class="fld"><span>' + t("dirName") + '</span><input name="d"></label><p class="ed-hint">' + esc(t("newDirHelp")) + "</p>", [{ label: t("ok") }, { label: t("cancel"), ghost: true }]);
        if (rn.i !== 0) return;
        var nd = clean(rn.values.d || "").replace(/[\\\/:*?"<>|]+/g, " ").trim();
        if (!nd) return;
        await api("POST", "/api/mkdir", JSON.stringify({ path: resolvePath(s.folder, nd) }));
        allDirs.add(resolvePath(s.folder, nd).toLowerCase());
        if (!s.entries.some(function (o) { return o.type === "item" && o.file === nd + "/"; })) s.entries.push(newItem({ group: "Folders", file: nd + "/" }));
        exists = {}; touch(); renderSide(); renderMain();
        toast(t("newDirDone").replace("{d}", nd)); return;
      }
      case "setGroup": {
        var ng = clean(($("pickGroup") || {}).value || "");
        if (!ng) { toast(t("pickEmpty"), true); return; }
        var ngL2 = "";
        allSections().forEach(function (x) { x.entries.forEach(function (e) { if (e.type === "item" && e.group === ng && e.groupL2 && !ngL2) ngL2 = e.groupL2; }); });
        var moved = 0;
        s.entries.forEach(function (e) { if (e.type === "item" && picked.has(e.uid)) { e.group = ng; e.groupL2 = ngL2; moved++; } });
        // keep each category together: the moved files go after the last file already in it
        var keep = s.entries.filter(function (e) { return !(e.type === "item" && picked.has(e.uid)); }), mv = s.entries.filter(function (e) { return e.type === "item" && picked.has(e.uid); });
        var at = -1; keep.forEach(function (e, i) { if (e.type === "item" && e.group === ng) at = i; });
        s.entries = at < 0 ? keep.concat(mv) : keep.slice(0, at + 1).concat(mv, keep.slice(at + 1));
        picked.clear(); touch(); renderSide(); renderMain(true);
        toast(t("pickDone").replace("{n}", moved).replace("{g}", ng)); return;
      }
      case "addByName": { var ni3 = newItem({ group: readGroup(), isNew: true }); s.entries.push(ni3); editing = ni3.uid; renderMain(true); focusForm(); return; }
      case "addLink": { var ni4 = newItem({ group: readGroup() === "Slides" ? "Online" : lastGroup, link: true, isNew: true }); s.entries.push(ni4); editing = ni4.uid; renderMain(true); focusForm(); return; }
      case "secUp": case "secDown": {
        var sib = s.kind === "sub" ? parentOf(s).subs : model.sections, p = sib.indexOf(s), q = act === "secUp" ? p - 1 : p + 1;
        if (q < 0 || q >= sib.length) return;
        sib.splice(q, 0, sib.splice(p, 1)[0]); touch(); renderSide(); renderMain(true); return;
      }
      case "secDel": {
        if (!(await confirmBox(t("confirmRemovePage")))) return;
        if (s.kind === "sub") { var par = parentOf(s); par.subs.splice(par.subs.indexOf(s), 1); selected = par.uid; }
        else { model.sections.splice(model.sections.indexOf(s), 1); selected = model.sections[0] ? model.sections[0].uid : null; }
        touch(); renderSide(); renderMain(); return;
      }
      case "addModule": return addPage("module");
      case "addSection": return addPage("section");
      case "addSub": return addPage("sub");
    }
  }
  function focusForm() { setTimeout(function () { var f = document.querySelector(".ed-form[data-item] input[data-f='file'], .ed-form[data-item] input[data-f='url']"); if (f) { f.scrollIntoView({ block: "center" }); f.focus(); } }, 30); }

  async function addPage(kind) {
    var s = findSec(selected), parent = kind === "sub" ? (s.kind === "sub" ? parentOf(s) : s) : null;
    var nextNum = 1;
    model.sections.forEach(function (x) { var m = x.title.match(/^(\d+)/); if (x.kind === "module" && m) nextNum = Math.max(nextNum, +m[1] + 1); });
    var html = '<div class="ed-grid">';
    if (kind === "sub") html += '<label class="fld"><span>' + t("headingEn") + '</span><input name="heading" value="' + esc((parent.subs[0] && parent.subs[0].heading) || "Pages") + '"></label>';
    html += '<label class="fld"><span>' + t("titleEn") + '</span><input name="title" value="' + (kind === "module" ? ("0" + nextNum).slice(-2) + " " : "") + '"></label>' +
      '<label class="fld l2f"><span>' + t("titleL2") + '</span><input name="l2"></label></div>';
    var r = await modal(t(kind === "module" ? "newModule" : kind === "sub" ? "newSub" : "newSection"), html, [{ label: t("create") }, { label: t("cancel"), ghost: true }]);
    if (r.i !== 0) return;
    var title = cleanPart(r.values.title).replace(/>/g, "-");
    if (!title || (kind === "module" && /^\d+$/.test(title))) { toast(t("needTitle"), true); return; }
    var folder;
    if (kind === "module") folder = "02 Modules/" + folderSafe(title);
    else if (kind === "section") folder = folderSafe(title);
    else folder = parent.folder + "/" + (r.values.heading && r.values.heading !== "Pages" ? folderSafe(r.values.heading) + "/" : "") + folderSafe(title);
    var ns = { uid: uid(), kind: kind, title: title, heading: kind === "sub" ? cleanPart(r.values.heading) || "Pages" : "", headingL2: "", folder: folder,
               l2: clean(r.values.l2), about: "", aboutL2: "", hours: "", entries: [], subs: [] };
    if (kind === "sub") parent.subs.push(ns);
    else if (kind === "module") {
      var lastMod = -1; model.sections.forEach(function (x, i) { if (x.kind === "module") lastMod = i; });
      model.sections.splice(lastMod + 1, 0, ns);
    } else model.sections.push(ns);
    if (root) { try { await dirAt(folder, true); toast(t("folderMade") + ": " + folder); } catch (e) { toast(e.message, true); } }
    selected = ns.uid; touch(); renderSide(); renderMain();
  }

  function onSecField(inp) {
    var s = findSec(selected); if (!s) return;
    var k = inp.getAttribute("data-f").slice(2), v = inp.type === "checkbox" ? inp.checked : inp.value;
    if (inp.type === "checkbox") { s[k] = v; touch(); renderMain(true); return; }
    if (v.indexOf("`") >= 0) { v = v.replace(/`/g, "'"); inp.value = v; toast(t("errBacktick")); }
    if (k === "folder") v = v.replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
    s[k] = v; touch();
    if (k === "title" || k === "l2") { renderSide(); var h1 = document.querySelector(".ed-head h1"); if (h1) h1.textContent = secName(s); }
    if (k === "folder") { exists = {}; clearTimeout(onSecField.t); onSecField.t = setTimeout(function () { refreshFolder(s); checkExists(s); }, 600); }
  }

  // ---------------------------------------------------------------- moving, renaming, finding files (program mode)
  async function refreshList() {
    if (!SERVER) return;
    var j = await (await api("GET", "/api/list")).json(), m = new Map();
    j.files.forEach(function (f) { m.set(f[0].toLowerCase(), { path: f[0], size: f[1] }); });
    allDirs = new Set((j.dirs || []).map(function (d) { return d.toLowerCase(); }));
    baseFiles = m; exists = {};
  }
  async function moveOnDisk(from, to) {
    try { await api("POST", "/api/move", JSON.stringify({ from: from, to: to })); return true; }
    catch (e) {
      if (e.code === "exists") toast(t("mvExists") + " " + to, true);
      else toast(t("mvFailed") + " " + (e.message || e), true);
      return false;
    }
  }
  function sectionOptions(cur) {
    var h = "";
    model.sections.forEach(function (x) {
      h += '<option value="' + x.uid + '"' + (x === cur ? " selected" : "") + ">" + esc(secName(x)) + "</option>";
      x.subs.forEach(function (c) { h += '<option value="' + c.uid + '"' + (c === cur ? " selected" : "") + ">&nbsp;&nbsp;&nbsp;› " + esc(secName(c)) + "</option>"; });
    });
    return h;
  }
  async function moveDialog(s, it, target) {
    closeOpenForm();
    var canFiles = SERVER && root && !it.link;
    var r = await modal(t("mvHead"), '<p class="ed-hint">' + esc(it.link ? it.title || it.url : base(it.file)) + "</p>" +
      '<label class="fld"><span>' + t("mvTo") + '</span><select name="to">' + sectionOptions(target || s) + "</select></label>" +
      '<label class="fld"><span>' + t("group") + '</span><input name="group" value="' + esc(it.group) + '" list="dlGroups"></label>' +
      (canFiles ? '<label class="fld ed-check"><input type="checkbox" name="files" checked> <span>' + t("mvFiles") + "</span></label>" : ""),
      [{ label: t("mvGo") }, { label: t("cancel"), ghost: true }]);
    if (r.i !== 0) return;
    var box = document.querySelector("#modal input[name=files]");
    var to = findSec(r.values.to), withFiles = canFiles && (box ? box.checked : true);
    if (!to) return;
    it.group = clean(r.values.group) || it.group;
    await moveItem(s, it, to, withFiles);
  }
  async function moveItem(s, it, to, withFiles) {
    var keys = ["file", "original", "l2File", "l2Original"], movedAny = false;
    if (to !== s && !it.link) {
      for (var i = 0; i < keys.length; i++) {
        var f = it[keys[i]]; if (!f || isUrl(f)) continue;
        var from = resolvePath(s.folder, f);
        if (withFiles && f.charAt(0) !== "/") {
          var name = base(f) + (/\/$/.test(f) ? "/" : ""), dest = resolvePath(to.folder, name);
          if (dest.toLowerCase() !== from.toLowerCase()) {
            if (await pathExists(dest)) { toast(t("mvExists") + " " + dest, true); return; }
            if (!(await moveOnDisk(from, dest))) return;
            movedAny = true;
            // a page's own picture folder ("<page> files") goes with it
            if (/\.html?$/i.test(name)) {
              var pf = dirOf(from) ? dirOf(from) + "/" + name.replace(/\.[^.]+$/, "") + " files" : name.replace(/\.[^.]+$/, "") + " files";
              var hasPf = Array.from(baseFiles.keys()).some(function (k) { return k.indexOf(pf.toLowerCase() + "/") === 0; });
              if (hasPf) await moveOnDisk(pf, resolvePath(to.folder, name.replace(/\.[^.]+$/, "") + " files"));
            }
          }
          it[keys[i]] = name;
        } else if (f.charAt(0) !== "/") it[keys[i]] = "/" + from;
      }
    }
    s.entries.splice(s.entries.indexOf(it), 1);
    to.entries.push(it);
    if (movedAny) { await refreshList(); dirty = true; await save(); }
    else touch();
    renderSide(); renderMain();
    toast(t("mvDone") + " " + secName(to));
  }
  async function renameFile(s, it) {
    closeOpenForm();
    var old = it.file, oldPath = resolvePath(s.folder, old), e = old.match(/\.[^.\/]+$/), ex = e ? e[0] : "";
    var r = await modal(t("rnHead"), '<label class="fld"><span>' + t("rnNew") + '</span><input name="n" value="' + esc(base(old).replace(/\.[^.]+$/, "")) + '"></label><p class="ed-hint">' + esc(ex) + "</p>",
      [{ label: t("rnGo") }, { label: t("cancel"), ghost: true }]);
    if (r.i !== 0) return;
    var nm = folderSafe(r.values.n); if (!nm) return;
    var newRel = (old.indexOf("/") >= 0 ? old.slice(0, old.lastIndexOf("/") + 1) : "") + nm + ex;
    var newPath = resolvePath(s.folder, newRel);
    if (newPath === oldPath) return;
    if (!(await moveOnDisk(oldPath, newPath))) return;
    if (/\.html?$/i.test(ex)) {
      var pf = oldPath.replace(/\.[^.]+$/, "") + " files";
      if (Array.from(baseFiles.keys()).some(function (k) { return k.indexOf(pf.toLowerCase() + "/") === 0; })) {
        await moveOnDisk(pf, newPath.replace(/\.[^.]+$/, "") + " files");
        try { var html = await readText(newPath); html = html.split(encodeURI(base(pf)) + "/").join(encodeURI(nm + " files") + "/").split(base(pf) + "/").join(nm + " files/"); await writeFile(newPath, html); } catch (x) {}
      }
    }
    // every line that uses this file
    allSections().forEach(function (x) { x.entries.forEach(function (y) {
      if (y.type !== "item" || y.link) return;
      ["file", "original", "l2File", "l2Original"].forEach(function (k) {
        if (y[k] && resolvePath(x.folder, y[k]).toLowerCase() === oldPath.toLowerCase()) y[k] = y[k].charAt(0) === "/" ? "/" + newPath : (x === s ? newRel : "/" + newPath);
      });
    }); });
    await refreshList(); dirty = true; await save(); renderMain();
  }
  async function renameFolder(s) {
    var old = s.folder;
    var r = await modal(t("rnFolder"), '<label class="fld"><span>' + t("folder") + '</span><input name="n" value="' + esc(old.split("/").pop()) + '"></label><p class="ed-hint">' + esc(t("rnFolderHelp")) + "</p>",
      [{ label: t("rnGo") }, { label: t("cancel"), ghost: true }]);
    if (r.i !== 0) return;
    var nm = folderSafe(r.values.n); if (!nm) return;
    var nf = (old.indexOf("/") >= 0 ? old.slice(0, old.lastIndexOf("/") + 1) : "") + nm;
    if (nf === old) return;
    if (!(await moveOnDisk(old, nf))) return;
    var lo = old.toLowerCase();
    allSections().forEach(function (x) {
      if (x.folder.toLowerCase() === lo) x.folder = nf;
      else if (x.folder.toLowerCase().indexOf(lo + "/") === 0) x.folder = nf + x.folder.slice(old.length);
      x.entries.forEach(function (y) { if (y.type !== "item" || y.link) return; ["file", "original", "l2File", "l2Original"].forEach(function (k) {
        if (y[k] && y[k].charAt(0) === "/" && y[k].slice(1).toLowerCase().indexOf(lo + "/") === 0) y[k] = "/" + nf + y[k].slice(1 + old.length);
      }); });
    });
    await refreshList(); dirty = true; await save(); renderSide(); renderMain();
  }

  // drag and drop: reorder in the list, or drop on a page in the left menu to move it there
  var dragId = null;
  document.addEventListener("dragstart", function (e) {
    var row = e.target.closest && e.target.closest("[data-drag]"); if (!row) return;
    dragId = row.getAttribute("data-drag"); row.classList.add("dragging");
    try { e.dataTransfer.setData("text/plain", dragId); e.dataTransfer.effectAllowed = "move"; } catch (x) {}
  });
  document.addEventListener("dragend", function () {
    dragId = null;
    Array.prototype.forEach.call(document.querySelectorAll(".dragging,.drop-before,.drop-after,.drop-into"), function (x) { x.classList.remove("dragging", "drop-before", "drop-after", "drop-into"); });
  });
  document.addEventListener("dragover", function (e) {
    if (!dragId) return;
    var row = e.target.closest && e.target.closest("[data-drag]"), nav = e.target.closest && e.target.closest("#sidebar [data-sel]");
    Array.prototype.forEach.call(document.querySelectorAll(".drop-before,.drop-after,.drop-into"), function (x) { x.classList.remove("drop-before", "drop-after", "drop-into"); });
    if (row && row.getAttribute("data-drag") !== dragId) {
      e.preventDefault(); var r = row.getBoundingClientRect();
      row.classList.add(e.clientY < r.top + r.height / 2 ? "drop-before" : "drop-after");
    } else if (nav && nav.getAttribute("data-sel") !== selected) { e.preventDefault(); nav.classList.add("drop-into"); }
  });
  document.addEventListener("drop", function (e) {
    if (!dragId) return;
    var s = findSec(selected), it = s && findItem(s, dragId);
    var row = e.target.closest && e.target.closest("[data-drag]"), nav = e.target.closest && e.target.closest("#sidebar [data-sel]");
    e.preventDefault();
    if (!s || !it) return;
    if (row && row.getAttribute("data-drag") !== dragId) {
      var other = findItem(s, row.getAttribute("data-drag")); if (!other) return;
      var r = row.getBoundingClientRect(), after = e.clientY >= r.top + r.height / 2;
      s.entries.splice(s.entries.indexOf(it), 1);
      s.entries.splice(s.entries.indexOf(other) + (after ? 1 : 0), 0, it);
      touch(); renderMain(true);
    } else if (nav) {
      var to = findSec(nav.getAttribute("data-sel"));
      if (to && to !== s) moveDialog(s, it, to);
    }
    dragId = null;
  });

  // ---------------------------------------------------------------- site settings page
  function renderSite() {
    var st = model.site || (model.site = { title: "", titleL2: "", intro: "", introL2: "" });
    var h = '<div class="ed-head"><h1>' + t("siteBtn") + "</h1></div>" +
      '<div class="ed-form ed-sec"><div class="ed-grid">' +
      '<label class="fld"><span>' + t("siteTitle") + '</span><input data-site="title" value="' + esc(st.title) + '" placeholder="My course"></label>' +
      '<label class="fld"><span>' + t("siteMark") + '</span><input data-site="mark" value="' + esc(st.mark) + '" maxlength="4" placeholder="' + esc(((st.title || "Course").match(/[A-Za-z0-9\u00C0-\uFFFF]+/g) || ["C"]).slice(0, 3).map(function (w) { return w.charAt(0).toUpperCase(); }).join("")) + '"></label>' +
      '<label class="fld l2f"><span>' + t("siteTitleL2") + '</span><input data-site="titleL2" value="' + esc(st.titleL2) + '"></label>' +
      '<label class="fld wide"><span>' + t("siteIntro") + '</span><textarea data-site="intro" rows="3">' + esc(st.intro) + "</textarea></label>" +
      '<label class="fld wide l2f"><span>' + t("siteIntroL2") + '</span><textarea data-site="introL2" rows="3">' + esc(st.introL2) + "</textarea></label>" +
      "</div></div>" +
      '<h2 class="group">' + t("siteLangs") + '</h2><p class="ed-hint">' + t("siteLangsHelp") + "</p>" +
      '<div class="ed-form ed-sec"><div class="ed-grid">' +
      '<label class="fld"><span>' + t("siteLang1") + '</span><input data-lang-slot="0" value="' + esc(langPart(st.languages, 0) || "en English") + '" placeholder="en English"></label>' +
      '<label class="fld"><span>' + t("siteLang2") + '</span><input data-lang-slot="1" value="' + esc(langPart(st.languages, 1)) + '" placeholder="de Deutsch"></label>' +
      "</div></div>" +
      '<h2 class="group">' + t("siteOrder") + '</h2><p class="ed-hint">' + t("siteOrderHelp") + "</p>" +
      '<h2 class="group">' + t("siteInstr") + '</h2><p class="ed-hint">' + t("siteInstrHelp") + "</p>";
    $("main").innerHTML = h;
  }
  function langPart(v, i) { return (String(v || "").split("|")[i] || "").trim(); }
  document.addEventListener("change", function (e) {
    var pk = e.target.getAttribute && e.target.getAttribute("data-pick");
    if (pk) { if (e.target.checked) picked.add(pk); else picked.delete(pk); renderMain(true); return; }
  });
  document.addEventListener("change", function (e) {
    var slot = e.target.getAttribute && e.target.getAttribute("data-lang-slot"); if (slot == null || !model) return;
    var st = model.site = model.site || {}, a = [langPart(st.languages, 0) || "en English", langPart(st.languages, 1)];
    a[+slot] = clean(e.target.value).replace(/\|/g, " ");
    st.languages = a[0] + (a[1] ? " | " + a[1] : "");
    LANGS.load("site-languages: " + st.languages); LANG = LANGS.current;
    touch(); renderChrome(); renderSide(); renderSite();
  });
  document.addEventListener("input", function (e) {
    var k = e.target.getAttribute && e.target.getAttribute("data-site"); if (!k || !model) return;
    (model.site = model.site || {})[k] = e.target.value; touch();
  });

  // ---------------------------------------------------------------- find files on disk that are not on the site
  var ff = null;
  function guessGroup(f) {
    if (/\/$/.test(f)) return "Folders";
    var e = ext(f);
    if (/^html?$/.test(e)) return "Lesson";
    if (/^(mp4|webm)$/.test(e)) return "Video";
    if (/^(pptx?|odp|key)$/.test(e)) return "Slides";
    if (/^(png|jpe?g|gif|webp|svg)$/.test(e)) return "Pictures";
    if (/^(xlsx?|ods|csv)$/.test(e)) return "Data";
    return "Files";
  }
  async function scanFiles() {
    await refreshList();
    var all = await listFolder("", 12), used = usedPaths(), secs = allSections().filter(function (x) { return x.folder; });
    var bySec = {}, loose = {};
    all.forEach(function (f) {
      if (f.indexOf("/") < 0) return;                   // files next to index.html
      if (used[f.toLowerCase()]) return;
      if (/^_templates\//i.test(f) || /^saved results\//i.test(f)) return;
      var owner = null;
      secs.forEach(function (x) { var p = x.folder.toLowerCase() + "/"; if (f.toLowerCase().indexOf(p) === 0 && (!owner || x.folder.length > owner.folder.length)) owner = x; });
      if (owner) (bySec[owner.uid] = bySec[owner.uid] || []).push(f.slice(owner.folder.length + 1));
      else {
        var sg = f.split("/"), top = sg.slice(0, sg.length - 1).join("/");
        for (var i = 1; i < sg.length; i++) {
          var pre = sg.slice(0, i).join("/").toLowerCase();
          if (!secs.some(function (x) { var xf = x.folder.toLowerCase(); return xf === pre || xf.indexOf(pre + "/") === 0; })) { top = sg.slice(0, i).join("/"); break; }
        }
        (loose[top] = loose[top] || []).push(f);
      }
    });
    // a sub-folder of a page is offered as ONE folder line, not as every file in it
    Object.keys(bySec).forEach(function (k) {
      var x = findSec(k);
      bySec[k] = collapseToFolders(bySec[k]);
    });
    var hidden = [];
    allSections().forEach(function (x) { x.entries.forEach(function (y) { if (y.type === "item" && y.hidden && !y.link && baseFiles.has(resolvePath(x.folder, y.file).toLowerCase())) hidden.push({ s: x, it: y }); }); });
    ff = { bySec: bySec, loose: loose, hidden: hidden };
  }
  async function renderFind(fromRefresh) {
    var $m = $("main");
    if (!fromRefresh || !ff) { $m.innerHTML = '<p class="ed-hint">' + t("ffScanning") + "</p>"; await scanFiles(); }
    var nSec = 0, h = '<div class="ed-head"><h1>' + t("ffBtn") + "</h1></div>";
    h += '<div class="ed-form"><h2 class="group" style="margin-top:0">' + t("ffImpHead") + '</h2><p class="ed-hint">' + t("ffImpHelp") + "</p>" +
      '<div class="ed-add-row"><label class="fld" style="flex:1"><span>' + t("ffImpPath") + '</span><input id="ffFrom" placeholder="\\\\server\\Instructors\\...\\Old Course\\Site"></label><button class="btn" data-act="ffImport">' + t("ffImpGo") + "</button></div></div>";
    Object.keys(ff.bySec).forEach(function (k) { nSec += ff.bySec[k].length; });
    h += '<h2 class="group">' + t("ffNew") + " (" + nSec + ")</h2>";
    if (!nSec) h += '<p class="ed-hint">' + t("ffNone") + "</p>";
    else {
      h += '<p><button class="btn" data-act="ffAddAll">' + t("ffAddAll") + '</button></p><p class="ed-hint">' + t("ffAddHelp") + "</p>";
      Object.keys(ff.bySec).forEach(function (k) {
        var x = findSec(k); if (!x) return;
        h += '<div class="ff-sec"><div class="ff-head"><b>' + esc(secName(x)) + '</b> <span class="ed-hint">' + esc(x.folder) + '</span><button class="btn ghost sm" data-act="ffAddSec" data-sec="' + k + '">' + t("ffAddSec") + " (" + ff.bySec[k].length + ")</button></div><ul>" +
          ff.bySec[k].map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ul></div>";
      });
    }
    var tops = Object.keys(ff.loose);
    if (tops.length) {
      h += '<h2 class="group">' + t("ffLoose") + '</h2><p class="ed-hint">' + t("ffLooseHelp") + "</p>";
      tops.forEach(function (f) {
        h += '<div class="ff-sec"><div class="ff-head"><b>' + esc(f) + '</b> <span class="ed-hint">' + ff.loose[f].length + " " + t("ffFiles") + '</span><button class="btn ghost sm" data-act="ffNewSec" data-folder="' + esc(f) + '">' + t("ffMakePage") + "</button></div></div>";
      });
    }
    if (ff.hidden.length) {
      h += '<h2 class="group">' + t("ffHidden") + " (" + ff.hidden.length + ')</h2><p class="ed-hint">' + t("ffHiddenHelp") + '</p><p><button class="btn ghost" data-act="ffShowAll">' + t("ffShowAll") + "</button></p>";
      ff.hidden.forEach(function (x) { h += '<div class="ed-ul"><span>' + esc(secName(x.s)) + " › " + esc(base(x.it.file)) + '</span><button class="btn ghost sm" data-act="ffShow" data-id="' + x.it.uid + '">' + t("show") + "</button></div>"; });
    }
    $m.innerHTML = h;
  }
  function addFilesTo(x, files) {
    var set = {}; files.forEach(function (f) { set[f.toLowerCase()] = f; });
    var all = Array.from(baseFiles.values()).map(function (b) { return b.path; });
    function twinOf(f, exts) { var b = f.replace(/\.[^.]+$/, ""); for (var i = 0; i < exts.length; i++) { var c = b + "." + exts[i]; if (set[c.toLowerCase()]) return set[c.toLowerCase()]; } return null; }
    var taken = {}, added = 0;
    files.forEach(function (f) {
      if (taken[f.toLowerCase()]) return;
      var e = ext(f);
      // a .pptx/.docx with a .pdf of the same name becomes the "original" of the pdf line
      if (/^(pptx?|docx?|xlsx?|odp|odt)$/.test(e) && twinOf(f, ["pdf"])) return;
      // "name (de).pdf" goes on the L2 line of its "name (en).pdf" twin
      var t1 = "(" + L1().code + ")", t2 = "(" + L2().code + ")";
      if (LANGS.second && f.toLowerCase().indexOf(t2) >= 0 && files.some(function (g) { return g !== f && g.toLowerCase() === f.toLowerCase().replace(t2, t1); })) return;
      var it = newItem({ group: guessGroup(f), file: f });
      if (e === "pdf") { var o = twinOf(f, ["pptx", "ppt", "docx", "doc", "xlsx", "odp", "odt"]); if (o) { it.original = o; taken[o.toLowerCase()] = 1; } if (it.original && /pptx?|odp/i.test(ext(it.original))) it.group = "Slides"; else if (it.original) it.group = "Documents"; else it.group = "Reading"; }
      if (LANGS.second && f.toLowerCase().indexOf(t1) >= 0) {
        var two = files.filter(function (g) { return g.toLowerCase() === f.toLowerCase().replace(t1, t2); })[0];
        if (two) { it.l2File = two; taken[two.toLowerCase()] = 1; if (it.original) { var uo = twinOf(two, ["pptx", "docx", "xlsx"]); if (uo) { it.l2Original = uo; taken[uo.toLowerCase()] = 1; } } }
      }
      taken[f.toLowerCase()] = 1;
      x.entries.push(it); added++;
    });
    return added;
  }
  async function ffAdd(secUid) {
    var n = 0;
    Object.keys(ff.bySec).forEach(function (k) { if (secUid && k !== secUid) return; var x = findSec(k); if (x) n += addFilesTo(x, ff.bySec[k]); });
    if (!n) return;
    dirty = true; await save(); toast(t("ffAdded") + ": " + n);
    renderSide(); await renderFind(false);
  }
  async function ffShow(id) {
    var n = 0;
    ff.hidden.forEach(function (x) { if (!id || x.it.uid === id) { x.it.hidden = false; n++; } });
    if (!n) return;
    dirty = true; await save(); renderSide(); await renderFind(false);
  }
  async function ffNewSection(folder) {
    var name = folder.split("/").pop();
    var x = { uid: uid(), kind: "section", title: name, heading: "", headingL2: "", folder: folder, l2: "", about: "", aboutL2: "", hours: "", color: "", icon: "", instr: false, entries: [], subs: [] };
    model.sections.push(x);
    addFilesTo(x, collapseToFolders(ff.loose[folder].map(function (f) { return f.slice(folder.length + 1); })));
    dirty = true; await save(); renderSide(); await renderFind(false);
  }
  async function ffImport() {
    var from = ($("ffFrom").value || "").trim(); if (!from) { toast(t("ffImpNeed"), true); return; }
    toast(t("ffImpBusy"));
    try {
      var j = await (await api("POST", "/api/import", JSON.stringify({ from: from }))).json();
      toast(t("ffImpDone").replace("{c}", j.copied).replace("{s}", j.skipped) + (j.error_count ? " · " + j.error_count + " " + t("pubErrors") : ""), !!j.error_count);
    } catch (e) { toast(e.code === "nofolder" ? t("ffImpNoFolder") : e.code === "same" ? t("setSame") : (e.message || e), true); return; }
    // the old list: bring over lines for files this site does not list yet
    try {
      var oldList = await (await fetch("/api/oldlist?from=" + encodeURIComponent(from), { headers: { "X-Editor-Token": SERVER.token } })).text();
      if (oldList) mergeOldList(oldList);
    } catch (x) {}
    await renderFind(false);
  }
  function mergeOldList(text) {
    var om; try { om = parseModel(innerOf(text)); } catch (e) { return; }
    var used = usedPaths(), added = 0;
    function same(a) { var r = null; allSections().forEach(function (x) { if (!r && x.folder.toLowerCase() === a.folder.toLowerCase() && x.kind === a.kind) r = x; }); return r; }
    om.sections.concat([].concat.apply([], om.sections.map(function (x) { return x.subs; }))).forEach(function (os) {
      var target = same(os);
      os.entries.forEach(function (e) {
        if (e.type !== "item" || e.link) return;
        var p = resolvePath(os.folder, e.file).toLowerCase();
        if (used[p] || !baseFiles.has(p)) return;
        if (!target) {
          target = { uid: uid(), kind: os.kind === "sub" ? "section" : os.kind, title: os.title, heading: "", headingL2: "", folder: os.folder, l2: os.l2, about: os.about, aboutL2: os.aboutL2, hours: os.hours, color: "", icon: "", instr: false, entries: [], subs: [] };
          model.sections.push(target);
        }
        if (target.folder.toLowerCase() !== os.folder.toLowerCase()) ["file", "original", "l2File", "l2Original"].forEach(function (k) { if (e[k] && e[k].charAt(0) !== "/") e[k] = "/" + resolvePath(os.folder, e[k]); });
        e.uid = uid(); target.entries.push(e); used[p] = 1; added++;
      });
    });
    if (added) { dirty = true; save().then(function () { toast(t("ffMerged") + ": " + added); renderSide(); }); }
  }

  // ---------------------------------------------------------------- new interactive page from the template
  async function newPage(s) {
    var tpls = Array.from(baseFiles.values()).map(function (b) { return b.path; }).filter(function (p) { return /^_templates\/[^\/]+\.html?$/i.test(p); }).sort();
    var pick = tpls.length > 1 ? '<label class="fld"><span>' + t("npTpl") + '</span><select name="tpl">' + tpls.map(function (p) { return "<option" + (/lesson template/i.test(p) ? " selected" : "") + ' value="' + esc(p) + '">' + esc(base(p).replace(/\.html?$/i, "")) + "</option>"; }).join("") + "</select></label>" : "";
    var r = await modal(t("npHead"), '<label class="fld"><span>' + t("npName") + '</span><input name="n" placeholder="' + esc(t("npPh")) + '"></label>' + pick, [{ label: t("create") }, { label: t("cancel"), ghost: true }]);
    if (r.i !== 0) return;
    var nm = folderSafe(r.values.n); if (!nm) return;
    var file = nm + ".html", path = resolvePath(s.folder, file);
    if (await pathExists(path)) { toast(t("mvExists") + " " + path, true); return; }
    var tpl;
    try { tpl = await readText(r.values.tpl || tpls[0] || "_Templates/Lesson template.html"); } catch (e) { tpl = "<!doctype html>\n<html lang=\"L1\">\n<head>\n<meta charset=\"utf-8\">\n<title></title>\n<link rel=\"stylesheet\" href=\"../../site/lesson.css\">\n</head>\n<body>\n<main class=\"page\">\n<h1><span lang=\"L1\">New page</span><span lang=\"L2\">[L2] New page</span></h1>\n<p lang=\"L1\">Text.</p>\n<p lang=\"L2\">[L2] Text.</p>\n</main>\n<script src=\"../../site/lesson.js\"></script>\n</body>\n</html>\n"; }
    tpl = adaptTemplate(tpl);
    // fix the paths to site/ for this folder depth
    var depth = segs(s.folder).length, up = new Array(depth + 1).join("../");
    tpl = tpl.replace(/(href|src)="(\.\.\/)+site\//g, '$1="' + up + "site/").replace(/<title>[^<]*<\/title>/, "<title>" + esc(nm) + "</title>");
    if (tpl.indexOf("a11y.js") < 0) tpl = tpl.replace(/<\/head>/i, '<script src="' + up + 'site/a11y.js"></script>\n</head>');
    await writeFile(path, tpl);
    s.entries.push(newItem({ group: /tool template/i.test(r.values.tpl || "") ? "Tools" : "Lesson", file: file }));
    dirty = true; await save(); renderSide(); renderMain();
    window.COURSE_PAGE_EDITOR.open(path, peHost());
  }

  // The template marks its two languages lang="L1" and lang="L2". Fill in the site's codes,
  // or with one language: drop the L2 copies and the L1 marks.
  function adaptTemplate(tpl) {
    tpl = tpl.replace(/<!--[\s\S]*?-->\n?/, function (c) { return /TEMPLATE/.test(c) ? "" : c; });
    if (LANGS.second) {
      return tpl.replace(/lang="L1"/g, 'lang="' + C1() + '"').replace(/lang="L2"/g, 'lang="' + C2() + '"').replace(/\[L2\] /g, "[" + LANGS.second.label + "] ");
    }
    var prev;
    do { prev = tpl; tpl = tpl.replace(/[ \t]*<([a-zA-Z][\w-]*)\b[^>]*\slang="L2"[^>]*>[\s\S]*?<\/\1>[ \t]*(\r?\n(?=[ \t]*\r?\n|[ \t]*<))?/, ""); } while (tpl !== prev);
    return tpl.replace(/<html lang="L1">/, '<html lang="' + C1() + '">').replace(/\s+lang="L1"/g, "");
  }

  // the visual page editor (page-editor.js) gets these helpers
  function peHost() {
    return { readText: readText, writeFile: writeFile, pathExists: pathExists, uniqueName: uniqueName, pickFiles: pickFiles, modal: modal, toast: toast,
      stamp: stamp, siteBase: SITE_BASE, lang: function () { return LANG; },
      langs: function () { return { l1: L1().code, l2: LANGS.second ? LANGS.second.code : "", l1Label: L1().label, l2Label: LANGS.second ? LANGS.second.label : "" }; }, esc: esc, folderSafe: folderSafe,
      close: function () { document.body.classList.remove("pe-open"); renderAll(); } };
  }

  // ---------------------------------------------------------------- save and publish: what students get
  function studentPayload() {
    function instrSec(x) { return x.instr || (parentOf(x) && parentOf(x).instr); }
    var keepSecs = [], dropSecs = [];
    allSections().forEach(function (x) { (instrSec(x) ? dropSecs : keepSecs).push(x); });
    var usedByStudents = {};
    keepSecs.forEach(function (x) { x.entries.forEach(function (y) { if (y.type === "item" && !y.instr && !y.link) ["file", "original", "l2File", "l2Original"].forEach(function (k) { if (y[k]) usedByStudents[resolvePath(x.folder, y[k]).toLowerCase()] = 1; }); }); });
    var exFiles = [], exDirs = [];
    allSections().forEach(function (x) {
      var whole = instrSec(x);
      x.entries.forEach(function (y) {
        if (y.type !== "item" || y.link || !(whole || y.instr)) return;
        ["file", "original", "l2File", "l2Original"].forEach(function (k) {
          if (!y[k]) return; var p = resolvePath(x.folder, y[k]);
          if (/\/$/.test(p)) { exDirs.push(p.replace(/\/+$/, "")); return; }
          if (!usedByStudents[p.toLowerCase()]) { exFiles.push(p); if (/\.html?$/i.test(p)) exDirs.push(p.replace(/\.[^.]+$/, "") + " files"); }
        });
      });
    });
    dropSecs.forEach(function (x) {
      if (!x.folder) return;
      var lo = x.folder.toLowerCase();
      var shared = keepSecs.some(function (k) { return k.folder && (k.folder.toLowerCase() === lo || k.folder.toLowerCase().indexOf(lo + "/") === 0 || lo.indexOf(k.folder.toLowerCase() + "/") === 0); });
      if (!shared) exDirs.push(x.folder);
    });
    function cloneSec(x) {
      var c = {}; for (var k in x) c[k] = x[k];
      c.entries = x.entries.filter(function (y) { return y.type !== "item" || !y.instr; });
      c.subs = x.subs.filter(function (z) { return !z.instr; }).map(cloneSec);
      return c;
    }
    var sm = { header: model.header, site: model.site, sections: model.sections.filter(function (x) { return !x.instr; }).map(cloneSec) };
    return { exclude_files: exFiles, exclude_dirs: exDirs, student_list: serialize(sm) };
  }

  // ---------------------------------------------------------------- save
  function validate(text) {
    var inner = innerOf(text), again = parseModel(inner), a = 0, b = 0;
    allSections().forEach(function (s) { a += s.entries.filter(function (e) { return e.type === "item"; }).length; });
    again.sections.forEach(function (s) { b += s.entries.filter(function (e) { return e.type === "item"; }).length; s.subs.forEach(function (c) { b += c.entries.filter(function (e) { return e.type === "item"; }).length; }); });
    if (a !== b) throw new Error("check failed (" + a + " / " + b + ")");
  }
  function closeOpenForm() {
    var f = document.querySelector(".ed-form[data-item] [data-act='itemDone']");
    if (f) f.click();
  }
  // ---- "working on it" bar for Save and Publish (and no second start while one runs)
  var busyN = 0, busyTimer = null;
  function busyBar() {
    var b = $("busyBar");
    if (!b) { b = document.createElement("div"); b.id = "busyBar"; b.setAttribute("role", "status"); b.innerHTML = '<div class="bb-text"></div><div class="bb-track"><div class="bb-run"></div></div>'; document.body.appendChild(b); }
    return b;
  }
  async function busy(label, fn) {
    busyN++;
    if (busyN === 1) {
      var b = busyBar(), t0 = Date.now(), txt = b.querySelector(".bb-text");
      var tick = function () { var sec = Math.round((Date.now() - t0) / 1000); txt.textContent = t(label) + (sec >= 2 ? " (" + sec + " s)" : ""); };
      tick(); busyTimer = setInterval(tick, 1000);
      document.body.classList.add("is-busy");
    }
    try { return await fn(); }
    finally {
      busyN--;
      if (!busyN) { clearInterval(busyTimer); document.body.classList.remove("is-busy"); var bb = $("busyBar"); if (bb) bb.remove(); }
    }
  }
  function save() { return busy("busySave", saveNow); }
  async function saveNow() {
    closeOpenForm();
    var text = serialize(model);
    try {
      validate(text);
      var current = await readText("site/course-list.js");
      if (loadedText !== null && current !== loadedText) {
        var r = await modal(t("conflictHead"), "<p>" + esc(t("conflictText")) + "</p>", [{ label: t("loadTheirs"), ghost: true }, { label: t("saveMine"), danger: true }, { label: t("cancel"), ghost: true }]);
        if (r.i === 0) { loadedText = current; loadModel(innerOf(current)); renderAll(); return; }
        if (r.i !== 1) return;
      }
      await writeFile("site/backups/course-list " + stamp() + ".js", current);
      await writeFile("site/course-list.js", text);
      loadedText = text; dirty = false; savedOnce = true;
      renderBar(); toast(t("savedHard"));
    } catch (e) { toast(t("saveFailed") + " " + (e.message || e), true); }
  }
  function blobDownload(name, text) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/javascript;charset=utf-8" }));
    a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function download() { return downloadChanges(); }

  // ---------------------------------------------------------------- password
  function configText(salt, hash) {
    return "/* Course editor password. Made by the editor (Change password). Do not edit by hand.\n" +
      "   This only hides the editor. Protect the site folder with Windows write permissions. */\n" +
      "window.COURSE_EDITOR_PW = { salt: \"" + salt + "\", hash: \"" + hash + "\" };\n";
  }
  async function changePw() {
    var r = await modal(t("settings"), '<label class="fld"><span>' + t("newPw") + '</span><input type="password" name="a"></label><label class="fld"><span>' + t("newPw2") + '</span><input type="password" name="b"></label>',
      [{ label: t("ok") }, { label: t("cancel"), ghost: true }]);
    if (r.i !== 0) return;
    if (r.values.a.length < 6) { toast(t("pwShort"), true); return; }
    if (r.values.a !== r.values.b) { toast(t("pwMismatch"), true); return; }
    var arr = new Uint8Array(12); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(arr) : arr.forEach(function (_, i) { arr[i] = Math.random() * 256; });
    var salt = Array.prototype.map.call(arr, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
    var text = configText(salt, sha256(salt + r.values.a));
    try { await writeFile("site/editor-config.js", text); } catch (e) { toast(t("saveFailed") + " " + e.message, true); return; }
    window.COURSE_EDITOR_PW = { salt: salt, hash: sha256(salt + r.values.a) }; renderBar(); toast(t("pwSaved"));
  }

  // ---------------------------------------------------------------- login + start
  function checkPw(pw) { var c = window.COURSE_EDITOR_PW || {}; return !!c.hash && sha256((c.salt || "") + pw) === c.hash; }
  function showLogin() {
    document.body.classList.add("locked");
    $("main").innerHTML = '<form class="ed-login" id="loginForm"><div class="brand-mark">&#9998;</div><h1>' + t("loginHead") + "</h1><p>" + t("loginLead") + "</p>" +
      '<label class="fld"><span>' + t("password") + '</span><input type="password" id="pw" autocomplete="current-password"></label>' +
      '<p class="ed-err" id="pwErr"></p><button class="btn" type="submit">' + t("login") + "</button></form>";
    $("sidebar").innerHTML = ""; $("edBar").innerHTML = "";
    $("pw").focus();
    $("loginForm").onsubmit = function (e) {
      e.preventDefault();
      if (checkPw($("pw").value)) {
        try { sessionStorage.setItem("course-editor-ok", (window.COURSE_EDITOR_PW || {}).hash); } catch (x) {}
        start();
      } else { $("pwErr").textContent = t("wrongPw"); $("pw").select(); }
    };
  }
  function start() {
    document.body.classList.remove("locked");
    if (!model) loadModel(window.COURSE_LIST || "");
    renderAll();
    if (SERVER) { connect(); return; }
    Promise.all([loadOutbox(), kvGet("dirs"), kvGet("lastZip")]).then(function (r) {
      r[0].forEach(function (kv) { over.set(kv[0], kv[1]); });
      (r[1] || []).forEach(function (p) { madeDirs.set(keyOf(p), p); });
      lastZip = r[2] || 0;
      var cl = over.get("site/course-list.js");
      if (cl && !dirty) cl.blob.text().then(function (txt) { loadedText = txt; loadModel(innerOf(txt)); renderAll(); });
      else renderBar();
    });
  }

  // events
  document.addEventListener("click", function (e) {
    var sel = e.target.closest("[data-sel]");
    if (sel && px) {
      e.preventDefault();
      var go = function () { px = null; document.body.classList.remove("px-open"); sel.click(); };
      if (pxDirty()) modal("", "<p>" + esc(t("txUnsaved")) + "</p>", [{ label: t("txLeave"), danger: true }, { label: t("cancel"), ghost: true }]).then(function (r) { if (r.i === 0) go(); });
      else go();
      return;
    }
    if (sel) { e.preventDefault(); closeOpenForm(); selected = sel.getAttribute("data-sel"); editing = null; renderSide(); renderMain(); document.body.classList.remove("menu-open"); $("main").scrollTop = 0; return; }
    var a = e.target.closest("[data-act]");
    if (a && !a.disabled) { e.preventDefault(); Promise.resolve(onAct(a.getAttribute("data-act"), a)).catch(function (err) { toast(t("saveFailed") + " " + (err && err.message || err), true); }); }
  });
  document.addEventListener("input", function (e) { var f = e.target.getAttribute && e.target.getAttribute("data-f"); if (f && f.indexOf("s.") === 0) onSecField(e.target); });
  window.addEventListener("beforeunload", function (e) { if (dirty) { e.preventDefault(); e.returnValue = t("leaveWarn"); return t("leaveWarn"); } });


  $("menuBtn").onclick = function () { document.body.classList.toggle("menu-open"); };

  // ---------------------------------------------------------------- page text editor (interactive .html pages)
  // Finds every text of a page (and its second-language twin) and lets you correct it.
  // 1) HTML written twice: <p lang="en">...</p><p lang="de">...</p>  (codes from site-languages)
  // 2) Script text pairs: T("first", "second"), ["first", "second"] and name: "..", nameL2: ".."
  // Only the text between the tags / quotes is replaced. Everything else in the file stays byte for byte.
  var TX = {
    txEdit: ["Edit text"], txHead: ["Page text"],
    txLead: ["Every {L1} and {L2} text in this page. Change the text in the boxes, then press Save page. Keep anything between < and > exactly as it is (it is formatting)."],
    txBack: ["Back"], txSave: ["Save page"], txOpen: ["Open page"],
    txSearch: ["Search text"], txAll: ["All"], txChanged: ["Changed"], txNoL2: ["Missing {L2}"],
    txMore: ["Show more"], txShown: ["shown"], txOf: ["of"],
    txTagErr: ["The parts in < > were changed. Put them back as they were (see the original under the box)."],
    txSaved: ["Page saved in this editor. Press \"Download changes\" when you are done."],
    txNeedRoot: ["Open the Site folder first (top left), then you can edit the text of interactive pages."],
    txUnsaved: ["Unsaved text changes on this page. Leave without saving?"],
    txLeave: ["Leave"], txNone: ["No {L1}/{L2} text pairs were found in this page."],
    txConflict: ["This page was changed by someone else since you opened it. Saving now replaces their version (a backup is kept)."],
    txReload: ["Reload page (lose mine)"], txSaveAnyway: ["Save mine anyway"],
    txOrig: ["Original"], txScript: ["Text in the page's script"], txPairs: ["texts"],
    txUndo: ["Undo"], txOnlyHtml: ["Only .html pages have text that can be edited here."]
  };
  for (var k in TX) UI[k] = TX[k];

  var INLINE = { a: 1, abbr: 1, b: 1, br: 1, code: 1, em: 1, i: 1, kbd: 1, mark: 1, q: 1, s: 1, small: 1, span: 1, strong: 1, sub: 1, sup: 1, u: 1, tspan: 1, wbr: 1, bdi: 1, cite: 1, dfn: 1, time: 1, var: 1 };
  var VOID = { area: 1, base: 1, br: 1, col: 1, embed: 1, hr: 1, img: 1, input: 1, link: 1, meta: 1, source: 1, track: 1, wbr: 1 };
  function C1() { return L1().code; }
  function C2() { return LANGS.second ? LANGS.second.code : ""; }
  function reEsc(x) { return String(x).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  function stripTags(h) { return h.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(); }

  // --- JS lexer: string literals with positions, skipping comments and regex literals
  function jsStrings(src, from, to) {
    var out = [], i = from, prev = "";
    while (i < to) {
      var c = src[i], n = src[i + 1];
      if (c === "/" && n === "/") { i = src.indexOf("\n", i); if (i < 0 || i > to) i = to; continue; }
      if (c === "/" && n === "*") { i = src.indexOf("*/", i + 2); i = i < 0 ? to : i + 2; continue; }
      if (c === '"' || c === "'" || c === "`") {
        var j = i + 1;
        while (j < to && src[j] !== c) { if (src[j] === "\\") j++; else if (c !== "`" && src[j] === "\n") break; j++; }
        if (c !== "`") out.push({ start: i, end: j + 1, quote: c, raw: src.slice(i + 1, j) });
        i = j + 1; prev = c; continue;
      }
      if (c === "/" && (prev === "" || "(,=:[!&|?{};+-*%<>~^".indexOf(prev) >= 0 || /\b(return|typeof|case|in|of)$/.test(src.slice(Math.max(from, i - 8), i).trim()))) {
        var k2 = i + 1, cls = false;
        while (k2 < to && src[k2] !== "\n") { if (src[k2] === "\\") k2++; else if (src[k2] === "[") cls = true; else if (src[k2] === "]") cls = false; else if (src[k2] === "/" && !cls) break; k2++; }
        i = k2 + 1; prev = "/"; continue;
      }
      if (!/\s/.test(c)) prev = c;
      i++;
    }
    return out;
  }
  function jsDecode(raw) {
    return raw.replace(/\\(u\{[0-9a-fA-F]+\}|u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|[\s\S])/g, function (m, e) {
      if (e[0] === "u") return String.fromCodePoint(parseInt(e.replace(/[u{}]/g, ""), 16));
      if (e[0] === "x" && e.length === 3) return String.fromCharCode(parseInt(e.slice(1), 16));
      return { n: "\n", t: "\t", r: "\r", b: "\b", f: "\f", v: "\v", 0: "\0" }[e] || e;
    });
  }
  function jsEncode(text, q) {
    return text.replace(/\\/g, "\\\\").replace(new RegExp(q, "g"), "\\" + q).replace(/\r?\n/g, "\\n").replace(/<\/(script)/gi, "<\\/$1");
  }

  // --- find all text units in a page
  function pageUnits(src) {
    var units = [], scripts = [], stack = [], heading = "", lastHeadEn = "";
    var re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w:-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g, m;
    while ((m = re.exec(src))) {
      if (m[0].slice(0, 4) === "<!--") continue;
      var close = m[1] === "/", name = m[2].toLowerCase(), attrs = m[3] || "";
      if (!close && (name === "script" || name === "style")) {
        var endIdx = src.toLowerCase().indexOf("</" + name, re.lastIndex);
        if (endIdx < 0) endIdx = src.length;
        if (name === "script" && !/\bsrc\s*=/.test(attrs)) scripts.push([re.lastIndex, endIdx]);
        re.lastIndex = endIdx; continue;
      }
      var parent = stack[stack.length - 1];
      if (!close) {
        if (parent && !INLINE[name]) parent.block = true;
        if (VOID[name] || /\/\s*$/.test(attrs)) continue;
        var lm = name === "html" || name === "body" ? null : attrs.match(new RegExp("\\blang\\s*=\\s*[\"']?(" + reEsc(C1()) + (C2() ? "|" + reEsc(C2()) : "") + ")(?![\\w-])", "i"));
        var node = { name: name, cStart: re.lastIndex, lang: lm ? lm[1].toLowerCase() : (name === "body" && !C2() ? C1() : null), block: false, svg: name === "svg" || !!(parent && parent.svg) };
        node.eff = node.lang || (parent && parent.eff) || null;
        node.root = node.lang ? node : (parent && parent.root) || null;
        stack.push(node);
      } else {
        var i = stack.length - 1;
        while (i >= 0 && stack[i].name !== name) i--;
        if (i < 0) continue;
        var nd = stack[i]; stack.length = i; nd.endTag = re.lastIndex;
        var cEnd = m.index, inner = src.slice(nd.cStart, cEnd);
        if (/^h[1-4]$/.test(name)) { var en = inner.match(new RegExp("lang\\s*=\\s*[\"']?" + reEsc(C1()) + "[\"']?[^>]*>([\\s\\S]*?)<\\/", "i")); heading = stripTags(en ? en[1] : (C2() && nd.eff === C2()) ? "" : inner) || heading; if (heading) lastHeadEn = heading; }
        if (nd.eff && !nd.block && stripTags(inner)) {
          units = units.filter(function (u) { return !(u.start >= nd.cStart && u.end <= cEnd); });
          var lead = inner.match(/^\s*/)[0], trail = inner.match(/\s*$/)[0];
          units.push({ kind: "html", lang: nd.eff, root: nd.root, start: nd.cStart + lead.length, end: cEnd - trail.length,
                       raw: inner.slice(lead.length, inner.length - trail.length), ctx: lastHeadEn });
        }
        if (nd.block && stack[i - 1]) stack[i - 1].block = true;
      }
    }
    // pair HTML units: each first-language root with the next second-language root
    units.sort(function (a, b) { return a.start - b.start; });
    var roots = [], byRoot = new Map();
    units.forEach(function (u) { if (!byRoot.has(u.root)) { byRoot.set(u.root, []); roots.push(u.root); } byRoot.get(u.root).push(u); });
    var rows = [];
    for (var r = 0; r < roots.length; r++) {
      var a = byRoot.get(roots[r]), b = roots[r + 1] ? byRoot.get(roots[r + 1]) : null;
      if (roots[r].lang === C1() && b && C2() && roots[r + 1].lang === C2()) {
        var nmax = Math.max(a.length, b.length);
        for (var q = 0; q < nmax; q++) rows.push({ l1: a[q] || null, l2: b[q] || null, ctx: (a[q] || b[q]).ctx });
        var ukr = roots[r + 1];
        if (!ukr.svg && /^(p|ul|ol|div|table|figure|blockquote|details|section|dl|h[2-4])$/.test(ukr.name) && ukr.endTag) rows[rows.length - 1].insertAt = ukr.endTag;
        r++;
      } else a.forEach(function (u) { rows.push(u.lang === C1() ? { l1: u, l2: null, ctx: u.ctx } : { l1: null, l2: u, ctx: u.ctx }); });
    }
    // script pairs (only when the site has a second language)
    if (C2()) scripts.forEach(function (sc) {
      var strs = jsStrings(src, sc[0], sc[1]), used = {};
      var sfx = new RegExp("^([A-Za-z_$][\\w$]*?)_?(L2|l2|" + reEsc(C2()) + "|" + reEsc(C2().charAt(0).toUpperCase() + C2().slice(1)) + ")\\s*:\\s*$");
      var bare = new RegExp("(^|[^\\w$])[\"']?(l2|" + reEsc(C2()) + ")[\"']?\\s*:\\s*$", "i");
      var js = function (x) { return { kind: "js", start: x.start + 1, end: x.end - 1, raw: x.raw, quote: x.quote }; };
      for (var s = 0; s < strs.length - 1; s++) {
        var x = strs[s], y = strs[s + 1];
        if (!/^\s*,\s*$/.test(src.slice(x.end, y.start))) continue;
        var pre = src.slice(Math.max(sc[0], x.start - 12), x.start), post = src.slice(y.end, Math.min(sc[1], y.end + 3));
        // T("first", "second")  or  ["first", "second"]
        if ((/\bT\s*\(\s*$/.test(pre) && /^\s*\)/.test(post)) || (/\[\s*$/.test(pre) && /^\s*\]/.test(post))) {
          rows.push({ l1: js(x), l2: js(y), ctx: "" }); used[s] = used[s + 1] = 1; s++;
        }
      }
      // object pairs:  name: "first", ... nameL2: "second"  (or en: "..", de: "..")
      strs.forEach(function (x, s) {
        if (used[s]) return;
        var before = src.slice(Math.max(sc[0], x.start - 60), x.start).replace(/^[\s\S]*[,{]\s*/, "");
        var km = before.match(sfx);
        if (km) km = [0, km[1]]; else if (bare.test(before)) km = [0, "[\"']?(?:l1|" + reEsc(C1()) + ")[\"']?"];
        if (!km) return;
        for (var j = s - 1; j >= 0 && j >= s - 40; j--) {
          if (used[j]) continue;
          var y = strs[j];
          if (new RegExp("(^|[^\\w$\"'])" + km[1] + "\\s*:\\s*$").test(src.slice(Math.max(sc[0], y.start - 60), y.start))) {
            rows.push({ l1: js(y), l2: js(x), ctx: "" });
            used[j] = used[s] = 1; break;
          }
        }
      });
    });
    rows.forEach(function (row, idx) {
      row.id = idx;
      [row.l1, row.l2].forEach(function (u) { if (u) { u.text = u.kind === "js" ? jsDecode(u.raw) : u.raw.replace(/&amp;/g, "&"); u.value = u.text; } });
    });
    return rows;
  }
  function encodeUnit(u, text) {
    if (u.kind === "js") return jsEncode(text, u.quote);
    return text.replace(/&(?![a-zA-Z][a-zA-Z0-9]*;|#\d+;|#x[0-9a-fA-F]+;)/g, "&amp;");
  }
  function applyEdits(src, rows) {
    var edits = [];
    rows.forEach(function (r) { [r.l1, r.l2].forEach(function (u) { if (u && u.value !== u.text) edits.push(u); }); });
    edits.sort(function (a, b) { return b.start - a.start; });
    edits.forEach(function (u) { src = src.slice(0, u.start) + encodeUnit(u, u.value) + src.slice(u.end); });
    return src;
  }
  function tagList(s) { return (s.match(/<\/?[a-zA-Z][^>]*>/g) || []).join(""); }
  function unitOk(u) { return tagList(u.value) === tagList(u.text); }

  // --- UI state
  var px = null; // { path, name, src, rows, filter, query, limit }
  function pageDirty() { return px && ((px.ops && px.ops.length) || px.rows.some(function (r) { return (r.l1 && r.l1.value !== r.l1.text) || (r.l2 && r.l2.value !== r.l2.text); })); }
  function pxDirty() { return px && ((px.ops && px.ops.length) || (px.photos && px.photos.dirty)) || px && px.rows.some(function (r) { return (r.l1 && r.l1.value !== r.l1.text) || (r.l2 && r.l2.value !== r.l2.text); }); }

  async function openPageText(path) {
    if (!root) { toast(t("txNeedRoot"), true); return; }
    if (!/\.html?$/i.test(path)) { toast(t("txOnlyHtml"), true); return; }
    var src;
    try { src = await readText(path); } catch (e) { toast(t("notFound") + ": " + path, true); return; }
    px = { path: path, name: base(path).replace(/\.html?$/i, ""), src: src, rows: pageUnits(src), filter: "all", query: "", limit: 120, ops: [], seq: 0, tab: "text", images: pageImages(src) };
    await loadPhotoList();
    document.body.classList.add("px-open");
    renderPx();
  }
  async function closePx() {
    if (pxDirty()) { var r = await modal("", "<p>" + esc(t("txUnsaved")) + "</p>", [{ label: t("txLeave"), danger: true }, { label: t("cancel"), ghost: true }]); if (r.i !== 0) return; }
    px = null; document.body.classList.remove("px-open"); renderMain();
  }
  function pxVisible() {
    var q = px.query.toLowerCase();
    return px.rows.filter(function (r) {
      if (px.filter === "changed" && !((r.l1 && r.l1.value !== r.l1.text) || (r.l2 && r.l2.value !== r.l2.text))) return false;
      if (px.filter === "nol2" && r.l2 && stripTags(r.l2.value)) return false;
      if (q && ((r.l1 ? r.l1.value : "") + " " + (r.l2 ? r.l2.value : "") + " " + r.ctx).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
  }
  function pxBox(r, side) {
    var u = r[side];
    if (!u) return '<div class="px-cell px-none">—</div>';
    var changed = u.value !== u.text, bad = !unitOk(u);
    var rows = Math.min(8, Math.max(1, Math.ceil(u.value.length / 60)));
    return '<div class="px-cell' + (changed ? " px-changed" : "") + (bad ? " px-bad" : "") + '"><textarea rows="' + rows + '" data-px="' + r.id + '" data-side="' + side + '" lang="' + (side === "l2" ? C2() : C1()) + '" spellcheck="true">' + esc(u.value) + "</textarea>" +
      (changed ? '<div class="px-orig"><b>' + t("txOrig") + ":</b> " + esc(u.text) + ' <button class="btn ghost sm" data-act="pxUndo" data-px="' + r.id + '" data-side="' + side + '">' + t("txUndo") + "</button></div>" : "") +
      (bad ? '<div class="px-err">' + t("txTagErr") + "</div>" : "") + "</div>";
  }
  function renderPx(keepFocus) {
    var vis = pxVisible(), shown = vis.slice(0, px.limit), dirtyNow = pageDirty();
    var h = '<div class="px-top"><button class="btn ghost" data-act="pxBack">&#8592; ' + t("txBack") + '</button><h1>' + esc(t("txHead")) + ": " + esc(px.name) + "</h1>" +
      '<a class="btn ghost" href="' + SITE_BASE + px.path.split("/").map(encodeURIComponent).join("/") + "?lang=" + LANG + '" target="_blank" rel="noopener">' + t("txOpen") + "</a>" +
      '<button class="btn' + (dirtyNow ? "" : " ghost") + '" data-act="pxSave"' + (dirtyNow ? "" : " disabled") + ">" + t("txSave") + "</button></div>" +
      '<div class="px-tabs"><button class="' + (px.tab === "text" ? "on" : "") + '" data-act="pxTab" data-tab="text">' + t("tabText") + '</button><button class="' + (px.tab === "pics" ? "on" : "") + '" data-act="pxTab" data-tab="pics">' + t("tabPics") +
      ' <span class="count">' + (px.images.length + px.ops.filter(function (o) { return o.type === "insert"; }).length + (px.photos ? px.photos.lines.filter(function (l) { return l.entry; }).length : 0)) + "</span></button></div>";
    if (px.tab === "pics") { h += renderPics(); var $m0 = $("main"), sc0 = $m0.scrollTop; $m0.innerHTML = h; $m0.scrollTop = sc0; return; }
    h += '<p class="ed-hint">' + esc(t("txLead")) + "</p>" +
      '<div class="px-tools"><input id="pxQ" type="search" placeholder="' + esc(t("txSearch")) + '" value="' + esc(px.query) + '">' +
      (C2() ? ["all", "changed", "nol2"] : ["all", "changed"]).map(function (f) { return '<button class="btn sm' + (px.filter === f ? "" : " ghost") + '" data-act="pxFilter" data-f="' + f + '">' + t(f === "all" ? "txAll" : f === "changed" ? "txChanged" : "txNoL2") + "</button>"; }).join("") +
      '<span class="ed-hint">' + shown.length + " " + t("txOf") + " " + vis.length + " " + t("txShown") + " · " + px.rows.length + " " + t("txPairs") + "</span></div>";
    if (!px.rows.length) h += '<p class="ed-empty">' + t("txNone") + "</p>";
    h += '<div class="px-grid"' + (C2() ? "" : ' style="grid-template-columns:1fr"') + '><div class="px-hd">' + esc(L1().name) + "</div>" + (C2() ? '<div class="px-hd">' + esc(LANGS.second.name) + "</div>" : "");
    var lastCtx = null;
    shown.forEach(function (r) {
      var ctx = r.ctx || ((r.l1 || r.l2).kind === "js" ? t("txScript") : "");
      if (ctx !== lastCtx) { h += '<div class="px-ctx">' + esc(ctx) + "</div>"; lastCtx = ctx; }
      h += pxBox(r, "l1") + (C2() ? pxBox(r, "l2") : "");
      if (r.insertAt) {
        px.ops.forEach(function (op) { if (op.type === "insert" && op.at === r.insertAt) h += '<div class="px-pic"><img src="' + esc(urlOf(op.full)) + '" alt=""><span>' + t("picPendingNew") + (op.en ? ": " + esc(op.en) : "") + '</span><button class="btn ghost sm" data-act="picUndoNew" data-seq="' + op.seq + '">' + t("picUndo") + "</button></div>"; });
        h += '<div class="px-add"><button class="btn ghost sm" data-act="picAdd" data-px="' + r.id + '">' + t("picAdd") + "</button></div>";
      }
    });
    h += "</div>";
    if (vis.length > shown.length) h += '<p><button class="btn ghost" data-act="pxMore">' + t("txMore") + "</button></p>";
    var $m = $("main"), sc = $m.scrollTop;
    $m.innerHTML = h; $m.scrollTop = sc;
    if (keepFocus) { var q = $("pxQ"); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
  }
  function pxRow(id) { return px.rows[+id]; }
  async function pxSave() {
    var bad = px.rows.some(function (r) { return (r.l1 && !unitOk(r.l1)) || (r.l2 && !unitOk(r.l2)); });
    if (bad) { px.filter = "changed"; renderPx(); toast(t("txTagErr"), true); return; }
    try {
      var current = await readText(px.path);
      if (current !== px.src) {
        var c = await modal(t("conflictHead"), "<p>" + esc(t("txConflict")) + "</p>", [{ label: t("txReload"), ghost: true }, { label: t("txSaveAnyway"), danger: true }, { label: t("cancel"), ghost: true }]);
        if (c.i === 0) { px.src = current; px.rows = pageUnits(current); px.ops = []; px.images = pageImages(current); renderPx(); return; }
        if (c.i !== 1) return;
      }
      var out = applyPageEdits(px.src);
      await writeFile("site/backups/pages/" + px.name + " " + stamp() + ".html", current);
      await writeFile(px.path, out);
      px.src = out; px.rows = pageUnits(out); px.ops = []; px.images = pageImages(out); px.seq++;
      renderPx(); toast(t("txSaved"));
    } catch (e) { toast(t("saveFailed") + " " + (e.message || e), true); }
  }
  document.addEventListener("input", function (e) {
    if (!px) return;
    if (e.target.id === "pxQ") { px.query = e.target.value; px.limit = 120; clearTimeout(pxSave.t); pxSave.t = setTimeout(function () { renderPx(true); }, 250); return; }
    var id = e.target.getAttribute && e.target.getAttribute("data-px");
    if (id === null || id === undefined || e.target.tagName !== "TEXTAREA") return;
    var r = pxRow(id), u = r[e.target.getAttribute("data-side")];
    if (e.target.value.indexOf("`") >= 0 && u.kind === "js" && u.quote === "`") e.target.value = e.target.value.replace(/`/g, "'");
    u.value = e.target.value;
    var cell = e.target.closest(".px-cell");
    cell.classList.toggle("px-changed", u.value !== u.text);
    cell.classList.toggle("px-bad", !unitOk(u));
    var sb = document.querySelector("[data-act=pxSave]"), d = pageDirty();
    if (sb) { sb.disabled = !d; sb.classList.toggle("ghost", !d); }
  });
  document.addEventListener("focusout", function (e) { if (px && e.target.getAttribute && e.target.getAttribute("data-px") !== null && e.target.tagName === "TEXTAREA") { if (e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest("[data-act]")) return; /* a button was pressed: let its click happen first */ var r = pxRow(e.target.getAttribute("data-px")), u = r[e.target.getAttribute("data-side")]; if (u.value !== u.text || !unitOk(u)) { var sc = $("main").scrollTop; renderPx(); $("main").scrollTop = sc; } } });
  window.addEventListener("beforeunload", function (e) { if (pxDirty()) { e.preventDefault(); e.returnValue = t("txUnsaved"); return t("txUnsaved"); } });
  async function pxAct(act, el) {
    switch (act) {
      case "pxBack": return closePx();
      case "pxSave": return pxSave();
      case "pxMore": px.limit += 200; renderPx(); return;
      case "pxFilter": px.filter = el.getAttribute("data-f"); px.limit = 120; renderPx(); return;
      case "pxUndo": { var u = pxRow(el.getAttribute("data-px"))[el.getAttribute("data-side")]; u.value = u.text; renderPx(); return; }
    }
  }

  // ---------------------------------------------------------------- pictures in interactive pages
  var PX2 = {
    tabText: ["Text"], tabPics: ["Pictures"],
    picLead: ["Pictures in this page. Replace a picture with your own photo, remove it, or add a new one with \"+ Picture\" in the Text tab. Changes are written when you press Save page."],
    picNone: ["This page has no pictures in its text. Drawings made in the page itself (diagrams) cannot be swapped here."],
    picReplace: ["Replace..."], picRemove: ["Remove"], picUndo: ["Undo"],
    picPendingNew: ["New, added when you save"], picPendingRep: ["Replaced, written when you save"],
    picPendingDel: ["Removed when you save"], picScript: ["(made by the page script)"],
    picAdd: ["+ Picture"], picAddHead: ["Add a picture here"],
    picFile: ["Picture file (.jpg, .png, .webp)"], picCapEn: ["Caption ({L1})"], picCapL2: ["Caption ({L2})"],
    picChoose: ["Choose picture..."], picNeedFile: ["Choose a picture first."],
    picBig: ["This picture is large (over 1 MB). Smaller pictures (about 1200 pixels wide) keep the page fast."],
    phHead: ["Photo list"], phLead: ["The photos this page shows (file images\\image-list.js). Change captions, replace or add photos, then press Save photos."],
    phSave: ["Save photos"], phSaved: ["Photos saved. Press Ctrl+F5 on the site to see them."],
    phWhere: ["Shown at"], phOwner: ["Owner (credit)"], phLink: ["Link to the source"],
    phAdd: ["Add photos for"], phUpload: ["Upload photos..."], phHidden: ["Hidden"],
    phUnsaved: ["Unsaved photo changes"], phMissing: ["file missing"]
  };
  for (var k2 in PX2) UI[k2] = PX2[k2];

  function dirOf(p) { var i = p.lastIndexOf("/"); return i < 0 ? "" : p.slice(0, i); }
  function normPath(p) { var out = []; p.split("/").forEach(function (x) { if (x === "..") out.pop(); else if (x && x !== ".") out.push(x); }); return out.join("/"); }
  function urlOf(p) { return blobUrl(p); }
  function safeName(n) { return n.replace(/["'`\\|<>:*?]/g, "-"); }

  function scriptRanges(src) {
    var out = [], re = /<script\b([^>]*)>/gi, m;
    while ((m = re.exec(src))) { var e = src.toLowerCase().indexOf("</script", re.lastIndex); if (e < 0) e = src.length; out.push([re.lastIndex, e]); re.lastIndex = e; }
    return out;
  }
  function pageImages(src) {
    var sr = scriptRanges(src), out = [], re = /<img\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi, m;
    while ((m = re.exec(src))) {
      var tag = m[0], sm = tag.match(/\bsrc\s*=\s*(["'])([^"']*)\1/i);
      if (!sm || !sm[2] || /^(data:|https?:)/i.test(sm[2])) continue;
      var inScript = sr.some(function (r) { return m.index >= r[0] && m.index < r[1]; });
      if (inScript && /^\s*['"]?\s*\+/.test(sm[2])) continue;
      var srcStart = m.index + tag.indexOf(sm[0]) + sm[0].indexOf(sm[1]) + 1;
      var img = { id: out.length, tagStart: m.index, tagEnd: m.index + tag.length, srcStart: srcStart, srcEnd: srcStart + sm[2].length, src: sm[2], inScript: inScript };
      if (!inScript) {
        var fs = src.lastIndexOf("<figure", m.index), fc = src.lastIndexOf("</figure>", m.index), fe = src.indexOf("</figure>", img.tagEnd);
        var nextImg = src.indexOf("<img", img.tagEnd);
        if (fs >= 0 && fs > fc && fe > 0 && (nextImg < 0 || nextImg > fe)) { img.remStart = fs; img.remEnd = fe + 9; }
        else { img.remStart = img.tagStart; img.remEnd = img.tagEnd; }
      }
      out.push(img);
    }
    return out;
  }
  function figureHtml(srcPath, c1, c2) {
    var e = function (x) { return String(x || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); };
    var cap = !(c1 || c2) ? "" : C2() ? '<span lang="' + C1() + '">' + e(c1 || c2) + '</span><span lang="' + C2() + '">' + e(c2 || c1) + "</span>" : e(c1 || c2);
    return '\n<figure style="margin:16px 0"><img src="' + e(srcPath).replace(/"/g, "&quot;") + '" alt="" style="max-width:100%;height:auto;border-radius:8px">' +
      (cap ? "\n  <figcaption>" + cap + "</figcaption>" : "") + "</figure>";
  }
  // all pending changes of the page as offset edits on px.src
  function pageEdits() {
    var list = [];
    (px.ops || []).forEach(function (op) {
      if (op.type === "src") list.push({ start: op.img.srcStart, end: op.img.srcEnd, rep: op.img.inScript ? jsEncode(op.newSrc, '"').replace(/'/g, "\\'") : op.newSrc.replace(/"/g, "&quot;") });
      if (op.type === "remove") list.push({ start: op.img.remStart, end: op.img.remEnd, rep: "", remove: true });
      if (op.type === "insert") list.push({ start: op.at, end: op.at, rep: figureHtml(op.path, op.en, op.l2), seq: op.seq });
    });
    var removes = list.filter(function (x) { return x.remove; });
    px.rows.forEach(function (r) {
      [r.l1, r.l2].forEach(function (u) {
        if (!u || u.value === u.text) return;
        if (removes.some(function (x) { return u.start >= x.start && u.end <= x.end; })) return;
        list.push({ start: u.start, end: u.end, rep: encodeUnit(u, u.value) });
      });
    });
    list.sort(function (a, b) { return b.start - a.start || (b.seq || 0) - (a.seq || 0); });
    return list;
  }
  function applyPageEdits(src) { pageEdits().forEach(function (x) { src = src.slice(0, x.start) + x.rep + src.slice(x.end); }); return src; }

  async function uploadPicture(dirPath) {
    var f = (await pickFiles(false))[0];
    if (!f) return null;
    if (!/^image\//.test(f.type) && !/\.(jpe?g|png|webp|gif|svg)$/i.test(f.name)) { toast(t("picNeedFile"), true); return null; }
    if (f.size > 1024 * 1024) toast(t("picBig"));
    var name = await uniqueName(dirPath, safeName(f.name));
    await writeFile(resolvePath(dirPath, name), f);
    return { name: name, path: resolvePath(dirPath, name) };
  }
  function pageDir() { return dirOf(px.path); }
  function relFromPage(full) { var d = pageDir(); return d && full.indexOf(d + "/") === 0 ? full.slice(d.length + 1) : "/" + full; }

  async function picAddAt(rowId) {
    var row = pxRow(rowId);
    var html = '<p><button class="btn ghost" type="button" id="picPick">' + t("picChoose") + '</button> <span id="picName" class="ed-hint"></span></p>' +
      '<label class="fld"><span>' + t("picCapEn") + '</span><input name="en"></label><label class="fld l2f"><span>' + t("picCapL2") + '</span><input name="l2"></label>';
    var picked = null;
    var pr = modal(t("picAddHead"), html, [{ label: t("add") }, { label: t("cancel"), ghost: true }]);
    $("picPick").onclick = async function () {
      var folder = resolvePath(pageDir(), px.name + " files");
      var up = await uploadPicture(folder);
      if (up) { picked = up; $("picName").textContent = up.name; }
    };
    var r = await pr;
    if (r.i !== 0) return;
    if (!picked) { toast(t("picNeedFile"), true); return; }
    px.ops.push({ type: "insert", at: row.insertAt, path: relFromPage(picked.path).replace(/^\//, ""), full: picked.path, en: clean(r.values.en), l2: clean(r.values.l2), seq: ++px.seq, after: rowId });
    renderPx();
  }

  // ---- images/image-list.js: an optional photo list a page can read (key | file | caption ~ second-language caption | owner | link)
  function parsePhotoList(text) {
    var m = text.match(/=\s*`/); if (!m) return null;
    var a = m.index + m[0].length, b = text.lastIndexOf("`");
    if (b <= a) return null;
    var pre = text.slice(0, a), body = text.slice(a, b), post = text.slice(b);
    var names = {}, credit = /owner|credit|who owns/i.test(pre + body.slice(0, 3000));
    (pre + "\n" + body).split(/\r?\n/).forEach(function (l) {
      var nm = l.match(/^\s*#?\s{2,}([a-z0-9][\w-]*)\s{2,}(.+?)\s*$/);
      if (nm && !/\|/.test(l)) names[nm[1]] = nm[2];
    });
    var uses = (pre + body).match(/Use one of these names:\s*\n([^\n]+)/i);
    if (uses) uses[1].trim().split(/\s+/).forEach(function (n) { if (/^[\w-]+$/.test(n) && !names[n]) names[n] = n; });
    var seenEntry = false;
    var lines = body.split(/\r?\n/).map(function (raw) {
      var line = raw.trim(), hid = false;
      if (line.charAt(0) === "#") { if (!seenEntry) return { entry: false, raw: raw }; hid = true; line = line.replace(/^#+\s*/, ""); }
      var p = line.split("|").map(function (x) { return x.trim(); });
      if (p.length >= 2 && /^[\w-]+$/.test(p[0]) && /\.[a-z0-9]{2,5}$/i.test(p[1])) {
        var cap = splitTilde(p[2] || "");
        if (!names[p[0]]) names[p[0]] = p[0];
        if (!hid) seenEntry = true;
        if (p.length > 3) credit = true;
        return { entry: true, uid: uid(), hidden: hid, key: p[0], file: p[1], en: cap[0], l2: cap[1], owner: p[3] || "", link: p.slice(4).join(" | ") };
      }
      return { entry: false, raw: raw };
    });
    return { pre: pre, post: post, lines: lines, names: names, credit: credit };
  }
  function serializePhotoList(pl) {
    var out = pl.lines.map(function (l) {
      if (!l.entry) return l.raw;
      var s = (l.hidden ? "# " : "") + cleanPart(l.key) + " | " + cleanPart(l.file) + " | " + joinTilde(cleanPart(l.en), cleanPart(l.l2));
      if (pl.credit) s += " | " + cleanPart(l.owner) + " | " + clean(l.link).replace(/\|/g, "/");
      return s.replace(/\s*\|\s*$/, "").replace(/\s*\|\s*\|\s*$/, "");
    });
    return pl.pre + out.join("\n") + pl.post;
  }
  async function loadPhotoList() {
    px.photos = null;
    var p = resolvePath(pageDir(), "images/image-list.js");
    try {
      var txt = await readText(p), pl = parsePhotoList(txt);
      if (pl) { pl.path = p; pl.loaded = txt; pl.dirty = false; px.photos = pl; }
    } catch (e) {}
  }
  async function savePhotos() {
    var pl = px.photos;
    try {
      var cur = await readText(pl.path);
      if (cur !== pl.loaded) {
        var c = await modal(t("conflictHead"), "<p>" + esc(t("txConflict")) + "</p>", [{ label: t("txReload"), ghost: true }, { label: t("txSaveAnyway"), danger: true }, { label: t("cancel"), ghost: true }]);
        if (c.i === 0) { await loadPhotoList(); renderPx(); return; }
        if (c.i !== 1) return;
      }
      var out = serializePhotoList(pl);
      await writeFile("site/backups/pages/" + px.name + " image-list " + stamp() + ".js", cur);
      await writeFile(pl.path, out);
      pl.loaded = out; pl.dirty = false; renderPx(); toast(t("phSaved"));
    } catch (e) { toast(t("saveFailed") + " " + (e.message || e), true); }
  }
  function photoEntry(id) { var l = null; px.photos.lines.forEach(function (x) { if (x.entry && x.uid === id) l = x; }); return l; }

  function renderPics() {
    var h = '<p class="ed-hint">' + esc(t("picLead")) + "</p>";
    var imgs = px.images;
    var inserts = px.ops.filter(function (o) { return o.type === "insert"; });
    if (!imgs.length && !inserts.length && !px.photos) h += '<p class="ed-empty">' + t("picNone") + "</p>";
    h += '<div class="pic-grid">';
    imgs.forEach(function (im) {
      var rep = px.ops.filter(function (o) { return o.type === "src" && o.img === im; })[0];
      var del = px.ops.some(function (o) { return o.type === "remove" && o.img === im; });
      var shown = rep ? rep.full : normPath(resolvePath(pageDir(), im.src));
      h += '<div class="pic-card' + (del ? " is-del" : "") + (rep ? " is-rep" : "") + '"><div class="pic-thumb"><img src="' + esc(urlOf(shown)) + '" alt=""></div>' +
        '<div class="pic-name">' + esc(rep ? rep.newSrc : im.src) + (im.inScript ? ' <span class="ed-hint">' + t("picScript") + "</span>" : "") + "</div>" +
        (rep ? '<div class="pic-flag">' + t("picPendingRep") + "</div>" : "") + (del ? '<div class="pic-flag del">' + t("picPendingDel") + "</div>" : "") +
        '<div class="ed-acts">' + (del ? "" : '<button class="btn ghost sm" data-act="picReplace" data-img="' + im.id + '">' + t("picReplace") + "</button>") +
        (!im.inScript && !del ? '<button class="btn ghost sm danger" data-act="picRemove" data-img="' + im.id + '">' + t("picRemove") + "</button>" : "") +
        (rep || del ? '<button class="btn ghost sm" data-act="picUndo" data-img="' + im.id + '">' + t("picUndo") + "</button>" : "") + "</div></div>";
    });
    inserts.forEach(function (op) {
      h += '<div class="pic-card is-new"><div class="pic-thumb"><img src="' + esc(urlOf(op.full)) + '" alt=""></div><div class="pic-name">' + esc(op.path) + "</div>" +
        '<div class="pic-flag">' + t("picPendingNew") + (op.en ? ": " + esc(op.en) : "") + '</div><div class="ed-acts"><button class="btn ghost sm" data-act="picUndoNew" data-seq="' + op.seq + '">' + t("picUndo") + "</button></div></div>";
    });
    h += "</div>";
    if (px.photos) {
      var pl = px.photos, keys = Object.keys(pl.names);
      h += '<div class="px-top ph-top"><h2>' + t("phHead") + '</h2><button class="btn' + (pl.dirty ? "" : " ghost") + '" data-act="phSave"' + (pl.dirty ? "" : " disabled") + ">" + t("phSave") + "</button></div>" +
        '<p class="ed-hint">' + esc(t("phLead")) + "</p>" + (pl.dirty ? '<div class="ed-unsaved">' + t("phUnsaved") + "</div>" : "") +
        '<div class="ed-add-row"><label class="fld"><span>' + t("phAdd") + '</span><select id="phKey">' +
        keys.map(function (k) { return '<option value="' + esc(k) + '"' + (k === px.phKey ? " selected" : "") + ">" + esc(k + (pl.names[k] !== k ? " – " + pl.names[k] : "")) + "</option>"; }).join("") +
        '</select></label><button class="btn" data-act="phUpload">' + t("phUpload") + "</button></div>";
      var dir = dirOf(pl.path), entries = pl.lines.filter(function (l) { return l.entry; });
      keys.forEach(function (k) {
        var list = entries.filter(function (l) { return l.key === k; });
        if (!list.length) return;
        h += '<h3 class="ed-h3">' + esc(k) + (pl.names[k] !== k ? " – " + esc(pl.names[k]) : "") + '</h3><div class="ph-list">';
        list.forEach(function (l) {
          h += '<div class="ph-row' + (l.hidden ? " is-hidden" : "") + '" data-ph="' + l.uid + '"><div class="pic-thumb sm"><img src="' + esc(urlOf(dir + "/" + l.file)) + '" alt="" onerror="this.parentNode.classList.add(\'miss\')"><span>' + t("phMissing") + "</span></div>" +
            '<div class="ph-fields"><div class="pic-name">' + esc(l.file) + (l.hidden ? ' <span class="tag">' + t("phHidden") + "</span>" : "") + "</div>" +
            '<div class="ed-grid"><label class="fld"><span>' + t("picCapEn") + '</span><input data-phf="en" value="' + esc(l.en) + '"></label><label class="fld l2f"><span>' + t("picCapL2") + '</span><input data-phf="l2" value="' + esc(l.l2) + '"></label>' +
            (pl.credit ? '<label class="fld"><span>' + t("phOwner") + '</span><input data-phf="owner" value="' + esc(l.owner) + '"></label><label class="fld"><span>' + t("phLink") + '</span><input data-phf="link" value="' + esc(l.link) + '"></label>' : "") +
            '<label class="fld"><span>' + t("phWhere") + '</span><select data-phf="key">' + keys.map(function (kk) { return '<option' + (kk === l.key ? " selected" : "") + ">" + esc(kk) + "</option>"; }).join("") + "</select></label></div>" +
            '<div class="ed-acts"><button class="btn ghost sm" data-act="phUp">&#8593;</button><button class="btn ghost sm" data-act="phDown">&#8595;</button>' +
            '<button class="btn ghost sm" data-act="phReplace">' + t("picReplace") + '</button><button class="btn ghost sm" data-act="phHide">' + (l.hidden ? t("show") : t("hide")) + "</button>" +
            '<button class="btn ghost sm danger" data-act="phRemove">' + t("picRemove") + "</button></div></div></div>";
        });
        h += "</div>";
      });
    }
    return h;
  }

  async function picAct(act, el) {
    var im = el.getAttribute("data-img") !== null ? px.images[+el.getAttribute("data-img")] : null;
    switch (act) {
      case "pxTab": px.tab = el.getAttribute("data-tab"); renderPx(); return;
      case "picAdd": return picAddAt(el.getAttribute("data-px"));
      case "picReplace": {
        var cur = normPath(resolvePath(pageDir(), im.src));
        var up = await uploadPicture(dirOf(cur)); if (!up) return;
        px.ops = px.ops.filter(function (o) { return !(o.img === im); });
        var rel = dirOf(im.src) ? dirOf(im.src) + "/" + up.name : up.name;
        px.ops.push({ type: "src", img: im, newSrc: rel, full: up.path }); px.seq++; renderPx(); return;
      }
      case "picRemove": px.ops = px.ops.filter(function (o) { return o.img !== im; }); px.ops.push({ type: "remove", img: im }); renderPx(); return;
      case "picUndo": px.ops = px.ops.filter(function (o) { return o.img !== im; }); renderPx(); return;
      case "picUndoNew": { var sq = +el.getAttribute("data-seq"); px.ops = px.ops.filter(function (o) { return o.seq !== sq; }); renderPx(); return; }
      case "phUpload": {
        var key = $("phKey").value, dir = dirOf(px.photos.path), files = await pickFiles(true);
        px.phKey = key;
        for (var i = 0; i < files.length; i++) {
          var nm = await uniqueName(dir, safeName(files[i].name));
          await writeFile(dir + "/" + nm, files[i]);
          var e = { entry: true, uid: uid(), hidden: false, key: key, file: nm, en: "", l2: "", owner: px.photos.credit ? "Our own photo" : "", link: "" };
          // our own photos go first: above the first photo of that name
          var ls = px.photos.lines, at = -1;
          for (var j = 0; j < ls.length; j++) if (ls[j].entry && ls[j].key === key) { at = j; break; }
          if (at < 0) { for (j = ls.length - 1; j >= 0; j--) if (ls[j].entry) { at = j + 1; break; } }
          if (at < 0) at = ls.length;
          ls.splice(at, 0, e);
        }
        if (files.length) { px.photos.dirty = true; px.seq++; renderPx(); }
        return;
      }
      case "phSave": return savePhotos();
    }
    var row = el.closest("[data-ph]"); if (!row) return;
    var l = photoEntry(row.getAttribute("data-ph")), ls2 = px.photos.lines, idx = ls2.indexOf(l);
    function sib(dirn) { for (var j = idx + dirn; j >= 0 && j < ls2.length; j += dirn) if (ls2[j].entry && ls2[j].key === l.key) return j; return -1; }
    if (act === "phUp" || act === "phDown") { var j2 = sib(act === "phUp" ? -1 : 1); if (j2 < 0) return; ls2[idx] = ls2[j2]; ls2[j2] = l; }
    if (act === "phHide") l.hidden = !l.hidden;
    if (act === "phRemove") { if (!(await confirmBox(t("confirmRemoveItem")))) return; ls2.splice(idx, 1); }
    if (act === "phReplace") { var dir2 = dirOf(px.photos.path), f = (await pickFiles(false))[0]; if (!f) return; var nm2 = await uniqueName(dir2, safeName(f.name)); await writeFile(dir2 + "/" + nm2, f); l.file = nm2; px.seq++; }
    px.photos.dirty = true; renderPx();
  }
  document.addEventListener("input", function (e) {
    if (!px || !px.photos) return;
    var f = e.target.getAttribute && e.target.getAttribute("data-phf"); if (!f) return;
    var l = photoEntry(e.target.closest("[data-ph]").getAttribute("data-ph"));
    l[f] = e.target.value;
    if (!px.photos.dirty) { px.photos.dirty = true; var sb = document.querySelector("[data-act=phSave]"); if (sb) { sb.disabled = false; sb.classList.remove("ghost"); } }
    if (f === "key") renderPx();
  });

  // test hooks (used by the automated checks; harmless)
  window.CourseEditor = { pageImages: pageImages, parsePhotoList: parsePhotoList, serializePhotoList: serializePhotoList, pageUnits: pageUnits, applyEdits: applyEdits, parse: parseModel, serialize: serialize, sha256: sha256, connect: connect, makeZip: makeZip, writeFile: writeFile, listFolder: listFolder, over: over, model: function () { return model; } };

  renderChrome();
  var ok = false; try { ok = sessionStorage.getItem("course-editor-ok") === (window.COURSE_EDITOR_PW || {}).hash && !!(window.COURSE_EDITOR_PW || {}).hash; } catch (x) {}
  if (SERVER && !SERVER.siteOk) { renderChrome(); $("main").innerHTML = '<div class="ed-login"><div class="brand-mark">&#9998;</div><h1>' + t("setHead") + "</h1><p>" + esc(t("setFirst")) + '</p><button class="btn" id="setGo">' + t("setBtn") + "</button></div>"; $("setGo").onclick = function () { settingsBox(true); }; settingsBox(true); }
  else start();
})();
