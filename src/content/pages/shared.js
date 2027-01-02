'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const paths={
flask:'<path d="M8 3h8M10 3v6L3.5 19A1.35 1.35 0 0 0 4.7 21h14.6a1.35 1.35 0 0 0 1.2-2L14 9V3M7 14h10"/>',
steps:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 8h.1M7 12h.1M7 16h.1M11 8h6M11 12h6M11 16h4"/>',
gear:'<circle cx="12" cy="12" r="3.2"/><path d="m10 2-.6 2.6-1.8.8-2.4-1.2-2.5 3 1.5 2-.6 1.9-2.1 1 .8 3.8 2.7.2 1.1 1.5-.3 2.5 3.5 1.6 1.6-2h2.2l1.6 2 3.5-1.6-.3-2.5 1.1-1.5 2.7-.2.8-3.8-2.1-1-.6-1.9 1.5-2-2.5-3-2.4 1.2-1.8-.8L14 2Z"/>',
branch:'<path d="M6 18V8m0 9c0-6 12-1 12-9"/><circle cx="6" cy="5" r="2.5"/><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="20" r="2.5"/>',
shuffle:'<path d="M2 6h3c5 0 7 12 13 12h4m-4-4 4 4-4 4M2 18h3q2 0 4-3m6-8q1-1 3-1h4m-4-4 4 4-4 4"/>',
tools:'<path d="M3 17 17 3l4 4L7 21H3ZM14 6l4 4M3 21h18"/>',
quiz:'<path d="m2 6 2 2 4-5m-6 14 2 2 4-5m4-8h10m-10 11h10"/>',
info:'<circle cx="12" cy="12" r="9.2"/><path d="M12 11v6M12 7.2v.1"/>',
search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
case:'<path d="M4 4h11l5 5v11H4Z M15 4v5h5"/><circle cx="11" cy="13.5" r="3"/><path d="m13.3 15.8 2.5 2.4"/>',
book:'<path d="M12 6C9 4 5 4 2 4.8v15c3-.8 7-.8 10 1.2 3-2 7-2 10-1.2v-15C19 4 15 4 12 6Zm0 0v15"/>',
bookmark:'<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1Z"/>',
up:'<path d="m6 15 6-6 6 6"/>',left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',
moon:'<path d="M21 13a9 9 0 0 1-10-10 9.1 9.1 0 1 0 10 10Z"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
panel:'<rect x="2.5" y="4" width="19" height="16" rx="2"/><path d="M9 4v16"/>',
share:'<path d="M12 15V2m-5 5 5-5 5 5M5 10H4v10a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V10h-1"/>',
menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
news:'<path d="M4 10v4h4l9 5V5l-9 5Zm4 4 1.5 6M20.5 10v4"/>',
term:'<path d="M3 18 8 6h1l5 12M4.8 14h7.4"/><circle cx="18" cy="15" r="3"/><path d="M21 11.5V18"/>',
section:'<path d="M4 5h16M4 10h16M4 15h8"/><path d="m16 14 3.5 3-3.5 3"/>',
index:'<path d="M4 6h16"/><path d="M4 12h11"/><path d="M4 18h16"/>',
expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5"/>',
close:'<path d="m6 6 12 12M6 18 18 6"/>',
play:'<path d="M6 4v16l13-8Z" fill="currentColor"/>',
pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',
step:'<path d="M4 4v16l12-8ZM20 4v16"/>',
reset:'<path d="M3 4v6h6M3.4 10a8.5 8.5 0 1 1 .8 7"/>',
copy:'<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M15 5V3H3v12h2"/>',
download:'<path d="M12 3v12m-5-5 5 5 5-5M3 15v6h18v-6"/>'};
const icon=k=>'<svg aria-hidden="true" class="ico" viewBox="0 0 24 24">'+paths[k]+'</svg>';
$$('[data-icon]').forEach(e=>e.outerHTML=icon(e.dataset.icon));
const sections=$$('main section'), nav=$('#toc'), body=document.body;
// A label starts a part of the contents. Conscipendium's Exploration stands in a box with the titles of its papers.
function contentsPart(part){
 const label=part[0].dataset.group,papers=part[0].dataset.papers&&JSON.parse(part[0].dataset.papers)
 const links=part.map(e=>'<a href="#'+e.id+'">'+e.dataset.name+'</a>').join('')
 if(!papers)return (label?'<h4>'+label+'</h4>':'')+links
 const format={pdf:'PDF',lean:'Lean',py:'Python'}
 const list=papers.map(([title,file])=>'<li><a href="'+esc(file)+'">'+esc(title)+' <small>'+(format[file.split('.').pop()]||'File')+'</small></a></li>').join('')
 return '<div class="tocExploration" role="group" aria-labelledby="tocExploration"><h4 id="tocExploration">'+label+'</h4>'+links+(list?'<h5>Papers and files</h5><ul>'+list+'</ul>':'')+'</div>'
}
if(nav){
 const parts=[]
 sections.forEach(e=>{if(e.dataset.group||!parts.length)parts.push([]);parts.at(-1).push(e)})
 nav.innerHTML=parts.map(contentsPart).join('')
}
let current;
function sync(){
 const now=sections.filter(e=>e.getBoundingClientRect().top<135).pop()||sections[0];
 const full=document.documentElement.scrollHeight-innerHeight;
 const active=scrollY>=full-3?sections.at(-1):now;
 if(active!==current){
  current=active;
  $$('#toc a').forEach(a=>{let yes=a.hash==='#'+active.id;a.classList.toggle('current',yes);if(yes){a.setAttribute('aria-current','location');const aside=$('aside');if(a.offsetTop>aside.scrollTop+aside.clientHeight-48||a.offsetTop<aside.scrollTop)aside.scrollTop=active===sections[0]?0:a.offsetTop-aside.clientHeight/2}else a.removeAttribute('aria-current')})
 }
 $('#progress').style.width=(100*scrollY/Math.max(1,full))+'%';
}
addEventListener('scroll',sync,{passive:true});addEventListener('resize',sync);sync();
function range(el,id,label,min,max,step,val,fn,format=String){
 el.insertAdjacentHTML('beforeend','<label class="range" for="'+id+'"><span>'+label+'</span><output id="'+id+'Value">'+format(val)+'</output><input id="'+id+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'"></label>');
 const r=$('#'+id);r.oninput=()=>{$('#'+id+'Value').textContent=format(+r.value);fn(+r.value)};return r
}
function group(selector,fn){$$(selector+' button').forEach((b,i,ar)=>{b.setAttribute('aria-pressed',String(b.classList.contains('active')));b.onclick=()=>{ar.forEach(a=>{a.classList.toggle('active',a===b);a.setAttribute('aria-pressed',String(a===b))});fn(i,b.textContent)}})}
const sub=i=>'₀₁₂₃₄₅₆₇₈₉'[i],round=(n,d=3)=>Number(n).toFixed(d).replace('-','−');
const modal=$('#modal'),cache=location.portable?bookPreferences:{};
let storageUnavailable=false,clearingBrowserData=false
// Migrate old keys once, without overwriting a newer record or losing a value
// if the browser refuses a write. Leave unrelated origin data untouched.
function migrateConscipendiumData(storage){
 const keys=Array.from({length:storage.length},(_,index)=>storage.key(index))
 for(const key of keys){
  if(!key?.startsWith('cp-'))continue
  const destination='cscp-'+key.slice(3)
  const value=storage.getItem(key)
  if(value!==null&&storage.getItem(destination)===null)storage.setItem(destination,value)
  storage.removeItem(key)
 }
}
try{migrateConscipendiumData(localStorage)}catch{/* A failed copy leaves the old value available. */}
function pref(k,v){
 // Leaving a reset page must not save progress again from a pagehide handler.
 if(clearingBrowserData)return undefined
 if(v!==undefined)cache[k]=v
 if(storageUnavailable)return cache[k]
 try{
  if(v!==undefined)localStorage.setItem('cscp-'+k,v)
  const stored=localStorage.getItem('cscp-'+k)??localStorage.getItem('cp-'+k)
  if(stored===null)delete cache[k]
  else cache[k]=stored
  return stored??undefined
 }catch{storageUnavailable=true;return cache[k]}
}
// Remove only the application's records, including keys from older editions.
function eraseConscipendiumData(storage,memory){
 const keys=Array.from({length:storage.length},(_,index)=>storage.key(index))
 for(const key of keys)if(key?.startsWith('cscp-')||key?.startsWith('cp-'))storage.removeItem(key)
 for(const key of Object.keys(memory))delete memory[key]
 // Notify other open tabs without leaving a persistent reset record.
 storage.setItem('cscp-clear-signal',String(Date.now()))
 storage.removeItem('cscp-clear-signal')
}
function returnToWelcome(){
 clearingBrowserData=true
 for(const key of Object.keys(cache))delete cache[key]
 if(location.portable){
  window.location.hash='index.html/'
  window.location.reload()
 }else location.replace('index.html')
}
function clearBrowserData(){
 try{
  eraseConscipendiumData(localStorage,cache)
 }catch{
  for(const key of Object.keys(cache))delete cache[key]
  return false
 }
 returnToWelcome()
 return true
}
// Carry a reader's records from a lesson that became part of another one. The sections named here teach the same material.
for(const [old,now,parts] of [['compose','music'],['interactive','contribute',['outcome','learning','controls','feedback','access','pilot']],['messaging','internet',['local','receipt','sync','private','groups']]]){
 if(!(pref(old)==='yes'||pref(old+'-done')==='yes'||pref(old+'-seen')||pref('recent-page')===old||pref('recents')?.includes('"'+old+'"')))continue
 const list=k=>{try{const v=JSON.parse(pref(k));return Array.isArray(v)?v:[]}catch{return []}}
 if(pref(old)==='yes'){pref(now,'yes');pref(old,'no')}
 // Finishing a lesson that joined a longer one does not finish the longer one.
 if(pref(old+'-done')==='yes'){if(!parts)pref(now+'-done','yes');pref(old+'-done','no')}
 if(pref(old+'-seen')){
  pref(now+'-seen',JSON.stringify([...new Set([...list(now+'-seen'),...list(old+'-seen').filter(id=>!parts||parts.includes(id))])]))
  pref(old+'-seen','')
 }
 if(pref('recent-page')===old)pref('recent-page',now)
 if(list('recents').includes(old))pref('recents',JSON.stringify([...new Set(list('recents').map(id=>id===old?now:id))]))
}
// A consolidated lesson has different section IDs. Carry bookmarks and seen sections,
 // while leaving the original completion record intact as historical evidence.
