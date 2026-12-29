'use strict';
;(function(){
// The bell curve
const bell=x=>Math.exp(-x*x/2)/Math.sqrt(2*Math.PI)
const below=z=>{const t=1/(1+.2316419*Math.abs(z)),p=bell(z)*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return z>=0?1-p:p}
sliders('#stClt',[['Chance of a prize in percent',2,98,2,10],['Plays',1,400,1,10]],(q,n)=>{
 const p=q/100,m=n*p,s=Math.sqrt(n*p*(1-p)),pr=[];let lf=n*Math.log(1-p)
 for(let k=0;k<=n;k++){pr.push(Math.exp(lf));lf+=Math.log((n-k)/(k+1))+Math.log(p/(1-p))}
 let a=Math.max(0,Math.floor(m-4*s-1)),b=Math.min(n,Math.ceil(m+4*s+1)),sum=0,gap=0
 for(let k=0;k<=n;k++){sum+=pr[k];gap=Math.max(gap,Math.abs(sum-below((k+.5-m)/s)))}
 const lo=a-.5,hi=b+.5,top=Math.max(...pr,bell(0)/s)*1.08,X=x=>70+530*(x-lo)/(hi-lo),Y=y=>282-222*y/top
 let g=svgTag(12,20,'probability','muted')+svgTag(600,334,'number of prizes','muted','end')+svgTag(600,46,'bell curve','ink','end')
 for(let i=0;i<=4;i++)g+=svgSeg(70,Y(top*i/4),600,Y(top*i/4),'line',1)+svgTag(62,Y(top*i/4)+5,round(top*i/4,top<.2?3:2),'muted','end')
 for(let k=a;k<=b;k++)g+='<rect x="'+X(k-.5).toFixed(1)+'" y="'+Y(pr[k]).toFixed(1)+'" width="'+(530/(hi-lo)).toFixed(2)+'" height="'+(282-Y(pr[k])).toFixed(1)+'" fill="var(--node)" stroke="var(--red)" stroke-width="'+(b-a>70?.6:1.3)+'"/>'
 const step=Math.max(1,Math.ceil((b-a)/7));for(let k=a;k<=b;k+=step)g+=svgTag(X(k),304,k,'muted','middle')
 let d='';for(let i=0;i<=200;i++){const x=lo+(hi-lo)*i/200;d+=(i?'L':'M')+X(x).toFixed(1)+' '+Y(bell((x-m)/s)/s).toFixed(1)}
 $('#stCltPlot').innerHTML=g+'<path d="'+d+'" fill="none" stroke="var(--ink)" stroke-width="3"/>'
 $('#stCltRead').innerHTML='Expected number '+round(m,2)+', standard deviation '+round(s,2)+'. The bell curve is off by at most <b>'+round(100*gap,1)+' percentage points</b>. '+(s*s<3?'There are still only a few bars, and they do not form a bell.':Math.abs(1-2*p)/s>.2?'The bars still lean to one side.':'The bars have taken the shape of the bell.')
})
// Averages over cells
const N=4096,Y=Array.from({length:N},(_,i)=>{const w=(i+.5)/N;return .5+.35*Math.sin(5*w)+.15*Math.sin(17*w)})
sliders('#stCond',[['Binary digits known',0,8,1,1]],k=>{
 const cells=2**k,size=N/cells,a=[],b=[];let miss=0,mean=0
 for(let c=0;c<cells;c++){const part=Y.slice(c*size,(c+1)*size),m=part.reduce((s,v)=>s+v,0)/size;mean+=m/cells;miss+=part.reduce((s,v)=>s+(v-m)**2,0)/N;a.push([c/cells,m],[(c+1)/cells,m])}
 for(let i=0;i<N;i+=8)b.push([(i+.5)/N,Y[i]])
 plotChart('#stCondPlot',[['best guess',a,'red'],['Y',b,'ink']],[0,1,0,1],'ω','value')
 $('#stCondRead').innerHTML='You can tell '+cells+(cells===1?' cell, the whole interval':' cells')+'. The mean squared error of the best guess is <b>'+round(miss,5)+'</b>. The average of all guesses is '+round(mean,4)+', the same as without any knowledge.'
})
// Doubling
sliders('#stDouble',[['Bets the player can afford',1,14,1,4]],n=>{
 const q=2**-n,lose=2**n-1,W=440
 let g=svgTag(20,28,'Chance of the result','muted')+'<rect x="20" y="42" width="'+(W*(1-q)).toFixed(1)+'" height="30" fill="var(--node)" stroke="var(--red)" stroke-width="2"/><rect x="'+(20+W*(1-q)).toFixed(1)+'" y="42" width="'+(W*q).toFixed(2)+'" height="30" fill="var(--ink)"/>'+svgTag(30,63,'wins 1 euro','ink')+svgTag(480,63,round(100*(1-q),n>9?3:n>5?2:1)+'%','ink')
 g+=svgTag(20,108,'Contribution to the expected gain: chance × amount','muted')+'<rect x="20" y="122" width="'+(W*(1-q)).toFixed(1)+'" height="30" fill="var(--node)" stroke="var(--red)" stroke-width="2"/>'+svgTag(480,143,'+'+round(1-q,4),'ink')
 g+='<rect x="20" y="166" width="'+(W*(1-q)).toFixed(1)+'" height="30" fill="var(--ink)"/>'+svgTag(480,187,'−'+round(1-q,4),'ink')+svgTag(20,224,'The lower bar is the loss of all bets','muted')
 $('#stDoublePlot').innerHTML=g
 $('#stDoubleRead').innerHTML='With the chance '+(1-q)*2**n+'/'+commas(2**n)+' the player wins 1 euro. With the chance 1/'+commas(2**n)+' the loss is <b>'+commas(lose)+(lose===1?' euro':' euros')+'</b>. The expected gain is <b>0</b>.'
})
// Brownian path
let path=[],fine=5,seed=20251225
const chance=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296}
function newPath(){path=[0];for(let i=0;i<4096;i++){const r=Math.sqrt(-2*Math.log(1-chance()));path.push(path[i]+r*Math.cos(2*Math.PI*chance())/64)}}
function drawBrown(){
 const n=2**fine,s=4096/n,pts=[];let len=0,sq=0
 for(let i=0;i<=n;i++){pts.push([i/n,path[i*s]]);if(i){const d=path[i*s]-path[(i-1)*s];len+=Math.abs(d);sq+=d*d}}
 const big=Math.max(1,Math.ceil(Math.max(...path.map(Math.abs))*2)/2)
 plotChart('#stBrownPlot',[['path at '+commas(n)+' times',pts,'red']],[0,1,-big,big],'time','position')
 $('#stBrownRead').innerHTML='Read at '+commas(n)+' times, the changes add up to a length of <b>'+round(len,2)+'</b> in height. Their squares add up to <b>'+round(sq,3)+'</b>. '+(fine>7?'The first number grows without end as you refine, and the second stays close to 1.':'Refine further.')
}
newPath()
sliders('#stBrown',[['Times at which the path is read, 2ᵏ with k',1,12,1,5]],k=>{fine=k;drawBrown()})
$('#stBrownNew').onclick=()=>{seed=(seed+Date.now())%4294967296;newPath();drawBrown()}
practice('#stPractice',[
['A symmetric walk with steps ±1 starts at 0 and stops at 9 or −6. What is the chance of ending at 9?','units (a number between 0 and 1)',.4,.002,'The position is a bounded martingale, so its expected value stays 0.','9p − 6(1 − p) = 0 gives p = 0.4.'],
['How many steps does this walk take on average?','steps',54,.1,'Use the martingale S² − n.','E[T] = 0.4 × 81 + 0.6 × 36 = 54.'],
['Let B be a Brownian motion. What is E[B₂ × B₅]?','units',2,.01,'Write B₅ as B₂ plus an independent change.','E[B₂²] + E[B₂]E[B₅ − B₂] = 2.'],
['X takes values of 0 or more and has the expected value 6. At most how probable is X ≥ 30?','units (a number between 0 and 1)',.2,.001,'Use Markov’s inequality.','6/30 = 0.2.'],
['A stock follows dX = 0.08X dt + 0.3X dB, with time in years. At which yearly rate does a typical path grow?','percent per year',3.5,.05,'Use Itô’s formula for the logarithm: m − s²/2.','0.08 − 0.045 = 0.035.']])
})();
