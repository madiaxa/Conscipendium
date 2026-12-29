'use strict';
;(function(){
 termSliders([['Turn between the ends in degrees',0,360,15,0]],a=>{
  const f=a/360,X=n=>310+88*n
  let g=svgTag(20,28,'Possible momenta in units of h/L','muted')+svgSeg(36,80,584,80,'muted',2)
  for(let n=-3;n<=3;n++)g+=svgSeg(X(n),72,X(n),88,'muted',2)+svgTag(X(n),116,String(n).replace('-','−'),'muted','middle')
  for(let n=-4;n<=3;n++)if(Math.abs(n+f)<=3.01)g+=svgDot(X(n+f),80,8,'red')
  termShow(136,'A number line with the possible momenta',g)
  return (a%360===0?'The momenta are the whole numbers.':a===180?'The momenta lie halfway between the whole numbers, and 0 is not among them.':'The momenta are the whole numbers plus '+round(f,2)+'.')+(a===360?' After a full turn the list is the old one.':'')
 })
})()
