"""Plan, start, check and add the lessons of a series. DESIGN.md explains it under "Plan a series of lessons".

python3 -B src/build/series.py                    what is written and what can be written next
python3 -B src/build/series.py brief negligence   everything a lesson has to cover
python3 -B src/build/series.py start negligence   write a draft folder in src/content/paths/drafts
python3 -B src/build/series.py check negligence   compare a draft or a finished lesson with the plan
python3 -B src/build/series.py add negligence     rehearse in a copy, then move a finished draft into the site and build it

With --from FOLDER, check and add read a draft kept outside this project.
"""
import html,json,os,re,shutil,subprocess,sys,tempfile,time
from pathlib import Path
root=Path(__file__).resolve().parent.parent
meta=root/'meta'
paths_content=root/'content/paths'
folder=paths_content
drafts=folder/'drafts'
LATER='TO WRITE'
CHOICES,ESSAYS,EACH=8,1,2

def load(name='californiabar'):
 plan=json.loads((folder/(name+'.json')).read_text(encoding='utf8'))
 ids=[l['id'] for l in plan['lessons']];groups={g['id'] for g in plan['groups']}
 assert len(set(ids))==len(ids) and len({l['url'] for l in plan['lessons']})==len(ids),name+' repeats a lesson'
 for i,l in enumerate(plan['lessons']):
  assert re.fullmatch('[a-z][a-z0-9-]*',l['id']) and l['group'] in groups,l['id']
  assert not l['name'].lower().startswith('how to'),l['id']+': leave "How to" out of the title'
  assert set(l['requires'])<={plan['opening'],*ids[:i]},l['id']+' requires a lesson that comes later'
  assert set(l['tests'])<=plan['tests'].keys() and l['nextgen'] in plan['nextgen'] and l['component'] in plan['component'],l['id']
  topics=[t['id'] for t in l['topics']]
  assert len(topics)>4 and len(set(topics))==len(topics),l['id']+' needs at least five topics with different ids'
 return plan

def exams(l):
 """The exams a lesson helps with. A lesson for the national exam also serves the years with a California paper."""
 now=set(l['tests'])&{'mbe','essay','pt','skill'};nation=l['nextgen']!='none'
 return [k for k,ok in (('gbx',now),('uniform',l['uniform']!='not tested'),('nextgen',nation),('component',nation or l['component'] in ('named','possible','likely'))) if ok]

def facts(plan,l):
 return [('Uniform Bar states until February 2028',l['uniform']),('California until February 2028',', '.join(plan['tests'][t] for t in l['tests']) or 'not a subject of its own'),('NextGen exam from July 2028',plan['nextgen'][l['nextgen']]),('California paper from July 2029',plan['component'][l['component']])]

def render(name,lookup):
 """The list of lessons for the opening page. A lesson gets its link as soon as the catalog has it."""
 plan=load(name);out='';number=0;esc=lambda s:html.escape(s,quote=False)
 for g in plan['groups']:
  out+='<h3 id="series-'+g['id']+'">'+esc(g['name'])+'</h3><p>'+esc(g['why'])+'</p>'
  for l in plan['lessons']:
   if l['group']!=g['id']:continue
   number+=1;ready=l['id'] in lookup
   out+='<details id="plan-'+l['id']+'" data-exams="'+' '.join(exams(l))+'"><summary><span>'+str(number)+'. '+esc(l['name'])+' <small>· '+('Ready' if ready else 'Planned')+'</small></span></summary>'
   if ready:out+='<p><a href="'+lookup[l['id']]['url']+'">Open '+esc(lookup[l['id']]['name'])+'</a></p>'
   out+='<p>'+esc(l['outcome'])+'</p><ul>'+''.join('<li><strong>'+esc(t['title'])+'.</strong> '+esc(t['cover'])+'</li>' for t in l['topics'])+'</ul>'
   out+='<p>'+' '.join(a+': '+esc(b)+'.' for a,b in facts(plan,l))+'</p></details>'
 return out

def questions(text,key):
 """The questions of one lesson, each with its section."""
 rows=[line.split('|') for line in text.splitlines() if line.split('#')[0]==key and '|' in line]
 return [(r[0].split('#')[1],r) for r in rows]

