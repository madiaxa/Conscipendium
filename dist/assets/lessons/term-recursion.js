'use strict';
;(function(){
 termSliders([['Start with n',1,6,1,4]],n=>{
  let g=svgTag(150,24,'the way down','muted','middle')+svgTag(470,24,'the way back','muted','middle')
  for(let i=0;i<n;i++){
   const k=n-i,y=36+i*46,sum=k*(k+1)/2
   g+=svgBox(40,y,220,36,'soft',k===1?'red':'ink',4)+svgTag(150,y+24,'triangle('+k+')','ink','middle')
   g+=svgBox(360,y,220,36,'soft',k===1?'red':'ink',4)+svgTag(470,y+24,k===1?'1':k+' + '+(sum-k)+' = '+sum,'ink','middle')
   if(k>1)g+=svgArrow(20,y+18,20,y+58,'neg',3)+svgArrow(600,y+58,600,y+18,'red',3)
   else g+=svgArrow(262,y+18,356,y+18,'red',3)
  }
  termShow(44+n*46,'Calls that lead down to the base case and results that lead back up',g)
  return 'triangle('+n+') is '+n*(n+1)/2+'. The rule was used '+(n===1?'once':n+' times')+', with '+(n-1)+(n===2?' addition':' additions')+' on the way back. The base case is triangle(1).'
 })
})()
