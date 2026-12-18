r"""Course Site Editor - small local program for an offline course site.

Runs on this PC only (127.0.0.1). It serves the editor page to the browser,
reads/writes the course Site folder directly (for example \\\\server\\share\\...\\Site),
and copies the Site folder to the students' folder ("Publish").
Python standard library only. No internet.

Folders (next to each other):
  _editor\       the program (ENGINE). An update replaces this folder and nothing else.
     site-files\  the engine part of the site (index.html, site\app.js ...). Copied into
                  Site automatically when it differs, so Site never needs a manual update.
  _editor-data\  settings of this installation (kept by updates)
  Site\          YOUR course: pages, files, site\course-list.js, site\custom.css ...
"""
from __future__ import annotations

import argparse
import hashlib
import io
import json
import mimetypes
import os
import re
import secrets
import shutil
import subprocess
import sys
import tempfile
import threading
import time
import webbrowser
import zipfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlparse

HERE = Path(__file__).resolve().parent          # _editor
APP = HERE.parent                                # the course folder (any name)
try:
    VERSION = (HERE / "VERSION").read_text(encoding="utf-8").strip() or "0"
except OSError:
    VERSION = "0"
WEB = HERE / "web"
ENGINE_SITE = HERE / "site-files"                # engine part of the site
LAUNCHER = HERE / "launcher"                     # newest copies of the files next to _editor
DATA = APP / "_editor-data"                      # settings; survives updates
SETTINGS = DATA / "settings.json"
DEFAULT_SITE = APP / "Site"
SKIP_PUBLISH = {"site/backups", "_Templates"}
RESULTS = APP / "Saved results"
if not RESULTS.exists() and (APP / "Challenge results").is_dir():   # installations of older versions
    RESULTS = APP / "Challenge results"
MANIFEST = DATA / "published-files.json"
ENGINE_LIST = "site/engine-files.txt"            # inside Site: which files the engine put there
NEXT = APP / "_editor-next"                      # an update waiting for the next start
# content files the site uses; made once if missing, never replaced
CONTENT_DEFAULTS = {
    "site/custom.css": "/* Your own styles for the site and its lessons. Updates never replace this file.\n"
                       "   Example: change the main colour\n"
                       "   :root { --teal: #2a6f97; }\n"
                       "   Box labels in a second language (code de):\n"
                       "   html.lang-de .tip::before { content: \"Tipp\"; }\n*/\n",
    "site/translations.js": "/* Words of the site in your SECOND language (see site-languages in course-list.js).\n"
                            "   Fill in what you need; anything left out stays in the main language.\n"
                            "   Updates never replace this file. */\n"
                            "window.COURSE_TRANSLATIONS = {\n  ui: {},\n  words: {},\n  a11y: {}\n};\n",
}
IMPORT_SKIP_TOP = {"site", "_editor", "_editor-data", "_editor-next", "saved results"}
IMPORT_SKIP_FILES = {"index.html", "course editor.html", "readme.txt", "read me first.txt",
                     "start course editor.bat", "thumbs.db", "desktop.ini"}

mimetypes.add_type("text/javascript", ".js")
mimetypes.add_type("text/css", ".css")
mimetypes.add_type("image/webp", ".webp")


def file_hash(p: Path) -> str:
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def sync_engine(site: Path) -> dict:
    """Put the engine part of the site (from _editor/site-files) into the Site folder.
    Only engine files are written; course content is never touched."""
    if not ENGINE_SITE.is_dir() or not (site / "site").is_dir():
        return {"written": 0, "removed": 0}
    written, removed, now = 0, 0, []
    for d, dirs, files in os.walk(ENGINE_SITE):
        for f in files:
            a = Path(d) / f
            rel = a.relative_to(ENGINE_SITE).as_posix()
            now.append(rel)
            b = site.joinpath(*rel.split("/"))
            try:
                if b.is_file() and b.stat().st_size == a.stat().st_size and file_hash(a) == file_hash(b):
                    continue
                b.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(a, b)
                written += 1
            except OSError as e:
                print("  Could not update " + rel + ": " + str(e.strerror or e))
    # engine files of an older version that are gone now
    lst = site.joinpath(*ENGINE_LIST.split("/"))
    try:
        old = [x.strip() for x in lst.read_text(encoding="utf-8").splitlines() if x.strip() and not x.startswith("#")]
    except OSError:
        old = []
    keep = {x.lower() for x in now} | {k.lower() for k in CONTENT_DEFAULTS} | {"site/course-list.js", FOLDER_INDEX}
    for rel in old:
        if rel.lower() in keep or ".." in rel.split("/"):
            continue
        p = site.joinpath(*rel.split("/"))
        try:
            if p.is_file():
                p.unlink()
                removed += 1
        except OSError:
            pass
    for rel, text in CONTENT_DEFAULTS.items():
        p = site.joinpath(*rel.split("/"))
        if not p.exists():
            try:
                p.write_text(text, encoding="utf-8")
            except OSError:
                pass
    try:
        txt = "# Files the Course Site Editor manages (version " + VERSION + "). Do not edit.\n" + "\n".join(sorted(now)) + "\n"
        if not lst.is_file() or lst.read_text(encoding="utf-8") != txt:
            lst.write_text(txt, encoding="utf-8")
    except OSError:
        pass
    return {"written": written, "removed": removed}


