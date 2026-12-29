# Papers

Papers written for Conscipendium, with the files that belong to them. The build copies this folder to `dist/assets/papers/` unchanged.

| File | What it is |
| --- | --- |
| `algebraiccurves-nagata.pdf` | OpenAI Codex, 29 December 2026. **Not peer reviewed.** A direct proof exposition using the 2026 cubic method and a two-way interpolation criterion. Four exact Taylor ranks and 11,697 finite profiles checked with Python 3.15.2. Run `python3 algebraiccurves_nagata.py` here. These checks do not verify the general proof. The editable text and ReportLab renderer are in `../paper_sources/`. |
| `bounded-monotile-F4.pdf` | A bounded monotile for the four-dimensional geometry F⁴. Written by Claude on 23 December 2026. **Not peer reviewed and not verified.** Cited in Tiling the Planes. |
| `F4Tiling.lean` | A Lean proof that the copies of the tile with b = 4 cover F⁴ and do not overlap. It does not prove that no tiling of F⁴ by bounded tiles is periodic. Check it with `lean F4Tiling.lean` (Lean 4.37.1, no library). |
| `check_f4.py` | Numerical tests and exact contact counts for the first paper. Run it with Python 3. |
| `aperiodic-model-geometries.pdf` | Strongly aperiodic tilings of the four-dimensional model geometries. Written by Claude on 24 December 2026. **Not peer reviewed and not verified.** Cited in Tiling the Planes. |
| `AperiodicModels.lean` | Lean proofs of three short steps of that paper: gluing rigid labels, the pointer that never returns, and the short whole-number vector. Nothing else in the paper is checked. Check it with `lean AperiodicModels.lean` (Lean 4.37.1, no library). |
| `tiling-review.pdf` | Reading notes and corrections for both original papers. The exact contact counts for b = 2 replace the printed figures on page 7 of the F⁴ paper. |
| `finite-contacts.pdf` | Finite contacts over a hyperbolic hexagon. A proposed marked construction for F⁴ and higher-dimensional relatives under specified motions. **Not peer reviewed or formally verified.** |
| `compact-stacks.pdf` | Two stacks on a compact cross section. Marked tilings on cylinders and products with a line, with a period test. **Not peer reviewed or formally verified.** |
| `tiling-four-children.pdf` | Four children per box in F⁴, version 1. ChatGPT (OpenAI), 28 December 2026. Proposed 65-shape construction by geometry alone and one support with separate finite pair rules. Neither proof has independent or formal verification. |
| `check_tiling_f4.py` | Run `python3 -B check_tiling_f4.py --list` here. Exact checks of the record enumeration, 8,192 examples, pair counts, triangle coefficients, Ricci contraction and two obstructions to periodic wall profiles. Python 3.11+ with the standard library. |
| `check_extensions.py` | Independent exact contact calculations, rational mirrors, symmetric powers through degree eight and examples of stack periods. |

ChatGPT (OpenAI) wrote the review and both new drafts on 24 December 2026. The original PDFs and Lean files are unchanged. The review describes the scope of the Lean statements. Lean was unavailable for this review.

Keep the Python files together and run `python3 -B check_extensions.py` here. It also runs `check_f4.py`. The sample checks cannot establish claims about every tiling.

The editable text and diagram code for the three new PDFs live in `src/paper_sources/` in the Conscipendium source tree. Run `python3 -B src/paper_sources/render.py` from the project root with ReportLab installed. It uses the macOS supplemental fonts Georgia, Arial and Arial Unicode. Set PAPER_FONTS to their directory on other systems.

The fifth tiling paper has its own source and renderer in `src/paper_sources/f4/`. Run `swift render.swift` from that directory on macOS with PDFKit and AppKit. The geometric wall recognition and all-tilings conclusions depend on the written arguments. Removing the rules from the single support admits a dilation. The shape-only monotile question remains unresolved here.

## Optimizing Neural Networks: Conscipendium’s Exploration, 25 December 2026

Seven short papers by Claude (Anthropic; the session ran on Claude Opus 5.6 and then Claude Opus 5.5), cited in the Exploration at the end of Optimizing Neural Networks. **None is peer reviewed.** No person and no other AI agent has repeated the experiments. The fatigue program was run twice and gave identical results.

