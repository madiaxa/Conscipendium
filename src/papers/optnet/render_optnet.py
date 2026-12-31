"""Render the seven Exploration papers of Optimizing Neural Networks with ReportLab.
Run from any directory: python3 -B render_optnet.py. Figures are PNG files in
figures/ beside this script (made by figures.py). Fonts: Georgia, Arial and Arial
Unicode from PAPER_FONTS (default: the macOS supplemental fonts folder). If they are
missing, Liberation Serif, Liberation Sans and DejaVu Sans are used instead.
Source convention, as in render.py: --- separates pages, # title, : subtitle,
## heading, = display, ~ small print, ! result box, @ figure file, | table row."""
from pathlib import Path
from xml.sax.saxutils import escape
import os, sys
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics as pm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph, Table, TableStyle
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.colors import HexColor as color
from reportlab.lib.utils import ImageReader
root = Path(__file__).resolve().parent
mac = Path(os.getenv('PAPER_FONTS', '/System/Library/Fonts/Supplemental'))
linux = {'Georgia': 'liberation/LiberationSerif-Regular', 'Georgia Bold': 'liberation/LiberationSerif-Bold',
         'Georgia Italic': 'liberation/LiberationSerif-Italic',
         'Arial': 'liberation/LiberationSans-Regular', 'Arial Bold': 'liberation/LiberationSans-Bold',
         'Arial Unicode': 'dejavu/DejaVuSans'}
for name, face in [('body', 'Georgia'), ('title', 'Georgia Bold'), ('ital', 'Georgia Italic'), ('sans', 'Arial'), ('label', 'Arial Bold'), ('math', 'Arial Unicode')]:
    f = mac/(face+'.ttf')
    if not f.exists(): f = Path('/usr/share/fonts/truetype')/(linux[face]+'.ttf')
    pm.registerFont(TTFont(name, str(f)))
pm.registerFontFamily('body', normal='body', bold='title', italic='ital', boldItalic='title')
W, H, L = 612, 820, 54
width = W - 2*L
ink, red, teal, gray, mist, rule = '#182C39', '#9C392C', '#106561', '#475D67', '#EAF4F2', '#B6CBC9'
def text(x, y, s, size=10, font='sans', fg=ink, align='left'):
    c.setFillColor(color(fg)); c.setFont(font, size)
    {'left': c.drawString, 'right': c.drawRightString, 'center': c.drawCentredString}[align](x, y, s)
def line(x, y, u, v, fg=rule, weight=.7):
    c.setStrokeColor(color(fg)); c.setLineWidth(weight); c.line(x, y, u, v)
def rect(x, y, w, h, fg):
    c.setFillColor(color(fg)); c.rect(x, y, w, h, stroke=0, fill=1)
def rich(s, face):
    out = ''; i = 0
    while i < len(s):
        a = s[i]
        if s.startswith('<b>', i) or s.startswith('</b>', i) or s.startswith('<i>', i) or s.startswith('</i>', i):
            j = s.index('>', i); out += s[i:j+1]; i = j+1; continue
        if ord(a) in pm.getFont(face).face.charToGlyph: out += escape(a)
        else:
            assert ord(a) in pm.getFont('math').face.charToGlyph, a
            out += '<font name="math">'+escape(a)+'</font>'
        i += 1
    return out
def table(rows, scale):
    st = ParagraphStyle('t', fontName='sans', fontSize=scale*9.2, leading=scale*11.5, textColor=color(ink))
    sh = ParagraphStyle('h', parent=st, fontName='label', textColor=color('#FFFFFF'))
    data = [[Paragraph(rich(x.strip(), 'sans'), sh if r == 0 else st) for x in row] for r, row in enumerate(rows)]
    n = len(rows[0]); first = width*(.34 if n > 2 else .5)
    t = Table(data, colWidths=[first] + [(width-first)/(n-1)]*(n-1))
    t.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, 0), color(teal)), ('ROWBACKGROUNDS', (0, 1), (-1, -1), [color(mist), color('#F6F8F9')]),
                           ('VALIGN', (0, 0), (-1, -1), 'TOP'), ('TOPPADDING', (0, 0), (-1, -1), 3), ('BOTTOMPADDING', (0, 0), (-1, -1), 4)]))
    return t
