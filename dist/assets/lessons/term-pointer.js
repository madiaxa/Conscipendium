'use strict';
;(function(){
 const acts=['Do nothing','Store 9 where p points','Put 21 into p']
 termChoice(acts,i=>{
  const cells=[[19,3],[20,i===1?9:7],[21,5],[22,8]],p=i===2?21:20
  const X=k=>170+k*100
  let g=svgTag(20,196,'Memory','muted')
  cells.forEach(([a,v],k)=>{const hit=i===1&&a===20;g+=svgTag(X(k)+45,156,a,'muted','middle')+svgBox(X(k),166,90,46,'soft',hit?'red':'ink',4)+svgTag(X(k)+45,195,v,'ink','middle')})
  const px=X(p-19)+(p===20?22:45),qx=X(1)+(p===20?68:45)
  g+=svgBox(200,20,100,42,'soft',i===2?'red':'ink',4)+svgTag(250,47,'p = '+p,'ink','middle')+svgBox(380,20,100,42,'soft','ink',4)+svgTag(430,47,'q = 20','ink','middle')
  g+=svgArrow(250,62,px,136,'red',3)+svgArrow(430,62,qx,136,'neg',3)
  termShow(226,'Two variables p and q with arrows to cells of memory',g)
  return ['p and q both hold 20. Through either of them the program finds 7.','Cell 20 now holds 9. Reading through q gives 9 as well, although q did not change.','p now leads to cell 21 and finds 5. Cell 20 is unchanged, so q still finds 7.'][i]
 })
})()
