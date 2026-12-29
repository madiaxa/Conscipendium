'use strict';
;(function(){
 const rules=[['AND',(a,b)=>a&b],['OR',(a,b)=>a|b],['XOR',(a,b)=>a^b],['NAND',(a,b)=>1-(a&b)],['NOR',(a,b)=>1-(a|b)],['XNOR',(a,b)=>1-(a^b)]]
 termChoice(rules.map(r=>r[0]),(k,a,b)=>{
  const [name,f]=rules[k],out=f(a,b),wire=v=>v?'red':'muted'
  const g=svgTag(20,62,'A = '+a,wire(a))+svgTag(20,142,'B = '+b,wire(b))+svgSeg(100,56,230,56,wire(a),a?6:2)+svgSeg(100,136,230,136,wire(b),b?6:2)+svgBox(230,30,150,132,'tint','ink',10)+svgTag(305,103,name,'ink','middle')+svgSeg(380,96,470,96,wire(out),out?6:2)+svgDot(500,96,28,out?'red':'paper','ink')+svgTag(500,156,'output '+out,wire(out),'middle')
  termShow(180,'A gate with two inputs on the left and a lamp for the output on the right',g)
  const ones=[[0,0],[0,1],[1,0],[1,1]].filter(([x,y])=>f(x,y)).map(([x,y])=>x+' and '+y)
  return name+' of '+a+' and '+b+' is '+out+'. This rule gives 1 for the inputs '+ones.join(', ')+'.'
 },[['Input A',0,1,1,1],['Input B',0,1,1,1]])
})()
