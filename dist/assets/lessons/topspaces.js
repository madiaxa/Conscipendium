'use strict';
;(function(){
const dot=(x,y,r,c)=>'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r+'" fill="var(--'+c+')"/>'
const ring=(x,y,r)=>'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r+'" fill="none" stroke="var(--red)" stroke-width="4"/>'

// One sequence in seven topologies. The limits are "all", "none", one number, or a ray that ends at a number.
const sequences=[
 ['1/n',n=>1/n],['−1/n',n=>-1/n],['5, 5, 5, …',()=>5],['0, 1, 0, 1, …',n=>(n+1)%2],['1, 2, 3, …',n=>n]]
const spaces=[
 ['Usual',[0,0,5,'none','none'],['Every interval around 0 contains all terms from some place on.','Every interval around 0 contains all terms from some place on.','All terms are equal to 5.','The terms keep leaving any small interval.','The terms leave every bounded interval.']],
 ['Trivial',['all','all','all','all','all'],Array(5).fill('The whole line is the only neighborhood of any point.')],
 ['Discrete',['none','none',5,'none','none'],['A single point is a neighborhood of itself, and no value is repeated.','A single point is a neighborhood of itself, and no value is repeated.','All terms are equal to 5.','The set {0} is a neighborhood of 0, and the terms leave it again and again.','A single point is a neighborhood of itself, and no value is repeated.']],
 ['Cofinite',['all','all',5,'none','all'],['A neighborhood leaves out finitely many numbers, so it misses only finitely many of these different terms.','A neighborhood leaves out finitely many numbers, so it misses only finitely many of these different terms.','Any other number has the neighborhood of all numbers except 5.','Each number has a neighborhood that leaves out 0 or leaves out 1, and both values keep returning.','A neighborhood leaves out finitely many numbers, so it misses only finitely many of these different terms.']],
 ['Cocountable',['none','none',5,'none','none'],['Remove all terms from the line. What is left is a neighborhood of every other number and contains no term.','Remove all terms from the line. What is left is a neighborhood of every other number and contains no term.','All terms are equal to 5.','Leave out the other value, and the terms keep leaving what is left.','Remove all terms from the line. What is left is a neighborhood of every other number and contains no term.']],
 ['Lower limit',[0,'none',5,'none','none'],['Every set [0, b) contains all terms from some place on.','The set [0, 1) is a neighborhood of 0 and contains no term.','All terms are equal to 5.','The set [0, 1) is a neighborhood of 0, and the terms leave it again and again.','The terms leave every interval [a, b).']],
 ['Right rays',[['to',0],['to',0],['to',5],['to',0],'all'],['A ray that contains 0 or a negative number contains every term.','A ray that contains 0 starts below 0, so it contains all terms from some place on.','A ray that contains 5 or a smaller number contains every term.','A ray that contains 0 or a negative number contains both values.','The terms finally enter every ray.']]]
let space=0,seqAt=0
function drawSeq(){
 const X=x=>40+54*(x+2),[name,limits,why]=spaces[space],limit=limits[seqAt],[label,f]=sequences[seqAt]
 let g=''
 if(limit==='all')g+='<rect x="24" y="66" width="572" height="28" fill="var(--node)"/>'
 if(Array.isArray(limit))g+='<rect x="24" y="66" width="'+(X(limit[1])-24)+'" height="28" fill="var(--node)"/>'
 g+=svgSeg(24,80,596,80,'ink',2)
 for(let k=-2;k<=8;k++)g+=svgSeg(X(k),74,X(k),86,'ink',2)+(k%2?'':svgTag(X(k),122,String(k).replace('-','−'),'muted','middle'))
 for(let n=1;n<=12;n++){const x=f(n);if(x<=8)g+=dot(X(x),80,6,'ink')}
 if(typeof limit==='number')g+=ring(X(limit),80,13)+svgTag(X(limit),46,'limit','red','middle')
 if(Array.isArray(limit))g+=ring(X(limit[1]),80,13)+svgTag(X(limit[1]),46,'limits up to here','red','middle')
 if(limit==='all')g+=svgTag(310,46,'every number is a limit','red','middle')
 if(limit==='none')g+=svgTag(310,46,'no limit','red','middle')
 $('#tsSeqPlot').innerHTML=g+svgTag(310,156,label+' in the '+name.toLowerCase()+' topology','muted','middle')
 const say=limit==='all'?'converges to every number':limit==='none'?'does not converge':Array.isArray(limit)?'converges to '+limit[1]+' and to every smaller number':'converges to '+limit+' and to nothing else'
 $('#tsSeqRead').innerHTML='<b>The sequence '+label+' '+say+'.</b> '+why[seqAt]
}
bank('#tsSeqKind',spaces.map(s=>s[0]),i=>{space=i;drawSeq()})
bank('#tsSeqList',sequences.map(s=>s[0]),i=>{seqAt=i;drawSeq()})

// Three points with arrows. The arrows that follow are added, and the open sets are the sets that no arrow leaves.
const names=['a','b','c'],pairs=[[0,1],[1,0],[1,2],[2,1],[0,2],[2,0]],spot=[[150,190],[310,50],[470,190]]
let chosen=[true,false,false,false,false,false]
const setName=m=>m?'{'+names.filter((_,i)=>m>>i&1).join(', ')+'}':'∅'
function drawFinite(){
 const le=[0,1,2].map(i=>[0,1,2].map(j=>i===j))
 pairs.forEach(([i,j],k)=>{if(chosen[k])le[i][j]=true})
 for(let k=0;k<3;k++)for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(le[i][k]&&le[k][j])le[i][j]=true
 const open=[...Array(8).keys()].filter(m=>[0,1,2].every(i=>!(m>>i&1)||[0,1,2].every(j=>!le[i][j]||m>>j&1)))
 let g='',extra=[]
 pairs.forEach(([i,j],k)=>{
  if(!le[i][j])return
  if(!chosen[k])extra.push(names[i]+' → '+names[j])
  const [x,y]=spot[i],[u,v]=spot[j],d=Math.hypot(u-x,v-y),a=(u-x)/d,b=(v-y)/d,s=9
  const from=[x+a*30-b*s,y+b*30+a*s],to=[u-a*30-b*s,v-b*30+a*s]
  g+=chosen[k]?svgArrow(...from,...to,'red',4):svgSeg(...from,to[0]-a*12,to[1]-b*12,'neg',3,'7 5')+svgArrow(to[0]-a*13,to[1]-b*13,...to,'neg',3)
 })
 spot.forEach(([x,y],i)=>{g+='<circle cx="'+x+'" cy="'+y+'" r="22" fill="var(--soft)" stroke="var(--ink)" stroke-width="3"/><text x="'+x+'" y="'+(y+8)+'" text-anchor="middle" font-size="24" fill="var(--ink)">'+names[i]+'</text>'})
 $('#tsFinPlot').innerHTML=g
 const both=pairs.some(([i,j])=>le[i][j]&&le[j][i])
 $('#tsFinRead').innerHTML='<b>'+open.length+' open sets:</b> '+open.map(setName).join(', ')+'. '+(extra.length?'The dashed arrow'+(extra.length>1?'s ':' ')+extra.join(', ')+(extra.length>1?' follow':' follows')+' from the others. ':'')+(open.length===8?'This is the discrete topology.':open.length===2?'This is the trivial topology.':both?'Two points lie in the same open sets, so the space is not T₀.':'The space is T₀. It is not T₁, because an arrow is left.')
}
$('#tsFinArrows').innerHTML=pairs.map(([i,j],k)=>'<button type="button" aria-pressed="'+chosen[k]+'">'+names[i]+' → '+names[j]+'</button>').join('')
$$('#tsFinArrows button').forEach((b,k)=>b.onclick=()=>{chosen[k]=!chosen[k];b.setAttribute('aria-pressed',String(chosen[k]));drawFinite()})
drawFinite()

askSeries('tsSep',[
 ['The whole numbers with the cofinite topology',1,'Each point is closed. Two nonempty open sets always overlap, since each leaves out only finitely many numbers. So the space is T₁ and not Hausdorff.'],
 ['The plane with its usual topology',3,'It is a metric space. The points nearer to one closed set and the points nearer to the other are open sets that do not overlap.'],
 ['The Sierpiński space {0, 1} with the open sets ∅, {1} and {0, 1}',0,'The open set {1} contains one point and not the other. No open set contains 0 without 1, so the space is not T₁.'],
 ['The line with two zeros, made from two lines by gluing all other points',1,'Each point is closed. Every neighborhood of one zero meets every neighborhood of the other, so the space is not Hausdorff.'],
 ['The line with the open sets generated by the usual ones and by the complement of the set of all 1/n',2,'It is finer than the usual topology, so it is Hausdorff. The point 0 cannot be separated from the closed set of all 1/n, so it is not normal.']
],['T₀','T₁','Hausdorff','Normal'],'Choose a condition.')

// Powers of the two shifts, applied to (1, 1/2, 1/3, ...).
const whole=Math.PI/Math.sqrt(6)
let pull=0
function drawShift(n){
 const entry=k=>pull?1/(k+n):k>n?1/(k-n):0
 let head=0,cross=0
 for(let k=1;k<=n;k++){head+=1/k/k;cross+=1/k}
 const length=pull?Math.sqrt(Math.PI**2/6-head):whole,product=n?cross/n:Math.PI**2/6
 let g=svgSeg(40,210,600,210,'ink',2)+svgTag(20,28,(pull?'Entries after pulling in ':'Entries after pushing out ')+n+(n===1?' time':' times'),'muted')
 for(let k=1;k<=16;k++){const h=150*entry(k);g+='<rect x="'+(46+34.5*(k-1)).toFixed(1)+'" y="'+(210-h).toFixed(1)+'" width="24" height="'+h.toFixed(1)+'" fill="var(--node)" stroke="var(--red)" stroke-width="2"/>'+(k===1||k%5===0?svgTag(58+34.5*(k-1),238,k,'muted','middle'):'')}
 $('#tsShiftPlot').innerHTML=g
 $('#tsShiftRead').innerHTML='<b>Length '+round(length,3)+', product with y '+round(product,3)+'.</b> '+(n?(pull?'The length shrinks, because only the tail of the vector is left.':'The length has not changed. The product shrinks, because the large entries now stand where y is small.'):'Nothing has moved yet.')
}
bank('#tsShiftKind',['Push out, S','Pull in, S*'],i=>{pull=i;sliders('#tsShiftVars',[['Number of shifts n',0,40,1,0]],drawShift)})
})();
