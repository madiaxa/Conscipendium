"""Article metadata, term cross-references and the home directories."""
from datetime import date,datetime,timezone
import html,re,sys
from pathlib import Path
# The page modules live beside the pages they write. Every tool imports this file, so one line here serves them all.
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'content/pages'))
import paths

root=Path(__file__).resolve().parent.parent
term_folder=root/'content/glossary'

def now():
 """The current time in UTC, in the form that "updated" uses in catalog.json."""
 return datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')

def moment(value):
 """Legacy dates and minute stamps remain readable for non-lesson records."""
 if len(value)==20:return datetime.strptime(value,"%Y-%m-%dT%H:%M:%SZ")
 return datetime.strptime(value if 'T' in value else value+'T00:00Z','%Y-%m-%dT%H:%MZ')

def born(p):
 """The order in which pages arrived. stamp.py writes firstStamp for a new page. Without it, a same-day update is the best evidence."""
 return p['created'],p.get('firstStamp') or (p['updated'] if p['updated'][:10]==p['created'] else '')

def when(value):
 """Write an update time for a reader, such as 23 December 2026 at 06:18:12 UTC."""
 d=moment(value)
 return str(d.day)+d.strftime(' %B %Y')+(d.strftime(' at %H:%M:%S UTC' if len(value)==20 else ' at %H:%M UTC') if 'T' in value else '')

def validate_update(p):
 value=p['updated']
 if not re.fullmatch(r'[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}Z',value) or moment(value)>datetime.now(timezone.utc).replace(tzinfo=None):
  raise ValueError(p['id']+' needs a valid UTC update through seconds. Run python3 -B src/build/stamp.py '+p['id'])

def hundred(catalog):
 """The note about the hundredth lesson. It is empty until catalog.json names that lesson."""
 if not catalog.get('hundredth'):return ''
 assert len(catalog['lessons'])>=100,'The site has fewer than 100 lessons, so no lesson can be the hundredth.'
 p=next(p for p in catalog['lessons'] if p['id']==catalog['hundredth'])
 return '<div class="hundred"><b aria-hidden="true">100</b><div><strong>One hundred lessons</strong><p>The hundredth is <a href="'+p['url']+'">'+p['name']+'</a>. Thank you for reading, testing and asking the next question.</p></div><button type="button" class="primary" data-action="celebrate">Celebrate</button></div>'

def release():
 """The version of the site. VERSION.txt, beside src, is the only place that says it. Every page takes the number, the day and the summary from there."""
 lines=(root/'meta/VERSION.txt').read_text(encoding='utf8').splitlines()
 found=dict((part.strip() for part in line.split(':',1)) for line in lines if ':' in line and line[0]!='#')
 number,day,summary=(found.get(k,'') for k in ('version','released','summary'))
 assert re.fullmatch(r'\d+\.\d+\.\d+',number),'VERSION.txt needs a line such as version: 0.1.0'
 assert re.fullmatch(r'\d{4}-\d\d-\d\d',day) and date.fromisoformat(day),'VERSION.txt needs a line such as released: 2026-12-29'
 assert summary,'VERSION.txt needs a line that begins with summary: and says what is new'
 anchor='v'+number.replace('.','-')
 notes=(root/'content/pages/releases.txt').read_text(encoding='utf8')
 assert 'id="'+anchor+'"' in notes,'Version '+number+' has no entry in src/content/pages/releases.txt. Copy the newest relVersion there and give it the id '+anchor
 return {'version':number,'versionDay':day,'versionAnchor':anchor,'versionSummary':html.escape(summary,quote=False)}

# Developers select the status in catalog.json. Only the publishing checks use the floors.
REVIEW_LEVELS = {
    'preprint': (3000, 'Independent review is pending.'),
    'attested': (5000, 'An independent AI contributor and at least two human readers approved this edition.'),
    'verified': (7200, 'An independent AI agent and human experts thoroughly reviewed and approved this edition. At least three human readers attest to its quality.'),
}
REVIEW_KINDS = ('lesson', 'tutorial', 'case')


