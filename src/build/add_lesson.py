"""Add a lesson file from the lesson generator to the site.

The file comes from the page Make a Conscipendium Lesson. This program first builds and checks
a temporary copy of the site with the lesson in it. It changes src only if that copy passes.
"""
import argparse,json,re,shutil,subprocess,sys,tempfile
from pathlib import Path
import edition,paths
src=Path(__file__).resolve().parent.parent
meta=src/'meta'

def stop(message):sys.exit('Nothing was changed. '+message)

def read_file(name):
 try:data=json.loads(Path(name).read_text(encoding='utf8'))
 except OSError:stop('The file '+name+' cannot be opened. Check the name and the folder.')
 except ValueError:stop(name+' is not a lesson file. Save it again from the generator.')
 if isinstance(data,dict) and data.get('format')=='conscipendium-draft':stop(name+' is a draft. Open it in the generator and correct what is marked “To fix.”')
 if not isinstance(data,dict) or data.get('format')!='conscipendium-lesson' or data.get('version')!=1:stop(name+' is not a lesson file of version 1.')
 entry,files,place=data.get('entry'),data.get('files'),data.get('place')
 wanted=('id','key','name','url','topic','cats','aliases','related','description')
 texts=lambda box,keys:isinstance(box,dict) and all(isinstance(box.get(k),str) for k in keys)
 rows=lambda box:isinstance(box,list) and all(isinstance(x,str) for x in box)
 if not texts(entry,[k for k in wanted if k not in ('cats','related')]) or not rows(entry.get('cats')) or not rows(entry.get('related')) or not texts(files,('txt','js','svg')) or not texts(place,('test','after','branch','why')) or not rows(data.get('questions')) or not rows(data.get('exercises')):stop('A part of the lesson file is missing. Save it again from the generator.')
 # Only the known fields go into the catalog.
 data['entry']={k:entry[k] for k in wanted}
 return data

def problems(data,catalog):
 entry,files=data['entry'],data['files']
 pages=[p for part in ('lessons','tutorials','cases','pages','glossary') for p in catalog[part]]
 slug=entry['id']
 if not re.fullmatch('[a-z][a-z0-9-]*',slug) or entry['key']!=slug or not re.fullmatch('[a-z][a-z0-9-]*[.]html',entry['url']):yield 'The short name or the address is not valid.'
 for field in ('id','key','url','name'):
  if entry[field] in {p[field] for p in pages}:yield 'The site already has a page with the '+field+' '+entry[field]+'.'
 if entry['url'] in catalog['movedPages'] or entry['url'] in ('index.html','lessons.html','tests.html','paths.html'):yield 'The address '+entry['url']+' is in use.'
 if slug in catalog['categories'] or slug in catalog.get('mergedLessons',{}) or slug in {p['id'] for p in catalog['paths']}:yield 'The short name '+slug+' belongs to a subject, a map or a merged lesson.'
 if any((src/'content'/kind/slug/(slug+'.'+ext)).exists() for kind in ('lessons','tutorials','casestudies') for ext in ('txt','js','svg','html','py','css','json')):yield 'A file called '+slug+' already exists in content.'
 for field in ('name','topic','aliases','description'):
  if not entry[field].strip() or any(c in entry[field] for c in '<>"&|\n'):yield 'The catalog field '+field+' is empty or has a character that is not allowed.'
 if not entry['cats'] or not set(entry['cats'])<=catalog['categories'].keys():yield 'Choose a subject from '+', '.join(catalog['categories'])+'.'
 if not set(entry['related'])<={p['id'] for p in pages}:yield 'A related page does not exist.'
 if re.search(r'<(script|style|iframe|object|embed|link|meta|foreignObject)\b|\son\w+\s*=|javascript:',files['txt']+files['svg'],re.I):yield 'The article and the drawing cannot contain scripts or embedded pages.'
 for line in data['questions']+data['exercises']:
  if not line.startswith(slug+'#') or '\n' in line:yield 'A question does not belong to this lesson: '+line[:60];break
 if len(data['questions'])+len(data['exercises'])<7:yield 'A lesson needs at least 7 questions of its own.'
 # The builder refuses a question that another lesson asks in the same words.
 used={line.split('|')[1] for line in (src/'content/tests/questions.txt').read_text(encoding='utf8').splitlines() if line.count('|')>1}
 for line in data['questions']:
  if line.count('|')>1 and line.split('|')[1] in used:yield 'Another lesson already asks “'+line.split('|')[1]+'” Change the wording.'

def amount(folder,key):
 """Count the questions of one lesson, whatever their kind."""
 tests=folder/'content/tests'
 lines=sum(line.startswith(key+'#') for name in ('questions.txt','exercises.txt') for line in (tests/name).read_text(encoding='utf8').splitlines())
 return lines+len(re.findall(r"(?m)^(?:dial|spot|tap|words|code|switches|piano|path|board|marks)\('"+re.escape(key)+'#',(folder/'content/pages/figures.js').read_text(encoding='utf8')))

