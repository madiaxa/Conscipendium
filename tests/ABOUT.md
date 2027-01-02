# tests
Checks of the code and the built site. Run them from the project root. The questions that readers answer on the Tests page are content and live in `src/content/tests`.

- `browser-data.cjs`: verifies migration from cp- to cscp-, scoped deletion, failures and edition navigation against mock storage without building or touching live reader data. Run with Node 22 or newer.
- `lettering-and-color.cjs`: exercises the Typography and Writing Languages controls and Color & Palette Studio directly from source. Run with Node 22 or newer without building.
- `verify.cjs`: runs experiments and checks the question bank in a simulated page. Build first. Needs Node 22.
- `fieldwork.cjs`: runs the Laboratory models, project filters and saved reviews. Build first. Needs Node 22.
- `test_quality.py`: the review status and quality rules.
- `test_consolidation.py`: retired lesson IDs, chapter mappings, paths and assessment references.
- `test_citations.py`: numbered citations.
- `test_search.py`: the word index behind the search.
- `test_new_lesson.py`: the lesson starter, in a temporary folder. Needs Node.
- `test_latex.py`: the examples of the LaTeX lesson. Typesets them if pdfLaTeX is installed.
