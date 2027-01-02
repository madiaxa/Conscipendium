"""Generate the linked Conscipendium pages and shared assets using only Python 3."""

import argparse
import ast
import hashlib
import html
import json
import math
import re
import sys
import traceback
import unicodedata
from pathlib import Path

pages = Path(__file__).resolve().parent.parent / "content/pages"
sys.path.insert(0, str(pages))

sys.path.insert(0, str(pages.parent / "lessons/zeta"))
from zeta import table

import assess
import edition
import footer as site_footer
import front
import learning
import paper_proofs
import paths
import projects
import releases
import search_index
import topics


def parse_arguments():
    parser = argparse.ArgumentParser(
        description="Generate the linked Conscipendium pages and shared assets."
    )
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument(
        "--unsafe",
        action="store_true",
        help="print build errors and exit successfully instead of failing",
    )
    mode.add_argument(
        "--fails",
        action="store_true",
        help="list source files that would cause build failures and exit",
    )
    parser.add_argument(
        "--clean",
        action="store_true",
        help="rebuild every HTML page instead of using the component cache",
    )
    return parser.parse_args()


arguments = parse_arguments()

unsafe_errors = []
reported_errors = set()


def report_error(context, error):
    if not arguments.unsafe:
        raise error
    error_key = (context, type(error).__name__, str(error))
    if error_key in reported_errors:
        return
    reported_errors.add(error_key)
    unsafe_errors.append((context, error))
    print(f"Build error in {context}: {error}", file=sys.stderr)
    traceback.print_exception(type(error), error, error.__traceback__, file=sys.stderr)


def drop_output_files(page):
    if not arguments.unsafe:
        return
    for path in (
        out / page["url"],
        assets / "lessons" / (page["id"] + ".js"),
    ):
        if path.is_file():
            path.unlink()


tools = Path(__file__).resolve().parent
src = tools.parent
meta = src / "meta"
spaces = src / "spaces"
content = src / "content"
lesson_content = content / "lessons"
page_content = content / "pages"
tutorial_content = content / "tutorials"
case_content = content / "casestudies"
glossary = content / "glossary"
tests = content / "tests"
out = src.parent / "dist"
assets = out / "assets"
CACHE_DIR = src / "__pycache__"
CACHE_FILE = CACHE_DIR / "build-html-cache.json"


def locate(name):
    """The file that a short name such as shared.js or optics.txt stands for."""
    if name.startswith("../docs/"):
        path = src.parent / "docs" / name.removeprefix("../docs/")
    elif name.startswith("papers/"):
        path = src / name
    elif name == "accounts.py":
        path = content / "lessons/database" / name
    elif name == "network.py":
        path = spaces / name
    elif name == "chessboard.js":
        path = spaces / name
    elif name == "model_file.py":
        path = tools / name
    elif name in ("welcome-plate.svg", "about.js", "about.txt", "releases.js", "releases.txt", "offline.js", "front.js", "zoom.js"):
        path = page_content / name
    elif name in ("cover-fractal.svg", "cover-moon.svg", "cover-neural.svg", "cover-optics.svg", "cover-plates.svg", "cover-water.svg", "flight-cover.svg", "mark.svg"):
        path = page_content / "assets" / name
    elif name in ("style.css", "menus.css", "learning.css", "fieldwork.css", "directory.css", "deep.css", "paths.css", "poster.css", "topics.css", "shared.js", "finder.js", "settings.js", "look.js", "theme.js", "journey.js", "paths.js", "projects.js", "topics.js", "offline.js", "front.js", "zoom.js", "fluid-page.js", "fluid.js", "figures.js", "orbit.js", "releases.js"):
        path = page_content / name
    elif name in ("tests.css", "tests.js", "questions.txt", "exercises.txt"):
        path = tests / name
    elif name.startswith("topics/"):
        path = content / name
    elif name.startswith("terms/"):
        path = content / "glossary" / name.removeprefix("terms/")
    elif name.startswith(("reed/", "pebble/")):
        path = spaces / name
    elif Path(name).suffix in (".txt", ".js", ".svg", ".html"):
        stem = Path(name).stem
        owner = next(
            (
                page
                for kind in ("lessons", "tutorials", "cases", "pages", "glossary")
                for page in catalog.get(kind, [])
                if page["id"] == stem
            ),
            None,
        )
        if owner:
            path = page_path(stem, owner.get("kind"), Path(name).suffix)
        else:
            path = lesson_content / name
    else:
        path = lesson_content / name
    return path


def read(name):
    return locate(name).read_text(encoding="utf-8")


def page_folder(page_id, kind):
    if kind == "term":
        return glossary / page_id
    if kind == "tutorial":
        return tutorial_content / page_id
    if kind == "case":
        return case_content / page_id
    return lesson_content / page_id


def page_path(page_id, kind, suffix):
    return page_folder(page_id, kind) / (page_id + suffix)


def failure_scan():
    global catalog
    failures = []
    names = set()
    required = {meta / "catalog.json"}

    source = Path(__file__).read_text(encoding="utf-8")
    tree = ast.parse(source)
    for node in ast.walk(tree):
        if (
            isinstance(node, ast.Call)
            and isinstance(node.func, ast.Name)
            and node.func.id == "read"
            and node.args
            and isinstance(node.args[0], ast.Constant)
            and isinstance(node.args[0].value, str)
        ):
            names.add(node.args[0].value)

    try:
        catalog = json.loads((meta / "catalog.json").read_text(encoding="utf-8"))
    except Exception as error:
        print(f"- {meta / 'catalog.json'}")
        print(f"  {type(error).__name__}: {error}")
        return failures

    # The build marks each page with its kind later. The kind decides the folder.
    for section, kind in (("tutorials", "tutorial"), ("cases", "case")):
        for page in catalog.get(section, []):
            page["kind"] = kind

    required.update(locate(name) for name in names)

    for section in ("lessons", "tutorials", "cases", "pages"):
        for page in catalog.get(section, []):
            if page["id"] == "neural":
                continue
            if section == "pages":
                required.add(locate(page["id"] + ".txt"))
            else:
                required.add(page_path(page["id"], page.get("kind"), ".txt"))

    for path in sorted(required):
        try:
            path.read_text(encoding="utf-8")
        except Exception as error:
            failures.append((path, error))
    return failures


if arguments.fails:
    failures = failure_scan()
    print(f"Build failure files ({len(failures)}):")
    for path, error in failures:
        print(f"- {path}")
        print(f"  {type(error).__name__}: {error}")
    sys.exit(0)


out.mkdir(exist_ok=True)
catalog = json.loads((meta / "catalog.json").read_text(encoding="utf-8"))
categories = catalog["categories"]