def validate_status(page):
    status = page.get('reviewStatus')
    if page['kind'] in REVIEW_KINDS:
        if not isinstance(status, str) or status not in REVIEW_LEVELS:
            raise ValueError(f"{page['id']} needs reviewStatus in catalog.json. Choose " + ', '.join(REVIEW_LEVELS))
    elif 'reviewStatus' in page:
        raise ValueError(f"{page['id']} is outside the review system")


def review_badge(status):
    explanation = REVIEW_LEVELS[status][1]
    return (f'<span class="reviewBadge" data-status="{status}" '
            f'title="{explanation}">{status.title()}</span>')


def review_controls():
    options = ['<option value="">All statuses</option>']
    rows = []
    for status, (minimum, explanation) in REVIEW_LEVELS.items():
        options.append(f'<option value="{status}">{status.title()}</option>')
        rows.append(f'<li>{review_badge(status)}<span>{explanation} '
                    f'The publication minimum is {minimum:,} teaching words.</span></li>')
    return (
        '<div id="reviewControls">'
        '<label>Review status <select id="reviewFilter">' + ''.join(options) + '</select></label>'
        '<details><summary>What do the labels mean?</summary><ul>' + ''.join(rows) + '</ul>'
        '<p>The label describes review of the page. It does not certify original research. '
        'Drafts may still be below the publication minimum.</p></details>'
        '<span id="reviewCount" role="status"></span></div>'
    )


def prepare(catalog):
 catalog.update(release())
 lessons=catalog['lessons']
 terms=catalog['glossary']
 tutorials=catalog['tutorials']
 pages=catalog['pages']
 cases=catalog['cases']
 data=lessons+tutorials+cases+pages+terms
 for p in data:
  if p in lessons or p in cases:validate_update(p)
  assert date.fromisoformat(p['created'])<=moment(p['updated']).date(),p['id']+' was updated before it was created'
  p['kind']='term' if p in terms else 'tutorial' if p in tutorials else 'case' if p in cases else 'page' if p in pages else 'lesson'
  validate_status(p)
  p['terms']=[]
  # A page is still found by the names it had before. Glossary aliases are a list of their own.
  if 'was' in p:p['aliases']=' '.join([p['aliases'],*p['was']])
 assert 'series' not in catalog,'Lesson Paths replaced the series. Put the lesson on a path instead. DESIGN.md explains how.'
 # Reciprocal project links are derived once. Case evidence and prerequisites stay directional.
 by_id={p['id']:p for p in data}
 for q in terms:
  if 'onlyOn' in q:
   assert 'exclude' not in q and set(q['onlyOn'])<=set(by_id),q['id']
 for p in lessons+tutorials+cases:
  for k in list(p['related']):
   q=by_id[k]
   if 'tutorial' in (p['kind'],q['kind']) and q['kind'] in ('lesson','tutorial','case') and p['id'] not in q['related']:
    q['related'].append(p['id'])
 places=paths.index(catalog)
 for p in data:
  if p['id'] in places:p['path']=places[p['id']][0]['name']
 return data

patterns={}
def term_pattern(q):
 if q['id'] not in patterns:
  keys=sorted([q['name']]+[x.strip() for x in q['aliases'].split(',') if x.strip()],key=len,reverse=True)
  patterns[q['id']]=[k.lower() for k in keys],re.compile(r'\b(?:'+'|'.join(map(re.escape,keys))+r')\b',re.I)
 return patterns[q['id']]

