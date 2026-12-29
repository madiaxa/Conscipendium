'use strict';
;(function(){
 termSliders([['n',1,12,1,4]],n=>{
  const s=Math.min(34,440/(n+1),260/n),x0=310-(n+1)*s/2;let g=''
  for(let r=0;r<n;r++)for(let c=0;c<=n;c++){const own=c<=r;g+=svgBox(x0+c*s,14+r*s,s-1.5,s-1.5,own?(r===n-1?'red':'tint'):'soft',own?'red':'muted')}
  termShow(24+n*s,'A rectangle made of two equal staircases',g)
  return 'The staircase has '+n*(n+1)/2+' squares, half of '+n+' × '+(n+1)+'. The bottom row, in full red, is the step from '+(n-1)+' to '+n+': it adds '+n+(n===1?' square.':' squares, and '+(n-1)*n/2+' + '+n+' = '+n*(n+1)/2+'.')
 })
})()
