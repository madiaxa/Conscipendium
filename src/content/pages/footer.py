"""The footer of every page. build.py puts it after the main part."""

PARTS = [
    ("Learn", [
        ("Lessons", "lessons.html"),
        ("Tutorials", "lessons.html#tutorials"),
        ("Case Studies", "lessons.html#cases"),
        ("Lesson Paths", "paths.html"),
    ]),
    ("Practice", [
        ("Laboratory", "topics.html"),
        ("Projects", "projects.html"),
        ("Comparisons", "projects.html#compare"),
        ("Tests", "tests.html"),
    ]),
    ("Look up", [
        ("Glossary", "lessons.html#glossary"),
        ("Saved", "lessons.html#saved"),
        ("Releases", "releases.html"),
    ]),
    ("Conscipendium", [
        ("Home", "index.html"),
        ("About", "about.html"),
        ("Contributing", "contributing.html"),
    ]),
]


def petals():
    """The logo, drawn large at the edge of the footer. It is decoration."""
    def ring(name, size):
        ellipses = "".join(
            f'<ellipse rx="{size * 0.39:.0f}" ry="{size}" transform="rotate({30 * turn})"/>'
            for turn in range(6)
        )
        return f'<g class="{name}">{ellipses}</g>'

    return (
        '<svg class="footPetals" viewBox="-200 -200 400 400" aria-hidden="true">'
        + ring("footOuter", 196)
        + ring("footPetal", 128)
        + '<circle r="15"/></svg>'
    )


def column(title, links, url):
    items = []
    for name, address in links:
        here = ' aria-current="page"' if address == url else ""
        items.append(f'<li><a href="{address}"{here}>{name}</a></li>')
    return f"<div><h2>{title}</h2><ul>{''.join(items)}</ul></div>"


def render(url, version, anchor, released):
    """Draw the footer for the page at `url`."""
    columns = "".join(column(title, links, url) for title, links in PARTS)
    return f"""<footer class="siteFoot">{petals()}<div class="footInner">
<div class="footLead"><p class="footName">Ask a question. Then test the answer.</p>
<p>Free, interactive lessons with no account and no ads. Your progress stays in this browser.</p>
<div class="footActions"><button type="button" data-action="search" aria-haspopup="dialog"><i data-icon="search"></i>Search every page</button><button type="button" data-action="random"><i data-icon="shuffle"></i>Random Page</button></div></div>
<nav class="siteLinks" aria-label="Site">{columns}</nav>
<div class="footEnd"><p><a href="releases.html#{anchor}">Version {version}</a> <span>released {released}</span></p><p>Free to use and change under the <a rel="license" href="LICENSE.txt">BSD 3-Clause license</a></p><button type="button" data-action="top"><i data-icon="up"></i>Back to top</button></div>
</div></footer>"""
