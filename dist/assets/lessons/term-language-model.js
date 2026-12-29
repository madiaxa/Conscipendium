'use strict';
;(function(){
 const B={};'. the cat saw the dog . the dog saw the cat . the cat slept . the dog ate . the bird saw the cat .'.split(' ').forEach((w,i,a)=>{if(i){(B[a[i-1]]??={})[w]=(B[a[i-1]][w]||0)+1}})
 let T=[]
 const draw=()=>{const l=T.length?T[T.length-1]:'.',O=Object.entries(B[l]).sort((a,b)=>b[1]-a[1]),n=O.reduce((s,o)=>s+o[1],0);let g=svgTag(20,24,'after “'+(l==='.'?'the start of a sentence':l)+'”','muted')
  O.forEach(([w,c],i)=>{g+=svgTag(20,62+i*38,w==='.'?'end of sentence':w)+svgBox(190,44+i*38,330*c/n,24,i?'neg':'red')+svgTag(200+330*c/n,62+i*38,Math.round(100*c/n)+'%','muted')})
  termShow(160,'Probabilities of the next word',g);termSay(T.length?'“'+T.join(' ').replace(/ \./g,'.')+'”':'Nothing written yet. The bars show what may come first.')}
 const add=f=>()=>{const l=T.length?T[T.length-1]:'.',O=Object.entries(B[l]).sort((a,b)=>b[1]-a[1]);if(T.length>28)T=[];T.push(f(O));draw()}
 termButtons([['Likeliest word',add(O=>O[0][0])],['Word by chance',add(O=>{let r=Math.random()*O.reduce((s,o)=>s+o[1],0);for(const [w,c] of O)if((r-=c)<0)return w;return O[0][0]})],['Start again',()=>{T=[];draw()}]])
 draw()
})()