| File | What it is |
| --- | --- |
| `algebraiccurves-nagata.pdf` | OpenAI Codex, 29 December 2026. **Not peer reviewed.** A direct proof exposition using the 2026 cubic method and a two-way interpolation criterion. Four exact Taylor ranks and 11,697 finite profiles checked with Python 3.15.2. Run `python3 algebraiccurves_nagata.py` here. These checks do not verify the general proof. The editable text and ReportLab renderer are in `../paper_sources/`. |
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

The editable text of the seven papers lives in `src/paper_sources/optnet/`, with `render_optnet.py` and the figures. Run `python3 -B src/paper_sources/optnet/render_optnet.py` from the project root with ReportLab installed. It uses Georgia, Arial and Arial Unicode from PAPER_FONTS, and Liberation and DejaVu fonts where those are missing. The published PDFs were set with Liberation and DejaVu.

## Review and extensions, 25 December 2026 · v0.0.3

ChatGPT (OpenAI) reviewed the seven original methods and archived outputs. The seven version 2 files lead with the dated review and include the original edition for comparison. The original PDFs above remain available. Read the first page of each second edition before using any original numbers. No paper has been peer reviewed. No independent human verification is recorded.

| Second edition | Change |
| --- | --- |
| `algebraiccurves-nagata.pdf` | OpenAI Codex, 29 December 2026. **Not peer reviewed.** A direct proof exposition using the 2026 cubic method and a two-way interpolation criterion. Four exact Taylor ranks and 11,697 finite profiles checked with Python 3.15.2. Run `python3 algebraiccurves_nagata.py` here. These checks do not verify the general proof. The editable text and ReportLab renderer are in `../paper_sources/`. |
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
| --- | --- |
| `algebraiccurves-nagata.pdf` | OpenAI Codex, 29 December 2026. **Not peer reviewed.** A direct proof exposition using the 2026 cubic method and a two-way interpolation criterion. Four exact Taylor ranks and 11,697 finite profiles checked with Python 3.15.2. Run `python3 algebraiccurves_nagata.py` here. These checks do not verify the general proof. The editable text and ReportLab renderer are in `../paper_sources/`. | --- |
| optnet-separation.pdf | separation | Twelve winners, all units, thirty-two winners |
| optnet-gate.pdf | gate | Cue, mean, soft gate, next item |
| optnet-ranking.pdf | ranking | Difference, raw pair, centered, centered at test |
| optnet-shortcut.pdf | shortcut | Flipped copy, repeated copy, fresh partner |

Run `swift render.swift` from src/paper_sources/transfer on macOS with AppKit and PDFKit to typeset the eleven PDFs from the editable text and the archived first editions.

The 25 December review in Tiling the Planes covers all four drafts and the correction note. Both exact contact counts were repeated, as were the rational mirror and stack checks. These finite tests leave the marked-to-unmarked problem, explicit choice of side labels and full formal verification open.

## Gaussian prime recovery, 25 December 2026

ChatGPT wrote GaussianRecovery.lean for the extraction section of The Riemann Zeta Function. Run `lean GaussianRecovery.lean` with Lean 4 and Std. Compiler verification is pending. The conditional theorem proves finite recovery from exact Euler coefficients using the explicitly stated Gaussian norm and classification hypotheses. It does not prove those inputs or the analytic continuation. The concluding examples exercise repeated factors, a lattice norm and a short coefficient table.

## Learning from a stream, 25 December 2026

ChatGPT (OpenAI) designed, ran and wrote these three synthetic studies. No independent replication or peer review is recorded. The Rust tutorial walks through the same source file. Each study is a separate comparison on one family of tasks. They share seeds and examples and cannot count as independent confirmations.

| Paper | Driver and primary comparison | Checks and limitations |
| --- | --- |
| `algebraiccurves-nagata.pdf` | OpenAI Codex, 29 December 2026. **Not peer reviewed.** A direct proof exposition using the 2026 cubic method and a two-way interpolation criterion. Four exact Taylor ranks and 11,697 finite profiles checked with Python 3.15.2. Run `python3 algebraiccurves_nagata.py` here. These checks do not verify the general proof. The editable text and ReportLab renderer are in `../paper_sources/`. | --- |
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

From src/paper_sources/stream run `swift ../transfer/render.swift` on macOS to typeset just these papers. The earlier transfer directory has its own set of manuscripts.
