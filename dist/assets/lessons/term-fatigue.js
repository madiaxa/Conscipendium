'use strict';
;(function(){
 termChoice(['Steel','Aluminum'],(k,s)=>{
  const N=x=>k?10**(5+(200-x)/27):x<=250?Infinity:10**(5+(400-x)/50),lg=Math.log10
  const S=steps(k?70:250,k?290:500,80),pts=S.map(x=>[lg(N(x+.01)),x]).filter(p=>p[0]>=3&&p[0]<=9);if(!k)pts.unshift([9,250])
  const n=N(s),x=n===Infinity?9:Math.max(3,Math.min(9,lg(n)))
  termPlot('Stress against the number of cycles until the part breaks',[['',pts,'red']],[3,9,0,500],'Cycles, as a power of ten','Stress (MPa)',[[x,s,'','ink']])
  return 'At '+s+' MPa this '+(k?'aluminum':'steel')+' '+(n===Infinity?'lies below its limit. It survives, as far as tests show, any number of cycles.':n>1e9?'lasts for more than a billion cycles.':n<1000?'breaks after fewer than a thousand cycles.':'breaks after about '+commas(Number(n.toPrecision(2)))+' cycles.')
 },[['Stress in each cycle (MPa)',80,500,5,300]])
})()
