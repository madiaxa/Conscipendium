# tests
Checks of the code and the built site. Run them from the project root. The questions that readers answer on the Tests page are content and live in `src/content/tests`.

- `verify.cjs`: runs experiments and checks the question bank in a simulated page. Build first. Needs Node 22.
- `fieldwork.cjs`: runs the Laboratory models, project filters and saved reviews. Build first. Needs Node 22.
- `test_quality.py`: the review status and quality rules.
- `test_citations.py`: numbered citations.
- `test_new_lesson.py`: the lesson starter, in a temporary folder. Needs Node.
- `test_latex.py`: the examples of the LaTeX lesson. Typesets them if pdfLaTeX is installed.
