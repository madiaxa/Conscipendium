# Conscipendium design document

This document explains how Conscipendium teaches and how the site is put together. Read it before you write a page, revise one or change a shared file. It was last checked against version 0.1.0. [INTRODUCTION.md](INTRODUCTION.md) is the place to start, and its companion, [STYLE.md](STYLE.md), covers wording, numbers, colors, components and layout.

Conscipendium is a static collection of interactive lessons, tutorials and case studies. A reader can browse by subject, filter by time, search every section and work through a page without signing in. Anyone with this folder can build another edition. Editing your copy has no effect on another reader’s copy.

For a first lesson, [plan the final problem](#from-an-idea-to-a-finished-page), [create the files](#add-a-lesson) and [check the result](#acceptance-checks). For a small correction, go straight to [After every change](#after-every-change).

**How to read a rule.** *Must*, *required* and *never* mark requirements. *Aim for*, *about* and *prefer* leave room for judgment. A number in a worked example belongs to that example. [What the checks catch](#what-the-checks-catch) separates errors that stop a command, warnings to investigate and decisions that need a reader.

| Part | What it settles |
| --- | --- |
| [1. Purpose](#part-1-purpose) | Whom the site serves, what comes first when aims conflict, and which kind of page to make |
| [2. Teaching](#part-2-teaching) | How to plan, write, support and revise a page |
| [3. Kinds of pages](#part-3-kinds-of-pages) | What a tutorial, a case study, a glossary entry and a test question each need |
| [4. The site](#part-4-the-site) | What each page of the site is for, and how a reader moves between them |
| [5. Building](#part-5-building) | Files, commands, formats, helpers and checks |

| To do this | Read |
| --- | --- |
| Decide whether to expand or divide a lesson | [Depth and lesson boundaries](#depth-and-lesson-boundaries) and [chapter wording](STYLE.md#writing-for-every-depth) |
| Connect a skill to its lesson and practice | [Learning routes](#learning-routes) |
| Start a new lesson | [From an idea to a finished page](#from-an-idea-to-a-finished-page), then [The shape of a lesson](#the-shape-of-a-lesson) |
| Decide between a lesson and something else | [Choose the kind of page](#choose-the-kind-of-page) |
| Shorten or clarify an existing page | [Revise without losing the reader](#revise-without-losing-the-reader) |
| Help a reader who is lost | [When a reader gets lost](#when-a-reader-gets-lost) |
| Plan something the reader operates | [Design an experiment](#design-an-experiment) |
| Plan or extend a series, such as the one for the California Bar exam | [Plan a series of lessons](#plan-a-series-of-lessons) |
| Write step-by-step instructions | [Add a tutorial](#add-a-tutorial) |
| Show an idea at work in a real event | [Add a case study](#add-a-case-study) |
| Make sure that a page covers its own subject | [Required parts of a subject](#required-parts-of-a-subject) and [the scope file](#the-scope-file) |
| Choose Preprint, Attested or Verified | [Select a review status](#select-a-review-status) |
| See how far a page is from the standard | [The quality bar](STYLE.md#the-quality-bar) and [the repair list](#the-repair-list) |
| Use a photograph, a map or a scan | [Outside images](#outside-images) |
| Define a term for search and review | [Add a glossary entry](#add-a-glossary-entry) |
| Add research of our own | [Add to Conscipendium’s Exploration](#add-to-conscipendiums-exploration) |
| Write a test question | [Questions for the Tests page](#questions-for-the-tests-page) |
| Show readers where a page leads | [Lesson Paths](#lesson-paths) |
| Add a simulation | [Laboratory](#topics-and-simulations) |
| Add an independent problem | [Projects and comparisons](#projects-and-comparisons) |
| Connect a page to the rest of the collection | [Browsing and content relationships](#browsing-and-content-relationships) and [Lesson Paths](#lesson-paths) |
| Change the header, the Welcome page or another shared part | [How the site is laid out](#how-the-site-is-laid-out) |
| Look up a file, a field or a helper | [Files](#where-things-live), [catalog fields](#describe-a-page-in-the-catalog), [article grammar](#article-grammar) and [scripts](#interactive-components) |
| Record a revision or interpret a warning | [Dates and times](#dates-and-times) and [What the checks catch](#what-the-checks-catch) |
| Finish | [Acceptance checks](#acceptance-checks) |

# Part 1. Purpose

## Publication gates for new or materially revised pages

A passing script is necessary, never sufficient. Authors must perform the following checks on the exact revision proposed for sharing. Record unresolved items in the handoff; do not silently treat them as satisfied. A private Preprint may contain acknowledged unfinished work; the public release must not. These requirements supplement the numeric quality table rather than lowering or replacing its existing floors.

1. **Scope and prerequisite audit.** Map each promised ability and every required topic to a specific section, worked derivation or example, and assessment. Declare prerequisites at the beginning; define additional symbols and technical terms before use. A long survey should name its undergraduate breadth and remaining specialist gaps, not promise mastery by mere reading. Compare coverage against at least three relevant authoritative curricula or reference works. A combined lesson must be independently readable, with duplicate explanations reconciled and inherited examples, links, figures and assumptions rechecked.
2. **Evidence audit.** For each empirical, historical, controversial or high-consequence claim, record the exact source location, date or edition, units and qualification. Confirm that cited evidence actually supports the wording. Independently corroborate central empirical claims; two accounts using the same record are not independent. Distinguish observations, estimates, model outputs, illustrative numbers and later revisions. Never fill a gap with a fabricated measurement or citation. Sources must be accessible to the author and preferably to the reader; do not claim to have read inaccessible text.
3. **Mathematical audit.** State domains, quantifiers, conventions, dimensions, regularity and boundary conditions. Derive central results forward from stated assumptions. Check at least one independent limiting case, one counterexample and an independently calculated representative numeric case. Report numerical precision honestly. Every exercise key must be recalculated without relying on the example it assesses. Original conjectures, simulations and formalization drafts must not be labeled proofs. If a proof is claimed machine-checked, record its actual tool/version, exact input, output and absence of unproved placeholders.
4. **Code and interactive audit.** Supply complete runnable examples with dependencies, language or engine versions, inputs and expected outputs. Execute each distinct complete example in a clean environment; mark fragments and expected failures as such. If the required tool is missing, mark execution pending rather than inventing success. Verify default values, reset, valid extremes, singularities and invalid inputs against independent calculations. Keep a text equivalent and an offline solution. A blocked or failed check cannot be waived by a polished screenshot.
5. **Accessibility audit.** Test keyboard-only navigation, visible focus, meaningful labels, announced results without repeated focus movement, readable mathematical descriptions, reduced motion, 200% zoom and 320 CSS-pixel reflow without losing essential content. Text and controls must meet WCAG 2.2 AA contrast requirements; do not encode information by color alone. Provide captions, alt text and table equivalents where figures carry data. Check light and dark themes and representative assistive technology. Report untested combinations explicitly.
6. **Review and edition integrity.** A self-check is not independent review. A reviewer checks central claims, derivations, examples, accessibility and assessments against the exact candidate revision. Review status remains manually selected by a developer, with the existing human and AI approval criteria; do not manufacture reviews, identities or signatures. Keep a private handoff checklist or review notes where appropriate, without changing the site's lack of a review database. New pages and material changes remain Preprint until the applicable approvals are actually obtained.
7. **Stop conditions.** A false core claim, unsafe practical activity, missing right to redistribute evidence, unusable accessibility alternative, fabricated source, failed example or unresolved material contradiction blocks publication. The developer records the limitation, fixes the source and repeats affected checks. Existing repair-list exemptions are for development only, not permission to publish a broken page.

## What Conscipendium promises

Conscipendium is for a curious adult or student who meets a subject for the first time and wants to understand it well enough to use it. Three readers are worth keeping in mind.

| Reader | Arrives with | Needs from the page |
| --- | --- | --- |
| **The newcomer** | A question and few of the words | A first idea that they can follow without looking anything up |
| **The returning reader** | Half a memory of an earlier page | A way back to the exact section, and a reminder of what it relied on |
| **The specialist** | The whole subject | Claims that they can check, and limits stated honestly |

Write for the newcomer. Keep the page findable for the returning reader and accurate for the specialist. A sentence that satisfies the specialist and loses the newcomer needs another sentence before it.

The site makes these promises. A change that breaks one of them needs a decision by the project owner.

- **It is open.** No account, no payment and no wall stand between a reader and a page.
- **It is private.** What a reader saves, answers or finishes stays in their own browser. The one button that sends anything away says so beside it, as [Topics and simulations](#when-a-simulation-needs-the-network) explains.
- **It lasts.** Addresses and section ids keep working. The site needs no server program and no outside script, so a copy on a disk still works years later.
- **It shows its evidence.** A reader can see what a claim rests on, what is invented, what is our own unreviewed research and when the page last changed.
- **It lets the reader act.** Every subject offers something to try, not only something to read.
- **It waits.** Nothing hurries the reader, counts their absence or asks them to come back tomorrow.

## Comprehension comes before brevity

A page succeeds when a newcomer who has read it can explain the idea and use it in a case the page did not show. Everything else in this document serves that result. When two aims pull in different directions, settle it in this order.

1. **Correct.** Never simplify a statement until it becomes false. If a simpler version leaves something out, say what it leaves out.
2. **Understandable.** The intended reader can follow every step with only what the page has taught and the skills it said it assumes.
3. **Complete.** Nothing the reader needs in order to understand or use the topic is missing, or available only through a link.
4. **Brief.** Among versions that meet the first three aims equally well, choose the shortest.

Brevity comes last because its cost is hidden. A writer who already understands a subject does not notice a missing step. A newcomer stops there, and often blames themselves. An extra sentence costs a few seconds. A missing one can cost the rest of the lesson.

Two rules follow.

- **Every page has a floor, and no page has a ceiling.** No lesson, tutorial or case study is published below 3,000 words that teach. Attested requires 5,000 and Verified requires 7,200. [The quality bar](STYLE.md#the-quality-bar) gives the other floors. A page under a floor is missing something the reader needs, so add the missing part of the subject and never padding. Do not cut a page to reach a word count. The reading time on a card tells the reader what to expect. It is not a limit.
- **Long is not the same as clear.** A sentence that repeats, praises, hedges or wanders makes the reader work for nothing. Removing it helps comprehension, so remove it.

### What the difference looks like

Here is a short version for a lesson about scale.

> At fixed aspect ratio, A ∝ w². Halving w quarters A.

A reader has to supply the meaning of *aspect ratio*, two letters, a symbol and the step from half to a quarter.

> You have a photo 20 cm wide and 10 cm high. Shrink it to half its width without stretching the picture. Its height halves too. The original covers 20 × 10 = 200 square centimeters. The copy covers 10 × 5 = 50 square centimeters. Four copies fit on the original, two across and two down. Each covers a quarter of the area.

Now the reader can see why both lengths matter. Ask what happens if you cut the original in half down the middle. The width halves again, but the height stays the same. Each piece covers half the area. That difference gives the reader a reason to learn the name for the ratio of width to height.

A longer version could still be worse. “Scaling is a fascinating topic with many important applications” helps the reader decide nothing about the photo. Cut it.

## Choose the kind of page

Ask what the reader will have at the end. That settles the kind of page before you write a word.

| The reader wants to | Make | It ends with | It must have |
| --- | --- | --- | --- |
| Understand why something behaves as it does | A **lesson** | An idea that they can use in a new case | A question, experiments, a transfer problem and a place on a Lesson Path |
| Do or make something | A **tutorial** | A finished object or a working result | Numbered steps, a check for each risky step and an honest time. Photographs are encouraged. |
| See where an idea mattered | A **case study** | A judgment about one real event | A timeline, real numbers, open questions and, for a real event or product, at least two outside images |
| Recall what a word means | A **glossary entry** | A definition that they can apply | A drawing or an experiment, an example and a likely mistake |
| Solve an open problem independently | A **project** | A result a second person can check | A brief, relevant tools and background, constraints, a rubric, an optional worked approach and another question |
| Play with a system, with no lesson to finish | A **simulation** in the Laboratory | A feeling for how it responds | A goal to try, a result in words and a link to the lesson behind it |
| Find out what stayed with them | **Test questions** | A score with reasons | An explanation for every answer |

- If a tutorial keeps stopping to explain, move the explanation into a lesson and link to it.
- If a lesson has no question that a newcomer would ask, it may be a glossary entry.
- If an experiment is worth returning to after the lesson is understood, it may also deserve a place among the simulations.
- If you have found out something yourself, it goes into [Conscipendium’s Exploration](#add-to-conscipendiums-exploration) at the end of a lesson, not into the lesson itself.
- If two kinds fit, choose the one whose [required parts](#required-parts-of-a-subject) you can cover completely.

# Part 2. Teaching

## From an idea to a finished page

Work in this order. Each stage leaves something on paper, so that a weak idea fails early, while it is cheap to change.

| Stage | What you do | What you have at the end | Go on when |
| --- | --- | --- | --- |
| 1. Aim | Write one sentence: “After this page the reader can …” Use a verb that you could watch, such as *predict*, *sort* or *work out*. | One outcome | You could see whether a reader had reached it. |
| 2. Final problem | Write a new problem that tests the outcome, with its full answer. | A transfer problem | It needs a choice of method, not only a calculation. |
| 3. Ideas | List every idea that the answer uses, in the order in which each needs the last. | An ordered list of ideas | Each link follows from the one before, or from a skill you will name at the top. |
| 4. Scope | Compare three serious treatments of the subject and write the [scope file](#the-scope-file). | A place for every required part | A stranger who knows only the title would find what they expect. |
| 5. Sources | Find the strong source behind each claim. Give each work a short name for its citations. | A list of claims with passages | No claim rests on memory, and the page meets its [minimum](STYLE.md#citations). |
| 6. Mistakes | For each idea, write what a sensible newcomer would wrongly expect. | One likely mistake for each idea | You know what the experiment has to reveal. |
| 7. Experiments | Begin with the one or two that carry the hardest ideas. Sketch them on paper. | A question, controls and a surprise for each | You can say what a reader learns that a drawing would not show. |
| 8. Draft | Write the sections. Begin with the first idea and leave the opening until last. | A complete draft | You can read it aloud without explaining anything. |
| 9. First use | [Review the first use of each idea](#review-the-first-use-of-each-idea). | A list of gaps, repaired | Every term is explained before it is needed. |
| 10. Questions | Write the test questions from the ideas and the mistakes. | Fair questions with reasons | A specialist could answer them without the page. |
| 11. Review | Run the [acceptance checks](#acceptance-checks). For promotion, arrange [independent review](STYLE.md#a-second-reader). | A developer selects the supported label. | Every blocking defect is fixed and retested. |
| 12. Finish | Stamp the finished page, build, run `quality.py` on it, then work through the [acceptance checks](#acceptance-checks). | A page and a note of what was not tested | The page meets the bar, and each relevant check has a result or a stated gap. |

A long list at stage 3 is a reason to look for a second outcome. Split the lesson if each outcome gives the reader something useful on its own. Keep a long chain together when the last step needs the whole argument.

### A worked lesson plan

Suppose you want a reader to decide when a shadow can tell them the height of a tree. All the following measurements are invented.

| Stage | What goes on the page |
| --- | --- |
| Outcome | Decide which measurements can be compared and use them to find an unknown height. |
| Worked case | At the same time on level ground, an upright 2 m post casts a 3 m shadow. A 4 m post casts a 6 m shadow. Show the two triangles and explain why their sides grow together. |
| Prediction | If the Sun climbs higher, can you keep using the old ratio? Let the reader move the Sun while the post stays fixed. |
| Transfer problem | On the same level ground, a vertical tree now casts a 12 m shadow. The same 2 m post nearby cast a 3 m shadow in the morning and casts a 2 m shadow now. How tall is the tree? |
| Answer | Use the current shadow. The tree’s shadow is six times the post’s, so the tree is six times as tall, or 12 m. The morning measurement would give 8 m. It describes a different angle. |

A reader who answers “12 m” might have copied the length of the shadow. Ask which measurement they discarded and why. If they cannot say, revisit the two triangles before adding another calculation.

## The shape of a lesson

A lesson teaches what something is and why it behaves as it does. Readers learn where to look because lessons follow the same order.

1. **A question.** The lead presents a concrete puzzle within a few sentences. The reader can picture it and does not yet know the answer.
2. **What the reader will be able to do, and what they need first.** Name one observable outcome. State the small set of skills the lesson assumes, and link to a page that teaches them. Say which people, places and figures are invented.
3. **The first idea.** Explain the mechanism in familiar words before you name it.
4. **A prediction, then an experiment.** Ask the reader to commit to an answer before they touch a control. Say what changes and what stays fixed. Afterward, explain the result, including the tempting mistake.
5. **The general rule.** Derive the relationship. Define every variable, state units and work a small case by hand. Include a limiting case or a counterexample.
6. **The next idea,** opened by the question the last one left. Repeat steps 3 to 5.
7. **A transfer problem.** Give a new situation that makes the reader choose a method. The answer explains the first difficult step.
8. **Conscipendium’s Exploration,** if there is one. [Our own research](#add-to-conscipendiums-exploration) stands apart from the rest, behind a warning.
9. **What comes next, then sources.** Name the next lesson when the topic continues.

Write the transfer problem first. It tells you which ideas the lesson has to teach.

Give each section a title that says what it contains, not a question. The question that opens an idea belongs in the first sentence of its section. [STYLE.md](STYLE.md#headings-and-labels) has the rule and examples. `check.py` lists the question headings on pages created since 23 December 2026. It does not fail, because older pages still have some.

### Depth and lesson boundaries

**Cover every topic in as much depth as possible.** Give the reader a route from a first encounter to independent use, including the harder cases. Carry the explanation as far as the evidence and the subject allow. If a difficult result needs its own lesson, teach it there and connect both directions. Keep the explanation needed for the present problem here.

Before drafting, write down the final task and the first unfamiliar step in it. Work backwards. For each important idea, record which section explains it, what the reader will do with it, what mistake is likely and how the reader can check their work. An empty cell in this plan means there is more to write.

1. **Begin with the need.** Give a concrete problem and define the quantities, terms and assumptions it uses. Teach the prerequisite locally or identify the precise earlier section that supplies it.
2. **Show the mechanism.** Explain why the method works. Trace the steps on a small case, including intermediate values, units and signs. In a historical argument, reconstruct the chain from evidence to conclusion and show what the evidence leaves uncertain.
3. **Vary the conditions.** Test a prediction, show a failure or counterexample, compare a credible alternative and say what makes it better or worse. Include a difficult example where the easy rule breaks.
4. **Require transfer.** Give a new problem that makes the reader choose a method and justify it. Put the reasoning behind a disclosure. Link the exact skill to practice and the next use of the idea.
5. **Follow the difficult branch.** Identify what remains unknown, conditional or beyond the present prerequisites. Give an exact route into the advanced treatment. A link to a paper supports a claim. It cannot replace the derivation the reader came to learn.

#### Choosing the boundary

| What you find during review | What to do |
| --- | --- |
| A short page states facts but a newcomer cannot reproduce the result | Expand the missing explanation, example and check. If the topic is too narrow for the [floors](STYLE.md#the-quality-bar), join it to the lesson it belongs to. |
| A section asks the reader to learn two separate operations | Give each operation a titled section with a stable id. Carry a common example across the boundary. |
| Readers follow different questions through the same model, experiment or proof | Give each destination a named chapter with its own entry point and worked check. Keep one continuous page when this preserves the shared work. |
| A second outcome needs a different starting skill and can be assessed independently | Split it into a linked lesson. Give each lesson its own lead, prerequisites, examples, experiment, transfer task, sources and practice. Put sequential work on the same branch and optional specialties on side branches. |
| A proposed split leaves one page without a meaningful task, or forces readers to keep switching pages to finish one calculation | Keep the calculation together. Use headings, a chapter guide and direct links. |

At **12,000 words**, or whenever readers have to scan more than twenty headings, review the boundaries explicitly. At **20,000 words**, test a second entry point with someone who needs only the later material. The two upper numbers are review prompts, and the decision rests on what the reader can do. The lower number is a rule. A lesson below **3,000 words** is not published. If its subject is too narrow to fill them without repetition, it belongs inside a larger lesson or in the glossary.

For example, *Neural Networks* follows a shared working model from switches to speech. Chapters let a reader inspect model files directly, while the weights, glossary, experiments and saved work stay together. *Optimizing Neural Networks* asks a different question, whether an apparent improvement survives a fair comparison. That warrants its own lesson, requirements and assessment.

#### Publishing a division

- For a chapter guide, add `chapters` to the catalog entry. Each row is `[firstSectionId, title, observableOutcome, checkQuestion, workedAnswer]`. Put the rows in reading order. The last two fields are optional and come together. With them, the chapter ends in a box titled “Check your understanding.” Without them, the chapter has only its entry in the guide. Keep section ids stable. Use [the writing rules](STYLE.md#writing-for-every-depth) for titles and checks.
- For a new page, retain the original address for the first outcome. Keep a signpost at each moved fragment and update incoming references, map choices, skill anchors, question targets, cases, glossary mentions, simulations and review links. Preserve bookmarks and transfer recorded answers by identity. A prior completion must never imply completion of new material.
- Start at the first lesson, the later lesson and an old deep link. Follow each route to its practice and back. Verify that a person who arrives in the middle can begin without searching for a missing definition.

### Divide a lesson into sections, never into sessions

Do not divide a lesson into sessions. A session is a plan for the reader’s time, such as “Session 2 · Structure” or “six sessions of two hours.” Readers decide for themselves when to stop, and they know their day better than an author does. A section is a part of the subject. It tells the reader what they will find there, whenever they arrive.

- Do not number, name or schedule sessions, and do not rename them days, sittings, units or parts. A tutorial may still say that glue needs a night to dry, because the glue sets that time and not the author.
- Do not advise how much to read at once or where to pause. The card already shows the reading time.
- Refer to a section by a link with its title, as in `<a href="#drag">the drag of a wing</a>`. Words such as “the last session” or “Part 3” force the reader to count.
- When a section grows too long, divide it into two sections with titles of their own.
- The optional third field of a section heading puts a topic label above a run of sections in the contents list, such as “First principles.” Use it only when a long list is hard to scan. The label names a topic. It never carries a number or a length of time.

Because readers stop where they like, they may return to any section after a week. Write each one so that it welcomes them back.

1. **Reconnect.** Begin with a sentence that recalls the result this section needs, with a link to where it was taught.
2. **Ask.** State the problem that this section settles.
3. **Teach one main idea.** If you need the word “also” to say what the section is about, it probably holds two.
4. **Try.** Let the reader use the idea in an experiment, a calculation or a checkpoint.
5. **Settle.** End with what the reader can now say or do. The question left over opens the next section.

### Claims and evidence

Use primary evidence for historical and legal claims. Separate testimony, inference and uncertainty. A numerical ranking is not a moral verdict. Link a contested claim to its evidence where the claim appears and explain the link in the sources section. An expert should be able to verify each calculation, and a newcomer should know which earlier idea to revisit.

## Give each unfamiliar idea room to make sense

Write for a reader meeting the subject for the first time. State the small set of skills the lesson assumes. Everything else needed to follow the argument must be taught on the page before the reader has to use it. This applies to ordinary words with technical meanings, symbols, abbreviations, table headings, diagrams, control labels, feedback and answers as well as the body text.

1. **Create a reason to learn the term.** Begin with a decision, a puzzle or an observation the reader can picture. Identify who is involved, what each person knows or controls, and what is still unexplained. In mathematics, give the reader a claim they can test in ordinary language.
2. **Explain the idea in familiar words.** Name it when the reader can see what it refers to. Check the words inside the explanation. If a definition relies on another unfamiliar idea, teach that idea first or use simpler language. Expand an abbreviation and read a symbol aloud in context before relying on it.
3. **Show how it works.** Follow one example through the important steps. Explain why the step is possible and what changes because of it. When roles differ, trace who owns, decides, pays or benefits. When a formula appears, connect each symbol to a quantity or statement the reader already recognizes.
4. **Give the idea as much space as it needs.** A familiar object with a new name may need only a phrase. A relationship among several people, a counterintuitive rule or a new proof technique may need several paragraphs, a diagram and a worked example. Split a crowded passage. Remove terms the reader will never use. Do not replace one dense sentence with a list of equally unfamiliar definitions.
5. **Mark the boundary.** Change one detail and ask whether the conclusion still holds. Distinguish what must happen from what can happen under a particular agreement or assumption. Explain the answer, including the tempting mistake.
6. **Connect the next step.** Say what question remains before changing people, scale, topic or notation. Reuse the same example while it helps. If the setting changes, tell readers what carries over. Recall a term briefly when it returns after a long gap or changes meaning.

For instance, a baker needs money for an oven. The bank asks what it could recover if payments stopped. The baker agrees that the bank may sell the oven under the loan terms if he fails to pay. That pledge makes the oven **collateral**. Selling it could cover part of the unpaid debt. A lender may also approve a loan without a pledge. A reader can now explain what collateral does and why some loans have none.

A glossary entry can support review. A link can take an interested reader deeper. Keep the first explanation of an essential idea in the main reading path. Optional panels may contain additional mathematics once the explanation needed for the next paragraph is complete.

## Help the reader understand and remember

A clear explanation is where understanding begins. Readers can follow every sentence and still be unable to use the idea an hour later. These habits help them make it their own.

- **Ask before you tell.** A reader who has made a prediction reads the explanation to find out whether it was right. Even a wrong guess helps, as long as the page then explains why it was tempting.
- **Go from the particular to the general.** Work one case with real numbers. Work a second that differs in one respect. Then state the rule that covers both. A rule that comes first is only a sentence to memorize.
- **Take the support away step by step.** Solve the first problem completely and give the reason for each step. Leave the last step of the second problem to the reader. Give the third without help.
- **Ask for reasons.** “Why does halving the post’s height halve its shadow at the same Sun angle?” shows more than “How long is the shadow?” A reader can guess a number and still misunderstand the cause.
- **Use an idea again later.** Let a checkpoint ask for something taught several sections earlier. Recalling it strengthens the memory more than reading it again.
- **Say the same thing in two forms.** Pair a formula with a drawing, or a graph with a sentence. Put them side by side, use the same names in both, and say which part of one matches which part of the other.
- **Name the mistake.** Write down what a sensible newcomer would wrongly expect. Show a case where that expectation fails, and then explain what holds instead.
- **Show where the idea ends.** Give an example that looks as if it belongs and does not. Readers learn a boundary from both sides.

### When a reader gets lost

Readers seldom say “this definition came too late.” They describe how it feels. The table connects what they say to the likely cause.

| What the reader says or does | Likely cause | Repair |
| --- | --- | --- |
| “I followed it, but I could not do it myself.” | The page explained and never asked. | Add a problem with the last step left out, then one without help. |
| “Where did that number come from?” | A step was skipped. | Write the missing line and its reason. |
| “What does this have to do with the bakery?” | The example or the topic changed without a bridge. | Say what question remains and what carries over. |
| They repeat your definition word for word. | They have words and no picture. | Ask for an example of their own, and add one that nearly fits. |
| They move every slider and learn nothing. | The experiment has no question. | Ask for a prediction, and say which control to move first. |
| They read one sentence three times. | It holds two new ideas, or a term not yet explained. | Give each idea its own sentence and explain the term before it. |
| They return after a break and start from the beginning. | The section relies on something it does not recall. | Open the section with the result it uses and a link. |

## Design an experiment

An experiment is anything the reader operates. It takes the reader’s time and your work, so it has to teach something that a sentence or a still drawing cannot. Three reasons are good enough.

- **A relationship** is easier to feel than to read. With constant braking deceleration, doubling the starting speed quadruples the braking distance.
- **A prediction** is likely to be wrong, and seeing it fail prepares the reader for the explanation.
- **A decision** has costs on both sides, and the reader has to weigh them.

If none applies, use a drawing, a table or a worked example.

### Plan it on one card

Answer these before you write any code. If you cannot fill in a line, the experiment is not ready.

| Line | Example: the length of a shadow |
| --- | --- |
| **Question** | The Sun climbs from 30° to 60°. Will the shadow become half as long? |
| **Likely wrong answer** | Yes, because the angle doubles. |
| **What the reader changes** | The elevation of the Sun, from 5° to 85° |
| **What stays fixed** | The height of the post and the level ground |
| **What they see** | The post, one ray and the shadow, drawn to one scale |
| **What it says** | The length in meters, and how it compares with the post |
| **The surprise** | At 60° the shadow is a third as long, not half. |
| **What it leaves out** | The Sun is treated as a point, and the ground does not curve. |

### Build it around the prediction

1. **Ask first.** Put the question directly above the controls. Offer choices when a guess in words would be vague.
2. **Start with a familiar case.** The first setting should match the example in the text, so that the reader can check the model before trusting it.
3. **Change one thing.** Make the important control the first one. Tell the reader to leave the others alone at the start.
4. **Answer at once.** The drawing and the result change together, in the same terms.
5. **Say what it means.** Put the number into a sentence and compare it with something. “3.46 m, longer than the post” teaches more than “3.46.”
6. **Explain afterward.** The next paragraph takes up the prediction, says why it was tempting and gives the reason for the result.
7. **Leave a door open.** End with one question that the same controls can answer in another way.

### Keep the model honest

- Say what the model leaves out, in the fine print, whenever a reader might apply it to the real world.
- Say which numbers are invented. Random results need a word about chance, and a way to repeat the run.
- Check the default case against a calculation made in another way. Then check both ends of every range, a zero and an impossible combination.
- Do not tune a constant until the picture looks right. If a real value gives a dull picture, change the scale of the drawing and say so.
- An opponent, a compiler or a simulator that covers only part of the real thing must say which part. A reader who meets the missing part should get a sentence, not a wrong answer.

[STYLE.md](STYLE.md#the-parts-of-an-experiment) gives the markup, the order of the parts and the choice of controls.

## Cite strong sources

Readers use a lesson to decide what is true, and most lessons have had no independent expert review. Good citations let a reader do part of that review. They also protect the author, because a claim that cannot be found in any strong source is often wrong.

Use the [source minimums and criteria in STYLE.md](STYLE.md#citations) for new and expanded pages. A lesson needs at least 20 works, 14 of them strong. A case study needs 25, 18 of them strong and 5 of them primary. A tutorial needs 12, 8 of them strong. A tutorial that advises on health, law, money or safety needs as many as a lesson. Count works, then check the support for each claim. A page with many historical, medical or legal claims needs more.

1. **List the claims that need support** while you draft: numbers that somebody measured, dates, quotations, credited theorems and inventions, health, money and safety advice, and everything that surprised you.
2. **Look for the origin.** A wiki article or a news report is a good place to begin. Follow its references to the paper, the book or the record, and cite that.
3. **Open it and find the statement.** Check the number, the unit, the conditions and the date. If you can only read the summary, claim only what the summary says. If you cannot open it, do not cite it as if you had.
4. **Look for disagreement.** Search for a later correction, a retraction or a critic. If experts differ, cite both sides and say what they differ about.
5. **Cite the claim where it stands** with a [numbered citation](#numbered-citations), and describe the work once in `# sources` with the claim it supports.
6. **Keep the explanation complete.** A citation shows where an idea comes from. It never replaces a step the reader needs.

If a claim has no strong source, weaken it to what you can show, say openly that it is unconfirmed, or leave it out. Unless a page is on [the repair list](#the-repair-list), `check.py` stops when its numbered list is below the minimum. It does not count wikis, forums, blogs or news sites as strong. It cannot tell whether a source is good or supports the sentence, so that part is yours.

## Review the first use of each idea

Read the draft in order with the glossary closed, including the first screen of each activity. Mark the earliest place a newcomer might ask “What does that mean?”, “Who does that?”, “Why would they?” or “How did we get here?” Check that each answer comes before the next step depends on it. A question may deliberately invite a prediction, but the reader must have enough information to attempt it.

Ask a reader to explain one central idea in their own words, apply it when one detail changes, and justify the next step. If they can repeat a definition but cannot use it, return to the first confusing passage and add the missing connection. If no reader is available, write out the expected explanation and compare it with the words on the page. Record which kind of review you performed.

## Revise without losing the reader

Use this method when a page is hard to follow, too long, or both. Its purpose is to make the page clearer. A shorter page is a common result and is never the test.

1. **List what the page teaches.** Before you change anything, write down every idea, definition, formula, worked example, warning, assumption and source on the page. Mark the ones the reader needs for a later step, for the final problem, for a test question or for safety. This is the list you check at the end.
2. **Read as a newcomer and mark the stops.** Mark each place where a reader would ask what a word means, who is acting, why a step is allowed or how a number appeared. Fix these first. Most of them need words added.
3. **Ask what each paragraph does.** It should pose a question, explain, show an example, warn, or connect to what follows. If you cannot say which, rewrite it or remove it.
4. **Cut what does no work.** Use the table below.
5. **Reorder before you delete.** A passage often seems unnecessary because it stands in the wrong place. Move an explanation to just before its first use, and see whether the repetition disappears by itself.
6. **Compare with your list.** Every marked item must still be on the page, in the main text, before it is needed. If something is gone, put it back.
7. **Check what depends on the text.** Test questions, links from other pages, search terms, labels in the experiments and worked answers may refer to a passage you changed. Keep section IDs the same.

| Safe to remove or combine | Keep, even when it adds length |
| --- | --- |
| Praise for the topic, and announcements of what is about to be said | The question or problem that gives the reader a reason to continue |
| A second statement of the same point in the same place | A short reminder when a term returns after a long gap |
| Several examples that show exactly the same thing | An example with a different result, a limit or an exception |
| Terms, names and dates the page never uses again | The definition of every term, symbol and unit the page does use |
| Hedging that does not say what is uncertain | A plain statement of what is uncertain, and why |
| Long phrases with a short equivalent | The step between two lines of a calculation |
| A detour that suits a different lesson. Link to it, or move it. | Warnings, assumptions and the limits of a model |

If you are not sure whether a reader needs a passage, keep it and make it clearer.

A page can be easier to read without being shorter. Divide a long section under headings that name what each part contains. Turn a run of comparisons into a table. Put optional mathematics in a panel that opens, as long as the next paragraph makes sense without it. Replace a paragraph that describes a shape with a drawing.

# Part 3. Kinds of pages

A lesson follows [the shape of a lesson](#the-shape-of-a-lesson). This part covers the other kinds of pages, and the questions that test all of them.

## Add a tutorial

A lesson teaches what something is and why it behaves as it does. A tutorial gives the steps for doing something and says how to tell that each step worked. Choose by asking what the reader will have at the end. Understanding calls for a lesson. A finished object calls for a tutorial. If a step needs a long explanation, put the explanation in a lesson and link to it.

```sh
python3 -B src/build/new_lesson.py sundial "Read the Time from a Shadow" atmosphere --tutorial --after optics
```

Tutorials live in the `tutorials` array of `src/meta/catalog.json` and use the same `.txt`, `.js` and `.svg` files as lessons. They appear on the Tutorials tab, in search and under each of their subjects. Give each tutorial one stop on a Lesson Path. Tutorials have no test of their own. An entry needs every lesson field and these as well.

| Field | Contents |
| --- | --- |
| `result` | One sentence saying what the reader will have at the end |
| `time` | An honest estimate of the whole job, including waiting |
| `needs` | A list of what to have ready |
| `fills` | Optional. Names and starting values for settings, such as `{"disk":"nvme0n1"}` |

Tutorials add three line prefixes, `+ `, `> ` and `! `, and can substitute values from `fills`. Lessons and case studies also support fenced code. A tutorial needs at least three numbered steps and three explicit `> ` checks of results. Every irreversible action needs a warning and a way to verify the target before proceeding.

````text
+ find-disk|Find the disk
! Check the device name before you use it in a later step. Choosing the wrong disk could erase another drive.
List the device and its partitions with <code>lsblk</code>. The <code>-o</code> option selects the name, size and model columns.
```sh|In the Linux terminal
lsblk -o NAME,SIZE,MODEL /dev/{{disk}}
```
> Compare the model and size with your notes before continuing.
````

The builder supplies the labels **Careful** and **Check**. Write only the message after each prefix.

- A line starting with `+` is a numbered step with an ID and a title, and gets a box the reader can tick. Keep the ID when you reword the title, because ticks are stored by ID. The numbers follow the visible steps, so refer to a step by a link to `#step-find-disk` and never by its number.
- Three backquotes open and close a block. After them write `sh` for commands, `file` for the contents of a file or `out` for what a program prints, then a vertical bar and a caption. The caption says who runs the command and where. Write the contents normally. The builder escapes them. Every kind except `out` gets a Copy button. Add `#name` after the kind to give the block an ID.
- `{{disk}}` shows a value from `fills`. In the tutorial’s script, `fill('disk', value)` changes every copy on the page, including the text that Copy places on the clipboard. Check the value before you call it.
- For steps that differ between readers, wrap the lines in `<div data-when="os:windows">` and `</div>`, each on a line of its own. `when('os','windows')` shows the matching blocks and hides the others. Without JavaScript all of them are visible, so captions must say which case they serve.

### Editing standard for tutorials

Read “How to” in front of the title. The two must make one phrase, as in “How to *Make a Sundial*.” [Tutorial titles](STYLE.md#tutorial-titles) has the rule, and `check.py` lists titles that begin in another way.

1. Test every command and every line of code. Record the version and the date in the sources section. If a step could not be tested, say so there.
2. One step is one action with one result. Give a check wherever a reader could go on without noticing a failure.
3. Put a warning before the command it concerns. Name exactly what would be lost.
4. Say what each command does in ordinary words. Explain an option the first time it appears.
5. Give one recommended path. Offer another only when readers truly differ, and say who should choose it.
6. End with how to maintain or undo the result, and with the faults a reader is most likely to meet.
7. Use photographs where they help, above all for the finished result, a part that is hard to name and a common mistake. [Outside images](#outside-images) has the rules.
8. Commands, prices and services change. Look at the primary documentation again whenever you revise.

## Add a case study

A lesson teaches an idea that works in many places. A case study follows one real event, machine, language or decision closely enough to see the idea at work there. It supports a lesson and does not replace it.

**The case comes first and the lesson second.** A case study is the full account of what its title names. A reader who has no interest in the lesson must still find there everything a good reference work would tell them. The first version of the page about the tornadoes of December 2021 covered warnings and lead time and left out the weather, because its author started from the lesson and took from the event only what fitted. Start from the event. Cover its [required parts](#required-parts-of-a-subject), and then show which ideas from the lessons were at work.

Choose a case that a lesson makes easier to understand, and that makes the lesson easier to remember. A good case has a decision or a surprise in it, and records that others can check. The question to ask is whether the idea did real work there. If the case only mentions the idea, choose another.

Start one with this command. It names the lesson sections that the case uses, main lesson first.

```sh
python3 -B src/build/new_lesson.py shadow-of-the-earth "The Shadow That Measured the Earth" mathematics --case geometry#triangleproof timekeeping#sky
```

This creates a draft. It does not add questions or change the test topic. Before checking the case, replace the example, add the [questions](#questions) and stamp the page.

### Required parts of a subject

A case study chooses the row that fits its subject and covers **every** part in it. `quality.py` reads this table. A lesson uses the last row.

| Kind | Use it for | Parts that the page must cover |
| --- | --- | --- |
| `natural-event` | A storm, an earthquake, an eruption, a flood or an epidemic | `setting` conditions beforehand, `mechanism` the physical or biological cause, `chronology` how it unfolded, `measurements` strength, size and how they were measured, `places` the course through each main place, `forecast` prediction and warning, `harm` people, buildings and nature, `response` rescue and recovery, `context` comparison with similar events, `open` what is disputed or unknown |
| `failure` | An accident, a crash or a rescue | `system` what it was and how it worked, `setting` the state beforehand, `chronology` how it unfolded, `mechanism` the chain of causes, `measurements` the recorded data, `decisions` what people knew and chose, `harm` the losses, `investigation` who examined it and how, `aftermath` what changed, `open` what is disputed or unknown |
| `language` | A language or a writing system | `history` time, place and speakers, `relatives` origin and classification, `corpus` the surviving evidence, `writing` signs and spelling, `phonology` sounds and sound changes, `morphology` nouns, pronouns, verbs and word formation, `syntax` word order and clauses, `vocabulary` known words, numerals and loans, `texts` passages read word by word, `methods` how meanings are established, `open` what is disputed or unknown |
| `artifact` | A machine, a product, a program or an object | `origin` the need and the makers, `design` parts and construction, `mechanism` how it works, `measurements` performance, size and cost, `versions` changes over time, `use` who used it and for what, `reception` success, criticism and rivals, `legacy` what followed, `open` what is disputed or unknown |
| `study` | An experiment, a discovery or a scientific dispute | `question` what was unknown, `people` who worked on it, `method` how it was tested, `data` what was found, `mechanism` the explanation, `criticism` objections and errors, `replication` later tests, `legacy` what followed, `open` what is disputed or unknown |
| `result` | A theorem, a conjecture or a technical idea | `statement` the exact claim and its terms, `history` who asked and who answered, `examples` cases worked by hand, `argument` why it holds or is believed, `limits` conditions and counterexamples, `consequences` what it settles, `applications` where it is used, `open` what is disputed or unknown |
| `social-event` | An election, a movement, a market or a work of culture | `setting` conditions beforehand, `people` the main actors and their aims, `chronology` how it unfolded, `mechanism` the causes and their evidence, `measurements` votes, prices, audiences and other counts, `voices` those affected and those who disagreed, `outcome` what happened next, `legacy` lasting effects, `open` what is disputed or unknown |
| `lesson` | Every lesson | `foundations` terms and prerequisites, `mechanism` why it works, `worked` a full example, `limits` conditions and counterexamples, `evidence` how it is known, `applications` where it is used, `mistakes` common wrong ideas, `advanced` the harder case or the open question, `transfer` a new problem |

If no row fits, use the nearest one and write `none because` with the reason beside a part that does not exist. “Not enough time” and “outside the angle” are not reasons. “The language has no surviving verse” is one.

### The scope file

Every lesson and case study has a scope file, `src/scope/ID.txt`. `new_lesson.py` creates an empty one. Write it before the first paragraph, because its purpose is to catch a page about the wrong thing while that is cheap to repair. Each line has a name, a colon and a value.

```text
subject: The outbreak of 71 tornadoes over the central United States on 10 and 11 December 2021, its weather and its effects.
kind: natural-event
words: 6000
setting: setting, pattern
mechanism: lid, turning
chronology: timeline, storm
forecast: outlook, minutes
harm: none because this invented line shows the form and a real page would give the losses.
compared: First handbook, chapter 4; Second review article, 2023; Official report, 2022
left out: Insurance settlements, because no public total exists.
primary: survey, radar, sounding
```

- `subject` says in one sentence what an encyclopedia would say the title means. Do not mention the lesson.
- `kind` is a name from the table above. Each part then names the ids of the sections that cover it. The sections of a part need 250 words together, and no section may stand for more than two parts.
- `words` is optional. It sets a higher floor for a broad subject. A whole language, a war or a field of science needs far more than 3,000 words.
- `compared` names the reference works whose coverage you compared, separated by semicolons.
- `primary` lists the short names of primary sources from the numbered list.
- Keep approvals out of the scope file. The developer selects [review status](#select-a-review-status) in the catalog.

A scope file is a claim and not a proof. A program can see that a section named `mechanism` exists and is long enough. Only a reader can see whether it explains the mechanism. The author checks each line against the page. Independent reviewers repeat the check before approval.

### Select a review status

A developer sets `reviewStatus` by hand on the entry in `src/meta/catalog.json`. The only values are `preprint`, `attested` and `verified`. Keep `kind`, the subject list `cats` and the optional list of refresher links `review` unchanged. A case study has its own label even when every related lesson is Verified.

1. **Start with Preprint.** Use `"reviewStatus": "preprint"` for every new lesson, tutorial or case study. Both the starter and the importer supply it. An imported file cannot set its own approval level. Leave this field off glossary entries, tests, projects, site information and simulations.
2. **Check the edition.** Build the current source. Compare the page with the [review criteria and word floors](STYLE.md#review-status). Use the words in teaching sections. References, source listings, graphics and generated cross-links cannot close a gap. A higher scope floor still applies. If the page falls short, repair what the reader cannot yet do.
3. **Select manually.** Confirm the required approvals directly for this edition. Change just the value on that page. A candidate for Attested needs another AI contributor and two or more human readers. Verified requires thorough approval by another AI agent and human experts, with at least three human readers attesting. No review log, identity field or signature is required. The site never infers a promotion from length, age, a passing check or inclusion in a collection.
4. **Test before sharing.** Rebuild and run `python3 -B src/build/quality.py --strict ID` with the page id, then `python3 -B src/build/check.py`. Check the text and color on the card and the page. Filter by status, switch formats, try a combination with no matches and reset. Revert a premature promotion manually. A build is a preview and can show an unfinished Preprint.
5. **Reconsider after changes.** New conclusions, changed assumptions, revised evidence, new problem solutions, different experiment behavior and substantial rewrites require fresh approval. Set the changed edition back to Preprint in the same edit unless the appropriate reviewers already approved it. A spelling fix that leaves meaning intact may keep its status. When a material error surfaces, stop distribution of the affected edition, correct it, identify the change near the affected claim and retest dependent examples, questions and links.

The first migration marks every existing page in these three formats Preprint. A status-only edit leaves the original content dates in place. The build rejects a missing or unknown selection. The checker compares the catalog, the directory and the article. It can check word counts and structure but cannot judge an expert’s qualifications or verify anyone’s approval.

### The repair list

`src/meta/quality-debt.txt` lists the older pages that do not meet the bar yet. For listed Preprints, `check.py` reports quality faults and continues. A listed page marked Attested or Verified must pass the full bar. A repair exemption never makes a page ready to publish. A page that is not on the list must meet the whole bar, or `check.py` stops.

```sh
python3 -B src/build/quality.py                # every page, sorted by the number of faults
python3 -B src/build/quality.py etruscan       # one page, with every fault
python3 -B src/build/quality.py --strict trig  # exit with failure for any fault, even on the list
python3 -B src/build/quality.py --settle       # take repaired pages off the list
```

Build first, because the program reads `dist`. Run `--strict` without page ids to audit the whole collection without exemptions. Use `--settle` only after checking the proposed removals by hand. Never add a page to the list. A page that has left it stays under the full check.

### Files of a case study

- `ID.txt`: the article, in the same grammar as a lesson.
- `scope/ID.txt`: its [scope file](#the-scope-file), written first.
- `ID.js`: its script. At least two experiments. An empty function is not enough.
- `ID.svg`: the inside of a 400 by 224 drawing for the card.
- `src/images/ID-….jpg`: at least two outside images if the case is about a real event, person, place or product. For other cases it is encouraged.

### Catalog entry, in the list `cases` of catalog.json

This shortened example uses an existing case. When you add your own, use the new id and dates from the generator.

```json
{
  "id": "apollo13",
  "reviewStatus": "preprint",
  "key": "apollo13",
  "name": "Apollo 13",
  "url": "apollo-13.html",
  "topic": "Mission operations",
  "cats": ["engineering"],
  "description": "One or two sentences for the card.",
  "aliases": "extra words for search",
  "related": ["reuse"],
  "question": "How do you bring three people home when the ship that should carry them has lost its power?",
  "when": "11 to 17 April 1970",
  "where": "Between the Earth and the Moon",
  "ideas": [
    ["moon#freereturn", "Why a path around the Moon leads back to the Earth"],
    ["moon#telemetry", "How independent signs tell a broken gauge from a broken ship"]
  ],
  "created": "2026-12-23",
  "updated": "2026-12-23T23:27:21Z"
}
```

- `ideas` names the lesson sections that the case uses, two to six of them, each with a phrase that says what the case shows. Use real section ids. The lesson in the first row is the main lesson. Every lesson named here gets a link to the case study at its end and one in each section you name. The case study lists the sections in a panel at the top. You do not write those links yourself.
- `question` is a full sentence and the only question that the panel shows. It may repeat the question in the lead.
- `related` is for other pages. Do not repeat the lessons from `ideas`.
- A case study does not go on a Lesson Path.
- After the last edit run `python3 -B src/build/stamp.py ID`.

### Order of the article

1. **Lead** (`<p class="lead">`): a scene and the question. Then `<p class="note">`: what the reader needs, with a link to the main lesson, and which numbers are measured, estimated or invented.
2. **The situation.** Who was involved, what they knew at the time and what they wanted. Do not give away the result.
3. **A timeline** (required, at least eight entries). A mark makes it. Neighboring lines form one list:
   `@ 13 April, 21:08|An oxygen tank fails.`
   Give the time zone where it matters.
4. **The account of the subject.** Most of the page. Cover every [required part](#required-parts-of-a-subject) in the order that explains it best, causes before consequences. Where an idea from a lesson is at work, recall it in a sentence or two, with a link to its lesson section, and then use it on real numbers from the case. Show the calculation.
5. **An experiment** (required, `<div class="lab pad">`). The reader predicts, then changes a real quantity or makes the decision that people faced.
6. **The record itself** (required for a real event, person, place or product). At least two outside images, placed where the reader needs them and not collected at the end. Ask what it shows before you explain it. [Outside images](#outside-images) covers rights and credit.
7. **What the evidence does not settle.** Competing explanations, missing data, and what was learned only later. Do not judge people by what they could not have known.
8. **`# lesson|...`** (required id): what the case shows about the lesson's idea, and one place where the case is special and should not be generalized. End with a checkpoint that applies the idea to a different case.
9. **`# sources|Sources and further reading`** (required id): write one [source line](#numbered-citations) for each work and cite it in the text. Prefer primary sources, such as an official report, a data set or an original paper. Meet the [case study minimum](STYLE.md#citations). Give the date of any figure that may still change.

All other section ids and titles are yours. Titles are short descriptions, not questions, and there are no Sessions. Write for a reader who has not read the lesson: a case study must make sense by itself.

### Length of a case study

At least 3,000 words that teach, without the sources, and as many more as the subject needs. Set a higher floor with the `words` line of the scope file. A single afternoon may be complete in 4,000 words. A language, a war or an election is not. `quality.py` checks the floor.

### Questions

A case study has no test of its own. Write at least fifteen questions about it, spread over its required parts, in questions.txt, exercises.txt or figures.js, with addresses such as `apollo13#lesson`, and add its id to the end of `parts` in the test topic of its main lesson. Ask about ideas and reasons, not dates. Name the event in the question, and give any fact that a specialist would need to look up. The rule in [Questions for the Tests page](#questions-for-the-tests-page) applies.

### What check.py will require

The build resolves every lesson and section in `ideas`. Then `check.py` looks for the case fields, two to six references, one timeline with at least five entries, an experiment, the sections `lesson` and `sources`, at least three distinct external links from the sources section onward, and at least eight questions. The case and its main lesson must share a test topic.

Those are the oldest and weakest limits. [The quality bar](STYLE.md#the-quality-bar) is far stricter, and it stops the check for every page that is not on [the repair list](#the-repair-list). Question headings trigger a warning on newer pages. Review headings and the need for [outside evidence](#outside-images) yourself.

## Add to Conscipendium’s Exploration

A lesson may end with **Conscipendium’s Exploration**, a part in which contributors add research of their own. People and AI agents may both contribute. It is optional, and most lessons need none. It gives the reader something that no textbook has, and shows how a question is worked on before anybody knows the answer.

It also carries a risk. A reader who came to learn may take a new claim for an accepted one. The place, the warning and the status words in this section exist to prevent that.

### What belongs in it

| It belongs | It does not |
| --- | --- |
| A question that the lesson raises and the sources leave open | A summary of papers by others. That belongs in the lesson. |
| A small experiment, calculation or proof that a reader could repeat | A claim that only its author can check |
| An attempt that failed, with what it ruled out | An opinion without a test or an argument |
| A connection between two fields, with a way to test it | Advice on health, law, money or safety based on our own results |

Research with people needs their informed consent, and the work must be harmless. Leave out personal data.

### Where it stands

The Exploration comes after the transfer problem and before the sources. A reader has then finished the established part and can stop without missing anything. The lesson must make sense, and its transfer problem must be solvable, without it.

```html
# exploration|Seven ideas borrowed from the brain|Conscipendium’s Exploration
<div class="callout warn"><strong>Not peer reviewed</strong><p>Who did the work, when, what was checked and what was not.</p></div>
The question, and why the lesson leaves it open.
## Name of the first finding
<strong>Tested.</strong> What we asked, what we did and what came out.
# exploration-credits|Contributors
<div class="tableView" tabindex="0" role="region" aria-label="Contributors"><table><tr><th>Name</th><th>Kind</th><th>What they did</th></tr><tr><td>…</td><td>…</td><td>…</td></tr></table></div>
# sources|Sources and further reading|Sources
```

- Use `exploration` for the first section and begin new subsection ids with `exploration-`. When moving existing material, preserve public section ids so old links still work. Give the third field, the name *Conscipendium’s Exploration*, to the first section only. It covers every section up to the next label, and the build stops if a later `exploration-` section repeats it. The sources need a label of their own, so that they do not seem to belong to the Exploration.
- In the contents list the Exploration stands in [a box in the highlight color](STYLE.md#the-box-in-the-contents-list). The box holds its sections and the title of each paper or file. The builder reads those titles from Releases, so there is one place to write them.
- Add one sentence with a link to `#exploration` to the box below the lead, and say there that the part is our own research.
- Several contributors may add to one Exploration over time. Add a section for each new question, with its own warning if its state differs, and add a row to the credits.

### List its papers

The box in the contents list names every paper of the Exploration. To fill it:

1. Add a group for the lesson to `src/content/pages/releases.txt`. Copy a neighboring group. Its introduction must link to `LESSON.html#exploration`, because that link tells the builder which lesson the group belongs to.
2. Add one entry for each paper, Lean file or program, the newest first. The link in its `<h4>` gives the title and the file. Write a title that says what was found or asked, since a reader of the box sees nothing else. A file name or “Paper 3” says too little.
3. Build, open the lesson and follow each title in the box.

An Exploration without papers needs no group, and its box then holds only its sections. If it links to a file in `assets/papers/` and has no group, the build stops. `explorations` in `src/content/pages/releases.py` collects the titles, `render_lesson` in `build.py` puts them on the first section, and `contentsPart` in `shared.js` draws the box. A new kind of file needs a name in `format` there.

### Report a finding

Give every finding the same parts, so that a reader can compare them.

1. **Status.** One word from the [table in the style guide](STYLE.md#the-status-of-a-finding).
2. **Question.** One sentence that could turn out to be answered with no.
3. **Earlier work.** Who came closest, with links. Say what is new here, where you searched and on which date.
4. **Method.** Enough to repeat it: the data, the size of the model, the settings and the number of runs.
5. **Result.** The number, the same number for a fair comparison, and the spread between runs.
6. **Limits.** What the test cannot show, and the simplest other explanation.
7. **What would prove it wrong.** The next test that you would run.

For an *Idea*, describe the proposed test and say that nothing was tried. For a proof, give the exact claim, its assumptions and the argument in place of run counts and scores. Identify any missing step. A calculation that works for the first hundred cases supports a claim about those cases alone.

For example, if a checker verified that tiles cover the plane, name that statement. A separate claim that every arrangement lacks a repeating pattern needs its own argument and status. Link to the checked file and record the tool version, command, assumptions and any unfinished steps.

### Make the test fair

- Write down the question, the comparison and the measure of success before you run anything. If you changed one of them later, say so.
- Give the baseline the same effort. A tuned new method beats an untuned old one for no interesting reason. Count parameters, time and data on both sides.
- Choose settings on one part of the data and report the result on another part that you did not use before.
- Repeat a test that depends on chance with at least five fixed seeds. A seed sets the starting point for a repeatable sequence of random choices. Report the individual results, mean and spread. Name the measure of spread. The minimum run count alone cannot settle a claim.
- When two methods face the same cases in each run, show the difference within each pair. For example, scores of 60, 70 and 80 against 59, 69 and 79 give the same one-point lead in all three pairs despite overlapping ranges. This invented example illustrates the arithmetic. Judge the evidence against the stated test and explain what remains uncertain.
- Report every version that you tried, not only the best. Seven attempts will often give one good result by luck.
- Never invent, round up or fill in a result. If a program did not finish, the result does not exist.

### Write the paper

A short finding needs no paper. Write one when the method, the proof or the tables would interrupt the lesson.

1. Name the file after the lesson and the subject, as in `optnet-sleep-replay.pdf`. Put it in `src/papers/`, with the program, the settings and the seeds that produce its numbers. The build publishes every nonhidden file at this level. Keep drafts, private data and temporary output elsewhere. Put the editable text in `src/papers/`.
2. On the first page, give the title, the contributors, the date, the version and the words “Not peer reviewed.” Do not add the name of a journal, a university or a reviewer who took no part.
3. Follow the usual order: summary, question, earlier work, method, results, limits, conclusion and references. Open every reference before you cite it.
4. Add a row to `src/papers/README.md` that says what the paper is, who wrote it, what has been checked and how to run the program.
5. **Every research paper must include a Lean 4 formalization.** This applies to mathematical and empirical work, corrections and revised editions. Publish a self-contained `.lean` file in `src/papers/` alongside each PDF. Two editions may share one file if it addresses the claims of both, including any correction.
6. In the lesson, explain the idea and the result in plain words, then link to the paper and its Lean companion or its entry in Releases. A reader must not need the paper to follow the page.

`src/papers/render.py` shows how the earlier papers were set. The papers behind the lesson Tiling the Planes came first and set the pattern for the warnings.

### Formalize the claim

Pick a result the paper relies on. Define the objects in Lean and state the hypotheses explicitly. For a mathematical paper, formalize the main argument and identify any remaining lemmas or steps outside the proof. For an experiment, prove a property of the method or check a reported comparison from the recorded inputs. A proof about an idealized update does not establish an accuracy gain on new data. Include the assumptions, units, rounding convention and source of any constants. Do not assume the conclusion, introduce unproved axioms or leave proof holes.

- Add a row for **each PDF** to the Lean companions table in `src/papers/README.md`. Follow its four columns exactly. Name a theorem, describe its scope in plain words and record the compiler version, dependencies, check date and outcome. Add the current PDF as the title link in a Releases entry. The builder places the Lean source and scope beside it and links earlier editions.
- Run `python3 -B src/build/paper_proofs.py --lean` from the project root before publication. It checks the index and the archived trial inputs and runs Lean on each registered file. For one file, run `lean src/papers/Nagata.lean` with the corresponding filename. The current target is Lean 4.37.1 with the bundled libraries. Files that begin with `import Mathlib` also need Mathlib v4.37.1. Add `--mathlib FOLDER` with the folder of a built copy, or the command lists those files as not compiled.
- The normal build checks coverage and entry points. It cannot certify proofs. If the compiler has not run successfully, say **compiler verification pending**. Reserve “formally verified” for the precise statement that passed. Leave the independent review, replication and peer review status separate. Recheck the formalization whenever the method, proof or data changes.

### Check, correct and review

- Ask somebody who did not do the work to repeat it from the page and the files alone. This may be another AI agent, and the box should say so.
- Follow each number in the lesson back to the output of the program.
- Do not write test questions that depend on a finding without peer review. A specialist could not know the answer. A question about the established idea behind it is welcome.
- When somebody finds an error, keep the old paper in place. Add a dated correction to the lesson and to `src/papers/README.md`, and change the status of the finding.
- When work is refereed, replace the warning, link to the published version and say what the review changed.
- Submitting a paper anywhere outside this project is a decision for the project owner and the people named in it.

`check.py` does not look for the warning, so check it yourself.

## Add a glossary entry

A glossary entry teaches one term in about 300 words. A reader who arrives from a search should understand it without opening another page. Teach the idea in a lesson as well, and add an entry when the term returns in several places.

Copy an entry in the `glossary` array of `src/meta/catalog.json` and keep the array in alphabetical order. The entry needs the fields of a lesson, with the topic `Glossary`, and these as well.

| Field | Contents |
| --- | --- |
| `description` | The definition, in one or two plain sentences that need no other entry |
| `aliases` | Other forms of the term, separated by commas. The builder links these words too. |
| `wiki` | Optional. A verified address in the English Wikipedia. Leave the field out if there is no matching page. |
| `exclude` | Optional. Ids of pages where the word has another meaning |

Write the article in `src/content/glossary/ID/ID.txt`, in the grammar of a lesson.

1. `# idea|A specific title`. Two or three paragraphs. Begin with a situation that everyone knows, explain the idea, and then set the name in bold with `<strong>`.
2. `# example|A worked example`. Real numbers or a real case.
3. `# try|A short title`. A question that asks for a prediction, then a line with only the word `LAB`. Leave this section out if nothing can vary.
4. `# check|A distinction to remember`. The mistake that readers most often make, then one line `? Question|Answer` about a case that the entry did not show.

Every entry needs an original drawing, an experiment or both. Put a drawing on one line: `<figure class="termFig"><svg viewBox="0 0 620 200" role="img" aria-label="…">…</svg><figcaption>…</figcaption></figure>`. Use color names such as `var(--ink)` and check the [displayed size of the lettering](STYLE.md#lettering-that-survives-a-phone) at phone width.

The first time a lesson, tutorial or case study uses the term in running text, the builder turns it into a link, and the entry links back to the section. An entry that no page uses stops the build. After each build, read a few of the automatic links in their sentences, because a common word may have linked where it means something else.

`check.py` stops if an article lacks the sections `idea`, `example` or `check`, if it has neither a drawing nor an experiment, or if it has a line `LAB` without a script or a script without the line. It does not look for the question at the end or count the words, so check those yourself.

Older entries kept their text in the catalog fields `example`, `check` and `try`. An entry with `example` and `check` and no article still builds, and `check.py` lists it until somebody writes the article. Remove both fields when you do, because the build stops if an entry has them and an article. The builder no longer reads `try`.

### Make a glossary term interactive

Add an experiment wherever a quantity can change, a rule can be applied or two cases can be compared.

1. Write `src/content/glossary/ID/ID.js` inside `;(function(){ … })()`. The helpers in `src/content/glossary/kit.js` do most of the work: `termSliders` for quantities, `termChoice` for versions, `termCases` for deciding real cases, `termButtons` for steps, `termPlot` for a graph, `termShow` for a drawing and `termSay` for the answer in words. Copy `src/content/glossary/term-standard-deviation/term-standard-deviation.js` as a model.
2. Use the numbers of the worked example as the starting values, so that the reader can compare the two.
3. Move every control to both ends and look at the page at 360 pixels, in the dark theme and with text at 175%.

The rest of the entry must still make sense without the experiment. If the model is simplified, say so in one sentence below it.

## Questions for the Tests page

**Every question must be answerable by an expert on the topic who knows nothing about Conscipendium.** A reader takes a test to find out whether they understand the subject. A question that only a reader of the page can answer measures whether they remember our example, and it tells an expert that they are wrong when they are not.

Run this test on each question before you add it. Copy the question and its answers onto an empty page, without the name of the lesson, and imagine handing it to a specialist.

1. **Can they answer it?** If they would ask “Which bakery?”, “Which simulator?” or “In whose list?”, the question leans on the lesson. State the situation, the numbers and the assumptions in the question, or ask about the principle.
2. **Would they choose the same answer?** If a specialist could defend another answer, name the convention, the author or the condition that settles it.
3. **Would they accept the wording?** Use the terms of the field. Do not test a name, a nickname or an order of steps that the lesson made up.
4. **Does the explanation stand alone too?** It should give the reason, not refer to a passage. The page adds a link to the right section by itself.

Never write “in this lesson”, “as shown above”, “in the experiment” or the name of an invented person without saying who they are. A drawing inside an interactive question is part of the question and may be mentioned. The rule covers questions on the Tests page. A checkpoint inside a lesson may still use the lesson’s own example, because the reader has it in front of them.

| Leans on the lesson | Repaired |
|---|---|
| Why did the second oven not help? | A bakery adds an oven, but one person still shapes all the loaves by hand, and that step was already the slowest. Why does output stay the same? |
| What does the red line in the experiment show? | On a stress and strain curve, what does the slope of the first, straight part give? |

[STYLE.md](STYLE.md#test-questions) has more examples. `check.py` lists questions on pages created since 24 December 2026 that mention the lesson, the tutorial, the case study or Conscipendium. It cannot recognize the other breaches, so the test above is yours to run.

### The four modes

A reader opens the Tests page for one of four reasons. Each mode serves one of them, so do not mix their rules.

| Mode | Purpose | How it works |
| --- | --- | --- |
| **Diagnostic** | Discover what the reader already understands | Up to twelve skills with one or two questions each. The second question is harder after a right answer and easier after a wrong one. “I don’t know yet” is an answer and leaves no mistake behind. The result names a place to begin. |
| **Practice** | Develop a particular skill with explanations and assistance | One skill or a whole topic, from easier to harder. Hints, a second try, the likely misconception, the solution and a link to the section. An answer with help counts as not yet known. |
| **Examination** | Assess independent understanding across several skills | Every skill gets a question before any skill gets its second. A full paper has 40 to 75 questions if the topic has that many. There is a time limit, no help and no result before the paper is handed in. |
| **Review** | Revisit earlier mistakes and previously learned material | Mistakes first, then right answers whose interval has passed. Subjects are mixed, because choosing the method is part of the task. |

A right answer moves a question up one level, and the levels wait 2, 6, 14, 30, 60 and 120 days. A mistake sets it back to the beginning. A second answer on the same day never raises the level, because it may only repeat the solution the reader has just seen.

**The reader chooses the length.** Every mode offers “Your own number”, from 8 questions up to all that the chosen pages hold. A diagnostic of a chosen length opens a new skill with about two thirds of its questions and spends the rest on a closer look. If fewer questions exist or are due, the page says so and asks them all.

**A notice before the start.** Some questions follow an argument that is new or disputed, and readers should know its standing before they answer. The list `notices` in `tests.js` names the lesson, the sections and the text. The setup shows the text whenever the test can include one of those questions. Say what has been checked and what has not, give the date, and link to the section that explains it. Update the text together with that section.

The addresses are `tests.html#practice/calculus`, with any mode and page id, and `tests.html#practice/calculus/limits` for one skill. `tests.html#calculus` opens the setup, and `#review` and `#results` stand alone. An open test is saved after every answer, so a refresh loses nothing.

### Describe each question

**Every question needs a skill, a difficulty, a kind of reasoning and a likely misconception.** They stand in `src/content/tests/skills/`, in one file for each page, such as `src/content/tests/skills/neural.txt`. The questions themselves stay in the files named below. A line that begins with `#` names a skill, and the lines below it describe the questions that measure it:

    # backprop|Backpropagation|backprop|Go through the chain rule experiment again|Find the gradient of a shared filter weight > neural#architectures
    Which calculus rule lets gradients|1|recall|3=A layer is seen as a product of functions and not as a function inside a function.
    Let z = w x, a = z²|3|calculate|The local derivative is given without the factor from the layers behind it.|Start with a. Each row needs the row above it.

| Part of a skill | Contents |
| --- | --- |
| id and name | The name appears in the results, so use a noun that a specialist would use. |
| section | Where the page teaches it. |
| step after a weak result | What to do again, as an instruction. It leads to the section. |
| step after a strong result | Something unfamiliar to try. `> lesson#section` sends the reader to another place. |

| Part of a question | Contents |
| --- | --- |
| beginning | The first words of the question, enough to tell it from the others on the page. |
| difficulty | `1` for a foundation, `2` for standard work, `3` for several steps or an unfamiliar case. |
| reasoning | `recall`, `explain`, `calculate`, `interpret`, `apply`, `design` or `judge`. Choose what the reader must do, not what the topic sounds like. |
| misconception | The wrong idea behind the most likely mistake, as a full sentence. `3=` in front says that the third wrong answer of a multiple-choice question shows it. |
| hint | Optional. A first step that does not give the answer away. Practice shows it before its own hints. |

Give each lesson and case study three to twelve skills. Describe every question. Each skill needs at least four questions, including at least two beyond recall. An examination needs two, and practice needs a few more. If a section teaches something that no question asks about, write the question. Check that a question marked as reasoning actually requires it.

`build.py` stops at a line that matches no question, and `check.py` counts the questions without a description. Until a page has its file, each of its sections counts as a skill and the results suggest reading the section again. If you change the beginning of a question, change its line here as well.

### How much the reader produces

A reader who picks an answer shows less than one who works it out. In subjects where people calculate, design, interpret or handle something, aim for at least half of the questions to be written or interactive, and raise the share whenever you revise a topic. Ask for the kind of work that a course examination in the subject would ask for:

| The subject asks people to | Ask with |
| --- | --- |
| Calculate | `fill` with a number, `grid` for a calculation in steps |
| Derive | `fill` with a formula |
| Design or adjust | `dial`, `switches`, `path` |
| Read a drawing, a table or a program | `spot`, `tap`, `code`, `sort` |
| Explain, defend or plan | `write` |

The page also asks a multiple-choice question without its choices when all of them are plain numbers with one unit. Practice then offers the choices as a hint. The words *which*, *about* or *closest* in the question keep the choices on the page.

### How a test is put together

The list `tests` in `catalog.json` names each topic. Add a page id to its `parts` before you build questions for that page. The builder writes the count per page to `testCounts` in `dist/assets/questions.js`.

Two different counts matter.

- **Each page in a topic.** Divide 6 by the number of pages in `parts`, round up and add 1. The build stops if any page has fewer questions than this. For two pages, the minimum is four per page. A [case study](#questions) also needs at least eight of its own to pass `check.py`.
- **The whole topic.** Every topic needs at least 60 questions across all formats. The builder prints a warning below 60. If a single lesson cannot support 60 fair questions, group it with related work.

A topic with 58 questions on one lesson and two on another reaches 60 and still fails the first check. Write questions that test the missing ideas on the second lesson.

### Multiple-choice questions

These stand in `src/content/tests/questions.txt`, one on each line. A line holds the lesson and the section joined by # (such as `proofs#language`), the question, the correct answer, three or more wrong answers and the reason. Vertical bars separate them, so a line has at least seven parts.

**Every multiple-choice question has at least four different answers**, one of them right. Each wrong answer is a mistake that somebody could really make, is clearly wrong to an expert, and has about the length and form of the right one.

### Written questions

These go in `src/content/tests/exercises.txt`, one on each line:

    lesson#section|kind|question|body|explanation

| Kind | Body | Notes |
|---|---|---|
| `fill` | Empty | The blanks stand in the question. `[[=2x cos(x²)]]` is a formula, and every formula with the same values is right. `[[mut]]` is a blank, `[[silver;white]]` accepts either word and shows the first, `[[#1800]]` is a number and `[[#2.8~0.15]]` a number with a tolerance. Capital letters, accents, a leading article and one slip in a longer word do not count as mistakes. |
| `pick` | `+right // -wrong // +right` | Several answers can be right. |
| `order` | `first // second // third` | Written in the right order. The page shuffles them. |
| `match` | `place :: card // place :: card` | Each place takes one card. Every card needs exactly one sensible place. |
| `sort` | `group :: card ;; card // group :: card` | Groups may differ in size. |
| `grid` | `heading ;; heading // row ;; [[#4]]` | A table with blanks in its cells. The first row holds the headings, and all rows have the same length. |
| `write` | `point // point // point` | A free answer. The explanation is the model answer. The reader ticks the points the text makes, and three quarters of them count as right. Name points that can be checked with yes or no. |

Backticks mark code and single asterisks mark italics in all questions. A question cannot contain a vertical bar.

### Interactive questions

These go in `src/content/pages/figures.js`. Each is one call at the beginning of a line, because the builder reads the address from there:

| Call | What the reader does |
|---|---|
| `dial` | Moves sliders until the drawing fits. `s` lists the sliders, `draw` returns the drawing, `ok` judges the setting and `best` is one right setting. |
| `spot` | Chooses a marked place in a drawing. |
| `tap`, `words`, `code` | Chooses a cell of a table, a part of a text or a line of a program. |
| `switches`, `piano` | Turns parts on and off. |
| `path` | Chooses stops in order. |
| `board` | Plays moves on a chessboard. `fen` is the position. `line` holds the moves of both sides, such as `c7c8n e7d7 c8b6`, and ` / ` separates several right lines. `mate:1` also accepts any other checkmate in the same number of moves. |
| `marks` | Marks squares on a chessboard. `right` lists all of them. |

The start must not already be right, and the drawing must not give the answer away. Use the drawing helpers at the top of the file, which take the names of the color tokens. Use the same scale on both axes if angles or circles matter. `verify.cjs` answers every question once and checks that the page accepts it. For a `board` question, find every other move that is as good as yours with an engine. List it as a second line, or word the question so that only one move fits.

# Part 4. The site

## How the site is laid out

Each part of the layout answers a question a reader has. Keep the reason in mind when you change one.

| Part | The question it answers |
| --- | --- |
| Header | How do I get to the lessons from here? One control in the middle holds Browse and Search, and both open the same panel. With an empty field the panel offers questions to try, the last pages read, the parts of the site and the newest lessons. A subject or a format lists its titles from A to Z. Words search every title and the text of every page. The best match stands first, with the sections that are named after the words. On a phone the search button opens the panel. The menu button opens it too, or the contents of a lesson with a button for the panel at the top. |
| Welcome page | Where can I start? The first lines say what the site is. The zoom asks a question at each step and links to the lesson that answers it. Suggestions answer “What suits me today?” by purpose and by time. Featured questions, a search of every title, a directory by subject, case studies, a way through each map, the newest lessons, a row of newly updated lessons and Random Page offer other ways in. The logo always returns here. |
| Library page | What can I learn here, and what fits the time I have? Subjects stand in a column beside the cards, with the number of lessons in each. On a phone they become one row that scrolls sideways, so the first lesson stays near the top of the screen. |
| Lesson Paths | What could I learn next, and how long will it take? Focused paths at `paths.html` lead to one goal, and broad ones show a whole subject with every place to turn off. |
| Projects | What can I make and defend on my own? `projects.html` also pairs case studies. |
| Laboratory | What can I play with? The page `topics.html` holds simulations for every subject. |
| Saved | Where did I put it? Every card and page has a bookmark. The Saved view shows them as the same cards, then the pages opened recently. |
| Settings | How can I read comfortably? The gear stands on every page. Each choice shows what it does, a sample of text stays in view and every change applies at once. Restore defaults can be undone. Reading preferences and practice records use separate keys. |
| Footer | Where else can I go from here? The parts of the site stand under Learn, Practice and Look up, in the order of the panel. The version, the license and a way back to the top come last. |
| Top of a page | Is this the right page? The drawing from the library card stands beside the title, so the reader recognizes it. The subject, title, length, place on a Lesson Path and study time come before the first sentence. |
| Box below the lead | Can I follow this? A `<p class="note">` in the overview is shown as a box, at a size meant to be read. Use it for the skills a lesson assumes and for what is invented. |
| Contents list | Where am I, and what is left? It follows the reader down the page. On a phone it opens from the menu button. |
| Body text | What does it say? Lines stop at about 75 characters, because the eye loses its place in longer ones. Experiments, tables and equations use the full column. |
| Case studies | Where did this matter? Each has a card in the library. The lesson links to it at its end and in each section that it uses. |
| End of a page | What next? The choices on the reader’s Lesson Path come first, then the test, glossary terms, related pages and subjects. |
| Foot of every page | Where else can I go? The same links appear everywhere, including About and Contributing. |

### Browsing and content relationships

A reader who knows the subject can start with any format. A reader who knows the goal can start with Lesson Paths. Both routes must lead to the same work at the same address. A reader can open any page directly, even if the route suggests earlier work.

#### One index for seven formats

Welcome, Browse and Search share the title index in `finder.js`. Build it from the catalog, the simulations in `topics.py`, the briefs in `projects.py` and the test groups. Keep one result per destination, including a test covering several lessons. Use its title, format, subject, aliases and section headings to find it. [How search ranks a page](#how-search-ranks-a-page) gives the order. Search also finds sections. The lesson library keeps its own controls for length and reading time.

On Welcome, a subject opens its lessons and offers all formats. In the panel of Browse and Search, a subject, a format and the words in the field work together. Each count shows how many results selecting that option would leave. Keep the words when the reader changes the subject or the format. Offer a way to clear every filter even when the result is empty. Keep the existing addresses and keys for saved pages, progress and answers.

| Format | Where the relationship belongs | What the reader can follow |
| --- | --- | --- |
| Lesson | Place its id once in `paths`. Use `cats` for all relevant subjects. | Find the stop, check the background and choose where to go next. |
| Tutorial | Give it a square on one branch. Add a specific `related` link from either end of a useful pairing. | Move between doing the work and learning why it works. The builder supplies the reverse link. |
| Project | Give the brief one permanent id in `projects.py`. List the exact sections and one relevant simulation. | Start independently, revisit a missing skill, then check the work against a rubric. |
| Simulation | In `topics.py`, list the pages in `SIMS`. Use `SECTIONS` to point into at least one of them. | Try the model, follow a question to its explanation and return through **Try it yourself**. |
| Case study | List exact sections in `ideas`, with the main lesson first. | See the evidence from the lesson, then return to the explanation or the main stop. |
| Test | Keep the assessed page ids together in `tests[].parts`. | Find the whole test from any covered subject, or enter from a particular lesson. |
| Glossary term | Check each first use and the section linked back from the entry. | Read the intended definition in context and return to the use that prompted it. |

For an ambiguous term, use `exclude` for a few exceptions or `onlyOn` for a list of confirmed pages. Use one field at a time. A Rust closure and the closure of a set need different explanations. When both senses occur on one page, set `linkIn` on the term to name the section with the right sense. For example, `"linkIn": {"music": "tuning"}` puts the link on the explanation of harmonics and leaves the earlier phrase “harmonic minor” alone. Inspect the linked sentence after an edit.

#### Acceptance checks for browsing

1. **Find the same work from different starting points.** Look up *Train a small network* on Welcome and in the panel of Browse and Search. Both should open the same simulation. Find it again by its subject, with an empty field. Try an empty combination and reset it.
2. **Follow an idea both ways.** From the order book simulation, open the matching section of the Flash Crash case, return to the model and find the main lesson on its map. Check the exact section, including after a heading changes.
3. **Trust a route.** Plan the neural network tutorial in Rust. Both routes include Introduction to Rust. The focused route can skip the Neural Networks lesson and still offers a review of backpropagation. Opening an optional resource must not complete a stop or add study time.
4. **Keep both views usable.** On a wide screen and a phone, open a stop, find a related resource and return. Repeat by keyboard and with enlarged type. Check that a saved page and prior answers survive. Run [the project checks](#build-and-check) as well.

### Learning routes

A reader may know the name of a skill without knowing which course contains it. The Lesson Paths search accepts a concept, skill, section, lesson or tutorial. Show the parent page beside each match. Keep a direct link to the selected section beside the planned route so an experienced reader can go straight there.

`learning.py` builds these relationships from existing records. Glossary mentions identify the first use in context. The question descriptions in `src/content/tests/skills` supply names, teaching sections and practice addresses. A page awaiting those descriptions uses the section ids that Tests already recognizes. The planner never treats those as independently assessed mastery. A review points back to an application. A case or simulation links back from the precise section it illustrates.

The planner in `paths.js` applies the same full and focused requirements to both page and section goals. Previewing a goal leaves the active route untouched. Starting a different route replaces the plan and keeps completed pages, bookmarks and answers. Choosing a later start leaves earlier work unmarked. The route follows the first unfinished stop and offers the selected section at the destination.

`journey.js` uses the existing browser preference store. The key `learning-route-v1` holds one selected route, its goal, optional section, mode and section completion. Each page’s `-place` key stores its last reading position on the route. A detour through a case, glossary entry, practice question or simulation must preserve the return point. A section check applies to that goal alone. Readers can undo it or leave the route. With storage unavailable the direct links and full page still work.

**Acceptance checks for learning routes**

1. On Welcome, open the planner, type *backpropagation* and choose the skill under Neural Networks. Confirm the exact section is reachable directly and that both route modes retain required algebra.
2. Begin at an earlier stop, visit a definition and return. Close and reopen the page, then resume at the same section. A different preview must leave this route intact.
3. Open the practice link beside a section. Check that the chosen skill has actual questions. Return through the active route. Finish the section and verify that the rest of the lesson remains unfinished.
4. Try a tutorial with completed steps, undo a completion and change the starting point. Check the next stop and the remaining time. Leave the route and verify that answers and saved pages persist.
5. Repeat with keyboard alone, a narrow viewport, enlarged type and reduced motion. Test a broken or old saved route. A reader must still be able to browse. Ask a newcomer to reach a named skill and return after a detour without directions.

### One page, one job

Each shared page answers one question. Before you add something to a page, ask whether it serves that question. If it does not, it belongs somewhere else or nowhere.

| Page | Its one job | What does not belong there |
| --- | --- | --- |
| Welcome | Turn a visitor into a reader within a minute | News for people who already know the site |
| Lessons | Find a page by subject, title or time | Advice about the order of lessons |
| Lesson Paths | Decide what to learn next | A second way to browse everything |
| Projects | Choose a brief or comparison | Required steps or an automatic claim of mastery |
| Laboratory | Open something to play with | Long explanations. Link to the lesson. |
| Tests | Find out what has stayed | Teaching something new |
| Saved | Return to something | Suggestions |
| About | Show what the site is and how it is made | Instructions for contributors, and lists of changes |
| Releases | Announce research papers and what each version adds | How a change was made or tested, which belongs in a commit message or handover note |
| Contributing | Help somebody add a page | The full rules, which stand in these two guides |

### The journey of a reader

Check a change against the whole journey, not only against the page you changed.

1. **Arrive.** Many readers land in the middle of a lesson from a link. The title, the subject and the contents list must tell them where they are.
2. **Choose.** A card shows the drawing, the subject, the time and a sentence about what the reader will find out. The same drawing stands at the top of the page.
3. **Begin.** The lead asks a question. The box below it says what the page assumes.
4. **Work.** The contents list shows the place, and the experiments ask for predictions.
5. **Stop.** The reader may leave at any section. With storage available, saved pages and recorded progress stay in this browser. An experiment may reopen at its starting values.
6. **Return.** Welcome offers the page opened last. The Saved view lists the pages opened recently.
7. **Go on.** The end of the page offers the next step on the path, then a test, then related pages.

### When you change a shared part

A change to the header, the footer, a shared style or a helper reaches every page.

- Add one place for a new kind of page in the panel of Browse and Search and at the foot of every page. A page that stands in only one of them will be missed.
- Keep names, order and icons the same in all of these places.
- The panel of Browse and Search draws its subjects, counts and letters from the catalog, so a new lesson or subject needs no change there. It files a title without its first *The*, *A* or *An*, as an index does. The letters appear when more than 40 titles are shown. A new part of the site needs one line in `places` in `src/content/pages/finder.js`, with the words that should find it, and one in `PARTS` in `src/content/pages/footer.py`. `tests/verify.cjs` fails when the two lists disagree.
- `openBrowse` draws the panel and `siteSearch` finds the results, both in `src/content/pages/finder.js`. The text of the pages loads when the panel opens or the pointer reaches the search control, because the file is large. Until then, and without a connection, titles and headings still work.
- A new setting needs a row in `settingChoices` or `settingSwitches` and a default in `appearance`, all in `src/content/pages/settings.js`, and a line in `look.js`, which puts it on the page. The builder also writes `look.js` into `assets/theme.js`. That small file runs before the page is drawn, so a dark page never flashes white.
- Look at one page of each kind afterward: a lesson, a tutorial, a case study, a glossary entry, the library, a map, a test, a simulation and Welcome.
- Test the narrowest screen first. Browse and Search stand in the middle of the header, so also look at windows 720 and 1,000 pixels wide, where the room on both sides of it is smallest.

### How search ranks a page

`siteSearch` gives every page a score and shows the highest first.

1. **The words that matter.** Small words such as *how*, *does* and *the* are ignored, so “How does an engine work?” looks for *engine*. The list is `STOP_WORDS` in `src/build/search_index.py`. A search made only of small words keeps them.
2. **Forms and beginnings.** *Derivatives* also finds *derivative*, and the first letters of a word find it while the reader is still typing.
3. **Slips of the keyboard.** If no page has a word, the search takes the nearest word that the site does use and says so above the results. A word of four to seven letters allows one slip, and a longer one allows two. Shorter words and numbers are never changed.
4. **Where the word stands.** `fieldWorth` counts a title most, then an earlier title, the aliases, the topic and a section heading. The text counts least. A word that few pages use counts more than a common one.
5. **The whole title.** A page whose title is just what the reader typed comes first.
6. **Every word.** Results hold all the words that matter. If no page does, the panel shows the pages with the most of them and says so.

Before you change a weight, search for ten things you know the answer to and write down what comes first. Compare the list afterward. If a page is hard to find, first ask whether its `aliases` lack the word that readers use.

`deeds` in `finder.js` lists things that search can do at once, such as changing the theme. `src/build/search_index.py` writes the words of the text into `assets/search.js` and explains the format of that file.

### Addresses

The welcome page lives at `index.html` and the complete subject library at `lessons.html`. Send subject, glossary and tutorial links to the library, and links about the order of lessons to `paths.html`. The old address `lessons.html#series` leads there. Keep the redirects for older bookmarks.

Keep every address and every section id once it is public. Other pages, test questions, bookmarks and search all depend on them. [Rename a page](#rename-a-page) says how to move one safely.

## The Welcome page

`front.py` holds the text and the order of the blocks, and `front.js` runs them.

- **Newest and updated lessons.** The builder picks the six newest lessons and the twelve most recently revised lessons whose update falls on a later UTC date than their creation. A same-day edit changes the dates at the end of the page but does not qualify as a later revision here. `FRESH` in `front.py` sets the twelve, and `check.py` expects the same number.
- **Newly updated** is a row of title cards that the reader moves. `title_card` draws a card from the drawing, subject, name and length of a page, so a new lesson needs nothing more. Place the row directly after the illustrated opening and the eight library shortcuts. Keep the subject directory before the zoom so readers can reach a lesson quickly. Keep the water drop blue in both stories and on the About progress marker.
- **The opening** is a lens that travels through the seven pictures of the zoom by itself. `bindPreview` in `zoom.js` runs it. It rests about six seconds at each stop, and `ASKS` in `front.py` gives the question beside the lens, in the order of `ZOOM`. `heroViews` frames each picture and `heroGlows` colors the light behind it, so a new step in the zoom needs a row in all three. The slider, the arrows and a click on the lens end the tour at the chosen stop. The last button stops all movement in the opening, and it has to stay, because the tour repeats. The opening also rests when it is out of view. With less motion the pictures change without a journey. Keep the ids apart from those of the scrolling and still drawings, and link each stop to its `scale-` anchor.
- **Follow a lesson path** lists every map with one way through it. `walk` finds that way from the branches in the catalog, with at most five stops.
- **Build your first project** shows three tutorials. Their ids stand in `render`.
- **Featured lessons.** Draw a cover of 720 by 400 units, save it as `src/content/pages/assets/cover-<name>.svg` and add a line to `FEATURED` in `front.py` with a question the lesson answers. Give the gradients in the cover their own ids, because all covers share one page. Keep the row to about seven, and take one out when you add one.
- **Random Page** samples lessons, tutorials and case studies and skips the last page the reader opened.

### The zoom on the Welcome page

The Welcome page zooms from the Moon to a molecule as the reader scrolls. The captions are the list `ZOOM` in `src/content/pages/front.py`, and each row names a page and a section of it. The pictures are the list `zoomScenes` in `src/content/pages/zoom.js`, in the same order. A picture is drawn once around the point 0,0, where a round lens holds the next picture at a sixteenth of its size. Keep the subject within 450 units of that point and leave the middle free for the lens. A new step needs a caption, a picture, a row of gradients in `zoomInks` and a power of ten in `zoomPowers`. `node tests/verify.cjs` checks that the four agree.

## Pages about the site

The `pages` array of the catalog holds pages that describe the site and do not teach a subject. They are About and Releases. An entry has the same fields as a lesson. Its article uses the same grammar, and it appears in search and in the links at the foot of every page. It has a script but no illustration or test.

**About.** The About page introduces the site by letting the reader use it, so keep its text short and let each part do something.

**The story.** It is one function, `scene(p, id, w, h)` in `src/content/pages/about.js`, which draws the picture for any position from 0 to 7. To change a step, edit its text in `src/content/pages/about.txt` and the numbers for that position in the script.

**The rest of the page** follows the scroll too. `arts` draws the four cards of A place to start, `ringScene` the rings, `dotScene` the lessons that gather by subject, and `endScene` the return of the drop. Each takes a position and `calm`, which is true for a reader who asks for less motion. With `calm`, nothing may change place in view. It may only fade. To add a scene, write an `abTell` block in `about.txt` with one `li` for each caption, and call `tell(id, draw)`.

**Totals.** In the text, `{{lessons}}`, `{{tutorials}}`, `{{paths}}`, `{{glossary}}` and `{{categories}}` become the current totals, so the numbers never go out of date.

**The timeline.** It draws one seed for every lesson. The script reads each date from the timeline’s `time` element. Keep the undated current stop last and match each seed color to its key in `poster.css`. The timeline is short on purpose, with one sentence for each stop. In it, `{{since:2026-12-17}}` is the number of today’s lessons that existed by that date, `{{share:2026-12-17}}` is the same as a percentage, and `{{newest}}` and `{{newestDay}}` name the newest lesson.

**The license.** Keep `LICENSE` beside `src`. The builder copies it to `dist/LICENSE.txt`. The footer links to it on each page. Keep separate notices with third-party material and identify exceptions in About.

**The version.** `src/meta/VERSION.txt`, is the only place that says which version this is. It holds the number, the day and one sentence on what is new. The foot of every page, About and the box at the top of Releases take them from there. Only the project owner decides when the number changes. To change it:

1. Edit the three lines in `src/meta/VERSION.txt`.
2. Copy the newest `relVersion` in `src/content/pages/releases.txt`, describe the changes and give it the new number, day and id. The id is the number with hyphens, such as `v0-1-0`. Leave the older entries as they are, because they record the past.
3. Run `python3 -B src/build/build.py`. It stops and says what is missing if the two files disagree.

`{{version}}`, `{{versionDay}}`, `{{versionAnchor}}` and `{{versionSummary}}` stand for the values on About and Releases. Never type the current number anywhere else. An optional `hundredth` field in `catalog.json` can name the hundredth lesson for a note on Welcome. It is not set now.

**Releases.** `src/content/pages/releases.txt` holds the announcements, the newest first. It opens on the color field of the other main pages, with the two newest items and links to its three sections. `releases_header` in `build.py` builds that field. Below it, papers stand as cards and versions on a time line. It has no contents list on a wide screen. The list stays in the menu on a narrow one.

- *A paper or finding.* Copy a `relItem` into the group of its lesson. Give the date, the standing, the title as a link to the file in `src/papers`, and one to three sentences with the result and its limits. `data-standing` is `tested`, `no` or `proof`, and the filter in `releases.js` uses it. Take the standing and the numbers from the Exploration of the lesson, and change both places together. [The status of a finding](STYLE.md#the-status-of-a-finding) explains the labels. Keep the warning above the list.
- *A version.* Copy a `relVersion` and say what a reader can now do. Leave out files and tests.
- *The two boxes at the top* name the newest paper and the newest version. Update the first with its list, then stamp the page. The second fills itself from `src/meta/VERSION.txt`.

**Keeping it current.** Replace a stop when the collection takes a new direction, and keep the list to about six. When you change how the site is built or what it stores, update `src/content/pages/about.txt`.

## Lesson Paths

A Lesson Path answers “What do I read next?” There are two kinds, and both stand on `paths.html`.

| Kind | What it is | Where it is written |
| --- | --- | --- |
| Broad path | A whole subject as a map with branches. Every lesson and tutorial stands on exactly one. | The list `paths` in `src/meta/catalog.json` |
| Focused path | Three to eight pages, from any subject, that lead to one goal, such as Neural Networks or Dynamical Systems. A page can stand on many. | `src/content/paths/trails.txt` |

Each lesson page shows its place on its broad path at the top. At the end it offers the choices that follow and names the focused paths that lead through it. The builder draws all of this, so you never draw a line yourself.

### The page

The page has three ways to choose. The address decides which one is open, so every view can be linked, saved and reached with the Back button.

| View | Address | What it does |
| --- | --- | --- |
| Browse paths | `paths.html` | Lists each subject with its broad path first and its focused paths below. Words, study time, background and subject narrow the list. **For you** shows saved paths, then unfinished ones that share the most with what the reader has done. |
| One focused path | `#path/` and its id | Shows the stops in order, what the path builds on, the weeks it takes, case studies and paths nearby. The reader can put the background on the path, save it or start it. |
| One broad path | the id of the path, a page or a branch | Shows every branch as a row of stops, with the shelf of connected resources. |
| Plan a route | `#planner`, `#plan/` and a page | Finds the way to any page, section or skill. |
| Your own path | `#mine` | Collects any pages and puts them in an order that works. |

Without JavaScript, the page shows both kinds of paths in full, one after the other.

Starting a path, a route or the reader’s own path writes the same record, `learning-route-v1`. A path adds `name` and `from`, which is its address on this page. The bar at the top of each page then follows it.

On a line, the distance before a stop shows its share of the study time. A lesson is a circle and a tutorial is a square. `TUTORIAL` in `src/content/pages/paths.py` sets the length at which a tutorial is drawn, 60 minutes, because its real time can be weeks. `GOALS` holds the suggestions of the planner: a phrase that begins with a verb, and the page where the reader can do it.

`src/content/pages/deep.css` holds the look of this page. `src/content/pages/paths.css` styles the path links on lesson and tutorial pages.

### Add a focused path

Each path in `src/content/paths/trails.txt` has two lines and stands under the id of its broad path.

```
# higher-mathematics
dynamical-systems | Dynamical Systems | Watch simple rules settle, split and turn wild, from one equation to the edge of what a forecast can do. | dynamic systems nonlinear dynamics phase portrait attractor
odes dynamics bifurcations logisticmap chaos fractal
```

1. **Name a goal, not a shelf.** A path earns its place if a reader would look for it by name. Keep it to about eight pages. If it holds most of a branch and nothing else, the branch is enough.
2. **Write one sentence** that says what the reader will do or find out, and then the words that somebody might search for.
3. **List the pages in reading order.** A case study has a plus sign, as in `+fermat`, and stands beside the path. A question mark, as in `?hearsay`, allows for a page that is planned and not published yet. It joins the path when it appears.
4. **Leave out the background.** The builder finds it. It takes everything suggested before the first page and everything that a later page names under `requires`, and offers these pages as **What it builds on**. Up to one hour counts as no background, up to eight hours as some, and more as advanced.
5. **Build.** The builder stops at an unknown page, and it moves a page that comes before one it requires.

### Describe a broad path

```json
{
  "id": "matter-and-energy",
  "name": "Matter, Energy and Light",
  "about": "Start with atoms, light or time, and find out how each one is used.",
  "branches": [
    {
      "id": "light",
      "name": "Light and lenses",
      "why": "Begin here to bend, split and make light.",
      "pages": ["optics", "light"],
      "leads": ["color", "communication"]
    },
    {
      "id": "stealth",
      "name": "Hiding from waves",
      "why": "Use what you know about reflection to make an airplane hard to see.",
      "after": "optics",
      "pages": ["stealth"],
      "leads": ["aircraft"]
    }
  ]
}
```

| Field of a branch | Contents |
| --- | --- |
| `id` | A short name in lower case, used once on the map |
| `name` | What the branch is about, in a few words |
| `why` | One sentence that helps a reader decide. Say what they will do or find out. For a branch without `after`, begin with “Begin here”. |
| `after` | The page where the branch leaves. It must stand on the same map. Leave the field out if a newcomer can begin with this branch. |
| `pages` | Ids of lessons and tutorials in reading order |
| `leads` | Optional. Ids of pages on other branches or maps that suit a reader who has reached the end of this branch |

### What a page needs from other maps

Treat the branch as a suggested order. Use the opening note on the page to decide which knowledge it actually assumes. Put each relationship in the corresponding field of `catalog.json`.

| Field | Effect on the route |
| --- | --- |
| `pages` and `after` on the branch | The full route follows the preceding stop, including the point where this branch began. |
| `requires` on a lesson or tutorial | Both routes include these pages, even on another map. Name only knowledge the reader needs. A tutorial’s `needs` lists equipment and materials. |
| `routeVia` on a lesson or tutorial | Omit this field to keep the usual order. Set it to `[]` only after checking that the page works without its suggested predecessor. A focused route can only drop suggested steps. |
| `review` on a lesson or tutorial | Each `id#section` opens a specific explanation from the stop and from **Background and review** on the page. These links add no steps. |
| `leads` on a branch and `related` on a page | Offer choices for further work. Neither makes a page a prerequisite. |

For example, the Rust tutorial teaches the calculations as it goes. A reader needs Rust, and can look up gradients when they reach that step. Here is part of its entry.

```json
{
  "id": "rustnet",
  "requires": ["rust"],
  "routeVia": [],
  "review": ["rust#flow", "rust#slices", "rust#faults", "neural#backprop"]
}
```

The planner follows these rules recursively from the goal. It lists a shared requirement once, before the pages that use it. The build rejects unknown stops and cycles. The reader can choose a later starting point without marking earlier pages complete.

### Add a page to a path

1. **Find what the page assumes.** Read the box below its lead. The page belongs after the lesson that teaches those skills.
2. **Continue or branch.** If most readers of that lesson would want the new page next, put its id into `pages` directly after it. If the page takes the idea somewhere else, start a new branch with `after`. Compare two orders by asking what a reader would be missing in each. The lesson on P versus NP, for example, follows Logic, because it builds on the idea of a problem that no method decides.
3. **Keep one place.** A page stands on the maps once. If it suits a second place, name it under `leads` there.
4. **Read the choices.** Build, open the lesson before the new page, and read its choices as a newcomer. Two reasons that sound alike do not help anyone choose.
5. **Check the ends.** `src/build/check.py` stops if a lesson or tutorial is on no map. It names a page with nothing after it, and then the branch needs `leads`.

The scaffold can do the second step. Choose one of the following commands. The first continues a branch and the second starts a new one. Both create the same page id.

```sh
python3 -B src/build/new_lesson.py shadows "How Shadows Change" atmosphere --after optics
python3 -B src/build/new_lesson.py shadows "How Shadows Change" atmosphere --after optics --branch "Light in straight lines" --why "Use a post and its shadow to measure the height of the Sun."
```

Start a new map only when at least four pages share a goal that no other map serves. Give it an `id` that no page uses, because maps and pages share the addresses `paths.html#…`. Add focused paths for it in `src/content/paths/trails.txt`. A branch may be as deep as its subject needs. If a change moves a page, readers keep their progress, because it is stored with the page and not with the map.

### Study time

A lesson’s study time is its reading time plus three minutes for each experiment, rounded up to five minutes. An experiment is a block with the class `lab`. The time of a branch and of a map is the sum of its lessons. A tutorial shows the `time` from its catalog entry and is counted separately, because most of its work happens away from the page. Tests are not included. If readers report a different time, change the rule in `src/build/build.py` and not a single page.

### What the reader’s browser remembers

None of this is sent anywhere. Every current key begins with `cscp-`. The earlier `cp-` keys migrate on load, preserving an existing current value if both exist. Do not rename keys without a migration, or readers lose their records. The confirmed Clear Conscipendium data action removes both namespaces, clears the temporary preference cache, and returns the reader to Welcome. It does not erase other websites or browser profiles. When storage is not available, `pref` keeps the values until the page closes, and nothing else may break.

| Key after `cscp-` | Contents |
| --- | --- |
| the page’s `key` | `yes` for a saved page |
| `key` and `-steps` | Ticked steps of a tutorial |
| `key` and `-seen` | Sections of a lesson that crossed the middle of the window |
| `key` and `-done` | `yes` when the reader marked the page as finished |
| `answers` | The last recorded outcome for each question key, 1 for correct or 0 for incorrect. An answer with help counts as 0, and a blank leaves no record. |
| `testLog` | For each question key its level in Review and the day of the last answer |
| `testHistory` | The last 40 finished tests |
| `testRun` | The test that is still open |
| `testSetup` | The choices made when the last test was set up |
| `recent-page`, `recents` | The page opened last, and the twelve opened most recently |
| `paths-filter`, `paths-saved`, `paths-pace` | On Lesson Paths, the filters, the ids of saved focused paths and the hours of study a week |
| `my-path`, `my-path-early` | The pages on the reader’s own path, and `yes` if the pages that they build on are included |
| `sim-`, the id of a simulation, `-` and a name | A value that a simulation keeps through `k.keep` |
| `theme`, `palette`, `font`, `zoom`, `width`, `density`, `spacing`, `contrast`, `links`, `reduce-motion` | Reading preferences. Restore defaults resets these and nothing else. `theme` is light, dark, midnight or system. `reduce-motion` is `yes` for less, `no` for the device setting and `full` for motion on a device that asks for less. Older copies stored it as `motion`, and `shared.js` moves that value over. |

A page may add a key of its own, such as `gentoo-settings`. Begin it with the id of the page, and list it here if another page reads it.

Scrolling past a section does not finish a lesson. Only the reader can say that.

## Projects and comparisons

A project gives the reader a problem to solve independently. It is optional from any route. It has a permanent address under `projects.html#` and a corresponding entry in Browse, Search and the resource lists on the relevant paths.

- Write a `Brief` in `src/content/pages/projects.py`. State the deliverable and the decision it supports. Name the knowledge and tools, give an honest time range, set constraints and say how a second reader could check success. Use `id#section` for background and a simulation id for a working tool. Follow both directions after building.
- Make each rubric item an observable test. Give credit for a defensible counterexample. Reveal a hint and one possible approach separately. End with a change of conditions that calls for further investigation. The checklist is a private self-review. It never changes test scores or marks a lesson complete.
- To compare cases, add a row to `pairs` in `src/content/pages/projects.py`. Pose a shared question, cite one relevant passage in each case, explain the different evidence and ask what conclusion would survive the comparison. Both cases link back. Keep primary evidence with its source case.
- Add one line to `src/content/lessons/extensions.txt` per tutorial in the form `id|new task|observable check`. Change one constraint on the finished work. A reader who skips the challenge must still have the promised result and be able to finish the tutorial.

## Topics and simulations

The page `topics.html` and all simulation addresses go by the name **Laboratory**. Add a matching line to `src/content/lessons/investigations.txt` in the form `id|investigation|challenge|check`. Explore starts with the existing question. Investigate asks for a prediction, a controlled change and evidence. Challenge specifies an outcome and hides a way to check it until requested. Use quantities the model actually exposes. Switching modes must leave the running model alone. Each mode with notes has its own browser record.

An experiment inside a lesson can appear directly in the Laboratory index. Give a lab container a descriptive first `h3`, and preferably an explicit stable id. The builder supplies a fragment from an unmarked heading when possible. The index links to the original controls in the lesson. For an experiment that also works independently, use one implementation taking the mounting element as an argument. See `src/content/pages/orbit.js` and its two callers in the mathematics simulations and the corresponding lessons. Exercise the same numerical examples in `tests/fieldwork.cjs`.

The page `topics.html` gives every subject a place to play. A simulation is a small system that a reader can run, change and break without reading a lesson first. An [experiment](#design-an-experiment) in a lesson supports one paragraph. A simulation is worth a visit of its own.

**Every subject has at least three simulations.** The builder stops below that number, so a new subject needs three before it can be built.

### What a simulation needs

1. **A goal.** The question above it gives the reader something to attempt: beat the bot, find the shortest way, keep the lake alive.
2. **Room to fail.** A reader should be able to get a bad result, see why and try again.
3. **Its limits, in words.** The part “What the model leaves out” says which rules are simplified, which numbers are invented and what the real thing does as well. No simulation goes without it.
4. **A way to explore the idea.** Name the lessons, tutorials or cases that explain it. Each one links back through “Try it yourself”.
5. **Nothing before the reader asks.** No movement and no sound until a button is pressed, and a way to stop.
6. **The keyboard.** Everything that a pointer can drag also moves with the arrow keys. Enter chooses the next handle.

The three simulations of a subject should differ in kind. A game, a model with sliders and something to build or sort serve more readers than three plots.

### Add a simulation

1. Add a row to the subject in `SIMS` in `src/content/pages/topics.py`. In `SECTIONS`, give its id a space-separated list of section references, such as `market#book flashcrash#book` for `order-book`. Each page must also appear in the row.
2. Write a function with the same id in `src/content/topics/<subject>.js`.
3. Build and check. `check.py` fails if an id has no function, and it names lessons in `SIMS` that no longer exist.
4. Try the first setting, both ends of every control, the keyboard, a phone width and both themes. Then leave during a run and come back.

| Place in the row | Contents |
| --- | --- |
| 1 | The id, which is also the address, as in `topics.html#chess-bot`. It never changes once it is public. |
| 2 | The name, which begins with a verb or names the thing |
| 3 | One line for the card |
| 4 | The question and the goal, shown above the simulation |
| 5 | What the model leaves out |
| 6 | Ids of the lessons, tutorials and cases that go with it |

Before its rows, each subject names the lesson whose drawing stands on its card. The key of a subject works as an address too and opens its first simulation. The site search finds each simulation by its name.

### The kit

The function receives one object, `k`, and draws into `k.box`. Append the example below after the existing subject object. Replacing that object would remove every other simulation for the subject. Use the kit for timers, listeners and sound. It stops them when the reader leaves or opens another simulation.

```js
;Object.assign(window.simulations.atmosphere,{
'falling-shadow'(k){
 const {view,panel}=k.split()
 const c=k.canvas(view,680,300,'A vertical post and its shadow on level ground',pen=>{
  k.line(pen,[[80,260],[80,160]],k.color('ink'),6)
  k.line(pen,[[80,260],[80+100/Math.tan(sun.value*Math.PI/180),260]],k.color('red'),4)
 })
 const sun=k.slider(panel,'Sun elevation (°)',15,85,1,45,()=>show())
 const box=k.status(panel)
 function show(){c.draw();box.textContent='The shadow is '+k.round(1/Math.tan(sun.value*Math.PI/180),2)+' times as long as the post.'}
 show()
}
})
```

| Part of the kit | Use |
| --- | --- |
| `split(wide)` | Returns `view` for the picture and `panel` for the controls and the answer |
| `slider`, `choice`, `select`, `field`, `area` | Labeled controls. Read their current setting through `value`. |
| `button(host,label,fn,primary)` | Runs `fn` on activation and passes it the button. |
| `status(host)` | The result in words, announced to screen readers |
| `note(host,html)` | Fine print |
| `canvas(host,w,h,label,draw)` | A picture in units of its own. It is drawn again when the size, the theme or the palette changes. |
| `line`, `dot`, `text`, `axes`, `color(name)` | Drawing on the canvas. `color('red')` gives the present value of `--red`, and `text` grows on a phone. |
| `handles(c,points,move)` | Points that move by pointer and by keyboard |
| `player(host,step)`, `clock(step)`, `after(ms,fn)` | Time. `player` brings its own Start and Pause button. |
| `sound()` | An audio context that closes by itself |
| `random(seed)` | Chance that can be repeated |
| `keep(name,value)` | Stores a value in the browser |
| `listen(…)`, `ends(fn)` | A listener, or any other work to do when the reader leaves |
| `still()` | True if the reader asks for less motion |

The script of a subject loads when a reader opens one of its simulations. `rust.js` holds the small Rust interpreter and is packed in front of `computer-science.js`. `the-factory.js` holds The Factory with its own 3D painter and is packed behind `engineering.js`.

### When a simulation needs the network

Everything runs in the reader’s browser, with one exception. The button “Run with the full compiler” in the Rust editor sends the code to `play.rust-lang.org`, a public service of the Rust project. A new exception needs a decision by the project owner. It must meet the same four conditions: a separate button starts it, words beside the button say what is sent and where, the page works without it, and the About page mentions it.

# Part 5. Building

## Build and check

Work in the package root, the folder that contains `src`, `tests` and `docs`, with Python 3.11 or later. No packages, server, account or build service are required. Keep the source folder intact.

```sh
python3 -B src/build/build.py
python3 -B src/build/check.py
node tests/verify.cjs
node tests/fieldwork.cjs
```

After a change to `edition.py`, also run `python3 -B tests/test_citations.py`. After a change to status or quality rules, run `python3 -B tests/test_quality.py`. Keep the status minimums in `edition.REVIEW_LEVELS`, the guide and the boundary tests in agreement.

| Command | What it does | What it cannot tell you |
| --- | --- | --- |
| `build.py` | Makes the whole of `dist` from `src`. It stops at a broken address, a missing section or a question in the wrong form. | Whether a page reads well |
| `check.py` | With `--draft`, too few sources on a new page are a reminder and not an error. Checks links, ids, counts, stamps, the place of each lesson and tutorial on a map and the color table in STYLE.md. It fails on errors, and lists weaker problems on newer pages. | Whether a source supports a claim |
| `quality.py` | Measures pages against [the quality bar](STYLE.md#the-quality-bar) and their [scope files](#the-scope-file). `check.py` runs it too. | Whether a section says what its scope file claims |
| `verify.cjs` | Runs selected experiments and checks the question bank in a simulated page. It needs Node 22 or newer. | How anything looks |
| `fieldwork.cjs` | Runs the Laboratory models, the project filters and saved reviews. | How anything looks |

The build copies `DESIGN.md` and `STYLE.md` from `docs/` to `dist/assets/`, and `check.py` and `quality.py` read their tables there. Keep both files in `docs/`.

`build.py` takes three options. `--clean` rebuilds every page instead of using its cache. `--fails` lists source files that cannot be read and stops. `--unsafe` reports errors and carries on, dropping the pages that failed, so never publish such a build.

Run the first two after a change to the site. Run the last two after you change a script, a question or a shared part of the site. Run the checks without Python optimization, because they use assertions. No command replaces looking at the page in a browser.

There is one edition of the site: `src` is what you edit and `dist` is what the first command makes from it. Never correct a page in `dist`, because the next build removes the correction. Open `dist/index.html` to look at the result.

For publication, build in a clean copy. The builder writes current files into `dist` and can leave obsolete files there. Upload the resulting site together, including the assets folder, to an empty deployment folder.

### What the checks catch

A command that stops with an error leaves the result unverified. Fix the first reported cause in `src` and rerun the command. If a command finishes with a list of warnings, look for the page you changed. A warning can point to a real requirement.

| Area | Stops a build or check | Warns or needs human review |
| --- | --- | --- |
| Links and structure | Missing internal targets, duplicate HTML ids, broken case references, and [citations](#numbered-citations) without a source or sources without a citation | Open outside sources. Check the meaning of automatic glossary links. Markdown links inside the two guides need a separate check. |
| Teaching and evidence | A case missing [required elements](#what-checkpy-will-require) | For pages created from 23 December 2026 onward, the checker lists question headings. Starting with pages created on 24 December, it also flags some references to the lesson in question files and counts outside addresses. From 29 December 2026 a page below its [source minimum](STYLE.md#citations) stops the check, and long sections without a citation are listed. Review older pages by hand. |
| Review status | A missing or invalid value, a badge that disagrees with the catalog or a review label on an ineligible page | The developer confirms independence, approval and continued relevance after edits. |
| Quality | Any fault against [the quality bar](STYLE.md#the-quality-bar) except on a Preprint already on [the repair list](#the-repair-list). With `--draft` it is a reminder. | The number of faults on the repair list. A scope file that claims more than its sections teach, a source that does not support its sentence, padding and errors of fact need a [second reader](STYLE.md#a-second-reader). |
| Tests | Invalid question addresses, too few distinct choices or a [page below its minimum](#how-a-test-is-put-together) | A topic below 60 questions prints a warning. Check whether each answer and explanation stands alone. |
| Dates | Invalid lesson or case times and certain [unstamped text changes](#dates-and-times) | A missing first text stamp prints a reminder. Check scripts and drawings yourself. |
| Appearance | A mismatch between a recognized color row in STYLE.md and its Classic values in `style.css` | Try the [settings and keyboard checks](STYLE.md#test-the-settings). The checker cannot judge legibility or focus. |

### The optional single file

The single file `Conscipendium.html` was removed on 23 December 2026, because it had to be rebuilt after every change and soon fell behind. `offline.py` and `offline.js` could still pack the site into one file, but no normal build uses them and nobody has maintained the result since. `offline.py` packs the style sheets that it names, and `poster.css` is not among them, so Welcome and About would lose their look. The Topics page is not included at all. Treat the packer as unfinished until somebody tests it again.

Inside that file, links become hashes such as `#shadows.html/geometry`, and a lesson is mounted and removed without loading a new page. Scripts that already clean up after themselves on the abort signal should keep doing so.

### Two people in one folder

Several people or agents may work on the same folder at once.

- Read a shared file again just before you change it, and change only the lines you need.
- Work in a temporary copy while a change is unfinished, so that the shared build never breaks.
- Build once at the end, and check that the pages you did not touch are still the same.
- Say in your commit message or handover note what you changed, how you checked it and what still needs a review.

## Add a lesson

Choose a short name for the source files, such as `shadows`. This **slug** becomes the page id. Begin with a letter and use lower-case letters, digits and hyphens. Find the subject key under `categories` in `src/meta/catalog.json`.

Preview the entry with the first command. Run the second once to create the article, script, drawing and catalog entry. If you already created `shadows` in [Add a page to a path](#add-a-page-to-a-path), skip both commands.

```sh
python3 -B src/build/new_lesson.py shadows "How Shadows Change" atmosphere --after optics --dry-run
python3 -B src/build/new_lesson.py shadows "How Shadows Change" atmosphere --after optics
```

The generator refuses a slug or title already in use. The draft demonstrates a shadow experiment. It has no test questions. To finish a lesson, follow these steps.

1. Replace the example, including its script, drawing and [catalog description](#describe-a-page-in-the-catalog). The order in `lessons` sets the default library order.
2. Confirm its [path and prerequisites](#add-a-page-to-a-path). Add it to a [test topic](#how-a-test-is-put-together) and write the questions.
3. [Stamp](#dates-and-times) the finished lesson, [build and check](#build-and-check), then follow the [acceptance checks](#acceptance-checks).

If you change the generator itself, run `python3 -B tests/test_new_lesson.py` with Node available. It tests path placement, conflicts and the generated slider without building the site.

### Where things live

```text
Conscipendium/
├── src/                  Everything the site is made from
│   ├── content/          What readers see
│   │   ├── lessons/      One folder for each lesson: ID.txt, ID.js, ID.svg
│   │   ├── tutorials/    The same, for tutorials
│   │   ├── casestudies/  The same, for case studies
│   │   ├── glossary/     One folder for each term, and kit.js
│   │   ├── pages/        Pages about the site, shared styles and scripts, page builders
│   │   ├── paths/        Lesson Paths and series plans
│   │   ├── tests/        The Tests page and its question bank (content, not code tests)
│   │   └── topics/       Laboratory simulations
│   ├── meta/             Catalog, version number, revision records, repair list
│   ├── build/            The builder and the tools for authors
│   ├── scope/            What each newer page has to cover
│   ├── papers/           Research papers, Lean proofs and experiment programs
│   ├── spaces/           Large programs that pages show or run
│   └── images/, fonts/   Copied unchanged
├── tests/                Checks of the code and the built site
├── docs/                 Introduction, design document, style guide, logo
└── dist/                 The built site. Made by the build and not kept in Git.
```

The Releases page is also indexed by the site search. Each paper and each version is its own result, read from `releases.txt` by `src/content/pages/releases.py`. Keep the layout of a neighboring entry, or the build stops.

| Source | Responsibility |
| --- | --- |
| **Content** | |
| `src/meta/catalog.json` | Every page, subject, map, test topic and glossary entry, with addresses, dates and links |
| `src/content/glossary/` | The article and the experiment of each glossary entry, and `kit.js`, the helpers that the experiments share |
| `src/content/lessons/shadows/shadows.txt` | The article of one page, with its controls, examples and references |
| `src/content/lessons/shadows/shadows.js` | Behavior for this page only |
| `src/content/lessons/shadows/shadows.svg` | The inside of the drawing for its card and masthead |
| `src/content/tests/questions.txt`, `src/content/tests/exercises.txt`, `src/content/pages/figures.js` | Multiple-choice, written and interactive questions |
| `src/content/tests/skills/`, `src/scope/` | For each page, the descriptions of its questions and its [scope file](#the-scope-file) |
| `src/content/pages/releases.txt`, `releases.js`, `releases.py` | The Releases page, its filter and its search entries |
| `src/images/`, `src/fonts/` | Outside images and the display typeface, copied unchanged |
| `src/papers/` | Papers written for the site and the files that belong to them. The build copies them unchanged to `dist/assets/papers/`. [Write the paper](#write-the-paper) has the rules. |
| **Shared look and behavior** | |
| `src/content/lessons/neural/neural.html` | The Neural Networks article, and the shell that every page shares. Preserve the first h1 and the boundaries of the article. |
| `src/content/pages/style.css`, `src/content/pages/assets/mark.svg` | Colors, layout, components and the logo |
| `src/content/pages/shared.js` | Bookmarks, filters, dialogs, contents and the reusable controls |
| `src/content/pages/finder.js`, `src/build/search_index.py` | The panel of Browse and Search, and [how search ranks a page](#how-search-ranks-a-page) |
| `src/content/pages/settings.js`, `look.js`, `theme.js` | The settings, how they change the page, and the copy that runs before the page is drawn |
| `src/content/pages/footer.py`, `src/content/pages/menus.css` | The footer, and the look of the footer, the settings and the panel |
| `src/content/pages/learning.py`, `src/content/pages/journey.js`, `src/content/pages/learning.css` | [Learning routes](#learning-routes) |
| `src/content/pages/directory.css`, `src/content/pages/fieldwork.css`, `src/content/pages/orbit.js` | Styles for the main pages and for investigations, and a model that a lesson and the Laboratory share |
| **Pages with a look or a list of their own** | |
| `src/content/pages/front.py`, `src/content/pages/front.js`, `src/content/pages/zoom.js` | The Welcome page: its text and layout, the cannon, the suggestions and the zoom |
| `src/content/pages/about.txt`, `src/content/pages/about.js` | The About page. It comes from the `pages` array of the catalog. |
| `src/content/pages/poster.css` | The look of Welcome and About |
| `src/content/pages/paths.py`, `src/content/paths/trails.txt`, `src/content/pages/paths.js`, `src/content/pages/paths.css`, `src/content/pages/deep.css` | Lesson Paths: the broad and focused paths, the choices at the end of a page and the reader’s progress. `deep.css` holds the look of `paths.html` only. |
| `src/content/pages/topics.py`, `src/content/pages/topics.js`, `src/content/pages/topics.css`, `src/content/topics/`, `src/content/lessons/investigations.txt` | The Laboratory and its simulations |
| `src/content/pages/projects.py`, `src/content/pages/projects.js`, `src/content/lessons/extensions.txt` | Projects, comparisons and the extension challenges of tutorials |
| `src/content/tests/tests.js`, `src/content/tests/tests.css` | The Tests page: setup, questions, results and their styles |
| `src/spaces/chessboard.js` | The rules and the board used by the chess lessons and the tests |
| **Tools** | |
| `src/build/build.py`, `src/build/edition.py` | The parser, page generation, cross-links, dates and directories |
| `src/build/check.py`, `tests/verify.cjs`, `tests/fieldwork.cjs` | The checks |
| `src/build/quality.py`, `src/meta/quality-debt.txt`, `src/build/assess.py` | The quality bar, [the repair list](#the-repair-list) and the question descriptions |
| `tests/test_quality.py`, `tests/test_citations.py`, `tests/test_latex.py` | Tests of the status rules, the citations and the LaTeX lesson |
| `src/build/paper_proofs.py` | The check of the Lean companions of the papers |
| `src/build/new_lesson.py`, `src/build/add_lesson.py`, `tests/test_new_lesson.py` | Starting a page, adding a file from the lesson generator, and the test of the scaffold |
| `src/build/stamp.py`, `src/meta/revisions.json` | The time of the last update, and the text fingerprint of each page at that time |
| `src/build/offline.py`, `src/content/pages/offline.js` | The unfinished packer described under [The optional single file](#the-optional-single-file) |
| **Listings shown in lessons** | |
| `src/spaces/network.py`, `src/build/model_file.py`, `src/content/lessons/zeta/zeta.py` | Neural exercises and precomputed tuning scores. The builder inserts the first two into the lesson. |
| `src/content/lessons/database/accounts.py` | A small web server, shown in full in the lesson that uses the line `__ACCOUNTS__` |
| `src/content/pages/fluid.js`, `src/content/pages/fluid-page.js` | The simulator in Meteorology and Fluid Dynamics II. Lines `// == name ==` divide it into parts. A line `__FLUID name__` in flows.txt shows one part on the page, and `__FLUID__` in flows.js is replaced by all of fluid.js, so the listings and the running program cannot differ. |
| `src/spaces/pebble/` | Source of the small operating system in The Operating System. A line `__FILE name__` in an article is replaced by the escaped file when the page is written. This happens after words are counted, so listings do not add to the reading time. |
| `src/content/paths/`, `src/build/series.py` | Plans for a series of lessons, drafts, and the program that checks them |
| **Guides** | |
| `docs/INTRODUCTION.md`, `docs/DESIGN.md`, `docs/STYLE.md` | The introduction, this document and the style guide. Readers can download the last two from Contributing. |
| `README.md`, `src/meta/VERSION.txt`, `LICENSE` | What the project is, which version this is and its terms |

### Plan a series of lessons

A long subject needs a plan before its first lesson, so that several authors can share it and a reader can see what is missing. The plan for the bar exam stands in `src/content/paths/californiabar.json`. It names thirty lessons in eight groups. For each lesson it gives the title, the outcome, the lessons it requires, the exams it serves, the topics it must teach, a first experiment, a transfer problem and the sources to open first. The program `src/build/series.py` reads it.

```sh
python3 -B src/build/series.py
python3 -B src/build/series.py brief negligence
python3 -B src/build/series.py start negligence
python3 -B src/build/series.py check negligence
python3 -B src/build/series.py add negligence
```

Write drafts in a copy of the project and add them with `--from`, as in `python3 -B src/build/series.py add negligence --from ~/copy/src/content/paths/drafts/negligence`.

| Command | What it does |
| --- | --- |
| Without a word | Lists all lessons and says which are written, which can be written next and which wait for another |
| `brief` | Prints everything the plan asks of one lesson |
| `start` | Writes a draft folder in `src/content/paths/drafts`, with a titled section for every topic. The build ignores drafts. |
| `check` | Compares a draft or a finished lesson with the plan and names every gap |
| `add` | Rehearses the whole step in a temporary copy. Then it moves the draft into the site with its catalog entry, questions, test and place on a map, stamps it, builds and checks. It refuses a draft with a gap and waits while another author is adding. |

The tutorial Become a Lawyer in California opens the series. A line `__SERIES californiabar__` in its article becomes the list of lessons, and a planned lesson turns into a link when the catalog has it. `check.py` compares every finished lesson with the plan and lists what is missing. All thirty lessons in the plan are now written. `add` kept the first two on the branch of the opening page and gave the series a map of its own with the third.

**What every lesson of this series needs**

1. **One section for each topic,** with the id from the plan. You may add sections. If you change a topic, change the plan first and say why in your handover note.
2. **The law itself as the source.** Cite the section of the code, the rule or the decision. A course outline or a commercial study guide can lead you to a rule, but it does not support one.
3. **The date.** The opening note says “Law checked on” with the day, and that the page is general information and not legal advice.
4. **The general rule first.** Most of each lesson teaches the law that the Uniform Bar states share: federal law, the common law, the uniform acts and the restatements. Say which one a rule comes from. Put each difference in a box, `<div class="callout"><strong>In California</strong><p>…</p></div>`, and give both answers to the same facts if they differ. `series.py check` asks for at least one box.
5. **A way to argue.** Work one fact pattern from the issue to the conclusion, with the better argument for each side.
6. **Questions of our own.** Write at least as many as the plan asks for, two or more for each topic and one with a written answer. Never copy or closely imitate a question from an exam or a course, because those belong to their publishers.
7. **A review by a lawyer** licensed in California before a page claims to be reviewed. Until then, the page stays a Preprint.

Never write that the series qualifies a reader to practice, replaces law school or predicts a score.

**Questions in one file.** A draft may keep its questions in `quiz.txt`. `check` and `add` turn it into the three usual files. A line with `#` names a skill and its section, as in [Describe each question](#describe-each-question). Each line below it is one question, with its difficulty, reasoning and misconception.

```text
# duty|Duty of care|duty|Go through the duty table again|Find the duty in a new case
2 apply|A question?|Right answer|Wrong|Wrong|Wrong|The reason|2=The wrong idea behind the second wrong answer.
1 recall|fill|The rule asks for [[reasonable]] care.||The reason|The wrong idea.
```

**When the exam changes.** The field `exams` in the plan holds the first and last sitting of each exam. Read the State Bar’s notices again before you write a lesson and at least twice a year, then update `checked`. The proposal for a California paper is due by February 26, 2027. Compare the lesson on employment law with the approved scope, and review every entry marked `possible`.

### Use the lesson generator

The tutorial Make a Conscipendium Lesson has a form that writes all parts of a lesson and saves them as one file. The generator requires seven questions to join an existing topic or 60 for a new one. These checks happen before the [builder’s checks](#how-a-test-is-put-together). `src/build/add_lesson.py` adds that file to the site, with its questions, its place on a map and its test.

```sh
python3 -B src/build/add_lesson.py horizon.lesson.json --try
python3 -B src/build/add_lesson.py horizon.lesson.json
```

The option `--try` builds and checks a temporary copy and leaves the project untouched. When a rule affects generated lessons, check the advice in `review` in `src/content/tutorials/makelesson/makelesson.js` against it.

## Describe a page in the catalog

Each lesson has one entry in `src/meta/catalog.json`. The builder uses it for the homepage card, search, filters and links.

```json
{
  "id": "shadows",
  "reviewStatus": "preprint",
  "key": "shadows",
  "name": "How Shadows Change",
  "url": "shadows.html",
  "topic": "Geometric optics",
  "cats": ["atmosphere", "mathematics"],
  "created": "2026-12-14",
  "updated": "2026-12-23T06:18:12Z",
  "aliases": "sun angle light shadow tangent",
  "related": ["weather", "calculus"],
  "description": "Predict a post’s shadow and test the effect of changing the Sun’s elevation."
}
```

| Field | What it does |
| --- | --- |
| `reviewStatus` | Developer-selected [review status](#select-a-review-status) for lessons, tutorials and case studies |
| `id` | Names the source files and identifies the page everywhere. It never changes. |
| `key` | Stores the bookmark and progress in the reader’s browser. It never changes. |
| `url` | The file name of the finished page. Change it only as [Rename a page](#rename-a-page) describes. |
| `name` | The title, in title case. The title of a tutorial also [completes “How to …”](STYLE.md#tutorial-titles). |
| `was` | Optional. Earlier titles, as a list. Search still finds the page by them. |
| `topic` | A narrower label than the subject, shown at the top of the page and used by search |
| `cats` | Subject keys. The first is the main subject and appears on the card. The others make the page visible in more filters. |
| `aliases` | Words that a reader might search for and that the title does not contain |
| `related` | Ids of pages to list at the end. Add the link in the other direction by editing the other entry. |
| `description` | One or two sentences for the card, as [STYLE.md](STYLE.md#words-in-the-interface) describes |
| `created`, `updated` | See [Dates and times](#dates-and-times) |

`id`, `key` and `url` are unique across all kinds of pages. Use plain text in these fields and in headings. Avoid HTML, straight double quotes and vertical bars there. The files compile into pages without a filter, so read a contribution before you build it.

The builder counts the words in the sections, including headings, numbers and static exercises, but not what a script writes. Reading time is that count at 130 words per minute, rounded up to five minutes.

A subject should hold at least two lessons. Before you add one, look for a subject that could take the lesson, or widen the name of an existing one. When you merge two subjects, add the old key to `movedCategories` so that saved links to it still work.

### Rename a page

A page keeps its `id`, its `key` and its saved bookmarks when its name changes. Give it the new `name` and add the old one to the list `was`, so that search still finds it. Then change the title wherever another page names it. Nothing else has to move. Most addresses still carry the title that a page had when it was made.

A page that changed only because another page got a new title has nothing new for its readers. Record its text with `python3 -B src/build/stamp.py --names optics light`, which leaves the update time alone. A new date would hide the real updates.

If the address has to change too, give the page a new `url` and add the old address to `movedPages`, for example `"let-there-be-light.html": "artificial-light.html"`. The builder then writes a small page at the old address that leads to the new one and keeps the section after the `#`. Change links in other lessons to the new address, and never use the old address for another page.

### Consolidate lessons without losing their addresses

When two lessons become one, keep the retained page ID and use distinct section IDs for the inherited chapters. Add each removed URL to `movedPages` and its former ID to `mergedLessons`. The latter entry records the old `url`, the retained page ID as `target`, the initial chapter as `entry`, and an `anchors` mapping from every old section ID to its retained section ID. These mappings power both linked and portable edition redirects and local progress migration. Never reuse a removed ID or URL.

Move the questions, skill descriptions, scope coverage, links and interactive scripts before deleting source files. Update paths and test groups so that no removed page remains a stop. Preserve old completion records as history; a completed chapter is not a completed combined lesson. Recheck old deep links, bookmarks, saved routes and assessment history in both editions.

## Dates and times

After the last visible edit to a catalog page, run `stamp.py` with its id. It accepts lessons, tutorials, case studies, site pages such as About and glossary entries. To stamp two pages you have actually revised, use their ids together.

```sh
python3 -B src/build/stamp.py optics light
```

The command reads the clock and writes `updated` in `src/meta/catalog.json` to the second, as in `2026-12-23T06:18:12Z`. The Z means Coordinated Universal Time (UTC). Never type or estimate the time. Keep the original UTC date in `created`, even after a rewrite. The builder supplies the [two footer lines](STYLE.md#update-times) and the metadata.

| Change | Action |
| --- | --- |
| Correction to a page’s wording, title, experiment or illustration | Stamp the affected page, then build and check. |
| New page | The generator sets both dates. Stamp the finished draft. On the creation day the first stamp can also set `firstStamp`, used to order new arrivals. Preserve it. |
| A new title on another page, which changes only its name here | Run `stamp.py --names` with the ids. The dates stay. |
| Guide edit, file copy or rebuild with no change to a catalog page | Leave the page dates alone. |

**What is checked.** The command records a fingerprint of a page’s `.txt` file in `src/meta/revisions.json` when that file exists. Leave this file to the command. For lessons, tutorials and case studies, `check.py` compares the current text with the recorded fingerprint when the update time is unchanged. New text files with no record produce a reminder. This comparison misses changes to JavaScript, drawings, catalog fields and the article in `neural.html`. It also skips glossary entries and About.

Catalog preparation and `check.py` reject incomplete or future lesson and case stamps. Keep a historical date of unknown precision separately as `previousUpdated` when making a real revision. Never infer a time from a bulk copy. In Python, `edition.now()` reads the clock, `edition.moment(value)` parses a stamp and `edition.when(value)` formats it for the reader.

## Article grammar

For a lesson, tutorial or case study, the first line is a lead paragraph. [Glossary articles](#add-a-glossary-entry) start with their first section. Each source block occupies one physical line, except for [fenced code](#code-to-copy-in-a-lesson). Blank lines are ignored. The compiler creates the h1 and the overview section. Use stable section IDs once each. The first `# ` heading ends the overview and starts the article. Use a space after the line prefixes `#`, `##`, `=` and `?`. The excerpt below illustrates the grammar and works with the [script below](#interactive-components). A complete lesson also needs a transfer problem and verified sources.

```html
<p class="lead">The Sun climbs from 30° to 60° above the horizon. Does the shadow of a 2 m post shrink by half?</p>
<p class="note">You will use division and a right triangle to predict a shadow. The measurements are invented.</p>
# geometry|The shadow triangle|First principles
Stand a post upright on level ground. Trace the edge of its shadow from the foot of the post to the tip. Imagine a straight ray from the top of the post to that tip. The post and the ground meet at a square corner, making a right triangle with the ray.
The angle between the ground and the ray at the shadow tip is the Sun’s <strong>elevation</strong>. Call it α, read “alpha.” At a fixed angle, doubling the height doubles the shadow length. The triangles have the same shape, so the ratio of height h to shadow length L stays the same. We call that ratio the <strong>tangent</strong> of α, written tan α.
Start with tan α = h / L. Multiply both sides by L to get L × tan α = h. Divide by tan α to find the shadow length.
## Compute a prediction
= L = h / tan α
At 30°, the tangent is about 0.577. Divide 2 m by 0.577 and you get about 3.46 m.
<div class="lab pad"><h3>Change the angle of the Sun</h3><p class="guide">Predict the length at 60°, then move the slider.</p><div id="shadowsAngle"></div><div id="shadowsRead" class="valueBox" role="status">At 30° the shadow is about 3.46 m long, longer than the post.</div><p class="note">The post is 2 m tall. The ground is level and the Sun is treated as a point.</p></div>
At 60°, the tangent is about 1.732. The angle doubled, but its tangent tripled. The shadow is one third as long, about 1.15 m.
? What happens at 45°?|At 45° the two shorter sides of the triangle are equal. Their ratio is one, so the shadow is as long as the post is tall.
# sources|Sources and assumptions
Derived from the tangent of an angle in a right triangle.
```

A plain line becomes a paragraph. The optional third field on a section creates a group label in the contents. A line beginning with HTML is passed through as a complete block, except that a line beginning with a strong tag, an emphasis tag or a link remains paragraph text. Use HTML entities for less-than signs and ampersands. Avoid literal pipes in shorthand questions. Use explicit details and summary elements for more complex answers. Do not include a second document shell, structural section tag, inline event handler or script in the article. Use relative links such as `atmospheric-physics.html#radiation` and external HTTPS references. Keep earlier URLs and fragment IDs stable.

### Numbered citations

A citation has two parts: a mark in the text and one line for the work in the sources section. The build turns the mark into a number that opens the entry, and gives the entry a link back to each place that cites it.

```html
The first sunflower lemma appeared in 1960.[^erdos-rado] A later proof is shorter.[^rao, section 2]
# sources|Sources and further reading
~ erdos-rado|Paul Erdős and Richard Rado, <a href="https://users.renyi.hu/~p_erdos/1960-04.pdf">Intersection Theorems for Systems of Sets</a>, 1960. The lemma and its first proof.
~ rao|Anup Rao, <a href="https://arxiv.org/abs/2509.14790">The Story of Sunflowers</a>, 2025. The history and the name.
```

The reader sees “The first sunflower lemma appeared in 1960.<sup>[1]</sup> A later proof is shorter.<sup>[2, section 2]</sup>”

- **The short name** after `^` and `~` begins with a letter and uses lower-case letters, digits and hyphens. Readers never see it. Keep it when you revise the page, because it is part of the address `#source-rao`.
- **The number** comes from the order in which the text first cites the works. Never type one. Add or move citations freely and the build numbers them again. A work keeps one number however often it is cited.
- **The place** follows a comma: `[^rao, p. 14]`, `[^code, § 1102(a)]`. It cannot contain square brackets.
- **Two works** stand next to each other: `[^erdos-rado][^rao]`.
- **Where it works:** paragraphs, the lead, lists, tables, captions, callouts, timeline entries, tutorial steps and the answer to a `?` question. It also works in glossary articles. It does not work in a heading, a link, a button or the question of a `?` line, and text that a script writes needs an ordinary link. Marks inside code stay as typed.
- **The source lines** stand together in one block. Each occupies one line, and it needs no other markup. A book without an address is written the same way, without a link. Paragraphs before and after the block remain ordinary text, for example for further reading or for what you calculated yourself.

The build stops when a citation has no source line, when a source line is never cited, or when two lines share a short name. Citation numbers are not counted as words and do not enter the search.

Older pages link their sources in the sentence and list them at the end without numbers. They stay valid until somebody expands them. To convert one, write a `~` line for each work, put a mark after each sentence that relies on it, and check the passage again as you go. `src/content/lessons/climate/climate.txt`, a lesson, `src/content/casestudies/sunflower/sunflower.txt`, a case study, and `src/content/tutorials/bread/bread.txt`, a tutorial, show the finished form.

### Code to copy in a lesson

Lessons can also use the tutorial code fences for copyable examples. Start a fence with three backticks followed by `file#example-id|Caption`, then end with three backticks on a line of their own. Lesson examples preserve literal braces and line breaks. Keep IDs unique. Test both the individual steps and the complete example.

## Interactive components

The script runs after the page has its markup and shared helpers. Wrap declarations in a function to keep names local. Begin with a semicolon so that a preceding expression cannot run into the function. This example uses the two ids from [Article grammar](#article-grammar).

```js
;(function(){
  sliders('#shadowsAngle', [['Sun elevation (°)', 5, 85, 1, 30]], angle => {
    const length = 2 / Math.tan(angle * Math.PI / 180)
    const comparison = angle === 45 ? 'as long as the post'
      : angle < 45 ? 'longer than the post' : 'shorter than the post'
    $('#shadowsRead').textContent =
      'At ' + angle + '° the shadow is about ' + round(length, 2) + ' m long, ' + comparison + '.'
  })
})()
```

Check the first result against the calculation in the article. At 45° the shadow should read 2.00 m and match the post. At 60° it should read 1.15 m and be shorter. Check the comparison as well as the number.

| Helper | Contract |
| --- | --- |
| `$(selector)`, `$$(selector)` | First match or array of matches |
| `sliders('#id', rows, draw)` | Rebuild controls from label, minimum, maximum, step and default tuples. Calls draw with numeric values initially and on input. Reserve idParam0, idParam0Value and subsequent indices. |
| `range(element,id,label,min,max,step,value,fn,format)` | Append one labeled slider. Call your render function once yourself. |
| `bank('#id', labels, choose, first)` | Accessible toggle buttons. Calls choose with initial index zero unless overridden. Pass −1 for a question without a selected answer. |
| `practice('#id', rows)` | Supply one array per exercise in the order prompt, unit, numeric answer, absolute tolerance, hint and worked solution. The helper checks on click or Enter. |
| `graph('#id', series, bounds, xLabel, yLabel)` | Supply an SVG with viewBox 0 0 620 354. Each series is a name, array of numeric x/y pairs and a CSS color token such as red. Bounds are xmin, xmax, ymin, ymax with nonzero spans. |
| `plotChart('#id', series, bounds, xLabel, yLabel, marks)` | The same idea for an SVG with viewBox 0 0 620 340. It accepts any number of series, skips points outside the bounds, and labels single points given as x, y, name and color. |
| `svgSeg`, `svgTag`, `svgArrow`, `commas` | Return one SVG line, label or arrow as text, or a whole number with thousands separators. Colors are token names. |
| `askSeries('id', rows, labels, start)` | Ask one question after another. A row is the question, the index of the right answer, the explanation and, if needed, its own answers. The article supplies elements with the id endings Ask, Pick, Read and Next. |
| `allowMotion(on)` | Records the reader’s choice about motion and applies it. |
| `reduceMotion()` | True if the reader asks for less motion, or if the device does and the reader has not allowed motion here. Test it before you start anything that moves. |
| `pref(key,value)` | Read a value from the browser, or store one. Give one argument to read. |
| `toast(text,label,action)` | A short message at the foot of the window, with an optional button such as Undo. |
| `fill(key,value)`, `when(key,value)` | Settings in tutorials, as [Add a tutorial](#add-a-tutorial) explains |
| `round(n,d)`, `esc(text)` | Format a finite number to d places or escape plain text for HTML content. Use textContent for user input. |

Bind to elements that your article created. Stop long-running timers, observers and sound when the reader leaves, on `pagehide`. Use ordinary links for navigation, keep addresses flat, and do not write a host name into a script.

For a card illustration, use a 400 by 224 coordinate system. The builder supplies the outer svg with no fill. A useful diagram shows one physical or mathematical relationship. [STYLE.md](STYLE.md#drawings) has the rules for colors and lettering.

## Outside images

Public-domain images obtained online are explicitly permitted on lessons, tutorials and case studies when they provide evidence or teach a specific concept. Obtain the original asset, verify its individual public-domain status (for example an identified U.S. federal employee work or a valid public-domain dedication), and record the creator, agency, original page and asset address, acquisition date, rights basis, and modifications. Do not assume that every photograph on a government page belongs to the government; check third-party credits. NASA, NOAA and NWS product legends should remain intact; do not imply agency endorsement. Preserve a local copy only when redistribution is authorized, and write an accessible description of the important evidence. If a download or license check is blocked, link the source and clearly mark the illustration pending instead of using a misleading substitute.

[The style guide](STYLE.md#outside-images) says when an image is required, which licenses are allowed and what the caption holds. A case study of a real event, person, place or product needs at least one outside image. Tutorials and other case studies are encouraged to have them. This section covers the work with the file.

1. **Find the original.** Start with archives that state the rights for each item, such as Wikimedia Commons, the Library of Congress, NASA, NOAA, a national museum or a patent office. Follow a copy back to its first publisher.
2. **Read the page of the file.** Note the creator, the date, the license and the address. On Wikimedia Commons, read the license of the file itself and any warning below it.
3. **Save one copy** in `src/images/`. Begin the name with the id of the page, as in `apollo13-service-module.jpg`, and use only lower-case letters, digits, hyphens and full stops. The builder copies PNG, JPEG, GIF and WebP files unchanged to `assets/images/`.
4. **Make it a sensible size.** A photograph 1,600 pixels wide is enough, and most files should stay below 500 KB. Do not reduce a chart, a map or a scan until its small print is lost. Preserve a scientific record as issued, including its time, scale, legend and credits. Put a mark or an arrow in a separate copy or in the text.
5. **Place it** with the markup below, on one physical line, after the question that the reader should bring to it.
6. **List it** in the sources of the page with its creator, address and license. An image page does not count toward the minimum number of sources unless the text also relies on it for a claim.

```html
<figure class="evidence"><a href="assets/images/shadows-post.jpg"><img src="assets/images/shadows-post.jpg" width="1600" height="1067" loading="lazy" alt="A fence post at noon. Its shadow reaches less than half the height of the post."></a><figcaption>A fence post at noon in Tucson, Arizona, 21 June 2024. Photograph by A. Example, <a href="https://commons.wikimedia.org/wiki/File:Example.jpg">Wikimedia Commons</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Resized.</figcaption></figure>
```

The width and height are those of the file, so that the text does not jump while the image loads. The link opens the full image. The example is invented, and `tornado2021.txt` holds real ones. Do not load an image from another site, and do not use an external script. The same markup works in lessons, tutorials and case studies.

**Check it.** Compare the file with its original. Read the caption alone, and then the article without the image. Look at the figure at phone width, with enlarged text and in both themes, and make sure the reader can inspect fine detail. Identify an old forecast or map as historical. `check.py` confirms that the file exists. It does not know whether a case study needs an image or whether a license allows it, so both remain yours to check.

## Known weak spots

Older articles can predate a rule. Start with the current catalog and the latest [check output](#what-the-checks-catch). Look at the page itself, including older pages the warnings skip. Keep dated totals in the project review with the files counted and the method used.

| Where to look | What to check | Repair |
| --- | --- | --- |
| Contents list | Question headings or numbered sessions | Retitle by subject. Keep the section ids. |
| First screen of each experiment | Can the reader predict a result before touching a control? | Say what to change and what stays fixed. Explain the outcome afterward. |
| Answer after a keyboard change | Can a reader hear the result once without moving focus? | [Test the settings](STYLE.md#test-the-settings) and correct the announcement. |
| Measured, disputed or consequential claims | Does each source support this statement under these conditions? | Start with health, law, money and safety. Verify the original passage and narrow unsupported claims. |
| Exploration, linked paper and research register | Do the versions, corrections, credits and scope of the checks agree? | Link the correction beside the affected result. Preserve earlier versions and public ids. |
| Motion in older scripts | Does the gear stop movement even when the device allows it? Check the moving signal in `neural.js` in particular. | Use `reduceMotion()` and give the reader a still alternative. |

## Decisions and their reasons

Each of these choices will look odd to somebody one day. Read the reason before you reverse one, and add a row when the project settles something new.

| Decision | Reason | What would change it |
| --- | --- | --- |
| Static pages with no framework and no outside script | The site works from a disk, on any host and without maintenance. | A need that a static page cannot meet |
| One edition, built from `src` | The single file fell behind after every change. | Somebody who tests and maintains it |
| Sections, never sessions | Readers know their own day better than an author does. | Nothing so far |
| Titles of tutorials complete “How to …”, and titles of lessons name their subject | A tutorial is something the reader does. A lesson explains something. The project owner decided this on 29 December 2026, after seeing the rule on lessons too. | Nothing so far |
| Floors for length, sources, sections and activities, and no ceiling | Short pages turned out to lack parts of their subject. The project owner set a floor of 3,000 words for every lesson and case study on 30 December 2026 and asked for vastly stricter requirements everywhere else. This replaced “No target length.” | The project owner |
| Every lesson and case study has a scope file | A case study about a tornado outbreak was published without its weather. A list of required parts, written before the draft, makes such a gap visible. | A better way to catch a page that misses its subject |
| Older pages stand on a repair list | A stricter rule must not stop work on every page at once. The list may shrink and never grow. | An empty list |
| Paths in place of a series | A reader who finishes a page wants a choice, not a queue. | Evidence that readers get lost in the maps |
| Each page stands on the maps once | One place keeps the page’s progress and its “Next” link clear. The field `leads` covers the second place. | A page that two maps truly need |
| Outside images are welcome, and required in case studies of real events and products | A photograph or a record lets readers judge the evidence themselves. The project owner decided this on 25 December 2026. | Nothing so far |
| Simulations stand apart from lessons, on a page of their own | A reader can play before deciding to read, and return without looking for a paragraph. | Nothing so far |
| Rust code may go to an outside compiler, after a press of a button | No full Rust compiler fits in a page. The small interpreter stays the first choice and sends nothing. | A compiler that runs in the browser |
| Our own research stands at the end of a lesson, under a name and a warning of its own | Readers may enjoy new work, but must never take it for settled knowledge. | Nothing so far |
| AI agents are credited as contributors, with their model and maker | Readers deserve to know who did the work. An AI agent cannot answer for a mistake, so the page also says whether a person checked it. | Nothing so far |
| Four modes, each with rules of its own | Finding out, learning, proving and remembering need different help and different feedback. | Readers who cannot tell them apart |
| Descriptions of questions stand in a file for each page | Several people can describe questions at once, and the older question files stay as they were. | Nothing so far |
| Readers mark their own paragraphs | No program on the page can judge a text, and nothing is sent away. | Nothing so far |
| Tests stand apart from lessons | A reader can test a subject without having read our page on it. | Nothing so far |
| Progress only in the browser | It keeps the promise of privacy. The cost is that a reader loses it with a new device. | A way to carry it over without an account |
| Update times in UTC, to the second | Contributors in different time zones can tell which version is newer. | Nothing so far |
| Browse and Search are one panel | Readers had to know whether they wanted to look around or look something up before they could begin, and a search lost its filters. The project owner asked for one on 29 December 2026. | Readers who miss a plain list |
| The Exploration has one box in the contents list, with the titles of its papers | Its name stood above every section, and no reader could see which papers it held. The project owner asked for the box on 2 January 2027. | A list of papers so long that readers cannot reach the sources |
| Search ranks pages by a score and corrects slips | A question typed in full found no title, a missing letter found nothing, and long lists came in no useful order. The project owner asked for a smarter search on 2 January 2027. | Searches whose best answer does not come first |
| Lessons stay quiet, and a few pages have a look of their own | Display pages invite. Lessons need the reader’s attention for the subject. | A lesson that readers find dull for want of color |

## Acceptance checks

Work through this list before you call a page finished, whether you are a person or an AI agent. Do the parts that match your change.

### Decide whether a page passes

Use separate passes for evidence, teaching and operation. Never average the results. One failed requirement blocks release even when every other check passes.

| Pass | Evidence to inspect | Acceptance test |
| --- | --- | --- |
| Truth | For each central claim, locate the section, exact passage in two independent works, conditions and strongest counterexample. | Remove one source. The remaining evidence still supports the exact wording. Trace shared data back to its origin. |
| Coverage | Compare the title, scope, prerequisites, examples and assessment side by side. | Every dependency is introduced in order and every stated outcome has a worked application and an unfamiliar task. |
| Reproduction | Recalculate with independent arithmetic or a second implementation. Give inputs, units, rounding and a tolerance chosen before the test. | The result agrees within the stated tolerance. Resolve disagreements before changing that tolerance. |
| Function | Test every instructional control at its default, boundaries and invalid inputs, then reset and revisit. | The output, explanation and graphic agree. Invalid input produces a useful recovery message and no stale result. |
| Access | Complete the task with keyboard alone, at 360 pixels, at 175% text, in each palette and with reduced motion. | Focus stays visible. Every essential change and chart has a text equivalent. No instruction depends on hover or color. |
| Correction | Repeat the failed test on the corrected version. Inspect every dependent answer, caption, figure and linked application. | The original failure stays fixed and an adjacent valid case still works. Add a regression test when repeatable. |

For a factual or safety error, stop distribution immediately and tell the owner what is affected. For a missing explanation, inaccessible control or ambiguous answer, keep the edition in draft until repaired. A purely cosmetic issue may wait only if it violates no requirement. At handoff, give the page id, failed example, expected and observed behavior, fix and retest result. Leave unrun tests explicitly open. Store no reviewer details in the site.

### After every change

Read the changed passage with the paragraphs before and after it. Use the [short style review](STYLE.md#the-short-version), then follow the row that fits. Combine rows for a change that affects several parts.

| Change | Check before handing it over |
| --- | --- |
| Page correction | Keep the section id. Check dependent questions, links and search words. [Stamp the page](#dates-and-times), build, run `check.py` and open the changed section. |
| New or rewritten page | Do the page checks above and the relevant [review below](#for-a-new-or-rewritten-page). |
| Script or test question | Run `node tests/verify.cjs` after the build. Try the changed behavior, a plausible mistake and a correct answer. |
| Shared layout, behavior or builder | Follow the [shared file checks](#for-a-shared-file). |
| Guide only | Check links between both guides, headings, code examples and agreement with the implementation. Run the structural check for the style table. On the next build compare the guides in `dist/assets` with the originals. No page stamp is needed. |

### For a new or rewritten page

**Choose the evidence of learning.** For a lesson, solve the transfer problem. For a tutorial, follow the steps from the stated starting point and check the finished result. For a case study, defend a decision using only the evidence available at the time. For a glossary term, distinguish a new example from a near miss.

**The bar**

- Run `python3 -B src/build/quality.py --strict ID` and repair every fault. No exemption applies to this check.
- Read the title alone and write ten things a stranger would expect to learn. Find each one on the page.
- Compare every line of the [scope file](#the-scope-file) with the sections it names. A section that mentions a part does not cover it.
- Confirm the [selected label](#select-a-review-status) and its word floor. Meet every requirement for [independent approval](STYLE.md#a-second-reader) before promotion.

**The explanation**

- Read the page once against the four priorities at the start of this document. For a revision, confirm that every item on your list of what the page teaches is still there.
- Review the first use of every unfamiliar term, including terms in examples and controls. Read the transitions aloud. Check that a newcomer can explain the mechanism and use it in a changed case without leaving the lesson.
- For each step in the answer, find where the page teaches it or names it as a prerequisite.
- Check that the lesson has sections and no sessions, and that no sentence tells the reader when to stop. Open three sections from the contents list in any order. Each should say what it relies on.

**The evidence**

- Open every outside link. Confirm that each source says what the page claims, and that a new page has the number of strong sources it needs. Click a few citation numbers and the arrows that lead back.
- Check that every outside image has its creator, source and license in the caption, and that a case study of a real event, person, place or product has at least two.
- Read each test question as an expert who has never seen the site. Repair any that needs the page.
- If the page has an Exploration, check that the warning stands before the first result, that every finding has a status and that the credits are complete.
- Confirm that the finished page ends with its last update and, below it, the date it was created.

**The experiments**

- Check the default example independently and test extremes, blank input, zero denominators and invalid combinations.
- Try a second visit after leaving the lesson. Check for duplicate handlers.
- Test keyboard access, visible focus, enlarged type, narrow screens and both color themes. Inspect tables, long equations, labels and answer panels.
- Disconnect the network. The lesson and its experiments should still work. External reading links need a connection.

**The way in and out**

- Open the new article from the homepage, search, a related lesson and its direct fragment. Follow the choices at the end. Check the map for a lesson or tutorial. For a case study, follow the links in both directions and find its questions in the main lesson’s topic. Verify back navigation, combined filters, zero results and reset.

### For a shared file

- Record which source files changed. Rebuild in a clean copy and run all three commands. Confirm the expected page count and a unique search term.
- Look at one page of each kind, as [When you change a shared part](#when-you-change-a-shared-part) lists them.
- If a rule changed, review affected guides, checks and generator advice together. Automate only what the program can verify.

### When you hand it over

- Say what you changed, what you checked and how. Report any test you could not perform. “Not tested in Safari” is useful. Silence is not.
- Separate an author’s review from a trial with a reader, and a calculation from a specialist’s opinion.
- Distinguish the finished site in `dist` from the editable project in `src`.
- Leave publication and distribution decisions to the project owner.

## Human-readable code is required

All code must be completely human readable. This includes source files, generated code delivered to a browser, scripts, styles, markup, drawings, tests, examples and snippets in articles. Keep the readable version in the project and ship it without minification, obfuscation or packed executable strings. Fix generation in the template so the next run preserves the improvement.

Use the conventions in STYLE.md. Review the actual output as well as its source. A contributor must be able to trace an input to its result, locate the rule that changes it and change that rule safely without a decoder or a reformatter. Reject changes that fail this review.
