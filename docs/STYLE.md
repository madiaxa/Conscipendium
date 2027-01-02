# Conscipendium style guide

This guide covers how Conscipendium sounds and looks. [DESIGN.md](DESIGN.md) covers how a page teaches and how the site is built, and [INTRODUCTION.md](INTRODUCTION.md) is the place to start. This guide was last checked against version 0.1.0. When two phrasings compete, follow the [order of priorities](DESIGN.md#comprehension-comes-before-brevity). Keep the facts right, make the reasoning clear, include what the reader needs, then shorten. If you depart from a wording preference for clarity, tell the next author why.

| To do this | Read |
| --- | --- |
| Check a draft in ten minutes | [The short version](#the-short-version) |
| Interpret a review label | [Review status](#review-status) |
| See what every page must reach | [The quality bar](#the-quality-bar) |
| Write a complete explanation or a chapter | [Writing for every depth](#writing-for-every-depth) |
| Fix a sentence, a heading or a term | [Words](#words) |
| Write a button, an answer or an error message | [Words in the interface](#words-in-the-interface) |
| Set a number, a unit or an equation | [Numbers and mathematics](#numbers-and-mathematics) |
| Write a glossary entry | [Glossary terms](#glossary-terms) |
| Write a question that stands alone | [Test questions](#test-questions) |
| Record a revision | [Update times](#update-times) |
| Support a claim | [Citations](#citations) |
| Use a photograph, a map or a scan | [Outside images](#outside-images) |
| Present our own research | [Conscipendium’s Exploration](#conscipendiums-exploration) |
| Choose a color or check its contrast | [Color](#color) |
| Fit text and controls on a phone | [Type and spacing](#type-and-spacing) and [Layout](#layout) |
| Build an experiment from existing parts | [Components](#components) |
| Draw a diagram that a phone can show | [Drawings](#drawings) |
| Move something on the page | [Motion](#motion) |
| Make a page that everyone can use | [Access](#access) |
| Review a finished page | [Final read](#final-read) and [Acceptance checks](DESIGN.md#acceptance-checks) |

## The short version

Use these twelve checks on a lesson draft. For a tutorial, case study or glossary entry, start with the [purpose of that page](DESIGN.md#choose-the-kind-of-page). A definition can open a glossary card. A command needs a clear action and a way to tell whether it worked.

1. Speak to one reader and call them **you**.
2. Begin with a question or a scene. Never praise the topic.
3. Explain an idea in familiar words, then name it in bold, once.
4. Put one idea in a sentence. Join sentences with *because*, *so* and *but*.
5. Write headings as short titles, in sentence case, without a question mark.
6. Give quantities their units where they have them. Say which figures you measured, calculated or invented.
7. Link a claim that needs evidence to the passage that supports it. Show your own calculations.
8. Ask for a prediction before the reader touches a control. Answer it in words and numbers.
9. Use the names of colors, never fixed values, and never let color carry the meaning alone.
10. Make the lettering in a drawing large enough to read on a phone.
11. In a lesson, move nothing until the reader asks.
12. Try the page with a keyboard, at 360 pixels, in the dark and Midnight themes and with text at 175%.

## Review status

A developer selects one label for each lesson, tutorial and case study. The label tells readers how far independent review has gone. The [quality bar](#the-quality-bar) determines whether a page is ready for publication. Both apply to the same edition.

| Label | Color | Minimum teaching words | What the developer must confirm |
| --- | --- | ---: | --- |
| **Preprint** | Red | 3,000 | No independent human or AI contributor has yet analyzed the page. This is the starting label. Keep it while review is incomplete. |
| **Attested** | Yellow | 5,000 | Another AI contributor and at least two distinct human readers have each analyzed and explicitly approved the page. |
| **Verified** | Green | 7,200 | Another AI agent and human subject experts have thoroughly analyzed and approved the page. At least three distinct human readers attest to its quality. |

The author cannot count toward any of these requirements. An expert may count among the three readers if they also read the whole page and attest to its teaching quality. Count that person once. Three general readers cannot supply specialist approval. An author rerunning a prompt, a spell check, a vote or a passing build supplies no independent approval.

Use the highest level for which the developer can confirm **all** conditions. A 9,000-word page with no review is a Preprint. A 6,200-word page approved by an independent AI and two readers qualifies for Attested if it passes the other checks. Even with unanimous approval, 7,199 teaching words fall short of Verified.

Always print the label in words. Keep it readable without color, on paper and in every palette. Do not use it to imply peer review of an Exploration, formal verification of a proof, accreditation or a guarantee of accuracy. See [how to set the label](DESIGN.md#select-a-review-status).

## The quality bar

The project owner raised this bar on 30 December 2026, after a case study about the tornado outbreak of 10 and 11 December 2021 was published that covered the warnings and left out the weather. It applies to every page. **A page that misses one line of this section is a draft, whatever else is good about it.**

A private draft keeps its Preprint label even below 3,000 words. Before publication use the greatest of the format minimum, the [review minimum](#review-status) and any higher scope requirement. The reading-time estimate includes material excluded from the teaching count. Use `quality.py` for the decision.

These numbers set minimum requirements. A page that reaches one by repeating itself fails the bar as surely as a page that is too short. If a page is under a floor, find out what the reader still cannot learn from it and teach that.

`quality.py` reads this table, so the numbers here are the numbers it enforces. Keep the short names in the first column.

| Requirement | What is counted | Lesson | Case study | Tutorial |
| --- | --- | --- | --- | --- |
| `words` | Words that teach. Sources, code and links added by the build do not count. | 3000 | 3000 | 3000 |
| `sections` | Titled sections, without the sources | 9 | 10 | 6 |
| `thin-section` | Fewest words in a section | 120 | 120 | 80 |
| `long-section` | Most words in a section before it needs headings inside it | 500 | 500 | 600 |
| `paragraph` | Most words in one paragraph | 160 | 160 | 140 |
| `works` | Different outside works in the numbered list | 20 | 25 | 12 |
| `strong` | Of these, works that are not a wiki, a forum, a news site or a blog | 14 | 18 | 8 |
| `words-per-work` | A long page needs one work for each group of this many words, up to 40 works | 500 | 350 | 500 |
| `publishers` | Different publishers, journals or archives behind the works | 8 | 10 | 5 |
| `primary` | Primary sources named in the scope file | 3 | 5 | 0 |
| `one-work` | Largest share of all citations that may go to one work, in percent | 30 | 25 | 40 |
| `words-per-citation` | Words of the page for each citation in the text, at most | 250 | 120 | 250 |
| `uncited-section` | Words a section may have before it needs a citation | 250 | 150 | 250 |
| `source-note` | Fewest words in a source line, with what the work supports | 12 | 12 | 12 |
| `experiments` | Experiments that the reader operates | 2 | 2 | 0 |
| `checkpoints` | Questions in the text with a worked answer | 5 | 5 | 3 |
| `figures` | Drawings, charts, maps and photographs | 2 | 3 | 2 |
| `timeline` | Dated entries in the timeline | 0 | 8 | 0 |
| `questions` | Questions on the Tests page | 20 | 15 | 0 |
| `compared` | Distinct reference works whose coverage was compared with the page | 3 | 3 | 0 |
| `skills` | Minimum named skills, with a maximum of twelve | 3 | 3 | 0 |
| `per-skill` | Questions for each skill | 4 | 4 | 0 |
| `beyond-recall` | Questions for each skill requiring reasoning beyond recall | 2 | 2 | 0 |
| `step-checks` | Explicit checks of step results, written with `> ` | 0 | 0 | 3 |

Write checkpoints as `? Question|Worked answer`. A menu, hint or expandable source note cannot stand in for a checkpoint. A tutorial uses `> ` to show a result that readers can verify for themselves. “You are finished” tells them nothing. “The new file opens after you close and restart the editor” gives them a test.

A case study of a real event, person, place or product also needs two outside images. [Outside images](#outside-images) says which ones are allowed.

### Additional release criteria

- Define every new mathematical symbol on first use. Distinguish equality from approximation, sufficient from necessary conditions, and exact results from measured or modeled values. State the sign, reference plane, coordinate frame and units where they affect an answer. Check dimensional consistency, boundary cases, numerical examples and alternative methods before merging.
- For every substantial new concept, give a motivation, a precise statement or model, a carefully worked example and a contrasting failure or changed assumption. Do not confuse familiarity with competence; require explanation, calculation, interpretation and transfer. A learner must be able to reconstruct the central reasoning without following external links.
- Include answer reasoning, not just a key. For code and mathematical typesetting, identify the engine and dependencies, distinguish complete compilable files from fragments, show expected output and record actual execution. Do not label an unexecuted example tested.
- Use short meaningful paragraphs, nested headings and meaningful link text. Figures that communicate quantitative information must provide units, scales, legends and a comparable text explanation. Every interactive must be usable through labeled native keyboard controls, have a visible focus indicator, and provide an equivalent worked result without JavaScript.
- Meet WCAG 2.2 AA: test contrast, focus, target accessibility, 320-pixel reflow, 200% zoom, reduced motion and results announced to assistive technology. Use shape, line style, wording or pattern in addition to color; do not place vital information in a hover-only tooltip.
- For high-risk subjects, prefer simulated or demonstrably safe exercises, identify hazardous conditions and distinguish conceptual education from professional practice. Use authoritative, current safety references and never suggest an unsafe live procedure.
- An author's review, automated check or benchmark score alone cannot raise a review label. Keep all incomplete review states explicit and apply the manual approval policy. Use the publication gates in DESIGN.md and report exactly which checks were performed.

### Evidence of learning

Test each promise in the title and opening. In the working notes, pair it with the section that teaches it, a plausible wrong answer, a task in a different setting and the observation that separates success from a lucky guess. If a promise has no task, add one or narrow the promise. Never discard a hard part merely to make the test easier.

| Format | What the author must demonstrate | What sends it back |
| --- | --- | --- |
| Lesson | Work the final problem from the stated prerequisites. Change an assumption so the original method fails. Explain which step breaks and what to do instead. | A reader can copy the preceding example and change a number without choosing a method. |
| Tutorial | Start from the stated tools and empty inputs. Follow every branch. Show the expected result after a risky step, a recognizable failure and a tested way to recover. | Success depends on a file, setting, permission or prior attempt the reader was never told about. |
| Case study | Reconstruct what was knowable at the decision time. Compare two plausible choices, the evidence for each and what later evidence changed. | The explanation uses hindsight, confuses an observation with a cause or leaves out the mechanism. |

For example, a reader who knows that doubling a post doubles its shadow might be copying a ratio. Move the light from the distant Sun to a lamp near the post. Ask for a prediction and a sketch. A good answer identifies the changing ray angle and explains why the old shortcut fails. “The number changed” earns no credit.

For every assessed skill, require at least two questions beyond recall. One must demand a choice or explanation in an unfamiliar situation. Check the answer without seeing the key, then try to defend every distractor. If two choices are defensible, revise the question. Test the feedback for an incorrect answer and a near miss. Count a repeated problem with new names or numbers only once toward coverage.

### Reliable sources

The [citation rules](#citations) say how to cite. These say what a page may rest on.

- **Go to the origin.** Every measured number, date, quotation and cause leads to the work that established it. A survey, a textbook or an encyclopedia may stand beside the origin and never in its place.
- **Use a primary source for the center of the story.** For an event, that is the official report, the data or the record made at the time. For a language, it is the published inscriptions and the standard grammar. For a theorem, it is the paper that proved it. For a machine, it is the patent, the manual or the maker’s documents.
- **Use the leading specialist work.** Find out which books and papers the specialists themselves cite. A page that ignores the standard work on its subject is not ready.
- **Support a central claim twice.** The answer to the main question of a page, and every disputed or surprising claim, needs two independent works. Two articles that repeat one press release are one work.
- **Use the current state of knowledge.** Look for a correction, a retraction and a newer edition of each work. Give the date of any figure that may still change.
- **Never use** an answer from an AI model, a content farm, a page without a named author or institution, or a work that you could not open. A link that you did not open is a false citation.
- **Say so when the evidence is thin.** If a required subject has no strong source, the page says who looked, where and what remains unknown. It does not fill the gap with a guess.

### Informational breadth

A reader who finishes a page should not meet a main part of its subject for the first time somewhere else.

- **Compare before you draft.** List the headings of at least three serious treatments of the subject, such as a specialist handbook, a review article and an official report. Every heading that two of them share belongs on the page. Record the works you compared and what you left out, with the reason, in the [scope file](DESIGN.md#the-scope-file).
- **Cover every part that the kind of subject requires.** [The table of required parts](DESIGN.md#required-parts-of-a-subject) lists them for events, languages, machines, theorems and other subjects.
- **Give each part its substance.** A part needs its own facts, an example and its evidence. One sentence that mentions phonology does not cover the phonology of a language.
- **Include the numbers.** Give sizes, dates, rates, counts and uncertainty wherever the subject has them. Say how they were obtained.
- **Include the disagreement.** Name the competing explanations, who holds them and what evidence would decide.
- **Include the edges.** Say what came before, what followed, where the idea fails and what nobody knows yet.

### Subject before angle

An angle is the idea that a page uses its subject to teach, such as lead time in a page about a storm. The subject is what the title names. **The subject comes first, and it gets most of the page.**

- **Keep the promise of the title.** Imagine that a stranger reads only the title and writes down ten things they expect to learn. The page answers all ten or says why one cannot be answered.
- **Explain what happened, and why it happened, before you evaluate how people responded.** The physical, linguistic, mathematical or technical account stands before any section about warnings, policy, reception or lessons.
- **Give no single part more than 35% of a case study.** At least 70% of the words belong to the required parts of the subject.
- **Match every link.** Each lesson section named in `ideas` must teach something that the case truly uses. Open both pages side by side and point to the sentences that match. If you cannot, change the link.
- **Match the card.** The title, the description, the question, the drawing and the experiments describe the same subject as the text.

| Title | Off the subject | On the subject |
| --- | --- | --- |
| The December 2021 tornado outbreak | How many minutes of warning each town had | The large-scale pattern, the moisture, the instability, the shear, the storms, each major tornado, the damage and then the warnings |
| The Etruscan language | How scholars tried to decipher it | The writing system, the sounds, the forms of words, the sentence, the vocabulary, the texts, the relatives and then the history of its study |
| A famous bridge failure | What engineers should learn from it | The bridge, the wind, the motion, the failure, the investigation and then the lesson |

### Sectioning

- **One section, one part of the subject.** If the title of a section needs *and* to be honest, look for two sections.
- **Titles that carry the page.** The titles alone, read in order, give a correct summary of the subject. Do not use *Introduction*, *Overview*, *Background*, *Discussion*, *Analysis*, *Conclusion*, *Summary*, *Miscellaneous* or *More* as a whole title.
- **Two to eight words in a title.** Use the words that a reader would search for.
- **Headings inside a long section.** Above the limit in the table, divide a section with `## ` headings. A section above 1,500 words becomes two sections.
- **No stubs.** A section below the floor joins its neighbor or grows until it teaches something.
- **An order that builds.** No section uses an idea that a later section explains.

### Depth and accuracy

- Every key idea has a mechanism, a worked example with real values and a case where it fails.
- Every formula has its symbols, its units, its conditions and one calculation that the reader can repeat.
- Every calculation has been done a second time by another method or by a program.
- Every name, date, place and quotation has been compared with the source, character by character.
- Every experiment uses real values where they exist, says which values are invented and matches the text.
- Every drawing has been compared with the facts it shows, including labels, directions and scale.
- A statement about the present, such as a record, a price or an office holder, gives its date.

### What fails at once

Any one of these sends a page back to draft, even when `quality.py` passes it.

1. A citation to a work that nobody opened, or that does not say what the page claims.
2. An invented fact, quotation, measurement or source that is not marked as invented.
3. A required part of the subject that is missing without a stated reason.
4. A page mostly about something other than its title.
5. Text that repeats a point, lists trivia or inflates sentences to reach a floor.
6. A claim of independent approval based on the author’s work, absent consent or review of a different edition.
7. A wrong answer key, an example that cannot be reproduced, a misleading scale or an experiment that silently accepts an impossible input.
8. A required task that depends on color, pointer precision, sound alone or an unexplained prerequisite.
9. A safety warning that comes after the hazard, a consequential recommendation outside its evidence or an unlicensed asset.

### A second reader

For **Attested**, use a fresh AI contributor who did not write the page. Before seeing the author’s reasoning, the contributor lists ten expectations from the title, tests each against the text and checks every central claim plus enough others to cover at least ten claims across the page. Open the supporting passages, check the stated conditions and independently work the hardest example. A second summary of the page cannot do this job.

Each human reader reads the entire page, explains the central mechanism in their own words and attempts the final task without coaching. Ask where they first needed information that was missing. Correct that passage and repeat the test with a different example before asking for approval. A completed task alone does not imply approval.

For **Verified**, the independent AI and the human experts must examine the complete argument, including assumptions, calculations, source passages, competing explanations, edge cases, interactive results and assessment keys. Match expertise to every consequential field. Reproduce the principal results independently and try to disprove them. All three or more readers must be able to judge the revised edition. Unresolved objections block promotion.

The site stores only the developer’s selection. It collects no signatures, reviewer identities, counts or votes. If approvals cannot be confirmed, keep the page at the level the developer can support. Follow the [revision procedure](DESIGN.md#select-a-review-status) after a correction.

## Character

Conscipendium is a patient friend who knows the subject well and wants you to work it out for yourself. Four qualities follow from that. Use them to decide a case that no rule covers.

| Quality | It sounds like | It looks like | It is not |
| --- | --- | --- | --- |
| **Curious** | A concrete question that the reader cannot answer yet | A drawing of one puzzling thing | Hype, exclamation marks or a promise that something is fascinating |
| **Calm** | Short, plain sentences with room between ideas | White space, thin lines and one accent color | Flat or cold. A good example may be funny. |
| **Honest** | “This model leaves out friction.” | A stated scale, a stated source, a visible limit | Hedging every sentence |
| **Generous** | The step that a beginner would miss | Large text, a clear result, a way back | Talking down, or praise for a right answer |

Two families of pages share this character. Every page belongs to one of them.

- **Quiet pages** teach. Lessons, tutorials, case studies, glossary entries, the library, the tests, the Laboratory and Projects use the reader’s background color, with serif headings, one accent color and no movement of their own. The subject supplies the interest.
- **Display pages** invite. They fill the window with color, use a display typeface and move as the reader scrolls. They help a visitor to begin or to choose, then hand over to a quiet page.

| Display page | Its picture | Its style sheet |
| --- | --- | --- |
| Welcome | A lens that travels from the Moon to a molecule by itself, library shortcuts, recent revisions and a zoom from the Moon to a molecule | `poster.css` |
| About | A poster with the petals of the logo, then the story of a drop of water | `poster.css` |
| Lesson Paths | A poster over a list of lines with stops, where distance is study time | `deep.css` |

Each display page is built on one picture that explains what the page is for. Before you give another page a look of its own, name its picture and what a reader would learn from it. If you cannot, keep the page quiet.

The library lists, Tests, the Laboratory, Projects and Releases stand between the two. They open on a color field with the petals of the logo and a display heading, then continue as quiet pages. Releases shows its two newest items on the field, then sets papers in cards and versions on a time line.

Do not carry the style of one family into the other. A lesson with a poster on top would compete with its own subject.

## Words

### Keep the lesson focused

Leave out unnecessary clarifications. Explain a distinction when the reader needs it to understand the next idea, make a decision or avoid a likely mistake. Cut editorial asides, repeated qualifications and detours about how sources organize or count examples. Read the paragraphs on either side together to check that the argument flows.

Try removing the sentence and answering the next question. Suppose a post casts a shorter shadow in the second picture. “Both pictures show the same post on level ground” rules out a shorter post or a slope. Keep it. “There are several ways to present this comparison” leaves the prediction unchanged. Cut it.

### Voice

- Write to one reader and call them **you**. Use **we** only when you and the reader work something out together.
- Prefer the present tense and a named actor. Write “The lender sells the oven” in place of “The oven is sold.”
- Be calm and direct. Let a good example show that a topic is interesting. Do not say that it is.
- Do not write *obviously*, *of course* or *it is easy to see*. Use *simply* and *just* only when they carry meaning, as in “just above the line.” A reader who is stuck reads these words as blame.
- Use *they* for a person whose pronouns you do not know. Vary the names and places in invented examples.

| Draft | Revision | What changed |
| --- | --- | --- |
| Tides are a truly fascinating phenomenon. | The sea at this harbor rises ten meters and falls again before dinner. What lifts it? | A scene and a question replace the praise. |
| It can easily be seen that the force is halved. | On a ramp without friction, you do the same work to lift the same box to the same height. Pull steadily over twice the distance and you need half the force. | The reader gets the reason. |
| Consideration was given to the reallocation of funds. | The council considered moving the money. | Somebody acts. |
| The parameter is modified via the slider. | Move the slider to change the angle. | The reader acts, and the quantity has its name. |

### Sentences and paragraphs

- Put one idea in a sentence. Break up a sentence that needs a second reading.
- Vary the length. A run of very short sentences is as tiring as one long one.
- Begin a paragraph with its point or its question. Most paragraphs need two to five sentences.
- Join sentences with the words that show the logic, such as *because*, *so*, *but* and *for example*. Do not leave the reader to guess the connection.
- Use the same word for the same thing throughout. A new word suggests a new idea.
- Put the condition before the instruction, as in “If the disk is new, format it.” A reader may act before reaching the end of the sentence.
- Use a list for items of the same kind and a table for things compared in the same respects. Keep an argument in paragraphs, because a list hides its logic.
- Write full forms such as *do not* and *it is*. Save contractions for quoted speech.

### Terms

- Explain an idea first, then name it. Set the name in bold once, where it is defined.
- Expand an abbreviation the first time it appears, as in Coordinated Universal Time (UTC). Leave it out if you use it only once.
- Say how to read an unfamiliar symbol, as in “ŷ, read *y hat*.”
- Use italics for titles of works, for words discussed as words and for rare emphasis.

### Openings

The opening of a lesson gives the reader a question worth answering. Give them a person, a place or an object, then something that does not add up. Ask the question that the page answers.

> You have a king and a queen. Your opponent has only a king. You make a move that takes away every square your opponent could go to. Have you won? The answer depends on one detail.

- Reach the question within a few sentences, and make it one that a newcomer can understand before reading on.
- Leave out definitions, the history of the subject and an outline of the page. The contents list is the outline.
- Do not withhold a fact for effect. In the chess example, let readers consider both cases. What changes if the king is in check?

### Tutorial titles

Read “How to” in front of the title of every tutorial. The two must make one phrase, as in “How to *Make a Sundial*.” The project owner set this rule on 29 December 2026.

- Leave “How to” out of the title itself. Write “Publish a Research Paper,” not “How to Publish a Research Paper.”
- Begin with a verb in its plain form, such as *make*, *build* or *install*. Do not begin with *the*, *introduction to*, *how* or a form in *-ing*.
- Name what the reader will have made or done at the end, and do not promise more.
- Keep the word that people search for.

The rule covers tutorials only. A lesson is named after its subject, as in “The Measurement of Time.” Case studies, simulations, tests and glossary entries name a thing or an event. [Rename a page](DESIGN.md#rename-a-page) says how to change a title safely.

### Headings and labels

- Write a section heading as a title: a short phrase that says what the section contains, as in “Dimension from a scaling rule.” Do not phrase it as a question.
- Aim for two to seven words. Be specific enough that a reader can choose a section from the contents list alone. “Discussion” and “More details” are too vague.
- If a question opens the section, ask it in the first sentence, where the reader meets it with its context.
- The same rule covers the headings inside a section and the names of experiments. Checkpoints, test questions and the lead may still be questions.
- When you retitle a section, keep its id, because links and test questions use it.
- Use sentence case for section headings, as in “Limits of the shortcut.” Page titles use title case.

| In place of this question | Write this title |
| --- | --- |
| When does the shortcut fail? | Limits of the shortcut |
| How does a path turn? | Refraction at a boundary |
| What does a dimension count? | Dimension as a count of copies |
| Where did the idea come from? | Origins of the idea |

Make link text describe where the link goes. Do not link “here.” In a `.txt` article, use `<a href="#geometry">the shadow triangle</a>`. These guides use Markdown. The [article parser](DESIGN.md#article-grammar) expects HTML.

### Punctuation and spelling

- Use American spelling, such as *color*, *center* and *meter*.
- Use curly quotation marks and apostrophes in prose. Use straight ones in code.
- Do not use em dashes. Use a full stop, a comma or a joining word.
- Avoid semicolons in prose. Two sentences are easier to read.
- Use an en dash in number ranges in tables, as in 20–30. In a sentence, write “20 to 30.”
- Use a comma before *and* in a list only when the list would be unclear without it.

## Writing for every depth

**Explain every topic as deeply as possible.** A beginner needs the steps an expert takes for granted. An expert needs the conditions under which the answer changes. Let each reader find the right starting point. Use the [lesson boundary rules](DESIGN.md#depth-and-lesson-boundaries) to decide how much belongs together.

- Open a difficult idea with something the reader can predict. Introduce each technical word at the point where it earns its place. Give the ordinary meaning, then the precise one. Spell out the link between them.
- After a formula, work one case through to the result. Explain each operation and what the result means. Then change one condition. Ask for a prediction before showing the new result.
- Use a counterexample to make a limit memorable. If a claim depends on a model, identify the assumption that could make it fail. Distinguish an invented example, a measurement, a published finding and an open question.
- A chapter title names the subject. Its opening promise names a task. End with a check that requires a decision and a worked explanation of the tempting mistake. Use the heading and the exact section link when referring back. Avoid numbered installments and prescribed reading schedules.
- Start a continuation with the smallest useful reminder. A reader arriving there from search must know what the symbols mean, what has already been established and where to look for the derivation.
- For a short lesson, try to solve the final problem using only what is on the page and the stated prerequisites. Supply every missing step. For a long one, open the last chapter first and repeat the test. Remove repetitions after checking for gaps.

**Example**

“Attention weights tell us which word matters” invites a mistake. Give the reader two values, 0 and 20, with shares 0.9 and 0.1. The first contributes zero and the second contributes two. Ask what happens if the second value is set to zero. Then ask what happens if the first word is removed and the shares are calculated again. Those two changes answer different questions.

Use **Project** for an independent brief and **Extension challenge** for a new problem using a finished tutorial result. Give enough evidence to judge success while leaving the choice of method open. In a paired case study, ask the same question of each source and say where the comparison stops.

Use **Practice** for an exercise, **Try** for a simulation, **Case** for a worked application and **Review** for a prerequisite explanation. Name the destination in the link. Reserve **Finish this goal** for one section and **Mark as finished** for the whole page.

## Words in the interface

A control is part of the lesson. Its words follow the same rules, with less room.

| Element | Rule | Write | Avoid |
| --- | --- | --- | --- |
| Slider or field | Name what it changes, with the unit | Post height (m) | Parameter h |
| Button | Begin with a verb and name the result | Draw 100 samples | Go, Submit, OK |
| Choice | Use parallel names, short enough to compare | Steel, Aluminum, Titanium | Option 1, Option 2 |
| Action button | Say what happens next. Change the label when the action changes. | Show forces, then Hide forces | Toggle |
| Checkbox or toggle button | Keep the label steady. Let the control report its state. | Show forces | On, Off |
| Result | A full sentence with the number, the unit and the meaning | The shadow is 3.46 m long, longer than the post. | 3.4641016 |
| Hint | Say what to try or what to watch | Double the height. Does the angle change? | Play with the controls! |
| Wrong answer | Say why the choice tempts, then what holds | From 30° to 60° the angle doubles, but its tangent triples. The shadow is one third as long. | Wrong! Try again. |
| Right answer | Confirm it and give the reason | Yes. Both sides grew by the same factor. | Awesome job! |
| Input that cannot work | Say what is needed | Enter a number above zero. | Invalid input |
| Empty state | Say what will appear and how to begin | Nothing saved yet. Press the bookmark on any card. | No data |
| Something that failed | Say what still works | Full text unavailable. Searching titles and headings. | Error 404 |

- Do not blame the reader, and do not apologize. Say what to do next.
- Let the site supply reading and study times. The checker rejects the phrase “with practice” anywhere in page HTML. Describe the activity itself, such as “Try three angles.”
- Ask before you remove something that the reader made, or offer Undo at once.
- Use the same names as the interface for Lessons, Tutorials, Case Studies, Lesson Paths, Laboratory, Projects, Glossary, Tests and Saved. Capitalize the name of a page. Write *a lesson*, *a tutorial* and *a case study* in lower case.
- A description on a card is one or two sentences. Say what the reader will do or find out, and leave out the words *this lesson*.

## Numbers and mathematics

- Put a space between a number and its unit, as in 25 cm. Write 40% and 30° without a space.
- Use the units of the field and explain them once. Give a conversion when readers are likely to know a different one.
- Write thousands with commas, as in 86,400. Use a true minus sign, as in −3.
- Round to the digits that matter and say that you rounded. Do not show more digits than the data supports.
- Start a displayed equation with `= ` (an equals sign and a space). Define each symbol in the sentence before or after it.
- Show the step between two lines when a newcomer could not supply it. Include the value in the middle that would reveal a mistake.
- Write a date as 22 December 2026 on a page. [Update times](#update-times) covers the times in the catalog.
- Say whether a figure was measured, calculated or invented. Give the year of any figure that will change.
- Compare a very large or small quantity with something the reader knows, and give the number as well.
- Numbers that change under a control stay in one place and keep the same number of decimals. Otherwise they jump, and the reader loses the comparison.

When a percentage changes, name the comparison. In an invented test, errors fall from 8 in 100 to 6 in 100. The error rate falls by **2 percentage points**. It falls by **25% of its starting value**, because 2 of the original 8 errors are gone. Give the counts when they help readers see the difference.

## Glossary terms

- A glossary entry explains a term in about 300 plain words. It begins with something familiar, names the term after the explanation, works through an example and names a likely mistake.
- Every entry has a drawing, an experiment or both. Choose an experiment when a quantity can change, a rule can be applied or two cases can be compared. Choose a drawing for a name, a law or a structure.
- Keep the experiment small: one idea, no more than three controls and an answer in words. The entry must still make sense to a reader who never touches it. [DESIGN.md](DESIGN.md#make-a-glossary-term-interactive) explains how to add one.

## Conscipendium’s Exploration

Most of a lesson teaches what others have found out. **Conscipendium’s Exploration** is the part in which our contributors, people and AI agents alike, look for something themselves. It may hold a new idea, an experiment, a proof or a failed attempt. Readers must always be able to tell where established teaching ends and our research begins.

Use the full name in the contents list and at the first mention. After that, *the Exploration* is enough. [DESIGN.md](DESIGN.md#add-to-conscipendiums-exploration) explains how to plan, check and add one.

Every research paper includes [a Lean formalization](DESIGN.md#formalize-the-claim). Explain in one sentence what the proof covers. Name any unverified step and keep experimental results separate from the proof.

### The box in the contents list

The contents list shows the Exploration as one field in the highlight color, `--tint`, with a thin border. Everything else in the list stays on the plain ground, so a reader sees at once where established teaching ends.

- The name *Conscipendium’s Exploration* stands once at the top. Below it come the sections and then, under “Papers and files,” the title of each paper with its format.
- The current section has the ground of the page, `--paper`, and the red line and bold type that mark it elsewhere. Color alone never carries the message.
- Use this field for the Exploration only. A second tinted field in the list would take away its meaning.
- The titles come from Releases. Word them as [DESIGN.md](DESIGN.md#list-its-papers) describes.

### The warning

An Exploration opens with a box that says how far the work has been checked. If no journal or conference has refereed it, the box is a warning, and its first words are “Not peer reviewed.” This invented example shows the format. Replace every detail with a fact about your work.

```html
<div class="callout warn"><strong>Not peer reviewed</strong><p>Claude, an AI model made by Anthropic, did this work for Conscipendium on 25 December 2026. The programs ran twice and gave the same numbers. No specialist has read the method or the conclusions. Read it critically, and do not cite it as an established result.</p></div>
```

- Say who did the work and when, what was checked and by whom, and what nobody has checked.
- Put the warning before the first result, in full view. Never hide it in a panel, a footnote or small print.
- Repeat “not peer reviewed” wherever a result is quoted outside the Exploration, and on the first page of the paper.
- Reading by another contributor or another AI agent is a check worth naming. It is not peer review.
- When the work has been refereed, use the plain box, `<div class="callout">`. Begin it with “Peer reviewed” and link to the published version.

### The status of a finding

Put one of these labels in bold before each finding. Label the specific claim you checked. A paper can contain a calculation somebody repeated, a proof nobody has checked and a proposal nobody has tried. Give each its own status. The warning above covers peer review separately.

| Status | It means |
| --- | --- |
| **Idea** | A reasoned proposal. Nobody has tried it. |
| **Tested** | We tried it, and the page gives the result, the comparison and the number of runs. |
| **Reproduced** | A second contributor or an independently written program obtained the same result. Name the check and its scope. If you only ran your own script twice, use **Tested**. |
| **Proved** | The page or the paper gives a complete argument, which a reader can follow. |
| **Machine-checked** | A proof checker accepted the proof. Give the statement, assumptions, file, tool version and command. An unchecked draft or a proof with gaps cannot carry this label. |
| **Did not hold up** | The proposed effect failed the stated test or the evidence was inconclusive. Say which happened. An inconclusive test leaves the question open. |

### The wording of a finding

- Separate what you saw from what you think it means. “The error fell from 8.1% to 7.4% in five runs” is a result. “The network forgets less” is an interpretation.
- Name the scale. A result from a small network on a small task says little about a large one, and the sentence with the result should say so.
- Do not write *breakthrough*, *proves*, *solves* or *the first*. Write “we found no earlier report,” with the places and the date of the search.
- Do not say that a network works *like the brain* because one part of it borrows an idea. Name the process in the brain, cite a source for it, and say where the likeness ends.
- Write *we* for the contributors here, and say at the start who *we* are. This is the one exception to the rule under [Voice](#voice).

### Credits

The Exploration ends with a table of its contributors. The names and roles below illustrate the format. Replace them with the actual credits.

| Name | Kind | What they did |
| --- | --- | --- |
| Claude Opus 5.6, made by Anthropic | AI agent | Proposed the method, wrote the program and the first draft |
| A. Example | Person | Chose the question and repeated the calculation |

- Name an AI agent by its model and its maker. If the exact model is not known, say so.
- Name a person only with their consent, in the form they choose. “A contributor who prefers not to be named” is a complete credit.
- Say what each one did: chose the question, designed the method, ran the test, wrote, checked or translated.
- A person can answer for a result and an AI agent cannot. If no person has checked the work, write that sentence below the table.
- Credit the earlier work that you built on in the text and in the sources, not in this table.

## Outside images

An outside image is a photograph, map, chart, scan or screenshot that somebody else made. It can show what a drawing cannot: that the thing exists, what it looked like and what people saw at the time. Choose by the kind of page and the evidence the reader needs.

| Page | Outside images |
| --- | --- |
| Case study of a real event, person, place or product | **Required.** At least two, preferably three when distinct evidence is available |
| Any other case study, such as one about a theorem | Encouraged. A portrait, a first edition or a page of the original paper can help. |
| Tutorial | Encouraged. Show the finished result, a part that is hard to name and what a mistake looks like. |
| Lesson | Allowed when the original record teaches something a drawing would miss |
| Glossary entry, card or cover | Use an original drawing. |

The requirement covers new case studies and any older one that you revise. An original drawing is still the best way to explain a mechanism, so an image joins the drawings and does not replace them.

### Choose an image that does some work

- Give the reader a specific question before the image. Follow it with an observation, an interpretation and any important limit on that interpretation.
- Prefer the original record: the forecast as issued, the first advertisement, the photograph from the day, the patent drawing.
- Leave out stock pictures that only decorate, and a second view that shows nothing new.
- Never present a generated or altered picture as evidence. Say so in the caption if you cropped, resized or marked an image.
- Take care with people. Do not show the dead, the injured or a private person in distress, and do not show a child who can be recognized.
- In a tutorial, a photograph must match the step beside it. If it shows another model or material, say so.

Online public-domain images are expressly allowed, provided that attribution is displayed even when copyright law does not require it. Record the specific source page, creator or agency, date, rights basis (such as a federal work created within official duties or CC0), and any alteration. Do not treat the license of a web page as proof of the rights of every photograph on that page. For NOAA/NWS, distinguish official products from credited third-party photographs, keep data timestamps and legends, and link the agency's reuse policy. Clearly identify modified products as modified; do not imply agency affiliation. If the file cannot be obtained or rights cannot be verified, link to the official source rather than copying it.

### Rights

Conscipendium gives its pages away, so an image must be free for others to share as well. Check the license of the individual image. A credit on a photograph can differ from the credit on its host page.

| You may use | You may not use |
| --- | --- |
| Public domain, including work by employees of the United States government as part of their duties | An image found by a search, with no license stated |
| CC0, CC BY and CC BY-SA, with the credit that the license asks for | Licenses that forbid commercial use or changes (NC and ND) |
| An image you made, or one whose owner gave written permission to share it here | Press photographs, product pictures from a shop and other images marked “all rights reserved” |

A free photograph of a protected thing, such as a toy, a logo or a program on a screen, may still show somebody else’s work. Prefer a view in which the thing stands in its setting, such as a shop window or a crowd. If no free picture of a product exists, show another record of the same story: a patent drawing, a map, a chart from an official source or the place where it happened. If rights remain unclear, link to the source and choose a different image.

### Caption and alt text

Write the **alt text** for a reader who cannot see the image. Describe the evidence that matters, not the file. The **caption** is visible and holds these parts, in this order.

1. What the image shows, with the date and the place.
2. The creator, and the archive or agency that holds it.
3. A link to the page of the source.
4. The license, with a link to its text if it has one.
5. Any change that you made.

> A shelf cloud over the fields near Dodge City, Kansas, 14 May 2024. Photograph by A. Example, Wikimedia Commons, CC BY-SA 4.0. Cropped at the left.

The caption above is invented. In a real one, the source and the license are links. Keep labels and legends legible, and explain the finding in the article, so that a reader can follow it without vision or a network connection. [The image workflow](DESIGN.md#outside-images) covers files, sizes and checks.

## Citations

A reader should be able to check what a page says. A small number after a claim leads to the work that supports it, and an arrow at that work leads back, as on Wikipedia. [Numbered citations](DESIGN.md#numbered-citations) shows how to write one.

| Page | Outside works, at least | Of these, strong |
|---|---|---|
| Lesson | 20 | 14 |
| Case study | 25 | 18 |
| Tutorial | 12 | 8 |
| Tutorial that advises on health, law, money or safety | 20 | 14 |

These are minimums for every page, old or new. [The quality bar](#the-quality-bar) adds rules for primary sources, for the number of publishers and for long pages, which need more works. When you change more than a sentence or two of an older page, bring it up to the bar and give it numbered citations. A page about law cites the statute, rule or decision itself, and a page about money cites the regulator or the original study.

| Strong | A way in, but not strong |
|---|---|
| The original paper, proof, patent, law, speech or data set | Wikipedia, the Xenharmonic Wiki and other wikis |
| A peer-reviewed article or review | A news report about a paper |
| A textbook or monograph from an academic publisher | A blog, a forum or a video, unless its author did the work it describes |
| A standard, specification or official documentation | A shop, a press release or a page of quotations |
| A record in an archive, a museum or a national statistics office | An answer from an AI model, which is never a source |

- **Cite where the claim stands.** Put a number after the sentence that gives a measured number, a date, a quotation, a named theorem or a surprising or disputed claim. If the source supports only a part of the sentence, put the number after that part. The list at the end does not replace this.
- **Put the number after the punctuation,** with no space before it. Use two numbers when two works support the claim independently. More than three in a row are hard to use, so choose the best.
- **Cite each time.** One number at the end of a paragraph does not cover the sentences before it. A section that states facts from outside and has no number is unfinished. A case study has at least one citation for every 120 words, and a lesson one for every 250.
- **Give the place in a long work,** such as a page, chapter or section, inside the citation.
- **Write a full entry in the list:** author, title as the link, publisher or journal, and year. Then say what the source supports: “Chapter 2, for the chain rule.” Every entry in the numbered list is cited in the text. Other recommended reading stands in a paragraph of its own and does not count.
- **Name the work in the sentence when it matters who says so,** as in “Tenney argued in 1983 that …”, and add the number as well. A link in the text names what it opens, never “here” or “source”.
- **Open every source and find the statement in it** before you cite it. Never cite from memory, and never cite a source because another page does.
- Prefer a lasting address: a DOI, an arXiv number, a library record or the publisher’s page. A printed book needs its author, title, edition and year even if you link to a record of it.
- Do not lean on one source. No work may carry more than a quarter of the citations in a case study, or 30% in a lesson.
- State the standing of a new or extraordinary result in the text: published, refereed, checked by a computer, announced only, disputed or withdrawn. Give the date on which you looked.
- Mark what you worked out or invented yourself. It needs no citation, but the reader must know. A larger piece of our own work belongs in [an Exploration](#conscipendiums-exploration).
- A paper written for Conscipendium does not count toward the minimum, and it is not a strong source until it has been peer reviewed.

Count distinct works. A paper, its abstract and a second copy of the paper count once. So do two pages of one website that repeat the same facts. A link to a photograph counts only if the record supports a claim in the text. `quality.py` counts the entries in the numbered list, and `check.py` refuses a new page that has too few. It cannot tell a strong source from a weak one beyond a few known wikis and forums. You decide whether the works support the claims.

## Test questions

A test question belongs to its subject, not to the page it came from. **An expert who has never seen Conscipendium must be able to answer it from the question alone.**

- Put everything the answer needs into the question: the numbers, the units, the assumptions and the convention.
- Do not mention the lesson, a section, an experiment, a simulator or a drawing on the page. “As we saw” has no place in a question.
- Do not ask about people, places or data that a lesson invented as if the expert knew them. Describe the situation again in one sentence, or use a new one.
- Use the terms of the field. If a term or an order of steps is Conscipendium’s own, it cannot be tested. If experts disagree, name the author or the standard.
- Hold the answers and the explanation to the same rule.
- Give a multiple-choice question at least four different answers. Each wrong one should tempt somebody who is unsure and be clearly wrong to an expert. Do not fill the place with a joke or with “none of these.”

- Ask the reader to produce the answer if the subject lets you: a number, a formula, a table, a setting of controls or a few sentences.
- Keep the right answer about as long as the wrong ones. If it is always the most careful and the longest, readers find it without knowing the subject.
- Write a misconception as the wrong idea itself: “The bias is left out of the sum.” Do not scold, and do not write “You forgot.”
- Write a next step as an instruction with an object: “Go through the chain rule experiment again.” “Study more” helps nobody.

| Needs the page | Stands alone |
|---|---|
| What does the pressure step in the simulator do? | A fluid simulation treats air as incompressible. What does its pressure step do? |
| Why does Luis accept the lower wage? | A baker can work for only one employer within reach. Why can that employer pay less? |
| In which order does the lesson put the phases? | Put the steps of a radar measurement in order. |

[DESIGN.md](DESIGN.md#questions-for-the-tests-page) has the test to run on each question.

## Update times

The footer gives the last update in Coordinated Universal Time (UTC), to the second, then the original creation date. For example, a page might read “This page was last updated on 25 December 2026 at 06:18:12 UTC.” The next line reads “Created on 24 December 2026.”

The builder supplies both lines. After a visible change to a catalog page, even a correction to an experiment or drawing, follow [Dates and times](DESIGN.md#dates-and-times). A guide edit or a rebuild alone leaves page dates unchanged.

## Color

Use the names below in place of fixed color values. Each has a value for the light theme and one for the dark theme, so a page written with names works in both. A third theme, Midnight, takes the dark values and turns the page black. The structural check compares these Classic values with `style.css`. When colors change, update the table and check the [contrast ratios](#contrast) separately.

| Name | Use | Light | Dark |
| --- | --- | --- | --- |
| `--paper` | Page background | `#fff` | `#191b1e` |
| `--soft` | Quiet areas such as results and table headings | `#f8f8f8` | `#222428` |
| `--ink` | Headings, main strokes | `#212122` | `#f7f5f2` |
| `--body` | Running text | `#323234` | `#e1e0df` |
| `--muted` | Captions, secondary labels | `#66686d` | `#b0b3b8` |
| `--line` | Borders and grid lines | `#e2e2e4` | `#383a40` |
| `--red` | Links, the selected item, the main quantity in a drawing | `#ad3225` | `#ff9986` |
| `--tint` | Background of the selected item, warnings | `#fcf1ef` | `#3d2725` |
| `--neg` | The second quantity in a drawing, information boxes | `#56708f` | `#94b1db` |
| `--pos` | A positive value or a filled bar in a drawing | `#c44b3d` | `#f38373` |
| `--node` | A pale fill for a highlighted part of a drawing | `#ffebe6` | `#522e2a` |
| `--grid` | The dots behind cards and diagrams | `#e5e5e7` | `#343639` |

### The name and the color it shows

A reader can choose among ten accent palettes and a setting for higher contrast. The name `--red` means *the accent*. It is red only in some palettes.

| Palette, as the settings name it | `--red` in the light theme | `--red` in the dark and Midnight themes |
| --- | --- | --- |
| Classic red | Brick red | Coral |
| Rust | Burnt orange | Orange |
| Coral | Crimson | Pink coral |
| Ochre | Dark ochre | Yellow |
| Mocha | Brown | Tan |
| Monochrome | Black | White |
| Ocean | Deep blue | Sky blue |
| Forest | Deep green | Mint |
| Plum | Purple | Pink |
| Parchment, which also tints the paper | Brown | Apricot |
| Higher contrast, over any palette | Navy | Yellow |

- **Never name a color in the text** unless the drawing fixes it. “The red line” is false for a reader who chose Forest. Write “the solid line” or “the line marked lift.”
- **`--neg` does not follow the palette.** In Ocean it stands close to `--red`, so two lines that differ only in these colors look alike. Give the second line dashes and a label. The shared `graph` and `plotChart` helpers add the dashes.
- **Fix a color only when the color is the subject,** as in a lesson on light, a flag or a map issued by a weather service. Say so in the caption, and check it in both themes.

### Contrast

Text needs a contrast ratio of at least 4.5 to 1 with its background. Large text and the parts of a drawing or control that carry meaning need 3 to 1. Large means at least 24 pixels, or 19 pixels in bold. These are the ratios of the shared colors, calculated from `style.css` on 31 December 2026. Each range runs from the worst to the best of the ten palettes, rounded to one decimal. Midnight has a darker page than the dark theme, so check a pair there too. Use the unrounded ratio to decide whether a pair passes.

| Text on background | Light | Dark | Use for small text |
| --- | --- | --- | --- |
| `--body` on `--paper` | 10.7–12.8 | 12.7–13.1 | Yes |
| `--muted` on `--paper` | 5.1–5.6 | 7.9–8.2 | Yes |
| `--muted` on `--tint` | 4.5–5.1 | 5.2–6.6 | Yes, with nothing to spare in the light theme |
| `--red` on `--paper` | 6.3–21.0 | 8.1–17.3 | Yes |
| `--red` on `--tint` | 5.4–17.9 | 6.0–13.2 | Yes |
| `--neg` on `--paper` | 4.7–5.1 | 7.6–7.9 | Yes |
| `--neg` on `--soft` | 4.4–4.8 | 6.5–7.1 | No. It fails in Parchment. |
| `--neg` on `--tint` | 4.1–4.7 | 5.0–6.3 | No. It fails in several light palettes. |
| `--pos` on `--paper` or `--soft` | 4.0–4.8 | 5.7–6.8 | No. Use `--red` for words. |
| `--line` on `--paper` | 1.3–1.5 | 1.5–2.2 | Never for text, or for the only edge of a control |

### Color on the display pages

Welcome opens on a night sky above warm paper in the classic light palette. Use blue for the water drop in every palette and in the still views. The color bands on display pages fill the window with the main color of the reader’s palette. `poster.css` and `deep.css` give the same names the same values, so change both together.

| Name | Use |
| --- | --- |
| `--field`, `--deep` | The color field at the top and bottom of the page. They follow the palette and the theme. |
| `--cream` | Text and petals on a color field |
| `--sun` | The one bright accent on a color field or a night scene |
| `--night` | The ground of the zoom and the cannon |

Text on a field is `--cream` or `--sun`, never `--red`. Cream reaches at least 5.8 to 1 on every field. In the light Classic palette, `--sun` on `--field` reaches only 4.4 to 1, so keep it for large text and shapes there.

### Meaning without color

Color never carries meaning alone. Add a label, a pattern, a symbol or a different line style, so that the page works for a reader who cannot tell the colors apart and on a black-and-white print. To test a page, print the preview in gray and ask which answer is right, which item is selected and which line is which.

## Type and spacing

| Text | Size | Family |
| --- | --- | --- |
| Page title (h1) | 2.7 to 3.5 rem, and about 2.5 to 3.2 rem on a phone | Serif |
| Section heading (h2) | 1.85 to 2.25 rem | Serif |
| Heading inside a section (h3) | 1.24 times the running text | Sans serif, 600 |
| Lead | 1.14 times the running text | Sans serif |
| Running text | 1.13 rem, and 1.06 rem at 700 pixels and below, with a line height of 1.7 | Sans serif |
| Text in an experiment | 1 rem | Sans serif |
| Result | 0.96 rem | Sans serif |
| Hint, note and caption | About 0.9 rem | Sans serif |
| Code | 0.9 times the text around it | Monospace |

- These sizes come with the elements. Choose the element for its meaning and let the style sheet set the size.
- A reader can change the typeface and set the text anywhere from 90% to 175%. Set sizes in `rem` or `em`, and never fix the height of a box that holds text.
- Keep essential text at 0.8 rem or larger. Repeat the meaning of small diagram labels in the surrounding text.
- Running text stops at the width in `--measure`, about 75 characters. Experiments, tables, equations and code may use the full column. Do not set your own width on a paragraph.
- Each page has one h1. A section heading is an h2 and a heading inside a section is an h3. Do not skip a level to get a smaller size.
- Use `font-variant-numeric: tabular-nums` for numbers that change or stand in a column.
- Leave space around a thing to show that it is separate. Use a border only when space is not enough. Put more space above a heading than below it, so that it belongs to what follows.
- Headings on the display pages use Young Serif, a free font stored in `src/fonts` with its license. It gives way when a reader chooses another typeface. Keep it to these pages and the ones that open on a color field. Do not add another font without a reason that a reader would notice.

## Layout

| Part | Rule |
| --- | --- |
| Column | A lesson column is at most 900 pixels wide, beside a contents list. Below 960 pixels the list moves behind the menu button. |
| Narrow screens | The shared rules change at 960 and 700 pixels. Prefer these two before you add another width. |
| Smallest screen | Everything works at 360 pixels without scrolling the page sideways. A wide table scrolls inside its own box. |
| Header | It stays at the top. A link to a section must not land beneath it, which `scroll-margin-top` prevents. |
| Panel of Browse and Search | It opens at the top of the window, in the place of the control that opened it. The field comes first, then the formats, then the subjects beside the results. The best match has a tinted field of its own, and only there does a title grow. Below 48 rem the subjects become a row, and below 700 pixels the panel fills the screen. The width counts in rem, so large text brings the narrow layout too. |
| Settings | The choices stand beside a sample of text that stays in view. Below 44 rem the sample moves above them. With large text or on a short window it scrolls away. |
| Footer | A field in the accent color across the whole window, and a quiet dark one in the dark themes. Four short columns stand beside one sentence and two buttons. Below 960 pixels the columns move under the sentence, and at 700 pixels they become two. |
| Corners | About 13 pixels on an experiment or a card, and 6 to 9 on what stands inside it |
| Shadow | None on a quiet page, except on a dialog, on the selected part of a switch and as the soft lower edge of a card on a page that opens on a color field |
| Order | The order on a phone is the order in the source. Do not use CSS to move a result above the control that changes it. |

## Components

Reuse these before you write new rules. If you need new rules, add them to `style.css` under a selector used by your page alone, such as `[data-page="light"] .lab`.

| Component | Markup | Use |
| --- | --- | --- |
| Lead | `<p class="lead">` | The opening question. One for each page. |
| Before you start | `<p class="note">` in the overview | What the lesson assumes and what is invented |
| Experiment | `<div class="lab pad">` with an h3 | Anything the reader operates |
| Choice buttons | `bank` helper in a `<div class="bank">` | A few named options |
| Slider | `sliders` or `range` helper | A quantity that varies smoothly |
| Drawing or plot | `<svg class="plot" role="img" aria-label="…">` | A picture that changes with the controls |
| Result | `<div class="valueBox" role="status">` | The answer an experiment gives, in words and numbers |
| Hint | `<p class="guide">` | What to try or notice |
| Fine print in an experiment | `<p class="note">` | What a model leaves out |
| Buttons | `primary` and `secondary` classes | One primary action in each experiment |
| Two columns | `<div class="grid2">` | Controls side by side. They stack on a phone. |
| Browse and Search | `finderBar` in the header, `openFinder` elsewhere | The one filled, rounded control outside a page. Use it only to open the panel. |
| Wide table | `<div class="tableView" tabindex="0" role="region" aria-label="…">` | Any table that could be wider than a phone |
| Question with an answer | A line beginning with `?` | A checkpoint the reader opens |
| Outside image | `<figure class="evidence">` with an `img` and a `figcaption` | A photograph or record, with its credit and license |
| Timeline | Neighboring lines beginning with `@`, as in `@ 13 April, 21:08\|An oxygen tank fails.` | A sequence of dated events. Case studies always have one. |
| Code to copy | Three backquotes and a caption | Commands, files and what a program prints |
| Check and Careful | Lines beginning with `>` and `!` | Tutorials only |
| Status of our own research | `<div class="callout warn">`, or `callout` alone after peer review | The first block of an Exploration |

### Choose a control

| The reader changes | Use | Because |
| --- | --- | --- |
| A quantity, to see how the result follows | Slider | Sweeping through the values shows the relationship. |
| An exact number, or one from their own life | Number field, with the unit in the label | A reader can type 1,347 directly without searching along a scale. |
| One of two to seven named cases | Choice buttons | All cases stay in view. |
| One of many names | Select | It saves space and works with the keyboard. |
| Several independent features | Checkboxes | Each has its own state. |
| A position in a drawing | Dragging, and a slider or arrow keys that do the same | Dragging alone shuts out many readers. |

Use no more than about four controls at once. If a model has more, fix the others, say what they are fixed at, or divide the experiment into two.

### The parts of an experiment

Put the parts in this order, so that every experiment reads the same way from top to bottom.

1. **Title** (h3), a short phrase that names what the reader changes or finds.
2. **Hint** (`guide`), which asks for a prediction and says what to move first.
3. **Controls**, with the most important one first.
4. **Drawing**, if it shows something the numbers do not.
5. **Result** (`valueBox`), one or two full sentences.
6. **Fine print** (`note`), which says what the model leaves out.

```html
<div class="lab pad"><h3>Change the angle of the Sun</h3><p class="guide">The Sun climbs from 30° to 60°. Will the shadow become half as long? Decide, then move the slider.</p><div id="shadowsAngle"></div><div class="valueBox" id="shadowsRead" role="status">At 30° the shadow is about 3.46 m long, longer than the post.</div><p class="note">The post is 2 m tall. The ground is level and the Sun is treated as a point.</p></div>
```

The [working script](DESIGN.md#interactive-components) updates this example. At 60° the shadow measures about 1.15 m, one third of its original length. Keep the result close enough to the control that a reader on a phone can see the answer change.

### The states of a component

Check every state before you call a component finished.

| State | What the reader sees |
| --- | --- |
| At rest | A useful example, already worked out. Never an empty box. |
| Pointed at or focused | A change of border or color, and the focus ring of the site. Do not remove the outline. |
| Selected | Use the native checked or selected state for a form control and `aria-pressed="true"` for a pressed toggle button. Give a visible cue such as a check mark or a thicker border. |
| Extreme | A sensible result at both ends of every range |
| Not possible | A sentence that says what to change, in place of `NaN` or a broken drawing |
| Working | For anything longer than a second, words that say what is happening and a way to stop it |
| Without JavaScript | The surrounding text still explains the idea. |

## Drawings

- Show one relationship in each drawing. Leave out decoration.
- Use `--ink` for structure, `--red` for the quantity being discussed and `--neg` for the one it is compared with. Use `--muted` and `--line` for the background.
- Label parts on the drawing when there is room. A legend makes the reader look back and forth.
- State the scale, or say that the drawing is not to scale. If a drawing changes scale as a control moves, say so beside it.
- Give every plot axis names, units and a sentence that says what it shows. Give the svg an accessible name.
- Start the scale of a bar at zero. If a line plot does not start at zero, make sure the numbers on the axis say so.

### Lettering that survives a phone

Most drawings are 620 units wide and shrink with the column. On a phone of 360 pixels, about 295 pixels remain inside an experiment. Lettering of 16 units then appears less than 8 pixels tall, which is too small to read.

- Estimate the displayed size by multiplying the type size by the displayed width and dividing by the viewBox width. At 295 pixels, 21 × 295 / 620 gives about 10 pixels. To reach 11 pixels there, round 11 × 620 / 295 up to **24 units**.
- The shared rule for `.lab .plot.xp text` sets 21 units on screens up to 520 pixels wide. Check the actual drawing. If labels are too small, enlarge them, narrow the viewBox around the subject or put the labels in ordinary text.
- Larger letters take more room. Draw the labels at the larger size first and check that none collide or leave the picture.
- Repeat any essential reading in ordinary text that grows with the reader’s settings. A plot of two curves might say “Both reach 12 m at 3 s. After that, the cart moves ahead.”

## Motion

Movement draws the eye before anything else on the page, so it has to earn its place. Use it to show a change over time, a cause and its effect or the way from one view to the next.

| Page | What may move | What starts it |
| --- | --- | --- |
| Lesson, tutorial, case study, glossary entry | A simulation or an animation inside an experiment | A control that the reader presses. Give it a way to stop. |
| Simulation in the Laboratory | The model itself | A Start button, with Pause in the same place |
| Library and Tests | Nothing beyond a change of color or border | Pointing or focus |
| The opening of Welcome | A tour through seven scales, an orbit and a field of stars | It starts by itself. One button stops all of it. |
| The rest of Welcome, About, and the poster of Lesson Paths | Scenes tied to scrolling, and a short arrival that ends by itself | The reader’s scrolling, or the first view of a block |

- On the display pages the reader’s scrolling moves the pictures, forward and backward. Nothing there flashes or makes a sound, and nothing loops except the opening of Welcome. That opening rests when it is out of view, holds still while the reader points at its question, and always shows its pause button.
- On the Welcome page the featured lessons and the row Newly updated change only when the reader moves them, and the cannon fires only when the reader asks.
- Keep a change of state to about 0.2 to 0.5 seconds. The petals that open on a poster take about 1.5 seconds each, which is the longest an arrival should last.
- Animate position, rotation and opacity. Animating the size of a box moves the text around it.
- Nothing flashes more than three times in a second, anywhere on the site.

### Pages at rest

Start with a readable page that does not move. Keep the text and links in their reading order when a picture changes on scroll. On a narrow screen, keep the main subject of a scrolling picture above the text.

Honor the device preference and the reader’s own setting. In CSS, put movement under `body:not(.lessMotion)`. In a script, call `reduceMotion()` from `shared.js`. Both know about the device and the gear. A media query alone misses a reader who used either switch.

A reader whose device asks for less motion can still allow it for this site, in the gear or with the button at the top of About. The setting is then `full`. Do not add `prefers-reduced-motion:no-preference` to a rule, because it would ignore that choice. One rule in `style.css` stops all movement on such a device until `shared.js` has run.

```css
@media screen{
 body:not(.lessMotion) .petal{animation:open 1.2s backwards}
}
```

With less motion, every moving picture has a still result that teaches the same thing. On About the pictures still follow the scroll, but they fade from one to the next, and nothing slides, turns or grows. The zoom becomes a row of still pictures beside their explanations. The same stills serve the printed page.

## Access

These are requirements, not refinements. A page that fails one of them is not finished.

- Everything works with a keyboard alone, in a sensible order, and the focused control is visible.
- Every input has a label. Give a changing answer a `role="status"` or `aria-live` region before the first change. For rapid updates, let the picture change continuously and announce the settled result once.
- Check [contrast](#contrast) against the actual background. Use 4.5 to 1 for ordinary text and 3 to 1 for large text and meaningful parts of drawings and controls.
- Color, position, sound and movement never carry meaning alone.
- Give a teaching SVG or canvas `role="img"` and an accessible name. Write [alt text](#caption-and-alt-text) for an image. Hide decoration with `aria-hidden="true"` or an empty `alt` on an image. Keep interactive controls outside any element marked as an image.
- A control is at least 24 pixels in each direction, and preferably 38 or more.
- The page makes sense at 360 pixels wide, with text at 175%, in both themes and on paper.
- Sound and video have a written equivalent beside them.

### Test the settings

1. **Keyboard.** Tab to the first control. Change it, read the result and return with Shift+Tab. Open and dismiss a dialog. Focus should return to the button that opened it.
2. **Screen reader.** Listen to one complete prediction and answer. For the shadow example, you should hear the control name, its angle and a result in meters. Check that the result is announced once and focus stays on the slider.
3. **Small screen.** At 360 pixels wide and 175% text size, try both themes. Read every label, reach both ends of a wide table and check that the whole page stays within the screen.
4. **Preferences.** Try Parchment, Ocean and Monochrome, and the Midnight theme. Check the selected answer without color. Turn on Higher contrast, Underline links, Extra word and letter spacing and Reduce motion together. Press Restore defaults, then Undo restore. Both must leave saved lessons, test records and tutorial progress alone.
5. **First moment.** Choose Dark and reload. The page must be dark from the first moment, without a white flash. Choose Midnight, press the sun in the header and then the moon. Midnight should return.

## Before and after

One passage shows most of the rules at work.

> **How Does Leverage Work?** Leverage is a hugely important concept in finance. Basically, it’s the use of debt to amplify returns — investors can obviously make much more money this way; however, losses are also amplified. Try the simulator below!

The heading is a question. The passage praises the topic, uses *obviously*, and never shows a case. *Amplify* hides the mechanism, and the last sentence gives the reader nothing to look for.

> **Gains and losses on borrowed money** Mara buys a flat for 200,000 euros. She pays 40,000 herself and borrows the rest. A year later the flat is worth 220,000. The price rose by 10%, but Mara’s own 40,000 has become 60,000, a gain of 50% before interest. Borrowing to enlarge a result in this way is called **leverage**. Now suppose the price falls by 10% instead. Predict what is left of her 40,000, then move the slider.

The second version is longer. It has a person, numbers that the reader can check, a term that arrives after its meaning, and a prediction that will surprise.

## Final read

Use the checks that fit the change. A new or expanded page also has to meet [the quality bar](#the-quality-bar), including the review requirements for its selected label. For a new page, make separate passes so that a spelling correction does not distract you from a missing idea.

1. **Ear.** Read it aloud. Mark each place where you stumble or run out of breath.
2. **Skim.** Read only the title, the headings and the names of the experiments. They should tell the story of the page.
3. **Terms.** Look for the first place the reader needs each idea, even in a caption, control or answer. Read up to that point with the glossary closed. Can you explain it?
4. **Numbers.** Check units, rounding and whether each figure says where it comes from. Follow every citation to its entry and compare the two.
5. **Links.** Read the link texts alone. Each should say where it leads.
6. **Look.** Open the page at 360 pixels in the dark theme, then at full width with Parchment and text at 175%.
7. **Hands.** Put the mouse away and work every experiment with the keyboard.

Finish with the [acceptance checks](DESIGN.md#acceptance-checks) for the kind of change you made.

## Readable code

All code must be completely human readable, including short examples and generated output. Use consistent indentation, meaningful names, visible block boundaries and one logical step per line. Break long expressions, selectors and markup at natural boundaries. Give repeated values and independent tasks names. Keep mathematical symbols when the nearby explanation defines them.

Explain nonobvious decisions, units, invariants and failure cases where they matter. Remove dead branches and stale comments. Never compress or disguise code to save space. Run the language formatter where available, then read the result. Check that a newcomer can follow a normal example and a boundary case by hand.
