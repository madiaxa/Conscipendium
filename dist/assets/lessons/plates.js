'use strict';
;(function(){
 const txt=(x,y,s,a='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+a+'" font-size="18" fill="var(--ink)">'+s+'</text>'
 const path=(d,c='muted',w=2)=>'<path d="'+d+'" stroke="var(--'+c+')" stroke-width="'+w+'" fill="none"/>'
 const dot=(x,y,r=5)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="var(--ink)" stroke="var(--paper)" stroke-width="2"/>'
 sliders('#ridgeVars',[['West (mm/year)',5,60,5,20],['East (mm/year)',5,60,5,30],['Age (million years)',1,8,1,4]],(w,e,t)=>{
  const L=300-w*t/2,R=300+e*t/2
  let g=txt(66,25,'West')+txt(300,25,'Ridge')+txt(534,25,'East')
  for(let j=0;j<8;j++)for(const [x,d] of [[300-(j+1)*w/2,w],[300+j*e/2,e]])g+='<rect x="'+x+'" y="50" width="'+d/2+'" height="56" fill="var(--'+(j%2?'soft':'neg')+')" stroke="var(--muted)" stroke-width=".6"/>'
  $('#ridgePlot').innerHTML=g+path('M300 30V115','ink',3)+[L,R].map(x=>path('M'+x+' 47v70m-6 9 6 -9 6 9','red',3)).join('')+txt(Math.max(50,Math.min(245,L)),150,w*t+' km')+txt(Math.min(550,Math.max(355,R)),150,e*t+' km')
  $('#ridgeRead').textContent=w*t+' km west + '+e*t+' km east = '+(w+e)*t+' km of separation at '+(w+e)+' mm/year. '+(w===e?'The bands mirror one another.':'The '+(w>e?'western':'eastern')+' bands are wider because that flank moves faster.')
 })
 sliders('#slabVars',[['Drop per 100 km inland (km)',30,100,5,65],['Target depth (km)',60,120,5,100]],(drop,h)=>{
  const m=drop/100,d=h/m,x=76+1.2*d,y=58+1.2*h,end=Math.min(420,185/m)
  let g=txt(76,24,'Trench')+txt(553,24,'Inland','end')+path('M20 46H76V58H580M76 58V282')
  for(let i=50;i<=150;i+=50)g+=txt(65,64+1.2*i,i,'end')+path('M76 '+(58+1.2*i)+'h505','line',1)
  for(let i=0;i<=400;i+=100)g+=txt(76+1.2*i,303,i)
  g+='<rect x="'+(x-7)+'" y="58" width="14" height="'+(y-58)+'" fill="var(--neg)" opacity=".22"/>'+path('M76 '+y+'H'+x+'V58','neg')+path('M76 58l'+1.2*end+' '+1.2*end*m,'red',4)
  for(let i=1;i<=3;i++)g+=dot(76+72*i,58+36*i,7)
  $('#slabPlot').innerHTML=g+txt(176,40,'Distance and depth (km)','start')
  $('#slabRead').textContent='At 60, 120 and 180 km inland, predicted depths are '+[60,120,180].map(a=>round(a*m,1)).join(', ')+' km. '+(m===.5?'All three match.':m>.5?'The line is too steep.':'The line is too shallow.')+' Depth '+h+' km occurs '+round(d,1)+' km inland.'
 })
 sliders('#lockVars',[['Plate rate (mm/year)',0,100,5,40],['Locked fraction (%)',0,100,5,75],['Elapsed years',0,300,5,80]],(v,l,t)=>{
  $('#lockRead').textContent=round(v*t/1000,3)+' m total − '+round(v*t*(100-l)/100000,3)+' m creep = '+round(v*t*l/100000,3)+' m deficit. '+(v*l*t?'This measures missing motion, with no date of failure.':'No deficit accumulates over this interval.')
 })
 sliders('#quakeVars',[['East of A (km)',-40,150,1,60],['North of A (km)',-50,130,1,60]],(x,y)=>{
  const X=u=>172+2*u,Y=v=>300-2*v
  let g=path('M8 300H590M172 8V426','line')+txt(582,324,'East','end')+txt(183,26,'North','start')
  const errors=[[0,0,50],[120,0,Math.sqrt(7300)],[0,90,Math.sqrt(5200)]].map(([u,v,r],i)=>{
   const col=['neg','red','muted'][i]
   g+='<circle cx="'+X(u)+'" cy="'+Y(v)+'" r="'+2*r+'" stroke="var(--'+col+')" fill="none" stroke-width="2" stroke-dasharray="'+['none','10 4','3 3'][i]+'"/>'+dot(X(u),Y(v),7)+txt(X(u)-17,Y(v)-10,'ABC'[i])
   return Math.hypot(x-u,y-v)-r
  })
  $('#quakeMap').innerHTML=g+path('M'+X(x)+' '+Y(y)+'m-10 0h20m-10 -10v20','ink',4)
  $('#quakeRead').textContent='Trial distance minus measured distance in km · '+errors.map((v,i)=>'ABC'[i]+' '+round(v,1)).join(' · ')+'. '+(errors.every(v=>Math.abs(v)<.1)?'All three rings meet here.':'Positive means too far from that station. Negative means too close.')
 })
 sliders('#momentVars',[['Length (km)',5,500,5,20],['Width down the fault (km)',5,150,5,10],['Mean slip (m)',.1,15,.1,1],['Rigidity (GPa)',10,60,1,30]],(l,w,d,u)=>{
  const M=l*w*d*u*1e15
  $('#momentRead').textContent='Area '+l*w+' km² · Moment '+M.toExponential(3).replace('e+',' × 10^')+' N m · Moment magnitude '+round((Math.log10(M)-9.1)*2/3,2)+'. A rectangular source with uniform rigidity gives no local intensity.'
 })
})();
