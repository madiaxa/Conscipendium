"""Read src/content/tests/skills, which says what each test question measures.

A file such as src/content/tests/skills/calculus.txt belongs to one lesson. A line that begins with # names a skill,
and the lines below it describe the questions that measure it. DESIGN.md explains the format.
"""
import re
from pathlib import Path
import paths
folder=Path(__file__).resolve().parent.parent/'content/tests/skills'
reasons=('recall','explain','calculate','interpret','apply','design','judge')

def step(text,where):
 """A next step is a short text, with > lesson#section behind it if it leads somewhere else."""
 text,_,to=text.partition(' > ')
 if to:
  lesson,_,anchor=to.partition('#')
  assert lesson in where and (not anchor or anchor in where[lesson]),'No such section: '+to
 return [text,to]

def read(key,asks,where,choices):
 """Return the skills and the described questions of a lesson, and the questions that have no description yet."""
 file=folder/(key+'.txt')
 if not file.exists():return None,list(asks)
 skills,questions=[],{}
 for number,line in enumerate(file.read_text(encoding='utf8').splitlines(),1):
  if not line.strip():continue
  place='src/content/tests/skills/'+file.name+' line '+str(number)+': '
  parts=line.split('|')
  if line.startswith('# '):
   assert len(parts)==5,place+'a skill needs # id|name|section|step after a weak result|step after a strong result'
   slug,name,anchor,weak,strong=[p.strip() for p in [parts[0][2:],*parts[1:]]]
   assert re.fullmatch('[a-z][a-z0-9-]*',slug) and slug not in [s[0] for s in skills],place+'the id '+slug+' is not valid or stands twice'
   assert anchor in where[key],place+'the lesson has no section '+anchor
   assert name and weak and strong,place+'a skill needs a name and two next steps'
   try:skills.append([slug,name,anchor,step(weak,where),step(strong,where)])
   except AssertionError as e:raise AssertionError(place+str(e)) from None
   continue
  assert skills,place+'name a skill first'
  assert len(parts) in (4,5),place+'a question needs beginning|difficulty|reasoning|misconception, and may have a hint'
  start,level,reason,slip=parts[:4]
  hint=parts[4] if len(parts)>4 else ''
  found=[a for a in asks if a.startswith(start)]
  if len(found)>1:found=[a for a in found if a==start]
  assert len(found)==1,place+('no question begins' if not found else 'more than one question begins')+' with these words: '+start
  assert level in ('1','2','3'),place+'the difficulty is 1, 2 or 3'
  assert reason in reasons,place+'the reasoning is one of '+', '.join(reasons)
  assert slip.strip(),place+'name a likely misconception'
  if re.match('[1-9]=',slip):assert int(slip[0])<=choices.get(found[0],0),place+'there is no wrong answer number '+slip[0]
  code=paths.answer_key(key,found[0])
  assert code not in questions,place+'this question is described twice'
  questions[code]=[len(skills)-1,int(level),reason,slip.strip(),hint.strip()]
 return {'skills':skills,'questions':questions},[a for a in asks if paths.answer_key(key,a) not in questions]
