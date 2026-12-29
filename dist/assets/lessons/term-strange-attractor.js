'use strict';
;(function(){
 termSliders([['Points drawn',50,6000,50,1500],['Stretching a',.9,1.4,.01,1.4],['Magnification',1,16,1,1]],(n,a,z)=>{
  let x=.1,y=.1,d='',k=0;const cx=z===1?0:.63*Math.min(1,(z-1)/6),cy=z===1?0:.19*Math.min(1,(z-1)/6);for(let i=0;i<n+50;i++){const t=1-a*x*x+y;y=.3*x;x=t;if(i<50)continue;const X=310+(x-cx)*220*z,Y=130-(y-cy)*290*z;if(X>0&&X<620&&Y>0&&Y<260){d+='M'+X.toFixed(1)+' '+Y.toFixed(1)+'h2v2h-2z';k++}}
  termShow(260,'Points of the Hénon attractor','<path d="'+d+'" fill="var(--red)"/>')
  const S=new Set();for(let i=0;i<64;i++){const t=1-a*x*x+y;y=.3*x;x=t;S.add(x.toFixed(5))}
  return commas(k)+' points in view. '+(S.size<33?'With this value the motion has settled into a cycle of '+S.size+' points. The attractor is not strange.':z>4?'The line has split into several. More magnification would split them again.':'The points jump about in no visible order, and yet they fill one definite shape.')
 })
})()
