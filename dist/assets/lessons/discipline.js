'use strict';
;(function(){
const start={action:'study Portuguese for 20 minutes',tiny:'open the book and read one sentence aloud',cue:'I put my breakfast bowl in the sink',place:'at the kitchen table',lure:'my phone',move:'on its charger in the hallway',trouble:'I slept badly',backup:'read one sentence and stop there'}
const inputs={action:'sdAction',tiny:'sdTiny',cue:'sdCue',place:'sdPlace',lure:'sdLure',move:'sdMove',trouble:'sdTrouble',backup:'sdBackup'}
const field=k=>$('#'+inputs[k])
// BEGIN CORE
// A day is empty, full, small or missed. Marks are stored as one letter each.
const kinds=['-','f','s','m'],words={'-':'not marked',f:'full',s:'small version',m:'missed'}
const cleanDays=text=>/^[-fsm]{28}$/.test(text||'')?text:'-'.repeat(28)
const nextKind=k=>kinds[(kinds.indexOf(k)+1)%kinds.length]
function summary(days){
 const marked=[...days].filter(d=>d!=='-')
 return {marked:marked.length,kept:marked.filter(d=>d!=='m').length,full:marked.filter(d=>d==='f').length,twice:days.includes('mm')}
}
function advice(days){
 const s=summary(days)
 if(!s.marked)return 'No days marked yet. Mark the first one tonight.'
 const text='You acted on '+s.kept+' of '+s.marked+' marked '+(s.marked===1?'day':'days')+', '+s.full+' of them in full.'
 const last=days.replace(/-+$/,'')
 if(last.endsWith('mm'))return text+' The last two were missed, so change one thing in the plan and do the small version next time.'
 if(last.endsWith('m'))return text+' The last one was missed. Do the small version at the next cue.'
 return text+(s.twice?' You came back after a gap, and that is the skill to keep.':'')
}
// END CORE
for(const k in inputs){
 field(k).value=start[k]
 field(k).oninput=()=>fill(k,field(k).value.trim().replace(/[.\s]+$/,'')||start[k])
}
let days=cleanDays(pref('discipline-days'))
$('#sdDays').innerHTML=[...days].map((d,i)=>'<button class="secondary" data-day="'+i+'"></button>').join('')
const buttons=$$('[data-day]')
function draw(){
 buttons.forEach((b,i)=>{
  b.dataset.kind=days[i]
  b.innerHTML='<span>'+(i+1)+'</span>'+({f:'Full',s:'Small',m:'Missed'}[days[i]]||'·')
  b.setAttribute('aria-label','Day '+(i+1)+': '+words[days[i]])
 })
 $('#sdRead').textContent=advice(days)
}
function keep(next){days=next;pref('discipline-days',days);draw()}
buttons.forEach((b,i)=>b.onclick=()=>keep(days.slice(0,i)+nextKind(days[i])+days.slice(i+1)))
$('#sdClear').onclick=()=>keep('-'.repeat(28))
draw()
})();
