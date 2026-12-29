'use strict';
;(function(){
 termSliders([['Cross section of one atom in barn',10,1000,10,200],['Atoms per square meter in units of 10²⁵',.1,5,.1,1]],(s,n)=>{
  const c=s*n*.001,T=Math.exp(-c),a=[],b=[];for(let i=0;i<=100;i++){const x=i/20;a.push([x,100*Math.exp(-s*x*.001)]);b.push([x,Math.max(0,100*(1-s*x*.001))])}
  termPlot('Share of the beam that gets through against the thickness of the target',[['gets through',a,'red'],['no overlap',b,'ink']],[0,5,0,100],'atoms per square meter in units of 10²⁵','percent',[[n,100*T,'','red']])
  return round(100*T,1)+'% of the beam gets through. '+(c<.1?'The target is thin, so the loss grows in step with the thickness.':'Atoms hide behind each other, so the loss is smaller than the sum of all areas.')
 })
})()
