'use strict';
;(function(){
const node=(x,y,s,c='ink',r=15)=>'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r+'" fill="var(--'+(c==='red'?'node':'paper')+')" stroke="var(--'+c+')" stroke-width="'+(c==='red'?4:2.5)+'"/>'+(s===''?'':svgTag(x,y+5.5,s,'ink','middle'))
const circle=(n,cx,cy,r,turn=0)=>Array.from({length:n},(_,i)=>[cx+r*Math.sin(2*Math.PI*(i+turn)/n),cy-r*Math.cos(2*Math.PI*(i+turn)/n)])
const ringEdges=(n,step=1,from=0)=>Array.from({length:n},(_,i)=>[from+i,from+(i+step)%n])
const near=(n,e)=>{const a=Array.from({length:n},()=>[]);for(const [u,v] of e){a[u].push(v);a[v].push(u)}return a}
// Search for a coloring, always at the vertex that sees the most colors. Returns null if there is none.
function paint(n,e,k){
 const a=near(n,e),c=Array(n).fill(0)
 const go=(left,used)=>{
  if(!left)return true
  let v=-1,best=-1
  for(let i=0;i<n;i++)if(!c[i]){const s=new Set(a[i].map(j=>c[j]).filter(Boolean)).size*100+a[i].length;if(s>best){best=s;v=i}}
  for(let q=1;q<=Math.min(k,used+1);q++)if(a[v].every(j=>c[j]!==q)){c[v]=q;if(go(left-1,Math.max(used,q)))return true;c[v]=0}
  return false
 }
 return go(n,0)?c:null
}
// The same choice of vertices without going back. A vertex without a free color stays 0.
function attempt(n,e,k){
 const a=near(n,e),c=Array(n).fill(0),done=Array(n).fill(false)
 for(let t=0;t<n;t++){
  let v=-1,best=-1
  for(let i=0;i<n;i++)if(!done[i]){const s=new Set(a[i].map(j=>c[j]).filter(Boolean)).size*100+a[i].length;if(s>best){best=s;v=i}}
  done[v]=true
  for(let q=1;q<=k;q++)if(a[v].every(j=>c[j]!==q)){c[v]=q;break}
 }
 return c
}
// Colors with a budget of steps
const bases=[[3,'3ⁿ','Try all labelings'],[2.4423,'2.4423ⁿ','Subsets, Lawler'],[2,'2ⁿ','Inclusion and exclusion'],[1.6262,'1.6262ⁿ','Count the 3-colorings'],[1.3217,'1.3217ⁿ','Special case distinctions']]
const long=lg=>{const s=lg-9;if(s<0)return 'less than a second';const v=10**s;if(v<60)return 'about '+(v<1.5?'one second':Math.round(v)+' seconds');if(v<3600)return 'about '+Math.round(v/60)+' minutes';if(v<86400)return 'about '+Math.round(v/3600)+' hours';if(v<31557600)return 'about '+commas(Math.round(v/86400))+' days';const y=s-Math.log10(31557600);return y<6?'about '+commas(Math.round(10**y))+' years':'about 10'+String(Math.round(y)).split('').map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('')+' years'}
sliders('#caTime',[['Vertices n',10,100,5,30]],n=>{
 const X=v=>20+7.3*v,day=Math.log10(8.64e13);let g=''
 bases.forEach(([b,s,t],i)=>{const v=n*Math.log10(b),y=12+i*52;g+=svgTag(20,y+14,t+', '+s)+'<rect x="20" y="'+(y+21)+'" width="'+(7.3*v).toFixed(1)+'" height="17" fill="var(--'+(v>day?'node':'paper')+')" stroke="var(--'+(v>day?'red':'ink')+')" stroke-width="1.5"/>'})
 $('#caTimePlot').innerHTML=g+bases.map((_,i)=>svgSeg(X(day),30+i*52,X(day),52+i*52,'ink',2.5,'5 4')).join('')+svgTag(X(day),284,'one day','muted','middle')
 $('#caTimeRead').innerHTML='<b>With '+n+' vertices, trying all labelings takes '+long(n*Math.log10(3))+'.</b> Inclusion and exclusion takes '+long(n*Math.log10(2))+', and the fastest method '+long(n*Math.log10(1.3217))+'.'
})
// Greedy on a crown graph
let how=0,pairs=4,seen=8
const orders=[n=>Array.from({length:2*n},(_,i)=>i%2*n+(i>>1)),n=>Array.from({length:2*n},(_,i)=>i),n=>{const a=Array.from({length:2*n},(_,i)=>i);let s=7;for(let i=a.length-1;i>0;i--){s=(s*69069+5)%4294967296;const j=Math.floor(s/4294967296*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}]
function drawOrder(){
 const n=pairs,o=orders[how](n),k=Math.min(seen,2*n),c=Array(2*n).fill(0),adj=(a,b)=>(a<n)!==(b<n)&&a%n!==b%n
 for(const v of o.slice(0,k)){let q=1;while(c.some((x,w)=>x===q&&adj(v,w)))q++;c[v]=q}
 const at=i=>[200+(i%n-(n-1)/2)*(n>5?62:72),i<n?80:220];let g=''
 for(let a=0;a<n;a++)for(let b=0;b<n;b++)if(a!==b)g+=svgSeg(...at(a),...at(n+b),c[a]&&c[n+b]?'muted':'line',2)
 o.forEach((v,t)=>{const [x,y]=at(v);g+=node(x,y,c[v]||'',t===k-1?'red':'ink',17)+svgTag(x,v<n?y-27:y+39,t+1,'muted','middle')})
 $('#caOrderPlot').innerHTML=g
 const u=Math.max(...c);$('#caOrderRead').innerHTML='<b>'+k+' of '+2*n+' vertices are colored, with '+u+' color'+(u===1?'':'s')+' so far.</b> '+(k===2*n?(u===2?'This is the best possible.':'Two colors would be enough.'):'The last one is marked with a thick line.')
}
sliders('#caOrder',[['Pairs of vertices',3,6,1,4],['Vertices colored',1,12,1,8]],(n,k)=>{pairs=n;seen=k;drawOrder()})
bank('#caOrderPick',['Pair by pair','Upper row first','Shuffled'],i=>{how=i;drawOrder()})
// Race
const N=20,G=60
function draws(p){let s=20261229;const R=()=>(s=(s*1664525+1013904223)%4294967296)/4294967296;return Array.from({length:G},()=>{const e=[];for(let i=0;i<N;i++)for(let j=0;j<i;j++)if(R()<p)e.push([j,i]);return e})}
const most=c=>Math.max(...c)
function greedy(a,o){const c=Array(N).fill(0);for(const v of o){let q=1;while(a[v].some(w=>c[w]===q))q++;c[v]=q}return most(c)}
function rlf(a){
 let left=new Set(a.keys()),k=0
 while(left.size){k++;let can=new Set(left),out=new Set(),first=true
  while(can.size){let v=-1,b=-1;for(const i of can){const s=first?a[i].filter(j=>left.has(j)).length:a[i].filter(j=>out.has(j)).length*100-a[i].filter(j=>can.has(j)).length+50;if(s>b){b=s;v=i}}
   first=false;can.delete(v);left.delete(v);for(const j of a[v])if(can.delete(j))out.add(j)}}
 return k}
function best(e,a,top){let k=top;while(k>1&&paint(N,e,k-1))k--;return k}
const memo={}
function race(p){
 if(memo[p])return memo[p]
 const t=[0,0,0,0,0],hit=[0,0,0,0]
 for(const e of draws(p/100)){const a=near(N,e),id=[...a.keys()],r=[greedy(a,id),greedy(a,[...id].sort((x,y)=>a[y].length-a[x].length)),most(attempt(N,e,N)),rlf(a)],x=best(e,a,Math.min(...r));r.forEach((v,i)=>{t[i]+=v;hit[i]+=v===x});t[4]+=x}
 return memo[p]={t:t.map(v=>v/G),hit}}
sliders('#caRace',[['Chance of an edge in percent',10,90,10,50]],p=>{
 const {t,hit}=race(p),names=['Greedy in the given order','Welsh–Powell','DSatur','RLF','Best possible'],w=310/Math.max(...t)
 $('#caRacePlot').innerHTML=names.map((s,i)=>{const y=10+i*57;return svgTag(20,y+14,s,i===4?'red':'ink')+'<rect x="20" y="'+(y+21)+'" width="'+(w*t[i]).toFixed(1)+'" height="20" fill="var(--'+(i===4?'red':'node')+')" stroke="var(--'+(i===4?'red':'muted')+')"/>'+svgTag(28+w*t[i],y+37,t[i].toFixed(2))}).join('')
 $('#caRaceRead').innerHTML='<b>Of the 60 graphs, the given order was optimal for '+hit[0]+', Welsh–Powell for '+hit[1]+', DSatur for '+hit[2]+' and RLF for '+hit[3]+'.</b> The best colorings use '+t[4].toFixed(2)+' colors on average.'
})
// Ring
const names=[72,44,36,163,151,45,106,246,166,133,172,160],stages=[names]
for(let r=1;r<=6;r++){const a=stages[r-1],n=a.length;stages.push(a.map((x,i)=>{const p=a[(i+n-1)%n];if(r<=3){let k=0;while((x>>k&1)===(p>>k&1))k++;return 2*k+(x>>k&1)}if(x!==9-r)return x;const q=a[(i+1)%n];return [0,1,2].find(c=>c!==p&&c!==q)}))}
const bits=x=>x.toString(2).padStart(8,'0')
sliders('#caRing',[['Rounds done',0,6,1,0]],r=>{
 const a=stages[r],at=circle(12,200,150,118),old=stages[Math.max(0,r-1)]
 $('#caRingPlot').innerHTML='<circle cx="200" cy="150" r="118" fill="none" stroke="var(--muted)" stroke-width="2.5"/>'+at.map(([x,y],i)=>node(x,y,a[i],r&&a[i]!==old[i]?'red':'ink',20)).join('')+svgTag(200,147,'clockwise →','muted','middle')+svgTag(200,170,r+(r===1?' round':' rounds'),'muted','middle')
 const m=new Set(a).size,x=old[2],p=old[1];let t
 if(!r)t='The two stations at 1 and 2 o’clock have the names 44, which is '+bits(44)+', and 36, which is '+bits(36)+'.'
 else if(r<=3){let k=0;while((x>>k&1)===(p>>k&1))k++;t='The station at 2 o’clock had '+x+', and the one before it '+p+'. The lowest place that differs is '+k+', and the digit of '+x+' there is '+(x>>k&1)+', so its new label is '+a[2]+'.'}
 else {const c=old.filter(v=>v===9-r).length;t=c?(c===1?'One station':c+' stations')+' with the label '+(9-r)+' changed.':'No station had the label '+(9-r)+', so nothing changed.'}
 $('#caRingRead').innerHTML='<b>'+m+' different labels, the largest is '+Math.max(...a)+'.</b> '+t
})
practice('#caPractice',[
['A graph has the chromatic number 4. For which smallest k is the number c(k) of covers not zero?','k',4,.01,'c(k) counts the ways to cover the graph with k independent sets.','c(k) is above zero exactly if k sets can cover all vertices, so the first such k is 4.'],
['A path has 4 vertices. What is the largest number of colors the greedy method can use on it?','colors',3,.01,'Color both ends first.','The ends get 1, and the inner two then get 2 and 3.'],
['A station has the label 20, and the station before it has 28. What is its new label by the trick with one bit?','label',6,.01,'20 is 10100 and 28 is 11100.','The lowest place that differs is 3, and 20 has the digit 0 there. 2 × 3 + 0 = 6.'],
['Sixteen teams each meet each other once. How many match days are needed at least?','days',15,.01,'Color the edges of a complete graph with 16 vertices.','With an even number n of teams n − 1 days are enough.'],
['The largest clique in a unit disk graph has 4 vertices. How many colors does the method from right to left need at most?','colors',10,.01,'Each vertex has at most 3(ω − 1) neighbors that come earlier.','3 × 3 + 1 = 10.']])
})();