def annotate(s,p,terms):
 # Link the first occurrence in running prose only. Never nest links or alter code.
 used=set()
 parts=re.split(r'(<[^>]+>)',s)
 section='overview'
 prose=blocked=False
 for i,t in enumerate(parts):
  if t.startswith('<section id='):section=t.split('"')[1]
  if t.startswith('<'):
   if re.match(r'<p[ >]',t):prose=True
   if t.startswith('</p>'):prose=False
   if re.match(r'<(a|code|button|script|svg|pre)[ >]',t):blocked=True
   if re.match(r'</(a|code|button|script|svg|pre)>',t):blocked=False
   continue
  if not prose or blocked:continue
  spans=[]
  small=t.lower()
  for q in terms:
   if q['id'] in used or p['id'] in q.get('exclude',[]):continue
   if 'onlyOn' in q and p['id'] not in q['onlyOn']:continue
   if q.get('linkIn',{}).get(p['id'],section)!=section:continue
   words,pattern=term_pattern(q)
   # Looking for the plain letters first is much faster than trying every pattern on every sentence.
   if not any(w in small for w in words):continue
   m=pattern.search(t)
   if m and not any(m.start()<b and a<m.end() for a,b,_ in spans):
    spans.append((m.start(),m.end(),q))
    used.add(q['id'])
    p['terms'].append(q['id'])
    q.setdefault('mentions',[]).append([p['url']+'#'+section,p['name']])
  for start,end,q in sorted(spans,reverse=True):
   t=t[:start]+'<a class="termLink" title="Glossary · '+q['name']+'" href="'+q['url']+'">'+t[start:end]+'</a>'+t[end:]
  parts[i]=t
 return ''.join(parts)

def wiki(q):
 if not q.get('wiki'):return ''
 return '<a class="wiki" href="'+q['wiki']+'" aria-label="'+q['name']+' on Wikipedia">Wikipedia ↗</a>'

def term_script(q):
 """The file with the experiment of a glossary entry, or None."""
 return next((f for f in (term_folder/q['id']/(q['id']+'.js'),term_folder/(q['id']+'.js')) if f.is_file()),None)

def glossary_article(q):
 """An entry is written in src/content/glossary/<id>/<id>.txt. Its definition stays in the catalog, because cards and search show it too.
 An entry without such a file is made from the fields example and check, and it is a stub until somebody writes the file."""
 refs=''.join('<li><a href="'+url+'">'+title+'</a></li>' for url,title in q.get('mentions',[]))
 assert refs,q['name']+' is not used by any lesson, tutorial or case study'
 text=term_folder/q['id']/(q['id']+'.txt')
 if text.is_file():
  assert 'example' not in q and 'check' not in q,q['id']+' has a file in src/content/glossary, so its example and check belong there and not in the catalog'
  body=text.read_text(encoding='utf8').strip()
 else:body='# example|A worked example\n'+q['example']+'\n# check|A distinction to remember\n'+q['check']
 # A line LAB marks the place of the experiment, whose script fills the three parts.
 body=re.sub(r'^LAB$','<div class="lab pad termLab"><div id="termControls"></div><div id="termView"></div><div class="valueBox" id="termRead" role="status"></div></div>',body,flags=re.M)
 return '<p class="lead">'+q['description']+'</p>\n'+body+'\n# context|In context\n<ul>'+refs+'</ul>\n'+wiki(q)

def test_link(p,catalog):
 group=next((g for g in catalog['tests'] if p['id'] in g['parts']),None)
 return '<a class="testLink" href="tests.html#'+p['id']+'">Test your understanding · '+group['name']+' →</a>' if group else ''