const mergedLessons=__MERGED_LESSONS__;
for(const [old,merge] of Object.entries(mergedLessons)){
 const target=merge.target;
 const list=k=>{try{const value=JSON.parse(pref(k));return Array.isArray(value)?value:[]}catch{return []}};
 if(pref(old)==='yes'){pref(target,'yes');pref(old,'no')}
 const seen=list(old+'-seen').map(anchor=>merge.anchors[anchor]).filter(Boolean);
 if(seen.length)pref(target+'-seen',JSON.stringify([...new Set([...list(target+'-seen'),...seen])]));
 if(pref('recent-page')===old){
  pref('recent-page',target);
  const previous=pref(old+'-place');
  if(!pref(target+'-place'))pref(target+'-place',merge.anchors[previous]||merge.entry);
 }
 const recents=list('recents');
 if(recents.includes(old))pref('recents',JSON.stringify([...new Set(recents.map(id=>id===old?target:id))]));
}
// Saved personal paths and active routes use page IDs rather than URLs.
const mergedId=id=>Object.hasOwn(mergedLessons,id)?mergedLessons[id].target:id;
try{
 const personal=JSON.parse(pref('my-path')||'[]');
 if(Array.isArray(personal)&&personal.some(id=>Object.hasOwn(mergedLessons,id)))
  pref('my-path',JSON.stringify([...new Set(personal.map(mergedId))]));
 const route=JSON.parse(pref('learning-route-v1')||'null');
 if(route&&Array.isArray(route.ids)&&route.ids.some(id=>Object.hasOwn(mergedLessons,id))){
  const goal=mergedLessons[route.goal];
  route.goal=mergedId(route.goal);
  route.ids=[...new Set(route.ids.map(mergedId))].filter(id=>id!==route.goal).concat(route.goal);
  if(goal){
   route.focus=goal.anchors[route.focus]||goal.entry;
   route.achieved=false;
  }
  pref('learning-route-v1',JSON.stringify(route));
 }
}catch{/* Ignore invalid saved records without erasing them. */}
const media=q=>typeof matchMedia==='function'?matchMedia(q):{matches:false};
const darkOS=media('(prefers-color-scheme: dark)'),stillOS=media('(prefers-reduced-motion: reduce)');
if(!pref('reduce-motion')&&['yes','no','full'].includes(pref('motion'))) {
 pref('reduce-motion',pref('motion'));
 pref('motion','');
}
// The setting is yes, no or full. Full means that the reader wants motion here although the device asks for less.
const reduceMotion=()=>pref('reduce-motion')==='yes'||stillOS.matches&&pref('reduce-motion')!=='full';
function allowMotion(on){pref('reduce-motion',on?(stillOS.matches?'full':'no'):'yes');stylePage()}
const zoomLevel=()=>zoomFrom(pref);
// The logo in the header is drawn in the main color of the palette. The icon in the browser tab is redrawn to match.
function paintIcon(){
 const link=$('link[rel="icon"]'),mark=$('.brand svg');
 if(typeof getComputedStyle!=='function'||!link||!mark?.outerHTML)return;
 const color=getComputedStyle(body).getPropertyValue('--red').trim();
 link.href='data:image/svg+xml,'+encodeURIComponent(mark.outerHTML.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"').replace('currentColor',color))
}
function stylePage(){
 const dark=wearSettings(pref,{dark:darkOS.matches,still:stillOS.matches});
 const quick=$('.quickTheme');quick.innerHTML=icon(dark?'sun':'moon');
 quick.title=dark?'Use light theme':'Use dark theme';quick.setAttribute('aria-label',quick.title);
 paintIcon();syncSaved();
 if(!page)return;
 const saved=pref(page.key)==='yes',title=saved?'Remove from saved':page.kind==='term'?'Save entry':page.kind==='tutorial'?'Save tutorial':page.kind==='case'?'Save case study':page.kind==='page'?'Save page':'Save lesson';
 $('#mark').classList.toggle('saved',saved);$('#mark').title=title;$('#mark').setAttribute('aria-label',title);$('#bottomSave').textContent=title
}
stylePage();
let toastTimer;
function toast(s,label,fn){
 const box=$('#toast');
 clearTimeout(toastTimer);box.hidden=false;box.textContent=s;
 if(label){box.innerHTML=esc(s)+' <button type="button" id="toastAct">'+esc(label)+'</button>';$('#toastAct').onclick=()=>{box.hidden=true;fn()}}
 toastTimer=setTimeout(()=>box.hidden=true,label?6000:2600)
}
function openDialog(title,s,style=''){
 modal.className=style;
 modal.innerHTML='<div class="row"><h3 id="modalName">'+title+'</h3><button class="icon" aria-label="Close dialog" data-action="close">'+icon('close')+'</button></div>'+s;
 modal.setAttribute('aria-labelledby','modalName');modal.showModal()
}
modal.onclick=e=>{if(e.target===modal){const b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close()}if(e.target.closest('a'))modal.close()};
let copy=async(t,el)=>{try{await navigator.clipboard.writeText(t);return true}catch{if(el.select)el.select();else{const rg=document.createRange();rg.selectNodeContents(el);getSelection().removeAllRanges();getSelection().addRange(rg)}try{return document.execCommand('copy')}catch{return false}}};
// A change in another tab reaches this one.
addEventListener('storage',e=>{
 if(e.key==='cscp-clear-signal'){
  if(e.newValue!==null)returnToWelcome()
  return
 }
 if(!e.key){for(const key of Object.keys(cache))delete cache[key];stylePage()}
 else if(e.key.startsWith('cscp-')||e.key.startsWith('cp-')){
  if(e.newValue===null)delete cache[e.key.slice(e.key.startsWith('cscp-')?5:3)]
  stylePage()
 }
},typeof signal!=='undefined'&&signal instanceof AbortSignal?{signal}:{});
for(const m of [darkOS,stillOS])m.addEventListener?.('change',stylePage,typeof signal!=='undefined'&&signal instanceof AbortSignal?{signal}:{});
const destinations=library.filter(p=>p.kind==='lesson'||p.kind==='tutorial'||p.kind==='case');
function openRandom(){
 const previous=pref('recent-page'),pool=destinations.filter(p=>p.id!==previous);
 const target=pool[Math.floor(Math.random()*pool.length)];
 if(location.portable)window.location.hash=target.url+'/overview';
 else location.assign(target.url)
}
function recentPages(){try{return JSON.parse(pref('recents')||'[]').map(id=>destinations.find(p=>p.id===id)).filter(Boolean)}catch{return []}}
if(page&&destinations.includes(page)){
 pref('recent-page',page.id);
 pref('recents',JSON.stringify([page.id,...recentPages().map(p=>p.id).filter(id=>id!==page.id)].slice(0,12)))
}
// The featured lessons. The row scrolls by itself with a finger or the arrow keys. The buttons only scroll it further.
if(body.dataset.page==='index'&&$('#covers')?.addEventListener){
 const row=$('#covers'),slides=$$('#covers .slide'),marks=$$('#coverMarks button');
 let at=0;
 const place=()=>{
  at=Math.min(slides.length-1,Math.max(0,Math.round(row.scrollLeft/Math.max(1,row.clientWidth))));
  marks.forEach((b,i)=>i===at?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
  slides.forEach((slide,i)=>slide.classList.toggle('inView',i===at))
  $('#coverPlace').textContent=(at+1)+' of '+slides.length
 };
 const turn=i=>row.scrollTo({left:((i+slides.length)%slides.length)*row.clientWidth,behavior:reduceMotion()?'auto':'smooth'});
 marks.forEach((b,i)=>b.onclick=()=>turn(i));
 $('#coverBack').onclick=()=>turn(at-1);$('#coverNext').onclick=()=>turn(at+1);
 row.addEventListener('scroll',place,{passive:true});
 row.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)||e.altKey||e.metaKey||e.ctrlKey)return
  e.preventDefault()
  const target=e.key==='Home'?0:e.key==='End'?slides.length-1:(at+slides.length+(e.key==='ArrowRight'?1:-1))%slides.length
  if(e.target!==row)slides[target].focus({preventScroll:true})
  turn(target)
 })
 if(slides.length)place()
}
if(body.dataset.page==='index'){
 const last=destinations.find(p=>p.id===pref('recent-page'));
 if(last){
  const resume=$('#resumeRecent');
  resume.href=last.url;
  resume.innerHTML='<small>Continue where you left off</small>'+esc(last.name)+' →';resume.hidden=false
 }
 if(!location.portable){
  const redirect=()=>{const section=(location.hash||'').slice(1);if(['all','series','tutorials','cases','glossary','saved'].includes(section)||Object.hasOwn(subjects,section)||Object.hasOwn(movedSubjects,section))location.replace('lessons.html'+location.hash)};
  addEventListener('hashchange',redirect);
  if(location.hash)queueMicrotask(redirect)
 }
}
// Saved pages. A page keeps its own key, so a bookmark survives a new name or address.
function isSaved(p){return pref(p.key)==='yes'}
const keepButton=p=>'<button type="button" class="keep" data-keep="'+p.id+'">'+icon('bookmark')+'</button>';
function syncSaved(){
 const n=library.filter(isSaved).length,badge=$('#savedCount');
 if(badge){badge.textContent=n;badge.hidden=!n}
 $$('[data-keep]').forEach(b=>{
  const p=library.find(q=>q.id===b.dataset.keep),yes=isSaved(p);
  b.classList.toggle('saved',yes);b.setAttribute('aria-pressed',String(yes));
  b.title=yes?'Remove from saved':'Save for later';b.setAttribute('aria-label',(yes?'Remove from saved: ':'Save for later: ')+p.name)
 })
}
function toggleSave(p){
 const yes=!isSaved(p);
 pref(p.key,yes?'yes':'no');stylePage();redrawSaved?.();
 if(yes)toast('Saved in this browser.','View saved',()=>location.portable?window.location.hash='lessons.html/saved':location.assign('lessons.html#saved'));
 else toast('Removed from saved.','Undo',()=>{pref(p.key,'yes');stylePage();redrawSaved?.()})
}
// Petals fall once when the reader asks for them. With less motion there is only the message.
function celebrate(){
 toast('One hundred lessons. Thank you for being here!')
 if(reduceMotion()||$('#petals'))return
 const sky=document.createElement('canvas'),pen=sky.getContext('2d'),w=sky.width=innerWidth,h=sky.height=innerHeight,look=getComputedStyle(body)
 sky.id='petals';sky.setAttribute('aria-hidden','true');body.append(sky)
 const colors=['--red','--neg','--pos'].map(k=>look.getPropertyValue(k)).concat('#e9b04a')
 const petals=Array.from({length:Math.min(150,Math.round(w/8))},(_,i)=>({x:Math.random()*w,y:-30-Math.random()*h*.7,fall:h*(.45+.4*Math.random()),sway:18+34*Math.random(),turn:Math.random()*7,size:6+8*Math.random(),color:colors[i%4]}))
 let start
 const draw=now=>{
  start??=now
  const t=(now-start)/1000
  pen.clearRect(0,0,w,h);pen.globalAlpha=Math.min(1,Math.max(0,4.2-t))
  for(const p of petals){
   pen.save();pen.translate(p.x+p.sway*Math.sin(t*2+p.turn),p.y+p.fall*t);pen.rotate(p.turn+t*1.6);pen.fillStyle=p.color
   pen.beginPath();pen.ellipse(0,0,p.size*.42,p.size,0,0,7);pen.fill();pen.restore()
  }
  if(t<4.2)requestAnimationFrame(draw);else sky.remove()
 }
 requestAnimationFrame(draw)
}
const actions={
 search,
 contents:()=>{if(!page){actions.browse();return}body.classList.toggle(innerWidth>960?'contract':'opened');current=null;sync()},
 theme:toggleTheme,
 top:()=>{scrollTo({top:0,behavior:reduceMotion()?'auto':'smooth'});$('.brand').focus({preventScroll:true})},
 save:()=>toggleSave(page),
 saved:()=>{if(location.portable)window.location.hash='lessons.html/saved';else location.assign('lessons.html#saved')},
 browse:()=>openBrowse(body.dataset.page==='lessons'&&Object.hasOwn(subjects,location.hash.slice(1))?location.hash.slice(1):undefined),
 celebrate,
 close:()=>modal.close(),
 type:openSettings,settings:openSettings,random:openRandom,
 share:()=>{
 if(location.protocol==='file:'){openDialog('Share this page','<p>This is an offline copy. To share it, send the full website folder, including assets.</p>');return}
 openDialog('Share this section','<p>'+page.name+' · '+current.dataset.name+'</p><input readonly id="link" aria-label="Link to section"><p><button class="primary" id="copyLink">Copy link</button></p><small>Recipients need access to this site.</small>');
 const l=$('#link');l.value=location.origin+location.pathname+'#'+current.id;$('#copyLink').onclick=async()=>{$('#copyLink').textContent=await copy(l.value,l)?'Copied':'Link selected. Use your copy shortcut.'}
 },
 expand:()=>{let b=$('#visual').classList.toggle('big'),e=$('.expand');e.innerHTML=icon(b?'close':'expand');e.title=b?'Close expanded view':'Expand diagram';e.setAttribute('aria-label',e.title);$('article').inert=$('header').inert=$('aside').inert=$('.meta').inert=b}
};
document.addEventListener('click',e=>{
 let a=e.target.closest('[data-action]');
 // A button inside the panel of Browse and Search may open another dialog.
 if(a&&a.dataset.action==='settings'&&modal.open)modal.close();
 if(a)actions[a.dataset.action]();
 if(a&&a.dataset.action==='random'&&modal.open)modal.close();
 const keep=e.target.closest('[data-keep]');if(keep)toggleSave(library.find(p=>p.id===keep.dataset.keep));
 if(e.target.closest('a')||e.target.closest('.mobileExtras'))body.classList.remove('opened')
});
document.addEventListener('keydown',e=>{
 if(modal.open)return;
 if(e.key==='Escape'){if($('.hero.big'))actions.expand();else body.classList.remove('opened')}
 if((e.key==='/'||((e.ctrlKey||e.metaKey)&&e.key==='k'))&&!$('.hero.big')&&!e.target.matches('input,textarea')){e.preventDefault();search()}
});
addEventListener('load',sync);
// Pointing at the search control is a good sign that the text will be needed.
$('.finderBar .search')?.addEventListener?.('pointerenter',()=>loadText(),{once:true});
// The directory remains intact so clearing a query restores open subjects.
if(body.dataset.page==='index'&&$('#frontQuery')){
 const field=$('#frontQuery'),list=$('#frontResults'),clear=$('#frontClear')
 const refresh=()=>{
  const terms=searchWords(field.value||'')
  const hits=terms.length?titleMatches(field.value):[]
  $('#frontShelves').hidden=terms.length>0
  list.hidden=!hits.length
  clear.hidden=!field.value
  $('#frontCount').textContent=!terms.length?'':hits.length?hits.length+(hits.length===1?' result':' results'):'No matches. Try a shorter search.'
  list.innerHTML=hits.map(({p})=>'<li><a href="'+esc(p.url)+'"><span>'+esc(p.name)+'</span><small>'+esc(browseLabel(p))+'</small></a></li>').join('')
 }
 field.oninput=refresh
 clear.onclick=()=>{field.value='';refresh();field.focus()}
 field.onkeydown=e=>{if(e.key==='Escape'&&field.value){e.preventDefault();clear.onclick()}}
 $$('[data-directory]').forEach(b=>{b.hidden=false;b.onclick=()=>openBrowse(b.dataset.directory)})
 $('#frontSearch').hidden=false
 refresh()
}
let drawCategory,redrawSaved;
if(body.dataset.page==='lessons'){
 const readLimit=$('#maxRead'),order=$('#wordOrder'),shelf=$('.shelf'),cards=$$('.entry').filter(el=>el.dataset.order!==undefined)
 const reviewFilter = $('#reviewFilter')
 const reviewCards = {
  tutorials: $$('#tutorialList .entry'),
  cases: $$('#caseList .entry')
 }
 const matchesReview = el => !reviewFilter.value || el.dataset.review === reviewFilter.value
 const intro=$('.intro').textContent
 // The Saved view reuses the cards of the library. Terms and other pages get a small card of their own.
 const savedList=$('#savedList')
 const drawSaved=()=>{
  if(!savedList)return
  const kept=library.filter(isSaved),recent=recentPages().filter(p=>!kept.includes(p)).slice(0,6)
  const card=p=>{
   const own=$$('#lessonList .entry,#tutorialList .entry,#caseList .entry').find(el=>el.querySelector('a').getAttribute('href')===p.url)
   if(own)return '<div class="entry">'+own.innerHTML+'</div>'
   return '<div class="termCard">'+keepButton(p)+'<h2><a href="'+p.url+'">'+esc(p.name)+'</a></h2><p>'+(p.kind==='term'?'Glossary entry':'About this site')+' · '+esc(p.category)+'</p></div>'
  }
  const part=(title,list,box)=>list.length?'<h2 class="savedPart">'+title+'</h2><div class="'+box+'">'+list.map(card).join('')+'</div>':''
  savedList.innerHTML=(kept.length?'':'<div class="savedEmpty">'+icon('bookmark')+'<h2>Nothing saved yet</h2><p>Press the bookmark on any card, or at the top of any page, and it will wait for you here.</p><div class="startActions"><a class="primary" href="lessons.html">Find a lesson</a><button class="secondary" data-action="random">'+icon('shuffle')+'Surprise me</button></div></div>')+
   part('Lessons',kept.filter(p=>p.kind==='lesson'),'shelf')+part('Tutorials',kept.filter(p=>p.kind==='tutorial'),'shelf')+part('Case studies',kept.filter(p=>p.kind==='case'),'shelf')+part('Glossary and other pages',kept.filter(p=>p.kind==='term'||p.kind==='page'),'directories')+
   part('Opened recently',recent,'shelf')
  syncSaved()
 }
 redrawSaved=()=>{if(savedList&&!savedList.hidden)drawSaved()}
 const findLesson=$('#lessonFind')
 $$('#lessonList .entry,#tutorialList .entry,#caseList .entry').forEach(el=>{
  const url=el.querySelector('a').getAttribute('href')
  el.insertAdjacentHTML('afterbegin',keepButton(library.find(p=>p.url===url)))
 })
 syncSaved()
 drawCategory=()=>{
 const asked=location.hash?.slice(1)||'all',slug=Object.hasOwn(movedSubjects,asked)?movedSubjects[asked]:asked,active=Object.hasOwn(subjects,slug)?slug:'all'
 if(slug==='series'){location.replace('paths.html');return}
 const view=['tutorials','cases','glossary','saved'].includes(slug)?slug:'all'
 const title={all:'Lessons',tutorials:'Tutorials',cases:'Case Studies',glossary:'Glossary',saved:'Saved'}[view]
 document.title=(subjects[active]||title)+' · Conscipendium'
 $('h1').textContent=title
 $('.intro').textContent=view==='all'?intro:view==='tutorials'?'Lessons explain what something is and why it works. Tutorials take you through doing it, one step at a time.':view==='cases'?'A lesson teaches an idea. A case study follows one real event, machine or decision and shows that idea at work.':view==='saved'?'Everything you bookmark waits here, in this browser on this device.':'Explore a definition, work through an example and find the lessons that use it.'
 $$('.libraryTabs a').forEach(a=>a.dataset.view===view?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))
 $('#lessonList').hidden=view!=='all'
 $('#tutorialList').hidden=view!=='tutorials'
 $('#caseList').hidden=view!=='cases'
 $('#termList').hidden=view!=='glossary'
 savedList.hidden=view!=='saved'
 $('#reviewControls').hidden = view !== 'all' && !reviewCards[view]
 const reviewCount = $('#reviewCount')
 reviewCount.textContent = ''
 if (reviewCards[view]) {
  const items = reviewCards[view]
  for (const el of items) el.hidden = !matchesReview(el)
  const visible = items.filter(el => !el.hidden).length
  reviewCount.textContent = visible
   ? visible + ' of ' + items.length + ' ' + title.toLowerCase()
   : 'No matches. Choose another review status.'
 }
 if(view==='saved')drawSaved()
 if(view!=='all')return
 const n=Number(readLimit.value)
 let count=0
 const choices=$$('.subjects button'),chosen=choices.find(o=>o.dataset.topic===active)
 choices.forEach(o=>o.setAttribute('aria-pressed',String(o===chosen)))
 if(chosen)chosen.parentNode.scrollLeft=chosen.offsetLeft-chosen.parentNode.offsetLeft-20
 const sign=order.value==='asc'?1:order.value==='desc'?-1:0,other=order.value==='name'||order.value==='new'
 const compare=(a,b)=>order.value==='name'?a.dataset.name.localeCompare(b.dataset.name):order.value==='new'?b.dataset.updated.localeCompare(a.dataset.updated):sign*(a.dataset.words-b.dataset.words)
 const wanted=normalized(findLesson.value||'').split(' ').filter(Boolean)
 cards.sort((a,b)=>compare(a,b)||a.dataset.order-b.dataset.order)
 cards.forEach(el=>{
  el.hidden=!matchesReview(el)||(active!=='all'&&!el.dataset.topic.split(' ').includes(active))||(n>0&&+el.dataset.minutes>n)||!wanted.every(w=>el.dataset.find.includes(w))
  if(!el.hidden)count++
  shelf.appendChild(el)
 })
 $('#matchCount').textContent=count+' of '+cards.length+' lessons'
 $('#noLessons').hidden=count!==0
 $('#clearTime').hidden=active==='all'&&n===0&&sign===0&&!other&&!wanted.length&&!reviewFilter.value
 const guides=active==='all'?[]:library.filter(p=>p.kind==='tutorial'&&p.cats.includes(active))
 const cross=$('#subjectFormats')
 if(cross){
  const matching=titleMatches(findLesson.value||'')
  cross.innerHTML=Object.entries(kindNames).filter(([kind])=>kind!=='lesson').map(([kind,label])=>{
   const n=matching.filter(({p})=>p.kind===kind&&(active==='all'||p.cats.includes(active))).length
   return n?'<button type="button" data-format="'+kind+'">'+label+' <span>'+n+'</span></button>':''
  }).join('')
  cross.hidden=!cross.innerHTML
  cross.onclick=e=>{const b=e.target.closest('[data-format]');if(b)openBrowse(active,b.dataset.format,findLesson.value||'')}
 }
 $('#subjectGuides').hidden=!guides.length
 $('#subjectGuides').innerHTML=(guides.length===1?'Tutorial':'Tutorials')+' in this subject: '+guides.map(p=>'<a href="'+p.url+'">'+esc(p.name)+'</a>').join(' · ')
 }
 $$('.subjects button').forEach(b=>b.onclick=()=>{location.hash=b.dataset.topic;drawCategory()})
 reviewFilter.onchange=readLimit.onchange=order.onchange=findLesson.oninput=drawCategory
 $('#clearTime').onclick=()=>{reviewFilter.value='';findLesson.value='';readLimit.value='0';order.value='default';location.hash='all';drawCategory()}
 // The glossary filter looks at names and other forms of a term, not at whole entries.
 const terms=$$('.termCard'),findTerm=$('#termFind'),termSubject=$('#termSubject')
 const drawTerms=()=>{
  const words=String(findTerm.value||'').toLowerCase().replaceAll("'",'’').trim(),topic=termSubject.value||'all'
  let count=0
  terms.forEach(el=>{
   el.hidden=!el.dataset.find.includes(words)||(topic!=='all'&&!el.dataset.topic.split(' ').includes(topic))
   if(!el.hidden)count++
  })
  $('#termCount').textContent=count+' of '+terms.length+' entries'
  $('#noTerms').hidden=count!==0
 }
 findTerm.oninput=termSubject.onchange=drawTerms;drawTerms()
 addEventListener('hashchange',drawCategory);drawCategory()
}
function bank(id,labels,choose,first=0){
 const box=$(id)
 box.innerHTML=labels.map((s,i)=>'<button type="button" aria-pressed="'+(i===first)+'">'+esc(s)+'</button>').join('')
 const bs=$$(id+' button')
 bs.forEach((b,i)=>b.onclick=()=>{bs.forEach((button,k)=>button.setAttribute('aria-pressed',String(k===i)));choose(i)})
 if(first>=0)choose(first)
}
function sliders(id,rows,draw){
 const vals=rows.map(r=>r[4]),box=$(id)
 box.innerHTML=''
 rows.forEach(([name,lo,hi,step,val],i)=>range(box,id.slice(1)+'Param'+i,name,lo,hi,step,val,n=>{vals[i]=n;draw(...vals)}))
 draw(...vals)
}
function bars(labels,values){
 return labels.map((s,i)=>esc(s)+' · '+round(values[i],1)+'%<div class="scorebar"><i style="width:'+Math.min(100,Math.max(0,values[i]))+'%"></i></div>').join('')
}
function graph(id,series,bounds,xlabel,ylabel){
 const [x0,x1,y0,y1]=bounds,X=x=>66+505*(x-x0)/(x1-x0),Y=y=>294-238*(y-y0)/(y1-y0)
 const txt=(x,y,s,c='muted',a='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+a+'" font-size="16" fill="var(--'+c+')">'+esc(String(s))+'</text>'
 let g=txt(65,22,ylabel,'ink','start')+txt(315,343,xlabel,'ink')
 for(let i=0;i<=4;i++){
 const x=x0+(x1-x0)*i/4,y=y0+(y1-y0)*i/4
 g+='<path d="M66 '+Y(y)+'H571M'+X(x)+' 56V294" stroke="var(--line)"/>'+txt(57,Y(y)+5,round(y,2),'muted','end')+txt(X(x),316,round(x,2))
 }
 series.forEach(([name,pts,color],j)=>{
 g+=txt(318+j*145,22,name,color)+'<polyline points="'+pts.map(([x,y])=>X(x)+','+Y(y)).join(' ')+'" fill="none" stroke="var(--'+color+')" stroke-width="3" '+(j===1?'stroke-dasharray="8 4"':'')+'/>'
 })
 $(id).innerHTML=g
}

function practice(id,problems){
 const box=$(id)
 box.innerHTML=problems.map(([prompt,unit],i)=>'<div class="problem"><p>'+esc(prompt)+'</p><label class="pick">Answer in '+esc(unit)+' <input type="number" step="any" id="'+id.slice(1)+'Ans'+i+'"></label><button class="secondary" id="'+id.slice(1)+'Test'+i+'">Check answer</button><div class="guide" role="status" id="'+id.slice(1)+'Msg'+i+'"></div></div>').join('')
 problems.forEach(([,unit,answer,tolerance,hint,solution],i)=>{
  const field=$(id+'Ans'+i),msg=$(id+'Msg'+i)
  const test=()=>{
   const v=Number(field.value)
   msg.textContent=String(field.value).trim()===''||!Number.isFinite(v)?'Enter a finite number.':Math.abs(v-answer)<=tolerance?'Correct within rounding. '+solution:'Check your result. '+hint
  }
  field.onkeydown=e=>{if(e.key==='Enter')test()}
  field.oninput=()=>msg.textContent=''
  $(id+'Test'+i).onclick=test
 })
}

// Drawing pieces shared by the flight and space lessons.
const commas=n=>Math.round(n).toLocaleString('en-US').replace('-','−')
const svgSeg=(x,y,u,v,c='muted',w=2,dash='')=>'<path d="M'+x.toFixed(1)+' '+y.toFixed(1)+'L'+u.toFixed(1)+' '+v.toFixed(1)+'" fill="none" stroke="var(--'+c+')" stroke-width="'+w+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'
const svgTag=(x,y,s,c='ink',a='start')=>'<text x="'+(+x).toFixed(1)+'" y="'+(+y).toFixed(1)+'" font-size="16" text-anchor="'+a+'" fill="var(--'+c+')">'+esc(String(s))+'</text>'
function svgArrow(x,y,u,v,c='red',w=4){
 const d=Math.hypot(u-x,v-y)
 if(d<2)return ''
 const h=Math.min(12,d*.6),a=(u-x)/d,b=(v-y)/d,q=[u-a*h,v-b*h]
 return svgSeg(x,y,q[0],q[1],c,w)+'<path d="M'+u.toFixed(1)+' '+v.toFixed(1)+'L'+(q[0]-b*h*.55).toFixed(1)+' '+(q[1]+a*h*.55).toFixed(1)+'L'+(q[0]+b*h*.55).toFixed(1)+' '+(q[1]-a*h*.55).toFixed(1)+'Z" fill="var(--'+c+')"/>'
}
// Series are [name, points, color]. Marks are [x, y, label, color]. Use an SVG with viewBox 0 0 620 340.
function plotChart(id,series,[x0,x1,y0,y1],xlabel,ylabel,marks=[]){
 const X=x=>70+530*(x-x0)/(x1-x0),Y=y=>282-222*(y-y0)/(y1-y0),show=(v,span)=>span>=20?commas(v):round(v,span>=4?1:span>=.4?2:3)
 let g=svgTag(12,20,ylabel,'muted')+svgTag(600,334,xlabel,'muted','end'),at=600
 for(let i=0;i<=4;i++){
  const x=x0+(x1-x0)*i/4,y=y0+(y1-y0)*i/4
  g+=svgSeg(70,Y(y),600,Y(y),'line',1)+svgSeg(X(x),60,X(x),282,'line',1)+svgTag(62,Y(y)+5,show(y,y1-y0),'muted','end')+svgTag(X(x),304,show(x,x1-x0),'muted',i===4?'end':i?'middle':'start')
 }
 series.forEach(([name,pts,color],i)=>{
  let path='',down=false
  for(const [x,y] of pts){
   if(!Number.isFinite(y)||x<x0-1e-9||x>x1+1e-9||y>y1||y<y0){down=false;continue}
   path+=(down?'L':'M')+X(x).toFixed(1)+' '+Y(y).toFixed(1);down=true
  }
  g+='<path d="'+path+'" fill="none" stroke="var(--'+color+')" stroke-width="3" stroke-linejoin="round"'+(i%2?' stroke-dasharray="9 5"':'')+'/>'
 })
 for(const [name,,color] of series.slice().reverse())if(name){g+=svgTag(at,46,name,color,'end');at-=name.length*11.5+22}
 for(const [x,y,name,color] of marks)if(x>=x0&&x<=x1&&y>=y0&&y<=y1)g+='<circle cx="'+X(x).toFixed(1)+'" cy="'+Y(y).toFixed(1)+'" r="6" fill="var(--'+(color||'ink')+')"/>'+(name?svgTag(X(x)+(X(x)>430?-11:11),Y(y)-10,name,color||'ink',X(x)>430?'end':'start'):'')
 $(id).innerHTML=g
}

// One question after another, with an explanation for every choice. A row is [question, index of the right answer, explanation, own answers].
// The page needs elements with the id endings Ask, Pick, Read and Next. Rows without answers of their own share labels.
function askSeries(id,rows,labels,start,draw){
 let at=0
 const show=()=>{
  const [ask,right,why,own]=rows[at]
  $('#'+id+'Ask').textContent=(at+1)+' of '+rows.length+'. '+ask;$('#'+id+'Read').textContent=start
  if(draw)draw(at)
  bank('#'+id+'Pick',own||labels,i=>{$('#'+id+'Read').textContent=(i===right?'Yes. ':'Not quite. ')+why},-1)
 }
 $('#'+id+'Next').onclick=()=>{at=(at+1)%rows.length;show()}
 show()
}

// Tutorials. A setting changes every copy of its value, and ticks stay in this browser.
let syncSteps=()=>{}
function fill(key,value){$$('[data-fill="'+key+'"]').forEach(el=>el.textContent=value)}
function when(key,value){
 $$('[data-when]').forEach(el=>{const [name,list]=el.dataset.when.split(':');if(name===key)el.hidden=!list.split(',').includes(value)})
 syncSteps()
}
if(page&&page.kind==='tutorial'){
 const boxes=$$('[data-step]'),slot=page.key+'-steps'
 let ticked=[]
 try{ticked=JSON.parse(pref(slot)||'[]')}catch{}
 boxes.forEach(b=>{
  b.checked=ticked.includes(b.dataset.step)
  b.onchange=()=>{pref(slot,JSON.stringify(boxes.filter(o=>o.checked).map(o=>o.dataset.step)));syncSteps()}
 })
 syncSteps=()=>{
  const shown=boxes.filter(b=>!b.closest('[hidden]')),done=shown.filter(b=>b.checked),next=shown.find(b=>!b.checked)
  $('#stepCount').textContent=done.length===shown.length?'All '+shown.length+' steps done':done.length+' of '+shown.length+' steps done'
  $('#stepFill').style.width=100*done.length/Math.max(1,shown.length)+'%'
  const link=$('#stepNext')
  link.hidden=!next
  if(next){link.href='#step-'+next.dataset.step;link.textContent=done.length?'Continue at step '+(shown.indexOf(next)+1):'Go to step 1'}
  sections.forEach(el=>{
   const own=shown.filter(b=>el.contains(b))
   $('#toc a[href="#'+el.id+'"]')?.classList.toggle('allDone',own.length>0&&own.every(b=>b.checked))
  })
 }
 $('#stepClear').onclick=()=>{boxes.forEach(b=>b.checked=false);pref(slot,'[]');syncSteps()}
 syncSteps()
}
$$('figure.cmd [data-copy]').forEach(b=>b.onclick=async()=>{
  const code=b.closest('figure').querySelector('code')
  b.textContent=await copy(code.textContent,code)?'Copied':'Selected · use copy shortcut'
  setTimeout(()=>b.textContent='Copy',1800)
 })

