# Introduction to Working With Conscipendium

You know something that puzzled you once and does not puzzle you now. This document shows you how to turn it into a Conscipendium lesson, how to add research of your own, and how to find the one rule you need in two long guides.

It is written for a newcomer, whether a person or an AI agent. It was last checked against version 0.1.0. You need to be able to edit a text file and copy a command. You do not need to program for your first lesson. This document lives in the `docs/` folder and is not part of the website.

| You want to | Read | Time to set aside |
| --- | --- | --- |
| Understand what you are looking at | [The project folder](#the-project-folder) | A few minutes |
| Make a lesson | [Your first lesson](#your-first-lesson) | An evening for a draft, longer for sources and a trial with a reader |
| Add research of your own | [Conscipendium’s Exploration](#conscipendiums-exploration) | It depends on the question |
| Look up a rule | [How to read the two guides](#how-to-read-the-two-guides) | A few minutes for each rule |
| Hand your work over | [Before you hand it over](#before-you-hand-it-over) | About an hour |

The times are estimates. If this document and a guide disagree, follow the guide and correct this document.

## The project folder

Conscipendium is a free website of interactive pages. A **lesson** explains why something behaves as it does. A **tutorial** gives the steps for making something. A **case study** follows one real event. This document is about lessons.

The folder holds two versions of the site. You write in one, and a program makes the other.

| Place | What it is | May you edit it? |
| --- | --- | --- |
| `src/` | The **source**: the text, programs and drawings from which every page is made | Yes. All work happens here. |
| `dist/` | The finished website, made from `src` | No. The next build replaces what you change. |
| `backups/` | Copies of files from before large changes. Git ignores this folder. | Yes. Put a copy here before a large change. The project owner clears old ones out. |
| `tests/` | Programs that check the code and the built site. Not the questions of the Tests page, which are in `src/content/tests/`. | Only when you change how the site works |
| `docs/` | This document and the two guides, `DESIGN.md` and `STYLE.md` | Yes. The guides change only when a rule changes. |
| `src/meta/VERSION.txt` | The version number, its date and one sentence on what is new | Only when the project owner releases a version |
| `README.md` | What the project is and how to get started | When that changes |

Making `dist` from `src` is called a **build**. To see the site, open `dist/index.html` in a browser.

### Prepare your computer

Open a terminal, which is a window where you type commands, in the project folder. On a Mac, open Terminal, type `cd` and a space, drag the folder into the window and press Return. Then type these commands.

```sh
python3 --version
python3 -B src/build/build.py
python3 -B src/build/check.py
```

The default check uses the source cache and checks only files changed since the
last check. Add `--clean` for a full check of every file.

The first should answer with Python 3.11 or a higher number. If it does not, install a newer version from [python.org](https://www.python.org/downloads/). The second builds the site and ends with the number of pages. The third checks the result.

`check.py` speaks in two ways. If it stops with the word **AssertionError**, something is broken, and the last line says what. If it prints a list and carries on, such as “New pages with too few outside sources,” it is giving advice. Some older pages are on those lists, so look only for the name of yours.

## Your first lesson

Suppose you want to explain why a ship disappears from the bottom up as it sails away. This example is already written out in the lesson generator, so you can compare your work with it.

### Plan before you write

Take a sheet of paper and answer five questions, in this order.

1. **What will the reader be able to do?** Choose something you could watch. “Understand the horizon” cannot be seen. “Work out how far away the horizon is from the height of your eyes” can.
2. **Which problem would prove it?** Write the last problem of the lesson first, with its answer. It should need the idea in a new situation. Here, a sailor above the water looks for the lamp of a lighthouse, so the reader must notice that there are two distances to add.
3. **Which ideas does the answer use?** Put them in the order in which each needs the last. That list is your contents. If it has more than about twelve ideas, you have two lessons.
4. **What would a sensible newcomer get wrong?** Many expect that eyes four times as high see four times as far. They see twice as far. This mistake is what your experiment should reveal.
5. **How do you know?** Find a strong source for each claim and open it. A new lesson needs at least twenty outside sources, fourteen of them strong, such as an original paper, a textbook or an official record. In the text, a [numbered citation](DESIGN.md#numbered-citations) leads from the claim to its source. A wiki can lead you to a source, but it does not count as strong.

### Choose how to begin

| Way | Choose it when | What you do |
| --- | --- | --- |
| **The lesson generator** | This is your first lesson, or your experiment is a formula with one or two sliders or a set of cases to judge | Fill in a form. It writes the files. |
| **The starter files** | Your experiment needs a program of its own | Rewrite a small working example in a text editor. |

**With the generator.** Open `dist/make-a-conscipendium-lesson.html` in your browser. It leads you through a form in five parts, shows a preview and lists what is still “To fix.” When nothing is, save the lesson file. If you followed the example, it is called `horizon.lesson.json`. Move it into the project folder, beside `src`. Before you add it, keep a copy of the source and do a trial.

```sh
tar -czf backups/before-horizon.tgz src
python3 -B src/build/add_lesson.py horizon.lesson.json --try
```

The trial changes nothing in `src`. When it answers “The copy passed,” run the second command again without `--try` to add the lesson. The example has no outside sources, because it was worked out from geometry. While a lesson is a draft, run `python3 -B src/build/check.py --draft`, which only reminds you of missing sources. The plain command stops until they are there.

A lesson file contains a program that will run in the browsers of your readers. Never add one from somebody you do not trust.

**With the starter files.** Choose a short lower-case name for the lesson, called its **id**. Files, bookmarks and links depend on it, so it never changes. Then keep a copy, look at what would be made, and make it.

```sh
tar -czf backups/before-shadows.tgz src
python3 -B src/build/new_lesson.py shadows "How Shadows Change" atmosphere --after optics --dry-run
python3 -B src/build/new_lesson.py shadows "How Shadows Change" atmosphere --after optics
```

Here `atmosphere` is the key of the subject Earth science, and `--after optics` places the lesson behind Optics on a Lesson Path, the map that shows a reader what to open next. The keys of all subjects stand under `categories` in `src/meta/catalog.json`. You now have a small working lesson about shadows. Replace all of it with your own.

| File | What you change in it |
| --- | --- |
| `src/scope/shadows.txt` | The subject, coverage and primary evidence. Create it by hand after importing a generated lesson. |
| `src/content/lessons/shadows/shadows.txt` | The text |
| `src/content/lessons/shadows/shadows.js` | The program behind the experiment |
| `src/content/lessons/shadows/shadows.svg` | The drawing for the card and the top of the page |
| `src/meta/catalog.json`, the entry `shadows` | The description, search words, topic and related pages |
| `src/content/tests/questions.txt`, `src/content/tests/exercises.txt` | The test questions |
| `src/content/tests/skills/shadows.txt` | What each question measures: its skill, difficulty, reasoning and likely misconception |
| `src/meta/catalog.json`, the list `tests` | The test that your lesson joins. Add its id to `parts`. |

The generator fills in all of these for you, except the files in `src/content/tests/skills/` and `src/scope/`. [DESIGN.md](DESIGN.md#describe-each-question) explains that one. With the starter files, the rows for the questions and the test are still empty.

### Write the text

Each paragraph stands on one line, however long. A few marks at the start of a line do the rest.

```text
<p class="lead">A question that the reader cannot answer yet.</p>
<p class="note">What the reader needs to know, and what you invented.</p>
# triangle|The shadow triangle
A plain line becomes a paragraph.
## A heading inside the section
= L = h / tan α
? A question to stop at|The answer, with the reason.
```

In `# triangle|The shadow triangle`, the first word is the id of the section and the rest is its title. You may improve the title later. Keep the id, because links and test questions point to it.

Five habits prevent most of the repairs that a first draft needs.

- **Explain first and name afterward.** The reader should see the thing before they meet the word for it.
- **Ask for a prediction** before the reader moves a control. Then explain why the wrong answer was tempting.
- **Add the missing step,** even if the page grows. No lesson has a target length.
- **Say what a number is:** measured, calculated or invented.
- **Give each section a title that names its content.** Write “Limits of the shortcut” and not “When does the shortcut fail?”

### Write the questions

A specialist who has never seen your page must be able to answer each question. “How far can Ines see?” needs your lesson. “How far away is the horizon for eyes 2 meters above the sea?” does not.

A multiple-choice question has at least four different answers. Each stands on one line, in this order:

```text
shadows#triangle|Question|Right answer|Wrong answer|Wrong answer|Wrong answer|Reason
```

A lesson needs at least 20 questions across three to twelve skills. Give each skill four or more questions, including at least two that go beyond recall. A lesson with a test of its own needs 60.

### Choose a review label

Every lesson, tutorial and case study starts as a red **Preprint**. A developer selects `reviewStatus` in `src/meta/catalog.json`. The site does not record reviews. Publication requires 3,000 teaching words for Preprint, 5,000 for yellow **Attested** and 7,200 for green **Verified**. Length alone earns no approval. Read the [review criteria](STYLE.md#review-status) and [selection procedure](DESIGN.md#select-a-review-status) before changing the field.

### Build, look and repair

After each round of changes, run these commands with the id of your lesson.

```sh
python3 -B src/build/stamp.py shadows
python3 -B src/build/build.py
python3 -B src/build/quality.py --strict shadows
python3 -B src/build/check.py
```

The first records the time of your change, which readers see at the end of the page. If you forget it, `check.py` stops and tells you which command to run. If you changed a program or a question, also run `node tests/verify.cjs`. It needs Node 22 or newer and takes a minute or two. It works selected experiments and every test question. It does not know the sliders of a new lesson, so try those yourself.

Then open the page and use it. Work with the keyboard alone, make the window as narrow as a phone, and try the dark theme and large text. Last, watch one person read it. Say nothing, and note the first place where they stop. That is the first thing to repair.

For debugging purposes, execute build.py with the `--fails` flag identifies and prints all of the files which would cause a build failure, and the exact error the program throws when it encounters them.
Using the `--unsafe` flag to build Conscipendium drops any files which would have caused the build to fail. This flag must never be used to publish a build.

## Conscipendium’s Exploration

Most of a lesson teaches what others have found out. **Conscipendium’s Exploration** is an optional part at the end where contributors, people and AI agents alike, look for something themselves. A failed attempt belongs there too, because it tells the next person what has been ruled out.

A reader came to learn, and may take your new claim for an accepted one. The rules below exist to prevent that. The full version is in [the design document](DESIGN.md#add-to-conscipendiums-exploration) and [the style guide](STYLE.md#conscipendiums-exploration).

### Is it an Exploration?

| Your material | Where it goes |
| --- | --- |
| A good explanation of a published result | The lesson itself, with its source |
| A question that the lesson raises and the sources you searched leave open | An Exploration |
| A small experiment, calculation or proof that a reader could repeat | An Exploration |
| An opinion that you cannot test or argue for | Nowhere yet. Look for a test first. |
| Advice on health, law, money or safety from your own results | Nowhere |

Research with people needs their informed consent and must be harmless. Leave out personal data.

### From a question to a finding

1. **Read the lesson and any Exploration it already has.** Somebody may have tried your idea. You can add to their work, repeat it or show where it fails. Repeating is a real contribution, because it can raise a finding from *Tested* to *Reproduced*.
2. **Write one question that could be answered with no.** “Can networks learn from sleep?” is too wide. “Does replaying old examples between tasks lower the error on the first task, compared with the same amount of ordinary training?” can fail.
3. **Search for earlier work.** Write down where you looked and on which day. If you find nothing, write “we found no earlier report.” Never write that you are the first.
4. **Decide what counts as success before you run anything.** Name the comparison, the measure and the number of runs. Give the older method the same effort as yours.
5. **Run it, and keep everything.** If chance plays a part, use at least five fixed seeds, the numbers that make a random run repeatable. Report the average, the spread and every version you tried. Never fill in a missing result.
6. **Choose the weakest status that fits.**

| Status | Use it when |
| --- | --- |
| **Idea** | Nobody has tried it. |
| **Tested** | You tried it and give the result, the comparison and the number of runs. |
| **Reproduced** | Somebody else, or a separately written program, found the same. |
| **Proved** | A complete argument is on the page or in the paper. |
| **Machine-checked** | A proof program accepted the statement, and you say which one. |
| **Did not hold up** | You tried it, and it failed or made no clear difference. |

### Put it in the lesson

An Exploration stands after the last problem of the lesson and before the sources. The lesson must make sense without it. Here is a complete small one for the lesson on shadows. The idea is a teaching example, and nobody has tried it or searched for earlier work on it.

```html
# exploration|The blurred end of a shadow|Conscipendium’s Exploration
<div class="callout warn"><strong>Not peer reviewed</strong><p>A. Example proposed this for Conscipendium on 25 December 2026. Nobody has tried it, and no specialist has read it. Read it critically, and do not cite it as an established result.</p></div>
The Sun is a disk and not a point, so the end of a shadow is blurred. The lesson measures to “the tip” and leaves open where in the blur that is.
## Measuring to the middle of the blur
<strong>Idea.</strong> Would repeated measurements of one shadow agree better if we marked the middle of the blur and not its dark end? We have not searched for earlier work yet. To test it, one person would mark the same shadow ten times in each way, in random order and within a few minutes. The Sun moves during that time, which could hide a small difference. If the marks at the middle spread as widely as the marks at the dark end, the idea is wrong.
# exploration-credits|Contributors
<div class="tableView" tabindex="0" role="region" aria-label="Contributors"><table><tr><th>Name</th><th>Kind</th><th>What they did</th></tr><tr><td>A. Example</td><td>Person</td><td>Proposed the question and the test</td></tr></table></div>
# sources|Sources and further reading|Sources
```

Give the name *Conscipendium’s Exploration* to the first section only. In the contents list, all sections of the Exploration then stand together in one colored box, with the title of each paper below them. This example has no paper. If yours has one, [add a group for your lesson to the Releases page](DESIGN.md#list-its-papers), because the titles come from there.

Look at what the example does.

- **The warning comes first.** It says who did the work, when, what was checked and what was not. Do not move it into small print. Another contributor or an AI agent who reads your work is worth naming, but that is not peer review.
- **Every finding has the same parts:** a status, the question, earlier work, the method, the result, the limits and what would prove it wrong. An *Idea* has no result, so it says that nothing was tried.
- **Everybody is credited by what they did.** Name a person only with their consent. Name an AI agent by its model and its maker.
- **Somebody has to answer for a result, and an AI agent cannot.** If no person has checked the work, say so below the table.

Two things remain. Add a sentence to the box below the lead that links to `#exploration` and calls it our own research. Then write no test question that depends on your finding, because a specialist could not know the answer.

### When to write a paper

A short finding needs no paper. Write one when the method, the proof or the tables would interrupt the lesson. These parts belong together.

| Part | Where |
| --- | --- |
| The paper, with contributors, date, version and “Not peer reviewed” on its first page | `src/papers/`, with a name such as `shadows-blurred-edge.pdf` |
| A Lean 4 proof for every paper, with its assumptions and limits | Beside the paper, listed in the [Lean companions table](../src/papers/README.md#lean-companions) |
| The program, settings and seeds that produce its numbers | Beside the paper |
| The text you can edit | `src/papers/` |
| What it is, who wrote it, what was checked and how to run it | A new row in `src/papers/README.md` |
| Its title, its status and one or two sentences about the result | An entry in `src/content/pages/releases.txt`, which also puts the title into the lesson’s contents list |

Follow [Formalize the claim](DESIGN.md#formalize-the-claim) and run `python3 -B src/build/paper_proofs.py --lean`. State exactly which claims passed.

Everything in `src/papers/` is copied to the website, so put nothing private there. In the lesson, explain the result in plain words and link to the paper.

If somebody finds an error, keep the old paper, add a dated correction to the lesson and to `src/papers/README.md`, and change the status. Sending a paper to a journal or an archive is a decision for the project owner and the people named in it.

## How to read the two guides

Together the guides have about 45,000 words, and nobody needs all of them for one job. Treat them as reference books. Each opens with a table headed “To do this,” which names the section for your task.

| Guide | It answers | Example |
| --- | --- | --- |
| [Design document](DESIGN.md) | How should a page teach, and how is the site built? | What does an experiment need? Which file do I edit? |
| [Style guide](STYLE.md) | How should it sound and look? | Which word, unit, color or caption do I use? |

When you cannot tell which one you need, ask whether a reader would *learn* less or whether the page would only *read or look* worse. The first is a matter of design and the second of style.

### What to read, and when

| When | Read | You can leave for later |
| --- | --- | --- |
| Before you plan | Design document: [From an idea to a finished page](DESIGN.md#from-an-idea-to-a-finished-page) and [The shape of a lesson](DESIGN.md#the-shape-of-a-lesson) | Parts 3 and 4 |
| Before you write | Style guide: [The short version](STYLE.md#the-short-version), which has twelve rules | The rest of the style guide |
| When you design an experiment | Design document: [Design an experiment](DESIGN.md#design-an-experiment). Style guide: [Choose a control](STYLE.md#choose-a-control) | The list of helpers, until you write a program |
| When something will not build | Design document: [Article grammar](DESIGN.md#article-grammar) and [Describe a page in the catalog](DESIGN.md#describe-a-page-in-the-catalog) | |
| When you think you are finished | Design document: [Acceptance checks](DESIGN.md#acceptance-checks). Style guide: [Final read](STYLE.md#final-read) | |

The design document has five parts: purpose, teaching, kinds of pages, the site and building. A lesson needs parts 1 and 2, and the pieces of part 5 that you look up. Part 3 is for tutorials, case studies, glossary entries, Explorations and test questions. Part 4 is for people who change the site itself.

### How to weigh a rule

The guides hold requirements, advice and reasons. You can tell them apart.

| It says | Treat it as |
| --- | --- |
| *Must*, *never*, *required*, or the whole section on [access](STYLE.md#access) | A requirement. A page that breaks it is not finished. |
| “The builder stops” or “`check.py` fails” | A requirement that a program enforces |
| “`check.py` lists” | A requirement or advice that a program only points out. Repair it on a new page. |
| *Prefer*, *aim for*, *about* or *usually* | Advice. Depart from it when you can say why. |
| A quotation, an invented caption or a block of code | An example. Copy its form and not its content. |

When two aims conflict, the design document gives the order: correct, then understandable, then complete, then brief. When a style rule would make a passage harder to understand, comprehension wins. Change the passage, and tell the next author why.

Older pages do not always follow the present rules. The table [Known weak spots](DESIGN.md#known-weak-spots) says where. If a page and a guide differ, follow the guide. If a rule seems odd, look in [Decisions and their reasons](DESIGN.md#decisions-and-their-reasons) before you change it.

### Look up a rule in three steps

Suppose you have a photograph of a shadow and want to use it.

1. **Find the task.** Both guides have the row “Use a photograph, a map or a scan.” It leads to a section called Outside images in each.
2. **Read the style guide for the decision.** A lesson may use a photograph when it teaches something that a drawing would miss. The license must be public domain, CC0, CC BY or CC BY-SA.
3. **Read the design document for the work.** Save the file in `src/images/` with a name that begins with the id of the page, and copy the markup.

If the table does not name your task, search the file for a word. To list every heading with its line number, type:

```sh
grep -n '^##' docs/DESIGN.md docs/STYLE.md
```

## Before you hand it over

- **Check the page** against the [acceptance checks](DESIGN.md#acceptance-checks). `check.py` cannot tell whether a lesson is true, whether anybody understands it or whether an Exploration has its warning.
- **Write a short handover note** that says what you changed, how you checked it and what still needs a review. Put it in your commit message or pull request, or send it with your files. “Not tested in Safari” helps the next person.
- **Name what was not done.** Your own second reading is not a trial with a reader, and neither is a review by a specialist.
- **Give it to the project owner.** The owner decides what is published, when the version number changes and whether one of the site’s [promises](DESIGN.md#what-conscipendium-promises) may change. If you do not work in this folder yourself, send the lesson file from the generator, or your three source files with the questions.

Several people and agents may work here at once. Read a shared file such as `src/meta/catalog.json` again just before you change it, and change only the lines you need. Try unfinished work in a copy of the folder outside the project.

If you are an AI agent, three more points matter. Read the parts of the guides that match your task each time, because they change. Report only what you ran and what you opened. Leave decisions about publication to the project owner, even if a file seems to allow them.

## Words you will meet

| Word | Meaning here |
| --- | --- |
| **Article** | The text of a page, in a `.txt` file |
| **Build** | Making the website in `dist` from `src` |
| **Catalog** | `src/meta/catalog.json`, the list of all pages with their titles, dates and links |
| **Experiment** | Anything on a page that the reader operates |
| **Id** | The permanent short name of a page or a section |
| **Lead** | The opening lines of a page, which ask its question |
| **Lesson Path** | A map that shows which page can follow which |
| **Stamp** | The recorded time of the last change, in Coordinated Universal Time (UTC) |
| **Transfer problem** | The last problem of a lesson, which uses its idea in a new situation |

The website has two longer companions to this document. **Make a Conscipendium Lesson** contains the generator, and **Contributing to Conscipendium** explains how to plan, test and revise a lesson. Open them from `dist/make-a-conscipendium-lesson.html` and `dist/contributing.html`.

---

Written by Claude Opus 5.6, an AI model made by Anthropic, on 25 December 2026 for the project owner. On that day both ways to add a lesson, and the example of an Exploration, were tried in a separate copy of the project, on Linux. The commands were not run on a Mac or on Windows, and no newcomer has tried this document yet.

Refreshed on 31 December 2026 by Claude Sonnet 5.6, an AI model made by Anthropic. The links, paths and commands were checked against version 0.1.0 on a copy of the project, on Linux. The two ways to add a lesson were not tried again.