FOLDER_INDEX = "site/folder-index.js"
SITE_PATH = "site/site-path.js"


def write_site_path(site: Path) -> None:
    """site/site-path.js: the folder this copy of the site is in (e.g. \\\\server\\Students\\Course).
    The site shows it in the "where is this file" box, also when it is opened over http://."""
    try:
        txt = ("/* Made by the Course Site Editor: where this copy of the site is. Do not edit. */\n"
               "window.COURSE_SITE_PATH = " + json.dumps(os.path.abspath(str(site)), ensure_ascii=False) + ";\n")
        out = site / SITE_PATH
        out.parent.mkdir(parents=True, exist_ok=True)
        if not out.is_file() or out.read_text(encoding="utf-8") != txt:
            out.write_text(txt, encoding="utf-8")
    except OSError as e:
        print("  Could not write site/site-path.js: " + str(e.strerror or e))
INDEX_SKIP = {"thumbs.db", "desktop.ini"}


def folder_lines(list_text: str) -> list:
    """Folders put on the site as one browsable line ("Group | Folder name/")."""
    out, cur = [], ""
    m = re.search(r"`([\s\S]*)`", list_text)
    for raw in (m.group(1) if m else list_text).splitlines():
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        head = re.match(r"^(SECTION|MODULE|SUB)\s*:\s*(.+)$", line, re.I)
        if head:
            parts = head.group(2).split("|")
            cur = parts[1].strip().strip("/") if len(parts) > 1 else ""
            continue
        line = re.sub(r"^!+\s*", "", line)
        p = [x.strip() for x in line.split("|")]
        f = p[1] if len(p) > 1 else p[0]
        f = f.split(" ~ ")[0].strip()
        if not f.endswith("/") or re.match(r"^[a-z]+://", f, re.I):
            continue
        path = f.strip("/") if f.startswith("/") else ((cur + "/" if cur else "") + f.strip("/"))
        out.append(path)
    return out


def folder_index_text(site: Path, list_text: str) -> str:
    """window.COURSE_FOLDERS = { "folder": [["sub/file.pdf", size], ...] } for the site's folder browser."""
    idx = {}
    for folder in folder_lines(list_text):
        if folder in idx:
            continue
        try:
            base = inside(site, folder)
        except PermissionError:
            continue
        files = []
        if base.is_dir():
            lb = LP(base)
            for d, dirs, fs in os.walk(lb):
                dirs[:] = sorted(x for x in dirs if not x.startswith("."))
                rel = Path(d).relative_to(lb).as_posix()
                for f in sorted(fs):
                    if f.startswith(".") or f.startswith("~$") or f.lower() in INDEX_SKIP:
                        continue
                    try:
                        size = (Path(d) / f).stat().st_size
                    except OSError:
                        continue
                    files.append([f if rel == "." else rel + "/" + f, size])
        idx[folder] = files
    return ("/* Made by the Course Site Editor: the files inside folders shown as one line. Do not edit. */\n"
            "window.COURSE_FOLDERS = " + json.dumps(idx, ensure_ascii=False, separators=(",", ":")) + ";\n")


def write_folder_index(site: Path, dst: Path | None = None, list_text: str | None = None) -> None:
    try:
        if list_text is None:
            list_text = (site / "site" / "course-list.js").read_text(encoding="utf-8")
        txt = folder_index_text(site, list_text)
        out = (dst or site) / "site" / "folder-index.js"
        out.parent.mkdir(parents=True, exist_ok=True)
        if not out.is_file() or out.read_text(encoding="utf-8") != txt:
            out.write_text(txt, encoding="utf-8")
    except OSError as e:
        print("  Could not write the folder index: " + str(e.strerror or e))


