# Conscipendium
Like Wikipedia, but for learning.

## What is Conscipendium?
Conscipendium features hands-on, interactive lessons, tutorials, and other publications to build your understanding of a subject. Once you complete a lesson, you can test yourself on the subject to prove your knowhow, or complete independent projects and find practical applications. Verbose, mainstream alternatives act as references and as digital encyclopedias, providing plenty of knowledge but no guarantee of understanding. Conscipendium prides itself on building both comprehension and knowledge without sacrificing depth. Conscipendium also does its own research into topics which may be left unanswered. Mathematical proofs that it publishes are formalized in LEAN.

## How was it made?
Most of Conscipendium's corpus was created through the use of AI models. Lessons which were created by humans, or at least created predominantly by humans, are marked as such and credit is given where it is due.

## What's AI and what isn't?
For starters, this README.md was created by myself. Most of the content you see was created with AI (with human direction), so unless you see otherwise, assume it is AI generated.

## What's next?
More lessons, tutorials, case studies, simulations, and everything in between! Additionally, seamless human contribution and modification is planned, along with its own domain.

## How can I help?
Read INTRODUCTION.md! Alternatively, learn how to contribute in our lesson "Contributing to Conscipendum", or follow the tutorial to "Make a Conscipendium Lesson".

## Why the name?
Conscipendium comes from the Latin prefix "conscire" (meaning "to be aware of" or "to know together") and the word "compendium" (a concise summary).

## OPEN ALPHA | v0.0.7
Conscipendium is in very early development. Most lessons, tutorials, case studies, and research papers published by Conscipendium have not been fact checked by experts. Conscipendium provides no guarantees (read the license!) and is provided as is.

## Review status and quality checks · 30 December 2026

Developers select `reviewStatus` in [the catalog](src/catalog.json). All 236 lessons, 40 tutorials and 21 case studies start as **Preprint**. The site stores no reviews and never promotes a page automatically. The [style guide](src/STYLE.md#review-status) defines the three labels and the [design document](src/DESIGN.md#select-a-review-status) explains how to change one.

Build first, then run `python3 -B src/quality.py --strict ID` for a publication check without repair exemptions. Omit the id to check all 297 pages. At migration, 21 passed the automated criteria and 276 had outstanding work. All lessons reached 3,000 teaching words. Twenty-two tutorials and seven case studies fell short. The existing repair list permits development to continue on these Preprints.

The build, site check, 21 Python tests and simulated browser checks passed. A trial import of the horizon example passed. The six computing lessons with stale revision records received updated timestamps. A live browser layout check remains open.

## Algebraic Structures · 30 December 2026

The [combined lesson](dist/algebraic-structures.html) incorporates material from fourteen lessons that remain available separately. Its 236 teaching sections cover five families, with 30 assessment questions. The page lists 99,832 words. The stricter teaching count in `src/quality.py` is 96,516 words.

The build, 15 Python unit tests, simulated browser tests and [finite examples](src/papers/structure_checks.py) passed. The simulated browser checks exercise the combined page, including the two-card operation and the lattice comparison.

The three Explorations give restricted results. The [Lean drafts](src/papers/README.md#algebraic-structures) await type checking with Lean 4.37.1. Human review of the arguments and [source coverage](src/scope/structures.txt) remains pending. The stricter assessment check also finds five skills with fewer than four questions apiece.
