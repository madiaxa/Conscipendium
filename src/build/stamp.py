"""Record the current UTC time as the last update of one or more pages. Use the ids from catalog.json.

With --names first, record the text but keep the time. Use it only when a page changed because another page was renamed."""
import hashlib,json,sys
from pathlib import Path
from edition import now
root=Path(__file__).resolve().parent.parent
revisions=root/'meta/revisions.json'
page_root=root/'content'

def page_folder(k):
 for kind in ('lessons','tutorials','casestudies','glossary'):
  folder=page_root/kind/k
  if folder.is_dir():return folder
 return page_root/'lessons'/k

def fingerprint(k):
 """A short code for the text of a page. It is None for a page without a text file of its own."""
 folder=page_folder(k)
 text=folder/(k+'.txt')
 return hashlib.sha256(text.read_bytes().replace(b'\r\n',b'\n')).hexdigest()[:16] if text.is_file() else None

def recorded():
 return json.loads(revisions.read_text(encoding='utf8')) if revisions.is_file() else {}

def unstamped(entries):
 """The ids of pages whose text changed after the last stamp while the time stayed the same."""
 old=recorded()
 return [p['id'] for p in entries if p['id'] in old and old[p['id']]==[p['updated'],old[p['id']][1]] and old[p['id']][1]!=fingerprint(p['id'])]

def save(file,data,**form):
 temp=file.with_suffix('.json.tmp')
 temp.write_text(json.dumps(data,ensure_ascii=False,**form)+'\n',encoding='utf8')
 temp.replace(file)

if __name__=='__main__':
 file=root/'meta/catalog.json'
 catalog=json.loads(file.read_text(encoding='utf8'))
 entries={p['id']:p for kind in ('lessons','tutorials','cases','pages','glossary') for p in catalog[kind]}
 ids=sys.argv[1:]
 names=ids[:1]==['--names']
 if names:ids=ids[1:]
 unknown=[k for k in ids if k not in entries]
 if not ids or unknown:sys.exit('No page has the id '+', '.join(unknown) if unknown else 'Name at least one page, for example: python3 -B src/build/stamp.py weather')
 time=now()
 marks=recorded()
 if names:
  for k in ids:
   if fingerprint(k) and k in marks:marks[k][1]=fingerprint(k)
  save(revisions,dict(sorted(marks.items())),indent=0)
  print('Recorded the text of',len(ids),'pages. Their update times are unchanged.')
  sys.exit()
 for k in ids:
  entries[k]['updated']=time
  # The first stamp of a new page also records when it arrived, which orders the newest lessons.
  if k not in marks and entries[k]['created']==time[:10]:entries[k].setdefault('firstStamp',time)
  if fingerprint(k):marks[k]=[time,fingerprint(k)]
 save(file,catalog,indent=2)
 save(revisions,dict(sorted(marks.items())),indent=0)
 print('Last update of',', '.join(ids),'is now',time)
