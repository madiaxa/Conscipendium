'use strict';
;(function(){
const tickets = $("#dwTickets");
const total = $("#dwTotal");
const reset = $("#dwReset");
const price = 8;
function render() {
  const count = tickets.valueAsNumber;
  const valid = tickets.validity.valid;
  total.classList.toggle("warning", !valid);
  if (!valid) {
    total.textContent = "Enter a whole number from 1 to 6.";
    return;
  }
  const word = count === 1 ? "ticket costs" : "tickets cost";
  total.textContent = count + " " + word + " $" + count * price + ".";
}
tickets.addEventListener("input", render);

function startOver() {
  tickets.value = "2";
  render();
}

reset.addEventListener("click", startOver);
render();

bank('#dwSelectors',['p','.booth','#total','input, button','*'],i=>{
 $('#dwFound').textContent=[
  '2 · both paragraphs, including the price explanation and the live total.',
  '1 · the main box carries this class. A class may be shared even though only one element uses it here.',
  '1 · just the result paragraph. Its ID is unique.',
  '2 · the number field and the reset button. The label has a separate tag.',
  '7 · the main box, heading, two paragraphs, label, input and button. Outside the booth the star matches the rest of the page too.'
 ][i]
})
let border=false,width=240,pad=12
function size(){
 const sides=2*(pad+2),outer=border?width:width+sides,inner=outer-sides
 $('#dwBox').style.width=(outer/260*100)+'%'
 $('#dwBox span').style.width=(inner/outer*100)+'%'
 $('#dwSpaceRead').textContent='Content '+inner+' px · outer width '+outer+' px. '+(outer>260?'Overflows by '+(outer-260)+' px.':(260-outer)+' px left in the opening.')
}
bank('#dwSizing',['content-box','border-box'],i=>{border=i===1;size()})
sliders('#dwSpacing',[['Declared width (px)',140,260,10,240],['Padding on each side (px)',0,36,2,12]],(w,p)=>{width=w;pad=p;size()})
bank('#dwTrace',['Blank','One','Four','Half a seat','Seven'],i=>{
 const field=document.createElement('input')
 field.type='number'
 field.required=true
 field.min='1';field.max='6';field.step='1'
 field.value=['','1','4','0.5','7'][i]
 const n=field.valueAsNumber,valid=field.validity.valid
 $('#dwResult').textContent='count = '+n+' · valid = '+valid+' · warning '+(valid?'off':'on')+' · '+(valid?'Choose “'+(n===1?'ticket costs':'tickets cost')+'” and multiply. Total $'+n*price+'.':'Show the instruction and return before choosing a word or multiplying.')
})
})();
;(function(){
let visitors = 0
function admit() {
  visitors = visitors + 1
  $('#ilCount').textContent = 'Visitors admitted: ' + visitors
}
$('#ilAdd').addEventListener('click', admit)
 sliders('#ixMapVars',[['Rainfall (mm)',0,60,1,45],['Harvest (sacks)',0,100,1,40]],(a,b)=>{
  const x=50+300*a/60,y=180-150*b/100,k=1.55
  const X=v=>30+v*k,Y=v=>10+v*k
  let g=svgSeg(X(50),Y(180),X(350),Y(180),'ink',2)+svgSeg(X(50),Y(30),X(50),Y(180),'ink',2)
  g+=svgSeg(X(x),Y(y),X(x),Y(180),'neg',2,'6 5')+svgSeg(X(50),Y(y),X(x),Y(y),'neg',2,'6 5')+'<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="8" fill="var(--red)"/>'
  g+=svgTag(X(50),Y(180)+22,'0','muted','middle')+svgTag(X(350),Y(180)+22,'60 mm','muted','middle')+svgTag(X(50)-8,Y(180),'0','muted','end')+svgTag(X(50)-8,Y(30)+6,'100','muted','end')
  $('#ixMap').innerHTML=g
  $('#ixMapRead').textContent='x = 50 + 300 × '+a+' / 60 = '+round(x,1)+' and y = 180 − 150 × '+b+' / 100 = '+round(y,1)+'. A larger harvest gives a smaller y.'
 })
 const right=(r,e)=>r*e,bugs=[['Adds instead',(r,e)=>r+e],['Forgets the last row',(r,e)=>(r-1)*e],['Stops at 10 seats a row',(r,e)=>r*Math.min(e,10)],['Squares the rows',(r,e)=>r*r]],tries=[[1,1],[2,2],[2,3],[3,3],[8,12]],on=[false,true,false,false,false]
 function drawBugs(){
  $('#ixBugPick').innerHTML=tries.map((t,i)=>'<button type="button" aria-pressed="'+on[i]+'">'+t[0]+' × '+t[1]+'</button>').join('')
  $$('#ixBugPick button').forEach((b,i)=>b.onclick=()=>{on[i]=!on[i];drawBugs();$$('#ixBugPick button')[i].focus()})
  const caught=bugs.map(b=>tries.filter((t,i)=>on[i]&&b[1](...t)!==right(...t)))
  $('#ixBugTable').innerHTML='<table data-xp="1"><tr><th>Hidden bug</th><th>Caught by</th></tr>'+bugs.map((b,i)=>'<tr><td>'+(caught[i].length?b[0]:'Not found yet')+'</td><td>'+(caught[i].map(t=>t.join(' × ')).join(', ')||'–')+'</td></tr>').join('')+'</table>'
  const n=caught.filter(c=>c.length).length,k=on.filter(Boolean).length
  $('#ixBugRead').textContent=k+(k===1?' test catches ':' tests catch ')+n+' of 4 bugs. '+(n<4?'Which kind of case is missing?':k===1?'One well-chosen boundary case is enough for these four. Another bug, for example a wrong answer only at 1 × 1, would slip through.':'All four are caught. Try to do it with fewer tests.')
 }
 drawBugs()
 practice('#dwPractice',[
  ['A chart is 400 units wide, starts at x = 40 and shows 0 to 80 kg. What is the x of 60 kg?','units',340,.01,'Find the fraction of the range first.','40 + 400 × 60 / 80 = 340.'],
  ['The bottom of a plot is at y = 200 and its height is 160 for values from 0 to 50. What is the y of 30?','units',104,.01,'Subtract from the bottom.','200 − 160 × 30 / 50 = 104.'],
  ['An hour of sound runs along a chart from x = 60 to x = 360. What is the x of minute 15?','units',135,.01,'A quarter of the hour is a quarter of the width.','60 + 300 × 15 / 60 = 135.']
 ])
})();
