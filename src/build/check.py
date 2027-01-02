import argparse,hashlib,re,html,json,sys
from datetime import datetime,timedelta,timezone
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'content/pages'))
import edition,paths,stamp,paper_proofs
from html.parser import HTMLParser

tools=Path(__file__).resolve().parent
root=tools.parent
meta=root/'meta'
lessons=root/'content/lessons'
glossary=root/'content/glossary'
tests=root/'content/tests'
out=root.parent/'dist'
cache=root/'__pycache__/check-source-cache.json'

def page_file(page_id,suffix='.txt'):
 for kind in ('lessons','tutorials','casestudies','glossary'):
  path=root/'content'/kind/page_id/(page_id+suffix)
  if path.is_file():return path
 return root/'content/lessons'/page_id/(page_id+suffix)

def source_fingerprints():
 result={}
 for path in sorted(root.rglob('*')):
  if not path.is_file() or '__pycache__' in path.parts or '.git' in path.parts:
   continue
  result[path.relative_to(root).as_posix()]=hashlib.sha256(path.read_bytes()).hexdigest()
 return result

def read_cache():
 try:
  data=json.loads(cache.read_text(encoding='utf-8'))
 except (OSError,ValueError):
  return {}
 return data if isinstance(data,dict) else {}

arguments=argparse.ArgumentParser(description='Check the Conscipendium source and generated pages.')
arguments.add_argument('--clean',action='store_true',help='check every file instead of only files changed since the last check')
arguments.add_argument('--draft',action='store_true',help='only report missing sources and quality faults, for a page still being written')
arguments=arguments.parse_args()

current=source_fingerprints()
previous=read_cache()
changed=sorted(k for k in set(current)|set(previous) if previous.get(k)!=current.get(k))
changed_only=bool(previous) and not arguments.clean

class Page(HTMLParser):
 def __init__(self,text):
  super().__init__()
  self.ids=set()
  self.hrefs=[]
  self.stack=[]
  self.src=[]
  self.feed(text)
  assert not self.stack,self.stack
 def handle_starttag(self,tag,attrs):
  if tag not in ('meta','input','link','img','br'):self.stack.append(tag)
  a=dict(attrs)
  if 'src' in a:self.src.append(a['src'])
  if 'id' in a:
   assert a['id'] not in self.ids,a
   self.ids.add(a['id'])
  if a.get('href','') and not a['href'].startswith(('https:','data:')):self.hrefs.append(a['href'])
 def handle_endtag(self,tag):
  prev=self.stack.pop();assert tag==prev,(tag,prev)

if changed_only:
 if not changed:
  print('No source files changed since the last check.')
  sys.exit(0)
 print('Checking changed source files:',', '.join(changed))
 catalog=json.loads((meta/'catalog.json').read_text(encoding='utf-8'))
 ids={p['id'] for kind in ('lessons','tutorials','cases','pages','glossary') for p in catalog.get(kind,[])}
 page_changed={Path(name).stem for name in changed if Path(name).suffix in ('.txt','.js','.svg') and Path(name).stem in ids}
 for page_id in sorted(page_changed):
  page=next(p for kind in ('lessons','tutorials','cases','pages','glossary') for p in catalog.get(kind,[]) if p['id']==page_id)
  target=out/page['url']
  assert target.is_file(),target
  text=target.read_text(encoding='utf-8')
  assert '{{' not in text and '}}' not in text,page_id
  Page(text)
 for name in changed:
  path=root/name
  if path.is_file() and path.suffix=='.py':
   compile(path.read_text(encoding='utf-8'),str(path),'exec')
 cache.parent.mkdir(exist_ok=True)
 cache.write_text(json.dumps(current,ensure_ascii=False,indent=2,sort_keys=True)+'\n',encoding='utf-8')
 print(len(changed),'changed source files checked.')
 sys.exit(0)

def read(path):
 return path.read_text(encoding='utf-8')
