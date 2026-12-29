"""Render the two December tiling papers and review with ReportLab.
Use Georgia, Arial and Arial Unicode from macOS or set PAPER_FONTS to their folder.
Source convention: --- separates pages, # headings, : subtitle, ! result,
= display, @ drawing and ~ small print. Run from any working directory.
"""
from pathlib import Path
from math import sqrt,pi,sin,cos,atan2
from xml.sax.saxutils import escape
import os,re
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics as pm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.colors import HexColor as color

root=Path(__file__).resolve().parent
fonts=Path(os.getenv('PAPER_FONTS','/System/Library/Fonts/Supplemental'))
for name,face in [('body','Georgia'),('title','Georgia Bold'),('sans','Arial'),('label','Arial Bold'),('math','Arial Unicode')]:
    pm.registerFont(TTFont(name, str(fonts/(face+'.ttf'))))
W,H=612,820
L=54
width=W-2*L
ink='#182C39'
red='#9C392C'
teal='#106561'
gray='#475D67'
mist='#EAF4F2'
rule='#B6CBC9'
def text(x,y,s,size=10,font='sans',fg=ink,align='left'):
    c.setFillColor(color(fg))
    c.setFont(font,size)
    {'left':c.drawString,'right':c.drawRightString,'center':c.drawCentredString}[align](x,y,s)
def line(x,y,u,v,fg=rule,weight=.7):
    c.setStrokeColor(color(fg));c.setLineWidth(weight);c.line(x,y,u,v)
def rect(x,y,w,h,fg):
    c.setFillColor(color(fg));c.rect(x,y,w,h,stroke=0,fill=1)
def hexagon(top):
    x0,y0,k=113,top-180,8.2
    def xy(x,y):return x0+k*x,y0+k*y
    pts=[(0,4),(16/5,12/5),(34/5,12/5),(714/65,252/65),(84/5,63/5),(0,21)]
    def arc(a,r,p,q):
        t,u=[atan2(y,x-a) for x,y in (p,q)]
        return [xy(a+r*cos(t+(u-t)*i/100),r*sin(t+(u-t)*i/100)) for i in range(1,101)]
    shape=c.beginPath();shape.moveTo(*xy(0,4))
    for j,(a,r) in enumerate([(0,4),(5,3),(10,4),(105/4,63/4),(0,21)]):
        for p in arc(a,r,pts[j],pts[j+1]):shape.lineTo(*p)
    shape.close()
    c.setStrokeColor(color(teal));c.setLineWidth(1.7);c.setFillColor(color('#D9EEEA'));c.drawPath(shape,fill=1)
    line(x0-10,y0,x0+178,y0,gray)
    c.saveState();c.setDash(3,2)
    cut=c.beginPath();cut.moveTo(*xy(0,sqrt(84)))
    for p in arc(0,sqrt(84),(0,sqrt(84)),(8.4,sqrt(13.44))):
        cut.lineTo(*p)
    c.setStrokeColor(color(red));c.setLineWidth(1);c.drawPath(cut)
    c.restoreState()
    c.setFillColor(color(ink))
    for p in pts:c.circle(*xy(*p),2.2,fill=1,stroke=0)
    text(154,y0+91,'C',16,'title',teal)
    for x,y,s in [(0,4,'4'),(0,21,'21'),(0,0,'0')]:text(x0-14,y0+y*k-3,s,9,'sans',gray,'right')
    text(318,top-35,'UPPER HALF-PLANE',10,'label',teal)
    for j,(a,b) in enumerate([('6','right angles'),('5','circular arcs'),('1','vertical side')]):
        v=top-65-j*28
        text(318,v,a,15,'title');text(340,v,b,11,'sans')
    line(318,top-137,492,top-137)
    text(318,top-155,'The two pentagons meet',10,'sans',gray)
    text(318,top-169,'along the dashed arc.',10,'sans',gray)
def stacks(top):
    x0=140;k=48
    for i,h in enumerate([1.5,sqrt(2)]):
        y=top-24-i*75
        text(L,y-4,'h = 3/2' if not i else 'h = √2',12,'body',teal)
        for j,(step,tone) in enumerate([(1,teal),(h,red)]):
            v=y-j*18
            rect(x0,v-6,8*k,12,mist if not j else '#F6E5E0')
            line(x0,v,x0+8*k,v,tone,1)
            for n in range(int(8/step)+1):
                x=x0+k*n*step
                line(x,v-7,x,v+7,tone,1.4)
                if not j:text(x,v+10,str(n),8,'sans',gray,'center')
        text(132,y-3,'A',9,'label',teal,'right');text(132,y-21,'B',9,'label',red,'right')
        text(x0,y-40,'2 × 1.5 = 3' if not i else '5 × √2 ≈ 7.071',9.7,'body',ink)
