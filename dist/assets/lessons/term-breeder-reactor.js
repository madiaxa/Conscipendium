'use strict';
;(function(){
 termSliders([['Neutrons from each fission',2.3,3,.1,2.9],['Lost or captured without use',.1,1.2,.05,.7]],(n,l)=>{
  const b=n-1-l;let x=30,g='';const k=560/3
  for(const [q,c,t] of [[1,'neg','next fission'],[Math.max(0,b),'red','new fuel'],[l,'line','lost']]){g+=svgBox(x,50,q*k,60,c)+(q*k>75?svgTag(x+q*k/2,140,t,c==='line'?'muted':c,'middle'):'');x+=q*k}
  g+=svgTag(30,34,round(n,1)+' neutrons','ink')
  termShow(156,'A bar that divides the neutrons of one fission among the next fission, new fuel and losses',g)
  return 'After one neutron for the next fission and '+round(l,2)+' lost, '+round(b,2)+' remain to make new fuel. '+(b>1.001?'That is more than 1, so the reactor breeds: 100 atoms used leave '+Math.round(b*100)+' new ones.':b>.999?'The reactor exactly replaces what it uses.':b>0?'That is less than 1, so the store of fuel shrinks.':'Nothing is left for new fuel.')
 })
})()
