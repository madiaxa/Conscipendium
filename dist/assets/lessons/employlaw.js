'use strict';
;(function(){
 let control=0,course=0,trade=0,profit=0
 const status=()=>{
  const open=[control===1,course===1,trade===1],closed=['A','B','C'].filter((x,i)=>!open[i])
  $('#employlawPlot').innerHTML=open.map((on,i)=>{const x=28+i*124;return '<path d="M'+x+' 122V34H'+(x+92)+'V122" fill="none" stroke="var(--ink)" stroke-width="5"/>'+(on?'<path d="M'+(x+4)+' 122V38L'+(x+26)+' 50V134Z" fill="var(--tint)" stroke="var(--ink)" stroke-width="2"/>':'<path d="M'+(x+4)+' 38H'+(x+88)+'V122H'+(x+4)+'Z" fill="var(--soft)" stroke="var(--red)" stroke-width="3"/>')+'<text x="'+(x+50)+'" y="90" text-anchor="middle" font-size="30" fill="var(--ink)">'+'ABC'[i]+'</text><text x="'+(x+46)+'" y="24" text-anchor="middle" font-size="18" fill="var(--ink)">'+(on?'open':'closed')+'</text>'}).join('')
  const ca=closed.length?'In California the worker is an employee, because the business cannot prove '+(closed.length===1?'condition '+closed[0]:'conditions '+closed.slice(0,-1).join(', ')+' and '+closed[closed.length-1])+'.':'In California the worker is an independent contractor, because the business can prove all three conditions.'
  const fed=control&&profit?'Under the federal test control and profit both point to an independent contractor'+(course&&trade?', and nothing here points the other way.':'. The other factors would have to be strong to change that.'):!control&&!profit?'Under the federal test control and profit both point to an employee.':'Under the federal test the two main factors disagree, so skill, permanence and the place of the work in the business matter more.'
  $('#employlawStatus').textContent=ca+' '+fed
 }
 bank('#employlawControl',['The business directs the work','The worker directs the work'],i=>{control=i;status()})
 bank('#employlawCourse',['Baking for a bakery','Repairing its sink'],i=>{course=i;status()})
 bank('#employlawTrade',['No business of her own','A business of her own'],i=>{trade=i;status()})
 bank('#employlawProfit',['Paid by the hour','Sets a price and can lose money'],i=>{profit=i;status()})
 const rate=20
 sliders('#employlawHours',[['Hours on each workday',4,14,1,10],['Workdays in the week',1,7,1,4]],(h,d)=>{
  const total=h*d,federal=rate*(total+.5*Math.max(0,total-40))
  let normal=0,half=0,twice=0
  for(let i=1;i<=d;i++){
   if(i===7){half+=Math.min(h,8);twice+=Math.max(0,h-8);continue}
   normal+=Math.min(h,8);half+=Math.max(0,Math.min(h,12)-8);twice+=Math.max(0,h-12)
  }
  half+=Math.max(0,normal-40);normal=Math.min(normal,40)
  const state=rate*(normal+1.5*half+2*twice),most=3000,bar=(y,v,name,color)=>'<text x="14" y="'+y+'" font-size="20" fill="var(--ink)">'+name+'</text><rect x="14" y="'+(y+9)+'" width="'+260*v/most+'" height="26" fill="var(--'+color+')" stroke="var(--ink)" stroke-width="2"/><text x="'+(260*v/most+24)+'" y="'+(y+29)+'" font-size="20" fill="var(--ink)">'+commas(v)+' dollars</text>'
  $('#employlawBars').innerHTML=bar(24,federal,'Federal law alone','soft')+bar(96,state,'California','tint')
  const hours=(n,s)=>n+' '+(n===1?'hour':'hours')+' '+s
  $('#employlawWage').textContent='The week has '+total+' hours. Federal law counts '+hours(Math.max(0,total-40),'of overtime')+'. California counts '+hours(half,'at one and one-half times the rate')+' and '+hours(twice,'at double the rate')+'. '+(state===federal?'The pay is the same.':'The difference is '+commas(state-federal)+' dollars.')
 })
})();
