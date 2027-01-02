"""Turn the text of every section into the word index that the search panel loads.

The index in dist/assets/search.js has three parts:

    sections  how many sections it covers, in the order of catalog.js
    words     every word that appears in a section, sorted
    found     for each word, where it appears

A row of `found` begins with the number of the first section that has the word.
Each later number says how many sections further on the next one stands, so
[4, 1, 10] means sections 4, 5 and 15. The steps keep the file small.
"""

# These words stand in almost every section, so they say nothing about a page.
# finder.js receives the same list and ignores them in a question.
STOP_WORDS = (
    "a an and are as at be been but by can could did do does for from had has have "
    "how i if in into is it its me my of on or s should so t than that the their "
    "them then there these they this to was we were what when where which who why "
    "will with would you your"
).split()


def build(sections):
    """Index a list of texts that are already in lower case without punctuation."""
    ignored = set(STOP_WORDS)
    last_seen = {}
    steps = {}
    for number, text in enumerate(sections):
        for word in set(text.split()) - ignored:
            steps.setdefault(word, []).append(number - last_seen.get(word, 0))
            last_seen[word] = number
    words = sorted(steps)
    return {
        "sections": len(sections),
        "words": words,
        "found": [steps[word] for word in words],
    }


def places(index, word):
    """The numbers of the sections that hold a word."""
    if word not in index["words"]:
        return []
    numbers = []
    at = 0
    for step in index["found"][index["words"].index(word)]:
        at += step
        numbers.append(at)
    return numbers
