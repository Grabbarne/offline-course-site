window.COURSE_LIST = `
###########################################################################
#  COURSE FILE LIST
#  The Course editor changes this file for you. You can also open it in
#  Notepad, change it, save, and press F5 in the browser.
#
#  SECTION: Title | Folder          a section (Course plan, References...)
#  MODULE:  Title | Folder          a module (number first in the title)
#  SUB: Heading > Title | Folder    a sub-page inside the module or section
#                                   above it, shown as a button. Example:
#                                   SUB: Examples > Example A | 02 Modules/01 First module/Example A
#  l2:       Title in the second language          (optional)
#  about:    One sentence about the page           (optional)
#  about-l2: Same in the second language           (optional)
#  hours:    4 theory, 4 practice                  (optional)
#  icon: / color:   the icon and colour of a module (optional)
#  instructors: yes under a SECTION or MODULE = the whole page is instructors only
#
#  Group | File.pdf                 a file in that folder
#  Group | File.pdf | File.pptx     same, plus a download button for the original
#  L2 | File (de).pdf | File (de).pptx
#                                   the second-language version of the line
#                                   just above, shown instead of it when the
#                                   site is switched to the second language
#  Lesson | My lesson.html          an interactive page, shown in the site
#  Lesson | My lesson.html ~ Title  same, with a title in the second language
#  Video | My video.mp4             a video file, played in the site
#  Video | https://... | Title      a web link, opens in a new tab (needs internet)
#  ! Group | File.pdf               instructors only (never published to students)
#
#  - "Group" is any word: Slides, Reading, Reference... For a second-language
#    name write  Main ~ Second  (or list common words in site/translations.js)
#  - File names must match the real file names exactly (copy and paste).
#  - A file in another folder: start with / , e.g. /03 References/x.pdf
#  - Lines starting with # are notes and are ignored.
#  - Never use the backtick character (the key left of 1) in this file.
###########################################################################

site-languages: en English
site-title: My course
site-intro: Course material for every module: slides, documents, interactive lessons, videos and calculators. Click a card to open it.


SECTION: Course plan | 01 Course plan
about: The plan of the course: goals, modules, hours and evaluation.


MODULE: 01 First module | 02 Modules/01 First module
about: Replace this with one sentence about the module.
hours: 2 theory, 2 practice
Lesson | Example lesson.html
Tools | Example tool.html


SECTION: References | 03 References
about: Background reading and other useful material.

`;
