'use strict';
;(function(){
 termSliders([['Multiplication factor k',.8,1.15,.01,1.05],['Generations',5,40,1,20]],(k,n)=>{
  const f=i=>100*k**i,top=Math.max(120,f(n)*1.05)
  termPlot('Number of fissions in each generation',[['',steps(0,n,n).map(i=>[i,f(i)]),'red']],[0,n,0,top],'Generation','Fissions',[[n,f(n),n<41&&f(n)<1e5?commas(f(n)):'','ink']])
  return 'After '+n+' generations there are '+commas(f(n))+' fissions in one generation. '+(Math.abs(k-1)<.001?'The reaction holds steady, as in a reactor at constant power.':k>1?'It doubles about every '+round(Math.log(2)/Math.log(k),1)+' generations.':'It halves about every '+round(Math.log(.5)/Math.log(k),1)+' generations and dies out.')
 })
})()