def file_digest(path):
    digest = hashlib.sha256()
    with path.open("rb") as file:
        for chunk in iter(lambda: file.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def source_fingerprints():
    pages = {
        page["id"]: page
        for kind in ("lessons", "tutorials", "cases", "pages", "glossary")
        for page in catalog.get(kind, [])
    }
    page_ids = set(pages)

    def page_component(path):
        return path.suffix in (".txt", ".js", ".svg", ".html") and path.stem in page_ids

    shared_paths = [
        path
        for path in src.rglob("*")
        if path.is_file()
        and "__pycache__" not in path.parts
        and not page_component(path)
    ]
    shared = hashlib.sha256()
    for path in sorted(shared_paths):
        shared.update(str(path.relative_to(src)).encode("utf8"))
        shared.update(file_digest(path).encode("ascii"))

    page_paths = {}
    for page_id, page in pages.items():
        digest = hashlib.sha256(shared.digest())
        dependencies = {page_id, *page.get("labScripts", [])}
        for dependency in sorted(dependencies):
            for suffix in (".txt", ".js", ".svg"):
                owner = next((page for page in pages.values() if page["id"] == dependency), None)
                kind = owner.get("kind") if owner else None
                path = page_path(dependency, kind, suffix)
                if path.is_file():
                    digest.update(dependency.encode("utf8"))
                    digest.update(suffix.encode("ascii"))
                    digest.update(file_digest(path).encode("ascii"))
        page_paths[page_id] = digest.hexdigest()
    return shared.hexdigest(), page_paths


def load_html_cache():
    if arguments.clean:
        return {}
    try:
        data = json.loads(CACHE_FILE.read_text(encoding="utf8"))
    except (OSError, ValueError):
        return {}
    return data if isinstance(data, dict) else {}


shared_fingerprint, page_fingerprints = source_fingerprints()
html_cache = load_html_cache()


def normalize(s):
    return re.sub(
        "[^a-z0-9α-ω]+",
        " ",
        re.sub("[\u0300-\u036f]", "", unicodedata.normalize("NFKD", s.lower())),
    ).strip()


# Subjects that were merged keep their old address, such as lessons.html#logic.
assert all(
    old not in categories and new in categories
    for old, new in catalog["movedCategories"].items()
)

proof_index = paper_proofs.inventory()
lessons = catalog["lessons"]
library = edition.prepare(catalog)
places = paths.index(catalog)
for field in ("key", "id", "url"):
    assert len({p[field] for p in library}) == len(library), field
for p in library:
    assert re.fullmatch("[a-z][a-z0-9-]*", p["id"]) and re.fullmatch(
        "[a-z][a-z0-9-]*[.]html", p["url"]
    )
    assert set(p["cats"]) <= categories.keys()
    assert set(p["related"]) <= {o["id"] for o in library}
    p["category"] = categories[p["cats"][0]]


def duration(n):
    return (str(n // 60) + " hr " if n >= 60 else "") + (
        str(n % 60) + " min" if n % 60 else ""
    )


template = read("neural.html").replace(
    "__PYTHON__", html.escape(read("network.py"), quote=False)
)
template = template.replace(
    "__MODELFILE__", html.escape(read("model_file.py"), quote=False)
)
template = template.replace(
    'class="brand" href="#overview"', 'class="brand" href="index.html"'
)
template = template.replace(
    '<footer class="row"><a href="#overview">Back to top</a>',
    '<footer class="row"><a href="lessons.html">All lessons</a>',
)
prefix = template[: template.index("<h1>")]
suffix = template[template.index("</article>") :]


own_papers = releases.explorations(read("releases.txt"))


def render_lesson(p):
    if p["id"] == "neural":
        return (
            edition.cite(template, p)
            .replace("Neural networks", p["name"])
            .replace(
                "The <strong>partial derivative</strong>",
                'The <strong><a href="calculus.html#several">partial derivative</a></strong>',
            )
            .replace(
                "applies the chain rule in reverse order",
                'applies the <a href="calculus.html#rules">chain rule</a> in reverse order',
            )
        )
    s = (
        prefix.replace("Computer science", p["category"])
        .replace("Machine learning", p["topic"])
        .replace("Neural networks", p["name"])
    )
    s = re.sub(
        r'<meta name="description".*?>',
        '<meta name="description" content="' + p["description"] + '">',
        s,
    )
    s += "<h1>" + p["name"] + "</h1>\n"
    article = False
    source = (
        edition.glossary_article(p) if p["kind"] == "term" else read(p["id"] + ".txt")
    )
    # Display the exact implementation exercised by the Rust studies, in order.
    if p["id"] == "reed":
        # Copy buttons serve the same files used by the kernel tests.
        def reed_listing(match):
            filename, first, last, caption = match.groups()
            lines = read("reed/" + filename).splitlines()
            stop = len(lines) if last == "end" else int(last)
            assert 1 <= int(first) <= stop <= len(lines), filename
            code = "\n".join(lines[int(first) - 1 : stop])
            return f"```file|{caption}\n{code}\n```"

        source = re.sub(
            r"^@@reed ([\w.]+) (\d+) (end|\d+) (.+)@@$",
            reed_listing,
            source,
            flags=re.M,
        )
        assert "@@reed" not in source
    if p["id"] == "ruststream":
        parts = read("papers/optnet_stream.rs").split("// part: ")[1:]
        tags = re.findall(r"^@@rust(\d+)@@$", source, re.M)
        assert parts and tags == [
            str(i + 1) for i in range(len(parts))
        ], "Rust tutorial listings out of sync"
        for i, part in enumerate(parts, 1):
            title, _, code = part.partition("\n")
            source = source.replace(
                f"@@rust{i}@@",
                f"```file|Listing {i} · src/main.rs · {title}\n{code.rstrip()}\n```",
            )
    if p["kind"] == "page":
        source = edition.counts(source, catalog)
    for text in edition.references(edition.timeline(edition.blocks(source, p))):
        if not text:
            continue
        if text.startswith("# "):
            key, title, *group = text[2:].split("|")
            tag = ' data-group="' + group[0] + '"' if group else ""
            if key.startswith("exploration-"):
                assert not group, (p["id"], key, "The label of the Exploration covers all its sections. Give it once.")
            if key == "exploration":
                papers = own_papers.get(p["url"], [])
                assert papers or "assets/papers/" not in source.split("\n# exploration|")[-1], (
                    p["id"], "List its papers on Releases, in a group that links to #exploration."
                )
                tag += ' data-papers="' + html.escape(json.dumps(papers, ensure_ascii=False)) + '"'
            s += (
                "</section>\n"
                + ("" if article else "<article>\n")
                + f'<section id="{key}" data-name="{title}"{tag}><h2>{title}</h2>'
            )
            article = True
        elif text.startswith("## "):
            s += "<h3>" + text[3:] + "</h3>"
        elif p["kind"] == "tutorial" and text[:2] in ("+ ", "! ", "> "):
            s += edition.tutorial_line(text)
        elif text.startswith("= "):
            s += '<div class="eq">' + text[2:] + "</div>"
        elif text.startswith("? "):
            q, a = text[2:].split("|", 1)
            s += (
                "<details><summary><span>"
                + q
                + "</span></summary><p>"
                + a
                + "</p></details>"
            )
        elif text.startswith("<") and not text.startswith(
            ("<strong>", "<em>", "<a href")
        ):
            s += text
        else:
            s += "<p>" + text + "</p>"
        s += "\n"
    if p["id"] == "compiler":
        core = (
            read("compiler.js")
            .split("// BEGIN CORE")[1]
            .split("// END CORE")[0]
            .strip()
        )
        s = s.replace("__COMPILER__", html.escape(core, quote=False))
    return edition.cite(s, p) + "</section>\n" + suffix


def clean(text):
    return " ".join(
        html.unescape(re.sub("<[^>]*>", " ", edition.uncited(text))).split()
    )


by_id = {p["id"]: p for p in library}
drafts = []
safe_library = []
for p in library:
    try:
        s = render_lesson(p)
        if p["kind"] in ("lesson", "tutorial", "case"):
            s = edition.annotate(s, p, catalog["glossary"])
        name = p["category"]
        s = s.replace(
            '<button data-action="browse">' + name + "</button>",
            '<a class="subjectLink" href="lessons.html#'
            + p["cats"][0]
            + '">'
            + name
            + "</a>",
        )
        s = s.replace(
            '<button data-action="browse">' + p["topic"] + "</button>",
            "<span>" + p["topic"] + "</span>",
        )
        s = s.replace(
            '<div class="tocTitle">',
            '<a class="returnhome" href="lessons.html"><i data-icon="book"></i>All lessons</a><div class="tocTitle">',
        )
        links = "".join(
            '<a href="' + o["url"] + '">' + o["name"] + "</a>"
            for o in library
            if o["id"] in p["related"]
        )
        if not links:
            links = '<a href="lessons.html#glossary">All glossary entries</a>'
        cats = "".join(
            '<a href="lessons.html#' + k + '">' + categories[k] + "</a>"
            for k in p["cats"]
        )
        s = s.replace(
            "</article>",
            '</article><nav class="related" aria-label="Related lessons"><div><strong>See also</strong><span>'
            + links
            + "</span></div><div><strong>Subjects</strong><span>"
            + cats
            + "</span></div></nav>",
        )

        p["parts"] = [
            [key, html.unescape(title), clean(body)]
            for key, title, body in re.findall(
                r'<section id="([^"]+)"[^>]*? data-name="([^"]+)"[^>]*>(.*?)</section>',
                s,
                re.S,
            )
        ]
        if p["kind"] == "lesson":
            labs = {
                a: len(re.findall(r'class="lab[ "]', body))
                for a, body in re.findall(
                    r'<section id="([^"]+)".*?>(.*?)</section>', s, re.S
                )
            }
            p["sectionMinutes"] = {
                a: max(1, math.ceil(len(t.split()) / 130)) + 3 * labs.get(a, 0)
                for a, _, t in p["parts"]
            }
        p["words"] = sum(
            len(re.findall(r"[^\W_]+(?:[’'‐-][^\W_]+)*", t)) for _, _, t in p["parts"]
        )
        p["minutes"] = max(5, 5 * math.ceil(p["words"] / 650))
        # Study time adds three minutes for each experiment to the reading time.
        if p["kind"] == "lesson":
            p["study"] = 5 * math.ceil(
                (p["minutes"] + 3 * len(re.findall(r'class="lab[ "]', s))) / 5
            )
        p["length"] = duration(p["minutes"]).strip() + f" read · {p['words']:,} words"
        if p["kind"] == "tutorial":
            s = edition.tutorial_page(s, p)
        if p["kind"] == "case":
            s = edition.case_page(s, p, by_id)
        draft = projects.beside(p, topics.experiments(p, s, normalize))
    except Exception as error:
        report_error(f"page {p['id']}", error)
        drop_output_files(p)
        continue
    drafts.append(draft)
    safe_library.append(p)

library = safe_library
# The choices at the end of a page show study times, so every page is measured first.
by_id = {p["id"]: p for p in library}
simulations = topics.data(catalog, by_id)
pages = []
safe_drafts = []
safe_pages = []
safe_page_library = []
for p, s in zip(library, drafts):
    try:
        page = topics.beside(
            p, edition.decorate(p, s, by_id, catalog, places), simulations
        )
    except Exception as error:
        report_error(f"page {p['id']}", error)
        drop_output_files(p)
        continue
    pages.append(page)
    safe_drafts.append(s)
    safe_pages.append(page)
    safe_page_library.append(p)
library = safe_page_library
drafts = safe_drafts
pages = safe_pages
by_id = {p["id"]: p for p in library}
lesson_ids = {p["id"] for p in catalog["lessons"]}
lessons = [p for p in library if p["id"] in lesson_ids]
places = {key: value for key, value in places.items() if key in by_id}
for kind in ("lessons", "tutorials", "cases", "pages", "glossary"):
    if kind in catalog:
        catalog[kind] = [p for p in catalog[kind] if p["id"] in by_id]
for path in catalog.get("paths", []):
    for branch in path.get("branches", []):
        branch["pages"] = [key for key in branch.get("pages", []) if key in by_id]
        branch["leads"] = [key for key in branch.get("leads", []) if key in by_id]
        if branch.get("after") not in by_id:
            branch["after"] = None
    path["branches"] = [
        branch for branch in path.get("branches", []) if branch["pages"]
    ]
catalog["paths"] = [path for path in catalog.get("paths", []) if path["branches"]]


def illustration(kind):
    a = '<div class="illustration"><svg aria-hidden="true" viewBox="0 0 400 224" fill="none" stroke-linejoin="round" stroke-linecap="round">'

    def line(x, y, u, v, col="var(--muted)", width=1):
        return f'<path d="M{x} {y} L{u} {v}" stroke="{col}" stroke-width="{width}"/>'

    def dot(x, y, r, c):
        return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>'

    red = "var(--red)"
    blue = "var(--neg)"
    owner = next(
        (
            page
            for group in ("lessons", "tutorials", "cases", "pages", "glossary")
            for page in catalog.get(group, [])
            if page["id"] == kind
        ),
        None,
    )
    if owner and page_path(kind, owner.get("kind"), ".svg").is_file():
        a += read(kind + ".svg")
    elif kind == "neural":
        cols = [[72, 152], [39, 112, 185], [39, 112, 185], [72, 152]]
        for i, col in enumerate(cols[:-1]):
            for j, y in enumerate(col):
                for k, v in enumerate(cols[i + 1]):
                    a += line(
                        50 + 100 * i,
                        y,
                        150 + 100 * i,
                        v,
                        red if (j + k + i) % 3 else blue,
                        1.5 if (j + k) % 2 else 2,
                    )
        for i, col in enumerate(cols):
            for y in col:
                x = 50 + 100 * i
                c = blue if not i else red
                a += (
                    dot(x, y, 16, c)
                    + dot(x, y, 14, "var(--paper)")
                    + dot(x, y, 11, "var(--node)" if i else "var(--soft)")
                    + dot(x, y, 6, c)
                )
    elif kind == "calculus":

        def f(x):
            return 108 - 65 * math.sin((x - 140) / 60)

        for x in range(146, 291, 6):
            a += line(x, 110, x, f(x), "var(--pos)", 0.85)
        a += line(24, 110, 379, 110) + line(90, 22, 90, 202)
        for x in range(40, 380, 25):
            a += line(x, 106, x, 114)
        for y in range(30, 201, 20):
            a += line(86, y, 94, y)
        a += (
            '<polyline points="'
            + " ".join(f"{x},{f(x):.2f}" for x in range(22, 380))
            + '" stroke="var(--ink)" stroke-width="3.4"/>'
        )
        x = 172
        m = -65 * math.cos((x - 140) / 60) / 60
        a += (
            line(x - 126, f(x) - m * 126, x + 52, f(x) + m * 52, red, 2.6)
            + dot(x, f(x), 8, "var(--paper)")
            + dot(x, f(x), 5.7, red)
        )
        a += '<text x="273" y="175" font-family="Georgia,serif" font-size="27" fill="var(--red)" font-style="italic">f ′(x)</text>'
    else:
        for j in range(5):
            a += line(33, 47 + 10 * j, 367, 47 + 10 * j, "var(--muted)", 0.85)
        for x, y in [(66, 82), (156, 77), (246, 72), (336, 82)]:
            for k in range(3):
                a += f'<ellipse cx="{x}" cy="{y-k*10}" rx="7" ry="4.8" transform="rotate(-22 {x} {y-k*10})" fill="{red if x==246 else "var(--ink)"}"/>'
            a += line(
                x + 6, y - 1, x + 6, y - 53, red if x == 246 else "var(--ink)", 1.6
            )
        for i in range(15):
            c = "var(--node)" if i in [3, 5, 7, 10] else "var(--paper)"
            a += f'<rect x="{35+22*i}" y="115" width="22" height="80" rx="3" stroke="var(--muted)" fill="{c}"/>'
            if i in [3, 5, 7, 10]:
                a += dot(46 + 22 * i, 182, 3.5, red)
        for i in range(14):
            if i % 7 not in (2, 6):
                a += f'<rect x="{50+22*i}" y="115" width="14" height="47" rx="2" fill="var(--ink)"/>'
    return a + "</svg></div>"


home = (
    template[: template.index('<div class="layout">')]
    .replace("Neural networks · Conscipendium", "Conscipendium · Lesson library")
    .replace("Skip to lesson", "Skip to lessons")
    .replace('aria-label="Open contents"', 'aria-label="Browse lessons"')
)
home = re.sub(
    '<meta name="description".*?>',
    '<meta name="description" content="Find a hands-on lesson by subject or by the time you have available.">',
    home,
)
home += (
    '<main class="home" id="overview"><div class="anchors">'
    + "".join(
        '<span id="' + k + '"></span>'
        for k in [
            "all",
            "tutorials",
            "cases",
            "series",
            "glossary",
            "saved",
            *categories,
        ]
    )
    + '</div><h1>Lessons</h1><p class="intro">Explore '
    + str(len(lessons))
    + " hands-on lessons across "
    + str(len(categories))
    + " subjects, or follow one of "
    + str(len(catalog["tutorials"]))
    + " step-by-step tutorials.</p>"
    + edition.tabs
    + '<div class="subjects" role="group" aria-label="Subjects"><button data-topic="all" aria-pressed="true"><span>All lessons</span><span class="count">'
    + str(len(lessons))
    + "</span></button>"
)


def subject_count(key):
    return (
        '<span class="count">' + str(sum(key in p["cats"] for p in lessons)) + "</span>"
    )


# Subjects are listed alphabetically so a reader can find one. Pages about the site itself come last.
for key, name in sorted(
    categories.items(), key=lambda c: (c[0] == "project", c[1].lower())
):
    home += (
        '<button data-topic="'
        + key
        + '" aria-pressed="false"><span>'
        + name
        + "</span>"
        + subject_count(key)
        + "</button>"
    )
home = home.replace(
    '<div id="lessonList">', edition.review_controls() + '<div id="lessonList">'
)
home += edition.filters
for index, p in enumerate(lessons):
    home += (
        '<div class="entry" data-minutes="'
        + str(p["minutes"])
        + '" data-order="'
        + str(index)
        + '" data-words="'
        + str(p["words"])
        + '" data-topic="'
        + " ".join(p["cats"])
        + '" data-review="'
        + p["reviewStatus"]
        + '" data-name="'
        + html.escape(p["name"])
        + '" data-updated="'
        + p["updated"]
        + '" data-find="'
        + html.escape(
            normalize(
                p["name"]
                + " "
                + p["topic"]
                + " "
                + p["aliases"]
                + " "
                + p["description"]
            )
        )
        + '"><a href="'
        + p["url"]
        + '">'
        + illustration(p["id"])
        + '<div class="topic">'
        + p["category"]
        + (" · " + p["path"] if p.get("path", p["category"]) != p["category"] else "")
        + "</div>"
        + edition.review_badge(p["reviewStatus"])
        + "<h2>"
        + p["name"]
        + '</h2><div class="timing">'
        + p["length"]
        + "</div><p>"
        + p["description"]
        + "</p></a><details><summary>Contents</summary>"
    )
    for key, name, body in p["parts"]:
        home += '<a href="' + p["url"] + "#" + key + '">' + html.escape(name) + "</a>"
    home += "</details></div>"
home += (
    "</div></div></div>"
    + edition.directories(catalog, by_id)
    + edition.tutorial_cards(catalog, illustration)
    + edition.case_cards(catalog, by_id, illustration)
    + '<div id="savedList" hidden></div></main>'
    + template[template.index("<dialog") :]
)
labdir = assets / "lessons"
labdir.mkdir(exist_ok=True, parents=True)


def encode(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(",", ":"))


def emit(path, s):
    if path.suffix.lower() == ".html":
        key = path.relative_to(out).as_posix()
        slug = path.stem
        fingerprint = page_fingerprints.get(slug, shared_fingerprint)
        cached = html_cache.get(key)
        if (
            not arguments.clean
            and cached
            and cached.get("fingerprint") == fingerprint
            and cached.get("output") == hashlib.sha256(s.encode("utf8")).hexdigest()
            and path.is_file()
        ):
            return
        path.write_text(s, encoding="utf8")
        html_cache[key] = {
            "fingerprint": fingerprint,
            "output": hashlib.sha256(s.encode("utf8")).hexdigest(),
        }
        return
    path.write_text(s, encoding="utf8")


(out / "LICENSE.txt").write_bytes((src.parent / "LICENSE").read_bytes())
for name in [
    "mark.svg",
    "directory.css",
    "tests.css",
    "tests.js",
    "figures.js",
    "paths.css",
    "poster.css",
    "deep.css",
    "topics.css",
]:
    emit(assets / name, read(name))
emit(assets / "chessboard.js", read("chessboard.js"))
# The two guides live in docs/, beside src/.
for name in ("DESIGN.md", "STYLE.md"):
    emit(assets / name, read("../docs/" + name))
# Papers and the files that belong to them are copied unchanged. DESIGN.md says how a lesson cites one.
fonts = assets / "fonts"
fonts.mkdir(exist_ok=True)
for file in sorted((src / "fonts").iterdir()):
    if file.name[0] != ".":
        (fonts / file.name).write_bytes(file.read_bytes())
papers = assets / "papers"
papers.mkdir(exist_ok=True)
for file in sorted((src / "papers").iterdir()):
    if file.is_file() and file.name[0] != ".":
        (papers / file.name).write_bytes(file.read_bytes())
# Preserve the archived records at their original resolution.
images = assets / "images"
images.mkdir(exist_ok=True)
for file in sorted((src / "images").glob("*")):
    if file.is_file() and file.suffix.lower() in (
        ".gif",
        ".jpg",
        ".jpeg",
        ".png",
        ".webp",
    ):
        (images / file.name).write_bytes(file.read_bytes())
# One shared catalog. Section vocabulary loads only on demand.
compact = []
search = {}
for p in library:
    q = {
        k: p[k]
        for k in [
            "id",
            "key",
            "name",
            "category",
            "url",
            "kind",
            "reviewStatus",
            "length",
            "topic",
            "aliases",
            "was",
            "cats",
            "minutes",
            "words",
            "created",
            "updated",
            "path",
            "study",
            "time",
            "steps",
        ]
        if k in p
    }
    q["parts"] = [[k, title] for k, title, t in p["parts"]]
    compact.append(q)
    search[p["id"]] = {
        k: " ".join(dict.fromkeys(normalize(t).split())) for k, title, t in p["parts"]
    }

emit(assets / "catalog.js", "const library=" + encode(compact) + ";\n")
bank = {}
seen = set()
catalog["tests"] = [
    {**group, "parts": [key for key in group["parts"] if key in by_id]}
    for group in catalog["tests"]
]
catalog["tests"] = [group for group in catalog["tests"] if group["parts"]]
for line in read("questions.txt").splitlines():
    if not line:
        continue
    ref, question, *answers, explanation = line.split("|")
    key, anchor = ref.split("#")
    if key not in by_id:
        report_error(f"question {ref}", KeyError(key))
        continue
    assert anchor in {a for a, b, t in by_id[key]["parts"]}, ref
    assert (
        question not in seen
        and all(line.split("|"))
        and len(set(answers)) == len(answers) >= 4
    ), line
    seen.add(question)
    bank.setdefault(key, []).append([anchor, question, *answers, explanation])
# Written questions: blanks, several answers, orders, pairs and groups. DESIGN.md explains the format of each line.
exercises = {}


def exercise(line):
    ref, kind, ask, body, why = line.split("|")
    key, anchor = ref.split("#")
    assert anchor in {a for a, b, t in by_id[key]["parts"]}, ref
    assert ask and why and ask + key not in seen, line
    seen.add(ask + key)
    rows = body.split(" // ")
    if kind in ("fill", "grid"):
        # A table has its blanks in the cells. The first row holds the headings.
        cells = [r.split(" ;; ") for r in rows]
        blanks = re.findall(
            r"\[\[(.+?)\]\]", ask if kind == "fill" else " ".join(sum(cells[1:], []))
        )
        assert blanks and (
            not body
            if kind == "fill"
            else len(cells) > 1 and len({len(r) for r in cells}) == 1
        ), line
        for b in blanks:
            assert not b.startswith("#") or re.fullmatch(
                r"#-?[\d.]+(~[\d.]+)?", b
            ), line
    elif kind == "pick":
        assert all(r[0] in "+-" and len(r) > 1 for r in rows) and {"+", "-"} == {
            r[0] for r in rows
        }, line
    elif kind == "write":
        assert len(set(rows)) == len(rows) > 1 and all(rows), line
    elif kind == "order":
        assert len(rows) > 2 and len(set(rows)) == len(rows), line
    elif kind in ("match", "sort"):
        pairs = [r.split(" :: ") for r in rows]
        assert len(pairs) > 1 and all(len(p) == 2 and all(p) for p in pairs), line
        cards = [c for p in pairs for c in p[1].split(" ;; ")]
        assert len(set(cards)) == len(cards) and (
            kind == "sort" or len(cards) == len(pairs)
        ), line
    else:
        raise AssertionError(line)
    exercises.setdefault(key, []).append([anchor, kind, ask, body, why])


for line in read("exercises.txt").splitlines():
    if not line:
        continue
    key = line.partition("#")[0]
    if key not in by_id:
        report_error(f"exercise {key}", KeyError(key))
        continue
    try:
        exercise(line)
    except Exception as error:
        report_error(f"exercise {key}", error)
# Interactive questions are code. The builder reads the address in the first argument of each call.
drawn = {}
question_parts = {}
for key, anchor in re.findall(
    r"^(?:dial|spot|tap|words|code|switches|piano|path|board|marks)\('([\w-]+)#([\w-]+)'",
    read("figures.js"),
    re.M,
):
    if key not in by_id:
        report_error(f"interactive question {key}#{anchor}", KeyError(key))
        continue
    assert anchor in {a for a, b, t in by_id[key]["parts"]}, key + "#" + anchor
    drawn[key] = drawn.get(key, 0) + 1
    question_parts.setdefault(key, set()).add(anchor)
total = len(seen) + sum(drawn.values())


def amount(key):
    return len(bank.get(key, [])) + len(exercises.get(key, [])) + drawn.get(key, 0)


tested = list(dict.fromkeys(key for g in catalog["tests"] for key in g["parts"]))
assert set(bank) | set(exercises) | set(drawn) <= set(
    tested
), "A lesson with questions needs a place in the tests list of catalog.json"
for g in catalog["tests"]:
    for key in g["parts"]:
        assert amount(key) > math.ceil(6 / len(g["parts"])), key
# What each question says, in one list for each lesson. The skills in src/content/tests/skills refer to these words.
asks = {}
for key, rows in bank.items():
    asks.setdefault(key, []).extend(r[1] for r in rows)
for key, rows in exercises.items():
    asks.setdefault(key, []).extend(r[2] for r in rows)
for key, text in re.findall(
    r"^(?:dial|spot|tap|words|code|switches|piano|path|board|marks)\('([\w-]+)#[\w-]+',\s*('(?:[^'\\]|\\.)*')",
    read("figures.js"),
    re.M,
):
    if key not in by_id:
        continue
    asks.setdefault(key, []).append(ast.literal_eval(text))
assert all(len(asks.get(key, [])) == amount(key) for key in tested)
where = {p["id"]: {a for a, b, t in p["parts"]} for p in library}
skillbank = {}
undescribed = {}
for key in tested:
    skillbank[key], left = assess.read(
        key, asks[key], where, {r[1]: len(r) - 4 for r in bank.get(key, [])}
    )
    if left:
        undescribed[key] = len(left)
strangers = {f.stem for f in assess.folder.glob("*.txt")} - set(tested)
strangers = {key for key in strangers if key in by_id}
assert not strangers, "src/content/tests/skills has files for pages without questions: " + ", ".join(
    sorted(strangers)
)
# Tests uses the section id when a page has no authored skill descriptions.
for pool in (bank, exercises):
    for k, rows in pool.items():
        question_parts.setdefault(k, set()).update(row[0] for row in rows)
connections = learning.connect(
    catalog, places, by_id, skillbank, simulations, question_parts
)
for k, row in connections.items():
    for a, name, outcome, *_ in row.get("chapters", []):
        search[k][a] += " " + normalize(name + " " + outcome)
    for slug, name, a in row["skills"]:
        search[k][a] += " " + normalize(name)
# The sections stand in the order of catalog.js, which is how finder.js finds them again.
section_texts = [search[p["id"]][k] for p in library for k, title, t in p["parts"]]
emit(
    assets / "search.js",
    "window.searchIndex=" + encode(search_index.build(section_texts)) + ";\n",
)
emit(
    assets / "style.css",
    "\n".join(read(name) for name in ("style.css", "menus.css", "learning.css", "fieldwork.css")),
)
emit(
    assets / "questions.js",
    "const testData="
    + encode(catalog["tests"])
    + ",questionBank="
    + encode(bank)
    + ",exerciseBank="
    + encode(exercises)
    + ",skillBank="
    + encode({k: v for k, v in skillbank.items() if v})
    + ",testCounts="
    + encode({key: amount(key) for key in tested})
    + ";\n",
)
# A topic with fewer questions repeats itself too soon. DESIGN.md gives the rule.
for g in catalog["tests"]:
    n = sum(amount(key) for key in g["parts"])
    if n < 60:
        print("Test topic below 60 questions:", g["name"], n)
try:
    trail_data = paths.trails(catalog, places)
except Exception as error:
    report_error("learning trails", error)
    trail_data = {}
emit(
    assets / "shared.js",
    """'use strict';
const page=library.find(entry=>entry.id===document.body.dataset.page),isTest=document.body.dataset.page==='tests';
"""
    + "\n".join(
        read(name)
        for name in ("finder.js", "look.js", "settings.js", "shared.js", "journey.js")
    )
    .replace("__STOP_WORDS__", encode(search_index.STOP_WORDS))
    .replace("__MERGED_LESSONS__", encode(catalog.get("mergedLessons", {})))
    .replace("__SUBJECTS__", encode(categories))
    .replace("__DIRECTORY__", encode(
        topics.index(simulations, catalog, by_id, amount)
        + releases.index(read("releases.txt"), by_id)
    ))
    .replace(
        "__TRAILS__",
        encode(
            [
                [trail["id"], trail["name"], trail["find"]]
                for trail in trail_data.values()
            ]
        ),
    )
    .replace("__MOVED__", encode(catalog["movedCategories"]))
    .replace("__TOTALS__", encode({k: len(catalog[k]) for k in ("paths", "tests")})),
)


emit(assets / "theme.js", "'use strict';\n" + read("look.js") + read("theme.js"))


def fluid_part(name):
    # The simulator in Meteorology and Fluid Dynamics II is shown in parts. Each begins with a line // == name ==
    for part in re.split(
        r"(?m)^// == ", read("fluid.js") + "\n" + read("fluid-page.js")
    ):
        if part.startswith(name + " ==\n"):
            return part.split("\n", 1)[1].strip("\n")
    raise ValueError("No part of the simulator is called " + name)


def directory_header(page):
    """Keep the laboratory's hideable intro and the directory's live title intact."""
    start = page.index(
        '<div id="topicIntro">' if '<div id="topicIntro">' in page else "<h1>"
    )
    navigation = page.index('<nav class="libraryTabs"', start)
    end = page.index("</nav>", navigation) + len("</nav>")
    banner = (
        '<div class="surface">'
        + front.bloom()
        + page[navigation:end]
        + page[start:navigation]
        + "</div>"
    )
    page = page[:start] + banner + page[end:]
    page = page.replace('class="home"', 'class="home paths catalogPage"', 1)
    return page.replace(
        "</head>", '<link rel="stylesheet" href="assets/directory.css"></head>'
    )


def releases_header(page):
    """Set the opening of Releases on the color field of the other main pages. The article layout stays for its tools."""
    opening = '<section id="overview" data-name="Overview">'
    start = page.index(opening) + len(opening)
    end = page.index("</section>", start)
    page = (
        page[:start]
        + '<div class="surface">'
        + front.bloom()
        + page[start:end]
        + "</div>"
        + page[end:]
    )
    page = page.replace("<main>", '<main class="paths releases">', 1)
    return page.replace(
        "</head>", '<link rel="stylesheet" href="assets/directory.css"></head>'
    )


def write_page(url, s, slug):
    scripts = ["catalog", "shared"]
    if slug == "paths":
        s = s.replace(
            "</head>", '<link rel="stylesheet" href="assets/directory.css"></head>'
        )
    elif slug in ("lessons", "topics", "projects", "tests"):
        s = directory_header(s)
    if slug in ("topics", "dynamics", "bifurcations", "logisticmap", "chaos"):
        scripts.append("orbit")
    if slug == "projects":
        scripts.append("projects")
    if slug in ("chess", "advancedchess", "deepblue"):
        scripts.append("chessboard")
    if slug == "paths" or slug in places:
        scripts += ["paths"] if slug != "paths" else ["answers", "paths"]
        s = s.replace(
            "</head>",
            '<link rel="stylesheet" href="assets/'
            + ("deep" if slug == "paths" else "paths")
            + '.css"></head>',
        )
    if slug == "index":
        scripts += ["front", "zoom"]
    if slug == "topics":
        scripts += ["chessboard", "topics"]
        s = s.replace(
            "</head>", '<link rel="stylesheet" href="assets/topics.css"></head>'
        )
    if slug in ("index", "about"):
        s = s.replace(
            "</head>", '<link rel="stylesheet" href="assets/poster.css"></head>'
        )
    if slug == "about":
        s = front.artwork(s, illustration)
    if slug == "releases":
        s = releases_header(
            releases.anchors(paper_proofs.release_links(s, proof_index))
        )
    # Lessons and tutorials open with their own drawing beside the title.
    if slug in by_id and by_id[slug]["kind"] in ("lesson", "tutorial", "case"):
        status = by_id[slug]["reviewStatus"]
        review = (
            '<div class="pageReview">'
            + edition.review_badge(status)
            + "<span>"
            + edition.REVIEW_LEVELS[status][1]
            + "</span></div>"
        )
        s, n = re.subn(
            r'(<h1>.*?</h1><div class="timing".*?</div>)',
            lambda m: '<div class="masthead"><div>'
            + m[1]
            + review
            + "</div>"
            + illustration(slug)
            + "</div>",
            s,
            count=1,
            flags=re.S,
        )
        assert n == 1, slug
    s = s.replace(
        "__ACCOUNTS__", html.escape(read("accounts.py").rstrip("\n"), quote=False)
    )
    # Source listings are inserted after words were counted, so they do not lengthen the reading time.
    if "__LARGER__" in s:
        s = s.replace(
            "__LARGER__",
            html.escape(
                read("compiler.js")
                .split("// BEGIN LARGER")[1]
                .split("// END LARGER")[0]
                .strip(),
                quote=False,
            ),
        )
    s = re.sub(
        r"__FILE ([\w.]+)__",
        lambda m: html.escape(read("pebble/" + m[1]).rstrip("\n"), quote=False),
        s,
    )
    s = re.sub(
        r"__FLUID (\w+)__", lambda m: html.escape(fluid_part(m[1]), quote=False), s
    )
    # The list of planned lessons, with links to the finished ones. DESIGN.md explains it under "Plan a series of lessons".
    s = re.sub(
        r"__SERIES ([\w-]+)__", lambda m: __import__("series").render(m[1], by_id), s
    )
    if slug == "tests":
        scripts += ["chessboard", "questions", "figures", "tests"]
        s = s.replace(
            "</head>", '<link rel="stylesheet" href="assets/tests.css"></head>'
        )
    elif slug in by_id and (
        by_id[slug]["kind"] != "term" or edition.term_script(by_id[slug])
    ):
        if by_id[slug]["kind"] == "term":
            js = edition.term_script(by_id[slug]).read_text(encoding="utf8")
            scripts.append("terms")
        else:
            js = read(slug + ".js")
        if "__FLUID__" in js:
            js = js.replace("__FLUID__", read("fluid.js").rstrip("\n"))
        if "__ZETA__" in js:
            js = js.replace("__ZETA__", encode(table()))
        # The lesson generator lists the tests that a new lesson can join.
        if "__TESTS__" in js:
            js = js.replace(
                "__TESTS__",
                encode(
                    [
                        [g["name"], sum(amount(k) for k in g["parts"]), g["parts"]]
                        for g in catalog["tests"]
                    ]
                ),
            )
        if js.strip():
            emit(labdir / (slug + ".js"), "'use strict';\n" + js)
            scripts += ["lessons/" + slug]
        # Combined lessons load the same experiment files as their individual chapters.
        for companion in by_id[slug].get("labScripts", []):
            assert companion in by_id and companion != slug
            scripts.append("lessons/" + companion)
    if slug in connections:
        s = learning.insert(s, slug, connections[slug], by_id[slug])
    # Keep the active route in reach even on a detour through a test, simulation or definition.
    bar = '<nav id="activeRoute" aria-label="Your learning route" hidden></nav>'
    marker = (
        '<nav class="pathTop"'
        if slug in places
        else (
            '<a id="resumeRecent"'
            if slug == "index"
            else '<div id="pathNow"' if slug == "paths" else ""
        )
    )
    if marker:
        assert marker in s, slug
        s = s.replace(marker, bar + marker, 1)
    else:
        s = re.sub(r"(<main[^>]*>)", lambda m: m[1] + bar, s, count=1)
    s = (
        s.replace(
            "<body>",
            f'<body data-page="{slug}">\n<script src="assets/theme.js"></script>',
        )
        .replace('"mark.svg"', '"assets/mark.svg"')
        .replace('"style.css"', '"assets/style.css"')
    )
    s = s.replace(
        '<script defer src="app.js"></script>',
        "".join('<script defer src="assets/' + k + '.js"></script>' for k in scripts),
    )
    assert s.count('<dialog id="modal">') == 1, slug
    s = s.replace(
        '<dialog id="modal">',
        site_footer.render(
            url,
            catalog["version"],
            catalog["versionAnchor"],
            edition.when(catalog["versionDay"]),
        )
        + '\n<dialog id="modal">',
    )
    if slug in ("about", "releases", "index", "paths", "topics", "projects"):
        s = s.replace(
            '<a href="' + url + '">', '<a href="' + url + '" aria-current="page">'
        )
    emit(out / url, s)


testpage = (
    home.split('<main class="home"')[0]
    .replace("Lesson library", "Tests")
    .replace("Skip to lessons", "Skip to tests")
    .replace(
        "Find a hands-on lesson by subject or by the time you have available.",
        "Test your understanding with interactive, written and multiple-choice questions and worked explanations.",
    )
)


# The list of tests is plain HTML, so it can be read and searched without JavaScript.
def test_card(index, g):
    parts = [by_id[k] for k in g["parts"]]
    cats = list(dict.fromkeys(c for p in parts for c in p["cats"]))
    number = sum(amount(k) for k in g["parts"])
    hands = sum(drawn.get(k, 0) for k in g["parts"])
    names = ", ".join(p["name"] for p in parts)
    a = (
        '<div class="entry testCard" data-test="'
        + str(index)
        + '" data-topic="'
        + " ".join(cats)
        + '" data-find="'
        + normalize(
            g["name"] + " " + names + " " + " ".join(categories[c] for c in cats)
        )
        + '"><a href="tests.html#'
        + g["parts"][0]
        + '">'
        + illustration(parts[0]["id"])
    )
    a += (
        '<div class="topic">'
        + parts[0]["category"]
        + "</div><h2>"
        + g["name"]
        + "</h2><p>"
        + (edition.contents(parts) + ": " if len(parts) > 1 else "")
        + names
        + '</p><p class="testFacts">'
        + str(number)
        + " questions"
        + (", " + str(hands) + " of them interactive" if hands else "")
        + "</p></a>"
    )
    return (
        a
        + '<div class="progress"><span class="meter" aria-hidden="true"><i></i></span><span class="meterText"></span></div></div>'
    )


order = sorted(enumerate(catalog["tests"]), key=lambda x: x[1]["name"].lower())


def test_count(key):
    return sum(
        any(key in by_id[k]["cats"] for k in g["parts"]) for g in catalog["tests"]
    )


testpage += (
    '<main class="home" id="overview"><div class="anchors">'
    + "".join(
        '<span id="' + k + '"></span>'
        for k in [
            *tested,
            "mixed",
            "missed",
            "diagnostic",
            "practice",
            "examination",
            "review",
            "results",
        ]
    )
    + '</div><h1>Tests</h1><p class="intro">Find out what has stayed with you. The '
    + str(len(catalog["tests"]))
    + " tests draw on "
    + f"{total:,}"
    + " questions. Choose what a test is for: finding out what you know, practice with help, an examination, or a review of older material.</p>"
)
testpage += (
    edition.tabs.split('<div id="lessonList">')[0]
    .replace(' aria-current="page"', "")
    .replace('href="tests.html"', 'href="tests.html" aria-current="page"')
)
testpage += (
    '<div id="testHub"><div class="subjects" id="testSubjects" role="group" aria-label="Subjects"><button data-topic="all" aria-pressed="true"><span>All tests</span><span class="count">'
    + str(len(catalog["tests"]))
    + "</span></button>"
)
for key, name in sorted(categories.items(), key=lambda c: c[1].lower()):
    if test_count(key):
        testpage += (
            '<button data-topic="'
            + key
            + '" aria-pressed="false"><span>'
            + name
            + '</span><span class="count">'
            + str(test_count(key))
            + "</span></button>"
        )
testpage += '</div><div class="results"><section class="resume" id="resumeTest" hidden><p id="resumeText"></p><div class="row"><button type="button" class="primary" id="resumeNow">Continue</button><button type="button" id="dropRun">Discard it</button></div></section><div class="starters"><section class="starter"><h2>Diagnostic</h2><p>Find out what you already understand and where to begin.</p><a class="primary" href="tests.html#diagnostic">Find my level</a></section><section class="starter"><h2>Practice</h2><p>Build one skill with hints, a second try and explanations.</p><a class="primary" href="tests.html#practice">Practice a skill</a></section><section class="starter"><h2>Examination</h2><p>Work alone and against the clock on a paper that covers every skill.</p><a class="primary" href="tests.html#examination">Set up a paper</a></section><section class="starter"><h2>Review</h2><p>Go back to earlier mistakes and to what you learned before. <span id="reviewText"></span></p><a class="primary" href="tests.html#review">Review now</a></section></div><div class="row recordRow"><a id="resultsLink" href="tests.html#results" hidden>My results by skill →</a><button type="button" id="clearTests" hidden>Clear my test record</button></div>'
testpage += (
    '<div class="testFilter"><label>Find a test <input id="testFind" type="search" autocomplete="off"></label><span id="testCount" role="status">'
    + str(len(catalog["tests"]))
    + ' tests</span></div><noscript><p>Enable JavaScript to take a test.</p></noscript><p id="noTests" hidden>No test fits. Try another word or another subject.</p><div class="shelf">'
    + "".join(test_card(i, g) for i, g in order)
    + '</div></div></div><div id="exam" hidden></div></main>'
    + template[template.index("<dialog") :]
)
write_page("tests.html", testpage, "tests")
write_page("lessons.html", home, "lessons")
try:
    route_data = paths.data(catalog, places, by_id, simulations)
except Exception as error:
    report_error("route data", error)
    route_data = {"stops": {}}
for k, row in connections.items():
    if k not in route_data["stops"]:
        continue
    if "chapters" in row:
        route_data["stops"][k]["chapters"] = [part[:3] for part in row["chapters"]]
    if "sectionMinutes" in by_id[k]:
        route_data["stops"][k]["sectionMinutes"] = by_id[k]["sectionMinutes"]
    route_data["stops"][k].update({key: row[key] for key in ("skills", "concepts")})
emit(
    assets / "paths.js",
    "const pathData=" + encode(route_data) + ";\n" + read("paths.js"),
)
# The tests store an answer under a number made from the question. These lists let a map count the answers of a lesson.
emit(
    assets / "answers.js",
    "const answerKeys="
    + encode({k: " ".join(paths.answer_key(k, q) for q in v) for k, v in asks.items()})
    + ";\n",
)
try:
    write_page(
        "paths.html",
        paths.page(
            home.split('<main class="home"')[0],
            template[template.index("<dialog") :],
            catalog,
            by_id,
        ),
        "paths",
    )
except Exception as error:
    report_error("paths page", error)
    fallback = (
        home.split('<main class="home"')[0]
        + '<main id="overview"><div id="pathNow"></div><h1>Lesson paths</h1><p>The route page could not be built from the remaining files.</p></main>'
        + template[template.index("<dialog") :]
    )
    write_page("paths.html", fallback, "paths")
for name in ["projects.js", "orbit.js"]:
    emit(assets / name, read(name))
write_page(
    "projects.html",
    projects.page(
        home.split('<main class="home"')[0],
        template[template.index("<dialog") :],
        edition.tabs,
        by_id,
        simulations,
    ),
    "projects",
)
topics.emit_files(assets, read, emit, catalog, by_id)
write_page(
    "topics.html",
    topics.page(
        home.split('<main class="home"')[0],
        template[template.index("<dialog") :],
        catalog,
        by_id,
        illustration,
        edition.tabs,
        normalize,
    ),
    "topics",
)
try:
    welcome = front.render(
        home.split('<main class="home"')[0],
        template[template.index("<dialog") :],
        catalog,
        by_id,
        illustration,
        read,
    )
except Exception as error:
    report_error("welcome page", error)
    welcome = (
        home.split('<main class="home"')[0]
        + '<main id="overview"><a id="resumeRecent"></a><h1>Conscipendium</h1><p>Explore the remaining lessons in the library.</p></main>'
        + template[template.index("<dialog") :]
    )
emit(
    assets / "front.js",
    "'use strict';\n"
    + read("front.js").replace(
        "__BLURBS__",
        encode(
            {
                p["id"]: p["description"]
                for p in library
                if p["kind"] in ("lesson", "tutorial", "case")
            }
        ),
    ),
)
emit(assets / "zoom.js", "'use strict';\n" + read("zoom.js"))
write_page("index.html", welcome, "index")
emit(assets / "terms.js", "'use strict';\n" + read("terms/kit.js"))
for p, s in zip(library, pages):
    write_page(p["url"], s, p["id"])
# A renamed page leaves a signpost at its old address. It keeps the section after the #.
emit(
    assets / "moved.js",
    """const link=document.querySelector('a');
const anchor=location.hash.slice(1);
const mapping=JSON.parse(link.dataset.anchors||'{}');
location.replace(link.getAttribute('href').split('#')[0]+
 (link.dataset.entry?'#'+(anchor?(mapping[anchor]||anchor):link.dataset.entry):location.hash));
""",
)
for old, new in catalog["movedPages"].items():
    p = next(p for p in library if p["url"] == new)
    merged = next((m for m in catalog.get("mergedLessons", {}).values() if m["url"] == old), None)
    target = new + ("#" + merged["entry"] if merged else "")
    details = (' data-entry="' + merged["entry"] + '" data-anchors="' + html.escape(encode(merged["anchors"]), quote=True) + '"') if merged else ""
    assert old not in {p["url"] for p in library}, old
    emit(
        out / old,
        '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>'
        + p["name"]
        + ' · Conscipendium</title><link rel="canonical" href="'
        + new
        + '"><meta http-equiv="refresh" content="1; url='
        + target
        + '"><script defer src="assets/moved.js"></script></head><body><p>This page has moved to <a href="'
        + target
        + '"' + details + '>'
        + p["name"]
        + "</a>.</p></body></html>\n",
    )

CACHE_DIR.mkdir(exist_ok=True)
CACHE_FILE.write_text(
    json.dumps(html_cache, ensure_ascii=False, indent=2, sort_keys=True) + "\n",
    encoding="utf8",
)
print(len(library) + 6, "pages,", total, "questions")
