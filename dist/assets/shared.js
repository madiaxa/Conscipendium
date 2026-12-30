'use strict';
const page=library.find(entry=>entry.id===document.body.dataset.page),isTest=document.body.dataset.page==='tests';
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
left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',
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
if(nav)nav.innerHTML=sections.map(e=>(e.dataset.group?'<h4>'+e.dataset.group+'</h4>':'')+'<a href="#'+e.id+'">'+e.dataset.name+'</a>').join('');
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
function pref(k,v){
 if(v!==undefined)cache[k]=v;
 try{if(v!==undefined)localStorage.setItem('cp-'+k,v);return localStorage.getItem('cp-'+k)}catch{return cache[k]}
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
const appearance={theme:'light',palette:'classic',font:'Original',zoom:'100',width:'Normal',spacing:'no',contrast:'no',links:'no',motion:'no'};
const media=q=>typeof matchMedia==='function'?matchMedia(q):{matches:false};
const darkOS=media('(prefers-color-scheme: dark)'),stillOS=media('(prefers-reduced-motion: reduce)');
// The setting is yes, no or full. Full means that the reader wants motion here although the device asks for less.
const reduceMotion=()=>pref('motion')==='yes'||stillOS.matches&&pref('motion')!=='full';
function allowMotion(on){pref('motion',on?(stillOS.matches?'full':'no'):'yes');stylePage()}
const zoomLevel=()=>Math.min(175,Math.max(90,Number(pref('zoom'))||Math.round(Number(pref('size')||1.13)/1.13*100)||100));
// The logo in the header is drawn in the main color of the palette. The icon in the browser tab is redrawn to match.
function paintIcon(){
 const link=$('link[rel="icon"]'),mark=$('.brand svg');
 if(typeof getComputedStyle!=='function'||!link||!mark?.outerHTML)return;
 const color=getComputedStyle(body).getPropertyValue('--red').trim();
 link.href='data:image/svg+xml,'+encodeURIComponent(mark.outerHTML.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"').replace('currentColor',color))
}
function stylePage(){
 const dark=pref('theme')==='system'?darkOS.matches:pref('theme')==='dark';
 body.classList.toggle('dark',dark);
 $('.quickTheme').innerHTML=icon(dark?'sun':'moon');
 body.dataset.palette=pref('palette')||'classic';
 body.dataset.font=pref('font')||'Original';
 body.dataset.width=pref('width')||'Normal';
 for(const key of ['contrast','links','spacing'])body.classList.toggle('extra-'+key,pref(key)==='yes');
 body.classList.toggle('lessMotion',reduceMotion());
 body.classList.toggle('moving',!reduceMotion());
 body.classList.toggle('largeText',zoomLevel()>=130);
 document.documentElement.style?.setProperty('font-size',zoomLevel()+'%');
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
function openSettings(){
 const value=k=>pref(k)||appearance[k];
 const select=(key,title,choices)=>'<label>'+title+'<select id="opt-'+key+'">'+Object.entries(choices).map(([v,label])=>'<option value="'+v+'"'+(value(key)===v?' selected':'')+'>'+label+'</option>').join('')+'</select></label>';
 const toggles={contrast:'Higher contrast',links:'Underline links',spacing:'More text spacing',motion:'Reduce motion'};
 openDialog('Settings','<div id="options">'+
  select('theme','Appearance',{light:'Light',dark:'Dark',system:'Use device setting'})+
  select('palette','Color palette',{classic:'Classic · Red',sea:'Ocean · Blue',forest:'Forest · Green',plum:'Plum · Purple',sand:'Parchment · Sepia'})+
  select('font','Typeface',{'Original':'Original','Sans serif':'Sans serif',Serif:'Serif',Verdana:'Verdana',Mono:'Monospace'})+
  select('width','Reading width',{Normal:'Standard',Narrow:'Narrow',Wide:'Wide'})+
  '<label class="zoomRow">Text size <output id="zoomValue" for="opt-zoom">'+zoomLevel()+'%</output><input type="range" min="90" max="175" step="1" id="opt-zoom" value="'+zoomLevel()+'"></label>'+
  Object.entries(toggles).map(([k,v])=>'<label class="toggleRow"><input type="checkbox" id="opt-'+k+'" '+((k==='motion'?reduceMotion():value(k)==='yes')?'checked':'')+'>'+v+'</label>').join('')+
  '</div><p class="prefsNote">'+(stillOS.matches?'Your device has reduced motion turned on. Clear “Reduce motion” to let this site move anyway. ':'')+'Changes apply immediately. Settings stay in this browser when local storage is available.</p><div class="prefButtons"><button class="secondary" id="resetAppearance">Restore defaults</button><button class="primary" data-action="close">Done</button></div>');
 for(const key of Object.keys(appearance)){
  const control=$('#opt-'+key);
  control.oninput=()=>{
   if(key==='motion'){allowMotion(!control.checked);return}
   pref(key,key in toggles?(control.checked?'yes':'no'):control.value);
   if(key==='zoom')$('#zoomValue').textContent=zoomLevel()+'%';
   stylePage()
  }
 }
 $('#resetAppearance').onclick=()=>{
  for(const [key,v] of Object.entries(appearance)){
   pref(key,v);
   const control=$('#opt-'+key);
   if(key in toggles)control.checked=key==='motion'&&reduceMotion();else control.value=v
  }
  $('#zoomValue').textContent='100%';stylePage()
 }
}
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
const kindNames={lesson:'Lessons',tutorial:'Tutorials',case:'Case studies',sim:'Simulations',project:'Projects',test:'Tests',term:'Glossary'};
const kindLabels={lesson:'Lesson',tutorial:'Tutorial',case:'Case study',sim:'Simulation',project:'Project',test:'Test',term:'Glossary',page:'About this site'};
const browseLabel=p=>[kindLabels[p.kind],p.reviewStatus?.replace(/^./,c=>c.toUpperCase()),p.category||subjects[p.cats[0]],p.kind==='sim'?'':p.time||p.length.split(' · ')[0].replace(' read','')].filter(Boolean).join(' · ');
const fileName=p=>normalized(p.name).replace(/^(the|an?) /,'');
// Browse and Search open the same panel. An empty field shows ways in, a subject or a format lists its titles from A to Z, and words search titles and the text of every page.
const partIcons={lesson:'book',tutorial:'tools',case:'case',sim:'play',project:'tools',test:'quiz',term:'term',section:'section',page:'info'};
function openBrowse(subject='start',format='all',query='',typing=false){
 const shelves=[['start','Start'],['all','All subjects'],...Object.entries(subjects).sort((a,b)=>(a[0]==='project')-(b[0]==='project')||a[1].localeCompare(b[1]))];
 const kinds=[['all','Everything'],...Object.entries(kindNames),['section','Inside pages']];
 const choices=(list,attr)=>list.map(([key,name])=>'<button type="button" '+attr+'="'+key+'"><span>'+name+'</span><span class="count"></span></button>').join('');
 const titles=browseIndex.filter(t=>t.p.kind!=='page');
 let topic=subject,kind=format,limit=60;
 openDialog('Browse and search','<div class="finderField"><label for="browseFind">'+icon('search')+'</label><input type="search" id="browseFind" aria-label="Search titles and the text of every page" autocomplete="off" spellcheck="false" placeholder="Search titles and every page" aria-controls="browseResults"><button type="button" id="browseClear" hidden>Clear</button></div>'+
  '<div class="finderKinds" role="group" aria-label="Format">'+choices(kinds,'data-kind')+'</div>'+
  '<div class="finderBody"><div class="finderShelves" role="group" aria-label="Subjects">'+choices(shelves,'data-shelf')+'</div>'+
  '<div class="finderList" id="finderList"><div class="finderHead"><h4 id="browseTitle"></h4><p id="browseCount" role="status"></p><a id="browseMore"></a></div><div class="finderLetters" id="browseLetters" role="group" aria-label="Go to a letter"></div><div id="browseResults"></div></div></div>'+
  '<div class="finderFoot"><p><kbd>↑</kbd><kbd>↓</kbd> move <kbd>Enter</kbd> open <kbd>Esc</kbd> close</p><button type="button" data-action="random">'+icon('shuffle')+'Random Page</button></div>','finder');
 const find=$('#browseFind'),results=$('#browseResults'),letters=$('#browseLetters'),list=$('#finderList');
 find.value=query;
 const block=(title,rows,style='')=>rows.length?'<section class="finderGroup '+style+'"><h5>'+title+'</h5><ul>'+rows.join('')+'</ul></section>':'';
 const draw=()=>{
  const words=searchWords(find.value||''),marked=name=>markWords(name,words);
  const row=(name,text,url,mark,here)=>'<li><a href="'+esc(url)+'"'+(here?' aria-current="page"':'')+'>'+icon(mark)+'<span><b>'+marked(name)+'</b><small>'+esc(text)+'</small></span></a></li>';
  const titleRow=({p})=>row(p.name,browseLabel(p),p.url,partIcons[p.kind],p===page);
  const sectionRow=s=>row(s.name,'In '+s.p.name,(s.p===page?'':s.p.url)+'#'+s.id,'section');
  const found=words.length?siteSearch(find.value):{places:[],titles,sections:[]};
  const all=[...found.titles,...found.sections];
  // Start is only the first view. Words or a format turn it into a list of everything.
  const place=topic==='start'?'all':topic,start=topic==='start'&&kind==='all'&&!words.length;
  const inTopic=(t,key)=>key==='all'||key==='start'||t.p.cats.includes(key),kindOf=t=>t.id?'section':t.p.kind,inKind=(t,key)=>key==='all'||kindOf(t)===key;
  const hits=all.filter(t=>inTopic(t,place)&&inKind(t,kind)),own=hits.filter(t=>!t.id),deep=hits.filter(t=>t.id);
  // Every count says how many results a press would leave.
  const mark=(selector,key,chosen,total)=>$$(selector).forEach(b=>{
   const n=total(b.dataset[key]);
   b.setAttribute('aria-pressed',String(b.dataset[key]===chosen));b.querySelector('.count').textContent=b.dataset[key]==='start'?'':n.toLocaleString('en-US');b.classList.toggle('none',!n)
  });
  mark('#modal [data-shelf]','shelf',start?'start':place,key=>all.filter(t=>inTopic(t,key)&&inKind(t,kind)).length);
  mark('#modal [data-kind]','kind',kind,key=>all.filter(t=>inTopic(t,place)&&inKind(t,key)).length);
  $$('#modal [data-kind=section]').forEach(b=>b.hidden=!words.length);
  const shelf=place==='all'?'':subjects[place],format=kind==='all'?'':kind==='section'?'Inside pages':kindNames[kind];
  $('#browseTitle').textContent=start?'What would you like to know?':words.length?'Results for “'+find.value.trim()+'”':[shelf,format].filter(Boolean).join(' · ')||'All titles';
  $('#browseCount').textContent=start?'':hits.length.toLocaleString('en-US')+(words.length?hits.length===1?' result':' results':hits.length===1?' title':' titles')+(words.length&&shelf?' in '+shelf:'')+(words.length&&textState==='loading'?'. Loading the text of the pages…':'');
  const more=$('#browseMore'),target=start||words.length?null:kind==='all'||kind==='lesson'?['lessons.html#'+place,'Show as cards']:{tutorial:['lessons.html#tutorials','All tutorials'],case:['lessons.html#cases','All case studies'],sim:['topics.html'+(place==='all'?'':'#'+place),'Open Laboratory'],project:['projects.html','All projects'],test:['tests.html','Open Tests'],term:['lessons.html#glossary','Open the Glossary']}[kind];
  more.hidden=!target;if(target){more.href=target[0];more.textContent=target[1]+' →'}
  $('#browseClear').hidden=!find.value;
  letters.innerHTML='';
  if(start){
   const recent=recentPages().filter(p=>p!==page).slice(0,3),fresh=[...library.filter(p=>p.kind==='lesson'&&p.created)].sort((a,b)=>b.created.localeCompare(a.created)).slice(0,4);
   results.innerHTML=block('Continue reading',recent.map(p=>titleRow({p})),'pair')+
    '<section class="finderGroup"><h5>Ways in</h5><ul class="finderPlaces">'+places.map(q=>'<li><a href="'+q.url+'">'+icon(q.icon)+'<b>'+q.name+'</b><small>'+q.text+'</small></a></li>').join('')+'</ul></section>'+
    block('New lessons',fresh.map(p=>titleRow({p})),'pair')
  }else if(!hits.length&&!found.places.length){
   results.innerHTML='<div class="finderNone"><p>Nothing fits. Try fewer letters'+(all.length?', or look in every subject and format':', or a word such as “CPU”, “beam” or “tuning”')+'.</p><p>'+(all.length?'<button type="button" class="primary" id="browseWiden">Show all '+all.length+' results</button>':'')+'<button type="button" class="secondary" id="resetBrowse">Start again</button></p></div>';
   if(all.length)$('#browseWiden').onclick=()=>{topic=kind='all';redraw();find.focus()};
   $('#resetBrowse').onclick=()=>{topic='start';kind='all';find.value='';redraw();find.focus()}
  }else if(words.length){
   // Everything shows the first sections only, so that they do not bury the titles.
   const few=kind==='all'?8:limit,shown=own.slice(0,limit),parts=deep.slice(0,few);
   results.innerHTML=(kind==='all'&&place==='all'?block('Go to',found.places.map(q=>row(q.name,q.text,q.url,q.icon)),'pair'):'')+
    block('Titles',shown.map(titleRow))+(own.length>limit?'<button type="button" class="secondary" id="browseNext">Show more titles</button>':'')+
    block('Inside pages',parts.map(sectionRow))+(deep.length>few?'<button type="button" class="secondary" id="browseDeep">'+(kind==='all'?'Show all '+deep.length.toLocaleString('en-US')+' places inside pages':'Show more')+'</button>':'');
   if(own.length>limit)$('#browseNext').onclick=()=>grow();
   if(deep.length>few)$('#browseDeep').onclick=()=>{if(kind==='all'){kind='section';redraw();$('#browseResults a')?.focus()}else grow()}
  }else{
   const groups=new Map();
   for(const t of own){const key=/^[a-z]/.test(t.file)?t.file[0].toUpperCase():'0–9';groups.set(key,[...(groups.get(key)||[]),t])}
   results.innerHTML=[...groups].map(([key,rows])=>block(key,rows.map(titleRow),'letter pair')).join('');
   if(hits.length>40){
    letters.innerHTML=[...groups.keys()].map(key=>'<button type="button">'+key+'</button>').join('');
    const blocks=$$('#browseResults .finderGroup');
    $$('#browseLetters button').forEach((b,i)=>b.onclick=()=>{blocks[i].scrollIntoView({block:'start'});blocks[i].querySelector('a').focus({preventScroll:true})})
   }
  }
  letters.hidden=!letters.innerHTML
 };
 // Added rows keep the reader's place, and the keyboard moves on to the first of them.
 const grow=()=>{const seen=$$('#browseResults a').length;limit+=60;draw();$$('#browseResults a')[seen]?.focus()};
 const redraw=()=>{limit=60;draw();list.scrollTop=0;results.scrollTop=0};
 $$('#modal [data-shelf]').forEach(b=>b.onclick=()=>{topic=b.dataset.shelf;if(topic==='start'){kind='all';find.value=''}redraw()});
 $$('#modal [data-kind]').forEach(b=>b.onclick=()=>{kind=b.dataset.kind;redraw()});
 find.oninput=()=>{if(kind==='section'&&!searchWords(find.value).length)kind='all';if(find.value)loadText(()=>{if($('#browseFind')===find)draw()});redraw()};
 $('#browseClear').onclick=()=>{find.value='';find.oninput();find.focus()};
 // Down goes from the field into the results, and Enter opens the first one.
 find.onkeydown=e=>{
  const first=$('#browseResults a');
  if(!first||!(e.key==='ArrowDown'||e.key==='Enter'&&find.value.trim()))return
  e.preventDefault();if(e.key==='Enter')first.click();else first.focus()
 };
 results.onkeydown=e=>{
  // A letter typed on a result goes back to the field.
  if(e.key.length===1&&e.key!==' '&&!e.ctrlKey&&!e.metaKey&&!e.altKey){find.focus();return}
  if(!['ArrowDown','ArrowUp'].includes(e.key)||!e.target.matches('a'))return
  const links=$$('#browseResults a'),i=links.indexOf(e.target)+(e.key==='ArrowDown'?1:-1);
  e.preventDefault();(i<0?find:links[Math.min(i,links.length-1)]).focus()
 };
 if(query||typing)loadText(()=>{if($('#browseFind')===find&&find.value)draw()});
 draw();
 $('#modal [data-shelf][aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center'});
 // Browse leaves the field alone on a touch screen, where focus would open the keyboard over the list.
 if(typing||media('(hover:hover) and (pointer:fine)').matches)find.focus()
}
const actions={
 search,
 contents:()=>{if(!page){actions.browse();return}body.classList.toggle(innerWidth>960?'contract':'opened');current=null;sync()},
 theme:()=>{pref('theme',body.classList.contains('dark')?'light':'dark');stylePage()},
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
 let a=e.target.closest('[data-action]');if(a)actions[a.dataset.action]();
 const keep=e.target.closest('[data-keep]');if(keep)toggleSave(library.find(p=>p.id===keep.dataset.keep));
 if(e.target.closest('a')||e.target.closest('.mobileExtras'))body.classList.remove('opened')
});
document.addEventListener('keydown',e=>{
 if(modal.open)return;
 if(e.key==='Escape'){if($('.hero.big'))actions.expand();else body.classList.remove('opened')}
 if((e.key==='/'||((e.ctrlKey||e.metaKey)&&e.key==='k'))&&!$('.hero.big')&&!e.target.matches('input,textarea')){e.preventDefault();search()}
});
addEventListener('load',sync);
const subjects={"art":"Art and design","economics":"Economics","mathematics":"Mathematics","music":"Music","engineering":"Engineering","computer-science":"Computer science","society":"Law and social science","atmosphere":"Earth science","project":"Conscipendium","linguistics":"Linguistics","physics":"Physics and chemistry","data-science":"Data science","psychology":"Psychology and neuroscience","biology":"Biology","philosophy":"Philosophy and logic","games":"Games and strategy"},movedSubjects={"law":"society","chemistry":"physics","neuroscience":"psychology","logic":"philosophy"};
// Laboratory, project and assessment destinations share the directory index.
const extras=[{"kind":"project","name":"Three seasons or an illusion?","url":"projects.html#three-seasons","length":"45–60 min","cats":["mathematics","physics","computer-science"],"aliases":"A field notebook seems to repeat every three years. Write a one-page verdict on whether a model with r near 3.83 can sustain that rhythm. The Logistic Map and Its Bifurcation Diagram Chaos and Predictability Numerical Analysis"},{"kind":"project","name":"A forecast with an expiry date","url":"projects.html#forecast-contract","length":"30–45 min","cats":["mathematics","physics","atmosphere"],"aliases":"Design a label telling a user how long to trust a numerical forecast. Supply a graph and a rule for withdrawing the label. Chaos and Predictability Meteorology and Fluid Dynamics III Dynamical Systems"},{"kind":"project","name":"A classifier that learned a shortcut","url":"projects.html#hidden-shortcut","length":"60–90 min","cats":["data-science","computer-science","psychology","philosophy"],"aliases":"Prepare an audit of a drawing classifier that might recognize the artist instead of the object. Deliver the split table and a recommendation. Create a Dataset for a Neural Network Make a Neural Network from Scratch in Rust Clever Hans"},{"kind":"project","name":"A bounce in twelve drawings","url":"projects.html#lost-frames","length":"30–50 min","cats":["art","physics","mathematics"],"aliases":"Produce two twelve-frame loops of the same ball. Let the viewer decide which movement resembles gravity. Make a Flip Book Dynamical Systems"},{"kind":"project","name":"A gauge made of paper","url":"projects.html#paper-gauge","length":"25–40 min","cats":["physics","mathematics","engineering"],"aliases":"Make a calibration card for estimating the number of sheets in an unseen stack. Measure the Thickness of a Sheet of Paper Measure the Thickness of a Sheet of Paper"},{"kind":"project","name":"A hearing on the evidence","url":"projects.html#evidence-hearing","length":"35–60 min","cats":["philosophy","society","psychology","biology","data-science"],"aliases":"Write a two-column exhibit showing how an experiment can discriminate between two explanations for an observation. Take Apart an Argument Clever Hans The Peppered Moth"},{"kind":"sim","name":"Palette studio","url":"topics.html#palette-studio","cats":["art"],"length":"Build five colors that work together.","aliases":"Color Theory Design your Logo Create a Personal Website"},{"kind":"sim","name":"A room in perspective","url":"topics.html#perspective-room","cats":["art"],"length":"Move the eye and the vanishing points.","aliases":"Perspective in Art How Computers Store and Render 2D and 3D Objects"},{"kind":"sim","name":"Flipbook","url":"topics.html#flipbook","cats":["art"],"length":"Draw frames and play them.","aliases":"Introduction to Animation Storytelling I: Composing"},{"kind":"sim","name":"Hunt the beetles","url":"topics.html#beetle-hunt","cats":["biology"],"length":"Be the bird and change a population.","aliases":"How Evolution Works Ecology and the Architecture of Ecosystems"},{"kind":"sim","name":"An outbreak in a town","url":"topics.html#outbreak","cats":["biology"],"length":"Vaccinate, isolate and compare.","aliases":"Immunology I Immunology II Introduction to Probability"},{"kind":"sim","name":"Foxes and rabbits","url":"topics.html#foxes-and-rabbits","cats":["biology"],"length":"Balance a meadow.","aliases":"Ecology and the Architecture of Ecosystems How Evolution Works"},{"kind":"sim","name":"Write and run Rust","url":"topics.html#rust-editor","cats":["computer-science"],"length":"A text editor with a Run button.","aliases":"Introduction to Rust Advanced Rust The Rust Compiler"},{"kind":"sim","name":"A pocket processor","url":"topics.html#pocket-processor","cats":["computer-science"],"length":"Step through a program in machine words.","aliases":"The Processing Unit Programming a Computer The Operating System"},{"kind":"sim","name":"Search a maze","url":"topics.html#maze-search","cats":["computer-science"],"length":"Watch four algorithms look for the way out.","aliases":"Programming a Computer The P vs. NP Problem Robotics and its Muse"},{"kind":"sim","name":"Fit a line","url":"topics.html#fit-a-line","cats":["data-science"],"length":"Drag points and watch one outlier pull.","aliases":"Statistical Relationships Introduction to Data Science The Essence of Calculus I"},{"kind":"sim","name":"Find the groups","url":"topics.html#find-the-groups","cats":["data-science"],"length":"Step through k-means clustering.","aliases":"Teaching Machines to Classify Introduction to Data Science Topological Data Analysis"},{"kind":"sim","name":"Train a small network","url":"topics.html#train-a-network","cats":["data-science"],"length":"Paint two classes and let it learn.","aliases":"Neural Networks Teaching Machines to Classify Make a Neural Network from Scratch in Rust"},{"kind":"sim","name":"Find the earthquake","url":"topics.html#find-the-quake","cats":["atmosphere"],"length":"Locate it from three stations.","aliases":"Plate Tectonics, Earthquakes and Geography The 2025 Kamchatka Earthquake"},{"kind":"sim","name":"A climate in one number","url":"topics.html#climate-dial","cats":["atmosphere"],"length":"Set the emissions and wait 200 years.","aliases":"Climate and the Earth System Meteorology and Fluid Dynamics II"},{"kind":"sim","name":"Lift a parcel of air","url":"topics.html#weather-balloon","cats":["atmosphere"],"length":"Make a cloud and see if it becomes a storm.","aliases":"Meteorology and Fluid Dynamics I Meteorology and Fluid Dynamics II The Tornado Outbreak of December 10–11, 2021"},{"kind":"sim","name":"Find the market price","url":"topics.html#price-finder","cats":["economics"],"length":"Move two curves and add a tax.","aliases":"Capitalism as it Functions The Stock Market"},{"kind":"sim","name":"Trade in an order book","url":"topics.html#order-book","cats":["economics"],"length":"Buy and sell against 30 small traders.","aliases":"The Stock Market The 2010 Flash Crash"},{"kind":"sim","name":"Run a bakery for 12 weeks","url":"topics.html#bakery","cats":["economics"],"length":"Set the price, the batch and the advertising.","aliases":"Open a Business in the United States The Marketing Scheme Algebra, Functions and Mathematical Modeling"},{"kind":"sim","name":"Build a truss bridge","url":"topics.html#bridge-builder","cats":["engineering"],"length":"Place joints and beams, then load the deck.","aliases":"The Mechanical Engineering Toolbox Joining in Mechanical Engineering The Blueprint"},{"kind":"sim","name":"Land on the Moon","url":"topics.html#moon-landing","cats":["engineering"],"length":"Fly the last kilometer by hand.","aliases":"Learn to Fly IV: To the Moon Learn to Fly III: Rocket Science Apollo 13"},{"kind":"sim","name":"Steady a drone","url":"topics.html#steady-drone","cats":["engineering"],"length":"Tune a controller until it hovers.","aliases":"Robotics and its Muse Learn to Fly II Iterative Design"},{"kind":"sim","name":"The Factory","url":"topics.html#the-factory","cats":["engineering"],"length":"See how everyday products are made, then build a factory of your own.","aliases":"Machine Industry and the Factory The Blueprint Organization and Execution"},{"kind":"sim","name":"Play chess against a bot","url":"topics.html#chess-bot","cats":["games"],"length":"A full game, three levels and hints.","aliases":"Introduction to Chess Advanced Chess"},{"kind":"sim","name":"Four in a row","url":"topics.html#four-in-a-row","cats":["games"],"length":"Outwit a player that never tires.","aliases":"Introduction to Chess Logical Frameworks"},{"kind":"sim","name":"The repeated dilemma","url":"topics.html#repeated-dilemma","cats":["games"],"length":"Cooperate or betray, again and again.","aliases":"Game Theory Introduction to Ethics Multiple-Criteria Decision Analysis"},{"kind":"sim","name":"One vote, five winners","url":"topics.html#voting-methods","cats":["society"],"length":"Move the candidates and compare five methods.","aliases":"Creating the Vote Checks and Balances"},{"kind":"sim","name":"Draw the districts","url":"topics.html#draw-districts","cats":["society"],"length":"Win a state with a minority of the votes.","aliases":"Creating the Vote Checks and Balances The Populist Phenomenon"},{"kind":"sim","name":"Stop a rumor","url":"topics.html#rumor-network","cats":["society"],"length":"Choose who checks facts first.","aliases":"Propaganda and its Many Forms How the Internet Works"},{"kind":"sim","name":"A thousand years of sound change","url":"topics.html#sound-change","cats":["linguistics"],"length":"Write rules and watch words age.","aliases":"Etymology and the Lives of Words Create a Conlang Mathematical and Computational Linguistics I"},{"kind":"sim","name":"Grow sentence trees","url":"topics.html#sentence-trees","cats":["linguistics"],"length":"Write a grammar and let it speak.","aliases":"Mathematical and Computational Linguistics I Mathematical and Computational Linguistics II Mathematical and Computational Linguistics III"},{"kind":"sim","name":"Build a toki pona sentence","url":"topics.html#toki-pona-builder","cats":["linguistics"],"length":"Say much with few words.","aliases":"Toki Pona 101 Learn Toki Pona Create a Conlang"},{"kind":"sim","name":"An orbit clock","url":"topics.html#orbit-clock","cats":["mathematics"],"length":"Rotate a point and change its distance from the center.","aliases":"Dynamical Systems"},{"kind":"sim","name":"Branches of equilibria","url":"topics.html#branch-tracer","cats":["mathematics"],"length":"Find the stable and unstable states of a flow.","aliases":"Bifurcations and Stability"},{"kind":"sim","name":"The bifurcation diagram","url":"topics.html#period-window","cats":["mathematics"],"length":"Look inside a window of the logistic map.","aliases":"The Logistic Map and Its Bifurcation Diagram"},{"kind":"sim","name":"Two futures","url":"topics.html#forecast-gap","cats":["mathematics"],"length":"Follow the gap between two nearby starts.","aliases":"Chaos and Predictability"},{"kind":"sim","name":"Function grapher","url":"topics.html#function-grapher","cats":["mathematics"],"length":"Draw a formula, its slope and its area.","aliases":"Algebra, Functions and Mathematical Modeling The Essence of Calculus I The Essence of Calculus II"},{"kind":"sim","name":"Fractal explorer","url":"topics.html#fractal-explorer","cats":["mathematics"],"length":"Zoom into the Mandelbrot set and its Julia sets.","aliases":"Analyzing Fractals The Riemann Zeta Function"},{"kind":"sim","name":"Move a grid with a matrix","url":"topics.html#matrix-mover","cats":["mathematics"],"length":"Drag two arrows and bend the plane.","aliases":"Vectors, Matrices and Hilbert Spaces Tensors and Multilinear Algebra Parametric Curves"},{"kind":"sim","name":"Beat maker","url":"topics.html#beat-maker","cats":["music"],"length":"Program drums and a bass line.","aliases":"Reading and Composing Music in 12edo The Physics of Sound"},{"kind":"sim","name":"A keyboard in any tuning","url":"topics.html#tuning-keyboard","cats":["music"],"length":"Play 5 to 53 equal steps in an octave.","aliases":"Regular Temperaments and Tuning Searches Xenharmonic Architecture Reading and Composing Music in 12edo"},{"kind":"sim","name":"Train your ear","url":"topics.html#interval-trainer","cats":["music"],"length":"Hear two notes and name the distance.","aliases":"Reading and Composing Music in 12edo Play the Flute I: All the Notes"},{"kind":"sim","name":"Test an argument","url":"topics.html#argument-tester","cats":["philosophy"],"length":"Find the case that breaks it.","aliases":"Logical Frameworks Axioms and Proofs Mathematical and Computational Linguistics II"},{"kind":"sim","name":"Guess the hidden rule","url":"topics.html#hidden-rule","cats":["philosophy"],"length":"Test your theory before you trust it.","aliases":"How We Know What We Know Logical Frameworks"},{"kind":"sim","name":"Share behind a veil","url":"topics.html#fair-shares","cats":["philosophy"],"length":"Choose a society before you know your place.","aliases":"Introduction to Ethics Multiple-Criteria Decision Analysis Capitalism as it Functions"},{"kind":"sim","name":"Gas in a cylinder","url":"topics.html#gas-box","cats":["physics"],"length":"Heat it, squeeze it and measure the pressure.","aliases":"Heat, Work and Entropy The Engine The Architecture of Matter"},{"kind":"sim","name":"An optical bench","url":"topics.html#lens-bench","cats":["physics"],"length":"Drag a candle, a lens and a second lens.","aliases":"Optics Artificial Light Color Theory"},{"kind":"sim","name":"Titrate an acid","url":"topics.html#titration","cats":["physics"],"length":"Add base drop by drop until the color turns.","aliases":"The Architecture of Matter Water Purification and Desalination Measurement and Uncertainty"},{"kind":"sim","name":"The color and word test","url":"topics.html#color-word-test","cats":["psychology"],"length":"Name the ink and ignore the word.","aliases":"The Machinery of the Mind The Attention Model"},{"kind":"sim","name":"Measure your memory span","url":"topics.html#memory-span","cats":["psychology"],"length":"Repeat a list that grows.","aliases":"The Machinery of the Mind Organization and Execution Build Self-Discipline"},{"kind":"sim","name":"Listen to one neuron","url":"topics.html#one-neuron","cats":["psychology"],"length":"Feed it current until it fires.","aliases":"The Machinery of the Mind Neural Networks"},{"kind":"sim","name":"Write a test question","url":"topics.html#question-workshop","cats":["project"],"length":"Draft it, check it and try it.","aliases":"Contributing to Conscipendium Make a Conscipendium Lesson"},{"kind":"sim","name":"Check a paragraph","url":"topics.html#style-checker","cats":["project"],"length":"Compare your text with the style guide.","aliases":"Contributing to Conscipendium Make a Conscipendium Lesson"},{"kind":"sim","name":"Plan a week of lessons","url":"topics.html#study-planner","cats":["project"],"length":"Fill the time you have.","aliases":"Make a Conscipendium Lesson Contributing to Conscipendium"},{"kind":"test","name":"Calculus","url":"tests.html#calculus","cats":["mathematics","engineering"],"length":"118 questions","aliases":"The Essence of Calculus I The Essence of Calculus II The Essence of Calculus III"},{"kind":"test","name":"Linguistics","url":"tests.html#language","cats":["linguistics","mathematics","computer-science","data-science","society"],"length":"259 questions","aliases":"Mathematical and Computational Linguistics I Mathematical and Computational Linguistics II Mathematical and Computational Linguistics III Etymology and the Lives of Words The Rosetta Stone The Etruscan Language"},{"kind":"test","name":"Meteorology and climate","url":"tests.html#weather","cats":["atmosphere","physics","engineering","data-science"],"length":"263 questions","aliases":"Meteorology and Fluid Dynamics I Meteorology and Fluid Dynamics II Meteorology and Fluid Dynamics III Climate and the Earth System The Tornado Outbreak of December 10–11, 2021 Tornado Outbreak of November 7, 2025"},{"kind":"test","name":"Proof and computability","url":"tests.html#proofs","cats":["mathematics","philosophy","computer-science"],"length":"274 questions","aliases":"Axioms and Proofs Logical Frameworks Fermat’s Last Theorem and Its Proof The Sunflower Lemma Sets, Functions and Relations Counting and Graphs Discrete Mathematics"},{"kind":"test","name":"Harmony and tuning","url":"tests.html#music","cats":["music","mathematics","psychology","engineering"],"length":"248 questions","aliases":"Reading and Composing Music in 12edo Xenharmonic Architecture Regular Temperaments and Tuning Searches Rhythm and Beat The Hammond Organ"},{"kind":"test","name":"Drawing and motion","url":"tests.html#perspective","cats":["art","mathematics","computer-science"],"length":"152 questions","aliases":"Perspective in Art Parametric Curves Introduction to Animation How Computers Store and Render 2D and 3D Objects Photoshop & Photocraft"},{"kind":"test","name":"Mechanics and robotics","url":"tests.html#mechanical","cats":["engineering","physics","computer-science","art","economics"],"length":"196 questions","aliases":"The Mechanical Engineering Toolbox Joining in Mechanical Engineering Robotics and its Muse Iterative Design Machine Industry and the Factory"},{"kind":"test","name":"Learn to Fly","url":"tests.html#flight","cats":["engineering","physics"],"length":"255 questions","aliases":"Learn to Fly I Learn to Fly II Learn to Fly III: Rocket Science Learn to Fly IV: To the Moon Learn to Fly V: Sustainability and Reuse The P-51 Mustang Apollo 13"},{"kind":"test","name":"Collective decisions","url":"tests.html#decisions","cats":["mathematics","economics","data-science","society"],"length":"114 questions","aliases":"Multiple-Criteria Decision Analysis Creating the Vote Checks and Balances Campaign Trail 1960"},{"kind":"test","name":"Electrical Engineering","url":"tests.html#power","cats":["engineering","physics","computer-science","mathematics"],"length":"214 questions","aliases":"Electricity Generation The Processing Unit Programming a Computer The Setun and the Setun-70"},{"kind":"test","name":"Data Science","url":"tests.html#datasci","cats":["data-science","mathematics","computer-science","linguistics"],"length":"287 questions","aliases":"Introduction to Data Science Topological Data Analysis Neural Networks Statistical Relationships GPT-1 Neuralese and Claude Teaching Machines to Classify Optimizing Neural Networks"},{"kind":"test","name":"Chemistry and water treatment","url":"tests.html#matter","cats":["physics","engineering","atmosphere","biology"],"length":"148 questions","aliases":"The Architecture of Matter Water Purification and Desalination"},{"kind":"test","name":"Cognitive Science I","url":"tests.html#mind","cats":["psychology","biology","computer-science","data-science"],"length":"95 questions","aliases":"The Machinery of the Mind The Attention Model"},{"kind":"test","name":"Financial markets","url":"tests.html#market","cats":["economics"],"length":"104 questions","aliases":"The Stock Market The 2010 Flash Crash"},{"kind":"test","name":"Interactive websites and lessons","url":"tests.html#contribute","cats":["project","computer-science","art"],"length":"140 questions","aliases":"Contributing to Conscipendium Making a Dynamic Website"},{"kind":"test","name":"Geology I","url":"tests.html#plates","cats":["atmosphere","physics"],"length":"119 questions","aliases":"Plate Tectonics, Earthquakes and Geography The 2025 Kamchatka Earthquake"},{"kind":"test","name":"Optics I","url":"tests.html#optics","cats":["physics","engineering"],"length":"101 questions","aliases":"Optics Artificial Light"},{"kind":"test","name":"Philosophy of Science I","url":"tests.html#knowing","cats":["philosophy","data-science","psychology"],"length":"127 questions","aliases":"How We Know What We Know Clever Hans"},{"kind":"test","name":"Political sociology","url":"tests.html#populism","cats":["society","psychology"],"length":"153 questions","aliases":"The Populist Phenomenon Propaganda and its Many Forms How Culture Spreads"},{"kind":"test","name":"Geometry and topology","url":"tests.html#geometry","cats":["mathematics"],"length":"136 questions","aliases":"Axioms of Geometries"},{"kind":"test","name":"Number theory","url":"tests.html#gaussian","cats":["mathematics"],"length":"312 questions","aliases":"Gaussian Integers and Their Primes Number Theory The Riemann Zeta Function"},{"kind":"test","name":"Linear algebra","url":"tests.html#vectors","cats":["mathematics","physics","computer-science"],"length":"254 questions","aliases":"Vectors, Matrices and Hilbert Spaces Tensors and Multilinear Algebra Tensor Rank and Arithmetic Tensor Geometry Linear Algebra II"},{"kind":"test","name":"Time and frequency","url":"tests.html#timekeeping","cats":["physics","mathematics","engineering"],"length":"105 questions","aliases":"The Measurement of Time"},{"kind":"test","name":"Technical drawing","url":"tests.html#blueprint","cats":["engineering","art"],"length":"104 questions","aliases":"The Blueprint"},{"kind":"test","name":"Political economy","url":"tests.html#economy","cats":["economics","mathematics"],"length":"93 questions","aliases":"Capitalism as it Functions"},{"kind":"test","name":"Acoustics I","url":"tests.html#sound","cats":["physics","music"],"length":"103 questions","aliases":"The Physics of Sound"},{"kind":"test","name":"Evolution and ecology","url":"tests.html#evolution","cats":["biology","data-science","atmosphere","economics"],"length":"170 questions","aliases":"How Evolution Works Ecology and the Architecture of Ecosystems Agriculture and Crop Rotation The Peppered Moth"},{"kind":"test","name":"Cryptography I","url":"tests.html#cipher","cats":["computer-science","mathematics","data-science"],"length":"153 questions","aliases":"Cryptography Pseudo-Random Number Generation"},{"kind":"test","name":"Storage and networks","url":"tests.html#storage","cats":["computer-science","engineering","physics","data-science"],"length":"176 questions","aliases":"Data Storage Communication How the Internet Works Databases and the Cloud"},{"kind":"test","name":"Structural Assessment I","url":"tests.html#damage","cats":["engineering","atmosphere"],"length":"100 questions","aliases":"Damage Assessment"},{"kind":"test","name":"Immunology I","url":"tests.html#immune","cats":["biology"],"length":"92 questions","aliases":"Immunology I"},{"kind":"test","name":"Project Design I","url":"tests.html#designdoc","cats":["engineering","computer-science","art","psychology"],"length":"99 questions","aliases":"The Design Document Creating a Video Game Organization and Execution"},{"kind":"test","name":"Engines I","url":"tests.html#engine","cats":["engineering","physics"],"length":"106 questions","aliases":"The Engine"},{"kind":"test","name":"Operating Systems I","url":"tests.html#os","cats":["computer-science","engineering"],"length":"106 questions","aliases":"The Operating System"},{"kind":"test","name":"Marketing I","url":"tests.html#marketing","cats":["economics","society","psychology"],"length":"106 questions","aliases":"The Marketing Scheme Rise & Fall of the Labubu"},{"kind":"test","name":"Storytelling","url":"tests.html#story","cats":["art","linguistics","society","psychology"],"length":"129 questions","aliases":"Storytelling I: Composing Storytelling II: Worldbuilding The Essence of Comedy"},{"kind":"test","name":"Visual Communication I","url":"tests.html#flags","cats":["art","linguistics","society"],"length":"80 questions","aliases":"Semiotics and Vexillology"},{"kind":"test","name":"Toki Pona","url":"tests.html#tokipona","cats":["linguistics"],"length":"96 questions","aliases":"Toki Pona 101"},{"kind":"test","name":"Nuclear Physics I","url":"tests.html#nuclear","cats":["physics","engineering"],"length":"138 questions","aliases":"Nuclear Fission & Fusion The Life of Stars"},{"kind":"test","name":"Programming Languages I","url":"tests.html#rust","cats":["computer-science","engineering"],"length":"176 questions","aliases":"Introduction to Rust Advanced Rust The Rust Compiler"},{"kind":"test","name":"Color Theory","url":"tests.html#color","cats":["art","physics"],"length":"83 questions","aliases":"Color Theory"},{"kind":"test","name":"Fractals","url":"tests.html#fractal","cats":["mathematics","computer-science"],"length":"111 questions","aliases":"Analyzing Fractals"},{"kind":"test","name":"Creative Rights","url":"tests.html#rights","cats":["society","computer-science"],"length":"95 questions","aliases":"Copyright and The Public Domain Limewire & Napster"},{"kind":"test","name":"Detection and Stealth I","url":"tests.html#stealth","cats":["engineering","physics"],"length":"89 questions","aliases":"Stealth Technology"},{"kind":"test","name":"Cell Biology I","url":"tests.html#cell","cats":["biology","physics"],"length":"95 questions","aliases":"The Cell: How Matter Becomes Life"},{"kind":"test","name":"Immunology II","url":"tests.html#immune2","cats":["biology"],"length":"92 questions","aliases":"Immunology II"},{"kind":"test","name":"Computational complexity","url":"tests.html#pnp","cats":["computer-science","mathematics"],"length":"95 questions","aliases":"The P vs. NP Problem"},{"kind":"test","name":"Tessellation","url":"tests.html#tiling","cats":["mathematics"],"length":"174 questions","aliases":"Tiling the Planes"},{"kind":"test","name":"Algebra, Functions and Mathematical Modeling","url":"tests.html#algebra","cats":["mathematics"],"length":"75 questions","aliases":"Algebra, Functions and Mathematical Modeling"},{"kind":"test","name":"Abstract algebra","url":"tests.html#fieldalgebras","cats":["mathematics"],"length":"220 questions","aliases":"Algebras Over Fields Group Theory Rings and Modules Galois Theory Algebraic Structures"},{"kind":"test","name":"Chess and strategy","url":"tests.html#chess","cats":["games","economics","society","computer-science"],"length":"198 questions","aliases":"Introduction to Chess Advanced Chess Game Theory Deep Blue and Kasparov"},{"kind":"test","name":"Probability","url":"tests.html#probability","cats":["mathematics","data-science","computer-science"],"length":"118 questions","aliases":"Introduction to Probability Shannon Entropy and Information Theory"},{"kind":"test","name":"Thermodynamics","url":"tests.html#heat","cats":["physics","engineering"],"length":"77 questions","aliases":"Heat, Work and Entropy"},{"kind":"test","name":"Ethics","url":"tests.html#ethics","cats":["philosophy","society"],"length":"83 questions","aliases":"Introduction to Ethics"},{"kind":"test","name":"Ratios and measurement","url":"tests.html#ratios","cats":["mathematics","data-science","physics","engineering"],"length":"113 questions","aliases":"Ratios, Rates and Percentages Measurement and Uncertainty Whole Numbers, Fractions and Negative Numbers"},{"kind":"test","name":"Trigonometry and ellipses","url":"tests.html#trig","cats":["mathematics"],"length":"136 questions","aliases":"The Basics of Trigonometry Creating the Ellipse Shapes, Area and Volume"},{"kind":"test","name":"Automorphic forms","url":"tests.html#unitary","cats":["mathematics"],"length":"113 questions","aliases":"Definite Unitary Groups and Algebraic Modular Forms Theta Correspondence and the Seesaw The Siegel–Weil Formula and the Length of a Lift Poincaré Series and Bessel Periods Characters of Finite Matrix Groups"},{"kind":"test","name":"Arithmetic of L-functions","url":"tests.html#slopes","cats":["mathematics"],"length":"135 questions","aliases":"Slopes of Lattices and Arakelov Geometry Hecke Characters and Their L-Values Galois Representations Selmer Groups and Euler Systems Shimura Varieties and p-adic Hodge Theory The Langlands Program"},{"kind":"test","name":"Algebraic number theory","url":"tests.html#numberfields","cats":["mathematics"],"length":"116 questions","aliases":"Algebraic Number Theory Fourier Analysis on Groups Modular Forms Elliptic Curves"},{"kind":"test","name":"Representations, varieties and categories","url":"tests.html#reptheory","cats":["mathematics"],"length":"119 questions","aliases":"Representations of Finite Groups Commutative Algebra Algebraic Geometry Categories and Homological Algebra"},{"kind":"test","name":"Topology, manifolds and Lie groups","url":"tests.html#topology","cats":["mathematics","physics"],"length":"263 questions","aliases":"Topology Homology and Cohomology Smooth Manifolds Lie Groups Riemannian Geometry Riemann Surfaces Topological Spaces The Branches of Topology"},{"kind":"test","name":"Real and complex analysis","url":"tests.html#realanalysis","cats":["mathematics"],"length":"112 questions","aliases":"Real Analysis Complex Analysis Measure Theory Functional Analysis"},{"kind":"test","name":"Differential equations and computation","url":"tests.html#odes","cats":["mathematics","physics","computer-science","data-science"],"length":"112 questions","aliases":"Ordinary Differential Equations Partial Differential Equations Numerical Analysis Probability with Measures"},{"kind":"test","name":"Classical and statistical physics","url":"tests.html#motion","cats":["physics","mathematics","engineering","data-science"],"length":"150 questions","aliases":"Motion, Force and Energy Analytical Mechanics Electromagnetism Special Relativity Statistical Mechanics"},{"kind":"test","name":"Quantum field theory","url":"tests.html#pathintegral","cats":["physics","mathematics"],"length":"175 questions","aliases":"Path Integrals Relativistic Quantum Mechanics Quantum Field Theory I: Free Fields Quantum Field Theory II: Interactions and Diagrams Quantum Field Theory III: Loops and Renormalization Quantum Field Theory IV: Gauge Theories and the Standard Model"},{"kind":"test","name":"Quantum mechanics","url":"tests.html#amplitudes","cats":["physics"],"length":"163 questions","aliases":"Quantum Mechanics I: States and Amplitudes Quantum Mechanics II: Waves, Wells and Tunnels Quantum Mechanics III: Angular Momentum and Hydrogen Quantum Mechanics IV: Approximation Methods Identical Particles and Second Quantization"},{"kind":"test","name":"Advanced quantum mechanics","url":"tests.html#quantumrigor","cats":["physics"],"length":"186 questions","aliases":"The Mathematics of Quantum Mechanics Symmetry in Quantum Mechanics Quantum Scattering Entanglement and Quantum Information Open Quantum Systems Geometric Phases and Topological Matter Quantum Many-Body Theory"},{"kind":"test","name":"Chaos and Bifurcation","url":"tests.html#dynamics","cats":["mathematics","physics"],"length":"72 questions","aliases":"Dynamical Systems Bifurcations and Stability The Logistic Map and Its Bifurcation Diagram Chaos and Predictability"},{"kind":"test","name":"Bar exam: reading and writing","url":"tests.html#readlaw","cats":["society"],"length":"60 questions","aliases":"Reading Cases and Statutes The Bar Exam Essay"},{"kind":"test","name":"Bar exam: civil procedure and evidence","url":"tests.html#startlawsuit","cats":["society"],"length":"103 questions","aliases":"Civil Procedure I: Jurisdiction and Pleading Civil Procedure II: Discovery to Judgment Evidence I: Relevance and Witnesses Evidence II: Hearsay and Privilege"},{"kind":"test","name":"Bar exam: business, work and remedies","url":"tests.html#runbusiness","cats":["society"],"length":"75 questions","aliases":"Business Associations Remedies Employment Law"},{"kind":"test","name":"Graph theory","url":"tests.html#graphs","cats":["mathematics","computer-science"],"length":"286 questions","aliases":"Graph Theory Graph Coloring Problems on Graphs Graph Enumeration Random Graphs Extremal Graph Theory Algorithms for Graph Coloring Topological Graph Theory Geometric Graph Theory Graph Drawing Algebraic Graph Theory"},{"kind":"test","name":"Bar exam: property, estates and family","url":"tests.html#ownland","cats":["society"],"length":"142 questions","aliases":"Real Property I: Ownership Real Property II: Sales and Mortgages Community Property Wills and Succession Trusts Family Law"},{"kind":"test","name":"Bar exam: contracts and torts","url":"tests.html#formcontract","cats":["society"],"length":"83 questions","aliases":"Contracts I: Formation Contracts II: Performance and Breach Torts I: Negligence Torts II: Intent, Products and Reputation"},{"kind":"test","name":"Bar exam: criminal law and procedure","url":"tests.html#provecrime","cats":["society"],"length":"65 questions","aliases":"Criminal Law Criminal Procedure"},{"kind":"test","name":"Algebraic Curves","url":"tests.html#algebraiccurves","cats":["mathematics"],"length":"64 questions","aliases":"Algebraic Curves"},{"kind":"test","name":"Bar exam: practice and professional duty","url":"tests.html#lawyerethics","cats":["society"],"length":"158 questions","aliases":"Professional Responsibility The Performance Test Preparing for the Bar Exam The Multiple-Choice Bar Exam The Full Practice Exam Legal Research Client Counseling and Negotiation"},{"kind":"test","name":"Bar exam: constitutional law","url":"tests.html#powers","cats":["society"],"length":"61 questions","aliases":"Constitutional Law I: Government Power Constitutional Law II: Individual Rights"},{"kind":"test","name":"Machines, Automata and Computability","url":"tests.html#machines","cats":["computer-science","mathematics"],"length":"83 questions","aliases":"Theoretical Computer Science and Abstract Machines Automata Theory and Finite-State Machines Computability and the Busy Beaver Problem Cellular Automata"},{"kind":"test","name":"Rational Agents and Algorithmic Game Theory","url":"tests.html#agents","cats":["games","economics","computer-science"],"length":"72 questions","aliases":"Rational Agents and Strategic Games Algorithmic Game Theory"}];
// The parts of the site, with the words that find them.
const places=[
 {name:'Lessons',text:'Learn why something works',url:'lessons.html',icon:'book',find:'lessons library'},
 {name:'Lesson Paths',text:'Choose what comes next',url:'paths.html',icon:'branch',find:'lesson paths series maps branches route planner focused broad'},
 {name:'Projects',text:'Independent briefs and comparative case studies',url:'projects.html',icon:'tools',find:'projects apply independent challenges'},
 {name:'Comparative case studies',text:'Compare evidence across cases',url:'projects.html#compare',icon:'case',find:'comparisons paired cases'},
 {name:'Laboratory',text:'Explore '+extras.filter(p=>p.kind==='sim').length+' simulations',url:'topics.html',icon:'play',find:'laboratory topics simulations games play experiments'},
 {name:'Tutorials',text:'Make something, step by step',url:'lessons.html#tutorials',icon:'tools',find:'tutorials how to step by step instructions guide'},
 {name:'Case Studies',text:'Follow a real event',url:'lessons.html#cases',icon:'case',find:'case studies study real event history'},
 {name:'Tests',text:'Find out what stayed',url:'tests.html',icon:'quiz',find:'tests quiz comprehension'},
 {name:'Glossary',text:'Look up a term',url:'lessons.html#glossary',icon:'term',find:'glossary terms definitions'},
 {name:'Saved',text:'Return to something',url:'lessons.html#saved',icon:'bookmark',find:'saved bookmarks'}
]
const categoriesMarkup='<div class="subjectMenu">'+Object.entries(subjects).map(([key,name])=>'<a href="lessons.html#'+key+'">'+name+'</a>').join('')+'</div>';
const normalized=s=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9α-ω]+/g,' ').trim();
// Keep one search vocabulary and one title order on every surface.
const browseIndex=[...library,...extras].map(p=>({
 p,file:fileName(p),name:normalized(p.name),was:(p.was||[]).map(normalized),
 all:normalized([p.name,p.topic,p.aliases,p.path,kindNames[p.kind],p.kind==='sim'?p.length:'',...p.cats.map(k=>subjects[k])].join(' '))
})).sort((a,b)=>a.file.localeCompare(b.file,'en',{numeric:true}))
function titleMatches(rows,words){
 const key=words.join(' ')
 const rank=t=>t.name===key?0:t.was.includes(key)?1:t.name.startsWith(key)?2:words.every(w=>t.name.includes(w))?3:4
 return words.length?rows.filter(t=>words.every(w=>t.all.includes(w))).sort((a,b)=>rank(a)-rank(b)):rows
}
// The directory remains intact so clearing a query restores open subjects.
if(body.dataset.page==='index'&&$('#frontQuery')){
 const field=$('#frontQuery'),list=$('#frontResults'),clear=$('#frontClear')
 const entries=browseIndex.filter(t=>t.p.kind!=='page')
 const refresh=()=>{
  const terms=normalized(field.value).split(' ').filter(Boolean)
  const hits=terms.length?titleMatches(entries,terms):[]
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
const searchWords=text=>normalized(text).split(' ').filter(Boolean);
// Marks the words of a search in a title.
const markWords=(name,words)=>words.length?name.split(/([\p{L}\p{N}]+)/u).map((part,i)=>i%2&&words.some(w=>normalized(part).includes(w))?'<mark>'+esc(part)+'</mark>':esc(part)).join(''):esc(name);
let sectionIndex;
// The focused paths answer to their names and to the words that describe them.
const pathPlaces=[["school-math-again","School Mathematics Again","basics refresher return adult arithmetic pre-algebra fractions percentages geometry school beginner"],["road-to-calculus","The Road to Calculus","precalculus derivative integral limits prepare"],["all-of-calculus","Calculus from One Variable to Fields","multivariable vector calculus gradient divergence curl flux Stokes integral series"],["vectors-and-tensors","Vectors, Matrices and Tensors","linear algebra matrix eigenvalues multilinear tensor product rank"],["chance-and-information","Chance and Information","probability Bayes entropy Shannon random numbers coding"],["prove-it","Learn to Prove Things","proof logic Gödel induction contradiction computability undecidable"],["measure-the-world","Measure the World","measurement uncertainty error hands on practical surveying"],["pattern-and-tiling","Patterns, Tilings and Fractals","tessellation Escher hyperbolic Penrose symmetry fractal dimension"],["curves-you-can-draw","Curves You Can Draw","ellipse parametric conic spirograph cycloid Bezier"],["prime-numbers","Prime Numbers","primes number theory Riemann hypothesis zeta gaussian factorization"],["math-of-voting-and-choice","The Mathematics of Choosing","voting Arrow decision game theory fairness ranking social choice"],["abstract-algebra","Abstract Algebra","groups rings fields modules Galois quintic symmetry"],["real-analysis","Analysis from the Ground Up","real analysis Lebesgue measure Hilbert Banach epsilon delta functional"],["differential-equations","Differential Equations","ODE PDE heat equation wave equation numerical methods modeling"],["dynamical-systems","Dynamical Systems","dynamic systems nonlinear dynamics phase portrait attractor stability bifurcation logistic map chaos Lyapunov butterfly"],["chaos-and-forecasts","Chaos and Forecasting","butterfly effect Lorenz weather prediction ensembles sensitive dependence dynamic systems"],["complex-numbers","Complex Functions and Their Surfaces","complex analysis residue contour Riemann surface holomorphic"],["topology-path","Topology","homology cohomology manifold donut Euler characteristic persistent"],["curved-space","Curved Space","differential geometry manifold Riemannian curvature metric geodesic tensor general relativity mathematics"],["symmetry-groups","Symmetry and Its Representations","representation theory characters Lie groups Lie algebras Fourier harmonic analysis"],["algebraic-geometry","Algebraic Geometry","varieties schemes commutative algebra curves polynomial ideals"],["number-fields","Algebraic Number Theory","ideals class group ring of integers units ramification"],["elliptic-curves","Elliptic Curves","cryptography ECC group law Mordell rational points BSD Fermat"],["random-processes","Probability with Proofs","stochastic Brownian motion martingale measure theory Itô random walk"],["counting-things","Counting and Combinatorics","combinatorics discrete mathematics pigeonhole binomial graphs"],["categories-path","Categories and Homology","category theory functor homological algebra exact sequence"],["modular-forms","Modular Forms","tau Hecke Ramanujan Eisenstein modular group q-expansion"],["langlands-road","The Road to Langlands","Langlands program Galois representations automorphic reciprocity Shimura"],["l-functions","L-Functions and What They Count","Hecke characters special values Selmer Birch Swinnerton-Dyer Bloch-Kato zeta"],["theta-and-lattices","Lattices and Theta Functions","theta correspondence Siegel-Weil quadratic forms unitary groups lifting"],["strategic-decisions","Game Theory and Incentives","game theory strategic rational agents Bayesian Nash algorithmic mechanism design equilibrium"],["neural-networks","Neural Networks","deep learning machine learning backpropagation gradient descent AI artificial intelligence perceptron"],["machine-learning","Machine Learning","AI classification regression supervised learning model training"],["language-models","How Language Models Work","LLM GPT transformer attention tokens embeddings chatbot AI Claude ChatGPT"],["build-ai-in-rust","Build AI in Rust","program neural network LLM scratch code Rust machine learning"],["work-with-ai","Work Well with AI","prompting prompt engineering chatbot evaluate evidence"],["data-literacy","Read Data with Care","statistics graphs correlation causation percentage news misleading literacy"],["data-science","Data Science","statistics analysis regression classification inference probability"],["decide-well","Make Better Decisions","decision analysis criteria game theory uncertainty choice planning"],["chess-path","Chess","chess openings tactics strategy Kasparov beginner"],["do-research","Do and Publish Research","science paper method experiment hypothesis scientific publishing"],["puzzles","Puzzles and Games","Rubik cube chess game theory fun recreational"],["how-the-mind-works","How the Mind Works","brain neuroscience psychology neurons memory cognition"],["learn-to-learn","Learn How to Learn","study skills memory spaced repetition focus student exam"],["work-and-habits","Habits and Good Work","productivity self-discipline work ethic planning procrastination"],["linguistics","Linguistics","phonetics morphology syntax semantics grammar computational"],["invent-a-language","Invent a Language","conlang constructed language toki pona fiction worldbuilding"],["toki-pona","Speak Toki Pona","constructed language minimal words sitelen"],["history-of-words","Words Through Time","etymology history language change origin writing decipherment"],["think-clearly","Think Clearly","critical thinking logic argument philosophy fallacy reasoning ethics"],["philosophy","Philosophy","epistemology logic ethics reasoning"],["atoms-to-stars","From Atoms to Stars","chemistry nucleus fusion astronomy astrophysics elements"],["chemistry-basics","Matter and Its Reactions","chemistry atoms bonds molecules reactions thermodynamics water"],["thermodynamics","Heat and Entropy","thermodynamics energy second law temperature statistical mechanics engine"],["electricity-from-scratch","Electricity from Scratch","electric power generator circuit magnet energy grid"],["light-and-color","Light and Color","optics lens laser rainbow LED vision"],["waves","Waves You Can Hear and See","wave physics sound light radio interference frequency"],["clean-energy","Energy for a Changing Climate","renewable solar wind nuclear carbon climate electricity"],["telling-time","Telling Time","clocks sundial atomic calendar navigation relativity"],["classical-mechanics","Classical Mechanics","Newton Lagrangian Hamiltonian force energy momentum physics motion"],["electromagnetism-path","Electricity, Magnetism and Light","Maxwell equations field charge current induction waves"],["relativity-path","Special Relativity","Einstein spacetime time dilation Lorentz E=mc2"],["spacetime-and-curvature","Toward Curved Spacetime","general relativity Einstein gravity Riemannian manifold tensor"],["quantum-mechanics","Quantum Mechanics","wave function Schrödinger superposition spin hydrogen uncertainty"],["quantum-information","Quantum Information","quantum computing qubit entanglement teleportation Bell decoherence"],["quantum-math","The Mathematics Behind Quantum Theory","Hilbert space operator spectral theorem Lie groups representation"],["quantum-matter","Quantum Matter","superconductivity condensed matter topological insulator many-body Bose Fermi"],["particle-collisions","Particle Collisions","scattering cross section Feynman diagram collider partial waves"],["quantum-field-theory","Quantum Field Theory","QFT Feynman diagrams renormalization Standard Model gauge particle physics"],["statistical-physics","Statistical Physics","entropy Boltzmann partition function Ising information"],["learn-to-fly","Learn to Fly","aviation airplane pilot lift aerodynamics kite"],["rocket-science","Rocket Science","space orbit Apollo NASA spacecraft launch"],["mechanical-engineering","Mechanical Engineering","engineering stress gears bolts weld machine design"],["build-a-car","Build a Car","automobile engine vehicle welding mechanic garage"],["robotics-path","Robots","robotics automation control motor kinematics AI"],["make-things-at-home","Make Things at Home","DIY project hands on craft maker family weekend"],["design-products","Design a Product","product design prototype engineering iteration manufacturing industrial"],["manufacturing","How Things Are Made","factory production lean machining industry supply"],["structures-and-disasters","When the Ground Shakes and the Wind Blows","earthquake tornado hurricane building damage safety structure"],["models-of-computation","Models of Computation","automata theory theoretical computer science finite state Turing Busy Beaver cellular automaton"],["how-computers-work","How Computers Work","computer architecture CPU operating system memory storage transistor"],["learn-rust","Learn Rust","programming language ownership borrow systems"],["learn-to-program","Learn to Program","coding beginner software development first language"],["compilers","Compilers","parsing lexer code generation LLVM machine code language design"],["websites","Make a Website","HTML CSS JavaScript web development design hosting"],["networks-and-security","Networks and Security","internet cryptography encryption hacking privacy protocol cybersecurity"],["cryptography-path","Cryptography","encryption RSA public key security number theory"],["run-linux","Run Your Own Linux","Gentoo kernel terminal server open source"],["theory-of-computation","What Computers Cannot Do","computability complexity Turing P NP halting algorithm"],["make-a-video-game","Make a Video Game","game development gamedev Bevy Rust level design"],["computer-graphics","Computer Graphics","3D rendering raster ray tracing graphics image"],["databases-and-cloud","Data That Lasts","database SQL cloud storage backend server SSD"],["teach-online","Make Lessons for Others","education teaching author contribute interactive writing"],["telecommunications","Telecommunications","radio signal mobile phone fiber bandwidth information theory"],["biology-basics","Biology from the Cell Up","life science cell evolution ecosystem genetics"],["immune-system","The Immune System","immunology vaccine virus antibody health medicine disease"],["weather-path","Weather","meteorology storm clouds wind pressure tornado forecast"],["climate-path","Climate Change","global warming greenhouse carbon ocean environment"],["fluid-dynamics","Fluid Dynamics","Navier-Stokes turbulence vortex flow aerodynamics"],["ecology-in-the-field","Ecology in the Field","nature plants fieldwork environment biodiversity survey"],["food-from-field-to-bread","From the Field to the Loaf","farming agriculture baking food soil yeast cooking"],["earthquakes","Earthquakes and Moving Continents","plate tectonics geology seismology tsunami volcano"],["clean-water","Clean Water","water treatment desalination environment pollution public health"],["personal-money","Look After Your Money","personal finance saving budget investing stocks retirement interest"],["economics","Economics","capitalism markets money trade strategy"],["start-a-business","Start a Business","entrepreneur startup company marketing selling LLC small business"],["government-and-elections","Government and Elections","democracy politics voting constitution civics populism"],["media-literacy","Messages That Try to Move You","propaganda advertising misinformation meme persuasion news media"],["culture-and-ideas","How Ideas Spread","culture trends viral meme sociology networks"],["creators-rights","Rights for Creators","copyright license public domain music fair use publishing"],["ethics-in-public","Right, Wrong and Public Life","ethics justice political philosophy morality citizenship"],["draw-and-paint","Draw What You See","drawing art perspective color sketch illustration"],["animation-path","Animation","animate cartoon motion flip book film"],["write-stories","Write Stories","fiction writing novel creative worldbuilding plot comedy"],["graphic-design","Graphic Design","logo design flag typography branding visual"],["plan-a-project","Plan a Creative Project","project management design document organize deadline productivity"],["be-funny","Comedy","humor jokes standup meme funny"],["read-and-write-music","Read and Write Music","music theory notation harmony composition rhythm chords"],["produce-a-song","Produce and Release a Song","music production FL Studio DAW beat recording"],["physics-of-music","The Physics of Music","acoustics sound waves instrument harmonics speaker organ"],["strange-tunings","Music Beyond Twelve Notes","microtonal xenharmonic tuning temperament just intonation"],["graphs-and-algorithms","Graphs and Algorithms","graph theory shortest path algorithm computer science network"],["graph-coloring","Coloring and Scheduling","graph coloring chromatic number four color theorem timetable register allocation"],["random-networks","Networks Made by Chance","random graphs Erdős Rényi giant component enumeration probabilistic method"],["unavoidable-patterns","Patterns Nobody Can Avoid","extremal Ramsey Turán combinatorics"],["draw-networks","Draw a Network","graph drawing planar crossing layout visualization geometric topological"],["networks-everywhere","Networks Everywhere","network science social internet ecology connections"],["become-a-california-lawyer","Become a Lawyer in California","law school bar exam attorney license"],["contract-law","Contracts","contract agreement breach damages offer acceptance remedies"],["injury-law","Injuries and Torts","torts negligence liability personal injury defamation products"],["constitutional-law","Constitutional Law","constitution civil rights due process equal protection free speech Congress president"],["family-and-estates","Families and Estates","community property wills trusts divorce inheritance family law"],["rehearse-the-bar-exam","Rehearse the Bar Exam","bar prep study plan performance test multiple choice MBE essay practice"],["criminal-law","Crime and the Accused","criminal law procedure police evidence rights"],["property-law","Land, Homes and Mortgages","real estate property law deed landlord mortgage"],["going-to-court","Going to Court","civil procedure lawsuit litigation trial judge jury evidence"],["law-for-business","Law for Business","corporations partnership LLC agency employment contract"],["read-the-law","Law for Citizens","constitution legal civics statutes cases rights"]].map(([id,name,find])=>({name,text:'Focused lesson path',url:'paths.html#path/'+id,icon:'branch',plain:normalized(name),find:normalized(name+' '+find)}));
// One search for the whole site. It returns parts of the site and subjects, then titles, then sections, each with the best match first.
function siteSearch(term){
 const words=searchWords(term),key=words.join(' '),fits=text=>words.every(w=>text.includes(w));
 if(!key)return {places:[],titles:[],sections:[]};
 const about=library.filter(p=>p.kind==='page').map(p=>({name:p.name,text:p.id==='releases'?'Research papers and site updates':'What this site is and how it is made',url:p.url,icon:p.id==='releases'?'news':'info',find:normalized(p.name+' '+p.aliases)}));
 const shelves=Object.entries(subjects).map(([slug,name])=>({name,text:'Browse this subject',url:'lessons.html#'+slug,icon:'book',find:normalized(name)}));
 sectionIndex??=library.flatMap(p=>p.parts.map(([id,name])=>({p,id,name,plain:normalized(name)})));
 const rank=t=>t.plain===key?0:!fits(t.plain)?4:t.plain.includes(key)?1:2;
 const routes=pathPlaces.filter(q=>fits(q.find)).sort((a,b)=>Number(fits(b.plain))-Number(fits(a.plain))).slice(0,4);
 return {
  places:[...[...places,...shelves,...about].filter(q=>fits(q.find)),...routes],
  titles:titleMatches(browseIndex.filter(t=>t.p.kind!=='page'),words),
  sections:sectionIndex.map(t=>({...t,score:fits(t.plain+' '+(window.searchTerms?.[t.p.id]?.[t.id]||''))?rank(t):9})).filter(t=>t.score<9).sort((a,b)=>a.score-b.score)
 }
}
// The text of the pages is a large file, so it loads with the first search. Only the panel that is open now hears that it is ready.
let textState='',textReady;
function loadText(ready){
 textReady=ready
 if(window.searchTerms||textState==='loading')return
 const loader=document.createElement('script')
 textState='loading';loader.src='assets/search.js'
 loader.onload=()=>{textState='';textReady()}
 loader.onerror=()=>{textState='failed';loader.remove();textReady();toast('Full text unavailable. Searching titles and headings.')}
 document.head.appendChild(loader)
}
function search(){openBrowse('start','all','',true)}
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
  const matching=titleMatches(browseIndex,wanted)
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
  sections.forEach((el,i)=>{
   const own=shown.filter(b=>el.contains(b))
   $$('#toc a')[i]?.classList.toggle('allDone',own.length>0&&own.every(b=>b.checked))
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


// An active route is an explicit choice. Browsing another page never replaces it.
const journey=(()=>{
 const slot='learning-route-v1',byId=new Map(library.map(p=>[p.id,p]))
 const stop=k=>['lesson','tutorial'].includes(byId.get(k)?.kind)
 const part=(k,a)=>byId.get(k)?.parts.find(([id])=>id===a)
 const parse=(raw,otherwise)=>{try{return JSON.parse(raw)||otherwise}catch{return otherwise}}
 const done=k=>{
  const p=byId.get(k)
  if(pref(p.key+'-done')==='yes')return true
  const ticks=parse(pref(p.key+'-steps'),[])
  return p.kind==='tutorial'&&p.steps>0&&Array.isArray(ticks)&&ticks.length>=p.steps
 }
 function read(){
  const r=parse(pref(slot),null)
  if(!r||!Array.isArray(r.ids)||!r.ids.length||r.ids.at(-1)!==r.goal||
     !r.ids.every(stop)||new Set(r.ids).size!==r.ids.length)return null
  if(!part(r.goal,r.focus)){r.focus='';r.achieved=false}
  return r
 }
 const finished=(r,k)=>done(k)||(k===r.goal&&!!r.focus&&r.achieved===true)
 const pending=r=>r.ids.find(k=>!finished(r,k))
 const address=(k,a)=>byId.get(k).url+(a&&part(k,a)?'#'+a:'')
 const plan=(k,a='')=>'paths.html#plan/'+k+(part(k,a)?'/'+a:'')
 const remember=(k,a)=>pref(byId.get(k).key+'-place',a)
 function resume(r,k){
  const saved=pref(byId.get(k).key+'-place')
  const a=part(k,saved)?saved:k===r.goal?r.focus:''
  return address(k,a)
 }
 function save(ids,mode,focus,name='',from=''){
  // A lesson path has a name of its own, and "from" is its address on Lesson Paths.
  const goal=ids.at(-1),r={ids,goal,mode,focus,...(name&&{name,from})}
  const old=read()
  // A newly selected section takes precedence over an earlier visit to this goal.
  if(part(goal,focus)&&(old?.goal!==goal||old.focus!==focus))remember(goal,focus)
  pref(slot,JSON.stringify(r))
  return r
 }
 function render(){
  const host=$('#activeRoute')
  if(!host)return
  const r=read(),end=$('#nextOnRoute')
  host.hidden=!r
  if(end)end.hidden=true
  if(body.dataset.page==='index'&&$('#resumeRecent'))$('#resumeRecent').hidden=!!r||!$('#resumeRecent').href
  if(body.dataset.page==='paths'&&r)$('#pathNow').hidden=true
  const mark=$('#sectionGoal')
  if(mark)mark.hidden=true
  if(!r){host.replaceChildren();return}
  const next=pending(r),goal=byId.get(r.goal),here=page?.id===next&&!!next
  const name=k=>esc(byId.get(k).name)
  const link=(url,label)=>'<a href="'+url+'">'+label+'</a>'
  const n=r.ids.filter(k=>finished(r,k)).length
  const title=r.name?esc(r.name):esc(goal.name)+(r.focus?' · '+esc(part(r.goal,r.focus)[1]):'')
  const jump=next&&resume(r,next)
  const section=next&&part(next,jump.split('#')[1])
  const label=next?(section?name(next)+' · '+esc(section[1]):name(next)):''
  const action=next?link(jump,(here?'Resume · ':r.ids.includes(page?.id)?'Continue · ':'Return · ')+label+' →'):link('paths.html','Choose another path →')
  const walking=here&&(!section||section[0]===location.hash.slice(1))
  host.innerHTML='<div class="routeLine"><strong>'+(r.name?(next?'Your path · ':'Path finished · '):next?'Your goal · ':'Goal reached · ')+title+'</strong><span>'+n+' of '+r.ids.length+' finished</span></div>'+
   (walking?'':action)+'<details><summary>Your route</summary><ol>'+r.ids.map(k=>'<li>'+link(address(k,k===r.goal?r.focus:''),name(k))+(finished(r,k)?' · Finished':next===k?' · Next':'')+'</li>').join('')+
   '</ol>'+link(r.name?'paths.html#'+esc(r.from):plan(r.goal,r.focus),r.name?'See this path':'Review route')+' <button type="button" id="leaveRoute">Leave route</button><small>Your completed work stays saved.</small></details>'
  $('#leaveRoute').onclick=()=>{pref(slot,'');render();journey.onLeave?.();toast('Route cleared. Your progress is saved.')}
  if(page?.id===r.goal&&r.focus&&!done(r.goal)&&(here||r.achieved)){
   const section=document.getElementById(r.focus)
   if(section){
    const panel=mark||document.createElement('div')
    panel.id='sectionGoal';panel.hidden=false
    panel.innerHTML='<strong>'+esc(part(r.goal,r.focus)[1])+'</strong> <button type="button" class="secondary" id="goalDone">'+(r.achieved?'Goal reached · Undo':'Finish this goal')+'</button><small>This only records the section. The whole page has its own finish button.</small>'
    if(panel.parentElement!==section)section.appendChild(panel)
    $('#goalDone').onclick=()=>{r.achieved=!r.achieved;pref(slot,JSON.stringify(r));render();$('#goalDone')?.focus({preventScroll:true})}
   }
  }
  if(end&&r.ids.includes(page?.id)){
   end.hidden=false
   end.innerHTML=next?(here?(r.focus&&r.goal===next?link('#'+r.focus,'Finish your goal in '+esc(part(r.goal,r.focus)[1])):'Mark this stop as finished to continue along your route.'):action):'Goal reached. '+action
  }
 }
 function track(){
  const r=read()
  if(!r||!page||pending(r)!==page.id)return
  const a=current?.id
  if(a&&a!=='overview'&&part(page.id,a))remember(page.id,a)
 }
 addEventListener('pagehide',track)
 addEventListener('pageshow',render)
 addEventListener('storage',e=>{if(!e.key||e.key==='cp-'+slot||/-done$|-place$|-steps$/.test(e.key))render()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)track()})
 document.addEventListener('change',e=>{if(e.target.matches?.('[data-step]'))render()})
 document.addEventListener('click',e=>{
  if(e.target.closest?.('#pathFinish,#stopDone,#stepClear'))queueMicrotask(render)
 })
 render()
 return {read,save,render,pending,resume,plan,part,done}
})()