def problems(plan,l,article,choice,written,skills):
 bad=[]
 if LATER in article+skills or any(LATER in '|'.join(r) for t in (choice,written) for _,r in questions(t,l['id'])):bad.append('“'+LATER+'” is still in the text')
 found=set(re.findall(r'(?m)^# ([\w-]+)\|',article))
 bad+=['the section '+t['id']+' ('+t['title']+') is missing' for t in l['topics'] if t['id'] not in found]
 bad+=['the section '+k+' is missing' for k in ('transfer','sources') if k not in found]
 if not re.search(r'(?i)not legal advice',article):bad.append('the opening note must say that the page is not legal advice')
 if not re.search(r'Law checked on \d',article):bad.append('the opening note must say “Law checked on” with a date')
 if '<strong>In California</strong>' not in article:bad.append('no box marked “In California” compares the state with the general rule')
 if not re.search(r'class="lab[ "]',article):bad.append('there is no experiment')
 a=questions(choice,l['id']);b=questions(written,l['id']);every=[k for k,_ in a+b]
 if len(every)<l['questions']:bad.append(str(len(every))+' questions, and the plan asks for '+str(l['questions']))
 if len(a)<CHOICES:bad.append('fewer than '+str(CHOICES)+' multiple-choice questions')
 if any(len(r)!=7 for _,r in a):bad.append('a multiple-choice question without exactly four answers')
 if sum(r[1]=='write' for _,r in b)<ESSAYS:bad.append('no question with a written answer (kind write)')
 bad+=['fewer than '+str(EACH)+' questions on '+t['id'] for t in l['topics'] if every.count(t['id'])<EACH]
 if not skills.strip():bad.append('there is no skills file')
 return bad

def verify(catalog,name='californiabar'):
 """Used by check.py. A finished lesson must still cover what the plan promises."""
 plan=load(name);known={p['id'] for k in ('lessons','tutorials') for p in catalog[k]};out=[]
 assert plan['opening'] in known,name+' has no opening page'
 taken={v for k in ('lessons','tutorials','cases','pages','glossary') for p in catalog[k] for v in (p['id'],p['url'])}
 for l in plan['lessons']:
  if l['id'] in known:out+=[l['id']+': '+b for b in problems(plan,l,*site(l['id']))]
  else:assert not {l['id'],l['url']}&taken,'Another page already uses the id or address planned for '+l['id']
 return out

def read(path):return path.read_text(encoding='utf8') if path.is_file() else ''
def site(k):return read(root/'content/lessons'/k/(k+'.txt')),read(root/'content/tests/questions.txt'),read(root/'content/tests/exercises.txt'),read(root/'content/tests/skills'/(k+'.txt'))
def draft(k,d=None):
 d=d or drafts/k;compile_quiz(k,d)
 return tuple(read(d/n) for n in (k+'.txt','questions.txt','exercises.txt','skills.txt'))

def compile_quiz(k,d):
 """Turn quiz.txt into the three files of questions. DESIGN.md shows the format."""
 if not (d/'quiz.txt').is_file():return
 choice,written,skills=[],[],[];section=None
 for number,line in enumerate(read(d/'quiz.txt').splitlines(),1):
  if not line.strip():continue
  part=line.split('|');where='quiz.txt line '+str(number)+': '
  if line.startswith('# '):
   assert len(part)==5,where+'# id|name|section|after a weak result|after a strong result'
   section=part[2];skills.append(line);continue
  assert section and re.fullmatch('[1-3] [a-z]+',part[0]),where+'begin with a difficulty and a kind of reasoning, such as 2 apply'
  level,reason=part[0].split()
  if part[1] in ('fill','pick','order','match','sort','grid','write'):
   assert len(part)==6,where+'level|kind|question|body|reason|misconception'
   written.append('|'.join([k+'#'+section,*part[1:5]]));ask=part[2]
  else:
   assert len(part)==8,where+'level|question|right|wrong|wrong|wrong|reason|misconception'
   choice.append('|'.join([k+'#'+section,*part[1:7]]));ask=part[1]
  skills.append('|'.join([ask,level,reason,part[-1]]))
 for name,rows in (('questions.txt',choice),('exercises.txt',written),('skills.txt',skills)):(d/name).write_text('\n'.join(rows)+'\n',encoding='utf8')

def brief(plan,l):
 a=['# '+l['name'],'','**The reader can:** '+l['outcome'],'','**Requires:** '+(', '.join(l['requires']) or 'nothing'),'']
 a+=['- '+x+': '+y for x,y in facts(plan,l)]
 a+=['','**Topics, each a section with this id**','']+['- `'+t['id']+'` '+t['title']+': '+t['cover'] for t in l['topics']]
 a+=['','**General rules:** '+l['general'],'','**California:** '+l['california']+' Put each difference in a box marked In California.','','**Experiment to try first:** '+l['experiment'],'','**Transfer problem:** '+l['transfer'],'','**Open these before you write:** '+'; '.join(l['sources'])+'.']
 a+=['','**Questions:** at least '+str(l['questions'])+', '+str(EACH)+' or more on each topic, '+str(CHOICES)+' or more with four choices and '+str(ESSAYS)+' or more with a written answer. Write your own. Never copy an exam question.']
 return '\n'.join(a)

