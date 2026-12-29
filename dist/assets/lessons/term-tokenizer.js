'use strict';
;(function(){
 const W0='low low low lower lowest newer newest wider'.split(' ').map(w=>[...w]),run=n=>{let W=W0.map(w=>[...w]),last='';for(let k=0;k<n;k++){const C={};W.forEach(w=>{for(let i=0;i<w.length-1;i++){const p=w[i]+'|'+w[i+1];C[p]=(C[p]||0)+1}});const b=Object.entries(C).sort((a,b)=>b[1]-a[1])[0];if(!b)break;const [x,y]=b[0].split('|');last='“'+x+'” + “'+y+'”, '+b[1]+(b[1]===1?' time':' times');W=W.map(w=>{const r=[];for(let i=0;i<w.length;i++)if(w[i]===x&&w[i+1]===y){r.push(x+y);i++}else r.push(w[i]);return r})}return [W,last]}
 termSliders([['Pairs joined',0,10,1,0]],n=>{
  const [W,l]=run(n);let g='';W.forEach((w,i)=>{let x=24+(i%4)*150,y=16+Math.floor(i/4)*62;w.forEach(p=>{const u=p.length*13+9;g+=svgBox(x,y,u,36,p.length>1?'tint':'soft',p.length>1?'red':'muted',4)+svgTag(x+u/2,y+25,p,p.length>1?'red':'ink','middle');x+=u+2})})
  termShow(124,'Eight words cut into pieces',g)
  return (n?'Joined last: '+l+'. ':'Every letter is a piece. ')+'The text now has '+W.flat().length+' tokens.'
 })
})()
