'use strict';
;(function(){
 termSliders([['Size n',1,60,1,20]],n=>{
  const s=x=>x<1e-3?'under a millisecond':x<1?round(x*1000,1)+' ms':x<120?round(x,1)+' s':x<7200?round(x/60,1)+' minutes':x<172800?round(x/3600,1)+' hours':x<6.3e7?round(x/86400,0)+' days':commas(x/3.156e7)+' years'
  termPlot('Steps of three methods',[['n²',steps(1,60,59).map(k=>[k,2*Math.log10(k)]),'neg'],['100 n²',steps(1,60,59).map(k=>[k,2+2*Math.log10(k)]),'ink'],['2ⁿ',steps(1,60,59).map(k=>[k,k*Math.log10(2)]),'red']],[1,60,0,18],'Size n','Steps, as a power of ten',[[n,n*Math.log10(2),'','red']])
  return 'With a million steps a second: n² takes '+s(n*n/1e6)+', 100 n² takes '+s(n*n/1e4)+' and 2ⁿ takes '+s(2**n/1e6)+'.'
 })
})()