def decorate(p,s,lookup,catalog,places):
 top,bottom=paths.nav(p,lookup,catalog,places)
 s,seen=case_links(s,p,catalog)
 bottom=seen+bottom
 if p['kind']=='case':
  first=uses(p)[0]
  bottom+='<p class="caseMap"><a href="paths.html#'+first+'">Find '+lookup[first]['name']+' on Lesson Paths →</a></p>'
 bottom+=test_link(p,catalog)
 if p['kind']=='term':
  s=s.replace('<span>Glossary</span>','<a href="lessons.html#glossary">Glossary</a>').replace('Save lesson','Save entry')
 if p['kind']=='page':
  s=s.replace('Save lesson','Save page').replace('Share lesson','Share page').replace('Skip to lesson','Skip to page').replace('aria-label="Related lessons"','aria-label="Related pages"')
 if p['terms']:
  links=''
  for k in p['terms']:
   t=lookup[k]
   links+='<li><a href="'+t['url']+'">'+t['name']+'</a>'+(' · '+wiki(t) if t.get('wiki') else '')+'</li>'
  bottom+='<nav class="termRefs" aria-label="Glossary links"><a href="lessons.html#glossary">Glossary</a><ul>'+links+'</ul></nav>'
 stamp='<p class="revised">This page was last updated on <time datetime="'+p['updated']+'">'+when(p['updated'])+'</time>.'+('' if 'T' in p['updated'] else ' The time of day was not recorded.')+'<br>Created on <time datetime="'+p['created']+'">'+when(p['created'])+'</time>.</p>'
 s=s.replace('</head>','<meta name="dateCreated" content="'+p['created']+'"><meta name="dateModified" content="'+p['updated']+'"></head>')
 s=s.replace('</article>','</article>'+bottom).replace('</footer>','</footer>'+stamp)
 s=s.replace('</h1>','</h1><div class="timing" data-minutes="'+str(p['minutes'])+'" data-words="'+str(p['words'])+'">'+p['length']+'</div>'+top,1)
 return s

def counts(text,catalog):
 # An information page can quote the size of the library. The numbers stay right after each build.
 for name in ('lessons','tutorials','cases','paths','glossary','categories'):text=text.replace('{{'+name+'}}',str(len(catalog[name])))
 # {{since:2026-12-17}} is the number of present lessons that existed on that day, {{share:…}} the same as a percentage, and {{newest}} a link to the newest one.
 since=lambda day:sum(p['created']<=day for p in catalog['lessons'])
 text=re.sub(r'\{\{since:([\d-]+)\}\}',lambda m:str(since(m[1])),text)
 text=re.sub(r'\{\{share:([\d-]+)\}\}',lambda m:str(round(100*since(m[1])/len(catalog['lessons']))),text)
 arrived=sorted(catalog['lessons'],key=born)
 newest=arrived[-1]
 text=text.replace('{{fresh}}',' '.join(p['id'] for p in arrived[-6:]))
 text=text.replace('{{version}}',catalog['version']).replace('{{versionDay}}',when(catalog['versionDay'])).replace('{{versionAnchor}}',catalog['versionAnchor']).replace('{{versionSummary}}',catalog['versionSummary']).replace('{{hundred}}',hundred(catalog))
 text=text.replace('{{newest}}','<a href="'+newest['url']+'">'+newest['name']+'</a>').replace('{{newestDay}}',when(newest['created']))
 assert '{{' not in text
 return text

def directories(catalog,lookup):
 used=sorted({k for q in catalog['glossary'] for k in q['cats']},key=lambda k:catalog['categories'][k].lower())
 a='<div id="termList" hidden><div class="timebar termBar"><label>Find a term <input type="search" id="termFind" autocomplete="off"></label><label>Subject <select id="termSubject"><option value="all">All subjects</option>'+''.join('<option value="'+k+'">'+catalog['categories'][k]+'</option>' for k in used)+'</select></label><span id="termCount" role="status"></span></div><p id="noTerms" hidden>No glossary entry fits. Try fewer letters or all subjects. The search box at the top of the page looks through the lessons as well.</p><div class="directories">'
 for q in catalog['glossary']:
  a+='<div class="termCard" data-topic="'+' '.join(q['cats'])+'" data-find="'+html.escape((q['name']+' '+q['aliases'].replace(',',' ')).lower())+'"><h2><a href="'+q['url']+'">'+q['name']+'</a></h2><p>'+q['description']+'</p>'+wiki(q)+'</div>'
 return a+'</div></div>'

