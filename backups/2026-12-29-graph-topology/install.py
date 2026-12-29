"""Install one lesson of the graph theory and topology plan. Usage: python3 -B install.py SRC PARTS ID"""
import json,sys,re,shutil,os
from pathlib import Path
src,parts,k=Path(sys.argv[1]),Path(sys.argv[2]),sys.argv[3]
sys.path.insert(0,str(src))
import edition,paths
d=parts/k;meta=json.loads((d/'entry.json').read_text())
file=src/'catalog.json';c=json.loads(file.read_text())
new=not any(l['id']==k for l in c['lessons'])
for ext in('txt','js','svg'):shutil.copyfile(d/f'{k}.{ext}',src/f'{k}.{ext}')
shutil.copyfile(d/'skills.txt',src/'skills'/f'{k}.txt')
for n in('questions.txt','exercises.txt'):
 old=(src/n).read_text().splitlines()
 keep=[l for l in old if not l.startswith(k+'#')]
 t=src/(n+'.gt');t.write_text('\n'.join(keep+(d/n).read_text().strip().splitlines())+'\n');os.replace(t,src/n)
now=edition.now();e=meta['entry'];ids={p['id'] for x in('lessons','tutorials','cases','pages','glossary') for p in c[x]}|{k}
e['related']=[r for r in e['related'] if r in ids]
c=json.loads(file.read_text())
if new:
 c['lessons'].append({**e,'created':now[:10],'updated':now})
 m=next((p for p in c['paths'] if p['id']==meta['map']),None)
 if not m:m=dict(meta['newmap'],branches=[]);c['paths'].append(m)
 b=next((b for b in m['branches'] if b['id']==meta['branch']['id']),None)
 if b:b['pages'].append(k)
 else:m['branches'].append(dict(meta['branch'],pages=[k]))
 t=next((t for t in c['tests'] if t['name']==meta['test']),None)
 if t:t['parts'].append(k)
 else:c['tests'].append({'name':meta['test'],'parts':[k]})
 for p in c['lessons'][:-1]+c['tutorials']:
  if p['id'] in meta.get('backlinks',[]) and k not in p['related']:p['related'].append(k)
else:
 p=next(l for l in c['lessons'] if l['id']==k);p.update(e)
t=src/'catalog.json.gt';t.write_text(json.dumps(c,ensure_ascii=False,indent=2)+'\n');os.replace(t,file)
print('installed',k,'new' if new else 'again')
