"""Connect the lesson text, the map planner and the skills used in Tests."""
from html import escape
import re

def connect(catalog, places, pages, banks, simulations, question_parts):
 # A concept has one definition and many contexts. Keep the first use on each mapped page.
 index={k:dict(skills=[],concepts=[],sections={}) for k in places}
 urls={p['url']:k for k,p in pages.items() if k in places}
 titles={k:dict((a,t) for a,t,_ in pages[k]['parts']) for k in places}
 def link(k,a,url,label):
  assert a in titles[k],(k,a)
  items=index[k]['sections'].setdefault(a,[])
  if [url,label] not in items:items.append([url,label])
 for term in catalog['glossary']:
  for url,_ in term.get('mentions',[]):
   file,_,a=url.partition('#')
   if file in urls:
    k=urls[file]
    assert a in titles[k],url
    index[k]['concepts'].append([term['id'],a])
 for k in places:
  bank=banks.get(k)
  if bank:
   used={row[0] for row in bank['questions'].values()}
   for i,(slug,name,a,weak,strong) in enumerate(bank['skills']):
    if i not in used:continue
    index[k]['skills'].append([slug,name,a])
    link(k,a,'tests.html#practice/'+k+'/'+slug,'Practice · '+name)
  else:
   for a in titles[k]:
    if a in question_parts.get(k,()):
     link(k,a,'tests.html#practice/'+k+'/'+a,'Practice this section')
  for ref in pages[k].get('review',[]):
   parent,a=ref.split('#')
   link(parent,a,pages[k]['url'],'Apply · '+pages[k]['name'])
  for part in pages[k].get('chapters',[]):
   # The check question and its worked answer are optional, but they come together.
   assert len(part) in (3,5) and part[0] in titles[k] and all(part),(k,part[0])
   index[k].setdefault('chapters',[]).append(part)
 for case in catalog['cases']:
  for ref,why in case['ideas']:
   parent,_,a=ref.partition('#')
   if parent in places and a:link(parent,a,case['url'],'Case · '+case['name'])
 import projects
 for b in projects.briefs:
  for ref in b.references.split():
   k,a=ref.split('#')
   if k in places:link(k,a,'projects.html#'+b.id,'Project · '+b.name)
 for topic in simulations:
  for sim in topic['sims']:
   for target in sim['lessons']:
    k=target['id']
    if k in places and '#' in target['url']:
     link(k,target['url'].split('#')[1],'topics.html#'+sim['id'],'Try · '+sim['name'])
 return index

def insert(s,k,data,p):
 """Leave every original section and fragment intact. The outline also works without scripts."""
 rows=data.get('chapters',[])
 if rows:
  keys=[a for a,_,_ in p['parts']]
  starts=[keys.index(row[0]) for row in rows]
  assert starts==sorted(set(starts)),k
  outline='<nav class="chapterGuide" aria-label="Choose a chapter"><strong>Choose a chapter</strong><ol>'
  for i,(a,name,goal,*review) in enumerate(rows):
   outline+=f'<li><a href="#{a}">{escape(name)}</a><span>{escape(goal)}</span></li>'
   if not review:continue
   check,answer=review
   end=starts[i+1] if i+1<len(rows) else next((j for j,x in enumerate(keys) if j>starts[i] and x in ("sources","papers","transfer-review")) ,len(keys))
   target=keys[end-1]
   marker='<section id="'+target+'"'
   where=s.index('</section>',s.index(marker))
   below='<div class="chapterCheck" role="note"><strong>Check your understanding</strong> '+escape(check)+'<details><summary>Compare your reasoning</summary><p>'+escape(answer)+'</p></details>'
   if i+1<len(rows):below+=f' <a href="#{rows[i+1][0]}">Next · {escape(rows[i+1][1])} →</a>'
   s=s[:where]+below+'</div>'+s[where:]
  at=s.index('</p>',s.index('class="lead"'))+4
  s=s[:at]+outline+'</ol></nav>'+s[at:]
 def add(m):
  links=data['sections'].get(m[2],[])
  if not links:return m[0]
  nav='<nav class="studyLinks" aria-label="Practice and explore">' + ''.join('<a href="'+escape(url)+'">'+escape(name)+'</a>' for url,name in links)+'</nav>'
  return m[1]+nav+'</section>'
 return re.sub(r'(<section id="([^"]+)".*?)</section>',add,s,flags=re.S)
