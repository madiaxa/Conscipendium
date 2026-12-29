'use strict';
;(function(){
 const Q=[2,3,5,7,11]
 termSliders([['Rounds',0,5,1,1]],n=>{
  let g='',left=0;for(let i=1;i<=100;i++){const x=14+((i-1)%10)*59.2,y=8+Math.floor((i-1)/10)*32;const k=i===1?-1:Q.slice(0,n).findIndex(p=>i%p===0&&i>p),out=i===1||k>=0;left+=!out;g+=svgBox(x,y,55,28,out?'soft':'tint',out?'line':'red',3)+svgTag(x+27,y+20,i,out?'muted':'red','middle')}
  termShow(332,'The numbers from 1 to 100 with crossed-out multiples in gray',g)
  return (n?'Crossed out: multiples of '+Q.slice(0,n).join(', ')+'. ':'Only 1 is crossed out, because it is no prime. ')+left+' numbers are left. '+(n>=4?'These are all the primes up to 100. '+(n===5?'The round with 11 removed nothing new, because 11 × 11 is more than 100.':''):'Some of them are not primes yet to be found out.'.replace(' yet to be found out',''))
 })
})()
