"""Rebuild from the adjacent text with ReportLab and the project fonts."""
from pathlib import Path
import os, re
from xml.sax.saxutils import escape
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics as pm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.colors import HexColor
root = Path(__file__).resolve().parent
fonts=Path(os.getenv('PAPER_FONTS','/System/Library/Fonts/Supplemental'))
for name,face in [('body','Georgia'),('title','Georgia Bold'),('sans','Arial'),('label','Arial Bold'),('math','Arial Unicode')]:
    pm.registerFont(TTFont(name,str(fonts/(face+'.ttf'))))
ink,red,grey,pale,teal = map(HexColor, ['#202b33','#993627','#48596a','#f6f1e9','#13655d'])
pdf=Canvas(str(root.parent/'papers/algebraiccurves-nagata.pdf'),pagesize=(612,792))
pdf.setTitle('A direct proof of Nagata’s inequality for unequal multiplicities')
pdf.setAuthor('OpenAI Codex / Conscipendium')
def text(x,y,value,font='sans',size=10,tint=ink):
    pdf.setFillColor(tint)
    pdf.setFont(font,size)
    pdf.drawString(x,y,value)
def diagram(d,y):
    for j in range(4):
        text(66,y-12-14*(3-j),'j = '+str(j),size=9,tint=grey)
        k=d-3*j
        b=(10*k+2)//3 if d==9 else (18*k+4)//5
        for ell in range(b-3*k,b) if k else [0]:
            pdf.setFillColor([ink,red,teal,grey][j])
            pdf.circle(106+ell*12.2,y-9-14*(3-j),3.6,stroke=0,fill=1)
    for i in range(0,36 if d==10 else 30,5):
        text(103+i*12.2,y-70,str(i),size=8,tint=grey)
    text(66,y-70,'ell',size=8,tint=grey)
def markup(value):
    value=escape(value)
    value=re.sub(r'\^\[([^\]]+)\]|\^\(([^)]+)\)|\^([a-zA-Z0-9ℓ])',lambda m:'<super>'+next(g for g in m.groups() if g)+'</super>',value)
    value=re.sub(r'_\(([^)]+)\)|_([ijX])',lambda m:'<sub>'+(m[1] or m[2])+'</sub>',value)
    return re.sub(r'((?:github.com|arxiv.org|borowiecki.dev)/[a-zA-Z0-9/.]+)',r'<a href="https://\1" color="#13655d">\1</a>',value)
def page(src,scale,draw):
    y=720
    for line in src.splitlines():
        if line.startswith('@'):
            if draw:diagram(int(line[1:]),y)
            y-=78
            continue
        t=line[:1] if line[1:2]==' ' and line[0] in '%#:~=!' else ''
        value=line[2:] if t else line
        face,size,lead,col,pre,post={
            '%':('title',21,26,ink,0,2),':':('label',11,15,red,4,12),
            '#':('title',13,18,ink,7,5),'~':('math',9.4,13,grey,1,6),
            '=':('math',12,17,teal,0,8),'!':('math',10.8,15,ink,4,12),
            '':('body',11,16,ink,0,8)}[t]
        # Georgia lacks some mathematical symbols on macOS.
        if face=='body' and any(ord(c) not in pm.getFont('body').face.charWidths for c in value):face='math'
        pad=10 if t=='!' else 0
        p=Paragraph(markup(value),ParagraphStyle('p',fontName=face,fontSize=size*scale,leading=lead*scale,textColor=col,alignment=int(t=='=')))
        height=p.wrap(496-2*pad,760)[1]
        y-=pre*scale+height+pad
        if draw:
            if pad:
                pdf.setFillColor(pale)
                pdf.rect(58,y-pad,496,height+2*pad,fill=1,stroke=0)
                pdf.setFillColor(red)
                pdf.rect(58,y-pad,2.5,height+2*pad,fill=1,stroke=0)
            p.drawOn(pdf,58+pad,y)
        y-=post*scale+pad
    return y
pages=(root/'algebraiccurves-nagata.txt').read_text().strip().split('\n---\n')
for i,src in enumerate(pages,1):
    text(58,751,'CONSCIPENDIUM    /    EXPLORATION','label',9,red)
    text(403,751,'ALGEBRAIC CURVES     /     01','label',9,grey)
    pdf.setStrokeColor(grey)
    for y in (740,48):pdf.line(58,y,554,y)
    text(58,31,'Research note     •     29 December 2026     •     Not peer reviewed',size=9,tint=grey)
    text(525,31,f'{i}  /  {len(pages)}','label',9)
    scale=1.04
    while page(src,scale,False)<54:scale-=.01
    print(i,round(scale,2),round(page(src,scale,True)))
    assert scale>.82
    pdf.showPage()
pdf.save()