catalog=json.loads(read(meta/'catalog.json'))
catalog.update(edition.release())
library=json.loads(read(out/'assets/catalog.js').split('=',1)[1].strip()[:-1])
search=json.loads(read(out/'assets/search.js').split('=',1)[1].strip()[:-1])
assert search['sections']==sum(len(p['parts']) for p in library) and len(search['words'])==len(search['found'])
pages={}
for p in sorted(out.glob('*.html')):
 if p.name in catalog['movedPages']:continue
 t=read(p)
 assert '<style>' not in t and '<script>' not in t and 'data:image' not in t and 'with practice' not in t.lower(),p.name
 try:pages[p.name]=Page(t)
 except Exception as e:raise ValueError(p.name) from e
index=read(out/'lessons.html')
assert index.count('class="entry"')==len(catalog['lessons'])
assert index.count('class="entry tutorialCard"')==len(catalog['tutorials'])
assert len(pages)==len(library)+6
assert index.count('class="entry caseCard"')==len(catalog['cases'])
# Compare the selected status, the shared catalog, the directory card and the page itself.
selected = {p['id']: p['reviewStatus'] for group in ('lessons', 'tutorials', 'cases') for p in catalog[group]}
cards = re.findall(r'<div class="entry[^"]*"[^>]* data-review="([^"]+)"[^>]*><a href="([^"]+)">(.*?)</a><details>', index, re.S)
assert len(cards) == len(selected), 'Every reviewed format needs a directory card with a status'
card_by_url = {url: (status, body) for status, url, body in cards}
for entry in library:
    edition.validate_status(entry)
    body = read(out / entry['url'])
    if entry['id'] not in selected:
        assert 'class="reviewBadge"' not in body, entry['id']
        continue
    status = selected[entry['id']]
    badge = edition.review_badge(status)
    label, card = card_by_url[entry['url']]
    assert entry['reviewStatus'] == label == status, entry['id']
    assert card.count(badge) == body.count(badge) == 1, entry['id']
for old,new in catalog['movedPages'].items():
 merged=next((m for m in catalog.get('mergedLessons',{}).values() if m['url']==old),None)
 target=new+('#'+merged['entry'] if merged else '')
 assert new in pages and 'href="'+target+'"' in read(out/old),old
for p in catalog['tutorials']:
 text=read(out/p['url'])
 assert text.count('data-step="')>2 and p['time'] in text and '{{' not in text and '```' not in text,p['id']
 assert set(re.findall('data-fill="(.*?)"',text))==set(p.get('fills',{})),p['id']
practice_links={(f.stem,line[2:].split('|')[0].strip()) for f in (tests/'skills').glob('*.txt') for line in read(f).splitlines() if line.startswith('# ')}
with_skills={k for k,slug in practice_links}
for entry in library:
 if entry['id'] not in with_skills:
  practice_links.update((entry['id'],a) for a,title in entry['parts'])
for name,p in pages.items():
 assert 'activeRoute' in p.ids,name
 for href in p.hrefs+p.src:
  file,_,anchor=href.partition('#')
  file=file or name
  assert (out/file).is_file(),(name,href)
  if file=='tests.html' and anchor.startswith('practice/'):
   mode,lesson,skill=anchor.split('/')
   assert lesson in pages[file].ids and (lesson,skill) in practice_links,(name,href)
  elif anchor:assert anchor in pages[file].ids,(name,href)
for p in library:
 name=p['url'];s=read(out/name)
 assert p['words']>0 and 'data-words="'+str(p['words'])+'"' in s
 assert 'name="dateCreated" content="'+p['created']+'"' in s
 assert '<time datetime="'+p['updated']+'"' in s
 # The creation date stands below the last update.
 assert 0<=s.find('last updated on <time datetime="'+p['updated'])<s.find('<br>Created on <time datetime="'+p['created']+'">'),p['id']+' needs its creation date below the last update'
 assert 'href="'+name+'"' in index
 for anchor,title in p['parts']:
  assert anchor in pages[name].ids and title
 if any(p['id'] in g['parts'] for g in catalog['tests']):assert 'href="tests.html#'+p['id']+'"' in s,p['id']
 if p['kind'] in ('lesson','case'):edition.validate_update(p)
 if 'T' not in p['updated']:assert p['updated']<'2026-12-23',p['id']+' needs a UTC time. Run python3 -B src/build/stamp.py '+p['id']
 assert edition.moment(p['updated'])<=datetime.now(timezone.utc).replace(tzinfo=None)+timedelta(minutes=5),p['id']+' has an update time in the future. Use UTC.'
