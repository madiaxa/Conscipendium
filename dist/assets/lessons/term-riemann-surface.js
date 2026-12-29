'use strict';
;(function(){
 termSliders([['Way around zero (°)',0,720,5,0]],a=>{
  const r=a*Math.PI/180,A=[160,120],B=[460,120],R=84;let g='';for(const [c,t] of [[A,'z'],[B,'root of z']])g+=svgSeg(c[0]-110,c[1],c[0]+110,c[1],'line')+svgSeg(c[0],10,c[0],230,'line')+'<circle cx="'+c[0]+'" cy="'+c[1]+'" r="'+R+'" fill="none" stroke="var(--line)" stroke-width="2"/>'+svgTag(c[0]-108,28,t,c===A?'neg':'red')
  const S=steps(0,r,120);if(a>0)g+=svgLine(S.map(t=>{const q=R-10+t*1.6;return [A[0]+q*Math.cos(t),A[1]-q*Math.sin(t)]}),'neg',3)+svgLine(S.map(t=>[B[0]+R*Math.cos(t/2),B[1]-R*Math.sin(t/2)]),'red',4)
  const q=R-10+r*1.6;g+=svgDot(A[0]+q*Math.cos(r),A[1]-q*Math.sin(r),8,'neg','neg')+svgDot(B[0]+R*Math.cos(r/2),B[1]-R*Math.sin(r/2),8,'red','red')+svgTag(310,250,a<360?'level 1':a<720?'level 2':'level 1 again','ink','middle')
  termShow(260,'A number walking around zero and its square root',g)
  return a===360?'One full round. The number is back at 1, but the root has arrived at −1. You are on the second level.':a===720?'Two rounds. Number and root are both back where they started.':'The number has turned by '+a+'°, and its root by half of that, '+round(a/2,1)+'°.'
 })
})()
