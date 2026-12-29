'use strict';
;(function(){
 const V=[25,90,40];let p=[0,0],msg='Two iterators stand before the first item.'
 const draw=()=>{let g='';V.forEach((v,i)=>{g+=svgBox(110+i*130,70,100,52,'soft','ink',6)+svgTag(160+i*130,102,v,'ink','middle')});g+=svgTag(500,102,'end','muted')
  ;[['A',30,'red'],['B',150,'neg']].forEach(([n,y,c],i)=>{const x=160+Math.min(3,p[i])*130;g+=svgTag(p[i]>2?520:x,i?172:28,n,c,'middle')+(i?svgArrow(p[i]>2?520:x,154,p[i]>2?520:x,126,c,3):svgArrow(p[i]>2?520:x,36,p[i]>2?520:x,p[i]>2?78:66,c,3))})
  termShow(184,'A list of three items with the positions of two iterators',g);termSay(msg)}
 const next=i=>()=>{const n='AB'[i];if(p[i]>2)msg=n+' answers: finished. It stays finished, however often you ask.';else{msg=n+' hands over '+V[p[i]]+'. '+(p[i]===2?'That was the last item.':'It now stands before the next one.')+' The other iterator has not moved.';p[i]++}draw()}
 termButtons([['Next from A',next(0)],['Next from B',next(1)],['Make new iterators',()=>{p=[0,0];msg='Two fresh iterators over the same list.';draw()}]])
 draw()
})()
