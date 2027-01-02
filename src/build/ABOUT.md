# src/build
The builder and the tools for authors. Run each from the project root, as `python3 -B src/build/NAME.py`.

| File | What it does |
| --- | --- |
| `build.py` | Creates the website in `dist`. `--clean` ignores the cache, `--fails` lists source files that cannot be read, `--unsafe` drops pages that fail. |
| `check.py` | Checks the built site and the content. `--clean` checks everything, `--draft` only reports missing sources and quality faults. |
| `quality.py` | Measures pages against the quality bar |
| `stamp.py` | Records the time of a change to a page |
| `new_lesson.py` | Starts a new lesson |
| `add_lesson.py` | Adds a file from the lesson generator |
| `series.py` | Plans and adds the lessons of a series |
| `paper_proofs.py` | Checks the Lean companions of the papers |
| `offline.py` | Unfinished: packs the site into one file |
| `edition.py`, `assess.py`, `model_file.py`, `search_index.py` | Parts the other tools use |

Tests of these tools are in `tests/`.
