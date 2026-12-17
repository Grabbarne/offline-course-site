# How to make interactive pages

An interactive page is one `.html` file in a page folder of the Site. The site shows it inside the
course page, and students can open it in a new tab. Everything works offline: no internet, no
installs.

There are three ways, from easiest to most flexible.

## 1. In the Course editor (no code)

1. Start the editor and click the page (module or section) where the new page should go.
2. Press **+ New interactive page**.
3. Type a name. Under **Start from**, choose **Lesson template** (text, boxes, pictures,
   fold-outs, clickable drawing, quiz) or **Tool template** (a small calculator that can save results).
4. Press **Create**. The page opens in the visual page editor:
   - click a block, then click into its text and type;
   - click a picture, then **Replace picture**;
   - **+ Add after** adds a heading, text, list, tip/warning/safety/note box, picture,
     fold-out question, quiz question or divider line;
   - **Save page**. A backup of the old version goes into `Site\site\backups\pages`.
5. **Save and publish** gives it to the students.

With a second language, every new text is written twice. The second copy starts as
`[DE] same text` (with your language code): replace it with the translation.
**Edit text** shows all texts of the page in two columns, which is the quickest way to translate.

## 2. Copy a template by hand (HTML)

The templates are in `Site\_Templates`. Each one explains itself at the top.

1. Copy `Lesson template.html` into a page folder, e.g. `Site\02 Modules\01 First module\`.
   It must be two folders below `Site`; for another depth, change `../../site/` in the file.
2. Open it in Notepad (or Notepad++ / VS Code) and use **Replace**:
   `lang="L1"` with your main language code (e.g. `lang="en"`) and `lang="L2"` with the
   second one (e.g. `lang="de"`). With only one language, delete the `lang="L2"` copies
   and the `lang="L1"` marks.
3. Change the text, delete what you do not need, save.
4. In the editor: open the page and use **Find and add files**, or **+ Add file**.

### Building blocks (from `site/lesson.css` and `site/lesson.js`)

| Block | HTML |
| --- | --- |
| Small line above the title | `<p class="kicker">Module 01 · Lesson</p>` |
| Larger intro text | `<p class="lead">...</p>` |
| Learning goals | `<div class="goals"><strong>...</strong><ul><li>...</li></ul></div>` |
| Boxes | `<div class="tip">`, `<div class="warn">`, `<div class="safety">`, `<div class="note">` |
| Fold-out | `<details><summary>Question</summary><p>Answer</p></details>` |
| Picture | `<figure><img src="picture.jpg" alt="..."><figcaption>...</figcaption></figure>` |
| Clickable drawing | `<div class="diagram">`: an `<svg>` with parts `data-part="name"` and a `<div class="parts">` with `<div data-for="name">` per part. Buttons are made automatically. |
| Quiz | `<ol class="quiz"><li><p>Question?</p><ul><li>Wrong</li><li class="right">Right</li></ul><p class="why">Why</p></li></ol>` |
| Calculator layout | `<div class="calc"><div class="panel"><div class="field"><label>..</label><input></div></div><div class="result"><div class="big">42</div></div></div>` |

### Two languages

- The page's main language is the `lang` of its `<html>` tag.
- Text written twice: `<p lang="en">Text</p><p lang="de">Text</p>`, or inside one line
  `<h2><span lang="en">Heading</span><span lang="de">Überschrift</span></h2>`.
- Text without a `lang` mark (numbers, names) shows in both languages.
- In a page script: `T("main language text", "second language text")`.
- The site passes the chosen language to the page (`?lang=de`); `lesson.js` shows only that language.

### Saving results (tool pages)

When a page is opened from the editor (**Open the site**), it can save CSV files into the
`Saved results` folder next to `Site` (see `store()` and `load()` in `Tool template.html`):

```js
var SRV = window.EDITOR_SERVER && window.EDITOR_SERVER.results ? window.EDITOR_SERVER : null;
// save:  PUT  /api/results?dir=<folder>&file=<name>.csv   (header X-Editor-Token: SRV.token)
// read:  GET  /api/results?dir=<folder>&file=<name>.csv
// list:  GET  /api/results?dir=<folder>
```

Opened by students from their own folder there is no editor, so the template keeps the
results in that browser and offers **Download all as CSV**.

## 3. Big pages from several source files

A page with a lot of data and code is easier to write as separate files and join at the end.

1. Make a folder under `page-sources/` with a `page.html` frame (see `page-sources/Example big page`).
2. In `page.html`, put markers where other files go:
   `/*INCLUDE data.js*/`, `<!--INCLUDE part.html-->`, and for a page that must work completely
   on its own `/*LESSON_CSS*/` and `/*LESSON_JS*/`.
3. Build it (needs Python 3):

   ```
   python3 tools/build_page.py "page-sources/Example big page" "Example big page.html"
   ```

4. Put the built file into a page folder of the Site and add it in the editor.

Pages made like this can be changed afterwards in the editor with **Edit text**: it finds the
`T("..", "..")` pairs, `["..", ".."]` pairs and `name: "..", nameL2: ".."` pairs in the script.

## Tips

- Keep pictures small (about 1200 pixels wide, under 300 KB).
- Never load anything from the internet (fonts, scripts, pictures): the site must work offline.
- Your own colours and box labels go in `Site\site\custom.css`; it is also used by lessons and
  never replaced by updates.
