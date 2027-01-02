"""Check the word index that the search panel loads. No build is needed."""

from pathlib import Path
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src/build"))
import search_index

sections = ["the moon pulls the sea", "a ship at sea", "tides", "the sea and the moon"]
index = search_index.build(sections)

assert index["sections"] == len(sections)
assert index["words"] == sorted(index["words"])
assert len(index["words"]) == len(index["found"])
assert not set(index["words"]) & set(search_index.STOP_WORDS)
assert search_index.places(index, "sea") == [0, 1, 3]
assert search_index.places(index, "moon") == [0, 3]
assert search_index.places(index, "tides") == [2]
assert search_index.places(index, "volcano") == []
assert search_index.build([]) == {"sections": 0, "words": [], "found": []}
print("The search index records every word and where it stands.")
