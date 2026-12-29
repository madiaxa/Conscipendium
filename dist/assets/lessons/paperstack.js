'use strict';
;(function(){
 const text=(x,y,t,a='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+a+'" font-size="16" fill="var(--ink)">'+t+'</text>'
 const line=(d,c='muted',w=1)=>'<path d="'+d+'" fill="none" stroke="var(--'+c+')" stroke-width="'+w+'"/>'
 function draw(id,h,label,content){
  $(id).innerHTML='<svg viewBox="0 0 400 '+h+'" width="100%" role="img" aria-label="'+label+'">'+content+'</svg>'
 }
 bank('#psChoice',['Top of book','Top of paper','Top of card'],i=>{
  let art=''
  const y=v=>182-16*(v-18)
  for(let n=18;n<=28;n++)art+=line('M300 '+y(n)+'h'+(n%2?10:18))+(n%2?'':text(326,y(n)+5,n,'start'))
  art+=line('M300 22V182')+text(325,210,'mm')
  for(const [a,b,c,t] of [[18,21,'soft','Book'],[21,23,'paper','20 sheets'],[23,24,'tint','Card']]){
   art+='<rect x="12" y="'+y(b)+'" height="'+(b-a)*16+'" width="273" stroke="var(--ink)" fill="var(--'+c+')"/>'
   art+=text(115,y((a+b)/2)+5,t)
  }
  const pos=[21,23,24][i]
  draw('#psPicture',218,'Book ends at 21 mm, paper at 23 and card at 24. Selected position '+pos+' mm.',art+line('M12 '+y(pos)+'H300','red',3))
  $('#psSight').textContent=['21 mm. The book stays at the same height when you add paper.','23 mm. This edge can curl. Use the upper edge of the card for all three readings.','24 mm. The card gives a straight edge. Its thickness cancels in the difference.'][i]
 },2)
 const fields=['#psLow','#psMid','#psHigh'].map(s=>$(s))
 const status=$('#psRead')
 function check(){
  $('#psLine').innerHTML=''
  if(fields.some(f=>!f.value.trim()||!Number.isSafeInteger(+f.value)||+f.value<0||+f.value>10000)){
   status.textContent='Enter three whole millimeter readings from 0 to 10,000. Check for a missing value or a change of units.'
   return
  }
  const [a,b,c]=fields.map(f=>+f.value),d=c-a,mid=(a+c)/2,diff=Math.abs(b-mid)
  if(d<=0){status.textContent='The stack did not rise. Check the packet counts, the direction of the scale and the order of the readings.';return}
  const lo=Math.min(a,b,c)-1,hi=Math.max(a,b,c)+1,y=v=>194-(v-lo)*138/(hi-lo)
  let g=text(10,20,'Upper edge (mm)','start')+line('M58 47V194H370')
  for(const t of [lo,(lo+hi)/2,hi])g+=text(53,y(t)+5,t,'end')+line('M58 '+y(t)+'H370','line')
  g+=line('M85 '+y(a)+'L345 '+y(c),'neg',3)+line('M215 '+y(b)+'V'+y(mid),'red',3)
  g+='<rect x="206" y="'+(y(mid)-9)+'" width="18" height="18" fill="none" stroke="var(--neg)" stroke-width="2"/>'
  ;[a,b,c].forEach((v,i)=>{
   const x=85+130*i
   g+='<circle cx="'+x+'" cy="'+y(v)+'" r="5" fill="var(--ink)"/>'+text(x,216,20+40*i)
  })
  draw('#psLine',254,'Readings in millimeters at 20, 60 and 100 sheets. The line predicts '+mid+' at 60 sheets. The observed height is '+b+'.',g+text(215,244,'Number of sheets'))
  const mm=v=>(v/80).toFixed(4)
  const result=diff>1?'Check the middle stack. Rounding alone cannot explain this gap.':b<a||b>c?'The middle reading is out of order. Check the stack and repeat.':'The gap fits the rounding allowance.'
  status.textContent='Rise '+d+' mm over 80 sheets. Estimate '+mm(d)+' mm per sheet ('+(d*12.5)+' µm). Rounding alone gives '+mm(d-1)+' to '+mm(d+1)+' mm per sheet. At 60 sheets the square predicts '+mid+' mm. The dot shows '+b+' mm, a gap of '+diff+' mm. '+result+(d===1?' A rise of one division gives a very weak estimate.':'')
 }
 function example(b){
  fields.forEach((f,i)=>{f.value=String([24,b,32][i])})
  check()
 }
 fields.forEach(f=>{f.oninput=check})
 $('#psExample').onclick=()=>example(28)
 $('#psFault').onclick=()=>example(26)
 check()
})();
