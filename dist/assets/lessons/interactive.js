'use strict';
;(function(){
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
 sliders('#ixPilVars',[['Chance that one tester notices a problem (%)',5,60,1,31],['Testers',1,15,1,5]],(p,n)=>{
  const f=k=>100*(1-(1-p/100)**k)
  plotChart('#ixPil',[['Problems found',Array.from({length:61},(_,i)=>[i/4,f(i/4)]),'red']],[0,15,0,100],'Testers','Problems found (%)',[[n,f(n),'','red']])
  $('#ixPilRead').textContent=n+(n===1?' tester finds ':' testers find ')+round(f(n),0)+'% of the problems. One more would add '+round(f(n+1)-f(n),1)+' percentage points.'
 })
 practice('#ixPractice',[
  ['A chart is 400 units wide, starts at x = 40 and shows 0 to 80 kg. What is the x of 60 kg?','units',340,.01,'Find the fraction of the range first.','40 + 400 × 60 / 80 = 340.'],
  ['The bottom of a plot is at y = 200 and its height is 160 for values from 0 to 50. What is the y of 30?','units',104,.01,'Subtract from the bottom.','200 − 160 × 30 / 50 = 104.'],
  ['A logarithmic slider runs from 1 to 10,000. Which value is in the middle?','',100,.01,'Take the square root of the ratio.','1 × 10,000^0.5 = 100.'],
  ['Each tester notices a problem with probability 0.5. What percentage of problems do three testers find?','percent',87.5,.1,'First find the chance that all three miss it.','1 − 0.5³ = 0.875.'],
  ['The right value is 2.5 and the tolerance 0.05. What is the largest accepted answer?','',2.55,.0001,'Add the tolerance.','2.5 + 0.05 = 2.55.'],
  ['A ticket is cheaper for children under 12. Name the largest whole age that gets the lower price, one of the two boundary tests.','years',11,.01,'“Under 12” does not include 12.','Test 11 and 12. Between them the rule changes.']
 ])
})();
;(function(){
let visitors = 0
function admit() {
  visitors = visitors + 1
  $('#ilCount').textContent = 'Visitors admitted — ' + visitors
}
$('#ilAdd').addEventListener('click', admit)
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
function sample(rows,each){
 const txt=[
  '<p class="lead">How many people can sit in '+rows+' equal rows of '+each+' seats?</p>',
  '# count|Count a rectangular arrangement|Rows and seats',
  'Start with repeated addition. Each new row adds the same number of seats. Multiply the row count by the number in each row. An incomplete last row would change this rule.',
  'Predict how many places one more row would add if the seats per row stayed fixed.',
  '<div class="lab pad"><h3>Plan the audience</h3><div id="seatControls"></div><div class="valueBox" id="seatRead" role="status"></div><div id="seatCheck"></div></div>',
  '? What if one seat is broken in a room with 5 rows of 6?|Multiply 5 by 6 to get 30 places, then subtract one. There are 29 usable seats.',
  '# notes|Assumptions',
  'This invented room has no gaps and all rows have the same length.'
 ].join('\n')
 const js=[
  ';(function(){',
  "  const output = $('#seatRead')",
  '  function draw(rows, each) {',
  '    const total = rows * each',
  "    output.textContent = total + ' seats'",
  '  }',
  "  sliders('#seatControls', [",
  "    ['Rows', 1, 8, 1, "+rows+"],",
  "    ['Seats per row', 1, 12, 1, "+each+"]",
  '  ], draw)',
  "  practice('#seatCheck', [",
  "    ['How many places in four rows of five?',",
  "     'seats', 20, 0, 'Add five four times.',",
  "     'Four groups of five make twenty.']",
  '  ])',
  '})();'
 ].join('\n')
 const svg=Array.from({length:rows},(_,y)=>Array.from({length:each},(_,x)=>'<circle cx="'+(200+(x-(each-1)/2)*26)+'" cy="'+(112+(y-(rows-1)/2)*24)+'" r="8" fill="var(--'+(y===rows-1?'red':'neg')+')"/>').join('')).join('\n')
 return {txt,js,svg}
}
function setup(rows,each){
 const files=sample(rows,each)
 for(const ext of Object.keys(files)){
  $('#il'+ext).textContent=files[ext]
  $('#get'+ext).href='data:text/plain;charset=utf-8,'+encodeURIComponent(files[ext]+'\n')
 }
 $('#ilDefault').textContent='On first load the two controls should show '+rows+' and '+each+'. Expected output — '+rows*each+' seats.'
}
sliders('#ilStart',[['Starting rows',1,8,1,3],['Starting seats per row',1,12,1,4]],setup)
bank('#ilFix',['Change the formula','Match the two IDs','Move the heading'],i=>{
 $('#ilReason').textContent=['The arithmetic never reaches the missing output. Find the element first.','Correct. The selector must be #seatRead. Rebuild the site and test again.','Moving text cannot fix a mismatched selector. Compare the name after #.'][i]
},-1)
})();
