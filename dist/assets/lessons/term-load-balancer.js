'use strict';
;(function(){
 termSliders([['Requests each second',100,2400,50,900],['Servers',2,6,1,3],['Servers that have failed',0,5,1,0]],(r,n,f)=>{
  f=Math.min(f,n);const a=n-f,e=a?r/a:0,w=580/n;let g=svgBox(200,8,220,40,'tint','red',6)+svgTag(310,34,'load balancer','red','middle')
  for(let i=0;i<n;i++){const x=20+i*w,ok=i<a,h=Math.min(100,e/4);g+=(ok?svgArrow(310,50,x+w/2,86,'neg',2):'')+svgBox(x+8,92,w-16,100,'soft',ok?'ink':'muted',4)+(ok?svgBox(x+10,191-h*.98,w-20,h*.98,e>400?'red':'neg'):'')+svgTag(x+w/2,216,ok?commas(e):'off',ok?'ink':'muted','middle')}
  termShow(226,'A load balancer above several servers, each filled according to its load',g)
  return a?'Each of the '+a+(a===1?' server':' servers')+' that work gets '+commas(e)+' requests a second. '+(e>400?'That is more than 400. They fall behind, and one failure can pull down the rest.':'That is within the limit of 400.'):'No server is left. The balancer can only return an error.'
 })
})()
