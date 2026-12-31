"""Measure every page against the quality bar in STYLE.md and the required parts in DESIGN.md.

Build the site first. Then run one of these:
 python3 -B src/build/quality.py               a summary of every page with faults
 python3 -B src/build/quality.py ID [ID ...]   every fault of these pages
 python3 -B src/build/quality.py --strict ID   fail for any fault, even on the repair list
 python3 -B src/build/quality.py --settle      take repaired pages off the repair list
"""
from collections import Counter
from pathlib import Path
import html
import json
import re
import sys

import edition

SRC = Path(__file__).resolve().parent.parent
DIST = SRC.parent / 'dist'
REPAIR_LIST = SRC / 'meta/quality-debt.txt'

KINDS = ('lesson', 'case', 'tutorial')
MOST_WORKS = 40           # A very long page does not need more works than this.
LONGEST_SECTION = 1500    # Above this, a section becomes two sections.
PART_WORDS = 250          # The sections of one required part need this many words together.
LARGEST_PART = 35         # Percent of a case study that one section may take.
SUBJECT_SHARE = 70        # Percent of a case study that belongs to its required parts.
REAL_THINGS = {'natural-event', 'failure', 'artifact', 'social-event', 'study'}

# These sections close a page or repeat it, so the rules for a part of the subject do not fit them.
SOURCES = {'sources', 'references'}
CLOSING = SOURCES | {'transfer', 'practice'}
VAGUE_TITLES = {
    'introduction', 'overview', 'background', 'discussion', 'analysis',
    'conclusion', 'conclusions', 'summary', 'miscellaneous', 'more',
}
WEAK_HOSTS = re.compile(
    r'(wiki|fandom|reddit|quora|medium\.com|substack|blogspot|wordpress|youtube|youtu\.be|stackexchange'
    r'|cnn\.com|foxnews|nbcnews|cbsnews|abcnews|usatoday|buzzfeed|forbes\.com|britannica|thoughtco|geeksforgeeks)')


def read(path):
    return path.read_text(encoding='utf-8')


def limits():
    """The table under "The quality bar" in STYLE.md, as {requirement: {kind of page: number}}."""
    section = read(SRC.parent / 'docs' / 'STYLE.md').split('\n## The quality bar\n', 1)[1].split('\n### ', 1)[0]
    rows = re.findall(r'^\| `([\w-]+)` \|[^|]*\| (\d+) \| (\d+) \| (\d+) \|$', section, re.M)
    assert len(rows) >= 20, 'The table under "The quality bar" in STYLE.md has lost some rows'
    return {name: dict(zip(KINDS, map(int, numbers))) for name, *numbers in rows}


def required_parts():
    """The table under "Required parts of a subject" in DESIGN.md, as {kind of subject: [part, ...]}."""
    section = read(SRC.parent / 'docs' / 'DESIGN.md').split('\n### Required parts of a subject\n', 1)[1].split('\n### ', 1)[0]
    rows = re.findall(r'^\| `([\w-]+)` \|[^|]*\|([^|]*)\|$', section, re.M)
    assert 'lesson' in dict(rows), 'The table of required parts in DESIGN.md needs a row for lessons'
    return {kind: re.findall(r'`([\w-]+)`', parts) for kind, parts in rows}


def words(markup):
    """Count the words that teach. Code, drawings, citation numbers and generated links are left out."""
    markup = edition.uncited(markup)
    markup = re.sub(r'<(script|style|svg|pre)\b.*?</\1>', ' ', markup, flags=re.S)
    markup = re.sub(r'<p class="caseHere">.*?</p>', ' ', markup, flags=re.S)
    text = html.unescape(re.sub(r'<[^>]*>', ' ', markup))
    return len(re.findall(r"[^\W_]+(?:[’'‐-][^\W_]+)*", text))


def publisher(address):
    """Two papers behind doi.org can have different publishers, so a DOI counts by its prefix."""
    host, _, path = address.split('//', 1)[1].partition('/')
    host = host.removeprefix('www.')
    return path.split('/')[0] if host.endswith('doi.org') else host


def scope(page_id):
    """The lines of src/scope/ID.txt as a dictionary, or None if the file does not exist."""
    file = SRC / 'scope' / (page_id + '.txt')
    if not file.is_file():
        return None
    found = {}
    for line in read(file).splitlines():
        if not line.strip() or line.startswith('#'):
            continue
        name, colon, value = line.partition(':')
        assert colon and value.strip(), str(file.name) + ' needs a name, a colon and a value: ' + line
        assert name.strip() not in found, file.name + ' has two lines called ' + name.strip()
        found[name.strip()] = value.strip()
    return found


