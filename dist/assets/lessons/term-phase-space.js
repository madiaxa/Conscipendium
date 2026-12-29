'use strict';
;(function(){
 const edge=[];for(let i=0;i<40;i++)edge.push([.6+i/40*.8,-.4]);for(let i=0;i<40;i++)edge.push([1.4,-.4+i/40*.8]);for(let i=0;i<40;i++)edge.push([1.4-i/40*.8,.4]);for(let i=0;i<40;i++)edge.push([.6,.4-i/40*.8])
 const go=([q,p],t)=>{const n=Math.max(1,Math.ceil(t/.02)),h=t/n;for(let i=0;i<n;i++){p-=h/2*Math.sin(q);q+=h*p;p-=h/2*Math.sin(q)}return [q,p]}
 const area=a=>Math.abs(a.reduce((s,[x,y],i)=>{const [u,v]=a[(i+1)%a.length];return s+x*v-u*y},0)/2)
 termSliders([['Time (one small swing takes 6.3)',0,25,.25,0]],t=>{
  const X=a=>310+a*150,Y=a=>170-a*85,now=edge.map(e=>go(e,t))
  let g=svgSeg(20,Y(0),600,Y(0),'muted',1.5)+svgSeg(X(0),14,X(0),326,'muted',1.5)+svgTag(600,Y(0)+24,'angle','muted','end')+svgTag(X(0)+10,28,'momentum','muted')
  for(const a of [.6,1,1.4])g+=svgLine(steps(0,7.6,160).map(s=>go([a,0],s)).map(([x,y])=>[X(x),Y(y)]),'line',2)
  g+=svgPath('M'+now.map(([x,y])=>X(x).toFixed(1)+' '+Y(y).toFixed(1)).join('L')+'Z','red',2.5,'tint')
  termShow(340,'A patch of starting states of a pendulum, carried along in phase space',g)
  return 'At the time '+round(t,2)+' the area of the patch is '+area(now).toFixed(2)+'. '+(t<1?'It began as a rectangle.':t<8?'The patch has turned and leaned over, because wide swings take longer.':'It is drawn out into a longer and thinner shape, with the same area.')
 })
})()
