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

No account, no ads. Your progress stays in your browser.

## Build it yourself

You need [Python 3.11 or newer](https://www.python.org/downloads/). There are no packages to install and no server to run.

```sh
git clone https://github.com/madiaxa/Conscipendium.git
cd Conscipendium
python3 -B src/build/build.py
```

Then open `dist/index.html` in a browser. The site is offline only for now.

To check changed files, run `python3 -B src/build/check.py`. It uses the source cache, like the builder; use `python3 -B src/build/check.py --clean` for a full check. If you changed a script or a test question, also run `node src/verify.cjs`, which needs Node 22 or newer.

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

| Folder | Contents |
| --- | --- |
| `src/` | The source of every page. All work happens here. |
| `docs/` | The introduction and the two guides |
| `assets/` | The logo |
| `dist/` | The built website. It appears after a build. |

**What's next:** more lessons, tutorials, case studies and simulations. Easier human contribution and editing are planned if Conscipendium gets its own domain.

## The name

*Conscipendium* joins the Latin *conscire*, "to be aware of" or "to know together", with *compendium*, a concise summary.

## License

[BSD 3-Clause](LICENSE). Third-party material keeps its own terms.
