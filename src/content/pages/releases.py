"""Make each paper and each version on Releases a search result of its own."""
import html
import re

PAPER = re.compile(r'<div class="relItem"([^>]*)>(.*?)</p></div>', re.S)
VERSION = re.compile(r'<div class="relVersion" id="([\w-]+)"><span class="relWhen">(.*?)</span><h3>(.*?)</h3>(.*?)</ul></div>', re.S)


def text(markup):
    return ' '.join(html.unescape(re.sub(r'<[^>]+>', ' ', markup)).split())


def paper_id(body):
    return 'paper-' + re.search(r'<h4><a href="assets/papers/([\w-]+)\.\w+"', body)[1].lower()


def anchors(page):
    """Give every paper an address that a search result can open."""
    return PAPER.sub(lambda m: f'<div class="relItem" id="{paper_id(m[2])}"{m[1]}>{m[2]}</p></div>', page)


def explorations(source):
    """The titles and files of each lesson's own papers, which its contents list shows, by the address of the lesson."""
    found = {}
    for group in source.split('<div class="relGroup">')[1:]:
        linked = re.search(r'href="([\w-]+\.html)#exploration"', group)
        if linked:
            found[linked[1]] = [(text(title), address) for address, title in
                                re.findall(r'<h4><a href="(assets/papers/[^"]+)">(.*?)</a>', group)]
    return found


def index(source, by_id):
    """Directory records for the site search. A paper takes the subjects of the lesson its group links to."""
    lessons = {p['url']: p['cats'] for p in by_id.values()}
    rows = []
    for group in source.split('<div class="relGroup">')[1:]:
        linked = re.search(r'href="([\w-]+\.html)#exploration"', group)
        cats = lessons.get(linked[1] if linked else '', ['project'])
        topic = text(re.search(r'<h3>(.*?)</h3>', group)[1])
        for _, body in PAPER.findall(group):
            when, standing = re.search(r'<span class="relWhen">(.*?) · <b[^>]*>(.*?)</b>', body).groups()
            title = re.search(r'<h4><a [^>]*>(.*?)</a>', body)[1]
            rows.append(dict(kind='release', name=text(title), url='releases.html#' + paper_id(body), cats=cats,
                             category=text(standing), time=text(when), aliases=topic + ' ' + text(body)))
    for anchor, when, title, body in VERSION.findall(source):
        rows.append(dict(kind='release', name=text(title), url='releases.html#' + anchor, cats=['project'],
                         category='Site update', time=text(when), aliases=text(body)))
    assert len(rows) == source.count('class="relItem"') + source.count('class="relVersion"'), \
        'A paper or version in releases.txt does not match the layout search reads. Copy a neighboring entry.'
    assert len({r['url'] for r in rows}) == len(rows), 'Two Releases entries share an address'
    return rows
