# Working on Conscipendium

Conscipendium is a free, offline-first educational site. Help a newcomer predict
what will happen, try it, explain the result and apply the idea to a new problem.
Keep the evidence and assumptions visible to a specialist.

## Start here

- Run commands from the repository root. Check `git status --short` before
  editing and preserve unrelated work.
- Use [README.md](README.md) for setup and [the introduction](docs/INTRODUCTION.md)
  for a first contribution. Read the relevant sections of [DESIGN.md](docs/DESIGN.md)
  and [STYLE.md](docs/STYLE.md) before changing content or shared behavior.
  The guides define the requirements. Older pages may still fall short.
- Edit source in `src/`. The builder regenerates `dist/`. Leave local backups,
  caches and generated files out of patches. Keep work in the repository unless
  the user requests a package or release.

## Where to make a change

| Task | Start here |
| --- | --- |
| Lesson, tutorial, case study or glossary term | Under `src/content/`, open `lessons/`, `tutorials/`, `casestudies/` or `glossary/`, then the page ID folder. The article is `ID.txt`, with `ID.js` and `ID.svg` where applicable. |
| Titles, relationships, categories, review status and Lesson Paths | `src/meta/catalog.json` and `src/content/pages/paths.py` |
| Shared interface, settings, search and layout | `src/content/pages/shared.js`, `src/content/pages/style.css` and the page builders alongside them |
| Reader assessments | `src/content/tests/` for questions, exercises and skills. Software tests live in `tests/`. |
| Laboratory and larger programs | `src/content/topics/`, `src/content/pages/topics.py` and `src/spaces/` |
| Site generation and author tools | [src/build/ABOUT.md](src/build/ABOUT.md) |
| Exploration papers, data and proofs | [src/papers/README.md](src/papers/README.md) |

## Write and revise a page

1. Define what the reader should be able to do and solve the final task yourself.
   For a new page, inspect `python3 -B src/build/new_lesson.py --help` and
   preview with `--dry-run`. Use `--tutorial` or `--case` as appropriate.
   Replace all sample text, metadata, artwork and scripts.
2. For a lesson or case study, complete [the scope file](docs/DESIGN.md#the-scope-file)
   in `src/scope/ID.txt` before drafting. Compare three authoritative treatments.
   Map each required topic to sections, worked examples and assessment.
3. Follow the [article grammar](docs/DESIGN.md#article-grammar). Keep one block
   per physical line except fenced code. Preserve page IDs, URLs, section anchors
   and citation keys. Check dependent links, questions and search terms.
4. Address the reader as “you”. State prerequisites, define terms and symbols
   before use and show calculations with units. Ask for predictions before
   experiments and explain the result in words. Give tutorials observable step
   checks. Separate evidence available at the time of a case from later findings.
5. Cite the exact supporting passage with marks such as `[^key, p. 14]` and
   matching `~ key|...` source lines. Verify central claims independently.
   Label illustrative data, estimates, conjectures and unreviewed research.
   Check [image rights and attribution](docs/STYLE.md#outside-images) for each
   asset, including public-domain material. Store permitted images locally.
6. Put each lesson and tutorial on a Lesson Path. Link cases to specific lesson
   sections. Update relevant prerequisites, glossary links, skills and questions.
7. After the last visible page edit, run `python3 -B src/build/stamp.py ID`
   with the actual catalog ID. Preserve `created` and `firstStamp`. Let the tool
   write UTC times and `src/meta/revisions.json`. Skip stamps for guide-only and
   status-only changes. See [dates and times](docs/DESIGN.md#dates-and-times)
   for cross-references affected only by a rename.

## Quality and review

- Apply the [publication gates](docs/DESIGN.md#publication-gates-for-new-or-materially-revised-pages)
  and [quality bar](docs/STYLE.md#the-quality-bar). Meet the highest applicable
  teaching-word minimum, including the user's target. Fill gaps with instruction
  and practice. The checker parses tables in both guides, so preserve their
  headings and formats when editing them.
- Set `reviewStatus` to `preprint` for new or materially revised lessons,
  tutorials and case studies pending approval of that revision. A developer
  selects [review status](docs/STYLE.md#review-status) manually. Never infer
  approval from length or tests, sign for a reviewer or add reviewer records.
- Keep unresolved issues visible. Never add a page to `src/meta/quality-debt.txt`
  to bypass a failure. A private draft can remain unfinished. Report what
  prevents publication.

## Code and access

- Keep source, examples and generated output readable. Use descriptive names,
  consistent indentation and one logical step per line. Fix generators at the
  source. Avoid minification, packed strings and unrelated reformatting.
- Preserve offline operation, local progress and working bookmarks. Avoid
  external runtime dependencies. Any permitted network action must be explicit
  and reader-initiated.
- Reuse shared controls and named colors. Provide keyboard operation, visible
  focus, labels, announced results and text equivalents. Test contrast, reduced
  motion, light and dark themes, Midnight, 320 CSS-pixel reflow and 200% zoom.
  Follow the [access checklist](docs/STYLE.md#access) for settings and print.

## Verify the change

Use Python 3.11+ with assertions enabled and Node 22+ for JavaScript checks.
Choose checks by change type using [tests/ABOUT.md](tests/ABOUT.md).

- **Without a build**, run relevant source tests such as
  `python3 -B tests/test_quality.py`, `python3 -B tests/test_citations.py`,
  `python3 -B tests/test_new_lesson.py` (needs Node) or
  `python3 -B tests/test_latex.py`. For documentation, check links, examples
  and agreement with the implementation. If the user requests no build, honor
  that and identify checks that need fresh output.
- **For site changes when building is allowed**, run
  `python3 -B src/build/build.py` then `python3 -B src/build/check.py`.
  Use `python3 -B src/build/check.py --clean` for full validation, especially
  after shared, catalog or guide changes. The incremental check can exit before
  checking relationships and quality. Never use stale output as evidence.
- **For new or rewritten teaching pages**, run
  `python3 -B src/build/quality.py --strict ID` after building. This also checks
  pages on the repair list. Inspect the rendered page and independently verify
  answers, examples, default values, boundaries, invalid inputs and reset.
- **For scripts, questions and shared changes**, run `node tests/verify.cjs`
  after building. Run `node tests/fieldwork.cjs` for Laboratory models, project
  filters, saved reviews and shared changes.
- **For papers**, distinguish inventory checks from compilation. Only claim a
  Lean result for statements actually checked, with hypotheses and limitations
  stated. Use `python3 -B src/build/paper_proofs.py --lean` to run the compiler
  on registered companions.

Review the diff and follow the applicable [acceptance checks](docs/DESIGN.md#acceptance-checks).
Report what changed, what passed, any failures and what remains untested or
awaiting independent review.
