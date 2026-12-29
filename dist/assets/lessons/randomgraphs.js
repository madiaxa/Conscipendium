'use strict';
;(function(){
let seed=7;const rnd=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const pct=x=>round(100*x,1)+'%'
function finder(n){const p=Array.from({length:n},(_,i)=>i),size=Array(n).fill(1),f=x=>{while(p[x]!==x)x=p[x]=p[p[x]];return x};return {f,size,join(a,b){a=f(a);b=f(b);if(a===b)return size[a];if(size[a]<size[b])[a,b]=[b,a];p[b]=a;return size[a]+=size[b]}}}
const survive=c=>{let s=1;if(c<=1)return 0;for(let i=0;i<4000;i++)s=1-Math.exp(-c*s);return s}
const N=300;let spots,links,now=.8
function fresh(){
 spots=Array.from({length:N},()=>[14+592*rnd(),14+302*rnd()]);links=[]
 for(let a=0;a<N;a++)for(let b=a+1;b<N;b++){const u=rnd()*N;if(u<=4)links.push([a,b,u])}
}
function giant(c){
 now=c;const u=finder(N),E=links.filter(l=>l[2]<c);E.forEach(l=>u.join(l[0],l[1]))
 let top=0;for(let i=0;i<N;i++)if(u.size[u.f(i)]>u.size[u.f(top)])top=i
 const r=u.f(top),big=u.size[r],lone=spots.filter((_,i)=>u.size[u.f(i)]===1).length,inside=i=>u.f(i)===r&&big>1
 $('#rgGiantPlot').innerHTML=E.map(([a,b])=>svgSeg(...spots[a],...spots[b],inside(a)?'red':'muted',inside(a)?2:1.2)).join('')+spots.map((p,i)=>'<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="'+(inside(i)?4.5:3)+'" fill="var(--'+(inside(i)?'red':'muted')+')"/>').join('')
 const s=survive(c);$('#rgGiantRead').innerHTML='With '+E.length+' edges the largest component has <b>'+big+' of '+N+' vertices</b>, or '+pct(big/N)+'. '+(c>1?'For very large graphs the equation gives '+pct(s)+'.':'For very large graphs its share tends to 0.')+' '+lone+(lone===1?' vertex is':' vertices are')+' isolated.'
}
fresh();sliders('#rgGiant',[['Average degree',0,4,.1,.8]],giant)
$('#rgAgain').onclick=()=>{fresh();giant(now)}
let people=100
function race(n){
 const u=finder(n),deg=Array(n).fill(0),seen=new Set();let lone=n,parts=n,m=0,half=0,rescue=0
 while(parts>1){const a=Math.floor(rnd()*n),b=Math.floor(rnd()*n),k=Math.min(a,b)*n+Math.max(a,b);if(a===b||seen.has(k))continue
  seen.add(k);m++;for(const x of [a,b])if(!deg[x]++)lone--
  if(!lone&&!rescue)rescue=m
  if(u.f(a)!==u.f(b)){parts--;if(u.join(a,b)>=n/2&&!half)half=m}}
 return {half,rescue,done:m}
}
function run(){
 const all=Array.from({length:100},()=>race(people)),same=all.filter(r=>r.rescue===r.done).length,r=all[99],end=Math.ceil(r.done*1.05),X=m=>40+540*m/end,mean=all.reduce((s,q)=>s+q.done,0)/100
 $('#rgRacePlot').innerHTML=[['Half of all vertices hang together',r.half],['The last isolated vertex is rescued',r.rescue],['The graph is connected',r.done]].map(([t,m],i)=>{const y=52+62*i;return svgTag(40,y-20,t+' at edge '+m)+svgSeg(40,y,580,y,'line',2)+svgSeg(40,y,X(m),y,i===2?'red':'neg',4,i===2?'':'9 5')+'<circle cx="'+X(m).toFixed(1)+'" cy="'+y+'" r="8" fill="var(--'+(i===2?'red':'neg')+')"/>'}).join('')+svgTag(40,218,'Edge 0','muted')+svgTag(580,218,'edges added','muted','end')
 $('#rgRaceRead').innerHTML='In <b>'+same+' of 100 processes</b> on '+people+' vertices, the edge that rescued the last isolated vertex also connected the graph. On average this took '+commas(Math.round(mean))+' edges. The estimate ½ n log n is '+commas(Math.round(people*Math.log(people)/2))+'.'
}
sliders('#rgRace',[['Vertices',20,400,20,100]],n=>{people=n;run()})
$('#rgRun').onclick=run
const wish=[1,-1,-1,1,-1],say={1:'joined',[-1]:'not joined',0:'free'}
function witness(){
 const need=wish.reduce((s,w,i)=>s+(w===1?2**i:0),0),asked=wish.map((w,i)=>w?i:-1),top=Math.max(...asked)
 let z=top+1;while(!wish.every((w,i)=>!w||((z>>i&1)===1)===(w===1)))z++
 const X=i=>70+120*i,bits=z.toString(2)
 $('#rgWishPlot').innerHTML=wish.map((w,i)=>{const on=z>i?z>>i&1:i>>z&1;return z===i?'':(on?svgSeg(310,55,X(i),190,'red',4):w===-1?svgSeg(310,55,X(i),190,'line',2,'5 8'):'')}).join('')+wish.map((w,i)=>z===i?'':'<circle cx="'+X(i)+'" cy="190" r="22" fill="var(--'+(w===1?'node':'soft')+')" stroke="var(--'+(w===1?'red':'muted')+')" stroke-width="2.5"/>'+svgTag(X(i),197,i,'ink','middle')+svgTag(X(i),238,w===1?'yes':w?'no':'free','muted','middle')).join('')+'<circle cx="310" cy="45" r="28" fill="var(--paper)" stroke="var(--red)" stroke-width="3"/>'+svgTag(310,52,z,'ink','middle')
 $('#rgWishRead').innerHTML=top<0?'Nothing is demanded, so any vertex will do. The smallest is '+z+'.':'The smallest witness above all the vertices with a demand is <b>'+z+'</b>, in binary form '+bits+'. '+(need?'Its digits with place value '+wish.map((w,i)=>w===1?2**i:0).filter(Boolean).join(' and ')+' are 1.':'It has the digit 0 at every place where an edge is forbidden.')
}
$('#rgWish').innerHTML=wish.map((_,i)=>'<button type="button" id="rgWant'+i+'"></button>').join('')
wish.forEach((_,i)=>{const b=$('#rgWant'+i),name=()=>{b.textContent=i+': '+say[wish[i]]};name();b.onclick=()=>{wish[i]=wish[i]===1?-1:wish[i]===-1?0:1;name();witness()}})
witness()
const V=2000,kinds=['Independent edges','Growth with preference','Every degree equal']
bank('#rgHubs',kinds,i=>{
 const d=Array(V).fill(0)
 if(i===0){const seen=new Set();while(seen.size<2*V){const a=Math.floor(rnd()*V),b=Math.floor(rnd()*V),k=Math.min(a,b)*V+Math.max(a,b);if(a===b||seen.has(k))continue;seen.add(k);d[a]++;d[b]++}}
 else if(i===1){const ends=[0,1,1,2,0,2];ends.forEach(x=>d[x]++);for(let v=3;v<V;v++){const pick=new Set();while(pick.size<2)pick.add(ends[Math.floor(rnd()*ends.length)]);for(const x of pick){d[x]++;d[v]++;ends.push(x,v)}}}
 else d.fill(4)
 const top=Math.max(...d),count=Array(16).fill(0);d.forEach(x=>count[Math.min(x,15)]++)
 const high=Math.max(...count),far=d.filter(x=>x>=20).length
 $('#rgHubsPlot').innerHTML=svgTag(30,24,'vertices with this degree','muted')+count.map((c,k)=>{const x=34+36*k,h=205*c/high;return (c?'<rect x="'+x+'" y="'+(262-h).toFixed(1)+'" width="26" height="'+h.toFixed(1)+'" fill="var(--node)" stroke="var(--red)" stroke-width="2"/>'+(c===high?svgTag(x+13,252-h,c,'ink','middle'):''):'')+(k%3===0?svgTag(x+13,286,k===15?'15+':k,'muted','middle'):'')}).join('')+svgSeg(28,262,606,262,'muted',1.5)
 $('#rgHubsRead').innerHTML='<b>'+kinds[i]+'.</b> The largest degree is <b>'+top+'</b>, and '+(far===0?'no vertex has':far===1?'1 vertex has':far+' vertices have')+' 20 neighbors or more. The average is '+round(d.reduce((a,b)=>a+b,0)/V,1)+'.'
})
})();