def start(plan,l):
 k=l['id'];d=drafts/k
 if d.exists() or any((root/'content'/kind/k/(k+'.txt')).exists() for kind in ('lessons','tutorials','casestudies')):sys.exit('This lesson already has a draft or a page.')
 d.mkdir(parents=True)
 t='<p class="lead">'+LATER+': a scene and a question.</p>\n<p class="note">'+LATER+': what the reader needs. Law checked on '+LATER+'. This is general information and not legal advice.</p>\n'
 for x in l['topics']:t+='# '+x['id']+'|'+x['title']+'\n'+LATER+': '+x['cover']+'\n'
 t+='<div class="lab pad"><h3>'+LATER+'</h3><p class="guide">'+l['experiment']+'</p><div id="'+k+'Try"></div><div class="valueBox" id="'+k+'Read" role="status"></div></div>\n'
 t+='# transfer|'+LATER+'\n? '+l['transfer']+'|'+LATER+'\n# sources|Sources\n'+''.join('~ s'+str(i)+'|'+LATER+': '+s+'\n' for i,s in enumerate(l['sources'],1))
 entry=dict(id=k,key=k,name=l['name'],url=l['url'],topic=next(g['name'] for g in plan['groups'] if g['id']==l['group']),cats=['society'],description=LATER,aliases='California bar exam law '+' '.join(x['title'] for x in l['topics']).lower(),related=[plan['opening'],*[r for r in l['requires'] if r!=plan['opening']]])
 for name,body in ((k+'.txt',t),(k+'.js',';(function(){\n})();\n'),(k+'.svg','<path d="M70 180V40L330 180Z" fill="var(--tint)" stroke="var(--red)" stroke-width="3"/>\n'),('quiz.txt',''),('entry.json',json.dumps(entry,ensure_ascii=False,indent=2)+'\n'),('brief.md',brief(plan,l)+'\n')):(d/name).write_text(body,encoding='utf8')
 print('Draft in',d)

def arrange(plan,catalog):
 """Place the finished lessons. Up to two share the branch of the opening page. From four pages on, the series has a map of its own."""
 known={p['id']:p for k in ('lessons','tutorials') for p in catalog[k]}
 ready=[l for l in plan['lessons'] if l['id'] in known];ours={plan['opening'],*[l['id'] for l in plan['lessons']]}
 for l in ready:known[l['id']]['requires']=[r for r in l['requires'] if r in known and r!=plan['opening']]
 home=next(b for m in catalog['paths'] for b in m['branches'] if plan['opening'] in b['pages'])
 if len(ready)<3:
  home['pages']=[plan['opening'],*[l['id'] for l in ready]]
  return
 leads=[k for k in home.get('leads',[]) if k not in ours]
 for m in catalog['paths']:m['branches']=[b for b in m['branches'] if not set(b['pages'])&ours]
 catalog['paths']=[m for m in catalog['paths'] if m['branches']]
 branches=[dict(id='license',name='The way to a license',why='Begin here to see every requirement and choose an exam.',pages=[plan['opening']],leads=leads)]
 last=plan['opening']
 for i,g in enumerate(plan['groups']):
  pages=[l['id'] for l in ready if l['group']==g['id']]
  if not pages:continue
  branches.append(dict(id=g['id'],name=g['name'],why=g['why'],after=last,pages=pages,leads=leads))
  if not i:last=pages[-1]
 catalog['paths'].append(dict(plan['map'],branches=branches))

