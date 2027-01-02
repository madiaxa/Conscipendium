# Papers

Papers written for Conscipendium, with the files that belong to them. The build copies this folder to `dist/assets/papers/` unchanged.

## Lean companions

Each row names a PDF, its Lean 4 source, one entry point and the limits of the formalization. First and revised editions share a file where the same mechanism is under study. Read the revised paper for corrections. The two original tiling companions were supplied with the papers. OpenAI Codex added the other first companions on 29 December 2026. On 2 January 2027 Claude Opus 5.6 wrote longer companions for the six papers on tilings and algebraic curves. These appear in the table, and the short first files are listed below it. Lean 4.37.1 accepted them on arm64 macOS that day with `-DwarningAsError=true`. NagataProof.lean covers its whole paper, apart from the rank examples that `algebraiccurves_nagata.py` computes. The other long files leave out the parts named in their rows. The 14 neural network companions compiled for the first time in the same run. They check calculations on the saved results, not the experiments. Files that begin with `import Mathlib` need Mathlib v4.37.1. The others need only Lean 4.37.1 with its bundled libraries.

Each neural network companion contains a calculation from the archived experiment as well as a statement about the method. The first seven studies use `optnet-review.json` or, for boundary merging, all 4,500 pairs of recorded losses. The next four use `optnet-transfer.json`. Differences are rounded to millionths before addition, with ties rounded to even. The three stream comparisons use the nine decimal places in `optnet-trials.csv`. The Python checker compares the Lean inputs with these files. Lean works on those numbers and makes no claim about how they were collected.

From this folder run `lean Nagata.lean` for one example. In the source tree run `python3 -B src/build/paper_proofs.py --lean` from the project root to check all registered companions. Add `--mathlib FOLDER`, with the folder of a built Mathlib v4.37.1, to include the files that import it. For one such file, run `lake env lean -DwarningAsError=true /path/to/NagataProof.lean` from that folder. Without the flag, the command only checks the inventory, entry points and archived inputs. A successful run of the compiler checks the statements in the files under their hypotheses. It does not establish unformalized claims, reproduce experiments or confer peer review.

