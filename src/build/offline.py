"""Create the optional portable book from the linked website."""
from pathlib import Path
from base64 import b64encode
import re,json
from build import out,src,read,assets,labdir

def encode(value):
 return json.dumps(value,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
def data(name,mime):
 return 'data:'+mime+';base64,'+b64encode((assets/name).read_bytes()).decode()
def inline(s):
 return s.replace('assets/mark.svg',data('mark.svg','image/svg+xml'))
def scoped(js):
 return js.replace('document.addEventListener(', 'docOn(').replace('window.addEventListener(', 'addEventListener(')
home=(out/'index.html').read_text()
head=inline(home.split('<link rel="stylesheet"')[0])
head+='<style>'+(assets/'style.css').read_text(encoding='utf8')+'\n'+read('tests.css')+'\n'+read('paths.css')+'\n'+read('directory.css')+'\n'+read('deep.css')+'</style></head>'
sheets={}
catalog_data=json.loads((src/'meta/catalog.json').read_text(encoding='utf8'))
moved=catalog_data['movedPages']
merged={row['url']:row for row in catalog_data.get('mergedLessons',{}).values()}
for f in sorted(out.glob('*.html')):
 if f.name in moved:continue
 sheets[f.name]=inline(f.read_text().split('<body data-page="',1)[1].split('">',1)[1].split('</body>')[0].replace('<script src="assets/theme.js"></script>',''))
# A forecast can appear both as a thumbnail and as a link to the original.
# Store the bytes once, even when several pages cite the same record.
formats={'.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.gif':'image/gif','.webp':'image/webp'}
images={}
for sheet in sheets.values():
 for name in re.findall(r'(?:src|href)="(assets/images/[a-z0-9._-]+)"',sheet):
  if name not in images:images[name]=data(name[7:],formats[Path(name).suffix])
code='const bookImages='+encode(images)+';\n'
code+='\n'.join((assets/f).read_text() for f in ('catalog.js','questions.js','search.js','answers.js','chessboard.js'))
code+='const sheets='+encode(sheets)+',movedPages='+encode(moved)+',mergedRoutes='+encode(merged)+';\n'+read('offline.js')+"""
function mount(page,location,signal){
 const isTest=activeSheet==='tests.html'
 const addEventListener=(t,fn,opt={})=>window.addEventListener(t,fn,{...opt,signal})
 const docOn=(t,fn,opt={})=>document.addEventListener(t,fn,{...opt,signal})
"""
code+=scoped((assets/'shared.js').read_text().split('\n',2)[2])
code += "\nif (activeSheet === 'projects.html') {\n" + read('projects.js') + "\n}\n"
code+='\n'+scoped((assets/'paths.js').read_text())
code+="\nsignal.addEventListener('abort',()=>clearTimeout(toastTimer));\nif(isTest){\n"+read('figures.js')+"\n"+read('tests.js')+"\nreturn {sync}}\nif(!page)return {sync,category:drawCategory};\nswitch(page.id){\n"
extra={'neural':"halt();clearTimeout(timer);observer?.disconnect();URL.revokeObjectURL($('#download').href)",'music':'stop();audio?.close?.()','xen':'mute();context?.close?.()'}
shared_labs = {
    page['id']: page.get('labScripts', [])
    for page in catalog_data['lessons']
}
for f in sorted(labdir.glob('*.js')):
 name=f.stem
 js=scoped(f.read_text())
 for companion in shared_labs.get(name, []):
  js += '\n' + scoped((labdir / (companion + '.js')).read_text(encoding='utf8'))
 if name.startswith('term-'):
  js = read('terms/kit.js') + '\n' + js
 if name=='neural':
  js=js.replace('if(window.ResizeObserver)new ResizeObserver(drawNet).observe(net);','let observer;if(window.ResizeObserver){observer=new ResizeObserver(drawNet);observer.observe(net)}')
 if name in ('about','communication','mind','animation','sound','attention','aircraft','moon','flows','reuse','flute','engine','speaker'):
  js,count=re.subn(r"addEventListener\('pagehide',(\w+)\)",r"addEventListener('pagehide',\1);signal.addEventListener('abort',\1)",js)
  assert count==1,name
 if name=='contribute':
  js=js.replace('assets/DESIGN.md',data('DESIGN.md','text/markdown')).replace('assets/STYLE.md',data('STYLE.md','text/markdown')).replace('assets/style.css',data('style.css','text/css'))
 code+='case '+encode(name)+':{\n'+js+'\n'
 if name in extra:code+="signal.addEventListener('abort',()=>{"+extra[name]+"});\n"
 code+='break;\n}\n'
code+='}\nreturn {sync};\n}\nroutePage();'
assert '</script>' not in code
(src.parent/'Conscipendium.html').write_text(head+'<body><noscript>Enable JavaScript to navigate the portable edition.</noscript><script>\n'+code+'\n</script></body></html>',encoding='utf8')
