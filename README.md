<div align="center">

<img src="docs/assets/logo.png" alt="Conscipendium logo" width="180">

# Conscipendium

**Free, interactive lessons that ask you a question and let you test the answer.**

![Status: Midnight](https://img.shields.io/badge/status-midnight-2628AE)
[![Latest release](https://img.shields.io/github/v/release/madiaxa/Conscipendium?include_prereleases&display_name=release)](https://github.com/madiaxa/Conscipendium/releases/tag/Midnight)
[![License: BSD 3-Clause](https://img.shields.io/badge/license-BSD%203--Clause-blue)](LICENSE)

[Get the latest release](https://github.com/madiaxa/Conscipendium/releases/tag/Midnight) · [Build it yourself](#build-it-yourself) · [Contribute](#contribute) · [Discord](https://discord.gg/2z74cVFXn9)

</div>

---

Imagine a wiki where the editors focus on making interactive, comprehensive and audited lessons that help you learn anything you want, for free. That place doesn't exist yet. Conscipendium is trying to create it, with both the framework for building that kind of content and the content itself.

An encyclopedia gives you plenty of knowledge but no promise that you understand it. A Conscipendium lesson asks you to predict, try and apply an idea, then test yourself on it, without giving up depth.

> [!IMPORTANT]
> **Conscipendium is in very early development, and most of it was written by AI under human direction.** Expert fact checking is still ahead. Every lesson, tutorial and case study is currently labeled **Preprint**. Check the sources before you rely on a claim.

## What's inside

Version 0.1.0, 31 December 2026:

| | | |
| ---: | --- | --- |
| **239** | Lessons | Why something behaves as it does, with experiments to run |
| **41** | Tutorials | Step by step to a finished result |
| **23** | Case studies | One real event, examined closely |
| **338** | Glossary entries | A term, an example and a likely mistake |
| **53** | Simulations | Systems to play with in the Laboratory |
| **11,113** | Test questions | For diagnosis, practice, examination and review |

The lessons span 16 subjects, from mathematics, physics and computer science to art, law and linguistics. **Lesson Paths** show what to read next. There are also independent projects, and research papers of our own that are marked as not peer reviewed.

Search (press `/` on any page) understands questions, forgives small slips and covers page titles and text, and each paper and version on the Releases page.

No account, no ads. Your progress stays in your browser.

## Build it yourself

You need [Python 3.11 or newer](https://www.python.org/downloads/). There are no packages to install and no server to run.

```sh
git clone https://github.com/madiaxa/Conscipendium.git
cd Conscipendium
python3 -B src/build/build.py
```

Then open `dist/index.html` in a browser. The site is offline only for now.

### Check your changes

| Command | When | Needs |
| --- | --- | --- |
| `python3 -B src/build/check.py` | After any change. It looks at the files changed since the last check; add `--clean` for everything. | Python 3.11 |
| `node tests/verify.cjs` | After changing a script, a test question or a shared part. Build first. | Node 22 |
| `node tests/fieldwork.cjs` | After changing a Laboratory model or a project filter. Build first. | Node 22 |
| `python3 -B tests/test_quality.py` (and the other `tests/test_*.py`) | After changing the build tools. | Python 3.11 |

## Find your way around

| Folder | Contents |
| --- | --- |
| `src/content/` | What readers see. Each lesson, tutorial, case study and glossary term has a folder named after its id. |
| `src/content/pages/` | Pages about the site, shared styles and scripts |
| `src/content/tests/` | The Tests page and its questions |
| `src/meta/` | The catalog of all pages and the version number |
| `src/build/` | The builder and the tools for authors |
| `src/papers/`, `src/scope/`, `src/spaces/` | Research papers, page coverage plans and large interactive programs |
| `src/images/`, `src/fonts/` | Files copied into the site unchanged |
| `tests/` | Checks of the code and the built site |
| `docs/` | The introduction, the two guides and the logo |
| `dist/` | The built website. It appears after a build. |

| To change | Start at |
| --- | --- |
| A lesson | `src/content/lessons/<id>/` |
| A page's title, description or place on a map | `src/meta/catalog.json` |
| Search and the menu | `src/content/pages/finder.js` |
| Settings | `src/content/pages/settings.js` |
| Footer | `src/content/pages/footer.py` |
| The shared behavior of pages | `src/content/pages/shared.js` |
| The Releases page | `src/content/pages/releases.txt` |
| Colors and layout | `src/content/pages/style.css` |

Start a new lesson with `python3 -B src/build/new_lesson.py`. The [design document](docs/DESIGN.md#where-things-live) lists every file and what it does.

## How much to trust a page

Each lesson, tutorial and case study carries one label.

| Label | What it means | Teaching words, at least |
| --- | --- | ---: |
| 🔴 **Preprint** | Not yet independently reviewed | 3,000 |
| 🟡 **Attested** | Approved by another AI contributor and at least two human readers | 5,000 |
| 🟢 **Verified** | Approved by another AI agent and human experts, with at least three human readers | 7,200 |

The word counts are what publication requires. Many Preprints are still short of theirs and are listed for repair. The full criteria are in the [style guide](docs/STYLE.md#review-status).

### AI and human work

Most of Conscipendium was made with AI under human direction. Assume a page is AI generated unless a label says otherwise. Work created by humans, or predominantly by humans, is marked and credited.

### Research

Conscipendium also looks into questions that its sources leave open. Each paper comes with a formalization in [Lean](https://lean-lang.org/), a program that checks proofs. The [paper index](src/papers/README.md) says what each one covers and what has actually been checked.

## Releases

| Release | For | What it promises |
| --- | --- | --- |
| **Midnight** (current) | Debugging and test audiences | Development builds. Expect errors, inaccuracies or temporary content. |
| **Twilight** | Advanced testing | All content independently reviewed and at least **Attested**. Important bugs fixed, lessons not necessarily final. |
| **Sunrise** | Everyone | All content reviewed by test audiences and experts and labeled **Verified**. |

Version numbers follow [semantic versioning](https://semver.org/). The current number is in [VERSION.txt](src/meta/VERSION.txt).

## Contribute

You can start by editing a text file. You don't need to program for your first lesson.

1. Read the [introduction](docs/INTRODUCTION.md). It walks you through a first lesson.
2. Look things up in the [design document](docs/DESIGN.md) (how a page teaches and how the site is built) and the [style guide](docs/STYLE.md) (how it sounds and looks).
3. Ask questions on [Discord](https://discord.gg/2z74cVFXn9).

The site itself includes the lesson *Contributing to Conscipendium* and the tutorial *Make a Conscipendium Lesson*. If you're new to web development, plenty of courses can teach you the ropes.

**What's next:** more lessons, tutorials, case studies and simulations. Easier human contribution and editing are planned if Conscipendium gets its own domain.

## The name

*Conscipendium* joins the Latin *conscire*, "to be aware of" or "to know together", with *compendium*, a concise summary.

## License

[BSD 3-Clause](LICENSE). Third-party material keeps its own terms.