| PDF | Lean source | Entry point | Scope |
| --- | --- | --- | --- |
| [bounded-monotile-F4.pdf](bounded-monotile-F4.pdf) | [F4Scales.lean](F4Scales.lean) | `contacts_iff` | Theorem A for every scale b ≥ 2 and Theorem C. Theorem B, the metric and the ball shape stay outside. |
| [aperiodic-model-geometries.pdf](aperiodic-model-geometries.pdf) | [ModelGeometries.lean](ModelGeometries.lean) | `extension` | Proposition 3 with its local rules and the shift argument in SL(2, ℝ). Propositions 2 and 5, the list in Theorem 1 and the geometry of Theorem 6 stay outside. |
| [tiling-review.pdf](tiling-review.pdf) | [ContactReview.lean](ContactReview.lean) | `contact_iff` | Closed interval contact after scaling to integer coordinates, including a single shared endpoint. |
| [finite-contacts.pdf](finite-contacts.pdf) | [FiniteContactsProof.lean](FiniteContactsProof.lean) | `contacts_finite` | No period in any degree, the finite contact list and the forced columns. The polyhedron theorem, the cited labelings and the assembly of Theorem A stay outside. |
| [compact-stacks.pdf](compact-stacks.pdf) | [CompactStacksProof.lean](CompactStacksProof.lean) | `theorem_B` | Theorem B, the forced stacks and the period test for a region with the stated volume. Its existence in every compact manifold and the remark on finite lists stay outside. |
| [tiling-four-children.pdf](tiling-four-children.pdf) | [FourChildrenProof.lean](FourChildrenProof.lean) | `no_repeat` | The 65 records, the infinite example, no repeated row, edge and label recovery and two obstructions. The step from an arbitrary tiling to its rows and both assembled theorems stay outside. |
| [algebraiccurves-nagata.pdf](algebraiccurves-nagata.pdf) | [NagataProof.lean](NagataProof.lean) | `nagata` | The inequality at very general points, both halves of the rank test and the thirteen-point example. |
| [optnet-dendrites.pdf](optnet-dendrites.pdf) | [Dendrites.lean](Dendrites.lean) | `table_counts` | Live parameters and allocated slots for all three architectures. |
| [optnet-dendrites-v2.pdf](optnet-dendrites-v2.pdf) | [Dendrites.lean](Dendrites.lean) | `table_counts` | Live parameters and allocated slots for all three architectures. |
| [optnet-event-merging.pdf](optnet-event-merging.pdf) | [EventMerging.lean](EventMerging.lean) | `prune` | Why a strict score ranking drops added boundaries, with a segment that violates the cap. |
| [optnet-event-merging-v2.pdf](optnet-event-merging-v2.pdf) | [EventMerging.lean](EventMerging.lean) | `prune` | Why a strict score ranking drops added boundaries, with a segment that violates the cap. |
| [optnet-expert-fatigue.pdf](optnet-expert-fatigue.pdf) | [ExpertFatigue.lean](ExpertFatigue.lean) | `rest` | Trace decay at the selected setting and a counterexample to a per-batch guarantee. |
| [optnet-expert-fatigue-v2.pdf](optnet-expert-fatigue-v2.pdf) | [ExpertFatigue.lean](ExpertFatigue.lean) | `rest` | Trace decay at the selected setting and a counterexample to a per-batch guarantee. |
| [optnet-sleep-replay.pdf](optnet-sleep-replay.pdf) | [SleepReplay.lean](SleepReplay.lean) | `drift` | A two-coordinate drift counterexample and fixed-encoder invariance. |
| [optnet-sleep-replay-v2.pdf](optnet-sleep-replay-v2.pdf) | [SleepReplay.lean](SleepReplay.lean) | `drift` | A two-coordinate drift counterexample and fixed-encoder invariance. |
| [optnet-slow-weights.pdf](optnet-slow-weights.pdf) | [SlowWeights.lean](SlowWeights.lean) | `contraction` | Exact contraction of the weight gap and the corrected measurement indices. |
| [optnet-slow-weights-v2.pdf](optnet-slow-weights-v2.pdf) | [SlowWeights.lean](SlowWeights.lean) | `contraction` | Exact contraction of the weight gap and the corrected measurement indices. |
| [optnet-steady-surprise.pdf](optnet-steady-surprise.pdf) | [SteadySurprise.lean](SteadySurprise.lean) | `steady_penalty` | Ordering of the scaled sigmoid inputs at equal spread and the printed endpoint contrasts. |
| [optnet-steady-surprise-v2.pdf](optnet-steady-surprise-v2.pdf) | [SteadySurprise.lean](SteadySurprise.lean) | `steady_penalty` | Ordering of the scaled sigmoid inputs at equal spread and the printed endpoint contrasts. |
| [optnet-urgency-votes.pdf](optnet-urgency-votes.pdf) | [UrgencyVotes.lean](UrgencyVotes.lean) | `split_credit` | Uniform tie credit for one through five leaders and the bias of preferring the first index. |
| [optnet-urgency-votes-v2.pdf](optnet-urgency-votes-v2.pdf) | [UrgencyVotes.lean](UrgencyVotes.lean) | `split_credit` | Uniform tie credit for one through five leaders and the bias of preferring the first index. |
| [optnet-gate.pdf](optnet-gate.pdf) | [Gate.lean](Gate.lean) | `soft_sign` | Sign preservation for a soft cue and independence from distractors under a correct hard cue. |
| [optnet-ranking.pdf](optnet-ranking.pdf) | [Ranking.lean](Ranking.lean) | `translation` | Translation invariance of an arbitrary readout of eight scaled differences. |
| [optnet-separation.pdf](optnet-separation.pdf) | [Separation.lean](Separation.lean) | `correct` | Sign cancellation and a sufficient bound on interference for correct recall. |
| [optnet-shortcut.pdf](optnet-shortcut.pdf) | [Shortcut.lean](Shortcut.lean) | `paired_bound` | The paired margin inequality assuming midpoint convexity. |
| [optnet-joint.pdf](optnet-joint.pdf) | [Joint.lean](Joint.lean) | `routing_obstruction` | Conflicting labels without task identity and the twelve paired comparisons with the linear model. |
| [optnet-spread.pdf](optnet-spread.pdf) | [Spread.lean](Spread.lean) | `trigger` | The shared gain threshold and the eight strict wins over the local rule. |
| [optnet-writes.pdf](optnet-writes.pdf) | [Writes.lean](Writes.lean) | `retained` | Retention under lower or equal cues and the twelve paired comparisons with last-write. |

