'use strict';
;(function(){
 const rad=Math.PI/180
 const fmt=x=>String(+x.toFixed(4))
 const line=(x,y,u,v,c='muted',d='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="var(--'+c+')" stroke-width="2" '+d+'/>'
 const dot=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="5" stroke="var(--paper)" stroke-width="2" fill="var(--red)"/>'
 const label=(x,y,t)=>'<text fill="var(--ink)" font-size="17" text-anchor="middle" x="'+x+'" y="'+y+'">'+t+'</text>'
 const dash='stroke-dasharray="5 5"'
 sliders('#tgSides',[['Rise (m)',1,12,1,3],['Run (m)',1,12,1,4]],(a,b)=>{
  const h=Math.hypot(a,b),s=Math.min(270/b,156/a),x=40+b*s,y=190-a*s
  $('#tgTriangle').innerHTML='<path fill="var(--soft)" stroke="var(--ink)" stroke-width="2" d="M40 190H'+x+'V'+y+'Z"/>'+line(40,190,x,y,'red')+
   '<path d="M'+(x-9)+' 190v-9h9" stroke="var(--ink)" fill="none"/>'+dot(40,190)+label(23,195,'θ')+label((40+x)/2,215,b+' m')+label(x+25,(190+y)/2+5,a+' m')+label((40+x)/2-12,(190+y)/2-12,fmt(h)+' m')
  $('#tgRead').textContent='Angle '+fmt(Math.atan2(a,b)/rad)+'°. Hypotenuse '+fmt(h)+' m. Sine '+fmt(a/h)+', cosine '+fmt(b/h)+', tangent '+fmt(a/b)+'.'
 })
 sliders('#tgTurn',[['Angle (degrees)',-360,450,1,30]],deg=>{
  const t=deg*rad,c=Math.cos(t),s=Math.sin(t),x=180+98*c,y=125-98*s
  $('#tgWheel').innerHTML='<circle cx="180" cy="125" r="98" fill="var(--soft)" stroke="var(--muted)" stroke-width="2"/>'+line(48,125,312,125)+line(180,12,180,238)+line(180,125,x,125,'neg')+line(x,125,x,y,'neg',dash)+line(180,125,x,y,'red')+dot(x,y)+label(327,131,'x')+label(196,20,'y')
  $('#tgCoords').textContent=deg+'° = '+fmt(t)+' radians. Cosine (x) '+fmt(c)+', sine (y) '+fmt(s)+'. Tangent '+(Math.abs(c)<1e-10?'undefined because x is zero':fmt(s/c))+'.'
 })
 sliders('#tgClock',[['Period (s)',4,24,1,12],['Radius (m)',1,5,1,3],['Time (s)',0,24,.25,3]],(period,r,t)=>{
  const height=u=>5+r*Math.sin(2*Math.PI*u/period)
  const x=u=>42+12*u,y=u=>140-height(u)*12
  let path=''
  for(let i=0;i<=480;i++)path+=(i?'L':'M')+x(i/20)+' '+y(i/20)
  $('#tgWave').innerHTML=line(42,14,42,140)+line(42,140,330,140)+line(42,80,330,80,'muted',dash)+label(18,27,'10')+label(18,86,'5')+label(18,145,'0')+label(46,164,'0 s')+label(186,164,'12 s')+label(321,164,'24 s')+'<path d="'+path+'" fill="none" stroke="var(--neg)" stroke-width="2.5"/>'+line(x(t),140,x(t),y(t),'red',dash)+dot(x(t),y(t))
  $('#tgHeight').textContent='At '+t+' s the seat is '+fmt(height(t))+' m high. First peak '+(5+r)+' m at '+period/4+' s. Frequency '+fmt(1/period)+' Hz.'
 })
 sliders('#tgSum',[['Height of the cosine wave a',-5,5,.5,3],['Height of the sine wave b',-5,5,.5,4]],(a,b)=>{
  const turns=Array.from({length:121},(_,i)=>3*i),size=Math.hypot(a,b),peak=(Math.atan2(b,a)/rad+360)%360
  const wave=f=>turns.map(d=>[d,f(d*rad)])
  plotChart('#tgSumPlot',[['a cos θ',wave(t=>a*Math.cos(t)),'neg'],['b sin θ',wave(t=>b*Math.sin(t)),'muted'],['sum',wave(t=>a*Math.cos(t)+b*Math.sin(t)),'red']],[0,360,-8,8],'angle θ (degrees)','height',size?[[peak,size,'peak','red']]:[])
  $('#tgSumRead').textContent=size?'The sum is one wave with amplitude '+round(size,3)+' and its peak at '+round(peak,2)+'°. The two heights add to '+round(Math.abs(a)+Math.abs(b),1)+', and the peak '+(a&&b?'stays below that because the parts peak at different angles.':'equals that because only one part is left.'):'Both parts are zero, so the sum is zero at every angle.'
 })
})();