site_links='<nav class="siteLinks" aria-label="Site"><a href="index.html">Home</a><a href="lessons.html">Lessons</a><a href="lessons.html#tutorials">Tutorials</a><a href="lessons.html#cases">Case Studies</a><a href="paths.html">Lesson Paths</a><a href="topics.html">Laboratory</a><a href="projects.html">Projects</a><a href="lessons.html#glossary">Glossary</a><a href="tests.html">Tests</a><a href="lessons.html#saved">Saved</a><a href="about.html">About</a><a href="contributing.html">Contributing</a><a href="releases.html">Releases</a><a rel="license" href="LICENSE.txt">BSD 3-Clause</a><a href="releases.html#vANCHOR">vVERSION</a></nav>'
tabs="""<nav class="libraryTabs" aria-label="Explore"><a href="lessons.html#all" data-view="all" aria-current="page">Lessons</a><a href="lessons.html#tutorials" data-view="tutorials">Tutorials</a><a href="lessons.html#cases" data-view="cases">Case Studies</a><a href="paths.html">Lesson Paths</a><a href="topics.html">Laboratory</a><a href="projects.html">Projects</a><a href="lessons.html#glossary" data-view="glossary">Glossary</a><a href="tests.html">Tests</a><a href="lessons.html#saved" data-view="saved">Saved</a><a href="releases.html">Releases</a></nav><div id="lessonList">"""
filters="""</div><div class="results"><div class="timebar"><label class="findBox">Find <input type="search" id="lessonFind" autocomplete="off" placeholder="Title or topic"></label><label>Reading time <select id="maxRead"><option value="0">Any length</option><option value="15">Up to 15 min</option><option value="20">Up to 20 min</option><option value="30">Up to 30 min</option><option value="45">Up to 45 min</option><option value="60">Up to 1 hour</option></select></label><label>Sort <select id="wordOrder"><option value="default">Library order</option><option value="name">A to Z</option><option value="new">Recently updated</option><option value="asc">Shortest first</option><option value="desc">Longest first</option></select></label><button class="secondary" id="clearTime" hidden>Reset filters</button><span id="matchCount" role="status"></span></div><p id="noLessons" hidden>No lessons fit these filters. Try a different review status or reset the filters.</p><div id="subjectFormats" role="group" aria-label="Browse other formats in this subject" hidden></div><p id="subjectGuides" class="clockNote" hidden></p><div class="shelf">"""

# Numbered citations. DESIGN.md, "Numbered citations", explains the two marks for authors.
cite_mark=re.compile(r'\[\^([a-z][a-z0-9-]*)(?:, ([^\[\]<>]+))?\]')

def references(lines):
 """Join neighboring lines such as "~ key|Author, title, year." into the list that citations lead to."""
 rows=[]
 def flush():
  a='<ol class="references">'+''.join('<li data-key="'+key+'">'+text+'</li>' for key,text in rows)+'</ol>'
  rows.clear()
  return a
 for line in lines:
  if line.startswith('~ '):
   key,bar,text=line[2:].partition('|')
   assert re.fullmatch('[a-z][a-z0-9-]*',key) and bar and text.strip(),'A source needs a short name, a vertical bar and the work: '+line
   rows.append((key,text.strip()))
  elif line or not rows:
   if rows:yield flush()
   yield line
 if rows:yield flush()