def layout(page, scale, draw=False):
    y = 752; rows = []
    lines = [r for r in page.strip().splitlines() if r] + ['']
    for raw in lines:
        if raw.startswith('| '):
            rows.append(raw[2:].rstrip(' |').split(' | ')); continue
        if rows:
            t = table(rows, scale); _, h = t.wrap(width, 800); y -= 4 + h
            if draw: t.drawOn(c, L, y)
            y -= 12*scale; rows = []
        if not raw: continue
        tag, s = raw.split(' ', 1) if raw.startswith(('# ', '## ', ': ', '= ', '~ ', '! ', '@ ')) else ('', raw)
        if tag == '@':
            img = ImageReader(str(root/'figures'/s)); iw, ih = img.getSize()
            w = width*scale; h = w*ih/iw; y -= h + 4
            if draw: c.drawImage(img, L+(width-w)/2, y, w, h)
            y -= 10*scale; continue
        face, size, lead, after, before, fg = {
            '#': ('title', 21, 26, 10, 0, ink), '##': ('label', 12.6, 15, 5, 5, teal),
            ':': ('sans', 12.5, 16, 14, 0, red), '': ('body', 10.6, 15.2, 8, 0, ink),
            '=': ('body', 11, 15, 10, 2, teal), '~': ('sans', 9.4, 12.6, 7, 0, gray),
            '!': ('body', 10.6, 15, 9, 1, ink)}[tag]
        inset = 13 if tag == '!' else 0
        style = ParagraphStyle('b', fontName=face, fontSize=scale*size, leading=scale*lead, textColor=color(fg), alignment=1 if tag == '=' else 0)
        para = Paragraph(rich(s, face), style); _, height = para.wrap(width-2*inset, 800)
        y -= before*scale
        if tag == '!':
            if draw:
                rect(L, y-height-16, width, height+16, mist if 'NOT PEER' not in s.upper()[:40] else '#F6E5E0')
                rect(L, y-height-16, 2.5, height+16, teal if 'NOT PEER' not in s.upper()[:40] else red)
            y -= 8
        y -= height
        if draw: para.drawOn(c, L+inset, y)
        if tag == '!': y -= 8
        y -= after*scale
    return y
papers = [l.split('\t') for l in (root/'papers.tsv').read_text().strip().splitlines()]
out = Path(sys.argv[1]) if len(sys.argv) > 1 else root.parent.parent/'papers'
for filename, short, code in papers:
    pages = (root/(filename+'.txt')).read_text().split('\n---\n')
    c = Canvas(str(out/(filename+'.pdf')), pagesize=(W, H), invariant=True)
    c.setAuthor('Claude Opus 5.5 and Claude Opus 5.6 (Anthropic) for Conscipendium')
    c.setTitle(pages[0].splitlines()[0][2:])
    for i, page in enumerate(pages, 1):
        text(L, 783, 'CONSCIPENDIUM    /    OPTIMIZING NEURAL NETWORKS', 9, 'label', teal)
        text(W-L, 783, code+'     •     25 DEC 2026', 9, 'label', red, 'right')
        line(L, 771, W-L, 771)
        scale = 1.0
        while layout(page, scale) < 63: scale -= .01
        assert scale > .8, (filename, i, scale)
        y = layout(page, scale, True)
        print(filename, i, round(scale, 2), round(y))
        line(L, 48, W-L, 48)
        text(L, 30, 'Claude (Anthropic)    /    '+short+'    /    Not peer reviewed', 9, 'sans', gray)
        text(W-L, 30, f'{i}    /    {len(pages)}', 9, 'label', teal, 'right')
        c.bookmarkPage(str(i)); c.addOutlineEntry(page.splitlines()[0][2:], str(i))
        c.showPage()
    c.save()
