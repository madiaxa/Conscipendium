'use strict';
;(function(){
 const label=(x,y,t,anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="var(--ink)" font-size="16">'+t+'</text>'
 const path=(d,c='muted',w=1)=>'<path d="'+d+'" stroke="var(--'+c+')" stroke-width="'+w+'" fill="none"/>'
 function picture(id,h,name,art){
  $(id).innerHTML='<svg role="img" aria-label="'+name+'" width="100%" viewBox="0 0 400 '+h+'">'+art+'</svg>'
 }
 const put=(id,s)=>{$(id).textContent=s}
 sliders('#meTool',[['Common shift (mm)',-4,4,1,0],['Change in indicated length (%)',-4,4,1,0]],(shift,p)=>{
  const read=x=>x*(100+p)/100+shift
  let g=label(16,21,'Reference (mm)','start')+label(16,177,'Gauge (mm)','start')
  for(let i=0;i<=70;i++){
   const x=25+5*i
   g+=path('M'+x+' 66v-'+(i%10?6:14)+'M'+x+' 112v'+(i%10?6:14))
   if(i%10===0)g+=label(x,46,i)+label(x,148,+read(i).toFixed(1))
  }
  g+=path('M25 66H375M25 112H375')+path('M85 89H330','neg',12)+path('M85 60V118M330 60V118','red',2)
  picture('#meRuler',184,'Strip from 12 to 61 millimeters on both scales with the indicated values changed below.',g)
  put('#meToolRead','Right '+read(61).toFixed(2)+' mm minus left '+read(12).toFixed(2)+' mm gives '+(read(61)-read(12)).toFixed(2)+' mm.')
 })
 let ends=2,step=1,opening=50
 function limit(){
  const half=ends*step/2,low=49-half,high=49+half,x=v=>200+100*(v-49)
  let g=label(200,20,'Strip width (mm)')+path('M50 95H350')
  for(let i=48;i<=50;i++)g+=path('M'+x(i)+' 90v10')+label(x(i),119,i)
  g+=path('M'+x(low)+' 62H'+x(high),'neg',10)+path('M'+x(opening)+' 40V91','red',3)+label(x(opening),36,'Slot')
  picture('#meBand',127,'Width interval and slot limit on one scale.',g)
  put('#meLimitRead','Width from '+low.toFixed(1)+' to '+high.toFixed(1)+' mm. '+(high<opening?'Every covered width clears the slot.':low>=opening?'No covered width is strictly smaller than the slot.':'Contact is possible. A narrower strip could clear.'))
 }
 bank('#meEdges',['Read two edges','Use an exact stop'],i=>{ends=2-i;limit()})
 sliders('#meLimit',[['Rounding step (mm)',0.2,1,0.2,1],['Slot width (mm)',47.6,50.4,0.1,50]],(s,o)=>{step=s;opening=o;limit()})
 bank('#meSeries',['Close together','Shifted together','Spread out'],i=>{
  const sets=[[499,500,501,500,500],[505,506,507,506,506],[492,497,500,503,508]]
  const data=sets[i],heights={},x=v=>200+17*(v-500)
  let g=label(200,17,'Reference')+path('M200 25V109','red',2)+path('M30 110H370')
  for(const v of [490,495,500,505,510])g+=label(x(v),132,v/10)
  for(const v of data){
   const n=heights[v]||0
   g+='<circle cx="'+x(v)+'" cy="'+(98-19*n)+'" r="7" fill="var(--neg)"/>'
   heights[v]=n+1
  }
  picture('#meDots',166,'Readings in millimeters, '+data.map(n=>n/10).join(', '),g+label(200,158,'Indicated width (mm)'))
  put('#meSeriesRead','Mean '+(data.reduce((a,b)=>a+b,0)/50).toFixed(1)+' mm. Observed span '+((Math.max(...data)-Math.min(...data))/10).toFixed(1)+' mm. '+['The mean agrees with the reference.','The mean is 0.6 mm high.','The mean agrees but individual readings vary widely.'][i])
 })
 sliders('#meCount',[['Independent placements',1,144,1,36],['Correction uncertainty (mm)',0,0.4,0.05,0.2]],(n,b)=>{
  const a=0.6/Math.sqrt(n),total=Math.hypot(a,b)
  let art=''
  ;[a,b,total].forEach((v,i)=>{
   const y=18+54*i
   art+=label(10,y,['Placement','Correction','Combined'][i]+' · '+v.toFixed(3)+' mm','start')+path('M10 '+(y+17)+'h'+v*500,i===2?'red':'neg',10)
  })
  picture('#meBars',161,'Standard uncertainty in millimeters for the mean, the correction and their combination.',art)
  put('#meCountRead','Combined standard uncertainty about '+total.toFixed(3)+' mm. '+(b===0?'Only placement contributes.':Math.abs(a-b)<1e-9?'The contributions are equal.':a>b?'Placement contributes more.':'The shared correction contributes more.'))
 })
 sliders('#meFit',[['Greatest strip width (mm)',48,51,0.1,49],['Width allowance each way (mm)',0,1,0.1,0.6]],(width,allow)=>{
  // Use tenths throughout the comparison so an exact fit on the limit passes.
  const w=Math.round(width*10),d=Math.round(allow*10),min=498-w-d,max=502-w+d
  put('#meFitRead','Clearance from '+round(min/10,1)+' to '+round(max/10,1)+' mm. '+(min>=5?'Accept. The entire range meets the requirement.':max<5?'Reject. Even the greatest clearance falls short.':'Check again. The range includes both passing and failing values.')+(min<0?' A negative clearance means overlap.':''))
 })
})();