# Every update has a UTC time to the second. Glossary terms and older tutorials may keep the form they had before 18:00 UTC on 23 December 2026.
for p in library:assert len(p['updated'])==20 or p['updated']<'2026-12-23T18',p['id']+' needs a UTC time with seconds. Run python3 -B src/build/stamp.py '+p['id']
articles=catalog['lessons']+catalog['tutorials']+catalog['cases']
late=stamp.unstamped(articles)
assert not late,'The text of these pages changed after their last update time. Run python3 -B src/build/stamp.py '+' '.join(late)
# Section headings are titles, not questions (STYLE.md). Older pages still have some, so this only lists the newer ones.
asked={p['id']:len(re.findall(r'<h[23][^>]*>[^<]*\?</h[23]>',read(out/p['url']))) for p in articles if p['created']>='2026-12-23'}
if any(asked.values()):print('Headings phrased as questions, which should be titles:',', '.join(k+' '+str(n) for k,n in asked.items() if n))
# The title of a tutorial completes “How to …” without saying it (STYLE.md, Tutorial titles).
odd=[p['name'] for p in catalog['tutorials'] if re.match(r'(?!bring\b)(how|why|what|the|an?|introduction|basics|essence|\w+ing)\b',p['name'],re.I)]
if odd:print('Tutorial titles that do not complete “How to …”:','; '.join(odd))
# A test question must make sense to an expert who never opened the page (DESIGN.md). This lists the clearest breaches on newer pages.
recent={p['id'] for p in articles if p['created']>='2026-12-24'}
leaning=[]
for name in ('questions.txt','exercises.txt'):
 for number,line in enumerate(read(tests/name).splitlines(),1):
  if line.split('#')[0] in recent and re.search(r'\b(this|the|our|your) (lesson|tutorial|case study|article)\b|\b(earlier|previous|last|next) section\b|Conscipendium',line,re.I):leaning.append(name+' line '+str(number))
if leaning:print('Questions that lean on the page they belong to:',', '.join(leaning))
# Every multiple-choice question offers at least four answers (DESIGN.md, Questions for the Tests page).
short={}
for line in read(tests/'questions.txt').splitlines():
 if line.count('|')<6:short[line.split('#')[0]]=short.get(line.split('#')[0],0)+1
if short:print('Multiple-choice questions with fewer than four answers:',', '.join(k+' '+str(n) for k,n in short.items()))
# Each question should have a skill, a difficulty, a kind of reasoning and a likely misconception in src/content/tests/skills (DESIGN.md).
described=json.loads(read(out/'assets/questions.js').split(',skillBank=',1)[1].split(',testCounts=',1)[0])
numbers=json.loads(read(out/'assets/questions.js').split(',testCounts=',1)[1].strip()[:-1])
missing={k:n-len(described.get(k,{'questions':{}})['questions']) for k,n in numbers.items()}
print('Questions described in src/content/tests/skills:',sum(numbers.values())-sum(missing.values()),'of',sum(numbers.values()))
half=[k for k in missing if missing[k] and k in described]
if half:print('Lessons with a skills file and questions missing from it:',', '.join(k+' '+str(missing[k]) for k in half))
fresh=[p['id'] for p in articles if p['created']>='2026-12-27' and missing.get(p['id'])]
if fresh:print('New pages whose questions have no description in src/content/tests/skills:',', '.join(fresh))
# A right answer that is longer than every wrong one gives itself away. A quarter would be chance.
long={}
for line in read(tests/'questions.txt').splitlines():
 key,(right,*wrong)=line.split('#')[0],line.split('|')[2:-1]
 a=long.setdefault(key,[0,0]);a[1]+=1;a[0]+=all(len(right)>len(w) for w in wrong)