The short first companions need no library and run in seconds. Lean 4.37.1 accepted them on x86-64 Linux on 2 January 2027.

| File | What it checks |
| --- | --- |
| [F4Tiling.lean](F4Tiling.lean) | Coverage and disjoint interiors at scale four, for every number system with the listed laws. |
| [AperiodicModels.lean](AperiodicModels.lean) | Gluing, the pointer and the short whole-number vector. |
| [FiniteContacts.lean](FiniteContacts.lean) | The 38 contacts in one projection window for one lift. |
| [CompactStacks.lean](CompactStacks.lean) | Slice counts and the period set for height 5/3 and turn order six. |
| [FourChildren.lean](FourChildren.lean) | The slope branches, the unique predecessor and the carry sum. |
| [Nagata.lean](Nagata.lean) | Triangular blocks and four finite profiles. |

## Mathematics and geometry

| File | What it is |
| --- | --- |
| `algebraiccurves-nagata.pdf` | OpenAI Codex, 29 December 2026. **Not peer reviewed.** A direct proof exposition using the 2026 cubic method and a two-way interpolation criterion. Four exact Taylor ranks and 11,697 finite profiles checked with Python 3.15.2. Run `python3 algebraiccurves_nagata.py` here. NagataProof.lean verifies the general proof. The editable text and ReportLab renderer are in `../papers/`. |
| `bounded-monotile-F4.pdf` | A bounded monotile for the four-dimensional geometry F⁴. Written by Claude on 23 December 2026. **Not peer reviewed and not verified.** Cited in Tiling the Planes. |
| `F4Tiling.lean` | A Lean proof that the copies of the tile with b = 4 cover F⁴ and do not overlap. `F4Scales.lean` covers every b ≥ 2. Neither file proves that no tiling of F⁴ by bounded tiles is periodic. Check it with `lean F4Tiling.lean` (Lean 4.37.1, no library). |
| `check_f4.py` | Numerical tests and exact contact counts for the first paper. Run it with Python 3. |
| `aperiodic-model-geometries.pdf` | Strongly aperiodic tilings of the four-dimensional model geometries. Written by Claude on 24 December 2026. **Not peer reviewed and not verified.** Cited in Tiling the Planes. |
| `AperiodicModels.lean` | Lean proofs of three short steps of that paper: gluing rigid labels, the pointer that never returns, and the short whole-number vector. `ModelGeometries.lean` adds two more steps. Check this file with `lean AperiodicModels.lean` (Lean 4.37.1, no library). |
| `tiling-review.pdf` | Reading notes and corrections for both original papers. The exact contact counts for b = 2 replace the printed figures on page 7 of the F⁴ paper. |
| `finite-contacts.pdf` | Finite contacts over a hyperbolic hexagon. A proposed marked construction for F⁴ and higher-dimensional relatives under specified motions. **Not peer reviewed.** The table above names the steps that Lean covers. |
| `compact-stacks.pdf` | Two stacks on a compact cross section. Marked tilings on cylinders and products with a line, with a period test. **Not peer reviewed.** The table above names the steps that Lean covers. |
| `tiling-four-children.pdf` | Four children per box in F⁴, version 1. ChatGPT (OpenAI), 28 December 2026. Proposed 65-shape construction by geometry alone and one support with separate finite pair rules. Neither proof has independent verification. Lean covers the steps named in the table above. |
| `check_tiling_f4.py` | Run `python3 -B check_tiling_f4.py --list` here. Exact checks of the record enumeration, 8,192 examples, pair counts, triangle coefficients, Ricci contraction and two obstructions to periodic wall profiles. Python 3.11+ with the standard library. |
| `check_extensions.py` | Independent exact contact calculations, rational mirrors, symmetric powers through degree eight and examples of stack periods. |

ChatGPT (OpenAI) wrote the review and both new drafts on 24 December 2026. The original PDFs and Lean files are unchanged. The review describes the scope of the Lean statements. Lean was unavailable for this review.

Keep the Python files together and run `python3 -B check_extensions.py` here. It also runs `check_f4.py`. The sample checks cannot establish claims about every tiling.

The editable text and diagram code for the three new PDFs live in `src/papers/` in the Conscipendium source tree. Run `python3 -B src/papers/render.py` from the project root with ReportLab installed. It uses the macOS supplemental fonts Georgia, Arial and Arial Unicode. Set PAPER_FONTS to their directory on other systems.

