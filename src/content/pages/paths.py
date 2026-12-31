"""Lesson Paths. A broad path is a map with branches, from the list in catalog.json. A focused path is one line of trails.txt. DESIGN.md explains both."""
import re
from html import escape
from pathlib import Path

def stops(catalog):
 # Lessons and tutorials can stand on a map.
 return {p['id']:p for p in catalog['lessons']+catalog['tutorials']}

def index(catalog):
 """Find the path, the branch and the place on the branch for every page on a map. Stop at the first mistake."""
 known=stops(catalog)
 where={}
 addresses=set(known)
 for path in catalog['paths']:
  assert re.fullmatch('[a-z][a-z0-9-]*',path['id']) and path['id'] not in addresses,'Choose another id for the path '+path['id']+'. Pages and paths share one list of addresses.'
  addresses.add(path['id'])
  names=set()
  for branch in path['branches']:
   label=path['id']+' / '+branch['id']
   assert branch['id'] not in names,label+' is used twice'
   assert branch['pages'] and branch['name'] and branch['why'],label+' needs a name, a reason and at least one page'
   names.add(branch['id'])
   for i,k in enumerate(branch['pages']):
    assert k in known,label+' names an unknown page: '+k
    assert k not in where,k+' stands on two branches. Keep one place and use "leads" for the other.'
    where[k]=(path,branch,i)
 for path in catalog['paths']:
  for branch in path['branches']:
   label=path['id']+' / '+branch['id']
   seen=set()
   at=branch
   while at.get('after'):
    assert at['after'] in where and where[at['after']][0] is path,label+': "after" must be a page on the same map, not '+at['after']
    assert at['id'] not in seen,label+' leads back to itself'
    seen.add(at['id'])
    at=where[at['after']][1]
   for k in branch.get('leads',[]):
    assert k in where and k not in branch['pages'],label+': "leads" must name a page that stands on another branch, not '+k
 for k,p in known.items():
  if k in where:before(k,where,known,True)
  for need in p.get('requires',[]):
   assert k in where and need in where and need!=k,k+': "requires" must name other pages that stand on a map, not '+need
 # A route can only be drawn if no page needs itself on the way back to a beginning.
 state={}
 def back(k,way):
  if state.get(k)=='done':return
  assert k not in way,'These pages wait for each other: '+' < '.join(way[way.index(k):]+[k])
  for b in before(k,where,known):back(b,way+[k])
  state[k]='done'
 for k in where:back(k,[])
 return where

def before(k,where,known,focused=False):
 """The pages a reader should know first: the one before it on its map and those under "requires", which can stand on any map."""
 _,branch,i=where[k]
 previous=[branch['pages'][i-1]] if i else [branch['after']] if branch.get('after') else []
 via=known[k].get('routeVia',previous) if focused else previous
 # A reviewed shortcut can omit a suggested predecessor, never an explicit requirement.
 assert set(via)<=set(previous),k+': routeVia must be a subset of the previous stop'
 return list(dict.fromkeys(via+known[k].get('requires',[])))

def place(catalog,page,after,name=None,why=None):
 """Put a page on a map, directly after another page. With a name, it starts a new branch there."""
 where=index(catalog)
 if after not in where:raise ValueError('No map has the page '+after)
 if page in where:raise ValueError(page+' already stands on the map '+where[page][0]['name'])
 if page not in stops(catalog):raise ValueError('Add '+page+' to the lessons or tutorials first')
 path,branch,i=where[after]
 if name is None:
  branch['pages'].insert(i+1,page)
  return
 slug=re.sub('[^a-z0-9]+','-',name.lower()).strip('-')
 if not re.match('[a-z]',slug):raise ValueError('Begin the name of a branch with a letter')
 if slug in {b['id'] for b in path['branches']}:raise ValueError('This map already has a branch called '+slug)
 path['branches'].append({'id':slug,'name':name,'why':why or stops(catalog)[page]['description'],'after':after,'pages':[page]})