told=sorted((k for k,(a,b) in long.items() if b>=10 and a/b>.6),key=lambda k:-long[k][0]/long[k][1])
if told:print('Lessons whose right answers are the longest in more than 60% of the choices:',', '.join(k+' '+str(long[k][0])+'/'+str(long[k][1]) for k in told))
# New pages need enough outside sources (STYLE.md, Citations). Wikis are a way in and do not count as strong.
thin=[]
for p in articles:
 if p['id'] not in recent or p['created']>='2026-12-29':continue
 article=read(out/p['url']).split('<article',1)[1].split('</article>')[0]
 short=p in catalog['tutorials']
 links=set(re.findall(r'href="(https?://[^"#]+)',article));strong={u for u in links if not re.search(r'//[^/]*(wiki|fandom)',u)}
 if len(links)<(4 if short else 8) or len(strong)<(3 if short else 5):thin.append(p['id']+' '+str(len(links))+' ('+str(len(strong))+' not from a wiki)')
if thin:print('New pages with too few outside sources:',', '.join(thin))
# A finished lesson of a planned series covers what the plan promises.
import series
for gap in series.verify(catalog):print('Series:',gap)
# From 29 December 2026 a page cites its sources by number (STYLE.md, Citations). Works are counted, not addresses.
minimum={'lesson':(12,8),'case':(12,8),'tutorial':(8,5)}
unsourced=[];bare_sections=[]
for p in articles:
 if p['created']<'2026-12-29':continue
 article=read(out/p['url']).split('<article',1)[1].split('</article>')[0]
 works={};listed=re.search(r'<ol class="references">(.*?)</ol>',article,re.S)
 for key,text in re.findall(r'<li id="source-([^"]+)">(.*?)</li>',listed[1] if listed else '',re.S):
  text=edition.uncited(text);links=re.findall(r'href="([^"#]+)',text);outside=[u for u in links if u.startswith('https:')]
  # A paper of our own does not count. A printed book without an address does.
  if links and not outside:continue
  works[outside[0] if outside else key]=not outside or not all(re.search(r'//[^/]*(wiki|fandom|reddit|quora)',u) for u in outside)
 need,firm=minimum[p['kind'] if 'kind' in p else next(q['kind'] for q in library if q['id']==p['id'])]
 if len(works)<need or sum(works.values())<firm:unsourced.append(p['id']+' has '+str(len(works))+' of '+str(need)+' ('+str(sum(works.values()))+' of '+str(firm)+' that are not a wiki or a forum)')
 for key,body in re.findall(r'<section id="([^"]+)"[^>]*>(.*?)</section>',article,re.S):
  if key not in ('sources','references','transfer','practice') and 'class="cited"' not in body and len(re.sub('<[^>]*>',' ',body).split())>250:bare_sections.append(p['id']+'#'+key)
if bare_sections:print('Long sections of new pages without a citation:',', '.join(bare_sections))
new=[p['id'] for p in articles if p['id'] not in stamp.recorded() and stamp.fingerprint(p['id'])]
if new:print('Not stamped yet. Run python3 -B src/build/stamp.py',' '.join(new))
for p in catalog['pages']:assert '{{' not in read(out/p['url']),p['id']
assert (out/'LICENSE.txt').read_bytes()==(root.parent/'LICENSE').read_bytes()
assert all('LICENSE.txt' in page.hrefs for page in pages.values())
# Paper coverage and copying are independent of running the Lean kernel.
proofs=paper_proofs.inventory()
paper_proofs.check_trials()
paper_proofs.check_samples()
announcements=read(out/'releases.html')
for pdf,(source,_) in proofs.items():
 for filename in (pdf,source):
  assert f'href="assets/papers/{filename}"' in announcements,filename
  assert (root/'papers'/filename).read_bytes()==(out/'assets/papers'/filename).read_bytes(),filename
