#!/usr/bin/env python3
"""Join a big interactive page from several source files into ONE .html file.

Big pages (lots of data, several scripts) are easier to write as separate files.
The site needs one self-contained page, so this script puts them together.

    python3 tools/build_page.py "page-sources/Example big page" "OUT/Example big page.html"

In the source folder, page.html is the frame. These markers are replaced:
    /*INCLUDE data.js*/        the text of data.js (any file in the source folder)
    <!--INCLUDE part.html-->   the text of part.html
    /*LESSON_CSS*/             the site's lesson.css   (for a page that must work on its own)
    /*LESSON_JS*/              the site's lesson.js
Files may include other files (up to 5 levels). No internet, no extra programs.
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "engine" / "site-files" / "site"
MARK = re.compile(r"/\*INCLUDE\s+([^*]+?)\s*\*/|<!--INCLUDE\s+(.+?)\s*-->|/\*(LESSON_CSS|LESSON_JS)\*/")


def expand(text: str, src: Path, depth: int = 0) -> str:
    if depth > 5:
        sys.exit("Too many INCLUDE levels (a file includes itself?)")

    def rep(m: re.Match) -> str:
        if m.group(3):
            name = "lesson.css" if m.group(3) == "LESSON_CSS" else "lesson.js"
            return (SITE / name).read_text(encoding="utf-8")
        name = (m.group(1) or m.group(2)).strip()
        p = (src / name).resolve()
        if src.resolve() not in p.parents:
            sys.exit(f"INCLUDE {name}: only files inside {src} can be included")
        if not p.is_file():
            sys.exit(f"INCLUDE {name}: file not found in {src}")
        return expand(p.read_text(encoding="utf-8"), src, depth + 1)

    return MARK.sub(rep, text)


def main() -> int:
    if len(sys.argv) != 3:
        print(__doc__)
        return 1
    src, out = Path(sys.argv[1]), Path(sys.argv[2])
    frame = src / "page.html"
    if not frame.is_file():
        sys.exit(f"{frame} not found")
    html = expand(frame.read_text(encoding="utf-8"), src)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html, encoding="utf-8")
    print(f"{out}: {len(html) // 1024} KB")
    return 0


if __name__ == "__main__":
    sys.exit(main())
