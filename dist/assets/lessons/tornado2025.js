'use strict';
;(function(){
 // Final ratings by Simepar along the first path, from west to east.
 const towns=[['Quedas',1],['Espigão',1],['N. Laranj.',1],['Rio Bonito',4],['P. Barreiro',3],['Laranj. Sul',3],['Virmond',2],['Cantagalo',1]]
 function survey(){
  const seen=towns.map((_,i)=>$('#trbTown'+i).checked),rated=towns.filter((_,i)=>seen[i]).map(t=>t[1]),worst=rated.length?Math.max(...rated):null
  const X=i=>75+i*72,Y=f=>210-36*f
  let g=svgTag(12,20,'Strongest damage found','muted')
  for(let f=1;f<=4;f++)g+=svgSeg(48,Y(f),605,Y(f),'line',1)+svgTag(40,Y(f)+5,'F'+f,'muted','end')
  g+=svgSeg(48,210,605,210,'ink',2)
  towns.forEach(([name,f],i)=>{
   g+=seen[i]?'<rect x="'+(X(i)-20)+'" y="'+Y(f)+'" width="40" height="'+36*f+'" fill="var(--'+(f===worst?'red':'neg')+')"/>'+svgTag(X(i),Y(f)-8,'F'+f,f===worst?'red':'ink','middle'):svgTag(X(i),200,'?','muted','middle')
   g+=svgTag(i===7?615:X(i),i%2?268:240,name,seen[i]?'ink':'muted',i===7?'end':'middle')
  })
  $('#trbPath').innerHTML=g
  $('#trbPathRead').textContent=!rated.length?'No place has been surveyed, so there is no rating.':'You surveyed '+rated.length+(rated.length===1?' place':' places')+' of 8. The tornado is rated F'+worst+' for now. '+(worst===4?'This is the final rating. More places cannot change it.':'It can still rise, because '+(8-rated.length)+(8-rated.length===1?' place is':' places are')+' unseen.')
 }
 towns.forEach((_,i)=>$('#trbTown'+i).onchange=survey);survey()

 // Lower limits of the steps in km/h.
 const old=[0,1,2,3,4,5,6].map(f=>6.3*Math.pow(f+2,1.5)*3.6),fresh=[65,86,111,136,166,200.01].map(v=>v*1.609344)
 const step=(limits,v)=>{let s=-1;limits.forEach((x,i)=>{if(v>=x)s=i});return Math.min(5,s)}
 function scales(v){
  const X=s=>70+525*(s-50)/470,row=(limits,y,name,now)=>{
   let g=svgTag(12,y+33,name,'ink')
   for(let i=0;i<=5;i++){
    const a=X(limits[i]),b=X(Math.min(520,limits[i+1]||520))
    g+='<rect x="'+a.toFixed(1)+'" y="'+y+'" width="'+(b-a).toFixed(1)+'" height="50" fill="var(--'+(i===now?'tint':'paper')+')" stroke="var(--'+(i===now?'red':'muted')+')" stroke-width="'+(i===now?4:1.5)+'"/>'
   }
   for(let i=0;i<=5;i++){const a=X(limits[i]),b=X(Math.min(520,limits[i+1]||520));g+=svgTag((a+b)/2,y+33,i,i===now?'red':'ink','middle')}
   return g
  }
  const f=step(old,v),e=step(fresh,v)
  let g=svgTag(12,20,'Steps of each scale','muted')+row(old,40,'F',f)+row(fresh,120,'EF',e)
  for(const s of [100,200,300,400,500])g+=svgTag(X(s),212,s,'muted','middle')
  $('#trbScale').innerHTML=g+svgTag(595,244,'Wind (km/h)','muted','end')+svgSeg(X(v),30,X(v),184,'ink',3)
  $('#trbScaleRead').textContent=v+' km/h is '+(f<0?'below F0':'F'+f)+' on the original scale and '+(e<0?'below EF0':'EF'+e)+' on the enhanced one. '+(f===e?'The digits agree here.':'The digits differ by '+Math.abs(e-f)+'.')+' It presses on a wall with about '+commas(.61*(v/3.6)**2)+' pascals.'
 }
 range($('#trbScaleVars'),'trbWind','Wind (km/h)',60,500,5,300,scales);scales(300)

 sliders('#trbTimeVars',[['Speed of the storm (km/h)',20,110,5,80],['Distance when the danger is recognized (km)',2,60,1,20],['Delay before people hear of it (minutes)',0,20,1,5],['Time a family needs to reach shelter (minutes)',1,20,1,6]],(speed,far,delay,need)=>{
  const total=far/speed*60,left=total-delay,spare=left-need,end=Math.max(20,total,delay+need),X=m=>20+580*m/end
  const bar=(y,a,b,color,open)=>'<rect x="'+X(a).toFixed(1)+'" y="'+y+'" width="'+Math.max(0,X(b)-X(a)).toFixed(1)+'" height="28" fill="var(--'+(open?'paper':color)+')" stroke="var(--'+color+')" stroke-width="2"/>'
  $('#trbTime').innerHTML=svgTag(20,24,'Delay','muted')+svgTag(110,24,'Outlined: time a family needs','neg')+bar(38,0,delay,'muted')+bar(38,delay,delay+need,'neg',true)+svgTag(20,116,'Until the storm arrives: '+round(total,1)+' minutes','red')+bar(130,0,total,'red')+svgTag(20,196,'0','muted')+svgTag(600,196,round(end,0)+' minutes','muted','end')
  $('#trbTimeRead').textContent='The storm arrives after '+round(total,1)+' minutes. After the delay, '+(left>0?round(left,1)+' minutes remain. ':'no time remains. ')+(spare>=0?'The family reaches shelter with '+round(spare,1)+' minutes to spare.':'The family is '+round(-spare,1)+' minutes too late.')+' A path 1,850 m wide then covers a spot in the middle for at most '+Math.round(1850/(speed/3.6))+' seconds.'
 })
})();