about=read(out/'about.html')
assert 'Astra 6.3' in about and 'Opus 5.6' in about and str(len(catalog['lessons']))+' lessons in '+str(len(catalog['categories']))+' subjects' in about
for name in pages:assert read(out/name).count('<nav class="siteLinks"')==1 and read(out/name).count('class="logo"')==1,name
# A style for one element, such as #curve, must not reach a section with the same id. Write #curve:not(section) instead.
bare={k for rule in re.findall(r'([^{}]*)\{',re.sub(r'/\*.*?\*/','',read(root/'content/pages/style.css'),flags=re.S)) for k in re.findall(r'(?<![\w-])#([A-Za-z][\w-]*)(?![\w-]|:not\(section\))',rule)}
taken={(p['id'],k) for p in library if page_file(p['id']).is_file() for k in re.findall(r'^# ([\w-]+)\|',read(page_file(p['id'])),re.M) if k in bare}
assert not taken,'style.css styles these section ids by accident: '+', '.join(sorted(p+'#'+k for p,k in taken))
# The color table in the style guide must agree with the style sheet.
css=read(root/'content/pages/style.css');themes=[css.split(':root{',1)[1].split('}')[0],css.split('body.dark{',1)[1].split('}')[0]]
rows=re.findall(r'^\| `(--\w+)` \|.*?\| `(#\w+)` \| `(#\w+)` \|$',read(root.parent/'docs/STYLE.md'),re.M)
assert len(rows)>5
for name,*values in rows:
 for theme,value in zip(themes,values):assert name+':'+value+';' in theme,(name,value)
print(len(pages),'pages checked,',sum(len(p['parts']) for p in library),'sections.')
welcome=read(out/'index.html')
assert all(f'id="scale-{i}"' in welcome for i in range(7)) and 'id="atlasRange"' in welcome
assert 'data-action="random"' in welcome and 'href="lessons.html"' in welcome
# Recently created shows the six newest lessons, and Newly updated the twelve that were revised last after the day they were created.
created=re.findall('data-created="([^"]+)"',welcome);revised=re.findall('data-updated="([^"]+)"',welcome);known={p['id']:p for p in catalog['lessons']}
assert len(set(created))==6 and len(revised)==len(set(revised))==12
assert [edition.born(known[k]) for k in created]==sorted(map(edition.born,catalog['lessons']),reverse=True)[:6]
assert [known[k]['updated'] for k in revised]==sorted((p['updated'] for k,p in known.items() if p['updated'][:10]>p['created']),reverse=True)[:12]
row=welcome.split('id="freshRow"')[1].split('freshFoot')[0];assert row.count('class="titleCard"')==row.count('class="illustration"')==12,'Every lesson in Newly updated shows its title card'
release=catalog['versionAnchor']
assert 'href="#'+release+'"' in read(out/'releases.html').split('id="papers"')[0]
assert 'Version '+catalog['version'] in about and all('>Version '+catalog['version']+'</a>' in read(out/name) for name in pages)
assert about.count('class="abStep"')==8 and welcome.count('class="slide"')>3 and all(p['url'] in welcome for p in catalog['lessons']) and about.count('class="puzzleArt"')==4 and '@@' not in about
for p in library:
 if p['id'] in ('fractal','iterate'):
  assert p['words']>=6000
  article=read(out/p['url']).split('<article>')[1].split('</article>')[0]
  prose=re.sub(r'<[^>]*>',' ',article)
  count=len(re.findall(r"\b[^\W\d_]+(?:[’-][^\W\d_]+)*\b",prose))
  print(p['name'],p['words'],'words,',count,'alphabetic words in article')
  assert count>=6000