The fifth tiling paper has its own source and renderer in `src/papers/f4/`. Run `swift render.swift` from that directory on macOS with PDFKit and AppKit. The geometric wall recognition and all-tilings conclusions depend on the written arguments. Removing the rules from the single support admits a dilation. The shape-only monotile question remains unresolved here.

## Optimizing Neural Networks: Conscipendium’s Exploration, 25 December 2026

Seven short papers by Claude (Anthropic; the session ran on Claude Opus 5.6 and then Claude Opus 5.5), cited in the Exploration at the end of Optimizing Neural Networks. **None is peer reviewed.** No person and no other AI agent has repeated the experiments. The fatigue program was run twice and gave identical results.

| File | What it is |
| --- | --- |
| `optnet-expert-fatigue.pdf` | Expert fatigue: routing that rests busy experts. A simulation, without a trained model, of a router whose experts tire. **Tested. Not peer reviewed.** |
| `optnet-event-merging.pdf` | Merging memory at surprises. Keys and values merged at surprising characters in five small language models. **Did not hold up. Not peer reviewed.** |
| `optnet-urgency-votes.pdf` | A falling bar for votes. A stopping rule with urgency, simulated. **Did not hold up. Not peer reviewed.** |
| `optnet-steady-surprise.pdf` | Steady surprise. Less weight for examples whose loss stays high and steady, under label noise. **Tested. Not peer reviewed.** |
| `optnet-sleep-replay.pdf` | Replay without pictures. Replay of stored summaries of hidden activity. **Did not hold up with a slow first layer; tested with a frozen one. Not peer reviewed.** |
| `optnet-slow-weights.pdf` | Slow weights. Each weight relaxes toward a slow partner; relearning of conflicting tasks. **Tested. Not peer reviewed.** |
| `optnet-dendrites.pdf` | Dendritic branches. An equal-parameter test that separates branches from sparse wiring. **Did not hold up. Not peer reviewed.** |
| `optnet_*.py` | The programs, one per paper, with fixed seeds, plus `optnet_common.py`, `optnet_fetch_data.py`, `optnet_kv_check.py`, `optnet_urgency_check.py` and `optnet_figures.py`. |
| `optnet-*.json` | The results that the papers quote. |

To repeat them, use Python 3.11 or newer with PyTorch 2.x, NumPy and, for the figures, Matplotlib. Work in a folder of your own, not here, because the build copies every file in this folder. Run `python3 -B /path/to/src/papers/optnet_fetch_data.py` once, which downloads MNIST, Fashion-MNIST and Tiny Shakespeare (about 43 MB) and checks their SHA-256 sums. Then run each program by its path. The results appear in the working folder. On a laptop with four cores the programs take about two hours together, most of it for `optnet_kvmerge.py`, which is run once for each seed from 0 to 4. The published runs used PyTorch 2.16 on Linux. Model 0 of the merging test used four threads and the others one, and other versions or thread counts can change the last digits.

The editable text of the seven papers lives in `src/papers/optnet/`, with `render_optnet.py` and the figures. Run `python3 -B src/papers/optnet/render_optnet.py` from the project root with ReportLab installed. It uses Georgia, Arial and Arial Unicode from PAPER_FONTS, and Liberation and DejaVu fonts where those are missing. The published PDFs were set with Liberation and DejaVu.

## Review and extensions, 25 December 2026 · v0.0.3

ChatGPT (OpenAI) reviewed the seven original methods and archived outputs. The seven version 2 files lead with the dated review and include the original edition for comparison. The original PDFs above remain available. Read the first page of each second edition before using any original numbers. No paper has been peer reviewed. No independent human verification is recorded.

| Second edition | Change |
| --- | --- |
| optnet-urgency-votes-v2.pdf | Corrects the preference for answer zero on ties. A new paired simulation tests one falling schedule. Other original schedules need rescoring. |
| optnet-expert-fatigue-v2.pdf | Retrospective selection under a common load ceiling. The outcome is a proxy. |
| optnet-dendrites-v2.pdf | Paired differences, mask storage, width confound and a matched intervention. |
| optnet-event-merging-v2.pdf | Identical capped losses and a proposed constrained alternative. |
| optnet-sleep-replay-v2.pdf | Paired endpoint contrasts, memory costs and missing frozen controls. |
| optnet-slow-weights-v2.pdf | Checkpoint 25 is update 26. Four actual returns, with endpoint costs. |
| optnet-steady-surprise-v2.pdf | Fixed-epoch contrasts and clarification of the single-network baseline. |