def missing(catalog):
 where=index(catalog)
 return [k for k in stops(catalog) if k not in where]

def choices(page,where):
 """List what a reader can open after a page: pairs of a page id and the kind of step."""
 path,branch,i=where[page]
 out=[]
 if i+1<len(branch['pages']):out.append((branch['pages'][i+1],'next'))
 out+=[(b['pages'][0],'branch') for b in path['branches'] if b.get('after')==page]
 if i+1==len(branch['pages']):
  out+=[(k,'lead') for k in branch.get('leads',[])]
  if not any(kind!='lead' for _,kind in out):
   # The end of a branch. Offer the other branches that leave from the same place.
   near=[b for b in path['branches'] if b is not branch and b.get('after')==branch.get('after')]
   out+=[(b['pages'][0],'near') for b in near[:2]]
 return out

def duration(n):
 return ' '.join(x for x in ((str(n//60)+' hr' if n>=60 else ''),(str(n%60)+' min' if n%60 or not n else '')) if x)

def study(p):
 """The time for one page. A tutorial states its own, because most of it happens away from the screen."""
 return p['time'] if p['kind']=='tutorial' else duration(p['study'])

def total(pages):
 lessons=[p for p in pages if p['kind']=='lesson']
 guides=len(pages)-len(lessons)
 parts=[]
 if lessons:parts.append(str(len(lessons))+(' lesson' if len(lessons)==1 else ' lessons')+' · about '+duration(sum(p['study'] for p in lessons)))
 if guides:parts.append(str(guides)+(' tutorial' if guides==1 else ' tutorials'))
 return ' + '.join(parts)

def card(q,kind,where,home):
 path,branch,_=where[q['id']]
 if kind=='lead' and path is home:kind='near'
 label={'next':'Next on this branch','branch':'New branch · '+branch['name'],'lead':'Another path · '+path['name'],'near':'Another branch · '+branch['name']}[kind]
 why='' if kind=='next' else '<span>'+(q['description'] if kind=='lead' else branch['why'])+'</span>'
 return '<li class="'+kind+'"><a href="'+q['url']+'" data-stop="'+q['id']+'"><small>'+label+'</small><strong>'+q['name']+'</strong>'+why+'<em>'+study(q)+'</em></a></li>'

CROSSING={}
def passing(page,catalog,where):
 """The focused paths that lead through a page."""
 if not CROSSING:
  for t in trails(catalog,where).values():
   for k in t['pages']:CROSSING.setdefault(k,[]).append(t)
 if page not in CROSSING:return ''
 return '<div class="pathTrails"><strong>Focused paths with this page</strong>'+''.join('<a href="paths.html#path/'+t['id']+'">'+t['name']+'</a>' for t in CROSSING[page])+'</div>'

def nav(p,lookup,catalog,where):
 """The line under the title and the choices at the end of a lesson or tutorial."""
 if p['id'] not in where:return '',''
 path,branch,i=where[p['id']]
 n=len(branch['pages'])
 spot='Page '+str(i+1)+' of '+str(n) if n>1 else 'One page'
 top='<nav class="pathTop" aria-label="Lesson path"><span><a href="paths.html#'+path['id']+'">'+path['name']+'</a> / '+branch['name']+' · '+spot+'</span><a href="paths.html#'+p['id']+'">Show on its path</a>'
 if p['kind']=='lesson':top+='<span class="pathStudy">Study time with the experiments: about '+duration(p['study'])+'</span>'
 top+='<a class="planHere" href="paths.html#planner">Plan a route to this page →</a></nav>'
 back=branch['pages'][i-1] if i else branch.get('after')
 bottom='<nav class="pathNext" aria-label="Choose what to explore next"><h2>Choose what to explore next</h2><ul>'+''.join(card(lookup[k],kind,where,path) for k,kind in choices(p['id'],where))+'</ul><p>'
 if back:bottom+='<a href="'+lookup[back]['url']+'">← Back to '+lookup[back]['name']+'</a>'
 bottom+='<a href="paths.html#'+path['id']+'">See the whole path</a></p>'+passing(p['id'],catalog,where)+'</nav>'
 if p.get('requires') or p.get('review'):
  prep=[]
  for k in p.get('requires',[]):
   prep.append('<a href="'+lookup[k]['url']+'">'+lookup[k]['name']+'</a>')
  quick=[]
  for ref in p.get('review',[]):
   k,anchor=ref.split('#')
   title=next((title for key,title,_ in lookup[k]['parts'] if key==anchor),None)
   assert title,ref
   quick.append('<a href="'+lookup[k]['url']+'#'+anchor+'">'+escape(title)+'</a>')
  top+='<details class="pathPrep"><summary>Background and review</summary>'+('<p><strong>Assumed knowledge</strong> · '+' · '.join(prep)+'</p>' if prep else '')+('<p><strong>Review a section</strong> · '+' · '.join(quick)+'</p>' if quick else '')+'</details>'
 return top,'<p class="pathDone"><button type="button" class="secondary" id="pathFinish" aria-pressed="false" hidden>Mark as finished</button></p><div id="nextOnRoute" role="status" hidden></div>'+bottom

TUTORIAL=60 # A tutorial states its own time, which can be weeks, so every tutorial is drawn as if it took this many minutes.

def minutes(p):return p['study'] if p['kind']=='lesson' else TUTORIAL

# Focused paths. A page can stand on any number of them. DESIGN.md explains the format of trails.txt.
LEVELS=('No background needed','Some background','Advanced')

def trails(catalog,where=None):
 """Read the focused paths. "pages" keeps the order of the file and "early" lists what a reader should know before."""
 where=where or index(catalog)
 known=stops(catalog)
 cases={p['id'] for p in catalog['cases']}
 maps={p['id'] for p in catalog['paths']}
 text=(Path(__file__).resolve().parent.parent/'paths/trails.txt').read_text(encoding='utf8')
 rows=[l for l in text.splitlines() if l.strip() and not l.startswith('//')]
 found,home,i={},None,0
 while i<len(rows):
  if rows[i].startswith('# '):
   home=rows[i][2:].strip()
   assert home in maps,'trails.txt names an unknown broad path: '+home
   i+=1
   continue
  head=[x.strip() for x in rows[i].split('|')]
  assert home and len(head)==4 and all(head) and i+1<len(rows),'trails.txt needs an id, a name, a sentence, search words and a line of pages: '+rows[i]
  k,name,about,words=head
  assert re.fullmatch('[a-z][a-z0-9-]*',k) and k not in found,'Choose another id for the focused path '+k
  pages,seen=[],[]
  for token in rows[i+1].split():
   ref=token.lstrip('+?')
   if token[0]=='+':
    assert ref in cases,k+' names an unknown case study: '+ref
    seen.append(ref)
   elif ref in where:pages.append(ref)
   else:assert token[0]=='?',k+' names a page that is on no broad path: '+ref
  assert len(pages)>2 and len(set(pages))==len(pages),k+' needs at least three different pages'
  # The first page brings everything suggested before it. Later pages add only what they require.
  way=[]
  def visit(page,first):
   if page in way:return
   for need in before(page,where,known,True) if first else known[page].get('requires',[]):visit(need,first)
   way.append(page)
  for n,page in enumerate(pages):visit(page,n==0)
  # If a requirement is added later, the page moves behind it and the build goes on.
  pages=[x for x in way if x in pages]
  found[k]={'id':k,'name':name,'about':about,'find':words,'home':home,'pages':pages,'way':way,'early':[x for x in way if x not in pages],'cases':seen}
  i+=2
 return found

def level(trail,lookup):
 """0, 1 or 2, from the study time of the pages a reader should know before."""
 n=sum(minutes(lookup[k]) for k in trail['early'])
 return 0 if n<=60 else 1 if n<=480 else 2

def layout(path,lookup):
 """Give every branch a lane and every page a distance in minutes, for the small drawing of a broad path."""
 lanes,spots,rows=0,{},[]
 def put(branch,lane,depth,level):
  nonlocal lanes
  lanes=max(lanes,lane+1)
  rows.append((branch,lane,level))
  for k in branch['pages']:
   depth+=minutes(lookup[k])
   spots[k]=(lane,depth)
  straight=True
  for k in reversed(branch['pages']):
   for b in path['branches']:
    if b.get('after')==k:
     # The first branch that leaves from the last page goes straight on in the same lane.
     same=straight and k==branch['pages'][-1]
     put(b,lane if same else lanes,spots[k][1],level+1)
     straight=False
 for b in path['branches']:
  if not b.get('after'):put(b,lanes,0,0)
 return spots,rows,lanes

def sketch(path,lookup):
 """A broad path as a small drawing: time runs to the right and each branch has a line."""
 spots,rows,lanes=layout(path,lookup)
 far=max(d for _,d in spots.values())
 X=lambda d:6+d/far*286
 Y=lambda lane:6+lane*11
 a=''
 for branch,lane,_ in rows:
  last=branch.get('after')
  for k in branch['pages']:
   x,y=X(spots[k][1]),Y(lane)
   if last and spots[last][0]!=lane:
    u,v=X(spots[last][1]),Y(spots[last][0])
    a+=f'<path d="M{u:.1f} {v}V{y-4}q0 4 4 4H{max(x,u+4):.1f}"/>'
   else:a+=f'<path d="M{(X(spots[last][1]) if last else 0):.1f} {y}H{x:.1f}"/>'
   last=k
 for k,(lane,d) in spots.items():
  x,y=X(d),Y(lane)
  a+=f'<circle data-dot="{k}" cx="{x:.1f}" cy="{y}" r="3.4"/>' if lookup[k]['kind']=='lesson' else f'<rect data-dot="{k}" x="{x-3:.1f}" y="{y-3}" width="6" height="6"/>'
 return f'<svg class="sketch" aria-hidden="true" viewBox="0 0 300 {lanes*11+2}">{a}</svg>'

def line(pages,lookup):
 """The stops of a focused path on a line. The distance before a stop is its share of the time."""
 return f'<span class="line" aria-hidden="true">'+''.join(f'<i data-dot="{k}" class="{lookup[k]["kind"]}" style="flex-grow:{minutes(lookup[k])}"></i>' for k in pages)+'</span>'

def row(trail,lookup):
 pages=[lookup[k] for k in trail['pages']]
 early=[lookup[k] for k in trail['early']]
 a=f'<article class="trail" id="path/{trail["id"]}" data-trail="{trail["id"]}"><div><h3><a href="#path/{trail["id"]}">{trail["name"]}</a></h3><p>{trail["about"]}</p></div>'
 a+=f'<div>{line(trail["pages"],lookup)}<p class="trailStops">'+'&nbsp;· '.join(f'<a href="{p["url"]}">{p["name"]}</a>' for p in pages)+'</p>'
 return a+f'<p class="trailFacts"><strong>{total(pages)}</strong> · {LEVELS[level(trail,lookup)]}<span class="trailState"></span></p></div></article>'

def branches(path,lookup):
 """Every branch of a broad path as a row of stops. A branch that leaves from another one stands below it."""
 _,rows,_=layout(path,lookup)
 a='<div class="branches">'
 for branch,_,level in rows:
  pages=[lookup[k] for k in branch['pages']]
  a+=f'<section class="pathBranch" id="{path["id"]}-{branch["id"]}" style="--d:{min(level,3)}"><div class="branchHead"><h3>{branch["name"]}</h3><p>'
  if level:a+=f'<span class="branchFrom">After <a href="#{branch["after"]}">{lookup[branch["after"]]["name"]}</a>. </span>'
  a+=f'{branch["why"]}</p><small>{total(pages)}<span class="branchDone"></span></small></div><ol>'
  for p in pages:
   a+=f'<li class="stop {p["kind"]}" id="{p["id"]}"><button type="button" class="dot" data-stop="{p["id"]}" disabled aria-label="Details of {p["name"]}"></button><a href="{p["url"]}">{p["name"]}</a><small>{"Tutorial · " if p["kind"]=="tutorial" else ""}{study(p)}</small><span class="stopState"></span></li>'
  a+='</ol></section>'
 return a+'</div>'

# Goals for the route planner: what a reader wants to do, and the page where they can do it.
GOALS=[
 ('Land on the Moon','moon'),
 ('Teach a program to read digits','rustnet'),
 ('Make a video game','bevy'),
 ('Forecast the weather','forecast'),
 ('Invent a language','conlang'),
 ('Follow the primes to the Riemann hypothesis','zeta'),
 ('Judge a vaccine trial','immune2'),
 ('Put up a website that answers','dynamicweb'),
 ('Compose beyond twelve notes','temperament'),
 ('Study spaces of functions at postgraduate level','functional'),
 ('Study quantum field theory at postgraduate level','gaugetheory'),
]

def planner(catalog,lookup,where):
 for goal,k in GOALS:assert k in where,'The planner names a page that is on no map: '+k
 a='<section class="planner" id="planner" aria-labelledby="plannerName" hidden><div class="plannerAsk"><h2 id="plannerName">Plan a route to any page</h2><p>Choose where you want to end up. The full route follows the broad path. The focused route skips optional background where a shorter way has been checked.</p>'
 a+='<div class="goalLookup"><label for="goalSearch">Find a skill, a section or a page</label><input type="search" id="goalSearch" autocomplete="off" placeholder="Try backpropagation, ratios or Rust" aria-controls="goalHits"><small role="status" id="goalCount"></small><div id="goalHits"></div></div><div class="goals" role="group" aria-label="Goals">'+''.join(f'<button type="button" data-goal="{k}" aria-pressed="false">{goal}</button>' for goal,k in GOALS)+'</div>'
 a+='<div class="plannerSet"><label for="goalPick">Or choose any page<select id="goalPick">'
 for path in catalog['paths']:
  a+=f'<optgroup label="{path["name"]}">'+''.join(f'<option value="{k}">{lookup[k]["name"]}</option>' for b in path['branches'] for k in b['pages'])+'</optgroup>'
 a+='</select></label><label for="routeMode">Route<select id="routeMode"><option value="full">Full route</option><option value="focused">Focused route</option></select></label><label for="startPick">Begin with<select id="startPick"></select></label><div id="pace"></div></div></div><div class="plannerWay"><p aria-live="polite" id="routeSays" role="status"></p><div id="followRoute"><div id="targetSkill"></div><a class="primary" id="beginRoute" href="#route">Start this route →</a></div><div id="routeCompanions"></div><ol id="route"></ol><p id="routeLinks"></p></div></section>'
 return a

def page(header,footer,catalog,lookup):
 import edition,front
 where=index(catalog)
 focused=trails(catalog,where)
 n,m=len(focused),len(catalog['paths'])
 header=header.replace('Conscipendium · Lesson library','Lesson Paths · Conscipendium').replace('Skip to lessons','Skip to the paths').replace('Find a hands-on lesson by subject or by the time you have available.',f'Choose among {n} focused and {m} broad lesson paths by subject, time and background, or build a path of your own.')
 tabs=edition.tabs.split('<div id="lessonList">')[0].replace(' aria-current="page"','').replace('href="paths.html"','href="paths.html" aria-current="page"')
 a=header+'<main class="home paths" id="overview"><div class="surface">'+front.bloom()+tabs
 a+=f'<h1><small>Lesson Paths</small> Find a path that <em>fits you</em></h1><p class="dek">Follow one of {n} focused paths to a goal, explore a whole subject on {m} broad ones, or put together a path of your own.</p>'
 a+='<div id="pathNow" class="pathNow" hidden></div><nav class="pathModes" aria-label="Ways to choose" hidden><a href="#browse" data-mode="browse">Browse paths</a><a href="#planner" data-mode="planner">Plan a route</a><a href="#mine" data-mode="mine">Your own path <b id="mineCount"></b></a></nav></div>'
 # Browse: filters beside the list. Each subject begins with its broad path.
 a+='<div id="browse"><section id="forYou" class="forYou" aria-labelledby="forYouName" hidden><h2 id="forYouName">For you</h2><div id="forYouList"></div></section><div class="finder"><div class="pathFilters" id="pathFilters" role="search" aria-label="Filter the paths" hidden><label for="pathFind">Find a path</label><input type="search" id="pathFind" autocomplete="off" placeholder="Try neural networks">'
 a+='<fieldset><legend>Time</legend><div class="filterBank" data-filter="time"><button type="button" data-value="">Any</button><button type="button" data-value="short">Under 5 hr</button><button type="button" data-value="medium">5 to 10 hr</button><button type="button" data-value="long">Over 10 hr</button></div></fieldset>'
 a+='<fieldset><legend>Background</legend><div class="filterBank" data-filter="level"><button type="button" data-value="">Any</button><button type="button" data-value="0">None needed</button><button type="button" data-value="1">Some</button><button type="button" data-value="2">Advanced</button></div></fieldset>'
 a+='<fieldset class="filterSubjects"><legend>Subject</legend><div data-filter="home"><button type="button" data-value=""><span>All subjects</span><b></b></button>'+''.join(f'<button type="button" data-value="{p["id"]}"><span>{p["name"]}</span><b></b></button>' for p in catalog['paths'])+'</div></fieldset></div>'
 a+=f'<div class="pathList"><div class="pathCount"><p role="status" id="pathCount">{n} focused paths and {m} broad ones</p><button type="button" id="pathClear" hidden>Clear filters</button></div><p id="noPaths" class="noPaths" hidden>No path fits all of these. Clear a filter, or <a href="#planner">plan a route</a> to any lesson.</p>'
 for path in catalog['paths']:
  pages=[lookup[k] for b in path['branches'] for k in b['pages']]
  a+=f'<section class="pathGroup" data-group="{path["id"]}" aria-labelledby="group-{path["id"]}"><div class="broadCard" data-broad="{path["id"]}"><div><p class="broadKind">Broad path</p><h2 id="group-{path["id"]}"><a href="#{path["id"]}">{path["name"]}</a></h2><p>{path["about"]}</p><p class="trailFacts"><strong>{total(pages)}</strong><span class="trailState"></span></p></div>{sketch(path,lookup)}</div>'
  a+=''.join(row(t,lookup) for t in focused.values() if t['home']==path['id'])+'</section>'
 a+='</div></div></div>'
 a+='<section id="pathView" class="pathView" aria-live="off" hidden></section>'
 a+='<section id="mine" class="mine" aria-labelledby="mineName" hidden><h2 id="mineName" tabindex="-1">Your own path</h2><p class="mineLead">Collect any lessons and tutorials. They are put in an order that works, with what they build on.</p><div class="mineAdd"><label for="mineFind">Add a lesson or tutorial</label><input type="search" id="mineFind" autocomplete="off" placeholder="Try optics or Rust"><div id="mineHits"></div></div><div id="mineBody"></div></section>'
 a+=planner(catalog,lookup,where)
 for path in catalog['paths']:
  pages=[lookup[k] for b in path['branches'] for k in b['pages']]
  a+=f'<section class="path" id="{path["id"]}" aria-labelledby="{path["id"]}-name"><div class="viewHead"><a class="viewBack" href="#browse">← All paths</a><p class="viewKind">Broad path</p><h2 id="{path["id"]}-name" tabindex="-1">{path["name"]}</h2><p class="viewAbout">{path["about"]}</p><p class="viewFacts">{total(pages)}<span class="pathShare"></span></p></div><div class="mapConnections" data-map-links="{path["id"]}" hidden></div>{branches(path,lookup)}'
  a+=f'<nav class="narrower" aria-label="Focused paths in {path["name"]}"><h3>Focused paths in this subject</h3><p>'+''.join(f'<a href="#path/{t["id"]}">{t["name"]}</a>' for t in focused.values() if t['home']==path['id'])+'</p></nav></section>'
 a+=f'<div class="pathNotes"><p><strong>Broad and focused.</strong> A broad path holds every lesson of a subject, with branches. A focused path picks a few pages, from any subject, that lead to one goal.</p><p><strong>Lines and time.</strong> The distance before a stop shows its share of the time. A circle is a lesson, including three minutes for each experiment. A square is a tutorial, drawn as one hour because most of it happens away from the screen. Tests and breaks are extra.</p><p><strong>Your progress</strong> stays in this browser, with the paths you save. It uses the pages you have finished and saved, the sections you have reached and your ticks in tutorials.</p></div>'
 return a+'<footer class="row"><a href="lessons.html">All lessons</a><a href="#overview">Back to top</a></footer></main>'+footer

def data(catalog,where,lookup,simulations):
 """What the pages need to draw progress, choices and routes. "before" lists the pages to know first, on any map, and "mins" is the study time of a lesson."""
 import projects
 found={}
 for k,(path,branch,i) in where.items():
  p=lookup[k]
  review=[]
  for ref in p.get('review',[]):
   parent,anchor=ref.split('#')
   target=lookup[parent]
   title=next((t for key,t,_ in target['parts'] if key==anchor),None)
   assert title and parent in where and parent!=k,ref
   review.append([target['url']+'#'+anchor,title,target['name']])
  # Side trips never contribute minutes or progress to a route.
  links={}
  for kind in ('tutorial','lesson','case'):
   ids=[i for i in p['related'] if lookup[i]['kind']==kind]
   if kind=='case':
    ids=[q['id'] for q in catalog['cases'] if any(ref.split('#')[0]==k for ref,_ in q['ideas'])]+ids
   if ids:links[kind]=list(dict.fromkeys(ids))
  sims=[sim['id'] for t in simulations for sim in t['sims'] if any(l['id']==k for l in sim['lessons'])]
  if sims:links['sim']=sims
  briefs=[b.id for b in projects.related(k)]
  if briefs:links['project']=briefs
  if p['terms']:links['term']=p['terms']
  test=next((g for g in catalog['tests'] if k in g['parts']),None)
  if test:links['test']=[test['parts'][0]]
  found[k]={'links':links,'required':p.get('requires',[]),'review':review,'focused':before(k,where,lookup,True),'map':path['id'],'branch':branch['name'],'about':p['description'],'time':study(p),'before':before(k,where,lookup),'mins':p['study'] if p['kind']=='lesson' else 0,'next':[[to,'near' if kind=='lead' and where[to][0] is path else kind] for to,kind in choices(k,where)]}
 return {'maps':[{'id':p['id'],'name':p['name'],'pages':[k for b in p['branches'] for k in b['pages']]} for p in catalog['paths']],'trails':[{**{key:t[key] for key in ('id','name','about','find','home','pages','way','cases')},'level':level(t,lookup)} for t in trails(catalog,where).values()],'stops':found}

def answer_key(lesson,question):
 # The same number as hash() in tests.js, so a map can read which answers belong to a lesson.
 h=5381
 for c in lesson+question:h=(h*33&0xffffffff)^ord(c)
 digits='0123456789abcdefghijklmnopqrstuvwxyz'
 out=''
 while h:h,r=divmod(h,36);out=digits[r]+out
 return out or '0'