for name in pages:assert read(out/name).count('data-action="settings"')==1,name
# Case studies have a fixed frame, so that a reader knows what to expect (DESIGN.md, Add a case study).
counts=json.loads(read(out/'assets/questions.js').split(',testCounts=',1)[1].strip()[:-1])
for p in catalog['cases']:
 text=read(out/p['url']);article=text.split('<article>')[1].split('</article>')[0];k=p['id']
 lacks=[f for f in ('question','when','where','ideas') if not p.get(f)]
 assert not lacks,k+' needs these fields in catalog.json: '+', '.join(lacks)
 assert 2<=len(p['ideas'])<=6,k+' should name two to six lesson sections in ideas'
 assert max((part.split('</ol>')[0].count('<li>') for part in text.split('<ol class="timeline">')[1:]),default=0)>=5,k+' needs a timeline with five or more entries'
 assert re.search(r'class="lab[ "]',text),k+' needs an experiment'
 assert all('<section id="'+a+'"' in article for a in ('lesson','sources')),k+' needs sections with the ids lesson and sources'
 assert len(set(re.findall(r'href="(https?://[^"]+)"',article.split('<section id="sources"')[1])))>=3,k+' needs three or more outside links in its sources'
 assert counts.get(k,0)>=8,k+' needs eight or more questions'
 main=edition.uses(p)[0]
 assert any(k in g['parts'] and main in g['parts'] for g in catalog['tests']),k+' belongs in the test of its main lesson, '+main
 for lesson in edition.uses(p):
  page=read(out/next(q['url'] for q in library if q['id']==lesson))
  assert 'class="caseLinks"' in page and 'href="'+p['url']+'"' in page,(k,lesson)
# Glossary. Each entry has an article in src/content/glossary, and an experiment needs both a line LAB and a script.
stubs=[]
for q in catalog['glossary']:
 article=glossary/q['id']/(q['id']+'.txt')
 if not article.is_file():stubs.append(q['name']);continue
 text=read(article)
 assert bool(re.search('^LAB$',text,re.M))==bool(edition.term_script(q)),q['id']+' needs both a line LAB and a script, or neither'
 for key in ('idea','example','check'):assert re.search('^# '+key+r'\|',text,re.M),q['id']+' needs a section '+key
 assert '<svg' in text or edition.term_script(q),q['id']+' needs a drawing or an experiment'
if stubs:print('Glossary entries without an article in src/content/glossary:',', '.join(stubs))
# Topics. Every subject has at least three simulations, and each one has a function in the script of its subject.
import topics,projects
assert all('extension' in pages[t['url']].ids for t in catalog['tutorials'])
briefs=pages['projects.html']
for b in projects.briefs:
 assert b.id in briefs.ids and len(b.criteria)>=3 and all(b),b.id
 assert 'topics.html#'+b.sim in briefs.hrefs,b.id
 for ref in b.references.split():
  k,a=ref.split('#')
  file=next(p['url'] for p in library if p['id']==k)
  assert file+'#'+a in briefs.hrefs and 'projects.html#'+b.id in pages[file].hrefs,ref
for key,title,a,b,*_ in projects.pairs:
 for ref in [a,b]:
  case=next(p for p in catalog['cases'] if ref.startswith(p['id']+'#'))
  assert 'projects.html#'+key in pages[case['url']].hrefs,key
play=read(out/'topics.html')
assert 'id="simModes"' in play and 'id="benchFind"' in play
print(len(topics.plans),'guided simulations,',len(projects.briefs),'projects,',len(projects.pairs),'comparisons,',len(projects.extensions),'tutorial challenges.')
for key,(face,sims) in topics.SIMS.items():
 js=read(out/'assets/topics'/(key+'.js'))
 assert key in catalog['categories'] and len(sims)>=3,key
 for sim in sims:assert play.count('id="'+sim[0]+'"')==1 and "'"+sim[0]+"'(k){" in js,sim[0]
