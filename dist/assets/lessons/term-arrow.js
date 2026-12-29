'use strict';
;(function(){
 termSliders([['Supporters of A who now put C first',0,5,1,0]],c=>{
  const v=[5-c,4,c],top=Math.max(...v),win=['A','B','C'].filter((_,i)=>v[i]===top)
  let g=svgSeg(60,210,580,210,'muted')
  v.forEach((n,i)=>{const x=110+i*160;for(let k=0;k<n;k++)g+=svgBox(x,180-k*32,80,27,v[i]===top?'red':'line','',4);g+=svgTag(x+40,236,'ABC'[i]+': '+n,'ink','middle')})
  termShow(248,'First places for A, B and C as stacks of blocks',g)
  return (win.length>1?'A tie between '+win.join(' and ')+'.':win[0]+' wins.')+' In a contest of A against B alone, A still wins by 5 to 4, because every one of these voters keeps A above B. '+(win[0]!=='A'||win.length>1?'The result between A and B changed although no opinion about A and B did.':'')
 })
})()
