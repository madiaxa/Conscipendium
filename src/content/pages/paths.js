;(()=>{
// Lesson Paths. The lists are plain HTML from paths.py. This file adds filters, the reader’s progress, the view of one path, the route planner and a path of the reader’s own.
// Every record stays under the same keys as before: a page’s own key for a bookmark, -steps for ticks in a tutorial and "answers" for tests.
// Two keys are new: -seen lists the sections a reader has reached, and -done says that the reader marked the page as finished.
const known=id=>library.find(p=>p.id===id)
const list=key=>{try{const v=JSON.parse(pref(key)||'[]');return Array.isArray(v)?v:[]}catch{return []}}
const count=(n,word)=>n+' '+word+(n===1?'':'s')
function answered(id){
 if(typeof answerKeys==='undefined'||!answerKeys[id])return null
 let memory={}
 try{memory=JSON.parse(pref('answers')||'{}')||{}}catch{}
 const keys=answerKeys[id].split(' ')
 return {right:keys.filter(k=>memory[k]===1).length,tried:keys.filter(k=>k in memory).length,all:keys.length}
}
function progress(p){
 const guide=p.kind==='tutorial',parts=p.parts.map(x=>x[0])
 const reached=guide?Math.min(p.steps,list(p.key+'-steps').length):list(p.key+'-seen').filter(id=>parts.includes(id)).length
 const all=guide?p.steps:parts.length,test=answered(p.id)
 const done=pref(p.key+'-done')==='yes'||(guide&&reached===all)
 const begun=reached>0||(test&&test.tried>0)
 let text=done?'Finished':reached?reached+' of '+count(all,guide?'step':'section'):begun?'Started':''
 return {done,begun,text,reached,all,test,saved:pref(p.key)==='yes'}
}
function setDone(p,yes){pref(p.key+'-done',yes?'yes':'no')}

if(page&&pathData.stops[page.id]){
 const button=$('#pathFinish')
 $('.planHere').href=journey.plan(page.id)
 const draw=()=>{
  const done=pref(page.key+'-done')==='yes'
  button.textContent=done?'Finished. Undo':'Mark as finished'
  button.setAttribute('aria-pressed',String(done))
 }
 button.hidden=false
 button.onclick=()=>{setDone(page,pref(page.key+'-done')!=='yes');draw()}
 draw()
 if(page.kind==='lesson'&&typeof IntersectionObserver==='function'){
  // A section counts as reached when it crosses the middle of the window.
  const slot=page.key+'-seen',seen=new Set(list(slot))
  const watch=new IntersectionObserver(rows=>{
   const size=seen.size
   rows.forEach(r=>{if(r.isIntersecting&&r.target.id!=='overview')seen.add(r.target.id)})
   if(seen.size>size)pref(slot,JSON.stringify([...seen]))
  },{rootMargin:'-50% 0px -50% 0px'})
  sections.forEach(el=>watch.observe(el))
  if(typeof signal!=='undefined'&&signal instanceof AbortSignal)signal.addEventListener('abort',()=>watch.disconnect())
 }
}

if(body.dataset.page==='paths'){
 const stopOf=id=>pathData.stops[id],mapOf=id=>pathData.maps.find(m=>m.id===id)
 const span=n=>[n>=60?Math.floor(n/60)+' hr':'',n%60||!n?n%60+' min':''].filter(Boolean).join(' ')
 // Every page that leads to this one, on any map. A page comes after all that it needs.
 // Of the pages that are ready, the first one in the order of the maps comes next, so a route stays on one map as long as it can.
 const order=pathData.maps.flatMap(m=>m.pages)
 function routeTo(id,focused=false){
  const needs=k=>focused?stopOf(k).focused:stopOf(k).before
  const all=new Set([id])
  for(const k of all)needs(k).forEach(b=>all.add(b))
  const left=order.filter(k=>all.has(k)),way=[]
  while(left.length){
   const i=left.findIndex(k=>needs(k).every(b=>way.includes(b)))
   way.push(...left.splice(i,1))
  }
  return way
 }
 let shownMap

 const trailOf=id=>pathData.trails.find(t=>t.id===id)
 const savedPaths=()=>list('paths-saved').filter(trailOf)
 const isDone=id=>progress(known(id)).done
 const minutesOf=ids=>ids.reduce((n,id)=>n+stopOf(id).mins,0)
 // Tutorials have their own times, so a tutorial counts as an hour in the filters and drawings only.
 const weight=ids=>ids.reduce((n,id)=>n+(stopOf(id).mins||60),0)
 const amount=ids=>{
  const guides=ids.filter(id=>known(id).kind==='tutorial').length,lessons=ids.length-guides
  return [lessons?count(lessons,'lesson')+' · about '+span(minutesOf(ids)):'',guides?count(guides,'tutorial'):''].filter(Boolean).join(' + ')
 }
 const levelNames=['No background needed','Some background','Advanced']
 // Put pages into an order that works. Pages between two chosen ones still decide which comes first.
 function arrange(ids){
  const left=order.filter(k=>ids.includes(k)),far=new Map(left.map(k=>[k,new Set(routeTo(k,true))])),way=[]
  while(left.length){
   const i=left.findIndex(k=>left.every(b=>b===k||!far.get(k).has(b)))
   way.push(...left.splice(i,1))
  }
  return way
 }

 function drawProgress(){
  const states=new Map(order.map(id=>[id,progress(known(id))])),kept=savedPaths()
  for(const map of pathData.maps){
   const done=map.pages.filter(id=>states.get(id).done).length
   const text=done?' · '+done+' of '+map.pages.length+' finished':map.pages.some(id=>states.get(id).begun)?' · Started':''
   for(const el of [$('[data-broad="'+map.id+'"] .trailState'),$('#'+map.id+' .pathShare')])if(el)el.textContent=text
  }
  $$('[data-dot]').forEach(mark=>{
   const s=states.get(mark.dataset.dot)
   mark.classList.toggle('done',s.done);mark.classList.toggle('begun',!s.done&&s.begun)
  })
  for(const id of order){
   const s=states.get(id),el=document.getElementById(id)
   if(!el)continue
   el.classList.toggle('done',s.done);el.classList.toggle('begun',!s.done&&s.begun)
   el.querySelector('.stopState').textContent=[s.text,s.saved?'Saved':''].filter(Boolean).join(' · ')
  }
  $$('.trail').forEach(el=>{
   const t=trailOf(el.dataset.trail),left=t.pages.filter(id=>!states.get(id).done),done=t.pages.length-left.length
   el.querySelector('.trailState').textContent=(!done?'':left.length?' · '+done+' of '+t.pages.length+' finished'+(minutesOf(left)?', about '+span(minutesOf(left))+' left':''):' · Finished')+(kept.includes(t.id)?' · Saved':'')
  })
  $$('.pathBranch').forEach(el=>{
   const all=[...el.querySelectorAll('.stop')],done=all.filter(x=>x.classList.contains('done')).length
   el.querySelector('.branchDone').textContent=done?' · '+done+' of '+all.length+' finished':''
  })
 }
 // Resource ids are scoped by format. A simulation may share its id with a tutorial.
 const resources=new Map(library.map(p=>[p.kind+':'+p.id,p]))
 for(const p of extras)resources.set(p.kind+':'+p.url.split('#')[1],p)
 const resource=(kind,key)=>resources.get(kind+':'+key)
 const formats=['sim','tutorial','case','project','test','term']
 const anchor=p=>'<a href="'+p.url+'">'+esc(p.name)+'</a>'
 function companions(stop){
  return [...formats,'lesson'].map(kind=>{
   const ids=stop.links[kind]
   if(!ids||kind==='test')return ''
   return '<details class="stopResources"><summary>'+kindNames[kind]+' · '+ids.length+'</summary><ul>'+ids.map(k=>'<li>'+anchor(resource(kind,k))+'</li>').join('')+'</ul></details>'
  }).join('')
 }
 // Each shelf belongs to one map. Keep long lists out of the tunnels and leave every stop in place.
 function mapLinks(id){
  const host=$('[data-map-links="'+id+'"]')
  if(!host||!host.hidden)return
  const map=mapOf(id)
  const groups=formats.map(kind=>{
   const links=new Map()
   const add=(key,k)=>{if(!links.has(key))links.set(key,new Set());links.get(key).add(k)}
   for(const k of map.pages){
    if(kind==='tutorial'&&known(k).kind==='tutorial')add(k,k)
    for(const key of stopOf(k).links[kind]||[])add(key,k)
   }
   return {kind,links}
  }).filter(g=>g.links.size)
  host.innerHTML='<div class="mapTools" role="group" aria-label="Explore connections on this map">'+groups.map(({kind,links})=>'<button type="button" data-links="'+kind+'" aria-expanded="false" aria-controls="connections-'+id+'">'+kindNames[kind]+' <b>'+links.size+'</b></button>').join('')+'</div><div id="connections-'+id+'" class="mapShelf" hidden></div>'
  host.hidden=false
  const panel=host.querySelector('.mapShelf')
  for(const button of host.querySelectorAll('[data-links]'))button.onclick=()=>{
   const show=button.getAttribute('aria-expanded')!=='true'
   for(const other of host.querySelectorAll('[data-links]'))other.setAttribute('aria-expanded',String(show&&other===button))
   panel.hidden=!show
   if(!show){panel.innerHTML='';return}
   const {kind,links}=groups.find(g=>g.kind===button.dataset.links)
   const items=[...links].map(([key,stops])=>[resource(kind,key),stops]).sort(([a],[b])=>fileName(a).localeCompare(fileName(b),'en'))
   panel.innerHTML='<p>Open a title or select a connected stop to see where it fits.</p><ul>'+items.map(([p,stops])=>'<li>'+anchor(p)+'<div>'+[...stops].map(k=>'<button type="button" data-stop="'+k+'">'+esc(p===known(k)?'Show this stop':known(k).name)+'</button>').join('')+'</div></li>').join('')+'</ul>'
  }
 }
 function focusedLinks(id){
  const through=pathData.trails.filter(t=>t.pages.includes(id))
  return through.length?'<details class="stopResources"><summary>Focused paths · '+through.length+'</summary><ul>'+through.map(t=>'<li><a href="#path/'+t.id+'">'+esc(t.name)+'</a></li>').join('')+'</ul></details>':''
 }
 function details(id){
  const p=known(id),stop=stopOf(id),s=progress(p),guide=p.kind==='tutorial'
  const kinds={next:'Next on this branch',branch:'New branch',lead:'Another path',near:'Another branch'}
  const test=s.test?(s.test.tried?s.test.right+' of '+s.test.all+' questions answered correctly':count(s.test.all,'question')+', none tried yet'):''
  const way=stop.before.filter(k=>!stop.required.includes(k))
  const row=(name,items)=>items.length?'<div><dt>'+name+'</dt><dd>'+items.join(' · ')+'</dd></div>':''
  const prep=row('Assumes',stop.required.map(k=>anchor(known(k))))+
   row('Suggested first',way.map(k=>anchor(known(k))))+
   row('Quick review',stop.review.map(([url,title,name])=>'<a href="'+url+'">'+esc(name)+' · '+esc(title)+'</a>'))
  openDialog(esc(p.name),'<div class="stopCard"><p class="stopWhere">'+esc(mapOf(stop.map).name)+' / '+esc(stop.branch)+'</p><p>'+esc(stop.about)+'</p><dl><div><dt>'+(guide?'Time':'Study time')+'</dt><dd>'+(guide?'':'About ')+esc(stop.time)+'</dd></div>'+
   prep+
   '<div><dt>Progress</dt><dd>'+(s.text||'Not started')+'</dd></div>'+(test?'<div><dt>Test</dt><dd>'+test+'</dd></div>':'')+'</dl>'+
   '<div class="stopButtons"><a class="primary" href="'+p.url+'">Open '+(guide?'tutorial':'lesson')+'</a>'+(s.test?'<a class="secondary" href="tests.html#'+id+'">Take the test</a>':'')+
   '<button type="button" class="secondary" id="stopSave" aria-pressed="'+s.saved+'">'+(s.saved?'Remove from saved':'Save for later')+'</button><button type="button" class="secondary" id="stopDone" aria-pressed="'+s.done+'">'+(s.done?'Mark as not finished':'Mark as finished')+'</button><button type="button" class="secondary" id="stopRoute">Plan a route here</button><button type="button" class="secondary" id="stopMine" aria-pressed="'+minePages().includes(id)+'">'+(minePages().includes(id)?'Remove from your own path':'Add to your own path')+'</button></div>'+
   focusedLinks(id)+companions(stop)+
   (stop.next.length?'<h4>From here you can go to</h4><ul class="stopNext">'+stop.next.map(([to,kind])=>'<li><button type="button" data-stop="'+to+'"><small>'+kinds[kind]+(kind==='lead'?' · '+esc(mapOf(stopOf(to).map).name):kind==='next'?'':' · '+esc(stopOf(to).branch))+'</small><strong>'+esc(known(to).name)+'</strong><span>'+esc(stopOf(to).time)+'</span></button></li>').join('')+'</ul>':'')+'</div>')
  const redraw=focus=>{refresh();details(id);$(focus).focus()}
  $('#stopSave').onclick=()=>{pref(p.key,s.saved?'no':'yes');redraw('#stopSave')}
  $('#stopDone').onclick=()=>{
   setDone(p,!s.done)
   // Ticks can finish a tutorial by themselves, so they are cleared together with the mark.
   if(s.done&&guide&&s.reached===s.all)pref(p.key+'-steps','[]')
   redraw('#stopDone')
  }
  modal.scrollTop=0
  $('#stopRoute').onclick=()=>{modal.close();location.hash='plan/'+id}
  $('#stopMine').onclick=()=>{const own=minePages();changeMine(own.includes(id)?own.filter(k=>k!==id):[...own,id]);redraw('#stopMine')}
 }

 // The route planner
 let goal='moon',pace=Number(pref('paths-pace'))||3,start='',focusPart=''
 // Only the planner needs the section index. No test questions are downloaded here.
 const candidates=[]
 for(const id of order){
  const p=known(id),stop=stopOf(id)
  const add=(label,anchor,kind,aliases='')=>candidates.push({id,label,anchor,kind,
   text:normalized(label+' '+p.name+' '+aliases),title:normalized(label)})
  add(p.name,'',p.kind==='lesson'?'Lesson':'Tutorial',p.aliases+' '+p.topic+' '+p.path)
  for(const [a,name,outcome] of stop.chapters||[])add(name,a,'Chapter opening',outcome)
  for(const [,name,a] of stop.skills)add(name,a,'Skill')
  for(const [a,title] of p.parts)if(a!=='overview'&&a!=='sources')add(title,a,'Section')
  for(const [term,a] of stop.concepts)add(known(term).name,a,'Concept',known(term).aliases)
 }
 function matches(query){
  const key=normalized(query),words=key.split(' ')
  if(!key)return []
  const score=c=>c.title===key?0:c.title.startsWith(key)?1:words.every(w=>c.title.includes(w))?2:3
  // A matching page name alone should not fill the list with its unrelated sections.
  const hits=candidates.filter(c=>words.every(w=>c.text.includes(w))&&
   (!c.anchor||words.some(w=>c.title.includes(w))||!words.every(w=>normalized(known(c.id).name).includes(w))))
  hits.sort((a,b)=>score(a)-score(b)||Number(!!a.anchor)-Number(!!b.anchor))
  const unique=new Map()
  for(const c of hits){
   const key=c.id+'#'+c.anchor
   if(!unique.has(key))unique.set(key,c)
  }
  return [...unique.values()]
 }
 const field=$('#goalSearch'),hits=$('#goalHits')
 let results=[],shown=0
 function showHits(){
  const from=shown
  shown=Math.min(results.length,shown+16)
  hits.innerHTML=results.slice(0,shown).map((r,i)=>'<button type="button" data-goal-hit="'+i+'">'+esc(r.label)+'<small>'+r.kind+' · '+esc(r.anchor?known(r.id).name:known(r.id).path)+'</small></button>').join('')+
   (shown<results.length?'<button type="button" data-more-goals>Show more results</button>':'')
  if(from)hits.querySelector('[data-goal-hit="'+from+'"]').focus()
  else hits.scrollTop=0
 }
 field.oninput=()=>{
  results=matches(field.value)
  $('#goalCount').textContent=!field.value.trim()?'':results.length?(results.length===1?'1 match':results.length+' matches'):'No match. Try a shorter phrase or choose a page below.'
  shown=0;showHits()
 }
 function selectHit(r){
  field.value='';field.oninput()
  start='';setGoal(r.id,r.anchor)
  $('#beginRoute').focus()
 }
 hits.onclick=e=>{
  if(e.target.closest('[data-more-goals]')){showHits();return}
  const b=e.target.closest('[data-goal-hit]')
  if(b)selectHit(results[b.dataset.goalHit])
 }
 field.onkeydown=e=>{
  if(e.key==='Enter'&&results.length){e.preventDefault();selectHit(results[0])}
  if(e.key==='ArrowDown'&&results.length){e.preventDefault();hits.querySelector('button').focus()}
 }
 function restoreGoal(){
  const [action,original,oldAnchor]=location.hash.slice(1).split('/');
  const merge=typeof mergedLessons!=='undefined'?mergedLessons[original]:null;
  const k=merge?merge.target:original;
  const anchor=merge?(merge.anchors[oldAnchor]||merge.entry):oldAnchor;
  const saved=journey.read()
  if(action!=='plan'||!order.includes(k))return false
  if(saved?.goal===k&&saved.focus===(anchor||'')){
   $('#routeMode').value=saved.mode==='focused'?'focused':'full'
   start=journey.pending(saved)||''
  }else start=''
  setGoal(k,journey.part(k,anchor)?anchor:'')
  return true
 }
 function refresh(){drawProgress();drawForYou();drawNow();drawRoute();drawMine();if(shownTrail)drawTrail()}
 journey.onLeave=refresh
 function drawRoute(){
  const standard=routeTo(goal),shorter=routeTo(goal,true)
  const focused=$('#routeMode').value==='focused'
  const active=journey.read(),section=journey.part(goal,focusPart)
  const reached=active?.goal===goal&&active.focus===focusPart&&active.achieved
  const full=focused?shorter:standard,open=reached?[]:full.filter(id=>!progress(known(id)).done)
  const sectionTime=section&&stopOf(goal).sectionMinutes?.[focusPart]
  // A reader who knows the beginning can start further along.
  if(!open.includes(start))start=open[0]||''
  $('#startPick').innerHTML=open.map(id=>'<option value="'+id+'"'+(id===start?' selected':'')+'>'+esc(known(id).name)+'</option>').join('')
  $('#startPick').disabled=open.length<2
  const way=reached?active.ids:start?full.filter((id,i)=>i>=full.indexOf(start)||!open.includes(id)):full,left=open.filter(id=>way.includes(id)),mins=left.reduce((n,id)=>n+(id===goal&&sectionTime?sectionTime:stopOf(id).mins),0)
  const lessons=left.filter(id=>known(id).kind==='lesson').length,guides=left.length-lessons,weeks=Math.ceil(mins/60/pace)
  const partial=sectionTime&&left.includes(goal),whole=lessons-(partial?1:0)
  const amount=[whole?count(whole,'lesson'):'',partial?'1 section':'',guides?count(guides,'tutorial'):''].filter(Boolean).join(' and ')
  $('#routeSays').innerHTML=left.length?'<strong>'+amount+'</strong>'+(mins?', about '+span(mins)+' of study.'+(weeks>1?' At '+count(pace,'hour')+' a week, that takes about <strong>'+count(weeks,'week')+'</strong>.':''):'.')+(guides?' '+(guides>1?'Each tutorial':'The tutorial')+' adds its own time.':''):'<strong>You have finished this route.</strong> Choose another goal.'
  const first=left[0],link=$('#beginRoute')
  $('#targetSkill').innerHTML=section?'Your destination · <a href="'+known(goal).url+'#'+focusPart+'">'+esc(section[1])+' →</a>':''
  const same=active?.goal===goal&&!active.achieved&&active.focus===focusPart&&active.mode===(focused?'focused':'full')&&
    active.ids.filter(k=>!journey.done(k)).join()===left.join()
  link.href=first?(same?journey.resume(active,first):known(first).url+(first===goal&&section?'#'+focusPart:'')):known(goal).url+(section?'#'+focusPart:'')
  link.textContent=first?(same?'Continue':active?'Switch route and start':'Start')+' · '+known(first).name+' →':'Revisit · '+known(goal).name+' →'
  link.onclick=e=>{
   if(!first||same||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
   journey.save(way,focused?'focused':'full',focusPart)
  }
  const skipped=standard.length-shorter.length
  const hint=skipped?(focused?'This route leaves out '+count(skipped,'optional stop')+'.':'The focused route leaves out '+count(skipped,'optional stop')+'.'):'Both routes use the same stops for this goal.'
  $('#routeCompanions').innerHTML='<p>'+hint+'</p><button type="button" data-stop="'+goal+'">Explore connections for '+esc(known(goal).name)+' →</button>'
  $('#route').innerHTML=way.map((id,i)=>{
   const p=known(id),done=!left.includes(id),first=id===left[0]
   const atGoal=id===goal&&section
   const url=p.url+(atGoal?'#'+focusPart:'')
   const duration=atGoal&&sectionTime?span(sectionTime)+' for this section':stopOf(id).time
   return '<li class="'+[done?'done':'',first?'first':'',id===goal?'goal':'',p.kind].filter(Boolean).join(' ')+'" style="--i:'+i+'"><a href="'+url+'"><small>'+(done?'Finished':first?'Start here':id===goal?'Your goal':'Then')+(i&&stopOf(way[i-1]).map===stopOf(id).map?'':' · '+esc(mapOf(stopOf(id).map).name))+'</small><strong>'+esc(p.name)+(atGoal?' · '+esc(section[1]):'')+'</strong><span>'+(p.kind==='tutorial'?'Tutorial · ':'')+esc(duration)+'</span></a></li>'
  }).join('')
  $('#route').classList.toggle('long',way.length>6)
  // One link for each map that the route crosses. It opens the map at the last stop there.
  const crossed=pathData.maps.map(m=>[m,way.filter(id=>stopOf(id).map===m.id).pop()]).filter(x=>x[1])
  $('#routeLinks').innerHTML='See where these pages stand: '+crossed.map(([m,id])=>'<a href="#'+id+'">'+esc(m.name)+'</a>').join(', ')
 }
 function setGoal(id,a=''){
  focusPart=a
  if(goal!==id)start=''
  goal=id
  $('#goalPick').value=id
  $$('[data-goal]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.goal===id)))
  drawRoute()
 }
 $$('[data-goal]').forEach(b=>b.onclick=()=>setGoal(b.dataset.goal))
 $('#routeMode').onchange=()=>{start='';drawRoute()}
 $('#goalPick').onchange=()=>setGoal($('#goalPick').value)
 $('#startPick').onchange=()=>{start=$('#startPick').value;drawRoute()}
 range($('#pace'),'paceHours','Hours of study a week',1,14,1,pace,v=>{pace=v;pref('paths-pace',String(v));drawRoute()})

 // Start a collection of pages as the active route. The bar at the top of every page then follows it.
 function begin(link,ids,name,from){
  const left=ids.filter(id=>!isDone(id)),active=journey.read()
  const same=active&&active.from===from&&active.ids.join()===ids.join(),first=left[0]
  link.href=first?(same?journey.resume(active,first):known(first).url):known(ids[0]).url
  link.textContent=(first?(left.length<ids.length||same?'Continue':'Start')+' · '+known(first).name:'Read again · '+known(ids[0]).name)+' →'
  link.onclick=e=>{
   if(!first||same||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
   journey.save(ids,'path','',name,from)
  }
 }
 // One stop of a path: the title, what it is about, its time and the reader’s progress.
 function stopLine(id,extra=''){
  const p=known(id),s=progress(p)
  return '<li class="'+[p.kind,s.done?'done':s.begun?'begun':''].filter(Boolean).join(' ')+'"><button type="button" class="dot" data-stop="'+id+'" aria-label="Details of '+esc(p.name)+'"></button><div><a href="'+p.url+'">'+esc(p.name)+'</a><p>'+esc(stopOf(id).about)+'</p><small>'+(p.kind==='tutorial'?'Tutorial · ':'')+esc(stopOf(id).time)+(s.text?' · '+esc(s.text):'')+'</small></div>'+extra+'</li>'
 }
 const background='<span class="earlyMark">Background</span>'
 const weeks=ids=>{
  const mins=minutesOf(ids.filter(id=>!isDone(id)))
  return mins?'At '+count(pace,'hour')+' a week, the lessons take about <strong>'+count(Math.ceil(mins/60/pace),'week')+'</strong>.':''
 }

 // One focused path
 let shownTrail='',withEarly=false
 function drawTrail(){
  const t=trailOf(shownTrail),builds=t.way.filter(id=>!t.pages.includes(id)),before=builds.filter(id=>!isDone(id)),ids=withEarly?t.way:t.pages
  const saved=savedPaths().includes(t.id),done=t.pages.filter(isDone).length
  const near=pathData.trails.filter(o=>o!==t).map(o=>[o,2*o.pages.filter(id=>t.pages.includes(id)).length+(o.home===t.home?1:0)]).filter(x=>x[1]>1).sort((a,b)=>b[1]-a[1]).slice(0,4)
  const part=(name,html)=>html?'<section><h3>'+name+'</h3>'+html+'</section>':''
  $('#pathView').innerHTML='<div class="viewHead"><a class="viewBack" href="#browse">← All paths</a><p class="viewKind">Focused path · <a href="#'+t.home+'">'+esc(mapOf(t.home).name)+'</a></p><h2 id="trailName" tabindex="-1">'+esc(t.name)+'</h2><p class="viewAbout">'+esc(t.about)+'</p><p class="viewFacts">'+amount(t.pages)+' · '+levelNames[t.level]+(done?' · '+done+' of '+t.pages.length+' finished':'')+'</p><div class="viewButtons"><a class="viewStart" id="trailStart" href="#"></a><button type="button" id="trailSave" aria-pressed="'+saved+'">'+(saved?'Remove from saved':'Save this path')+'</button><button type="button" id="trailMine">Add to your own path</button></div></div>'+
   '<div class="viewBody"><ol class="stopLines">'+ids.map(id=>stopLine(id,t.pages.includes(id)?'':background)).join('')+'</ol><div class="viewSide">'+
   part('What it builds on',!builds.length?'':!before.length?'<p>You have finished every page that this path builds on.</p>':'<p>'+before.map(id=>anchor(known(id))).join('&nbsp;· ')+'</p><label class="viewCheck"><input type="checkbox" id="trailEarly"'+(withEarly?' checked':'')+'><span>Put '+(before.length===1?'this page':'these '+before.length+' pages')+' on the path ('+amount(before)+')</span></label>')+
   part('Your week','<div id="trailPace"></div><p id="trailWeeks">'+weeks(ids)+'</p>')+
   part('See it at work',t.cases.length?'<p>'+t.cases.map(k=>anchor(known(k))).join(' · ')+'</p>':'')+
   part('Paths nearby',near.length?'<ul>'+near.map(([o])=>'<li><a href="#path/'+o.id+'">'+esc(o.name)+'</a></li>').join('')+'</ul>':'')+'</div></div>'
  begin($('#trailStart'),ids,t.name,'path/'+t.id)
  range($('#trailPace'),'trailHours','Hours of study a week',1,14,1,pace,v=>{pace=v;pref('paths-pace',String(v));$('#trailWeeks').innerHTML=weeks(ids)})
  $('#trailSave').onclick=()=>{pref('paths-saved',JSON.stringify(saved?savedPaths().filter(k=>k!==t.id):[...savedPaths(),t.id]));refresh();$('#trailSave').focus()}
  $('#trailMine').onclick=()=>{changeMine([...minePages(),...t.pages]);toast('Added to your own path.')}
  if(before.length)$('#trailEarly').onchange=()=>{withEarly=$('#trailEarly').checked;drawTrail();$('#trailEarly').focus({preventScroll:true})}
 }

 // A path of the reader’s own
 function minePages(){return [...new Set(list('my-path'))].filter(id=>order.includes(id))}
 function changeMine(ids){pref('my-path',JSON.stringify([...new Set(ids)]));drawMine()}
 function drawMine(){
  const own=minePages(),host=$('#mineBody')
  $('#mineCount').textContent=own.length||''
  if(!own.length){host.innerHTML='<p class="mineEmpty">Nothing here yet. Search above, press “Add to your own path” on a focused path or select the circle beside any stop.</p>';return}
  const base=[...new Set(own.flatMap(id=>routeTo(id,true)))].filter(id=>!own.includes(id)&&!isDone(id)),more=pref('my-path-early')==='yes'
  const ids=arrange(more?[...own,...base]:own)
  host.innerHTML='<p class="viewFacts">'+amount(ids)+'. '+weeks(ids)+'</p>'+(base.length?'<label class="viewCheck"><input type="checkbox" id="mineEarly"'+(more?' checked':'')+'><span>Include '+(base.length===1?'the earlier page':'the '+base.length+' earlier pages')+' that these build on ('+amount(base)+')</span></label>':'')+
   '<div class="viewButtons"><a class="viewStart" id="mineStart" href="#"></a><button type="button" id="mineClear">Empty this path</button></div><ol class="stopLines">'+ids.map(id=>stopLine(id,own.includes(id)?'<button type="button" class="dropStop" data-drop="'+id+'" aria-label="Remove '+esc(known(id).name)+'">Remove</button>':background)).join('')+'</ol>'
  begin($('#mineStart'),ids,'Your own path','mine')
  if(base.length)$('#mineEarly').onchange=()=>{pref('my-path-early',$('#mineEarly').checked?'yes':'no');drawMine();$('#mineEarly').focus({preventScroll:true})}
  $('#mineClear').onclick=()=>{changeMine([]);offerUndo(own)}
 }
 function offerUndo(old){
  $('#mineHits').innerHTML='<button type="button" id="mineUndo">Undo and bring back '+count(old.length,'page')+'</button>'
  $('#mineUndo').onclick=()=>{$('#mineHits').innerHTML='';changeMine(old);$('#mineFind').focus()}
  $('#mineUndo').focus()
 }
 $('#mineBody').onclick=e=>{const b=e.target.closest('[data-drop]');if(b){changeMine(minePages().filter(id=>id!==b.dataset.drop));$('#mineFind').focus({preventScroll:true})}}
 function drawMineHits(){
  const own=minePages(),found=[...new Map(matches($('#mineFind').value).map(r=>[r.id,r])).keys()].filter(id=>!own.includes(id)).slice(0,8)
  $('#mineHits').innerHTML=found.map(id=>'<button type="button" data-add="'+id+'">'+esc(known(id).name)+'<small>'+esc(stopOf(id).time)+'</small></button>').join('')||($('#mineFind').value.trim()?'<p>No other page fits. Try a shorter phrase.</p>':'')
 }
 $('#mineFind').oninput=drawMineHits
 $('#mineHits').onclick=e=>{const b=e.target.closest('[data-add]');if(b){changeMine([...minePages(),b.dataset.add]);$('#mineFind').value='';drawMineHits();$('#mineFind').focus()}}

 // Browse. One record holds the three filters. The words in the field are not kept.
 const filter={time:'',level:'',home:''}
 try{const old=JSON.parse(pref('paths-filter')||'{}');for(const k in filter)if($$('[data-filter="'+k+'"] button').some(b=>b.dataset.value===old?.[k]))filter[k]=old[k]}catch{}
 const length=ids=>{const n=weight(ids);return n<300?'short':n<=600?'medium':'long'}
 const wordsOf=new Map(pathData.trails.map(t=>[t.id,normalized([t.name,t.about,t.find,mapOf(t.home).name,...t.pages.map(id=>known(id).name)].join(' '))]))
 const fits=(t,words,home)=>(!home||t.home===home)&&(!filter.time||length(t.pages)===filter.time)&&(!filter.level||String(t.level)===filter.level)&&words.every(w=>wordsOf.get(t.id).includes(w))
 // A broad path answers to a subject or a word. Its length and background vary from branch to branch.
 const broad=(m,words,home)=>(!home||m.id===home)&&!filter.time&&!filter.level&&words.every(w=>normalized(m.name).includes(w))
 function drawFilters(){
  const words=normalized($('#pathFind').value||'').split(' ').filter(Boolean)
  let shown=0,wide=0
  $$('.trail').forEach(el=>{el.hidden=!fits(trailOf(el.dataset.trail),words,filter.home);if(!el.hidden)shown++})
  $$('.pathGroup').forEach(el=>{
   const m=mapOf(el.dataset.group),own=broad(m,words,filter.home)
   el.hidden=!own&&!pathData.trails.some(t=>t.home===m.id&&fits(t,words,filter.home))
   el.classList.toggle('slim',!own)
   if(own)wide++
  })
  $$('[data-filter] button').forEach(b=>{
   const kind=b.parentElement.dataset.filter,value=b.dataset.value
   b.setAttribute('aria-pressed',String(filter[kind]===value))
   if(kind==='home')b.querySelector('b').textContent=pathData.trails.filter(t=>fits(t,words,value)).length+pathData.maps.filter(m=>broad(m,words,value)).length
  })
  $('#pathCount').textContent=[count(shown,'focused path'),wide?count(wide,'broad path'):''].filter(Boolean).join(' and ')
  $('#noPaths').hidden=shown+wide>0
  $('#pathClear').hidden=!words.length&&!filter.time&&!filter.level&&!filter.home
 }
 $$('[data-filter] button').forEach(b=>b.onclick=()=>{
  filter[b.parentElement.dataset.filter]=b.dataset.value
  pref('paths-filter',JSON.stringify(filter));drawFilters()
  if($('.pathList').getBoundingClientRect().top<0)$('.pathList').scrollIntoView()
 })
 $('#pathFind').oninput=drawFilters
 $('#pathClear').onclick=()=>{for(const k in filter)filter[k]='';pref('paths-filter','{}');$('#pathFind').value='';drawFilters();$('#pathFind').focus()}

 // Saved paths first, then unfinished paths that share the most with what the reader has done.
 function drawForYou(){
  const last=pref('recent-page'),kept=savedPaths().map(trailOf),state=new Map(order.map(id=>[id,progress(known(id))]))
  const worth=id=>{const s=state.get(id);return (s.done?3:s.begun?2:s.saved?1:0)+(id===last?1:0)}
  const score=t=>t.pages.every(id=>state.get(id).done)?0:t.pages.reduce((n,id)=>n+worth(id),0)/Math.sqrt(t.pages.length)
  const more=pathData.trails.filter(t=>!kept.includes(t)).map(t=>[t,score(t)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,Math.max(0,3-kept.length)).map(x=>x[0])
  const why=t=>{
   const done=t.pages.filter(id=>state.get(id).done).length,next=t.pages.find(id=>!state.get(id).done)
   return (kept.includes(t)?'Saved. ':'')+(done?'You have finished '+done+' of '+t.pages.length+'. ':'')+(next?'Next: '+known(next).name:'')
  }
  $('#forYou').hidden=!(kept.length+more.length)
  $('#forYouList').innerHTML=[...kept,...more].map(t=>'<a href="#path/'+t.id+'"><strong>'+esc(t.name)+'</strong><span>'+esc(why(t))+'</span><small>'+amount(t.pages)+'</small></a>').join('')
 }

 // The address decides what is shown: the list, one path, the planner or the reader’s own path.
 let place=0,ready=false,view=''
 function show(){
  const fragment=location.hash.slice(1),asked=fragment==='compose'?'music':typeof mergedId==='function'?mergedId(fragment):fragment
  const branch=asked&&!asked.includes('/')&&document.getElementById(asked)?.closest?.('.path')?.id
  const trail=asked.startsWith('path/')&&trailOf(asked.slice(5))
  const map=mapOf(asked)?asked:stopOf(asked)?stopOf(asked).map:mapOf(branch)?branch:''
  const was=view
  view=trail?'trail':map?'map':asked==='planner'||asked.startsWith('plan/')?'planner':asked==='mine'?'mine':'browse'
  if(trail&&shownTrail!==trail.id)withEarly=false
  shownMap=map;shownTrail=trail?trail.id:''
  if(modal.open)modal.close()
  if(asked.startsWith('plan/'))restoreGoal()
  if(trail)drawTrail()
  if(map)mapLinks(map)
  if(view==='mine')drawMine()
  $('#browse').hidden=view!=='browse';$('#pathView').hidden=!trail;$('#planner').hidden=view!=='planner';$('#mine').hidden=view!=='mine'
  $$('.path').forEach(el=>el.hidden=el.id!==map)
  body.classList.toggle('onePath',view==='trail'||view==='map')
  $$('[data-mode]').forEach(a=>a.dataset.mode===view?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))
  $$('.stop.asked').forEach(el=>el.classList.remove('asked'))
  document.title=(trail?trail.name+' · ':map?mapOf(map).name+' · ':'')+'Lesson Paths · Conscipendium'
  if(map&&asked!==map){
   const el=document.getElementById(asked)
   if(stopOf(asked))el?.classList.add('asked')
   el?.scrollIntoView({block:'center'})
  }else if(trail||map){
   scrollTo(0,0)
   if(ready)$(trail?'#trailName':'#'+map+'-name').focus({preventScroll:true})
  }else if(view!=='browse')$('.pathModes').scrollIntoView()
  // Closing a path returns to the same place in the list.
  else if(ready)scrollTo(0,was==='trail'||was==='map'?place:0)
  ready=true
 }
 addEventListener('scroll',()=>{if(ready&&view==='browse'&&!$('#browse').hidden)place=scrollY},{passive:true})
 function drawNow(){
  const last=pref('recent-page'),box=$('#pathNow')
  if(journey.read()){box.hidden=true;return}
  if(!stopOf(last))return
  const p=known(last),s=progress(p)
  const links=s.done?stopOf(last).next.slice(0,3).map(([to])=>'<a href="'+known(to).url+'">'+esc(known(to).name)+'</a>').join(''):'<a href="'+p.url+'">Continue</a>'
  box.innerHTML='<p>'+(s.done?'You finished <strong>'+esc(p.name)+'</strong>. Where next?':'You last opened <strong>'+esc(p.name)+'</strong>'+(s.reached?' and reached '+esc(s.text):'')+'.')+'</p><div>'+links+'<a href="#'+last+'">See where it stands</a></div>'
  box.hidden=false
 }

 $$('.stop .dot').forEach(b=>b.disabled=false)
 $('#pathFilters').hidden=false;$('.pathModes').hidden=false
 document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-stop]');if(b){
   details(b.dataset.stop)
   $('#modal .stopButtons a')?.focus({preventScroll:true})
  }
  // A second click on the same address does not change the hash, so it is shown again here.
  const a=e.target.closest('.paths a[href*="#"]');if(a&&a.hash===location.hash&&a.hash.length>1&&!location.portable)show()
 })
 addEventListener('hashchange',show)
 // The browser jumps to the address by itself when the page has loaded. This puts the stop back in the middle.
 addEventListener('load',()=>{if(location.hash)show()})
 // Coming back from a lesson can restore this page from memory with old progress on it.
 addEventListener('pageshow',e=>{if(e.persisted)refresh()})
 drawProgress();drawFilters();drawForYou();drawNow();drawMine()
 if(!restoreGoal()){
  const saved=journey.read()
  if(saved&&order.includes(saved.goal)){
   $('#routeMode').value=saved.mode==='focused'?'focused':'full'
   start=journey.pending(saved)||''
   setGoal(saved.goal,saved.focus)
  }else setGoal(goal)
 }
 show()
}
})()