assert set(topics.SIMS)==set(catalog['categories'])
missing=topics.missing({p['id']:p for p in library})
assert not missing,'Update the simulation links in topics.py for '+', '.join(missing)
# Check dynamic links too. The HTML walk above cannot see the simulation panel.
directory=json.loads(read(out/'assets/topics.js').split('const topicData=',1)[1].split(';\n',1)[0])
by_id={p['id']:p for p in library}
for topic in directory:
 for sim in topic['sims']:
  assert len(sim['plan'])==3 and all(sim['plan']),sim['id']
  assert sim['projects']==[[b.id,b.name] for b in projects.briefs if b.sim==sim['id']]
  assert any('#' in link['url'] for link in sim['lessons']),sim['id']+' needs a section to explore'
  for link in sim['lessons']:
   file,_,section=link['url'].partition('#')
   assert file==by_id[link['id']]['url'] and (not section or section in pages[file].ids),link
   assert 'topics.html#'+sim['id'] in pages[file].hrefs,(file,sim['id'])
limited={by_id[q['id']]['url']:q['onlyOn'] for q in catalog['glossary'] if 'onlyOn' in q}
for p in library:
 if p['kind'] not in ('lesson','tutorial','case'):continue
 for url in re.findall(r'<a class="termLink"[^>]* href="([^"]+)"',read(out/p['url'])):
  if url in limited:assert p['id'] in limited[url],(p['id'],url)
# If a word has two senses on one page, verify the actual first link and the reverse address.
for q in catalog['glossary']:
 for k,anchor in q.get('linkIn',{}).items():
  page=by_id[k]['url']
  target=by_id[q['id']]['url']
  assert page+'#'+anchor in pages[target].hrefs,(target,page,anchor)
  linked_section=read(out/page).split('<section id="'+anchor+'"',1)[1].split('</section>',1)[0]
  assert re.search(r'<a class="termLink"[^>]* href="'+re.escape(target)+'"',linked_section),(page,anchor,target)
# Lesson Paths. Every lesson and tutorial stands on one map, and every page there offers a next step.
lost=paths.missing(catalog)
assert not lost,'Put these pages on a Lesson Path (DESIGN.md, Lesson Paths): '+', '.join(lost)
maps=read(out/'paths.html')
places=paths.index(catalog)
for entry in catalog['lessons']:
 if 'chapters' not in entry:continue
 article=read(out/entry['url'])
 assert article.count('class="chapterGuide"')==1 and article.count('class="chapterCheck"')==sum(len(row)==5 for row in entry['chapters']),entry['id']
 for anchor,title,*_ in entry['chapters']:
  assert 'href="#'+anchor+'">'+html.escape(title)+'</a>' in article,(entry['id'],anchor)
for k in places:
 assert maps.count(' id="'+k+'"')==1,k
 text=read(out/next(p['url'] for p in library if p['id']==k))
 assert text.count('class="pathNext"')==1 and 'href="paths.html#'+k+'"' in text,k
 if not paths.choices(k,places):print('Nothing follows',k,'on its map. Add "leads" to its branch.')
print(len(catalog['paths']),'maps,',len(places),'pages on them.')
# The quality bar (STYLE.md). Pages on the repair list are reported. Every other page has to meet the whole bar.
import quality
failing=quality.summarize(quality.measure())
for key,faults in failing.items():
 print('Below the quality bar:',key)
 for rule,message in faults:print('  '+rule+': '+message)
# This comes last, so that one unfinished page does not hide the other checks. With --draft it is only a reminder.
short='New pages need more numbered sources before they are published (STYLE.md, Citations): '+'; '.join(unsourced)
missed='These pages miss the quality bar in STYLE.md and have no repair exemption: '+', '.join(failing)+'. The faults are listed above.'
if arguments.draft:
 if unsourced:print(short)
 if failing:print(missed)
else:
 assert not unsourced,short
 assert not failing,missed
cache.parent.mkdir(exist_ok=True)
cache.write_text(json.dumps(current,ensure_ascii=False,indent=2,sort_keys=True)+'\n',encoding='utf-8')
