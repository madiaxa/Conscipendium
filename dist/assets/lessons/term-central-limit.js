'use strict';
;(function(){
 termSliders([['Dice in each average',1,30,1,1]],n=>{
  let p=[1];for(let k=0;k<n;k++){const q=Array(p.length+5).fill(0);p.forEach((v,i)=>{for(let j=0;j<6;j++)q[i+j]+=v/6});p=q}
  const top=Math.max(...p);let g=svgSeg(40,220,590,220,'muted')
  const w=Math.max(2,500/(p.length)*.8)
  p.forEach((v,i)=>{const x=65+500*(p.length>1?i/(p.length-1):0);g+=svgBox(x-w/2,220-v/top*170,w,v/top*170,'red')})
  for(let k=1;k<7;k++)g+=svgTag(65+(k-1)*100,246,k,'muted','middle')
  termShow(256,'Chances of every possible average of '+n+' dice',g)
  return n===1?'One die: all six results are equally likely, so the picture is flat.':'The average of '+n+' dice has a standard deviation of '+round(Math.sqrt(35/12/n),2)+'. '+(n===2?'Two dice give a triangle.':n<6?'The sides begin to curve.':'The shape is a bell around 3.5, and the ends are almost empty.')+' The tallest bar always fills the height of the picture.'
 })
})()