class Page:
    """What the rules need to know about one built page."""

    def __init__(self, entry, questions):
        self.id = entry['id']
        self.kind = entry['kind']
        self.questions = questions
        self.status = entry["reviewStatus"]
        text = read(DIST / entry['url'])
        self.article = text.split('<article', 1)[1].split('</article>', 1)[0]
        found = re.findall(r'<section id="([^"]+)"[^>]*>(.*?)</section>', self.article, re.S)
        self.sections = {key: body for key, body in found if key not in SOURCES}
        self.sizes = {key: words(body) for key, body in self.sections.items()}
        self.titles = {
            key: html.unescape(re.sub(r'<[^>]*>', '', title[1]))
            for key, body in self.sections.items()
            if (title := re.search(r'<h2>(.*?)</h2>', body, re.S))
        }
        self.words = sum(self.sizes.values())
        listed = re.search(r'<ol class="references">(.*?)</ol>', self.article, re.S)
        lines = re.findall(r'<li id="source-([^"]+)">(.*?)</li>', listed[1], re.S) if listed else []
        self.sources = {key: edition.uncited(line) for key, line in lines}
        self.citations = re.findall(r'class="cited" id="cited-(.+?)-\d+"', self.article)

    def works(self):
        """The outside works as {address or short name: is it strong?}, and the publishers behind them."""
        strong, publishers = {}, set()
        for key, line in self.sources.items():
            links = re.findall(r'href="([^"#]+)', line)
            outside = [link for link in links if link.startswith(('https:', 'http:'))]
            if links and not outside:
                continue  # A paper of our own does not count.
            strong[outside[0] if outside else key] = not outside or not all(
                WEAK_HOSTS.search(publisher(link)) for link in outside)
            publishers.add(publisher(outside[0]) if outside else key)
        return strong, publishers


def names(keys):
    keys = list(keys)
    return ', '.join(keys[:6]) + (' and ' + str(len(keys) - 6) + ' more' if len(keys) > 6 else '')


def text_faults(page, bar, own_floor):
    """Length, sections and paragraphs. Yields the name of a requirement and what is wrong."""
    floor = max(bar['words'], own_floor, edition.REVIEW_LEVELS[page.status][0])
    if page.words < floor:
        yield 'words', f'{page.words:,} words that teach, needs {floor:,} for this {page.status.title()}'
    if len(page.sections) < bar['sections']:
        yield 'sections', f'{len(page.sections)} sections, needs {bar["sections"]}'
    thin = [key for key, size in page.sizes.items() if size < bar['thin-section'] and key not in CLOSING]
    if thin:
        yield 'thin-section', f'sections below {bar["thin-section"]} words: ' + names(thin)
    undivided = [key for key, size in page.sizes.items()
                 if size > bar['long-section'] and '<h3' not in page.sections[key]]
    if undivided:
        yield 'long-section', f'sections above {bar["long-section"]} words without headings inside: ' + names(undivided)
    huge = [key for key, size in page.sizes.items() if size > LONGEST_SECTION]
    if huge:
        yield 'huge-section', f'sections above {LONGEST_SECTION:,} words, which should be divided: ' + names(huge)
    paragraphs = [words(text) for text in re.findall(r'<p(?: [^>]*)?>(.*?)</p>', ''.join(page.sections.values()), re.S)]
    crowded = [size for size in paragraphs if size > bar['paragraph']]
    if crowded:
        yield 'paragraph', f'{len(crowded)} paragraphs above {bar["paragraph"]} words'
    titles = [title for title in page.titles.values()
              if title.lower() in VAGUE_TITLES or title.endswith('?') or not 2 <= len(title.split()) <= 8]
    if titles:
        yield 'titles', 'titles that are vague, a question or not two to eight words: ' + names(titles)


