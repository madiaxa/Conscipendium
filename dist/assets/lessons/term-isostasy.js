'use strict';
;(function(){
 termSliders([['Height of the mountain at first (km)',1,8,.5,4],['Rock removed from the top (km)',0,8,.1,1]],(h,e)=>{
  e=Math.min(e,h*3.3/.5>e?e:h);const k=2.8/.5,now=Math.max(0,h-e*(1-2.8/3.3)),root=now*k,T=35,s=2.5,y=60
  let g=svgBox(20,y,580,T*s,'soft','muted')+svgBox(220,y-now*s*1,180,now*s,'red')+svgBox(220,y+T*s,180,root*s,'tint','red')+svgSeg(200,y-h*s,420,y-h*s,'muted',2,'5 4')+svgTag(430,y-h*s+4<18?18:y-h*s+4,'first summit','muted')+svgTag(40,y+T*s/2+6,'crust','ink')+svgTag(40,y+T*s+40,'denser rock below','muted')+svgTag(310,y+T*s+Math.max(20,root*s-8),'root','red','middle')
  termShow(y+T*s+8*k*s+14,'A mountain with its root in the denser rock below, drawn to scale',g)
  return 'After losing '+round(e,1)+' km of rock, the summit stands at '+round(now,2)+' km. It is only '+round(h-now,2)+' km lower, because the lighter mountain has risen. Its root is now '+round(root,1)+' km deep.'
 })
})()
