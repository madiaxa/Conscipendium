'use strict';
;(function(){
 termSliders([['Field of the coils',-400,0,10,-190],['Field of the hull',100,300,10,200]],(c,h)=>{
  const X=v=>310+v*.7,t=h+c;let g=''
  ;[['hull',h,'neg'],['coils',c,'ink'],['sum',t,Math.abs(t)>25?'red':'pos']].forEach(([n,v,k],i)=>{const y=30+i*58;g+=svgTag(8,y+24,n,k)+svgBox(X(Math.min(0,v)),y,Math.abs(v)*.7,34,k)})
  g+=svgSeg(310,16,310,196,'ink',2)+svgSeg(X(25),140,X(25),196,'muted',2,'4 4')+svgSeg(X(-25),140,X(-25),196,'muted',2,'4 4')+svgTag(310,220,'limits of the mine','muted','middle')
  termShow(232,'Three bars around zero for the field of the hull, of the coils and their sum',g)
  return 'The mine notices '+h+' − '+Math.abs(c)+' = '+String(t).replace('-','−')+'. '+(Math.abs(t)<=25?'That is within its limits, so it stays quiet.':t>0?'The hull is not hidden yet. More current is needed.':'Too much current. The coils now give the ship away.')
 })
})()
