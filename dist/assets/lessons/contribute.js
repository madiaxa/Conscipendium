'use strict';
;(function(){
function download(name,mime,body){
 const a=document.createElement('a')
 a.download=name;a.href=URL.createObjectURL(new Blob([body],{type:mime+';charset=utf-8'}))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function make(){
 const name=$('#authorTitle').value.trim()||'How Shadows Change',topic=$('#authorSubject').value.trim()||'Earth science'
 const slug=name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'lesson'
 $('#authorPreview').textContent=topic+' · '+slug+'.html · Editable example'
 $('#getStarter').onclick=()=>{
 const instant=new Date().toISOString().slice(0,19)+'Z',today=instant.slice(0,10)
 const pageText='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="dateCreated" content="'+today+'"><meta name="dateModified" content="'+instant+'"><title>'+esc(name)+' · Conscipendium</title><link rel="stylesheet" href="assets/style.css"></head><body><a href="#overview" class="skip">Skip to lesson</a><main class="single" id="overview"><div class="brand">Conscipendium</div><nav><a href="#theory">Theory</a><a href="#test">Experiment</a><button id="theme">Change theme</button></nav><span class="timing">'+esc(topic)+' · 5 min read</span><h1>'+esc(name)+'</h1>\n<p class="lead">How long is the shadow of a two-meter post?</p>\n<article><section id="theory"><h2>The shadow triangle</h2><p>Stand a post upright on level ground. Trace the edge of its shadow from the foot of the post to the tip. Imagine a straight ray from the top of the post to that tip. The post and the ground meet at a square corner, making a right triangle with the ray.</p><p>The angle between the ground and the ray at the shadow tip is the Sun’s elevation α. For any one angle, the ratio of the height h to the shadow length L stays the same. We call that ratio the tangent of α, written tan α. So tan α = h/L. Multiplying by L and dividing by tan α gives the length.</p><div class="eq">Length = height / tan α</div></section>\n<section id="test"><h2>Make a prediction</h2><p>Predict the length at 45° before you move the slider.</p><div class="lab pad"><label class="range">Elevation in degrees <output id="degrees"></output><input id="angle" min="5" max="85" value="30" type="range"></label><div class="valueBox" id="answer" role="status"></div></div><details><summary>Why does 45° give a length of two meters?</summary><p>The tangent of 45° is one. The legs of this right triangle have equal lengths.</p></details><p class="note">Source · Derived from the right-triangle definition of tangent. Nearby lamps require a different ray model.</p></section></article><p class="revised">This page was last updated on <time datetime="'+instant+'">'+instant+'</time>.</p></main>\n<scr'+'ipt>\nconst byId = id => document.getElementById(id);\nconst angle=byId("angle");\nfunction show(){ byId("degrees").textContent=angle.value+"°"; byId("answer").textContent=(2/Math.tan(angle.value*Math.PI/180)).toFixed(2)+" m"; }\nangle.oninput=show;show();\nbyId("theme").onclick=()=>document.body.classList.toggle("dark");\n</scr'+'ipt></body></html>'
 download(slug+'.html','text/html',pageText)
 }
}
$('#authorTitle').oninput=$('#authorSubject').oninput=make;make()
$('#getDesign').onclick=()=>{const a=document.createElement('a');a.href='assets/DESIGN.md';a.download='DESIGN.md';a.click()}
$('#getStyle').onclick=()=>{const a=document.createElement('a');a.href='assets/STYLE.md';a.download='STYLE.md';a.click()}
sliders('#shadowVars',[['Post height (m)',1,5,.25,2],['Sun elevation (°)',5,85,1,45]],(h,a)=>{
 const L=h/Math.tan(Math.PI*a/180),s=Math.min(420/L,162/h),x=60+L*s,y=190-h*s
 $('#shadowSketch').innerHTML='<path d="M24 190H530" stroke="var(--muted)"/><path d="M60 190V'+y+'" stroke-width="6" stroke="var(--ink)"/><path d="M60 '+y+'L'+x+' 190" stroke-width="2.5" stroke="var(--red)"/><path d="M60 190H'+x+'" stroke="var(--neg)" stroke-width="6"/><text x="80" y="219" fill="var(--ink)">Shadow · '+round(L,2)+' m</text>'
 $('#shadowRead').textContent=h+' m ÷ tan('+a+'°) = '+round(L,2)+' m'
})
})();
;(function(){
let op=0
function render(rows,each){
 const n=op?rows+each:rows*each
 $('#ilCalc').textContent=rows+(op?' + ':' × ')+each+' = '+n+' seats. '+(op?'Compare with the actual dots. Adding counts the row labels and the seats in one row.':'Each additional row adds '+each+' seats.')
 $('#ilSeats').innerHTML=Array.from({length:rows},(_,r)=>Array.from({length:each},(_,c)=>'<circle cx="'+(160+(c-(each-1)/2)*23)+'" cy="'+(100+(r-(rows-1)/2)*23)+'" r="7" fill="var(--'+(r===rows-1?'red':'neg')+')"/>').join('')).join('')
 $('#ilSeats').setAttribute('aria-label',rows+' rows of '+each+' dots, '+rows*each+' seats in all.')
 $('#ilTrace').textContent='draw('+rows+', '+each+')\nconst total = rows '+(op?'+':'*')+' each\nResult text → '+n+' seats'
}
let r=3,c=4
bank('#ilOps',['Multiply (*)','Add (+)'],i=>{op=i;render(r,c)})
sliders('#ilParams',[['Rows',1,8,1,3],['Seats in each row',1,12,1,4]],(a,b)=>{r=a;c=b;render(r,c)})
 askSeries('ixFix',[
  ['A page about pendulums opens with six sliders for length, mass, angle, gravity, air and color. Readers move them at random. What do you change first?',1,'With one slider the reader can connect cause and effect. The others can follow one at a time.',['Add an explanation of all six','Begin with the length alone','Make the sliders larger']],
  ['A diagram of the heart has the numbers 1 to 9, and a list below it explains them. Readers scroll up and down. What helps most?',0,'A name on the part itself removes the search. The reader can use that attention for the heart.',['Write the names on the parts','Add colors to the list','Make the list shorter']],
  ['A quiz shows the full solution at once if an answer is wrong. Readers click through without thinking. What would you try?',2,'A hint keeps the work with the reader. The solution should still be available after another attempt.',['Remove the solutions','Count the wrong answers in public','Give a hint first and the solution later']],
  ['Beginners get ten unsolved equations and give up at the second. What is missing?',0,'Worked examples come before independent practice. Let the solved steps disappear one by one.',['One or two complete solutions to study','More equations of the same kind','A time limit']]
 ],[],'Choose one repair.')
 sliders('#ixLogVars',[['Slider position (%)',0,100,1,50]],p=>{
  const even=x=>20+19980*x/100,log=x=>20*1000**(x/100),pts=f=>Array.from({length:101},(_,i)=>[i,f(i)/1000])
  plotChart('#ixLog',[['Even',pts(even),'neg'],['Logarithmic',pts(log),'red']],[0,100,0,20],'Slider position (%)','Frequency (kHz)',[[p,even(p)/1000,'','neg'],[p,log(p)/1000,'','red']])
  $('#ixLogRead').textContent='Even steps: '+commas(even(p))+' Hz. Logarithmic: '+commas(log(p))+' Hz. One percent of the slider adds 200 Hz on the first scale and multiplies by 1.07 on the second.'
 })
 const typed=[['3.3333',3.3333,'careful'],['3.33',3.33,'rounded to two decimals'],['3.3',3.3,'rounded to one decimal'],['3',3,'whole part only'],['0.3',.3,'divided the wrong way round']]
 sliders('#ixTolVars',[['Tolerance (thousandths)',0,400,1,5]],t=>{
  const ok=typed.map(a=>Math.abs(a[1]-10/3)<=t/1000)
  $('#ixTolList').innerHTML='<table data-xp="1"><tr><th>Typed</th><th>Difference</th><th>Result</th></tr>'+typed.map((a,i)=>'<tr><td>'+a[0]+' <small>('+a[2]+')</small></td><td>'+Math.abs(a[1]-10/3).toFixed(4)+'</td><td>'+(ok[i]?'✓ accepted':'✗ refused')+'</td></tr>').join('')+'</table>'
  $('#ixTolRead').textContent='Tolerance '+(t/1000).toFixed(3)+'. '+(!ok[0]?'Even a careful answer fails.':!ok[1]?'Someone who rounds to two decimals fails.':ok[3]?'Now even the bare whole number passes.':ok[2]?'One decimal passes as well. That is fair if you asked for one.':'Two correct decimals pass and one does not.')
 })
 sliders('#ixPilVars',[['Chance that one tester notices a problem (%)',5,60,1,31],['Testers',1,15,1,5]],(p,n)=>{
  const f=k=>100*(1-(1-p/100)**k)
  plotChart('#ixPil',[['Problems found',Array.from({length:61},(_,i)=>[i/4,f(i/4)]),'red']],[0,15,0,100],'Testers','Problems found (%)',[[n,f(n),'','red']])
  $('#ixPilRead').textContent=n+(n===1?' tester finds ':' testers find ')+round(f(n),0)+'% of the problems. One more would add '+round(f(n+1)-f(n),1)+' percentage points.'
 })
 practice('#ixPractice',[
  ['A logarithmic slider runs from 1 to 10,000. Which value is in the middle?','',100,.01,'Take the square root of the ratio.','1 × 10,000^0.5 = 100.'],
  ['Each tester notices a problem with probability 0.5. What percentage of problems do three testers find?','percent',87.5,.1,'First find the chance that all three miss it.','1 − 0.5³ = 0.875.'],
  ['The right value is 2.5 and the tolerance 0.05. What is the largest accepted answer?','',2.55,.0001,'Add the tolerance.','2.5 + 0.05 = 2.55.'],
  ['A ticket is cheaper for children under 12. Name the largest whole age that gets the lower price, one of the two boundary tests.','years',11,.01,'“Under 12” does not include 12.','Test 11 and 12. Between them the rule changes.']
 ])
})();
