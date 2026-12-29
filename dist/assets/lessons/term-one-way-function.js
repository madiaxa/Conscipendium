'use strict';
;(function(){
 const isP=n=>{for(let i=2;i*i<=n;i++)if(n%i===0)return false;return n>1},next=n=>{while(!isP(n))n++;return n}
 termSliders([['Digits of each prime',2,7,1,3]],d=>{
  const p=next(Math.floor(3.1*10**(d-1))),q=next(Math.floor(7.7*10**(d-1)));let k=0,i=3;const N=p*q;while(i<=p){k++;if(N%i===0)break;i+=2}
  const l=Math.log10(k)*82;let g=svgTag(20,30,'forward: 1 multiplication','neg')+svgBox(20,42,4,28,'neg')+svgTag(20,106,'backward: '+commas(k)+' divisions','red')+svgBox(20,118,Math.max(4,l),28,'red')+svgTag(20,176,'one step on this scale means ten times the work','muted')
  termShow(186,'Work forward and backward on a scale of factors of ten',g)
  return commas(p)+' × '+commas(q)+' = '+commas(N)+'. One more digit makes the search about ten times as long. With 300 digits, this way would not end before the stars go out. Better methods exist, but none that is known is fast enough.'
 })
})()
