'use strict';
;(function(){
// Bill length and depth of penguins, six digits each, in tenths of a millimeter. Palmer Station LTER, CC0.
const packed={Adélie:'391187395174403180367193393206389178392196341181420202378171378173411176386212346211366178387190425207344184460215378183377187359192382181388172353189406186405179379186405189395167372181395178409189364170392211388200422185376193398191365180408184360185441197370169396188411190375189360179423212396177401189350179420195345181414186390175406188365166376191357169413211376170411182364171416180355162411191359166418194335190397184396172458189355175428185409168372194362161421191346172429176367188351194373178413203363195369186383192389188357180411181340171396181362173408189381186403185331161432185350179410200377160378200379186397189386172382200381170432190381165456203397177422195396207427183386170373205357170411186362172377198402170414185352159406190388176415183390171441180385179431192368185375185381176411175356175402201370165397179402171406172321155407170373168390187392186366184360178378181360171415185',chinstrap:'465179500195513192454187527198452178461182513182460189513199466178517203470173520181459171505196503200580178464186492182424173485175432166506194467179520190505184495190464178528200409166542208425167510188497186475168476183520207469166535199490195462175509191455170509179508185501179490196515187498173481164514190457173507197425173522188452166493199502188456194519195468165457170558198435181496182508190502187',gentoo:'461132500163487141500152476145465135454146467153433134468154409137490161455137484146458146493157420135492152462145487151502143451145465145463158429131461151445143478150482143500153473153428142451145596170491148484163426137444173440136487157427137496160453137496150505159436139455139505159449133452158466142485141451144501150465144450154438139455150432145504153453138462149457139543157458142498168462144495162435142507150477150464156482156465148464150486160475142511163452138452164491145525156474146500159449138508173434144513142475140521170475150522171455145495161445147508157494158469146484144511165485150559170472155491150473138468161417147534158433140481151505152498159435152515163462141551160445157488162472137468143504157452148499161'}
const birds=name=>packed[name].match(/\d{6}/g).map(s=>[+s.slice(0,3)/10,+s.slice(3)/10])
const adelie=birds('Adélie'),chin=birds('chinstrap'),gentoo=birds('gentoo')
const two=[...adelie.map(p=>[...p,0]),...chin.map(p=>[...p,1])]
const mean=v=>v.reduce((a,b)=>a+b,0)/v.length
const spread=v=>{const m=mean(v);return Math.sqrt(mean(v.map(x=>(x-m)**2)))}
const sig=z=>1/(1+Math.exp(-z))
// The loss −log p of the right label, computed from the score so that it never becomes infinite.
const logLoss=(z,y)=>Math.max(z,0)-y*z+Math.log1p(Math.exp(-Math.abs(z)))
const mid=[0,1].map(i=>mean(two.map(p=>p[i]))),wide=[0,1].map(i=>spread(two.map(p=>p[i])))
const unit=p=>[(p[0]-mid[0])/wide[0],(p[1]-mid[1])/wide[1]]
const scaled=two.map(p=>[...unit(p),p[2]])

// The chart of bill length against bill depth.
const px=x=>70+530*(x-32)/(60-32),py=y=>300-260*(y-13)/(22-13)
function field(){
 let g=svgTag(12,24,'bill depth (mm)','muted')+svgTag(600,346,'bill length (mm)','muted','end')
 for(let x=32;x<=60;x+=4)g+=svgSeg(px(x),40,px(x),300,'line',1)+svgTag(px(x),320,x,'muted','middle')
 for(let y=13;y<=22;y+=3)g+=svgSeg(70,py(y),600,py(y),'line',1)+svgTag(62,py(y)+5,y,'muted','end')
 return g
}
const dot=(x,y,kind,wrong)=>(kind?'<path d="M'+(x-5).toFixed(1)+' '+(y+4).toFixed(1)+'h10l-5 -9z" fill="var(--red)"/>':'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="4" fill="var(--neg)"/>')+(wrong?'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="9" fill="none" stroke="var(--ink)" stroke-width="2"/>':'')
const legend=(a,b)=>dot(300,18,0)+svgTag(312,24,a,'neg')+dot(430,18,1)+svgTag(442,24,b,'red')
// The part of the line a·x + b·y + c = 0 inside the chart.
function border(a,b,c,color='ink',w=3){
 const pts=[]
 for(const x of [32,60]){const y=-(a*x+c)/b;if(b&&y>=13&&y<=22)pts.push([x,y])}
 for(const y of [13,22]){const x=-(b*y+c)/a;if(a&&x>=32&&x<=60)pts.push([x,y])}
 return pts.length>1?svgSeg(px(pts[0][0]),py(pts[0][1]),px(pts[1][0]),py(pts[1][1]),color,w):''
}

// 1. A border drawn by hand.
sliders('#clLine',[['Where the line crosses 17.5 mm of depth (mm)',36,54,.5,50],['Lean of the line (mm of length for each mm of depth)',-4,4,.25,0]],(at,lean)=>{
 const side=p=>p[0]-at-lean*(p[1]-17.5)>0?1:0
 let a=0,c=0,g=field()+legend('Adélie','chinstrap')+border(1,-lean,17.5*lean-at)
 for(const p of two){const wrong=side(p)!==p[2];if(wrong)p[2]?c++:a++;g+=dot(px(p[0]),py(p[1]),p[2],wrong)}
 $('#clLinePlot').innerHTML=g
 $('#clLineRead').innerHTML='<b>'+(a+c)+' of 219 birds stand on the wrong side.</b> '+a+' Adélie penguins are called chinstrap, and '+c+' chinstrap penguins are called Adélie.'
})

// 2. One measurement and an S-shaped curve.
sliders('#clCurve',[['Bill length with a score of 0 (mm)',38,50,.1,46],['Weight w for each mm',.1,3,.05,.2]],(b,w)=>{
 const loss=mean(two.map(p=>logLoss(w*(p[0]-b),p[2]))),wrong=two.filter(p=>(p[0]>b?1:0)!==p[2]).length
 const X=x=>70+530*(x-32)/28,Y=p=>270-210*p
 let g=svgTag(12,24,'probability of chinstrap','muted')+svgTag(600,330,'bill length (mm)','muted','end')
 for(const p of [0,.5,1])g+=svgSeg(70,Y(p),600,Y(p),'line',1)+svgTag(62,Y(p)+5,p,'muted','end')
 for(let x=32;x<=60;x+=4)g+=svgTag(X(x),306,x,'muted','middle')
 two.forEach((p,i)=>{g+=dot(X(p[0]),Y(p[2])+(p[2]?-1:1)*(i%4)*4,p[2])})
 let d='';for(let x=32;x<=60;x+=.25)d+=(d?'L':'M')+X(x).toFixed(1)+' '+Y(sig(w*(x-b))).toFixed(1)
 $('#clCurvePlot').innerHTML=g+svgSeg(X(b),60,X(b),270,'muted',2,'5 5')+'<path d="'+d+'" fill="none" stroke="var(--ink)" stroke-width="3"/>'
 $('#clCurveRead').innerHTML='<b>Average log loss '+round(loss,3)+'.</b> '+wrong+' of 219 labels are wrong if the cut is at one half. A bill of 44 mm gets a probability of '+round(100*sig(w*(44-b)),0)+'% for chinstrap.'
})

// 3. Learning by small steps, on standardized measurements.
let w=[0,0,0],steps=0,pull=0
const lossAt=(v,k)=>mean(scaled.map(p=>logLoss(v[0]*p[0]+v[1]*p[1]+v[2],p[2])))+k/2*(v[0]**2+v[1]**2)
function slope(v,k){
 const g=[k*v[0],k*v[1],0]
 for(const p of scaled){const e=(sig(v[0]*p[0]+v[1]*p[1]+v[2])-p[2])/scaled.length;g[0]+=e*p[0];g[1]+=e*p[1];g[2]+=e}
 return g
}
function learn(n){for(let i=0;i<n;i++){const g=slope(w,pull);w=w.map((x,j)=>x-g[j])}steps+=n;showLearn()}
const penalties=[['None',0],['Weak, 0.01',.01],['Strong, 0.3',.3]]
function showLearn(){
 const score=p=>w[0]*p[0]+w[1]*p[1]+w[2],wrong=scaled.filter(p=>(score(p)>0?1:0)!==p[2]).length
 let g=field()+legend('Adélie','chinstrap')
 // The lines of 10%, 50% and 90%.
 if(steps)for(const [q,c,t] of [[-Math.log(9),'muted',1.5],[0,'ink',3],[Math.log(9),'muted',1.5]])g+=border(w[0]/wide[0],w[1]/wide[1],w[2]-q-w[0]*mid[0]/wide[0]-w[1]*mid[1]/wide[1],c,t)
 two.forEach((p,i)=>{g+=dot(px(p[0]),py(p[1]),p[2],steps&&(score(scaled[i])>0?1:0)!==p[2])})
 $('#clLearnPlot').innerHTML=g
 const s=x=>round(x,2)
 $('#clLearnRead').innerHTML='<b>'+commas(steps)+(steps===1?' step':' steps')+'. Average log loss '+round(lossAt(w,0),3)+'.</b> Weights: length '+s(w[0])+', depth '+s(w[1])+', bias '+s(w[2])+'. '+(steps?wrong+' of 219 birds are on the wrong side.':'Every bird still gets 50%.')
}
const restart=()=>{w=[0,0,0];steps=0;showLearn()}
bank('#clPull',penalties.map(p=>p[0]),i=>{pull=penalties[i][1];restart()})
$('#clStep').onclick=()=>learn(1);$('#clSteps').onclick=()=>learn(100);$('#clRestart').onclick=restart

// 4. Two bells and the probability that follows from them.
const bell=(x,m,s)=>Math.exp(-((x-m)**2)/(2*s*s))/(s*Math.sqrt(2*Math.PI))
const posterior=(x,s0,s1,share)=>{const a=(1-share)*bell(x,38.8,s0),b=share*bell(x,48.8,s1);return a+b?b/(a+b):s1>s0?1:0}
sliders('#clBells',[['Spread of the Adélie bell (mm)',1,6,.1,3],['Spread of the chinstrap bell (mm)',1,6,.1,3],['Share of chinstraps (%)',1,99,1,31]],(s0,s1,pct)=>{
 const share=pct/100,curve=[],a=[],b=[];let top=0
 for(let x=28;x<=62;x+=.25){const u=(1-share)*bell(x,38.8,s0),v=share*bell(x,48.8,s1);a.push([x,u]);b.push([x,v]);curve.push([x,posterior(x,s0,s1,share)]);top=Math.max(top,u,v)}
 const fit=v=>v.map(([x,y])=>[x,.9*y/top])
 plotChart('#clBellsPlot',[['Adélie',fit(a),'neg'],['chinstrap',fit(b),'red'],['P(chinstrap | length)',curve,'ink']],[28,62,0,1],'bill length (mm)','')
 const cuts=[];for(let i=1;i<curve.length;i++)if((curve[i-1][1]-.5)*(curve[i][1]-.5)<0){const [x,p]=curve[i-1],q=curve[i][1];cuts.push(round(x+.25*(.5-p)/(q-p),1))}
 $('#clBellsRead').innerHTML='<b>'+(cuts.length?'The label changes at about '+cuts.join(' mm and ')+' mm.':'One label wins everywhere.')+'</b> '+(s0===s1?'Equal spreads give one S-shaped curve.':'Unequal spreads bend the curve back. Far from both bells the wider one wins.')
})
$('#clDraw').onclick=()=>{
 const deal=()=>{let s=0;for(let i=0;i<12;i++)s+=Math.random();return s-6}
 $('#clDrawRead').textContent='Six invented chinstraps: '+Array.from({length:6},()=>(48.8+3.3*deal()).toFixed(1)).join(', ')+' mm.'
}

// A small logistic regression by Newton’s method, used for the race and the map.
function solve(A,b){
 const n=b.length,M=A.map((r,i)=>[...r,b[i]])
 for(let i=0;i<n;i++){
  let k=i;for(let j=i+1;j<n;j++)if(Math.abs(M[j][i])>Math.abs(M[k][i]))k=j
  ;[M[i],M[k]]=[M[k],M[i]]
  for(let j=i+1;j<n;j++){const f=M[j][i]/M[i][i];for(let c=i;c<=n;c++)M[j][c]-=f*M[i][c]}
 }
 const x=Array(n).fill(0)
 for(let i=n-1;i>=0;i--){let s=M[i][n];for(let c=i+1;c<n;c++)s-=M[i][c]*x[c];x[i]=s/M[i][i]}
 return x
}
function logistic(X,y,penalty=.01,rounds=12){
 const d=X[0].length;let v=Array(d+1).fill(0)
 for(let r=0;r<rounds;r++){
  const g=Array(d+1).fill(0),H=g.map(()=>Array(d+1).fill(0))
  X.forEach((x,i)=>{
   const e=[...x,1],p=sig(e.reduce((s,q,j)=>s+q*v[j],0)),h=Math.max(p*(1-p),1e-6)
   for(let j=0;j<=d;j++){g[j]+=(p-y[i])*e[j];for(let k=0;k<=d;k++)H[j][k]+=h*e[j]*e[k]}
  })
  for(let j=0;j<=d;j++){H[j][j]+=penalty;g[j]+=penalty*v[j]}
  v=v.map((q,j)=>q-solve(H,g)[j])
 }
 return x=>x.reduce((s,q,j)=>s+q*v[j],v[d])
}
// Naive Bayes with one bell for each clue and the same spread in both classes.
function bells(X,y){
 const d=X[0].length,one=y.filter(Boolean).length,n=X.length;let bias=Math.log(one/(n-one));const v=[]
 for(let j=0;j<d;j++){
  let m=[0,0];X.forEach((x,i)=>m[y[i]]+=x[j]);m=[m[0]/(n-one),m[1]/one]
  let s=0;X.forEach((x,i)=>s+=(x[j]-m[y[i]])**2);s=Math.max(s/n,1e-6)
  v.push((m[1]-m[0])/s);bias+=(m[0]**2-m[1]**2)/(2*s)
 }
 return x=>x.reduce((s,q,j)=>s+q*v[j],bias)
}

// 5. The race. Invented data with ten clues, from a fixed seed.
const sizes=[10,20,40,80,160,320,640]
function race(repeat){
 let seed=2001
 const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
 const normal=()=>Math.sqrt(-2*Math.log(1-rnd()))*Math.cos(2*Math.PI*rnd())
 const draw=(n)=>{const X=[],y=[];for(let i=0;i<n;i++){const c=i%2,first=(c?.35:-.35)+normal(),x=[];for(let j=0;j<10;j++)x.push(repeat&&j<6?first+.3*normal():(c?.35:-.35)+normal());X.push(x);y.push(c)}return [X,y]}
 const [T,t]=draw(1000),miss=f=>T.filter((x,i)=>(f(x)>0?1:0)!==t[i]).length/T.length
 return sizes.map(n=>{let a=0,b=0;const trials=n>200?6:n>50?12:30;for(let k=0;k<trials;k++){const [X,y]=draw(n);a+=miss(bells(X,y))/trials;b+=miss(logistic(X,y,.05,8))/trials}return [a,b]})
}
const raced=[]
bank('#clRaceKind',['Ten separate clues','Six clues repeat one another'],i=>{
 const r=raced[i]??=race(i===1),L=Math.log2
 plotChart('#clRacePlot',[['naive Bayes',r.map((v,k)=>[k,100*v[0]]),'neg'],['logistic regression',r.map((v,k)=>[k,100*v[1]]),'red']],[0,6,0,50],'','errors on new cases (%)')
 $('#clRacePlot').innerHTML=$('#clRacePlot').innerHTML.replace(/<text[^>]*y="304\.0"[^>]*>[^<]*<\/text>/g,'').replace(/<path d="M(202|468|467)\.5 60\.0[^>]*>/g,'')+sizes.map((n,k)=>svgTag(70+530*k/6,304,n,'muted',k===6?'end':'middle')).join('')+svgTag(600,334,'training examples','muted','end')
 const pc=v=>round(100*v,1)+'%'
 $('#clRaceRead').innerHTML='<b>With 10 examples: naive Bayes '+pc(r[0][0])+' errors, logistic regression '+pc(r[0][1])+'. With 640: '+pc(r[6][0])+' and '+pc(r[6][1])+'.</b>'
},-1)

// 6. One question of a tree.
const gini=(a,b)=>a+b?1-(a/(a+b))**2-(b/(a+b))**2:0
let askOf=0
function split(axis,cut){
 const n=[[0,0],[0,0]];for(const p of two)n[p[axis]>cut?1:0][p[2]]++
 return {n,mix:n.reduce((s,[a,b])=>s+(a+b)*gini(a,b),0)/two.length}
}
function showSplit(axis){
 sliders('#clSplit',[axis?['Is the bill deeper than (mm)?',15.5,21,.1,18]:['Is the bill longer than (mm)?',34,56,.1,50]],cut=>{
  const {n,mix}=split(axis,cut),row=(name,[a,b])=>'<tr><td>'+name+'</td><td>'+a+'</td><td>'+b+'</td><td>'+round(gini(a,b),3)+'</td></tr>'
  $('#clSplitRows').innerHTML='<table><tr><th>Answer</th><th>Adélie</th><th>chinstrap</th><th>Impurity</th></tr>'+row('No',n[0])+row('Yes',n[1])+'</table>'
  $('#clSplitRead').innerHTML='<b>Impurity after the question '+round(mix,3)+'.</b> Before any question it is '+round(gini(151,68),3)+'.'
 })
}
bank('#clSplitBy',['Bill length','Bill depth'],showSplit)

// 7. Four methods, one map. Each returns a function that gives the share for chinstrap.
function tree(pts,deep){
 const ones=pts.filter(p=>p[2]).length,leaf=()=>ones/pts.length
 if(!deep||!ones||ones===pts.length||pts.length<4)return leaf
 let best=null
 for(const k of [0,1]){
  const v=[...new Set(pts.map(p=>p[k]))].sort((a,b)=>a-b)
  for(let i=1;i<v.length;i++){
   const cut=(v[i]+v[i-1])/2;let a=0,b=0,c=0,d=0
   for(const p of pts)p[k]>cut?(p[2]?d++:c++):(p[2]?b++:a++)
   const mix=(a+b)*gini(a,b)+(c+d)*gini(c,d);if(!best||mix<best.mix-1e-12)best={mix,k,cut}
  }
 }
 if(!best)return leaf
 const no=tree(pts.filter(p=>p[best.k]<=best.cut),deep-1),yes=tree(pts.filter(p=>p[best.k]>best.cut),deep-1)
 return x=>(x[best.k]>best.cut?yes:no)(x)
}
const methods=[
 ['Logistic regression',null,pts=>{const f=logistic(pts.map(p=>p.slice(0,2)),pts.map(p=>p[2]),.1);return x=>sig(f([x[0],x[1]]))}],
 ['Naive Bayes',null,pts=>{
  const part=[0,1].map(c=>{const q=pts.filter(p=>p[2]===c);return {n:q.length,m:[0,1].map(i=>mean(q.map(p=>p[i]))),s:[0,1].map(i=>spread(q.map(p=>p[i])))}})
  return x=>{const [a,b]=part.map(c=>c.n*bell(x[0],c.m[0],c.s[0])*bell(x[1],c.m[1],c.s[1]));return a+b?b/(a+b):0}
 }],
 ['Decision tree',['Questions in a row',1,8,1,2],(pts,k)=>tree(pts,k)],
 ['Nearest neighbors',['Neighbors that vote',1,75,2,1],(pts,k)=>x=>{const near=pts.map(p=>[(p[0]-x[0])**2+(p[1]-x[1])**2,p[2]]).sort((a,b)=>a[0]-b[0]).slice(0,k);return near.filter(q=>q[1]).length/k}]
]
// Five folds. Every bird is judged once by a rule that never saw it.
function heldOut(make,k){let miss=0;for(let f=0;f<5;f++){const rule=make(scaled.filter((p,i)=>i%5!==f),k);scaled.forEach((p,i)=>{if(i%5===f&&(rule(p)>.5?1:0)!==p[2])miss++})}return miss}
function showMap(i,k){
 const make=methods[i][2],rule=make(scaled,k);let g=''
 for(let c=0;c<53;c++)for(let r=0;r<26;r++){const x=70+c*10,y=40+r*10;if(rule(unit([32+28*(c+.5)/53,22-9*(r+.5)/26]))>.5)g+='<path d="M'+x+' '+y+'h10v10h-10z" fill="var(--tint)" stroke="var(--tint)"/>'}
 let miss=0
 g+=field()+legend('Adélie','chinstrap')
 two.forEach((p,j)=>{const wrong=(rule(scaled[j])>.5?1:0)!==p[2];if(wrong)miss++;g+=dot(px(p[0]),py(p[1]),p[2],wrong)})
 $('#clMapPlot').innerHTML=g
 $('#clMapRead').innerHTML='<b>Birds it learned from: '+miss+' of 219 wrong. Birds it had not seen: '+heldOut(make,k)+' of 219 wrong.</b> The shaded region is called chinstrap.'
}
bank('#clMapHow',methods.map(m=>m[0]),i=>{const row=methods[i][1];if(row)sliders('#clMapVars',[row],k=>showMap(i,k));else{$('#clMapVars').innerHTML='';showMap(i)}})

// 8. Labels in a row. Two words, each a noun or a verb.
const tags=['noun','verb'],alone=[[1.2,0],[.6,0]] // scores of each word by itself: rows are words
sliders('#clChain',[['Score for a noun followed by a verb',-2,4,.1,0]],t=>{
 const rows=[];let Z=0
 for(const a of [0,1])for(const b of [0,1]){const s=alone[0][a]+alone[1][b]+(a===0&&b===1?t:0);Z+=Math.exp(s);rows.push([a,b,s])}
 const best=rows.reduce((p,q)=>q[2]>p[2]?q:p)
 $('#clChainRows').innerHTML='<table><tr><th>“People” and “fish”</th><th>Score</th><th>e to the score</th><th>Probability</th></tr>'+rows.map(([a,b,s])=>'<tr><td>'+tags[a]+', '+tags[b]+'</td><td>'+round(s,1)+'</td><td>'+round(Math.exp(s),2)+'</td><td>'+round(100*Math.exp(s)/Z,1)+'%</td></tr>').join('')+'</table>'
 $('#clChainRead').innerHTML='<b>Best row: '+tags[best[0]]+', '+tags[best[1]]+', with '+round(100*Math.exp(best[2])/Z,1)+'%.</b> The four numbers add up to Z = '+round(Z,2)+'.'
})

// 9. One direction in place of two measurements, for chinstraps and gentoos.
const both=[...gentoo.map(p=>[...p,0]),...chin.map(p=>[...p,1])]
const cast=(p,deg)=>p[0]*Math.cos(deg*Math.PI/180)+p[1]*Math.sin(deg*Math.PI/180)
function look(deg){
 const g=gentoo.map(p=>cast(p,deg)),c=chin.map(p=>cast(p,deg)),all=[...g,...c]
 const inside=Math.sqrt((g.length*spread(g)**2+c.length*spread(c)**2)/all.length)
 return {g,c,total:spread(all),gap:Math.abs(mean(g)-mean(c))/inside}
}
sliders('#clTurn',[['Direction (° from the length axis)',0,179,1,0]],deg=>{
 const v=look(deg),all=[...v.g,...v.c],m=mean(all),half=11,bins=[Array(44).fill(0),Array(44).fill(0)]
 for(const [k,list] of [[0,v.g],[1,v.c]])for(const x of list){const i=Math.floor((x-m+half)/(2*half)*44);if(i>=0&&i<44)bins[k][i]++}
 const top=Math.max(...bins[0],...bins[1]);let g=svgTag(30,24,'gentoo above, chinstrap below','muted')+svgSeg(30,130,590,130,'ink',2)+svgTag(590,250,'position along the chosen direction (mm)','muted','end')
 bins[0].forEach((n,i)=>{if(n)g+='<rect x="'+(30+i*560/44).toFixed(1)+'" y="'+(130-90*n/top).toFixed(1)+'" width="11" height="'+(90*n/top).toFixed(1)+'" fill="var(--neg)"/>'})
 bins[1].forEach((n,i)=>{if(n)g+='<rect x="'+(30+i*560/44).toFixed(1)+'" y="130" width="11" height="'+(90*n/top).toFixed(1)+'" fill="var(--red)"/>'})
 $('#clTurnPlot').innerHTML=g
 $('#clTurnRead').innerHTML='<b>Total spread '+round(v.total,2)+' mm. The two averages lie '+round(v.gap,2)+' within-group spreads apart.</b>'
})

// 10. Three species. Softmax regression, one row of weights for each species: length, depth, bias.
const kinds=['Adélie','chinstrap','gentoo'],colors=['neg','red','ink']
const three=[...adelie.map(p=>[...p,0]),...chin.map(p=>[...p,1]),...gentoo.map(p=>[...p,2])]
const m3=[0,1].map(i=>mean(three.map(p=>p[i]))),s3=[0,1].map(i=>spread(three.map(p=>p[i])))
const std3=p=>[(p[0]-m3[0])/s3[0],(p[1]-m3[1])/s3[1],1]
const soft=z=>{const top=Math.max(...z),e=z.map(v=>Math.exp(v-top)),sum=e.reduce((a,b)=>a+b,0);return e.map(v=>v/sum)}
const largest=v=>v.indexOf(Math.max(...v))
function softmaxFit(pts,rounds=400){
 const X=pts.map(std3),W=[0,1,2].map(()=>[0,0,0])
 for(let r=0;r<rounds;r++){
  const G=W.map(v=>[.001*v[0],.001*v[1],0])
  X.forEach((x,i)=>{const p=soft(W.map(v=>v[0]*x[0]+v[1]*x[1]+v[2]));for(let k=0;k<3;k++){const e=(p[k]-(pts[i][2]===k?1:0))/X.length;for(let j=0;j<3;j++)G[k][j]+=e*x[j]}})
  W.forEach((v,k)=>{for(let j=0;j<3;j++)v[j]-=2*G[k][j]})
 }
 return p=>{const x=std3(p);return W.map(v=>v[0]*x[0]+v[1]*x[1]+v[2])}
}
const scores3=softmaxFit(three)
const mark=(x,y,k,size=1)=>k===2?'<rect x="'+(x-4*size).toFixed(1)+'" y="'+(y-4*size).toFixed(1)+'" width="'+8*size+'" height="'+8*size+'" fill="none" stroke="var(--ink)" stroke-width="'+1.5*size+'"/>':dot(x,y,k)
const tile=(x,y,w,h,k)=>'<path d="M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'z" fill="var(--'+['paper','tint','soft'][k]+')" stroke="var(--'+['paper','tint','soft'][k]+')"/>'
// Lines where neighboring tiles carry different labels.
function borders(label,cols,rows,x0,y0,w,h){
 let g='',lines=''
 for(let c=0;c<cols;c++)for(let r=0;r<rows;r++){
  const k=label(c,r),x=x0+c*w,y=y0+r*h;g+=tile(x,y,w,h,k)
  if(c&&label(c-1,r)!==k)lines+='M'+x+' '+y+'v'+h
  if(r&&label(c,r-1)!==k)lines+='M'+x+' '+y+'h'+w
 }
 return [g,'<path d="'+lines+'" fill="none" stroke="var(--ink)" stroke-width="2.5"/>']
}
const [ground3]=(()=>{const L=[];for(let c=0;c<53;c++)L.push(Array.from({length:26},(_,r)=>largest(scores3([32+28*(c+.5)/53,22-9*(r+.5)/26]))));return borders((c,r)=>L[c][r],53,26,70,40,10,10)})()
// The straight borders. Along each line two scores are equal, and it counts where the third is lower.
const lines3=[[0,1,2],[0,2,1],[1,2,0]].map(([i,j,k])=>{
 const d=(x,y)=>{const z=scores3([x,y]);return z[i]-z[j]},a=d(1,0)-d(0,0),b=d(0,1)-d(0,0),c=d(0,0),on=[]
 for(let n=0;n<=2800;n++){const x=32+n/100,y=-(a*x+c)/b;if(y>=13&&y<=22&&scores3([x,y])[k]<=scores3([x,y])[i]+1e-9)on.push([x,y])}
 return on.length?svgSeg(px(on[0][0]),py(on[0][1]),px(on.at(-1)[0]),py(on.at(-1)[1]),'ink',2.5):''
}).join('')
const birds3=three.map(p=>mark(px(p[0]),py(p[1]),p[2])).join('')
const names3=dot(270,18,0)+svgTag(282,24,'Adélie','neg')+dot(370,18,1)+svgTag(382,24,'chinstrap','red')+mark(490,19,2)+svgTag(502,24,'gentoo','ink')
sliders('#clThree',[['Bill length (mm)',32,60,.5,46],['Bill depth (mm)',13,22,.1,17]],(x,y)=>{
 const z=scores3([x,y]),p=soft(z),k=largest(p)
 $('#clThreePlot').innerHTML=ground3+field()+names3+lines3+birds3+'<circle cx="'+px(x).toFixed(1)+'" cy="'+py(y).toFixed(1)+'" r="13" fill="none" stroke="var(--paper)" stroke-width="8"/><circle cx="'+px(x).toFixed(1)+'" cy="'+py(y).toFixed(1)+'" r="13" fill="none" stroke="var(--ink)" stroke-width="4"/>'
 $('#clThreeRows').innerHTML='<table><tr><th>Species</th><th>Score</th><th>Probability</th></tr>'+kinds.map((n,i)=>'<tr><td>'+n+'</td><td>'+round(z[i],2)+'</td><td>'+round(100*p[i],1)+'%</td></tr>').join('')+'</table>'
 $('#clThreeRead').innerHTML='<b>The new bird is called '+kinds[k]+', with '+round(100*p[k],1)+'%.</b>'
})
// Rows are the true species and columns the answers, each bird judged by a rule that never saw it.
function confusion(){
 const M=kinds.map(()=>[0,0,0])
 for(let f=0;f<5;f++){const s=softmaxFit(three.filter((p,i)=>i%5!==f));three.forEach((p,i)=>{if(i%5===f)M[p[2]][largest(s(p))]++})}
 return M
}

// 11. Three invented arms that no straight borders can separate, and a network with one hidden layer.
const arms=(()=>{const out=[];for(let k=0;k<3;k++)for(let i=0;i<30;i++){const r=.12+.85*i/29,t=k*2*Math.PI/3+4.4*r+.12*Math.sin(7*i+k);out.push([r*Math.cos(t),r*Math.sin(t),k])}return out})()
function network(hidden){
 let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647*2-1}
 const n=hidden||2,A=Array.from({length:hidden},()=>[2*rnd(),2*rnd(),rnd()]),B=[0,1,2].map(()=>Array.from({length:n+1},()=>.1*rnd()))
 const inner=x=>[...(hidden?A.map(a=>Math.tanh(a[0]*x[0]+a[1]*x[1]+a[2])):[x[0],x[1]]),1]
 const out=h=>B.map(b=>b.reduce((s,w,j)=>s+w*h[j],0))
 const va=A.map(()=>[0,0,0]),vb=B.map(b=>b.map(()=>0))
 for(let r=0;r<(hidden?1500:300);r++){
  const ga=A.map(()=>[0,0,0]),gb=B.map(b=>b.map(()=>0))
  for(const x of arms){
   const h=inner(x),p=soft(out(h)),e=p.map((q,k)=>(q-(x[2]===k?1:0))/arms.length)
   for(let k=0;k<3;k++)for(let j=0;j<=n;j++)gb[k][j]+=e[k]*h[j]
   for(let j=0;j<hidden;j++){const d=(e[0]*B[0][j]+e[1]*B[1][j]+e[2]*B[2][j])*(1-h[j]*h[j]);ga[j][0]+=d*x[0];ga[j][1]+=d*x[1];ga[j][2]+=d}
  }
  // Gradient descent with momentum.
  A.forEach((a,i)=>a.forEach((_,j)=>{va[i][j]=.9*va[i][j]-.5*ga[i][j];a[j]+=va[i][j]}))
  B.forEach((b,i)=>b.forEach((_,j)=>{vb[i][j]=.9*vb[i][j]-.5*gb[i][j];b[j]+=vb[i][j]}))
 }
 return x=>soft(out(inner(x)))
}
const nets=[],layers=[0,3,12]
bank('#clBendHow',['No hidden layer','3 hidden units','12 hidden units'],i=>{
 const net=nets[i]??=network(layers[i]),L=Array.from({length:44},(_,c)=>Array.from({length:44},(_,r)=>largest(net([-1.1+2.2*(c+.5)/44,1.1-2.2*(r+.5)/44]))))
 const [ground,lines]=borders((c,r)=>L[c][r],44,44,156,16,7,7),X=x=>156+308*(x+1.1)/2.2,Y=y=>16+308*(1.1-y)/2.2
 $('#clBendPlot').innerHTML=ground+lines+arms.map(p=>mark(X(p[0]),Y(p[1]),p[2])).join('')
 const wrong=arms.filter(p=>largest(net(p))!==p[2]).length
 $('#clBendRead').innerHTML='<b>'+wrong+' of 90 points are in the wrong region.</b> The network has '+(layers[i]?3*layers[i]+3*(layers[i]+1):9)+' weights and biases.'
},-1)

// 12. Options with values on three criteria, from the decision analysis lesson.
const trips=[['Walk',[1,0,.5]],['Bus',[.75,.5,0]],['Ride',[0,1,1]]]
let twin=0
function choose(cost,time,sure,sharp){
 const sum=cost+time+sure,list=twin?[...trips,['Second, identical bus',trips[1][1]]]:trips
 if(!sum){$('#clPickRows').innerHTML='';$('#clPickRead').textContent='Give at least one criterion some weight.';return}
 const v=list.map(t=>(cost*t[1][0]+time*t[1][1]+sure*t[1][2])/sum),p=soft(v.map(x=>sharp*x)),top=Math.max(...v),best=list.filter((t,i)=>top-v[i]<1e-9).map(t=>t[0])
 $('#clPickRows').innerHTML='<table><tr><th>Option</th><th>Value V</th><th>Probability of being chosen</th></tr>'+list.map((t,i)=>'<tr><td>'+t[0]+'</td><td>'+round(v[i],3)+'</td><td>'+round(100*p[i],1)+'%</td></tr>').join('')+'</table>'
 $('#clPickRead').innerHTML='<b>'+(best.length>1?'Tie for the highest value: ':'Highest value: ')+best.join(' and ')+'.</b> '+(twin?'All buses together are chosen with '+round(100*(p[1]+p[3]),1)+'%.':'The bus is chosen with '+round(100*p[1],1)+'%.')
}
const pickRows=()=>sliders('#clPick',[['Swing points for cost',0,100,1,40],['Swing points for time',0,100,1,35],['Swing points for punctuality',0,100,1,25],['Sharpness of the choice',0,40,1,10]],choose)
bank('#clPickTwin',['Three options','Add an identical bus'],i=>{twin=i;pickRows()})

// 13. Probabilities for three materials, four actions and what each mistake costs.
const acts=['Glass bin','Paper bin','Battery bin','Ask a person']
sliders('#clAct',[['Probability of a battery (%)',0,100,.5,8],['Share of paper in the rest (%)',0,100,1,98],['Cost of asking a person',0,10,.5,2]],(b,share,ask)=>{
 const bat=b/100,paper=(1-bat)*share/100,glass=1-bat-paper,p=[glass,paper,bat]
 const cost=[[0,4,60],[6,0,100],[5,5,0],[ask,ask,ask]],mean3=cost.map(r=>r[0]*p[0]+r[1]*p[1]+r[2]*p[2]),k=mean3.indexOf(Math.min(...mean3))
 $('#clActRows').innerHTML='<table><tr><th>Action</th><th>if glass</th><th>if paper</th><th>if a battery</th><th>Expected cost</th></tr>'+acts.map((a,i)=>'<tr><td>'+(i===k?'<b>'+a+'</b>':a)+'</td>'+cost[i].map(c=>'<td>'+c+'</td>').join('')+'<td>'+round(mean3[i],2)+'</td></tr>').join('')+'</table>'
 $('#clActRead').innerHTML='<b>Lowest expected cost: '+acts[k]+'.</b> Most probable material: '+['glass','paper','a battery'][largest(p)]+', with '+round(100*Math.max(...p),1)+'%.'
})
})();
