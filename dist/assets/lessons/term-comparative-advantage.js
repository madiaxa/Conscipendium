'use strict';
;(function(){
 termSliders([['Ana: chairs per hour',1,12,1,6],['Bo: chairs per hour',1,12,1,2],['Bo: tables per hour',1,12,1,2]],(a,c,d)=>{
  const b=3,A=a/b,B=c/d,k=440/Math.max(A,B,1);let g=''
  ;[['Ana',A],['Bo',B]].forEach(([n,q],i)=>{const low=q<=Math.min(A,B);g+=svgTag(20,66+i*70,n,'ink')+svgBox(80,44+i*70,q*k,34,low?'red':'neg')+svgTag(80+q*k+10,67+i*70,round(q,2),low?'red':'neg')})
  g+=svgTag(20,24,'Chairs given up for one table','muted')
  termShow(170,'Two bars showing what one table costs Ana and Bo in chairs',g)
  return Math.abs(A-B)<1e-9?'A table costs both the same number of chairs. Neither has a comparative advantage, and trade between them gains nothing.':(A<B?'Ana':'Bo')+' gives up fewer chairs for a table and should make tables. '+(A<B?'Bo':'Ana')+' should make chairs. Any price between '+round(Math.min(A,B),2)+' and '+round(Math.max(A,B),2)+' chairs for a table helps both.'
 })
})()
