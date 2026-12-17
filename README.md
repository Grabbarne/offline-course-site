# Offline course site

A course website that works **completely offline** (a file server without internet, a single
PC, or a USB stick), with an **editor program** for instructors and a separate, read-only copy
for students.

- **Students** open `index.html` in their folder. Modules, files (PDF, slides, video, pictures)
  and interactive pages (lessons with quizzes and clickable drawings, calculators, tools).
  Whole folders (folders in folders) can be one line that students browse like Explorer.
  Search, dark mode, an easy-to-read font, bigger text, and an optional second language.
- **Instructors** double-click **Start Course Editor**: a small local program (Python, no
  internet, no admin rights) opens the editor in the browser and edits the Site folder directly.
  Add modules and files (drag and drop files or whole folders), make interactive pages from templates, edit them visually, mark things
  "Instructors only", and press **Save and publish** to copy everything else to the students.
- **Updates never touch the course.** The program lives in `_editor`, the course in `Site`.
  An update replaces `_editor` and nothing else; the program then refreshes its own engine
  files inside `Site` by itself.

## What is in this repository

| Folder | What |
| --- | --- |
| `engine/` | The program. Becomes `_editor` in a release. `course_editor.py` (local server), `web/` (the editor), `site-files/` (the engine part of the site: `index.html`, `site/app.js`, styles, `lesson.js`, fonts), `launcher/` (start scripts and READ ME), `VERSION`. |
| `starter-content/` | A blank course: `site/course-list.js`, `site/custom.css`, `site/translations.js`, the page templates in `_Templates`, and one example module. Becomes `Site` in a new installation. |
| `tools/build_release.py` | Makes the release zips. |
| `tools/build_page.py` | Joins a big interactive page from several source files. |
| `page-sources/` | Source of an example big page for `build_page.py`. |
| `docs/` | How to make interactive pages, how to release. |

## Installed layout

```
Course Site\                    (rename it as you like)
    Start Course Editor.bat     Windows start (start-course-editor.sh on Linux/macOS)
    READ ME FIRST.txt
    _editor\                    the program = engine/ (+ python-windows)   <- replaced by updates
    _editor-data\               settings of this installation              <- kept
    Site\                       YOUR course                                 <- kept
    Saved results\              CSV files saved by tool pages               <- kept
```

Only the instructors' folder has the editor. "Save and publish" copies `Site` to the
students' folder, leaving out everything marked "Instructors only" and `_Templates`.

## Install (new course)

1. Download `Course Site <version>.zip` from the **Releases** page of this repository.
2. Copy it to the instructors' folder on the server and unzip it (right-click > Extract All).
3. Double-click **Start Course Editor** and follow **READ ME FIRST.txt**.

## Update (existing course)

1. Download `Course Site <version> update.zip` from **Releases**. Do not unzip it.
2. In the editor press **Update...** > **Choose the zip...** and pick it.
3. Close the black window and start **Start Course Editor** again. It installs the update while it starts.

What happens: the zip is unpacked into `_editor-next`; the start script swaps it with `_editor`
before the program starts (if the editor is still running on another PC, it keeps the old version
and tries again next time). At start the program copies its engine files into `Site` where they
differ and removes engine files an older version had. Course files are never written.
The update zip has no Python inside; the Python you have is kept.

## Languages

One language by default. In **Site settings** add a second one (e.g. `de Deutsch`): the site gets
a language switch and every title a second box. This is stored as `site-languages: en English | de Deutsch`
in `site/course-list.js`. Words of the site itself in the second language go in
`Site/site/translations.js`.

## Making interactive pages

See [docs/HOW TO MAKE INTERACTIVE PAGES.md](docs/HOW%20TO%20MAKE%20INTERACTIVE%20PAGES.md).

## Making a release

See [docs/RELEASING.md](docs/RELEASING.md). In short: change `engine/VERSION` and push to `main`; GitHub
builds both zips (with Python for Windows) and publishes them as release `v<version>`.

## Requirements

- Students: any modern browser (Edge, Chrome, Firefox). No program, no internet.
- Instructors on Windows: nothing; Python for Windows is inside the release zip.
- Instructors on Linux/macOS: `python3` (3.9 or newer), then `sh start-course-editor.sh`.

## Third-party parts

- **OpenDyslexic** font (in `engine/site-files/site/fonts`), SIL Open Font License 1.1, see `OFL.txt` there.
- **Python for Windows** (embeddable package from python.org) is added to release zips by
  `tools/build_release.py`, not stored in this repository. It is distributed under the PSF
  License; its `LICENSE.txt` is included in the `python-windows` folder.