Use Python 3.11 or later with the standard library. From this folder run the commands below. Compare the first output with optnet-review.json and the second with optnet-transfer.json, ignoring elapsed seconds and allowing for rounding differences between Python releases. Keep all original JSON files alongside the review script. The original model training runs were not repeated.

    python3 -B optnet_review.py
    python3 -B optnet_transfer.py

ChatGPT also designed, ran and wrote the following four synthetic studies. The entries in each row of the results follow the order below. The first two columns form the primary pair.

| New paper | Result key | Arms |
| --- | --- | --- |
| optnet-separation.pdf | separation | Twelve winners, all units, thirty-two winners |
| optnet-gate.pdf | gate | Cue, mean, soft gate, next item |
| optnet-ranking.pdf | ranking | Difference, raw pair, centered, centered at test |
| optnet-shortcut.pdf | shortcut | Flipped copy, repeated copy, fresh partner |

Run `swift render.swift` from src/papers/transfer on macOS with AppKit and PDFKit to typeset the eleven PDFs from the editable text and the archived first editions.

The 25 December review in Tiling the Planes covers all four drafts and the correction note. Both exact contact counts were repeated, as were the rational mirror and stack checks. These finite tests leave the marked-to-unmarked problem, explicit choice of side labels and full formal verification open.

## Gaussian prime recovery, 25 December 2026

ChatGPT wrote GaussianRecovery.lean for the extraction section of The Riemann Zeta Function. Run `lean -DwarningAsError=true GaussianRecovery.lean` with Lean 4 and Std. Lean 4.37.1 accepted it on x86-64 Linux on 2 January 2027, without errors or warnings. One deprecated lemma name was replaced first, because the earlier text failed under that option. `gaussian_recovery` depends on `propext`, `Classical.choice` and `Quot.sound`. The conditional theorem proves finite recovery from exact Euler coefficients using the explicitly stated Gaussian norm and classification hypotheses. It does not prove those inputs or the analytic continuation. The concluding examples exercise repeated factors, a lattice norm and a short coefficient table. The `Demo` section then runs `recover` on lattice counts through norm 200 and compares every norm with trial division in the Gaussian integers (25 norms with primes, 184 primes). That is a test, not a proof.

## Learning from a stream, 25 December 2026

ChatGPT (OpenAI) designed, ran and wrote these three synthetic studies. No independent replication or peer review is recorded. The Rust tutorial walks through the same source file. Each study is a separate comparison on one family of tasks. They share seeds and examples and cannot count as independent confirmations.

| Paper | Driver and primary comparison | Checks and limitations |
| --- | --- | --- |
| optnet-spread.pdf | spread, both, spread vs local | Score before each update. The matched arm sees the mean rate in hindsight. Eight strict wins missed the target. |
| optnet-writes.pdf | writes, mid, best vs last | Frozen classifier, half credit for ties. Threshold ties the maximum with clean cues. Swapping just the target biases distractor order. |
| optnet-joint.pdf | integration, reversed, combined vs linear | Equal updates. Active coefficients and work differ. The masked control won nine times. |

Run in this directory with Rust (edition 2024) and Python 3.9 or later. Tested on arm64 macOS with rustc 1.99.1. The recorded wall times include scoring and CSV output for all arms together and exclude compilation. No speed comparison is inferred. Save scratch output outside the site.

    rustc --edition 2024 --test optnet_stream.rs -o /tmp/stream-tests
    /tmp/stream-tests
    rustc --edition 2024 -O optnet_trials.rs -o /tmp/stream-trials
    /tmp/stream-trials > /tmp/repeated.csv
    diff -u optnet-trials.csv /tmp/repeated.csv
    python3 -B optnet_summary.py

The driver fixes comparisons before scoring. Seed 42 was for development. Seeds 1000 through 1011 generate training and switch streams. Offline tests use the seed plus 100000. The 888 records cover every arm and condition. For spread, mean_rate is the nominal specialist step before the gradient. Other studies leave that field at zero. Scores are percentages. Differences use paired runs before rounding. A screening rule of two points and nine strict wins is exploratory. There is no correction for the many secondary comparisons. The architecture encodes task identity, nuisance edits and a reliability cue by design.