def cite(s,p):
 """Number the citations of a page in the order of their first use, and link each number to its source and back."""
 lists=re.findall(r'<ol class="references">.*?</ol>',s,re.S)
 assert len(lists)<2,p['id']+' has more than one list of numbered sources'
 rows=re.findall(r'<li data-key="([^"]+)">(.*?)</li>',lists[0],re.S) if lists else []
 notes=dict(rows)
 assert len(notes)==len(rows),p['id']+' uses one short name for two sources'
 if lists:s=s.replace(lists[0],'<ol class="references"></ol>')
 order=[];uses={};blocked=[]
 def mark(m):
  key,place=m[1],m[2]
  assert key in notes,p['id']+' cites '+m[0]+' and has no source line that begins with ~ '+key+'|'
  assert not blocked or blocked[-1] not in ('h1','h2','h3','a','button','summary'),p['id']+' has the citation '+m[0]+' in a heading, a link or a button. Move it into the text.'
  if key not in uses:order.append(key);uses[key]=0
  uses[key]+=1
  number=str(order.index(key)+1);place=', '+place if place else ''
  title=html.escape(' '.join(html.unescape(re.sub('<[^>]*>','',notes[key])).split()))
  return '<sup class="cited" id="cited-'+key+'-'+str(uses[key])+'"><a href="#source-'+key+'" title="'+title+'" aria-label="Source '+number+place+'">['+number+place+']</a></sup>'
 parts=re.split(r'(<[^>]+>)',s)
 for i,t in enumerate(parts):
  if t.startswith('<'):
   tag=re.match(r'<(/?)(h1|h2|h3|a|button|summary|code|pre|script|svg|textarea)\b',t)
   if tag and not tag[1]:blocked.append(tag[2])
   elif tag and blocked and blocked[-1]==tag[2]:blocked.pop()
   continue
  if '[^' in t and not set(blocked)&{'code','pre','script','svg','textarea'}:parts[i]=cite_mark.sub(mark,t)
 s=''.join(parts)
 if not lists:return s
 idle=[key for key in notes if key not in uses]
 assert not idle,p['id']+' lists these sources and never cites them: '+', '.join(idle)+'. Cite them, or move them to an ordinary line as further reading.'
 def back(key):
  n=uses[key]
  link=lambda i,text,label:'<a href="#cited-'+key+'-'+str(i)+'" aria-label="'+label+'">'+text+'</a>'
  if n==1:return link(1,'↑','Back to the text')
  return '<span aria-hidden="true">↑</span> '+' '.join(link(i,str(i),'Back to use '+str(i)+' in the text') for i in range(1,n+1))
 items=''.join('<li id="source-'+key+'"><span class="backs">'+back(key)+'</span> '+notes[key]+'</li>' for key in order)
 return s.replace('<ol class="references"></ol>','<ol class="references">'+items+'</ol>')

def uncited(s):
 """The page without its citation numbers and their return links, so that they are not counted or searched as words."""
 return re.sub(r'<sup class="cited".*?</sup>|<span class="backs">.*?</span> ','',s,flags=re.S)

# Tutorials. Lessons share the article grammar. The marks below add steps, commands and checks.
def fills(text,p):
 # {{name}} becomes a value the reader can set once for the whole page.
 def swap(m):
  assert m[1] in p.get('fills',{}),(p['id'],m[1])
  return '<var data-fill="'+m[1]+'">'+html.escape(p['fills'][m[1]],quote=False)+'</var>'
 return re.sub(r'\{\{(\w+)\}\}',swap,text)

def blocks(source,p):
 # Yield one line at a time. A fenced block of commands or a file becomes one HTML block.
 if p['kind']!='tutorial' and not (p['kind'] in ('lesson','case') and re.search(r'^```',source,re.M)):
  yield from source.splitlines()
  return
 # Lessons can share copyable snippets without interpreting template braces in example code.
 expand=fills if p['kind']=='tutorial' else lambda text,p:text
 fence=None
 for text in source.splitlines():
  if text.startswith('```'):
   if fence is None:fence=(text[3:].partition('|'),[]);continue
   (kind,_,caption),lines=fence
   fence=None
   kind,_,name=kind.partition('#')
   button='' if kind=='out' else '<button type="button" data-copy>Copy</button>'
   yield '<figure class="cmd '+kind+'"'+(' id="'+name+'"' if name else '')+'><figcaption><span>'+expand(caption,p)+'</span>'+button+'</figcaption><pre tabindex="0"><code>'+expand(html.escape('\n'.join(lines)),p)+'</code></pre></figure>'
  elif fence is not None:fence[1].append(text)
  else:yield expand(text,p)
 assert fence is None,p['id']+' has an open code block'

def tutorial_line(text):
 mark,body=text[0],text[2:]
 if mark=='+':
  slug,title=body.split('|')
  assert re.fullmatch('[a-z][a-z0-9-]*',slug),slug
  return '<h3 class="step" id="step-'+slug+'"><span class="stepNo"></span>'+title+'</h3><label class="stepDone"><input type="checkbox" data-step="'+slug+'" aria-label="Done · '+html.escape(re.sub('<[^>]*>','',title))+'"> Done</label>'
 name,label=('warn','Careful') if mark=='!' else ('expect','Check')
 return '<div class="callout '+name+'"><strong>'+label+'</strong><p>'+body+'</p></div>'