def source_faults(page, bar):
    works, publishers = page.works()
    needed = max(bar['works'], min(MOST_WORKS, -(-page.words // bar['words-per-work'])))
    if len(works) < needed:
        yield 'works', f'{len(works)} numbered works, needs {needed}'
    if sum(works.values()) < bar['strong']:
        yield 'strong', f'{sum(works.values())} strong works, needs {bar["strong"]}'
    if len(publishers) < bar['publishers']:
        yield 'publishers', f'{len(publishers)} publishers, needs {bar["publishers"]}'
    count = len(page.citations)
    if count * bar['words-per-citation'] < page.words:
        yield 'words-per-citation', f'{count} citations, needs {-(-page.words // bar["words-per-citation"])}'
    if count:
        key, uses = Counter(page.citations).most_common(1)[0]
        if 100 * uses > bar['one-work'] * count:
            yield 'one-work', f'{100 * uses // count}% of the citations go to {key}, at most {bar["one-work"]}%'
    bare = [key for key, size in page.sizes.items()
            if size > bar['uncited-section'] and key not in CLOSING and 'class="cited"' not in page.sections[key]]
    if bare:
        yield 'uncited-section', f'sections above {bar["uncited-section"]} words without a citation: ' + names(bare)
    short = [key for key, line in page.sources.items() if words(line) < bar['source-note']]
    if short:
        yield 'source-note', 'source lines that do not say what the work supports: ' + names(short)


def activity_faults(page, bar):
    article = ''.join(page.sections.values())
    images = len(re.findall(r'<img\b', article))
    counted = {
        'experiments': len(re.findall(r'class="lab[ "]', article)),
        'checkpoints': len(re.findall(
            r'<details><summary><span>.+?</span></summary><p>.+?</p></details>', article
        )),
        'step-checks': article.count('class="callout expect"'),
        'figures': images + len(re.findall(r'<svg\b', article)),
        'timeline': max((part.split('</ol>')[0].count('<li>')
                         for part in article.split('<ol class="timeline">')[1:]), default=0),
        'questions': page.questions,
    }
    for name, number in counted.items():
        if number < bar[name]:
            yield name, f'{number} {name if name != "timeline" else "timeline entries"}, needs {bar[name]}'


def scope_faults(page, bar, record, parts_of):
    """Does the page cover its own subject? The scope file says where, and the sections have to agree."""
    if record is None:
        yield 'scope', f'no scope file src/scope/{page.id}.txt'
        return
    kind = record.get('kind', '')
    if words(record.get('subject', '')) < 8:
        yield 'scope', 'the line "subject" needs a full sentence'
    allowed = {'lesson'} if page.kind == 'lesson' else set(parts_of) - {'lesson'}
    if kind not in allowed:
        yield 'scope', 'the line "kind" needs one of ' + ', '.join(sorted(allowed))
        return
    uses = Counter()
    for part in parts_of[kind]:
        value = record.get(part, '')
        if value.lower().startswith('none because'):
            if words(value) < 8:
                yield 'missing-part', f'{part}: say why the subject has no such part'
            continue
        keys = [key.strip() for key in value.split(',') if key.strip()]
        unknown = [key for key in keys if key not in page.sections]
        if not keys or unknown:
            yield 'missing-part', part + (': no section called ' + names(unknown) if unknown else ' is not covered')
            continue
        size = sum(page.sizes[key] for key in set(keys))
        if size < PART_WORDS:
            yield 'thin-part', f'{part} has {size} words, needs {PART_WORDS}'
        uses.update(set(keys))
    stretched = [key for key, number in uses.items() if number > 2]
    if stretched:
        yield 'stretched', 'sections that stand for more than two parts: ' + names(stretched)
    if page.kind == 'case' and page.words:
        share = 100 * sum(page.sizes[key] for key in uses) // page.words
        if share < SUBJECT_SHARE:
            yield 'off-subject', f'{share}% of the page is about the parts of its subject, needs {SUBJECT_SHARE}%'
        # Count each section once for a part, so that one angle cannot fill the page.
        for part in parts_of[kind]:
            keys = {key.strip() for key in record.get(part, '').split(',')} & set(page.sections)
            size = 100 * sum(page.sizes[key] for key in keys) // page.words
            if size > LARGEST_PART:
                yield 'one-sided', f'{part} takes {size}% of the page, at most {LARGEST_PART}%'
        if kind in REAL_THINGS and len(re.findall(r'<img\b', page.article)) < 2:
            yield 'outside-images', 'a real event, person, place or product needs two outside images'
    primary = [key.strip() for key in record.get('primary', '').split(',') if key.strip()]
    strangers = [key for key in primary if key not in page.sources]
    if strangers:
        yield 'primary', 'primary sources that are not in the numbered list: ' + names(strangers)
    elif len(set(primary)) < bar['primary']:
        yield 'primary', f'{len(set(primary))} primary sources, needs {bar["primary"]}'
    compared = {' '.join(work.casefold().split()) for work in record.get('compared', '').split(';') if work.strip()}
    if len(compared) < bar['compared']:
        yield 'compared', f'{len(compared)} reference works compared, needs {bar["compared"]}'


def assessment_faults(page, skills, bar):
    """A question count alone can hide a whole skill tested only by recall."""
    if page.kind == 'tutorial':
        return
    rows = list(skills.get('questions', {}).values())
    if len(rows) != page.questions:
        yield 'skill-coverage', f'{len(rows)} of {page.questions} questions have skill descriptions'
    topics = skills.get('skills', [])
    if not bar['skills'] <= len(topics) <= 12:
        yield 'skills', f"{len(topics)} skills, needs {bar['skills']} to 12"
    for index, skill in enumerate(topics):
        tasks = [row[2] for row in rows if row[0] == index]
        if len(tasks) < bar['per-skill']:
            yield 'per-skill', f"{skill[0]} has {len(tasks)} questions, needs {bar['per-skill']}"
        applied = len(tasks) - tasks.count('recall')
        if applied < bar['beyond-recall']:
            yield 'beyond-recall', f"{skill[0]} needs {bar['beyond-recall']} questions beyond recall"


def selected_statuses():
    catalog = json.loads(read(SRC / 'meta/catalog.json'))
    return {page['id']: page.get('reviewStatus') for group in ('lessons', 'tutorials', 'cases')
            for page in catalog[group]}


def measure():
    """Every fault on the site, as {page id: [(requirement, what is wrong), ...]}. Pages without faults are kept."""
    library = json.loads(read(DIST / 'assets/catalog.js').split('=', 1)[1].strip()[:-1])
    questions = read(DIST / 'assets/questions.js')
    counts = json.loads(questions.split(',testCounts=', 1)[1].strip()[:-1])
    skills = json.loads(questions.split(',skillBank=', 1)[1].split(',testCounts=', 1)[0])
    selected = selected_statuses()
    published = {p['id']: p.get('reviewStatus') for p in library if p['kind'] in KINDS}
    if selected != published:
        sys.exit('Review labels changed. Run python3 -B src/build/build.py before checking.')
    table, parts_of = limits(), required_parts()
    result = {}
    for entry in library:
        if entry['kind'] not in KINDS:
            continue
        edition.validate_status(entry)
        page = Page(entry, counts.get(entry['id'], 0))
        bar = {name: numbers[page.kind] for name, numbers in table.items()}
        record = scope(page.id)
        own_floor = int((record or {}).get('words', '0').replace(',', ''))
        faults = [*text_faults(page, bar, own_floor), *source_faults(page, bar), *activity_faults(page, bar)]
        faults += assessment_faults(page, skills.get(page.id, {}), bar)
        if page.kind != 'tutorial':
            faults += scope_faults(page, bar, record, parts_of)
        result[page.id] = faults
    return result


def repair_list():
    lines = read(REPAIR_LIST).splitlines()
    return [line.strip() for line in lines if line.strip() and not line.startswith('#')]


def summarize(result):
    """Print the size of the remaining work. Return the pages that must pass and do not."""
    # A developer selecting Attested or Verified always requests the full checks.
    selected = selected_statuses()
    waiting = {key for key in repair_list() if selected.get(key, 'preprint') == 'preprint'}
    strangers = waiting - set(result)
    if strangers:
        print('The repair list names pages that do not exist:', names(sorted(strangers)))
    faulty = {key: faults for key, faults in result.items() if faults}
    print('Quality bar:', len(result) - len(faulty), 'of', len(result), 'pages pass automated checks.',
          len(waiting & set(faulty)), 'older pages are on the repair list.')
    tally = Counter(rule for faults in faulty.values() for rule in {rule for rule, _ in faults})
    print('Pages with each fault:', ', '.join(f'{rule} {number}' for rule, number in tally.most_common()))
    short = sorted(key for key, faults in faulty.items() if 'words' in dict(faults))
    if short:
        print('Pages below their word floor:', ', '.join(short))
    ready = sorted(waiting & set(result) - set(faulty))
    if ready:
        print('Automated checks passed. Check these pages manually before --settle:', ', '.join(ready))
    return {key: faults for key, faults in faulty.items() if key not in waiting}


def settle(result):
    kept = [line for line in read(REPAIR_LIST).splitlines()
            if not line.strip() or line.startswith('#') or result.get(line.strip(), True)]
    REPAIR_LIST.write_text('\n'.join(kept) + '\n', encoding='utf-8')


def main(arguments):
    result = measure()
    if arguments == ['--settle']:
        before = len(repair_list())
        settle(result)
        print(before - len(repair_list()), 'pages left the repair list.', len(repair_list()), 'remain.')
        return
    strict = arguments[:1] == ['--strict']
    if strict:
        arguments = arguments[1:] or list(result)
    unknown = [key for key in arguments if key not in result]
    if unknown:
        sys.exit('No lesson, case study or tutorial has the id ' + ', '.join(unknown))
    for key in arguments:
        print(key + ':', 'passes the automated checks' if not result[key] else str(len(result[key])) + ' faults')
        for rule, message in result[key]:
            print('  ' + rule + ': ' + message)
    if strict and any(result[key] for key in arguments):
        sys.exit(1)
    if not arguments:
        summarize(result)
        for key, faults in sorted(result.items(), key=lambda item: -len(item[1])):
            if faults:
                print(f'{len(faults):3} {key}: ' + ', '.join(dict.fromkeys(rule for rule, _ in faults)))


if __name__ == '__main__':
    main(sys.argv[1:])
