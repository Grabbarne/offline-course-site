#!/usr/bin/env python3
"""Build the release zips of the Course Site.

    python3 tools/build_release.py                    # zips without Python (for testing)
    python3 tools/build_release.py --with-python      # downloads Python for Windows and includes it
    python3 tools/build_release.py --python-dir DIR   # use a Python for Windows folder you already have

Makes, in dist/:
  Course Site <version>.zip          a NEW installation: launcher, _editor (program) and a blank Site
  Course Site <version> update.zip   only the program (_editor, no Python, no Site). Use it in the
                                     editor: "Update..." > choose this zip. Course content is never touched.

The version comes from engine/VERSION. Change it there before you build a new release.
"""
from __future__ import annotations

import argparse
import hashlib
import io
import os
import shutil
import sys
import urllib.request
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ENGINE = ROOT / "engine"
STARTER = ROOT / "starter-content"
DIST = ROOT / "dist"
TOP = "Course Site"                       # folder name inside the zip

# Python for Windows: the official "embeddable package" from python.org (PSF licence,
# redistribution allowed; its LICENSE.txt travels with it). Not stored in the repository.
PY_VERSION = "3.12.10"
PY_URL = f"https://www.python.org/ftp/python/{PY_VERSION}/python-{PY_VERSION}-embed-amd64.zip"

SKIP = {"__pycache__", ".DS_Store", "Thumbs.db", "desktop.ini", ".gitkeep"}


def files_under(base: Path):
    for d, dirs, files in os.walk(base):
        dirs[:] = sorted(x for x in dirs if x not in SKIP)
        for f in sorted(files):
            if f in SKIP or f.endswith(".pyc"):
                continue
            p = Path(d) / f
            yield p, p.relative_to(base).as_posix()


def add_tree(z: zipfile.ZipFile, base: Path, prefix: str) -> int:
    n = 0
    for p, rel in files_under(base):
        z.write(p, prefix + rel)
        n += 1
    return n


def get_python(args) -> Path | None:
    if args.python_dir:
        p = Path(args.python_dir)
        if not (p / "python.exe").is_file():
            sys.exit(f"{p} has no python.exe")
        return p
    if not args.with_python:
        return None
    cache = ROOT / "build-cache" / f"python-{PY_VERSION}-embed-amd64"
    if not (cache / "python.exe").is_file():
        print("Downloading", PY_URL)
        data = urllib.request.urlopen(PY_URL, timeout=120).read()
        print("  sha256", hashlib.sha256(data).hexdigest())
        if cache.exists():
            shutil.rmtree(cache)
        cache.mkdir(parents=True)
        zipfile.ZipFile(io.BytesIO(data)).extractall(cache)
    return cache


def editor_into(z: zipfile.ZipFile, prefix: str, python: Path | None) -> int:
    n = 0
    for name in ("VERSION", "course_editor.py"):
        z.write(ENGINE / name, prefix + name)
        n += 1
    for sub in ("web", "site-files", "launcher"):
        n += add_tree(z, ENGINE / sub, prefix + sub + "/")
    if python:
        n += add_tree(z, python, prefix + "python-windows/")
    return n


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--with-python", action="store_true", help="download Python for Windows from python.org and include it")
    ap.add_argument("--python-dir", help="a folder with Python for Windows (python.exe) to include")
    ap.add_argument("--out", default=str(DIST), help="output folder (default dist/)")
    args = ap.parse_args()

    version = (ENGINE / "VERSION").read_text(encoding="utf-8").strip()
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    python = get_python(args)

    full = out / f"{TOP} {version}.zip"
    with zipfile.ZipFile(full, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        n = 0
        for p, rel in files_under(ENGINE / "launcher"):
            z.write(p, f"{TOP}/{rel}")
            n += 1
        n += editor_into(z, f"{TOP}/_editor/", python)
        # a blank Site: the starter content plus the engine part of the site
        n += add_tree(z, STARTER, f"{TOP}/Site/")
        n += add_tree(z, ENGINE / "site-files", f"{TOP}/Site/")
        # folders of the starter content that hold no files (kept in git with .gitkeep)
        for d, dirs, files in os.walk(STARTER):
            if not dirs and not [f for f in files if f not in SKIP]:
                z.writestr(f"{TOP}/Site/" + Path(d).relative_to(STARTER).as_posix() + "/", "")
    print(f"{full.name}: {n} files, {full.stat().st_size // 1024} KB" + ("" if python else "  (WITHOUT Python: for testing only)"))

    upd = out / f"{TOP} {version} update.zip"
    with zipfile.ZipFile(upd, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        n = editor_into(z, f"{TOP}/_editor/", None)
        z.writestr(f"{TOP}/HOW TO USE THIS UPDATE.txt",
                   "Do not unzip this file.\r\n\r\n"
                   "1. Start the Course Site Editor as usual.\r\n"
                   "2. Press \"Update...\" (top left), then \"Choose the zip...\" and pick this zip.\r\n"
                   "3. Close the black window and start \"Start Course Editor\" again.\r\n\r\n"
                   "Only the program changes. Your pages, files and settings stay as they are.\r\n")
    print(f"{upd.name}: {n} files, {upd.stat().st_size // 1024} KB")
    return 0


if __name__ == "__main__":
    sys.exit(main())