def tutorial_page(s,p):
 p['steps']=s.count('data-step="')
 p['length']=p['time']+' · '+str(p['steps'])+f" steps · {p['words']:,} words"
 facts='<div class="facts"><div><strong>You will finish with</strong><p>'+p['result']+'</p></div><div><strong>Have ready</strong><ul>'+''.join('<li>'+x+'</li>' for x in p['needs'])+'</ul></div></div><div class="stepBar" id="stepBar"><span id="stepCount" role="status">'+str(p['steps'])+' steps</span><div class="stepTrackBar"><i id="stepFill"></i></div><a id="stepNext" href="#overview">Start</a><button type="button" id="stepClear">Clear ticks</button></div>'
 s=s.replace('</h1>','</h1><!--facts-->',1)
 # The panel follows the opening paragraphs, just before the first section ends.
 s=s.replace('</section>',facts+'</section>',1).replace('<!--facts-->','')
 for old,new in (('<a href="lessons.html">All lessons</a>','<a href="lessons.html#tutorials">All tutorials</a>'),('Save lesson','Save tutorial'),('Share lesson','Share tutorial'),('Skip to lesson','Skip to tutorial'),('aria-label="Related lessons"','aria-label="Related pages"')):s=s.replace(old,new)
 s=s.replace('<a class="returnhome" href="lessons.html"><i data-icon="book"></i>All lessons</a>','<a class="returnhome" href="lessons.html#tutorials"><i data-icon="book"></i>All tutorials</a>')
 first='<a class="subjectLink" href="lessons.html#'+p['cats'][0]+'">'+p['category']+'</a>'
 assert first in s
 s=s.replace(first,'<a class="subjectLink" href="lessons.html#tutorials">Tutorials</a>',1).replace('<span>'+p['topic']+'</span>',first,1)
 return s

def tutorial_cards(catalog,draw):
 a='<div id="tutorialList" hidden><div class="shelf">'
 for p in catalog['tutorials']:
  a+='<div class="entry tutorialCard" data-review="' + p['reviewStatus'] + '"><a href="'+p['url']+'">'+draw(p['id'])+'<div class="topic">Tutorial · '+p['category']+'</div>'+review_badge(p['reviewStatus'])+'<h2>'+p['name']+'</h2><div class="timing">'+p['time']+' · '+str(p['steps'])+' steps</div><p>'+p['description']+'</p></a><details><summary>Contents</summary>'
  for key,name,body in p['parts']:a+='<a href="'+p['url']+'#'+key+'">'+html.escape(name)+'</a>'
  a+='</details></div>'
 return a+'</div></div>'

# Case studies. Each follows one real event and names the lesson sections whose ideas it uses.
def timeline(lines):
 """Join neighboring lines such as "@ 13 April|An oxygen tank fails." into one list."""
 rows=[]
 def flush():
  a='<ol class="timeline">'+''.join('<li><b>'+when+'</b><p>'+what+'</p></li>' for when,what in rows)+'</ol>'
  rows.clear()
  return a
 for text in lines:
  if text.startswith('@ '):
   when,bar,what=text[2:].partition('|')
   assert bar and what,'A timeline entry needs a time, a vertical bar and an event: '+text
   rows.append((when,what))
  elif text or not rows:
   if rows:yield flush()
   yield text
 if rows:yield flush()

def uses(p):
 """The lessons a case study supports, main lesson first."""
 return list(dict.fromkeys(ref.split('#')[0] for ref,_ in p['ideas']))

def contents(pages):
 """Count the pages of a test in words, such as "2 lessons and 1 case study"."""
 n=sum(p['kind']=='case' for p in pages);m=len(pages)-n
 return str(m)+(' lesson' if m==1 else ' lessons')+(' and '+str(n)+(' case study' if n==1 else ' case studies') if n else '')

