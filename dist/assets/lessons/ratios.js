'use strict';
;(function(){
 const number=n=>String(+n.toFixed(2))
 const svg=(height,label,body)=>'<svg role="img" aria-label="'+label+'" viewBox="0 0 400 '+height+'" width="100%" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>'
 const text=(x,y,t,anchor='start')=>'<text x="'+x+'" y="'+y+'" font-size="16" text-anchor="'+anchor+'" fill="var(--ink)">'+t+'</text>'
 function hall(y,n,c){
  let marks=text(7,y+16,n+' of '+c+' seats')
  for(let i=0;i<c;i++){
   const x=10+19*(i%20),cy=y+26+17*Math.floor(i/20)
   marks+='<rect x="'+x+'" y="'+cy+'" width="13" height="12" rx="2" stroke="var(--muted)" fill="var(--'+(i<n?'neg':'paper')+')"/>'
  }
  return marks
 }
 sliders('#raSeats',[['People in the second hall',0,120,1,84]],n=>{
  $('#raRows').innerHTML=svg(248,'Filled seats grouped in rows of twenty. First hall 60 of 80, second '+n+' of 120.',hall(0,60,80)+hall(112,n,120))
  $('#raSeatRead').textContent='First hall 75% full. Second hall '+number(n*100/120)+'% full, rounded when needed. '+(n===90?'Both have the same occupancy rate.':Math.abs(n-90)+' '+(n<90?'below':'above')+' the count needed to match the first rate.')
 })
 bank('#raPack',['Start with five','Add one of each','Double both counts'],i=>{
  const [r,b]=[[2,3],[3,4],[4,6]][i],n=r+b
  let tickets=''
  for(let j=0;j<n;j++)tickets+='<rect x="'+(4+39*j)+'" y="5" width="34" height="36" rx="5" fill="var(--soft)" stroke="var(--'+(j<r?'red':'neg')+')" stroke-width="3"/>'+text(21+39*j,29,j<r?'R':'B','middle')
  $('#raStrip').innerHTML=svg(47,r+' red tickets and '+b+' blue tickets',tickets)
  $('#raPackRead').textContent=r+' red to '+b+' blue. Red accounts for '+r+'/'+n+' of all tickets, '+(i===1?'about 42.86%.':'exactly 40%.')
 })
 sliders('#raPrint',[['Programs ordered',0,100,1,40]],n=>{
  const a=8*n,b=200+4*n,x=56+3.2*n,y=v=>226-v/5
  let g=text(7,17,'Cost (cents)')+text(218,285,'Programs ordered','middle')
  for(let i=0;i<=4;i++){
   g+=text(45,y(i*200)+5,200*i,'end')+text(56+i*80,250,25*i,'middle')+'<path d="M56 '+y(i*200)+'H376" stroke="var(--line)"/>'
  }
  g+='<g fill="none" stroke-width="3"><path d="M56 226L376 66" stroke="var(--neg)"/><path d="M56 186L376 106" stroke="var(--red)" stroke-dasharray="8 5"/><path d="M'+x+' 226V'+y(Math.max(a,b))+'" stroke="var(--muted)" stroke-width="1"/></g>'
  g+='<circle cx="'+x+'" cy="'+y(a)+'" r="6" fill="var(--neg)"/><rect x="'+(x-8)+'" y="'+(y(b)-8)+'" width="16" height="16" stroke="var(--red)" stroke-width="3" fill="none"/>'
  $('#raPlot').innerHTML=svg(292,'Cost by quantity. Solid line begins at zero. Dashed line begins at 200 cents. They meet at 50 copies.',g)
  $('#raPrintRead').textContent='First printer (solid) '+a+' cents. Second (dashed) '+b+' cents. '+(a===b?'Both bills are equal.':(a<b?'First':'Second')+' saves '+Math.abs(a-b)+' cents.')+(n?' Second printer averages '+number(b/n)+' cents per copy, rounded when needed.':' There is no average per copy at zero.')
 })
 sliders('#raPoints',[['Starting rate (%)',5,100,5,75]],p=>{
  $('#raPointsRead').textContent=p+'% to '+(p-5)+'% loses 5 percentage points. Relative decrease = 5 ÷ '+p+' × 100%, about '+number(500/p)+'%.'
 })
 sliders('#raBack',[['Loss from $100 (%)',0,100,5,20]],loss=>{
  const left=100-loss
  $('#raBackRead').textContent='$'+left+' remains. '+(left?'A '+loss+'% gain takes that to $'+(left*(1+loss/100)).toFixed(2)+'. To restore $100 you need a gain of about '+number(loss*100/left)+'%.':'A percentage of zero is always zero.')
 })
})();
