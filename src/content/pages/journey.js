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
 addEventListener('storage',e=>{if(!e.key||e.key==='cscp-'+slot||/-done$|-place$|-steps$/.test(e.key))render()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)track()})
 document.addEventListener('change',e=>{if(e.target.matches?.('[data-step]'))render()})
 document.addEventListener('click',e=>{
  if(e.target.closest?.('#pathFinish,#stopDone,#stepClear'))queueMicrotask(render)
 })
 render()
 return {read,save,render,pending,resume,plan,part,done}
})()