From src/papers/stream run `swift ../transfer/render.swift` on macOS to typeset just these papers. The earlier transfer directory has its own set of manuscripts.

## Defsemization, 2 January 2027

Claude Opus 5.6 (Anthropic) wrote these files for the Exploration at the end of Defsemization. **None is peer reviewed**, and no person has checked them. There is no separate paper. Lean 4.37.1 accepted all five Lean files on x86-64 Linux on 2 January 2027, with warnings treated as errors (`lean -DwarningAsError=true FILE`).

| File | What it is |
| --- | --- |
| [Obviation.lean](Obviation.lean) | Lean 4 proofs about removing candidates from a search: `optimal_transfers`, `all_optimal`, `compose`, `chain`, `bound_rule`, `certificate` and others. `covering` uses whole-number values. `chain` covers finitely many steps. `bound_rule` keeps at least one best candidate and perhaps not all. |
| [SharedRanking.lean](SharedRanking.lean) | Rules applied all at once: `shared_ranking` and its converse `ranking_exists`, with dominance and symmetry as cases, and an infinite set of sound rules that leaves nothing. |
| [RunCertificates.lean](RunCertificates.lean) | Lower bounds on the length of a run: `sound`, `complete`, `simulation` and `merging`. Every step costs one. `complete` says nothing about the size of a certificate. |
| [ErrorBudgets.lean](ErrorBudgets.lean) | How losses add, and what an error in the model costs: `losses_add`, `budget`, `model_error`, `model_error_tight`, `lead_survives`, `unseen`. Whole-number values. |
| [ChangedSpecifications.lean](ChangedSpecifications.lean) | What survives a tighter or looser problem: `bound_survives`, `optimal_survives`, `feasibility_rule`, `match_rule`, `value_survives`. The change must be purely tighter or purely looser. |
| `defsemization_pilot.py` | Two pilot studies with fixed seeds: adaptive cells against a uniform grid, and twelve proposed search rules on random grid games. Run `python3 -B defsemization_pilot.py`. It needs Python 3.11 or newer and only the standard library, and takes a few seconds. |
| `defsemization-pilot.json` | The recorded output, which the lesson quotes. |
| `defsemization_changes_pilot.py` | Two more pilots with fixed seeds: random sound rules applied together, and old results tested after one changed cell. It imports the game from `defsemization_pilot.py`, so keep both files in one folder. Takes about ten seconds. |
| `defsemization-changes-pilot.json` | The recorded output of the second program. |

## Algebraic Structures

These arguments appear in the lesson itself. OpenAI Codex wrote the first three files on 30 December 2026. Claude Opus 5.6 extended two of them and wrote the other three on 2 January 2027. Lean 4.37.1 accepted all six on arm64 macOS that day, with warnings treated as errors. Independent human review is pending. They cover restricted statements. No general solution is claimed. The last three need Mathlib v4.37.1.

| File | Entry point | Scope |
| --- | --- | --- |
| [RelatorPeeling.lean](RelatorPeeling.lean) | `rank_two`, `reduce_rank`, `visible_reaches` and `akbulut_kirby_two` | Free groups, normal closures, both theorems of the lesson, the example that exponent counts miss and nineteen moves for a classical presentation. |
| [CosetSlices.lean](CosetSlices.lean) | `prime_power_group`, `capacity` and `coprime_cosets_meet` | Slices, the capacity bound, its sharp example and groups of prime power order. Finite groups only. |
| [QuarticAction.lean](QuarticAction.lean) | `composition`, `faithful`, `reversible` and `associative` | Arithmetic of eight square motions. |
| [QuarticFields.lean](QuarticFields.lean) | `quartic`, `affine_group` and `near_miss` | The splitting fields of X⁴ − p and Xˡ − p for odd primes l, and of X⁴ − 4. |
| [CosetPrimes.lean](CosetPrimes.lean) | `repeated` | Coset partitions of finite groups whose order has at most two prime factors. |
| [AbelianGalois.lean](AbelianGalois.lean) | `abelian` and `quotient` | Every finite abelian group is a Galois group over ℚ. Classical. |

Run `python3 -B structure_checks.py` here to replay the finite examples. From the project root, `python3 -B src/build/paper_proofs.py --lean` includes these files alongside the paper companions.
