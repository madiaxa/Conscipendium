'use strict';
;(function(){
 termSliders([['Methane molecules',1,10,1,4],['Oxygen molecules',1,20,1,6]],(m,o)=>{
  const n=Math.min(m,Math.floor(o/2)),a=m-n,b=o-2*n;let g=svgTag(20,26,'before','muted');for(let i=0;i<m;i++)g+=svgDot(34+i*26,52,10,'red','red');for(let i=0;i<o;i++)g+=svgDot(34+i*26,84,10,'neg','neg');g+=svgTag(20,134,'after','muted')
  for(let i=0;i<n;i++)g+=svgBox(24+i*40,146,34,26,'soft','ink',4);for(let i=0;i<a;i++)g+=svgDot(34+i*26,196,10,'red','red');for(let i=0;i<b;i++)g+=svgDot(34+(a+i)*26,196,10,'neg','neg')
  g+=svgTag(600,166,'burned','ink','end')+svgTag(600,202,'left over','muted','end');termShow(214,'Molecules of methane in red and oxygen in blue before and after burning',g)
  return n+' of '+m+' methane molecules burn. '+(a===0&&b===0?'Nothing is left over: this is the stoichiometric ratio, 1 to 2.':a&&b?'One oxygen molecule alone is not enough for another methane molecule.':a?a+' methane left: the mixture is rich.':b+' oxygen left: the mixture is lean.')
 })
})()
