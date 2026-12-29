'use strict';
;(function(){
 termSliders([['Tokens in the prompt',100,8000,100,1000],['Tokens to write',10,2000,10,500],['Layers of the model',12,96,4,32]],(p,n,l)=>{
  const no=n*p+n*(n-1)/2,yes=p+n-1,m=(p+n)*l*2*8*128*2/1e6;let g=''
  ;[['without a cache: '+commas(no),no,'red'],['with a cache: '+commas(yes),yes,'neg']].forEach(([t,v,c],i)=>{g+=svgTag(20,30+i*74,t,c)+svgBox(20,42+i*74,Math.max(2,580*v/no),30,c)})
  termShow(154,'Bars for the tokens that must be processed with and without a cache',g)
  return 'The cache saves a factor of about '+commas(no/yes)+' in tokens processed. At the end it holds '+commas(p+n)+' tokens and takes about '+commas(m)+' MB of memory.'
 })
})()
