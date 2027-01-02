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
let storageUnavailable=false
function pref(k,v){
 if(v!==undefined)cache[k]=v;
 if(storageUnavailable)return cache[k];
 try{if(v!==undefined)localStorage.setItem('cp-'+k,v);const stored=localStorage.getItem('cp-'+k);if(stored!==null)cache[k]=stored;return stored??cache[k]}catch{storageUnavailable=true;return cache[k]}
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
const appearance={theme:'light',palette:'classic',font:'Original',zoom:'100',width:'Normal',density:'Comfortable',spacing:'no',contrast:'no',links:'no',motion:'no'};
const media=q=>typeof matchMedia==='function'?matchMedia(q):{matches:false};
const darkOS=media('(prefers-color-scheme: dark)'),stillOS=media('(prefers-reduced-motion: reduce)');
if(!pref('reduce-motion')&&['yes','no','full'].includes(pref('motion'))) {
 pref('reduce-motion',pref('motion'));
 pref('motion','');
}
// The setting is yes, no or full. Full means that the reader wants motion here although the device asks for less.
const reduceMotion=()=>pref('reduce-motion')==='yes'||stillOS.matches&&pref('reduce-motion')!=='full';
function allowMotion(on){pref('reduce-motion',on?(stillOS.matches?'full':'no'):'yes');stylePage()}
const zoomLevel=()=>Math.min(175,Math.max(90,Number(pref('zoom'))||Math.round(Number(pref('size')||1.13)/1.13*100)||100));
// The logo in the header is drawn in the main color of the palette. The icon in the browser tab is redrawn to match.
function paintIcon(){
 const link=$('link[rel="icon"]'),mark=$('.brand svg');
 if(typeof getComputedStyle!=='function'||!link||!mark?.outerHTML)return;
 const color=getComputedStyle(body).getPropertyValue('--red').trim();
 link.href='data:image/svg+xml,'+encodeURIComponent(mark.outerHTML.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"').replace('currentColor',color))
}
function stylePage(){
 const theme=pref('theme')||'light';
 const dark=theme==='system'?darkOS.matches:theme==='dark'||theme==='midnight';
 body.classList.toggle('dark',dark);
 body.classList.toggle('midnight',theme==='midnight');
 body.dataset.theme=theme;
 const quick=$('.quickTheme');quick.innerHTML=icon(dark?'sun':'moon');
 quick.title=dark?'Use light theme':'Use dark theme';quick.setAttribute('aria-label',quick.title);
 body.dataset.palette=pref('palette')||'classic';
 body.dataset.font=pref('font')||'Original';
 body.dataset.width=pref('width')||'Normal';
 body.dataset.density=pref('density')||'Comfortable';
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
 const choices = {
  theme:['Theme', {light:'Light', dark:'Dark', midnight:'Midnight', system:'Follow device'}],
  palette:['Accent', {classic:'Classic red', rust:'Rust', sunset:'Coral', sunflower:pref('theme')==='dark'||pref('theme')==='midnight'?'Sunflower':'Ochre', mocha:'Mocha', monochrome:'Monochrome', sea:'Ocean', forest:'Forest', plum:'Plum', sand:'Parchment'}],
  font:['Typeface', {'Original':'Original', 'Sans serif':'Sans serif', Serif:'Serif', Verdana:'Verdana', Mono:'Monospace'}],
  width:['Line length', {Normal:'Standard', Narrow:'Narrow', Wide:'Wide'}],
  density:['Line spacing', {Comfortable:'Comfortable', Compact:'Compact', Spacious:'Spacious'}]
 }
 const toggles = {contrast:'Higher contrast', links:'Underline links', spacing:'Extra word and letter spacing', motion:'Reduce motion'}
 const select = key => {
  const [title, values] = choices[key]
  const options = Object.entries(values).map(([v,label])=>'<option value="'+v+'">'+label+'</option>').join('')
  return '<label>'+title+'<select id="opt-'+key+'">'+options+'</select></label>'
 }
 const flags = Object.entries(toggles).map(([k,v])=>
  '<label class="toggleRow"><input type="checkbox" id="opt-'+k+'"><span>'+v+'</span></label>').join('')
 openDialog('Settings',
  '<div id="options"><section class="settingsSection"><h4>Appearance</h4><div class="settingsGrid">'+select('theme')+select('palette')+'</div>'+
  '<div class="palettePreview" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>'+
  '<small id="contrastNote" hidden>Higher contrast overrides your accent. Your selection is saved.</small></section>'+
  '<section class="settingsSection"><h4>Reading</h4><div class="settingsGrid">'+select('font')+select('width')+select('density')+'</div>'+
  '<div class="readingSample"><strong>Reading preview</strong><p>A drop of water rises from the sea. <a href="about.html#journey">Follow its journey</a> through a cloud.</p></div>'+
  '<label class="zoomRow">Text size <output id="zoomValue" for="opt-zoom"></output><input type="range" min="90" max="175" id="opt-zoom"></label></section>'+
  '<section class="settingsSection"><h4>Accessibility</h4><div class="settingsGrid">'+flags+'</div>'+
  '<small id="motionNote" hidden>Your device requests less motion. Clear “Reduce motion” to play animations here.</small></section>'+
  '<p class="prefsNote" id="settingsState" role="status"></p></div>'+
  '<div class="prefButtons"><button class="secondary" id="resetAppearance">Restore defaults</button><button class="primary" data-action="close">Done</button></div>',
  'settings')
 const control = key => $('#opt-'+key)
 function refreshSettings(){
  for(const k of Object.keys(choices)){
   const saved = pref(k)
   control(k).value = Object.hasOwn(choices[k][1], saved) ? saved : appearance[k]
  }
  for(const k of Object.keys(toggles)) control(k).checked = k==='motion' ? reduceMotion() : pref(k)==='yes'
  const sunflower = control('palette').querySelector('option[value="sunflower"]')
  if(sunflower) sunflower.textContent = pref('theme')==='dark'||pref('theme')==='midnight' ? 'Sunflower' : 'Ochre'
  control('zoom').value = zoomLevel()
  control('zoom').setAttribute('aria-valuetext', zoomLevel()+' percent')
  $('#zoomValue').textContent = zoomLevel()+'%'
  $('#motionNote').hidden = !stillOS.matches
  $('#contrastNote').hidden = !control('contrast').checked
  $('#settingsState').textContent = storageUnavailable ? 'Storage is unavailable. These changes apply to this page only.' : 'Changes apply immediately and are saved in this browser.'
 }
 for(const key of Object.keys(appearance)){
  const input = control(key)
  input.oninput = () => {
   if(key==='motion') allowMotion(!input.checked)
   else {
    pref(key, key in toggles ? (input.checked ? 'yes' : 'no') : input.value)
    stylePage()
   }
   refreshSettings()
  }
 }
 $('#resetAppearance').onclick = () => {
  for(const [key,v] of Object.entries(appearance)) pref(key==='motion'?'reduce-motion':key, v)
  stylePage()
  refreshSettings()
  $('#settingsState').textContent = 'Defaults restored. '+$('#settingsState').textContent
 }
 stillOS.addEventListener?.('change',refreshSettings)
 modal.addEventListener('close',()=>stillOS.removeEventListener?.('change',refreshSettings),{once:true})
 refreshSettings()
 modal.scrollTop=0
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
const kindNames={lesson:'Lessons',tutorial:'Tutorials',case:'Case studies',sim:'Simulations',project:'Projects',test:'Tests',term:'Glossary',release:'Releases'};
const kindLabels={lesson:'Lesson',tutorial:'Tutorial',case:'Case study',sim:'Simulation',project:'Project',test:'Test',term:'Glossary',release:'Release',page:'About this site'};
const browseLabel=p=>[kindLabels[p.kind],p.reviewStatus?.replace(/^./,c=>c.toUpperCase()),p.category||subjects[p.cats[0]],p.kind==='sim'?'':p.time||p.length.split(' · ')[0].replace(' read','')].filter(Boolean).join(' · ');
const fileName=p=>normalized(p.name).replace(/^(the|an?) /,'');
// Browse and Search open the same panel. An empty field shows ways in, a subject or a format lists its titles from A to Z, and words search titles and the text of every page.
const partIcons={lesson:'book',tutorial:'tools',case:'case',sim:'play',project:'tools',test:'quiz',term:'term',release:'news',section:'section',page:'info'};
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
  const more=$('#browseMore'),target=start||words.length?null:kind==='all'||kind==='lesson'?['lessons.html#'+place,'Show as cards']:{tutorial:['lessons.html#tutorials','All tutorials'],case:['lessons.html#cases','All case studies'],sim:['topics.html'+(place==='all'?'':'#'+place),'Open Laboratory'],project:['projects.html','All projects'],test:['tests.html','Open Tests'],term:['lessons.html#glossary','Open the Glossary'],release:['releases.html','Open Releases']}[kind];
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
const subjects=__SUBJECTS__,movedSubjects=__MOVED__;
// Laboratory, project and assessment destinations share the directory index.
const extras=__DIRECTORY__;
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
 {name:'Releases',text:'Learn about new content',url:'releases.html',icon:'news',find:'releases announcements news versions updates changelog release notes'},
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
const pathPlaces=__TRAILS__.map(([id,name,find])=>({name,text:'Focused lesson path',url:'paths.html#path/'+id,icon:'branch',plain:normalized(name),find:normalized(name+' '+find)}));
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

