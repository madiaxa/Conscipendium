'use strict';
;(function(){
// Perfect shuffles
const cyclesOf=p=>{const seen=new Set(),out=[];p.forEach((_,i)=>{if(!seen.has(i)){const c=[];for(let x=i;!seen.has(x);x=p[x]){seen.add(x);c.push(x)}out.push(c)}});return out}
const gcd=(a,b)=>b?gcd(b,a%b):a,lcm=(a,b)=>a/gcd(a,b)*b
let half=26,kind=0
const move=(i,n)=>kind?(2*i+1)%(n+1):i===n-1?i:2*i%(n-1) // where the card at place i goes
function shuffles(){
 const n=2*half,p=Array.from({length:n},(_,i)=>move(i,n)),c=cyclesOf(p),lens=c.map(x=>x.length),order=lens.reduce(lcm,1)
 const count={};lens.forEach(l=>count[l]=(count[l]||0)+1)
 $('#grShufRead').innerHTML='<b>'+n+' cards return to their order after '+order+(order===1?' shuffle.':' shuffles.')+'</b> The cycles have these lengths: '+Object.keys(count).map(l=>count[l]===1?l:l+' ('+count[l]+' times)').join(', ')+'. Their least common multiple is '+order+'.'
}
bank('#grShufKind',['Top card stays on top','Top card goes second'],i=>{kind=i;shuffles()},0)
sliders('#grShufSize',[['Cards in each half',2,32,1,26]],h=>{half=h;shuffles()})

// The square. An element is a power of the quarter turn r and perhaps the flip s, written r^a s^b, with s acting first.
const moves=[[0,0],[1,0],[2,0],[3,0],[0,1],[1,1],[2,1],[3,1]],say=['Leave it','Turn 90°','Turn 180°','Turn 270°','Flip left and right','Flip over one diagonal','Flip top and bottom','Flip over the other diagonal']
const mul=([a,b],[c,d])=>[(a+(b?4-c:c))%4,b^d],index=([a,b])=>a+4*b
const corner=(m,k)=>{let x=m[1]?[1,0,3,2][k]:k;return (x+m[0])%4} // corners run clockwise from the top left
const picture=(m,x,y)=>{const at=[[0,0],[1,0],[1,1],[0,1]],s=104;let g='<rect x="'+x+'" y="'+y+'" width="'+s+'" height="'+s+'" fill="var(--node)" stroke="var(--ink)" stroke-width="3"/>';for(let k=0;k<4;k++){const c=at[corner(m,k)];g+=svgTag(x+18+c[0]*68,y+26+c[1]*66,'ABCD'[k],k?'ink':'red','middle')}return g}
let one=1,two=4
function square(){
 const ab=mul(moves[two],moves[one]),ba=mul(moves[one],moves[two])
 $('#grSqPlot').innerHTML=[[[0,0],20,'start'],[moves[one],143,'after the first'],[ab,266,'after both'],[ba,476,'other order']].map(([m,x,t])=>picture(m,x,30)+svgTag(x+52,162,t,'muted','middle')).join('')+svgSeg(423,20,423,170,'line',2,'5 6')
 $('#grSqRead').innerHTML='First “'+say[one].toLowerCase()+'”, then “'+say[two].toLowerCase()+'” has the effect of <b>“'+say[index(ab)].toLowerCase()+'”.</b> In the other order it is “'+say[index(ba)].toLowerCase()+'”. '+(index(ab)===index(ba)?'These two moves commute.':'The order matters.')
}
bank('#grSqOne',say,i=>{one=i;square()},1);bank('#grSqTwo',say,i=>{two=i;square()},4)

// Cosets in the table of the square
const names=['e','r','r²','r³','s','rs','r²s','r³s'],subs=[['{e, r²}',[0,2]],['{e, s}',[0,4]],['{e, r, r², r³}',[0,1,2,3]],['{e, r², s, r²s}',[0,2,4,6]],['{e, rs}',[0,5]]]
bank('#grCoset',subs.map(s=>s[0]),i=>{
 const H=subs[i][1],sets=[],where={}
 for(let g=0;g<8;g++)if(where[g]===undefined){const c=H.map(h=>index(mul(moves[g],moves[h])));c.forEach(x=>where[x]=sets.length);sets.push(c)}
 const order=sets.flat(),q=33,X=k=>76+k*q,Y=k=>48+k*q,fills=['node','soft','tint','paper']
 let g='',mixed=null
 order.forEach((a,r)=>order.forEach((b,c)=>{const v=index(mul(moves[a],moves[b])),k=where[v];g+='<rect x="'+X(c)+'" y="'+Y(r)+'" width="'+q+'" height="'+q+'" fill="var(--'+fills[k]+')"/>'+svgTag(X(c)+q/2,Y(r)+23,k+1,'ink','middle')
  const u=index(mul(moves[order[Math.floor(r/H.length)*H.length]],moves[order[Math.floor(c/H.length)*H.length]]));if(where[u]!==k&&!mixed)mixed=[a,b,order[Math.floor(r/H.length)*H.length],order[Math.floor(c/H.length)*H.length],k,where[u]]}))
 order.forEach((a,k)=>{g+=svgTag(68,Y(k)+23,names[a],'ink','end')+svgTag(X(k)+q/2,38,names[a],'ink','middle')})
 for(let k=0;k<=8;k++){const w=k%H.length?0:2.5;if(w)g+=svgSeg(X(k),Y(0),X(k),Y(8),'ink',w)+svgSeg(X(0),Y(k),X(8),Y(k),'ink',w)}
 g+=sets.map((s,k)=>svgTag(366,80+k*52,'Coset '+(k+1),'ink')+svgTag(366,102+k*52,'{'+s.map(x=>names[x]).join(', ')+'}','muted')).join('')
 $('#grCosetPlot').innerHTML=g
 $('#grCosetRead').innerHTML=mixed?'<b>The cosets cannot be multiplied.</b> '+names[mixed[2]]+' and '+names[mixed[0]]+' lie in one coset, and so do '+names[mixed[3]]+' and '+names[mixed[1]]+'. Yet one product falls into coset '+(mixed[5]+1)+' and the other into coset '+(mixed[4]+1)+'.':'<b>Every block holds a single number, so the cosets multiply.</b> They form a group with '+sets.length+' elements.'
},0)

// Necklaces
let beads=4,colors=2,flips=1
function necklaces(){
 const rows=[];let sum=0
 for(let k=0;k<beads;k++){const c=gcd(k,beads);rows.push(c)}
 if(flips)for(let k=0;k<beads;k++)rows.push(beads%2?(beads+1)/2:k%2?beads/2:beads/2+1)
 rows.forEach(c=>sum+=colors**c)
 const by={};rows.forEach(c=>by[c]=(by[c]||0)+1)
 $('#grNeckRead').innerHTML='<b>'+commas(sum/rows.length)+' different necklaces</b>, out of '+commas(colors**beads)+' colored strings with fixed places. The '+rows.length+' motions leave '+Object.keys(by).sort((a,b)=>b-a).map(c=>by[c]+' × '+commas(colors**c)).join(' + ')+' = '+commas(sum)+' colorings unchanged, and '+commas(sum)+' / '+rows.length+' = '+commas(sum/rows.length)+'.'
}
bank('#grNeckKind',['Turning only','Turning and flipping over'],i=>{flips=i;necklaces()},1)
sliders('#grNeck',[['Beads',3,12,1,4],['Colors',1,5,1,2]],(b,c)=>{beads=b;colors=c;necklaces()})

practice('#grPractice',[
 ['A permutation of 12 things has cycles of lengths 3, 4 and 5. What is its order?','applications',60,0,'All three cycles must be back at the start at the same time.','The least common multiple of 3, 4 and 5 is 60.'],
 ['How many elements has a group G if a subgroup H has 6 elements and there are 20 cosets of H?','elements',120,0,'The cosets have equal size and do not overlap.','20 cosets with 6 elements each make 120.'],
 ['A group with 24 rotations acts on the 8 corners of a cube, and each corner can be moved to every other. How many rotations fix one given corner?','rotations',3,0,'Divide the size of the group by the size of the orbit.','24 / 8 = 3. They turn the cube about the diagonal through the corner.'],
 ['How many abelian groups of order 72 are there, up to isomorphism?','groups',6,0,'72 = 2³ × 3². Partition each exponent.','The exponent 3 has 3 partitions and the exponent 2 has 2, and 3 × 2 = 6.']
])
})();
