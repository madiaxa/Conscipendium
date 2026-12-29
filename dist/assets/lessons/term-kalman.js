'use strict';
;(function(){
 let s=21;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647},nrm=()=>Math.sqrt(-2*Math.log(rnd()))*Math.cos(2*Math.PI*rnd())
 const T=steps(0,40,40).map(t=>50+30*Math.sin(t/9)),Z=T.map(x=>x+8*nrm())
 termSliders([['Error of the radar, as told to the filter',.5,40,.5,8],['Error of the model in each step',.5,20,.5,3]],(r,q)=>{
  let x=Z[0],P=r*r;const E=[x];let K=0
  for(let i=1;i<Z.length;i++){P+=q*q;K=P/(P+r*r);x+=K*(Z[i]-x);P*=1-K;E.push(x)}
  const X=i=>20+i*14.5,Y=v=>230-v*2.1;let g=svgLine(T.map((v,i)=>[X(i),Y(v)]),'neg',3,'7 5')+svgLine(E.map((v,i)=>[X(i),Y(v)]),'red',4);Z.forEach((v,i)=>{g+=svgDot(X(i),Y(v),4)})
  termShow(250,'Radar readings, the true course and the course estimated by the filter',g)
  const e=a=>Math.sqrt(a.reduce((q,v,i)=>q+(v-T[i])**2,0)/a.length)
  return 'Each reading moves the estimate '+Math.round(K*100)+'% of the way. The typical error is '+round(e(E),1)+' for the filter and '+round(e(Z),1)+' for the radar alone. '+(K>.85?'The filter follows every jump of the radar.':K<.15?'The filter hardly listens and lags behind the ship.':'The filter smooths the noise and still follows the turns.')
 })
})()