# ------------------------------------------------------------------ course lists of older versions
# Older versions wrote the second language with other keys ("ua:", "about-ua:", "UA | file",
# "site-title-ua:"). They are converted once, with a backup, when the program starts.
LEGACY = re.compile(r"(?im)^[ \t]*(?:[#!][ \t]*)*(?:ua|about-ua|site-title-ua|site-intro-ua)[ \t]*:|^[ \t]*(?:[#!][ \t]*)*(?:ua|uk)[ \t]*\|")
LANG_NAMES = {
    "ar": "العربية", "bg": "Български", "cs": "Čeština", "da": "Dansk", "de": "Deutsch", "el": "Ελληνικά",
    "en": "English", "es": "Español", "et": "Eesti", "fi": "Suomi", "fr": "Français", "hr": "Hrvatski",
    "hu": "Magyar", "it": "Italiano", "ja": "日本語", "ko": "한국어", "lt": "Lietuvių", "lv": "Latviešu",
    "nb": "Norsk", "nl": "Nederlands", "nn": "Nynorsk", "no": "Norsk", "pl": "Polski", "pt": "Português",
    "ro": "Română", "ru": "Русский", "sk": "Slovenčina", "sl": "Slovenščina", "sr": "Српски",
    "sv": "Svenska", "tr": "Türkçe", "uk": "Українська", "zh": "中文",
}


def guess_second_language(site: Path, first: str = "en") -> str:
    """The most used lang="xx" in the site's pages, other than the main language."""
    count: dict = {}
    for d, dirs, files in os.walk(site):
        dirs[:] = [x for x in dirs if x.lower() not in ("backups", "fonts") and not x.startswith(".")]
        for f in files:
            if not f.lower().endswith((".html", ".htm")):
                continue
            try:
                txt = (Path(d) / f).read_text(encoding="utf-8", errors="replace")
            except OSError:
                continue
            txt = re.sub(r"<html[^>]*>", "", txt, count=1, flags=re.I)
            for c in re.findall(r"""\blang\s*=\s*["']?([a-zA-Z]{2,3})(?![\w-])""", txt):
                c = c.lower()
                if c != first:
                    count[c] = count.get(c, 0) + 1
    return max(count, key=count.get) if count else ""


def legacy_text(new: str) -> str:
    new = re.sub(r"(?im)^([ \t]*(?:[#!][ \t]*)*)about-ua([ \t]*:)", r"\1about-l2\2", new)
    new = re.sub(r"(?im)^([ \t]*(?:[#!][ \t]*)*)site-(title|intro)-ua([ \t]*:)", r"\1site-\2-l2\3", new)
    new = re.sub(r"(?im)^([ \t]*(?:[#!][ \t]*)*)ua([ \t]*:)", r"\1l2\2", new)
    return re.sub(r"(?im)^([ \t]*(?:[#!][ \t]*)*)(?:ua|uk)([ \t]*\|)", r"\1L2\2", new)


def convert_legacy_list(site: Path) -> bool:
    lst = site / "site" / "course-list.js"
    try:
        text = lst.read_text(encoding="utf-8")
    except OSError:
        return False
    if not LEGACY.search(text):
        return False
    new = legacy_text(text)
    if not re.search(r"(?im)^[ \t]*site-languages[ \t]*:", new):
        second = guess_second_language(site)
        line = "site-languages: en English" + (" | " + second + " " + LANG_NAMES.get(second, second.upper()) if second else "")
        i = new.find("`")
        j = new.find("\n", i)
        m = re.search(r"(?m)^[ \t]*(SECTION|MODULE|SUB)[ \t]*:", new)
        at = m.start() if m else (j + 1 if j > 0 else len(new))
        new = new[:at] + line + "\n\n" + new[at:]
    try:
        bdir = site / "site" / "backups"
        bdir.mkdir(parents=True, exist_ok=True)
        (bdir / ("course-list before conversion " + time.strftime("%Y-%m-%d %H%M%S") + ".js")).write_text(text, encoding="utf-8")
        lst.write_text(new, encoding="utf-8")
        print("  The course list was converted to this version (a backup is in Site\\site\\backups).")
        return True
    except OSError as e:
        print("  Could not convert the course list: " + str(e.strerror or e))
        return False


INTRO_LINE = re.compile(r"(?im)^([ \t]*site-intro(?:-l2)?[ \t]*:)(.*)$")


