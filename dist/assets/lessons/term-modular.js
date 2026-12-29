'use strict';
;(function(){
 termSliders([['Modulus (numbers on the clock)',3,16,1,12],['Step',1,15,1,5]],(m,s)=>{
  const A=i=>[310+112*Math.sin(2*Math.PI*i/m),140-112*Math.cos(2*Math.PI*i/m)],V=[0];let p=s%m;while(p!==0){V.push(p);p=(p+s)%m}
  let g='';V.forEach((v,i)=>{const a=A(v),b=A(V[(i+1)%V.length]);g+=svgSeg(a[0],a[1],b[0],b[1],'neg',2)})
  for(let i=0;i<m;i++){const a=A(i),on=V.includes(i);g+=svgDot(a[0],a[1],15,on?'tint':'paper',on?'red':'muted')+svgTag(a[0],a[1]+6,i,on?'red':'muted','middle')}
  termShow(280,'Numbers on a clock joined by jumps of equal length',g)
  return 'The jumps visit '+(V.length===m?'all '+m+' numbers':V.length+' of '+m+(V.length===1?' numbers and stay at 0':' numbers'))+'. '+(V.length===m?'The step and the modulus share no divisor except 1.':'Both '+s+' and '+m+' can be divided by '+m/V.length+'.')
 })
})()
