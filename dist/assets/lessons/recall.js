'use strict';
;(function(){
// BEGIN CORE
const found=[[5,[81,75]],[2,[54,68]],[1,[42,56]]]
// Days from now to the test (gap plus delay) and the best gap in the study, joined on logarithmic scales.
const known=[[8,1],[46,11],[91,21],[371,21]]
function gapFor(days){
 if(days<=8)return 1
 if(days>=371)return 21
 const i=known.findIndex(k=>k[0]>=days),[a,p]=known[i-1],[b,q]=known[i]
 return p*(q/p)**(Math.log(days/a)/Math.log(b/a))
}
const waits=[1,3,7,14,30]
// END CORE
const when=['After five minutes','After two days','After one week']
bank('#recallWhen',when,i=>{
 const [read,test]=found[i][1]
 $('#recallBars').innerHTML=[['Read it again',read,'neg'],['Wrote down what they knew',test,'red']].map(([t,v,c],k)=>svgTag(10,34+k*96,t,'ink')+'<rect x="10" y="'+(46+k*96)+'" width="'+(v*5.1).toFixed(1)+'" height="34" rx="4" fill="var(--'+c+')"/>'+svgTag(20+v*5.1,71+k*96,v+'%','ink')).join('')
 $('#recallRead').innerHTML='<b>'+when[i]+', the '+(read>test?'readers':'others')+' remembered more: '+Math.max(read,test)+'% against '+Math.min(read,test)+'%.</b> '+(i?'The readers have forgotten faster.':'This is the moment at which reading again feels like the right method.')
},-1)
$('#recallRead').textContent='The two bars appear when you choose a time.'

askSeries('recallCard',[
 ['You want to remember why bread rises.',1,'It asks for the cause and has one short answer. The first can be answered with yes, and the last would take a page.',['Does yeast make bread rise?','What does yeast give off that lifts the dough?','Explain bread.']],
 ['You want to know the capital of Mongolia in both directions.',2,'Knowing the answer in one direction does not guarantee the other. Two cards test both.',['One card with the question What is Ulaanbaatar?','A list of all Asian capitals','Two cards, one for each direction']],
 ['You mix up latitude and longitude.',0,'The card aims at the mistake itself, and the answer gives you something to hold on to.',['Which of the two tells you how far north you are, and how do you remember it?','What is latitude?','Are latitude and longitude different?']]
],[],'Choose an answer.')

const day=n=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+n);return d}
const say=d=>d.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})
sliders('#recallPlanVars',[['Days until you need it',4,400,1,46]],n=>{
 const g=Math.max(1,Math.round(gapFor(n)))
 plotChart('#recallPlan',[['',Array.from({length:199},(_,i)=>[4+i*2,gapFor(4+i*2)]),'red']],[0,400,0,24],'Days until you need it','Best gap (days)',[[n,gapFor(n),'','ink'],...known.map(([x,y])=>[x,y,'','neg'])])
 $('#recallPlanRead').innerHTML='<b>Learn it today and review it after about '+g+(g===1?' day':' days')+', on '+say(day(g))+'.</b> You need it on '+say(day(n))+'. '+(n<8?'This is shorter than anything in the study, so the gap is a guess.':n>371?'This is longer than anything in the study. Plan more than one review.':'The gap is '+round(g/n*100,0)+'% of the whole time.')
})

// The cards. Each is {q, a, box, due}, where due is a day written as 2026-12-25.
const stamp=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')
let cards=[],now=null,removed=null
try{const v=JSON.parse(pref('recall-cards')||'[]');if(Array.isArray(v))cards=v.filter(c=>c&&typeof c.q==='string'&&typeof c.a==='string').map(c=>({q:c.q,a:c.a,box:Math.min(4,Math.max(0,Math.trunc(+c.box)||0)),due:/^\d{4}-\d\d-\d\d$/.test(c.due)?c.due:stamp(day(0))}))}catch{}
const keep=()=>pref('recall-cards',JSON.stringify(cards))
function draw(note=''){
 const today=stamp(day(0)),due=cards.filter(c=>c.due<=today)
 now=due[0]||null
 $('#recallAskText').textContent=now?now.q:cards.length?'No card is waiting today.':'No cards yet. Write one above, or add the three examples.'
 $('#recallAnswerText').textContent=''
 $('#recallShow').hidden=!now;$('#recallKnew').hidden=$('#recallMissed').hidden=true;$('#recallDrop').hidden=!now
 const next=cards.map(c=>c.due).sort()[0]
 $('#recallState').textContent=(note?note+' ':'')+(cards.length?cards.length+(cards.length===1?' card':' cards')+' in all, '+due.length+' waiting today.'+(now?'':' The next one is due on '+say(new Date(next+'T12:00'))+'.'):'The set is empty.')
}
function add(q,a){cards.push({q,a,box:0,due:stamp(day(0))})}
$('#recallAdd').onclick=()=>{
 const q=String($('#recallQ').value).trim(),a=String($('#recallA').value).trim()
 if(!q||!a){$('#recallState').textContent='Write both a question and an answer.';return}
 add(q,a);keep();$('#recallQ').value=$('#recallA').value='';draw('Added.')
}
$('#recallExample').onclick=()=>{
 const some=[['What is it called when you pull something out of your memory?','Retrieval'],['Which group remembered more after a week, the readers or those who wrote down what they knew?','Those who wrote down what they knew'],['You need something in 46 days. After about how many days is the first review?','About 11 days']].filter(([q])=>!cards.some(c=>c.q===q))
 some.forEach(([q,a])=>add(q,a));keep();draw(some.length?'Added.':'The examples are already in your set.')
}
$('#recallShow').onclick=()=>{if(!now)return;$('#recallAnswerText').textContent='Answer: '+now.a;$('#recallShow').hidden=true;$('#recallKnew').hidden=$('#recallMissed').hidden=false;$('#recallKnew').focus?.()}
function answer(good){
 if(!now)return
 const c=now,wait=good?waits[c.box]:1
 c.box=good?Math.min(4,c.box+1):0;c.due=stamp(day(wait))
 cards=cards.filter(x=>x!==c).concat(c);keep();draw((good?'Known. It':'Missed. It')+' comes back in '+wait+(wait===1?' day.':' days.'))
}
$('#recallKnew').onclick=()=>answer(true);$('#recallMissed').onclick=()=>answer(false)
$('#recallDrop').onclick=()=>{if(!now)return;removed=now;cards=cards.filter(c=>c!==removed);keep();draw('Removed.');toast('Card removed','Undo',()=>{cards.unshift(removed);keep();draw('The card is back.')})}
draw()
})();
