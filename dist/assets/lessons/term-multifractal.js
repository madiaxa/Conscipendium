'use strict';
;(function(){
 termSliders([['Part that goes left (%)',50,90,1,70],['Rounds',1,8,1,5]],(p,n)=>{
  p/=100;const N=2**n,w=580/N,m=p**n;let g=svgSeg(20,206,600,206,'muted');for(let i=0;i<N;i++){let v=1;for(let b=0;b<n;b++)v*=i>>b&1?1-p:p;g+='<rect x="'+(20+i*w).toFixed(2)+'" y="'+(206-190*v/m).toFixed(2)+'" width="'+Math.max(.8,w-.6).toFixed(2)+'" height="'+(190*v/m).toFixed(2)+'" fill="var(--red)"/>'}
  termShow(214,'Ink after repeated uneven division',g)
  const lo=-Math.log2(p),hi=-Math.log2(1-p)
  return N+' pieces. The fullest holds '+round(100*m,m<.01?3:1)+'% of the ink. The local exponents run from '+round(lo,2)+' to '+round(hi,2)+'. '+(p===.5?'They are all equal to 1: the ink is spread evenly.':'A small exponent marks a dense place.')
 })
})()
