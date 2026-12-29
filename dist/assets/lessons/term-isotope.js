'use strict';
;(function(){
 const N=['','hydrogen','helium','lithium','beryllium','boron','carbon','nitrogen','oxygen'],S={1:[0,1],2:[1,2],3:[3,4],4:[5],5:[5,6],6:[6,7],7:[7,8],8:[8,9,10]}
 termSliders([['Protons',1,8,1,6],['Neutrons',0,12,1,8]],(p,n)=>{
  let g='';const q=[];for(let i=0;i<Math.max(p,n);i++){if(i<n)q.push('soft');if(i<p)q.push('red')}
  q.forEach((c,i)=>{const r=20*Math.sqrt(i),a=i*2.4;g+=svgDot(160+r*Math.cos(a),130+r*Math.sin(a),17,c,c==='red'?'red':'ink')})
  g+=svgDot(350,60,12,'red','red')+svgTag(372,66,p+(p===1?' proton':' protons'),'red')+svgDot(350,104,12,'soft','ink')+svgTag(372,110,n+(n===1?' neutron':' neutrons'),'ink')+svgTag(338,170,N[p]+'-'+(p+n),'neg')
  termShow(250,'A nucleus drawn as a cluster of protons and neutrons',g)
  const ok=S[p].includes(n),known=p===6&&n===8?' It decays with a half-life of about 5,700 years.':p===1&&n===2?' This is tritium, with a half-life of about 12 years.':''
  return N[p][0].toUpperCase()+N[p].slice(1)+'-'+(p+n)+' is '+(ok?'stable.':'not stable, and it either decays or does not hold together at all.')+known+' The protons alone decide the name.'
 })
})()