def case_page(s,p,lookup):
 rows=''
 for ref,why in p['ideas']:
  key,_,section=ref.partition('#')
  assert key in lookup and lookup[key]['kind']=='lesson',p['id']+' names an unknown lesson: '+ref
  title=next((t for a,t,_ in lookup[key]['parts'] if a==section),None)
  assert title,p['id']+' names an unknown section: '+ref
  rows+='<li><a href="'+lookup[key]['url']+'#'+section+'">'+html.escape(title,quote=False)+'</a> <small>'+lookup[key]['name']+'</small><p>'+why+'</p></li>'
 facts='<div class="facts caseFacts"><div><strong>The question</strong><p class="caseQuestion">'+p['question']+'</p><dl><dt>When</dt><dd>'+p['when']+'</dd><dt>Where</dt><dd>'+p['where']+'</dd></dl></div><div><strong>Ideas from the lessons</strong><ul>'+rows+'</ul></div></div>'
 s=s.replace('</section>',facts+'</section>',1)
 for old,new in (('<a href="lessons.html">All lessons</a>','<a href="lessons.html#cases">All case studies</a>'),('Save lesson','Save case study'),('Share lesson','Share case study'),('Skip to lesson','Skip to case study'),('aria-label="Related lessons"','aria-label="Related pages"'),('<a class="returnhome" href="lessons.html"><i data-icon="book"></i>All lessons</a>','<a class="returnhome" href="lessons.html#cases"><i data-icon="case"></i>All case studies</a>')):s=s.replace(old,new)
 first='<a class="subjectLink" href="lessons.html#'+p['cats'][0]+'">'+p['category']+'</a>'
 assert first in s
 return s.replace(first,'<a class="subjectLink" href="lessons.html#cases">Case Studies</a>',1).replace('<span>'+p['topic']+'</span>',first,1)

def case_links(s,p,catalog):
 """On a lesson page, point from each section to the case that uses it, and list the cases at the end."""
 if p['kind']!='lesson':return s,''
 cards=''
 for q in catalog['cases']:
  if p['id'] not in uses(q):continue
  for ref,why in q['ideas']:
   key,_,section=ref.partition('#')
   if key!=p['id']:continue
   note='<p class="caseHere"><a href="'+q['url']+'"><b>Case study · '+q['name']+'</b> <span>'+why+'</span></a></p>'
   s,n=re.subn(r'(<section id="'+re.escape(section)+r'"[^>]*>.*?)(</section>)',lambda m:m[1]+note+m[2],s,count=1,flags=re.S)
   assert n==1,ref
  cards+='<li><a href="'+q['url']+'"><small>Case study · '+q['when']+'</small><strong>'+q['name']+'</strong><span>'+q['question']+'</span></a></li>'
 return s,'<nav class="caseLinks" aria-label="Case studies"><h2>See it at work</h2><ul>'+cards+'</ul></nav>' if cards else ''

def case_cards(catalog,lookup,draw):
 a='<div id="caseList" hidden>'
 if not catalog['cases']:return a+'<p>The first case studies are on their way.</p></div>'
 a+='<div class="shelf">'
 for p in catalog['cases']:
  a+='<div class="entry caseCard" data-review="' + p['reviewStatus'] + '"><a href="'+p['url']+'">'+draw(p['id'])+'<div class="topic">Case study · '+p['category']+'</div>'+review_badge(p['reviewStatus'])+'<h2>'+p['name']+'</h2><div class="timing">'+p['when']+' · '+p['length'].split(' · ')[0]+'</div><p>'+p['description']+'</p><p class="caseWith">Goes with '+' and '.join(lookup[k]['name'] for k in uses(p)[:2])+'</p></a><details><summary>Contents</summary>'
  for key,name,body in p['parts']:a+='<a href="'+p['url']+'#'+key+'">'+html.escape(name)+'</a>'
  a+='</details></div>'
 return a+'</div></div>'
