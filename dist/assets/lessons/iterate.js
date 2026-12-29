'use strict';
;(function(){
const volume=x=>x*(30-2*x)*(20-2*x)
function test(x,e,width){
 const lo=x-e,hi=x+e
 const v=Math.min(volume(lo),volume(hi))
 const w=20-2*hi
 const fails=[]
 if(lo<3)fails.push('low wall')
 if(w<width)fails.push('narrow base')
 if(v<1000)fails.push('low capacity')
 return {x,e,width,w,v,ok:!fails.length,why:fails.join(', ')||'passes all three'}
}
let current,log=[]
const fmt=n=>Number(n.toFixed(3))
function history(){
 $('#itLog').textContent=log.length?log.map((p,i)=>(i+1)+'. Cut '+p.x+' ± '+p.e+' cm · target width '+p.width+' cm · minimum '+fmt(p.v)+' cm³ · '+p.why).join('\n'):'No saved trials yet.'
}
sliders('#itControls',[['Corner cut (cm)',1,8,.25,4],['Possible cutting error (± cm)',0,1,.25,.5],['Required base width (cm)',9,15,.5,11]],(x,e,width)=>{
 current=test(x,e,width)
 const a=x*10,b=300-2*a,h=200-2*a
 $('#itNet').innerHTML='<g transform="translate(24 32)" stroke-width="2"><rect width="300" height="200" stroke="var(--muted)" fill="var(--soft)" stroke-dasharray="5 5"/><path d="M0 '+a+'H'+a+'V0h'+b+'v'+a+'h'+a+'v'+h+'h-'+a+'v'+a+'h-'+b+'v-'+a+'H0Z" fill="var(--tint)" stroke="var(--red)"/><rect x="'+a+'" y="'+a+'" width="'+b+'" height="'+h+'" fill="var(--paper)" stroke="var(--neg)" stroke-dasharray="5 4"/></g><g fill="var(--ink)" font-size="17" text-anchor="middle"><text x="174" y="21">30 cm</text><text x="174" y="138">'+(30-2*x)+' × '+(20-2*x)+'</text><text x="174" y="258">Fold along the inner rectangle</text></g>'
 $('#itRead').textContent='Nominal base '+(30-2*x)+' × '+(20-2*x)+' cm · volume '+fmt(volume(x))+' cm³. With error, minimum wall '+fmt(x-e)+' cm, minimum width '+fmt(current.w)+' cm and minimum volume '+fmt(current.v)+' cm³. Verdict — '+current.why+'.'
 const trials=Array.from({length:29},(_,i)=>test(1+i/4,e,width)).filter(t=>t.ok)
 $('#itBest').textContent=trials.length?'Passing cuts in cm · '+trials.map(t=>t.x).join(', ')+'. Highest guaranteed volume on this grid at '+trials.sort((a,b)=>b.v-a.v)[0].x+' cm.':'No tested cut passes. Revisit the tolerance, sheet size or requirement with the customer.'
})
$('#itKeep').onclick=()=>{log.push(current);history()}
$('#itClear').onclick=()=>{log=[];history()}
history()
practice('#itQuiz',[['If the cut is 3.75 cm and error is ±0.25 cm, what is the smallest base width?','cm',12,0,'Use the largest possible cut on both edges.','20 − 2 × 4 = 12 cm.']])
sliders('#itTime',[['Time value (cents per second)',0,6,.5,2]],v=>{
 const a=40+20*v,b=55+14*v
 $('#itCost').textContent='A costs '+a+' cents per kit including time. B costs '+b+' cents. '+(a===b?'They tie.':(a<b?'A':'B')+' saves '+Math.abs(a-b)+' cents per kit.')
})
function predictOrder(gain,practice){return [gain+practice,gain-practice]}
sliders('#itOrder',[['Time saved by B alone (s)',-5,8,1,2],['Time saved on the second try (s)',0,8,1,0]],(gain,practice)=>{
 const [ab,ba]=predictOrder(gain,practice)
 $('#itPrediction').textContent='Predicted saving with B in order AB is '+ab+' s (observed 5 s). In order BA it is '+ba+' s (observed −1 s). '+(ab===5&&ba===-1?'Both match. Try changing one assumption.':'At least one prediction differs from the table.')
})
})();