def add(folder,data,stamp):
 """Write the lesson into a folder that has the same files as src. Return the size of its test."""
 entry,place,slug=data['entry'],data['place'],data['entry']['id']
 file=folder/'meta/catalog.json'
 catalog=json.loads(file.read_text(encoding='utf8'))
 catalog['lessons'].append({**entry,'reviewStatus':'preprint','created':stamp[:10],'updated':stamp})
 # The lesson gets a place on a map, a test and a link back from the page it is related to.
 if place['branch']:paths.place(catalog,slug,place['after'],place['branch'],place['why'])
 else:paths.place(catalog,slug,place['after'])
 if place['test']=='new':
  group={'name':entry['name'],'parts':[slug]}
  catalog['tests'].append(group)
 else:
  group=next((g for g in catalog['tests'] if g['name']==place['test']),None)
  if not group:stop('There is no test called '+place['test']+'. Choose another one in the generator.')
  group['parts'].append(slug)
 for p in catalog['lessons'][:-1]+catalog['tutorials']:
  if p['id'] in entry['related'] and slug not in p['related']:p['related'].append(slug)
 (folder/'content/lessons'/slug).mkdir(exist_ok=True)
 for ext,text in data['files'].items():
  if ext in ('txt','js','svg'):(folder/'content/lessons'/slug/(slug+'.'+ext)).write_text(text,encoding='utf8')
 for name,lines in (('questions.txt',data['questions']),('exercises.txt',data['exercises'])):
  if not lines:continue
  test_file=folder/'content/tests'/name
  old=test_file.read_text(encoding='utf8')
  test_file.write_text(old+('' if old.endswith('\n') or not old else '\n')+'\n'.join(lines)+'\n',encoding='utf8')
 file.write_text(json.dumps(catalog,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
 return group['name'],sum(amount(folder,k) for k in group['parts'])

def main():
 p=argparse.ArgumentParser(description='Add a lesson file from the lesson generator to the site.')
 p.add_argument('file',help='the file that the generator saved, such as horizon.lesson.json')
 p.add_argument('--try',dest='trial',action='store_true',help='build and check a temporary copy, and change nothing')
 args=p.parse_args()
 data=read_file(args.file)
 shared=('meta/catalog.json','content/tests/questions.txt','content/tests/exercises.txt')
 before={name:(src/name).read_bytes() for name in shared}
 found=list(problems(data,json.loads(before['meta/catalog.json'])))
 if found:stop('\n'.join(['Please correct this first.']+['- '+t for t in found]))
 slug,stamp=data['entry']['id'],edition.now()
 with tempfile.TemporaryDirectory() as place:
  copy=Path(place)/'src'
  # The trial needs the same guides and license as the live build.
  shutil.copytree(src.parent/'docs',copy.parent/'docs')
  shutil.copyfile(src.parent/'LICENSE', copy.parent/'LICENSE')
  shutil.copytree(src,copy,ignore=shutil.ignore_patterns('__pycache__','.DS_Store'))
  try:name,total=add(copy,data,stamp)
  except (AssertionError,KeyError,ValueError,StopIteration) as e:stop('The lesson has no place on the map yet. '+str(e))
  if data['place']['test']=='new' and total<60:stop('A test of its own needs at least 60 questions. This lesson has '+str(total)+'.')
  for step,script in (('Building','build/build.py'),('Checking','build/check.py')):
   print(step,'a temporary copy with',data['entry']['name'])
   run=subprocess.run([sys.executable,'-B',str(copy/script),*(['--draft'] if script.endswith('check.py') else [])],capture_output=True,text=True,encoding='utf8')
   if run.returncode:stop(script+' refused the lesson. Its last words were:\n'+'\n'.join((run.stderr or run.stdout).strip().splitlines()[-4:]))
  if args.trial:
   print('The copy passed. The test',name,'would have',total,'questions. Nothing was changed.')
   return
   if any((src/name).read_bytes()!=old for name,old in before.items()) or any((src/'content/lessons'/slug/(slug+'.'+ext)).exists() for ext in data['files']):stop('Somebody changed src in the meantime. Run the same command again.')
  (src/'content/lessons'/slug).mkdir(exist_ok=True)
  for part in [*('content/lessons/'+slug+'/'+slug+'.'+ext for ext in ('txt','js','svg')),'content/tests/questions.txt','content/tests/exercises.txt','meta/catalog.json']:
   # Write beside the old file and swap, so that a power cut never leaves half a file.
   temp=src/(part+'.tmp')
   temp.write_bytes((copy/part).read_bytes())
   temp.replace(src/part)
 print('Added',slug,'to src/content/lessons. The test',name,'now has',total,'questions.')
 print('Next: python3 -B src/build/build.py and then python3 -B src/build/check.py --draft. Without --draft the check also asks for everything that a published lesson needs.')
 print('Then write src/scope/'+slug+'.txt, which says what the lesson covers. DESIGN.md explains it under “The scope file.” List what is missing with: python3 -B src/build/quality.py '+slug)

if __name__=='__main__':main()