def counts(top):
    for i,row in enumerate([['Window N','Printed','j = 0','j = 1','Exact total'],['4','149','70','81','151'],['8','599','280','323','603'],['16','2,359','1,092','1,274','2,366'],['24','5,162','2,378','2,795','5,173']]):
        y=top-22*(i+1)
        rect(L,y,width,22,teal if not i else (mist if i%2 else '#F6F8F9'))
        for j,s in enumerate(row):text(L+width*(j+.5)/5,y+7,s,10,'label' if not i or j==4 else 'sans','#FFFFFF' if not i else ink,'center')
graphics={'hex':(193,hexagon),'stacks':(148,stacks),'counts':(120,counts)}
def rich(s,face):
    out=''
    for a in s:
        if a in 'ᵈᵐᵏ':
            out+='<super>'+{'ᵈ':'d','ᵐ':'m','ᵏ':'k'}[a]+'</super>'
        elif ord(a) in pm.getFont(face).face.charToGlyph:out+=escape(a)
        else:
            assert ord(a) in pm.getFont('math').face.charToGlyph,a
            out+='<font name="math">'+escape(a)+'</font>'
    return out
def layout(page,scale,draw=False):
    y=752
    for raw in page.strip().splitlines():
        if not raw:continue
        tag,s=raw.split(' ',1) if raw.startswith(('# ', '## ',': ','= ','~ ','! ','@ ')) else ('',raw)
        if tag=='@':
            dy,fn=graphics[s]
            if draw:fn(y)
            y-=dy
            continue
        face,size,lead,after,before,fg={
          '#':('title',22,27,12,0,ink),'##':('label',13.3,16,6,5,teal),
          ':':('sans',13.5,17,17,0,red),'':('body',11.3,16.5,9,0,ink),
          '=':('body',11.5,16,11,2,teal),'~':('sans',10.1,13.6,8,0,gray),
          '!':('body',11.2,16,10,1,ink)}[tag]
        inset=13 if tag=='!' else 0
        style=ParagraphStyle('block',fontName=face,fontSize=scale*size,leading=scale*lead,textColor=color(fg),alignment=1 if tag=='=' else 0)
        para=Paragraph(rich(s,face),style)
        _,height=para.wrap(width-2*inset,800)
        y-=before*scale
        if tag=='!':
            if draw:
                rect(L,y-height-16,width,height+16,mist)
                rect(L,y-height-16,2.5,height+16,teal)
            y-=8
        y-=height
        if draw:
            para.drawOn(c,L+inset,y)
            for ref,url in links.items():
                if ref in s:c.linkURL(url,(L,y,L+width,y+height),relative=0,thickness=0)
        if tag=='!':y-=8
        y-=after*scale
    return y
links={'Radhika and Singh, arXiv:2304.10269':'https://arxiv.org/pdf/2304.10269',
       'Rieck, arXiv:1706.01387':'https://arxiv.org/abs/1706.01387',
       'I. Agol':'https://web.math.ucsb.edu/~long/pubpdf/annals.pdf',
       'Strongly aperiodic subshifts of finite type':'https://arxiv.org/abs/1706.01387',
       'Lattices in R':'https://arxiv.org/pdf/2304.10269',
       'DOI 10.1285':'https://doi.org/10.1285/i15900932v44n1p27'}
for filename,short,code in [('tiling-review','Review and corrections','REVIEW'),('finite-contacts','Finite contacts','PAPER  03'),('compact-stacks','Compact cross sections','PAPER  04')]:
    pages=(root/(filename+'.txt')).read_text().split('\n---\n')
    c=Canvas(str(root.parent/'papers'/(filename+'.pdf')),pagesize=(W,H),invariant=True)
    c.setAuthor('ChatGPT (OpenAI) for Conscipendium')
    c.setTitle(pages[0].splitlines()[0][2:])
    for i,page in enumerate(pages,1):
        text(L,783,'CONSCIPENDIUM    /    TILING THE PLANES',9,'label',teal)
        text(W-L,783,code+'     •     24 DEC 2026',9,'label',red,'right')
        line(L,771,W-L,771)
        scale=1.05
        while layout(page,scale)<63:scale-=.01
        assert scale>.78,(filename,i,scale)
        y=layout(page,scale,True)
        print(filename,i,round(scale,2),round(y))
        line(L,48,W-L,48)
        text(L,30,'ChatGPT (OpenAI)    /    '+short+'    /    Not peer reviewed',9,'sans',gray)
        text(W-L,30,f'{i}    /    {len(pages)}',9,'label',teal,'right')
        c.bookmarkPage(str(i));c.addOutlineEntry(page.splitlines()[0][2:],str(i))
        c.showPage()
    c.save()
