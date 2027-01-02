const bookPreferences={};
let activeSheet='',session,controller;
function decodeRoute(){
 const [name,originalAnchor='']=window.location.hash.slice(1).split('/'),path=Object.hasOwn(movedPages,name)?movedPages[name]:name;
 const merged=typeof mergedRoutes!=='undefined'?mergedRoutes[name]:null;
 const anchor=merged?(originalAnchor?(merged.anchors[originalAnchor]||originalAnchor):merged.entry):originalAnchor;
 if(path==='index.html'&&anchor==='series')return {path:'paths.html',anchor:''}
 if(path==='index.html'&&anchor&&anchor!=='overview')return {path:'lessons.html',anchor}
 if(path==='lessons.html'&&anchor==='series')return {path:'paths.html',anchor:''}
 return {path:Object.hasOwn(sheets,path)?path:'index.html',anchor}
}
const locationInBook={
 get portable(){return true},
 get hash(){return '#'+decodeRoute().anchor},
 set hash(v){window.location.hash=activeSheet+'/'+v.replace(/^#/,'')},
 protocol:'file:'
};
function routePage(){
 const {path,anchor}=decodeRoute();
 const selectedPage=library.find(p=>p.url===path);
 if(path!==activeSheet){
  controller?.abort();
  controller=new AbortController();
  activeSheet=path;
  document.body.className='';document.body.dataset.page=selectedPage?.id||(path==='tests.html'?'tests':path==='lessons.html'?'lessons':path==='paths.html'?'paths':'index');
  // Use one local URL for both the inline image and the full-size view.
  let sheet=sheets[path];
  for(const [name,source] of Object.entries(bookImages)){
   if(!sheet.includes(name))continue;
   const [header,encoded]=source.split(',');
   const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
   const url=URL.createObjectURL(new Blob([bytes],{type:header.slice(5,-7)}));
   controller.signal.addEventListener('abort',()=>URL.revokeObjectURL(url),{once:true});
   sheet=sheet.replaceAll('"'+name+'"','"'+url+'"');
  }
  document.body.innerHTML=sheet;
  document.title=(selectedPage?.name||(path==='tests.html'?'Tests':path==='lessons.html'?'Lesson library':path==='paths.html'?'Lesson Paths':'Welcome'))+' · Conscipendium';
  document.head.querySelectorAll('meta[name="dateCreated"],meta[name="dateModified"]').forEach(el=>el.remove())
  if(selectedPage)for(const [name,key] of [['dateCreated','created'],['dateModified','updated']]){
   const meta=document.createElement('meta')
   meta.name=name
   meta.content=selectedPage[key]
   document.head.appendChild(meta)
  }
  session=mount(selectedPage,locationInBook,controller.signal);
 }
 if(path==='lessons.html')session.category();
 const target=anchor&&document.getElementById(anchor);
 if(target&&selectedPage)target.scrollIntoView({block:'start'});else if(path!=='tests.html'||!anchor)window.scrollTo(0,0);
 session.sync()
}
window.addEventListener('hashchange',routePage);
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href]');if(!link||link.hasAttribute('download'))return;
 const href=link.getAttribute('href'),[name,anchor='']=href.split('#');
 if(!Object.hasOwn(sheets,name||activeSheet))return;
 e.preventDefault();
 const next='#'+(name||activeSheet)+'/'+anchor;
 if(next===location.hash)routePage();else window.location.hash=next
});