def fix_intro_lines(site: Path) -> bool:
    """Version 1.3.0 and older wrote a line break in the welcome text as \n. Inside the list
    file that is a real line break, so the site showed "comes before any SECTION" errors.
    It must be \\n. Repaired once, with a backup."""
    lst = site / "site" / "course-list.js"
    try:
        text = lst.read_text(encoding="utf-8")
    except OSError:
        return False

    def fix(m):
        v = re.sub(r"(?<!\\)\\n", r"\\\\n", m.group(2))
        return m.group(1) + v
    new = INTRO_LINE.sub(fix, text)
    if new == text:
        return False
    try:
        bdir = site / "site" / "backups"
        bdir.mkdir(parents=True, exist_ok=True)
        (bdir / ("course-list before intro repair " + time.strftime("%Y-%m-%d %H%M%S") + ".js")).write_text(text, encoding="utf-8")
        lst.write_text(new, encoding="utf-8")
        print("  The welcome text in the course list was repaired (a backup is in Site\\site\\backups).")
        return True
    except OSError as e:
        print("  Could not repair the welcome text: " + str(e.strerror or e))
        return False


def refresh_launcher() -> None:
    """Copy newer launcher files (Start Course Editor.bat, READ ME FIRST.txt ...) next to _editor.
    The .bat runs this program inside one ( ... ) block, so rewriting it now is safe."""
    if not LAUNCHER.is_dir():
        return
    for a in LAUNCHER.iterdir():
        if not a.is_file():
            continue
        b = APP / a.name
        try:
            if b.is_file() and b.read_bytes() == a.read_bytes():
                continue
            shutil.copyfile(a, b)
        except OSError:
            pass


def stage_update(data: bytes) -> dict:
    """Unpack a release zip into _editor-next. The start script swaps it in at the next start."""
    try:
        z = zipfile.ZipFile(io.BytesIO(data))
    except zipfile.BadZipFile:
        raise ValueError("notzip")
    names = z.namelist()
    marker = [n for n in names if n.replace("\\", "/").endswith("_editor/course_editor.py")]
    if not marker:
        raise ValueError("notrelease")
    prefix = marker[0].replace("\\", "/")[: -len("course_editor.py")]   # ".../_editor/"
    try:
        new_version = z.read(prefix + "VERSION").decode("utf-8").strip()
    except KeyError:
        new_version = "?"
    if NEXT.exists():
        shutil.rmtree(NEXT)
    count = 0
    for info in z.infolist():
        n = info.filename.replace("\\", "/")
        if not n.startswith(prefix) or n.endswith("/"):
            continue
        rel = n[len(prefix):]
        parts = [x for x in rel.split("/") if x]
        if not parts or any(x in ("..", ".") or ":" in x for x in parts):
            continue
        out = NEXT.joinpath(*parts)
        out.parent.mkdir(parents=True, exist_ok=True)
        with z.open(info) as src, open(out, "wb") as dst:
            shutil.copyfileobj(src, dst)
        count += 1
    # a small update zip without Python: keep using the Python we have
    for py in ("python-windows",):
        if not (NEXT / py).exists() and (HERE / py).is_dir():
            shutil.copytree(HERE / py, NEXT / py)
    return {"ok": True, "version": new_version, "current": VERSION, "files": count}


def load_settings() -> dict:
    try:
        return json.loads(SETTINGS.read_text(encoding="utf-8"))
    except Exception:
        return {}


def save_settings(s: dict) -> None:
    DATA.mkdir(parents=True, exist_ok=True)
    tmp = SETTINGS.with_suffix(".tmp")
    tmp.write_text(json.dumps(s, indent=1, ensure_ascii=False), encoding="utf-8")
    os.replace(tmp, SETTINGS)


def site_path() -> str:
    p = load_settings().get("site", "")
    if not p and (DEFAULT_SITE / "site" / "course-list.js").is_file():
        p = str(DEFAULT_SITE)
    return p


def site_root() -> Path | None:
    p = site_path()
    if not p:
        return None
    r = Path(p)
    return r if (r / "site" / "course-list.js").is_file() else None


def inside(root: Path, rel: str) -> Path:
    rel = rel.replace("\\", "/").lstrip("/")
    parts = [x for x in rel.split("/") if x not in ("", ".")]
    if any(x == ".." for x in parts):
        raise PermissionError("bad path")
    p = root.joinpath(*parts) if parts else root
    rp = p.resolve()
    if rp != root.resolve() and root.resolve() not in rp.parents:
        raise PermissionError("bad path")
    return p


def list_dirs(root: Path) -> list:
    """Every folder (also empty ones, so a folder just made in the editor is not shown as missing)."""
    out = []
    lr = LP(root)
    for d, dirs, files in os.walk(lr):
        dirs[:] = [x for x in dirs if not x.startswith(".")]
        rel = Path(d).relative_to(lr).as_posix()
        if rel != ".":
            out.append(rel)
    return out


def list_files(root: Path) -> list:
    out = []
    lr = LP(root)
    for d, dirs, files in os.walk(lr):
        dirs[:] = [x for x in dirs if not x.startswith(".")]
        rel = Path(d).relative_to(lr).as_posix()
        for f in files:
            if f.startswith("."):
                continue
            fp = Path(d) / f
            try:
                st = fp.stat()
            except OSError:
                continue
            out.append([f if rel == "." else rel + "/" + f, st.st_size])
    return out


