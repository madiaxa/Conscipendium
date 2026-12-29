'use strict';
;(function(){
 termSliders([['Start with n',0,4,1,3],['Step',0,10,1,2]],(n,s)=>{
  const last=2*(n+1),t=Math.min(s,last),open=t<=n+1?t:last-t
  let g=svgSeg(190,286,430,286,'ink',3)+svgBox(200,240,220,42,'soft','ink',4)+svgTag(310,267,'main program','ink','middle')
  for(let i=0;i<open;i++)g+=svgBox(200,194-i*46,220,42,'soft',i===open-1?'red':'muted',4)+svgTag(310,221-i*46,'count('+(n-i)+')','ink','middle')
  termShow(296,'A pile of stack frames with the main program at the bottom',g)
  return t===0?'Only the main program is running.':t<=n+1?'count('+(n-t+1)+') has been called. '+open+(open===1?' call is':' calls are')+' unfinished, and the newest lies on top.'+(t===n+1?' It has reached 0, so nothing more is called.':''):t===last?'Every call has returned. The main program continues.':'count('+(t-n-2)+') has returned. count('+(t-n-1)+') continues where it stopped.'
 })
})()
