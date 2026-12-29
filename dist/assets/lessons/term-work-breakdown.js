'use strict';
;(function(){
 const B=[['food',4,[['plan the menu',1],['shop',3],['cook',5],['clean up',2]]],['invitations',2,[['make the list',1],['write',1],['chase answers',2]]],['seating',2,[['borrow chairs',1],['fetch them',2],['return them',2]]]],O=[0,0,0]
 const draw=()=>{let g=svgBox(230,8,160,38,'tint','red',5)+svgTag(310,34,'party','red','middle'),T=0;B.forEach((b,i)=>{const x=20+i*198,s=O[i]?b[2].reduce((a,c)=>a+c[1],0):b[1];T+=s;g+=svgSeg(310,46,x+92,70,'muted')+svgBox(x,70,184,38,'soft','ink',5)+svgTag(x+92,95,b[0]+', '+s+' h','ink','middle');if(O[i])b[2].forEach((c,j)=>{g+=svgTag(x+14,138+j*28,c[0]+', '+c[1],'neg')})})
  termShow(236,'A tree that divides a party into tasks with hours',g);termSay('The estimate is '+T+' hours. '+(O.every(v=>!v)?'These are guesses for whole branches.':O.every(v=>v)?'The first guess was 8. The small pieces that nobody thought of make up the difference.':'The opened branches show pieces that the first guess had left out.'))}
 termButtons(B.map((b,i)=>[(i?'Open ':'Open ')+b[0],()=>{O[i]^=1;draw()}]));draw()
})()
