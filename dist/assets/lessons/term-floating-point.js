'use strict';
;(function(){
 termSliders([['Binary digits kept',1,5,1,3],['Number you want to store',0,8,.01,5.3]],(d,x)=>{
  const S=new Set([0]);for(let e=-3;e<3;e++)for(let m=0;m<2**(d-1);m++)S.add(2**e*(1+m/2**(d-1)));S.add(8)
  const L=[...S].sort((a,b)=>a-b),near=L.reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x)?b:a),X=v=>30+v*69
  let g=svgSeg(30,100,590,100,'muted');L.forEach(v=>{g+=svgSeg(X(v),84,X(v),100,'neg',2)});for(let i=0;i<=8;i++)g+=svgTag(X(i),130,i,'muted','middle')
  g+=svgPath('M'+X(x)+' 78l-8 -16h16Z','red',1,'red')+svgTag(Math.min(560,Math.max(60,X(x))),50,'wanted','red','middle')+svgPath('M'+X(near)+' 142l-8 16h16Z','ink',1,'ink')+svgTag(Math.min(560,Math.max(60,X(near))),180,'stored','ink','middle')
  termShow(192,'A number line with the values that a small format can store',g)
  return 'You want '+round(x,2)+' and the computer stores '+near+'. The error is '+round(Math.abs(near-x),3)+'. The gaps double each time the numbers double, so large numbers are stored more coarsely.'
 })
})()