def insert(plan,l,d):
 """Write a finished draft into this copy of the source."""
 k=l['id'];file=meta/'catalog.json';catalog=json.loads(file.read_text(encoding='utf8'))
 every=[p for x in ('lessons','tutorials','cases','pages','glossary') for p in catalog[x]]
 if any(k==p['id'] or l['url']==p['url'] for p in every):sys.exit('The site already has this page.')
 bad=problems(plan,l,*draft(k,d));entry=json.loads(read(d/'entry.json'))
 if LATER in json.dumps(entry):bad.append('entry.json is not finished')
 if bad:sys.exit('Not added.\n- '+'\n- '.join(bad))
 import edition
 now=edition.now();names={p['id'] for p in every}
 entry.update(name=l['name'],url=l['url'],created=now[:10],updated=now,related=[r for r in entry['related'] if r in names])
 (root/'content/lessons'/k).mkdir(exist_ok=True)
 for ext in ('txt','js','svg'):(root/'content/lessons'/k/(k+'.'+ext)).write_text(read(d/(k+'.'+ext)),encoding='utf8')
 (root/'content/tests/skills'/(k+'.txt')).write_text(read(d/'skills.txt'),encoding='utf8')
 # The shared files are read again at the last moment, because several authors add lessons.
 for n in ('questions.txt','exercises.txt'):
  old=root/'content/tests'/n;temp=old.with_suffix('.txt.tmp');temp.write_text(read(old).rstrip('\n')+'\n'+read(d/n).strip('\n')+'\n',encoding='utf8');temp.replace(old)
 catalog=json.loads(file.read_text(encoding='utf8'));catalog['lessons'].append(entry);arrange(plan,catalog)
 test=next(g['test'] for g in plan['groups'] if g['id']==l['group'])
 row=next((t for t in catalog['tests'] if t['name']==test),None)
 if row:row['parts'].append(k)
 else:catalog['tests'].append({'name':test,'parts':[k]})
 temp=file.with_suffix('.json.tmp');temp.write_text(json.dumps(catalog,ensure_ascii=False,indent=2)+'\n',encoding='utf8');temp.replace(file)

def finish(src,l,opening):
 """Stamp, build and check. Return what check.py says about this lesson."""
 run=lambda *a:subprocess.run([sys.executable,'-B',str(src/'build'/a[0]),*a[1:]],capture_output=True,text=True)
 for step in (('stamp.py',l['id'],opening),('build.py',),('check.py',)):
  r=run(*step)
  if r.returncode:sys.exit(step[0]+' stopped in '+str(src)+'\n'+(r.stdout+r.stderr)[-1500:])
 return [x for x in r.stdout.splitlines() if re.search(r'\b'+l['id']+r'\b',x)]

def add(plan,l,d):
 k=l['id']
 if not d.is_dir():sys.exit('No draft in '+str(d))
 folder.mkdir(exist_ok=True)
 # One author at a time. Renaming a file is a single step, even on a shared drive.
 free,busy=folder/'lock.free',folder/'lock.busy'
 if not free.exists() and not busy.exists():free.write_text('')
 for wait in range(60):
  try:free.rename(busy);os.utime(busy);break
  except FileNotFoundError:
   if busy.exists() and time.time()-busy.stat().st_mtime>600:os.utime(busy);break
   time.sleep(2)
 else:sys.exit('Another author is adding a lesson. Try again in a few minutes.')
 try:
  with tempfile.TemporaryDirectory() as t:
   copy=Path(t)/'src';shutil.copytree(root,copy,ignore=shutil.ignore_patterns('drafts','__pycache__'))
   shutil.copytree(root.parent/'docs',Path(t)/'docs')
   if (root.parent/'LICENSE').is_file():shutil.copy(root.parent/'LICENSE',t)
   r=subprocess.run([sys.executable,'-B',str(copy/'build/series.py'),'insert',k,'--from',str(d)],capture_output=True,text=True)
   if r.returncode:sys.exit((r.stdout+r.stderr).strip())
   notes=finish(copy,l,plan['opening'])
  if notes:print('check.py says:\n'+'\n'.join(notes))
  insert(plan,l,d);finish(root,l,plan['opening'])
 finally:busy.replace(free)
 print('Added, stamped, built and checked:',k)

def main(args):
 plan=load();by={l['id']:l for l in plan['lessons']}
 if not args:
  catalog=json.loads(read(meta/'catalog.json'));known={p['id'] for k in ('lessons','tutorials') for p in catalog[k]}
  for l in plan['lessons']:
   state='written' if l['id'] in known else 'draft' if (drafts/l['id']).is_dir() else 'next' if set(l['requires'])<=known else 'waits for '+', '.join(r for r in l['requires'] if r not in known)
   print(f"{l['id']:20}{l['name']:48}{state}")
  return
 place=None
 if len(args)==4 and args[2]=='--from':place=Path(args[3]).resolve();args=args[:2]
 if len(args)!=2 or args[0] not in ('brief','start','check','add','insert') or args[1] not in by:sys.exit(__doc__)
 job,l=args[0],by[args[1]]
 if job=='brief':print(brief(plan,l))
 elif job=='start':start(plan,l)
 elif job=='add':add(plan,l,place or drafts/l['id'])
 elif job=='insert':insert(plan,l,place or drafts/l['id'])
 else:
  bad=problems(plan,l,*(draft(l['id'],place) if place or (drafts/l['id']).is_dir() else site(l['id'])))
  if bad:sys.exit('- '+'\n- '.join(bad))
  print('Covers the plan.')

if __name__=='__main__':main(sys.argv[1:])
