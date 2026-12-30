'use strict';
;(function(){
const sums=Array(101).fill(0)
for(let x=-10;x<=10;x++)for(let y=-10;y<=10;y++)if(x*x+y*y<=100)sums[x*x+y*y]++
sliders('#unCount',[['Largest |a|² allowed for the entry a',1,100,1,1]],top=>{
 let n=0
 for(let k=1;k<=top;k++)n+=sums[k]*sums[k-1]
 $('#unCountRead').innerHTML='Preserving |x|² + |y|²: <b>32 matrices</b>, and larger entries add none. Preserving |x|² − |y|²: <b>'+commas(4*n)+' matrices</b> so far.'+(top===1?' Allow larger entries and watch which count moves.':' The second count keeps growing with the bound.')
})
const cases=[
 ['Discriminant −23, p = 2',[[0,1,1],[1,0,1],[1,1,0]]],
 ['Discriminant −23, p = 59',[[2,0,0],[0,2,0],[0,0,2]]],
 ['Level 11, p = 2',[[1,2],[3,0]]],
 ['Level 11, p = 7',[[4,4],[6,2]]],
 ['Rank 2 over ℚ(√−11), p = 5',[[4,2],[3,3]]],
 ['Rank 3 over ℚ(√−7), p = 2',[[6,1],[7,0]]]]
let which=0,steps=1
function show(){
 const m=cases[which][1],all=m[0].reduce((a,b)=>a+b)
 let v=m.map((_,i)=>i?0:1)
 for(let k=0;k<steps;k++)v=m.map((_,j)=>v.reduce((s,x,i)=>s+x*m[i][j]/all,0))
 const w=580/m.length
 $('#unWalkPlot').innerHTML=v.map((p,i)=>{const x=20+i*w,h=165*p;return '<rect x="'+(x+14).toFixed(1)+'" y="'+(205-h).toFixed(1)+'" width="'+(w-28).toFixed(1)+'" height="'+h.toFixed(1)+'" fill="var(--node)" stroke="var(--red)" stroke-width="2"/>'+svgTag(x+w/2,195-h,round(100*p,1)+'%','ink','middle')+svgTag(x+w/2,238,'class '+(i+1),'muted','middle')}).join('')+svgSeg(20,205,600,205,'muted',1.5)
 $('#unWalkRead').innerHTML='After '+steps+(steps===1?' step':' steps')+' the chances are '+v.map(p=>round(100*p,1)+'%').join(', ')+'. '+(which===1?'<b>The walk never leaves class 1</b>, because every neighbor is a copy of the same lattice.':which===0?'<b>They approach one third each</b>, since the three classes have equally many symmetries.':which===5?'<b>They approach 87.5% and 12.5%</b>, in the ratio of the weights 1/48 and 1/336.':which===4?'<b>They approach 60% and 40%</b>, in the ratio of the weights 1/8 and 1/12.':'<b>They approach 60% and 40%</b>, in the ratio of the weights 1/2 and 1/3.')
}
sliders('#unWalk',[['Steps',0,20,1,1]],k=>{steps=k;show()})
bank('#unWalkPick',cases.map(c=>c[0]),i=>{which=i;show()})
})();
