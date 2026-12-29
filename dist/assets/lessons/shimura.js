'use strict';
;(function(){
const sig=(n,d=3)=>round(n,d)
sliders('#shReduce',[['Real part of τ',-1.5,1.5,.01,.44],['Imaginary part of τ',.02,1.6,.01,.09]],(x0,y0)=>{
 let x=x0,y=y0,moves=0,turns=0;const path=[[x,y]]
 for(;;){const k=Math.round(x);if(k){x-=k;moves++;path.push([x,y])}
  const r=x*x+y*y;if(r>=1-1e-12)break
  x=x?-x/r:0;y/=r;turns++;path.push([x,y])}
 const X=x=>310+x*150,Y=y=>300-y*140
 let s=svgSeg(20,300,600,300,'ink',1.5)
 s+='<path d="M'+X(-.5)+' 0V'+Y(Math.sqrt(3)/2)+'A150 140 0 0 1 '+X(.5)+' '+Y(Math.sqrt(3)/2)+'V0Z" fill="var(--tint)" stroke="var(--line)"/>'
 for(const v of [-1,0,1])s+=svgTag(X(v),322,String(v).replace('-','−'),'muted','middle')
 const inside=([,y])=>Y(y)>6
 path.forEach((p,i)=>{if(i&&inside(p)&&inside(path[i-1]))s+=svgSeg(X(path[i-1][0]),Y(path[i-1][1]),X(p[0]),Y(p[1]),'muted',1.5,'4 4')})
 path.forEach((p,i)=>{if(inside(p))s+='<circle cx="'+X(p[0])+'" cy="'+Y(p[1])+'" r="'+(i===path.length-1||!i?7:4)+'" fill="'+(i===path.length-1?'var(--red)':'var(--ink)')+'"/>'})
 $('#shReducePlot').innerHTML=s
 $('#shReduceRead').innerHTML='τ = '+sig(x0,2)+' + '+sig(y0,2)+'i becomes <b>'+sig(x)+' + '+sig(y)+'i</b> after '+moves+(moves===1?' shift':' shifts')+' and '+turns+(turns===1?' inversion':' inversions')+'. '+(Y(y)<=6?'The red point lies above the picture. ':'')+(turns===0?'The starting point needed no inversion.':'Both numbers describe the same lattice up to scaling.')
})
const T=[[2,'−24',3],[3,'252',2],[5,'4,830',1],[7,'−16,744',1],[11,'534,612',0],[13,'−577,738',0],[2411,'4,542,041,100,095,889,012',1]]
sliders('#shNewton',[['Choice from the primes 2, 3, 5, 7, 11, 13, 2411',1,7,1,1]],i=>{
 const [p,t,v]=T[i-1],X=x=>100+x*200,Y=y=>320-y*26
 let s=svgSeg(100,320,540,320,'line',1.5)+svgSeg(100,320,100,20,'line',1.5)
 for(const h of [0,5,11])s+=svgTag(90,Y(h)+5,String(h),'muted','end')
 for(const h of [1,2])s+=svgTag(X(h),344,String(h),'muted','middle')
 s+=svgSeg(X(0),Y(0),X(1),Y(0),'muted',4,'8 6')+svgSeg(X(1),Y(0),X(2),Y(11),'muted',4,'8 6')
 s+=svgSeg(X(0),Y(0),X(1),Y(v),'red',3)+svgSeg(X(1),Y(v),X(2),Y(11),'red',3)+'<circle cx="'+X(1)+'" cy="'+Y(v)+'" r="6" fill="var(--red)"/>'
 $('#shNewtonPlot').innerHTML=s
 $('#shNewtonRead').innerHTML='τ('+commas(p)+') = '+t+(v?' is divisible by '+commas(p)+(v>1?'<sup>'+v+'</sup>':'')+' and by no higher power.':' is not divisible by '+p+'.')+' <b>The slopes are '+v+' and '+(11-v)+'.</b> '+(v?'The Newton polygon lies above the Hodge polygon: Δ is not ordinary here.':'The polygons coincide: Δ is ordinary here.')
})
})();