def LP(p) -> Path:
    """On Windows, a path that also works past 260 characters (\\\\?\\ form). Elsewhere unchanged."""
    if os.name != "nt":
        return Path(p)
    s = os.path.abspath(str(p))
    if s.startswith("\\\\?\\"):
        return Path(s)
    if s.startswith("\\\\"):
        return Path("\\\\?\\UNC\\" + s[2:])
    return Path("\\\\?\\" + s)


def _norm(p: str) -> str:
    return "/".join(x for x in p.replace("\\", "/").split("/") if x not in ("", ".")).lower()


def publish(src: Path, dst: Path, exclude_files=(), exclude_dirs=(), student_list: str | None = None) -> dict:
    """Copy src to dst. Skips instructor-only files and folders. Removes files that an earlier
    publish put there but that should not be there now (never anything else)."""
    sync_engine(src)
    ex_f = {_norm(x) for x in exclude_files}
    ex_d = [_norm(x) + "/" for x in exclude_dirs if _norm(x)]
    copied, same, errors, sent = 0, 0, [], []
    dst.mkdir(parents=True, exist_ok=True)
    ls, ld = LP(src), LP(dst)
    for d, dirs, files in os.walk(ls):
        rel = Path(d).relative_to(ls)
        relp = rel.as_posix()
        dirs[:] = [x for x in dirs if not x.startswith(".") and (relp + "/" + x if relp != "." else x) not in SKIP_PUBLISH]
        for f in files:
            if f.startswith(".") or f.startswith("~"):
                continue
            rp = f if relp == "." else relp + "/" + f
            low = rp.lower()
            if low in ex_f or any(low.startswith(x) for x in ex_d):
                continue
            if low in (FOLDER_INDEX, SITE_PATH):
                continue
            if student_list is not None and low == "site/course-list.js":
                continue
            a, b = Path(d) / f, ld / rel / f
            try:
                b.parent.mkdir(parents=True, exist_ok=True)
                sa = a.stat()
                sent.append(rp)
                if b.exists():
                    sb = b.stat()
                    if sb.st_size == sa.st_size and sb.st_mtime + 2 >= sa.st_mtime:
                        same += 1
                        continue
                shutil.copy2(a, b)
                copied += 1
            except OSError as e:
                errors.append(f"{rp}: {e.strerror or e}")
    write_folder_index(src)
    write_folder_index(src, dst, student_list)
    sent.append(FOLDER_INDEX)
    write_site_path(dst)
    sent.append(SITE_PATH)
    if student_list is not None:
        try:
            t = dst / "site" / "course-list.js"
            t.parent.mkdir(parents=True, exist_ok=True)
            t.write_text(student_list, encoding="utf-8")
            sent.append("site/course-list.js")
            copied += 1
        except OSError as e:
            errors.append(f"site/course-list.js: {e.strerror or e}")
    # clean up: only files this program published before, or known old files
    removed = 0
    try:
        old = json.loads(MANIFEST.read_text(encoding="utf-8")) if MANIFEST.is_file() else {}
    except Exception:
        old = {}
    prev = old.get(str(dst), []) if isinstance(old, dict) else []
    now = {x.lower() for x in sent}
    # instructor-only files that an older publish (or a hand copy) put in the students' folder
    for x in exclude_files:
        rp = "/".join(seg for seg in x.replace("\\", "/").split("/") if seg)
        if rp and (src / rp).is_file():
            prev = list(prev) + [rp]
    for x in exclude_dirs:
        rd = "/".join(seg for seg in x.replace("\\", "/").split("/") if seg)
        sd = src.joinpath(*rd.split("/")) if rd else None
        if sd and sd.is_dir():
            for d2, _, fs2 in os.walk(sd):
                for f2 in fs2:
                    prev = list(prev) + [(Path(d2) / f2).relative_to(src).as_posix()]
    for rp in list(prev):
        if rp.lower() in now:
            continue
        p = dst.joinpath(*rp.split("/"))
        try:
            if p.is_file():
                p.unlink()
                removed += 1
        except OSError as e:
            errors.append(f"remove {rp}: {e.strerror or e}")
    try:
        old = old if isinstance(old, dict) else {}
        old[str(dst)] = sent
        DATA.mkdir(parents=True, exist_ok=True)
        MANIFEST.write_text(json.dumps(old, ensure_ascii=False), encoding="utf-8")
    except OSError:
        pass
    return {"copied": copied, "unchanged": same, "removed": removed, "errors": errors[:50], "error_count": len(errors)}


