# Making a release

## Automatic (GitHub)

1. Change the number in `engine/VERSION`, e.g. `1.1.0`, and commit it.
2. On GitHub: **Releases** > **Draft a new release**. Under "Choose a tag" type `v1.1.0`
   (the same number with a `v`) and choose "Create new tag". Give it a title and press
   **Publish release**.
3. A few minutes later the workflow `.github/workflows/release.yml` has attached two files to the release:
   - `Course Site 1.1.0.zip`: a new installation (program, Python for Windows, blank Site);
   - `Course Site 1.1.0 update.zip`: only the program, for **Update...** in the editor.
   If the version in `engine/VERSION` does not match the tag, the build stops with a message (Actions tab).

The workflow can also be started by hand (Actions > Build release > Run workflow); it then
only uploads the zips as a workflow artifact.

## By hand

```
python3 tools/build_release.py --with-python
```

The zips appear in `dist/`. `--with-python` downloads the Python embeddable package for Windows
from python.org (version in `tools/build_release.py`); without it the full zip has no Python and
is for testing only. `--python-dir DIR` uses a Python for Windows folder you already have.

## Rules for engine changes

- Everything in `engine/site-files/` is copied into every course's `Site` on start and on
  publish. Never put course content there.
- Files that belong to the course (`site/course-list.js`, `site/custom.css`,
  `site/translations.js`, pages, pictures) live only in `starter-content/` and are never
  written by an update.
- A file removed from `engine/site-files/` is removed from courses at the next start
  (the program keeps a list in `Site/site/engine-files.txt`).
- Keep `Start Course Editor.bat` working the same way: it installs `_editor-next` before the
  program starts, and runs the program inside one `( ... )` block so the program may refresh
  the .bat while it runs.