def import_folder(src: Path, dst: Path) -> dict:
    """Copy files from another course site folder (or any folder) that are not in dst yet."""
    copied, skipped, errors = 0, 0, []
    src, dst = LP(src), LP(dst)
    for d, dirs, files in os.walk(src):
        rel = Path(d).relative_to(src)
        relp = rel.as_posix()
        if relp == ".":
            dirs[:] = [x for x in dirs if x.lower() not in IMPORT_SKIP_TOP]
        dirs[:] = [x for x in dirs if not x.startswith(".") and x.lower() != "backups"]
        for f in files:
            if f.startswith(".") or f.startswith("~") or (relp == "." and f.lower() in IMPORT_SKIP_FILES) or f.lower() in ("thumbs.db", "desktop.ini"):
                continue
            b = dst / rel / f
            if b.exists():
                skipped += 1
                continue
            try:
                b.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(Path(d) / f, b)
                copied += 1
            except OSError as e:
                errors.append(f"{(rel / f).as_posix()}: {e.strerror or e}")
    return {"copied": copied, "skipped": skipped, "errors": errors[:50], "error_count": len(errors)}


class Handler(BaseHTTPRequestHandler):
    server_version = "CourseEditor/" + VERSION
    token = ""

    def log_message(self, fmt, *args):  # quiet console
        pass

    # -------------------------------------------------------------- helpers
    def send(self, code: int, body: bytes, ctype: str = "application/json; charset=utf-8", extra: dict | None = None):
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def js(self, obj, code: int = 200):
        self.send(code, json.dumps(obj, ensure_ascii=False).encode("utf-8"))

    def err(self, code: int, msg: str):
        self.js({"error": msg}, code)

    def ok_token(self) -> bool:
        host = (self.headers.get("Host") or "").split(":")[0]
        return host in ("127.0.0.1", "localhost") and secrets.compare_digest(self.headers.get("X-Editor-Token", ""), self.token)

    def body(self) -> bytes:
        n = int(self.headers.get("Content-Length") or 0)
        return self.rfile.read(n) if n else b""

    def serve_file(self, p: Path):
        if not p.is_file():
            return self.err(404, "not found")
        data = p.read_bytes()
        ctype = mimetypes.guess_type(p.name)[0] or "application/octet-stream"
        if ctype.startswith("text/") or ctype.endswith("javascript"):
            ctype += "; charset=utf-8"
        self.send(200, data, ctype)

    # -------------------------------------------------------------- GET
    def do_HEAD(self):
        self.do_GET()

    def do_GET(self):
        u = urlparse(self.path)
        path = unquote(u.path)
        q = parse_qs(u.query)
        if path in ("/", "/index.html"):
            html = (WEB / "Course editor.html").read_text(encoding="utf-8")
            s = load_settings()
            cfg = {"token": self.token, "version": VERSION, "site": site_path(), "students": s.get("students", ""), "siteOk": site_root() is not None,
                   "updateWaiting": NEXT.is_dir()}
            html = html.replace("<!--SERVER-->", "<script>window.EDITOR_SERVER = " + json.dumps(cfg, ensure_ascii=False) + ";</script>")
            return self.send(200, html.encode("utf-8"), "text/html; charset=utf-8")
        if path.startswith("/engine/"):
            try:
                return self.serve_file(inside(ENGINE_SITE, path[8:]))
            except PermissionError:
                return self.err(403, "bad path")
        if path.startswith("/web/"):
            try:
                return self.serve_file(inside(WEB, path[5:]))
            except PermissionError:
                return self.err(403, "bad path")
        if path.startswith("/site/"):
            root = site_root()
            if not root:
                return self.err(404, "site folder not set")
            try:
                p = inside(root, path[6:])
            except PermissionError:
                return self.err(403, "bad path")
            if p.suffix.lower() in (".html", ".htm") and p.is_file():
                html = p.read_text(encoding="utf-8", errors="replace")
                tag = "<script>window.EDITOR_SERVER = " + json.dumps({"token": self.token, "results": True}) + ";</script>"
                i = html.lower().find("<head>")
                html = html[:i + 6] + tag + html[i + 6:] if i >= 0 else tag + html
                return self.send(200, html.encode("utf-8"), "text/html; charset=utf-8")
            return self.serve_file(p)
        if path.startswith("/api/results"):
            if not self.ok_token():
                return self.err(403, "token")
            return self.results_get(q)
        if path.startswith("/api/"):
            if not self.ok_token():
                return self.err(403, "token")
            root = site_root()
            if path == "/api/oldlist":
                src = Path(q.get("from", [""])[0].strip().strip('"'))
                f = src / "site" / "course-list.js"
                if not f.is_file():
                    return self.send(200, b"", "text/plain; charset=utf-8")
                return self.send(200, legacy_text(f.read_text(encoding="utf-8", errors="replace")).encode("utf-8"), "text/plain; charset=utf-8")
            if path == "/api/list":
                if not root:
                    return self.err(409, "site folder not set")
                write_folder_index(root)   # files added to a folder in Explorer show up on the site
                write_site_path(root)
                return self.js({"site": str(root), "files": list_files(root), "dirs": list_dirs(root)})
            if path == "/api/file":
                if not root:
                    return self.err(409, "site folder not set")
                try:
                    return self.serve_file(inside(root, q.get("path", [""])[0]))
                except PermissionError:
                    return self.err(403, "bad path")
        return self.err(404, "not found")

    # -------------------------------------------------------------- saved results (pages can save CSV files, e.g. scores)
    def results_path(self, q) -> Path:
        d = q.get("dir", [""])[0]
        f = q.get("file", [""])[0]
        if any(c in d + f for c in '<>:"|?*') or "/" in f or "\\" in f:
            raise PermissionError("bad name")
        RESULTS.mkdir(parents=True, exist_ok=True)
        base = inside(RESULTS, d) if d else RESULTS
        return inside(base, f) if f else base

    def results_get(self, q):
        try:
            p = self.results_path(q)
        except PermissionError:
            return self.err(403, "bad path")
        if p.is_dir() or not q.get("file", [""])[0]:
            out = []
            if p.is_dir():
                for x in sorted(p.iterdir()):
                    if x.is_file() and x.suffix.lower() == ".csv":
                        out.append([x.name, x.stat().st_size, int(x.stat().st_mtime)])
            return self.js({"folder": str(p), "files": out})
        return self.serve_file(p)

    # -------------------------------------------------------------- PUT / POST
    def do_PUT(self):
        u = urlparse(self.path)
        if unquote(u.path) == "/api/results" and self.ok_token():
            try:
                p = self.results_path(parse_qs(u.query))
                p.parent.mkdir(parents=True, exist_ok=True)
                data = self.body()
                tmp = p.with_name(".~" + p.name)
                tmp.write_bytes(data)
                os.replace(tmp, p)
                return self.js({"ok": True, "path": str(p)})
            except PermissionError:
                return self.err(403, "bad path")
            except OSError as e:
                return self.err(500, f"Could not write: {e.strerror or e}")
        if unquote(u.path) != "/api/file" or not self.ok_token():
            return self.err(403, "no")
        root = site_root()
        if not root:
            return self.err(409, "site folder not set")
        try:
            p = inside(root, parse_qs(u.query).get("path", [""])[0])
        except PermissionError:
            return self.err(403, "bad path")
        tmp = None
        size = 0
        try:
            lp = LP(p)
            lp.parent.mkdir(parents=True, exist_ok=True)
            fd, tmp = tempfile.mkstemp(prefix=".~up-", dir=str(lp.parent))
            left = int(self.headers.get("Content-Length") or 0)
            with os.fdopen(fd, "wb") as f:
                while left > 0:
                    chunk = self.rfile.read(min(left, 1 << 20))
                    if not chunk:
                        raise OSError("the upload stopped before the end")
                    f.write(chunk)
                    left -= len(chunk)
                    size += len(chunk)
            os.replace(tmp, lp)
            tmp = None
        except Exception as e:   # noqa: BLE001 - every problem goes back to the editor as text
            if tmp:
                try:
                    os.unlink(tmp)
                except Exception:
                    pass
            why = getattr(e, "strerror", None) or str(e) or type(e).__name__
            if os.name == "nt" and len(str(p)) >= 250:
                why += " (the path is " + str(len(str(p))) + " characters long)"
            print("  Could not save " + str(p) + ": " + why)
            self.close_connection = True
            return self.err(500, "Could not save " + p.name + ": " + why)
        if _norm(str(p.relative_to(root))) == "site/course-list.js":
            write_folder_index(root)
        return self.js({"ok": True, "size": size})

    def do_POST(self):
        u = urlparse(self.path)
        path = unquote(u.path)
        if not path.startswith("/api/") or not self.ok_token():
            return self.err(403, "no")
        if path == "/api/update":
            try:
                return self.js(stage_update(self.body()))
            except ValueError as e:
                return self.err(400, str(e))
            except OSError as e:
                return self.err(500, str(e.strerror or e))
        try:
            req = json.loads(self.body() or b"{}")
        except ValueError:
            req = {}
        if path == "/api/settings":
            s = load_settings()
            site = str(req.get("site", s.get("site", ""))).strip().strip('"')
            students = str(req.get("students", s.get("students", ""))).strip().strip('"')
            if site and not (Path(site) / "site" / "course-list.js").is_file():
                return self.err(400, "site")
            if students and site and Path(students).resolve() == Path(site).resolve():
                return self.err(400, "same")
            s.update({"site": site, "students": students})
            save_settings(s)
            if site:
                convert_legacy_list(Path(site))
                fix_intro_lines(Path(site))
                sync_engine(Path(site))
            return self.js({"ok": True})
        root = site_root()
        if not root:
            return self.err(409, "site folder not set")
        if path == "/api/folderindex":
            write_folder_index(root)
            return self.js({"ok": True})
        if path == "/api/reveal":
            # open Explorer at a file (selected) or folder of the Site
            try:
                p = inside(root, str(req.get("path", "")))
            except PermissionError:
                return self.err(403, "bad path")
            if not p.exists():
                return self.err(404, "not found")
            try:
                if os.name == "nt":
                    if p.is_dir():
                        subprocess.Popen(["explorer", str(p)])
                    else:
                        subprocess.Popen('explorer /select,"' + str(p) + '"')
                elif sys.platform == "darwin":
                    subprocess.Popen(["open", "-R", str(p)])
                else:
                    subprocess.Popen(["xdg-open", str(p if p.is_dir() else p.parent)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            except OSError as e:
                return self.err(500, str(e.strerror or e))
            return self.js({"ok": True})
        if path == "/api/mkdir":
            try:
                inside(root, str(req.get("path", ""))).mkdir(parents=True, exist_ok=True)
            except PermissionError:
                return self.err(403, "bad path")
            except OSError as e:
                return self.err(500, str(e.strerror or e))
            return self.js({"ok": True})
        if path == "/api/publish":
            st = load_settings().get("students", "")
            if not st:
                return self.err(400, "students")
            try:
                return self.js(publish(root, Path(st), req.get("exclude_files", []), req.get("exclude_dirs", []), req.get("student_list")))
            except OSError as e:
                return self.err(500, str(e.strerror or e))
        if path == "/api/move":
            try:
                a = inside(root, str(req.get("from", "")))
                b = inside(root, str(req.get("to", "")))
            except PermissionError:
                return self.err(403, "bad path")
            if not a.exists():
                return self.err(404, "not found")
            if a.resolve() == root.resolve():
                return self.err(403, "bad path")
            same = str(a).lower() == str(b).lower()
            if b.exists() and not same:
                return self.err(409, "exists")
            try:
                b.parent.mkdir(parents=True, exist_ok=True)
                if same:
                    tmp = a.with_name(a.name + ".~mv")
                    os.replace(a, tmp)
                    os.replace(tmp, b)
                else:
                    shutil.move(str(a), str(b))
            except OSError as e:
                return self.err(500, str(e.strerror or e))
            return self.js({"ok": True})
        if path == "/api/import":
            src = Path(str(req.get("from", "")).strip().strip('"'))
            if not src.is_dir():
                return self.err(400, "nofolder")
            if src.resolve() == root.resolve():
                return self.err(400, "same")
            try:
                return self.js(import_folder(src, root))
            except OSError as e:
                return self.err(500, str(e.strerror or e))
        return self.err(404, "not found")


def main() -> int:
    ap = argparse.ArgumentParser(description="Course Site Editor " + VERSION)
    ap.add_argument("--port", type=int, default=8150)
    ap.add_argument("--no-browser", action="store_true")
    args = ap.parse_args()
    Handler.token = secrets.token_urlsafe(24)
    refresh_launcher()
    root = site_root()
    if root:
        convert_legacy_list(root)
        fix_intro_lines(root)
        write_site_path(root)
        r = sync_engine(root)
        write_folder_index(root)
        if r["written"] or r["removed"]:
            print("  Site engine files brought up to date: " + str(r["written"]) + " written, " + str(r["removed"]) + " removed.")
    srv = None
    for port in range(args.port, args.port + 30):
        try:
            srv = ThreadingHTTPServer(("127.0.0.1", port), Handler)
            break
        except OSError:
            continue
    if srv is None:
        print("No free port found.")
        return 1
    url = f"http://127.0.0.1:{srv.server_address[1]}/"
    print("")
    print("  Course Site Editor " + VERSION)
    print("  The editor opens in your browser: " + url)
    print("  Keep this window open while you work. Close it when you are done.")
    print("")
    if not args.no_browser:
        threading.Timer(0.8, lambda: webbrowser.open(url)).start()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
    return 0


if __name__ == "__main__":
    sys.exit(main())
