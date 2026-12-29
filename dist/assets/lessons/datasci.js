'use strict';

;(()=>{
const T=(x,y,s,c='muted',a='middle',size=14)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+a+'" font-size="'+size+'" fill="var(--'+c+')">'+esc(String(s))+'</text>'
const L=(x1,y1,x2,y2,c='line',w=1,dash='')=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="var(--'+c+')" stroke-width="'+w+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'
const R=(x,y,w,h,c,op=1,stroke='')=>'<rect x="'+x+'" y="'+y+'" width="'+Math.max(0,w)+'" height="'+Math.max(0,h)+'" fill="var(--'+c+')" fill-opacity="'+op+'"'+(stroke?' stroke="var(--'+stroke+')"':'')+'/>'
const C=(x,y,r,fill,stroke='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"'+(stroke?' stroke="'+stroke+'" stroke-width="2"':'')+'/>'
const fmt=(n,d=1)=>Number(n).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}).replace('-','−')
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function gauss(r){let u=0;while(!u)u=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*r())}
const sum=a=>a.reduce((s,x)=>s+x,0),mean=a=>sum(a)/a.length
const sd=a=>{const m=mean(a);return Math.sqrt(sum(a.map(x=>(x-m)**2))/(a.length-1))}
const median=a=>{const s=[...a].sort((x,y)=>x-y),n=s.length;return n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2}
function quartiles(a){const s=[...a].sort((x,y)=>x-y),n=s.length,h=Math.floor(n/2);return [median(s.slice(0,h)),median(s),median(s.slice(n-h))]}

// 1 · Variable types
{
 const cols=['Student ID','Major','Class year','Credits this term','Hours of sleep','Postal code','Satisfaction (1–5)']
 const rows=[['1042','Biology','First','15','7.5','02139','4'],['1187','History','Second','12','6.25','60615','3'],['1203','Computer science','First','16','8.0','94720','5'],['1311','Economics','Third','14','5.5','10027','2'],['1452','Biology','Fourth','9','7.0','48109','4']]
 const kinds=['Numerical · continuous','Numerical · discrete','Categorical · nominal','Categorical · ordinal']
 const answer=[2,2,3,1,0,2,3]
 const why=['An ID is a label. Averaging IDs means nothing.','Majors are groups with no natural order.','Years have an order but are not measured quantities.','Credits are counts, so only whole numbers occur.','Sleep is measured on a continuous scale.','Postal codes are written in digits but are labels.','Ratings are ordered, but the steps between them need not be equal.']
 $('#dsTypeTable').innerHTML='<table><tr>'+cols.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</table>'
 $('#dsTypePicks').innerHTML=cols.map((c,i)=>'<label>'+esc(c)+'<select class="datum" style="width:100%" id="dsType'+i+'"><option value="">Choose…</option>'+kinds.map((k,j)=>'<option value="'+j+'">'+k+'</option>').join('')+'</select></label>').join('')
 $('#dsTypeCheck').onclick=()=>{
  const picks=cols.map((_,i)=>$('#dsType'+i).value)
  if(picks.some(p=>p===''))return $('#dsTypeInfo').textContent='Make a choice for every column first.'
  const right=picks.filter((p,i)=>+p===answer[i]).length
  $('#dsTypeInfo').innerHTML='<b>'+right+' of '+cols.length+' correct.</b><br>'+cols.map((c,i)=>(+picks[i]===answer[i]?'✓ ':'✗ ')+esc(c)+' · '+kinds[answer[i]]+'. '+why[i]).join('<br>')
 }
}

// 2 · Center and spread
{
 const fixed=[28,35,41,44,52,57,63,70,85],X=v=>40+560*v/400
 sliders('#dsCenterControls',[['Tenth household income (thousand $)',0,400,1,60]],v=>{
  const a=[...fixed,v].sort((p,q)=>p-q),m=mean(a),[q1,md,q3]=quartiles(a),iqr=q3-q1,lo=q1-1.5*iqr,hi=q3+1.5*iqr
  const inside=a.filter(x=>x>=lo&&x<=hi),out=a.filter(x=>x<lo||x>hi)
  let g=''
  for(let t=0;t<=400;t+=50)g+=L(X(t),40,X(t),200,'line')+T(X(t),220,t)
  const placed=[]
  const order=[...fixed,v]
  order.forEach((x,i)=>{let lev=0;while(placed.some(([px,pl])=>pl===lev&&Math.abs(px-X(x))<12))lev++;placed.push([X(x),lev]);g+=C(X(x),82-lev*13,6,i===9?'var(--red)':'var(--ink)')})
  g+=T(40,28,'Each dot is one household','muted','start')
  g+=L(X(lo),132,X(lo),178,'muted',1,'4 4')+L(X(hi),132,X(hi),178,'muted',1,'4 4')
  g+=L(X(Math.min(...inside)),155,X(q1),155,'ink',2)+L(X(q3),155,X(Math.max(...inside)),155,'ink',2)
  g+=R(X(q1),138,X(q3)-X(q1),34,'soft',1,'ink')+L(X(md),136,X(md),174,'neg',3)
  out.forEach(x=>{g+=C(X(x),155,5,'var(--paper)','var(--ink)')})
  g+='<path d="M'+X(m)+' 118l-7 -12h14z" fill="var(--red)"/>'+T(X(m),100,'mean','red')
  $('#dsCenterPlot').innerHTML=g
  $('#dsCenterInfo').innerHTML='<b>Mean '+fmt(m)+' · Median '+fmt(md)+'</b><br>Standard deviation '+fmt(sd(a))+' · Q1 '+fmt(q1)+' · Q3 '+fmt(q3)+' · IQR '+fmt(iqr)+'<br>'+(out.length?'Flagged by the 1.5 × IQR rule: '+out.join(', ')+'.':'No value lies beyond the fences.')+(m>q3?' The mean now lies above Q3, so it no longer describes a typical household.':'')
 })
}

// 3 · Histograms
{
 const r=rng(7),n=400
 const sets=[
  ['Adult heights (cm)',()=>170+9*gauss(r),[.5,12,3]],
  ['Waiting times (min)',()=>-8*Math.log(1-r()),[.25,10,2]],
  ['Geyser intervals (min)',()=>r()<.35?55+6*gauss(r):80+6*gauss(r),[.5,15,3]],
  ['Easy exam scores',()=>Math.max(30,100+8*Math.log(1-r())),[.5,12,3]]
 ].map(([name,f,w])=>({name,data:Array.from({length:n},f).map(x=>Math.round(x*10)/10),w}))
 let cur=0
 function draw(width){
  const {name,data}=sets[cur],lo=Math.floor(Math.min(...data)/width)*width,hi=Math.ceil((Math.max(...data)+1e-9)/width)*width
  const k=Math.max(1,Math.round((hi-lo)/width)),counts=Array(k).fill(0)
  data.forEach(x=>counts[Math.min(k-1,Math.floor((x-lo)/width))]++)
  const top=Math.max(...counts),X=v=>50+570*(v-lo)/(hi-lo),Y=c=>250-200*c/top
  let g=''
  for(let i=0;i<=4;i++){const c=Math.round(top*i/4);g+=L(50,Y(c),620,Y(c))+T(44,Y(c)+5,c,'muted','end')}
  counts.forEach((c,i)=>{g+=R(X(lo+i*width)+.5,Y(c),X(lo+(i+1)*width)-X(lo+i*width)-1,250-Y(c),'neg',.55)})
  for(let i=0;i<=5;i++){const v=lo+(hi-lo)*i/5;g+=T(X(v),272,fmt(v,v%1?1:0))}
  const m=mean(data),md=median(data)
  g+=L(X(m),40,X(m),250,'red',2.5)+L(X(md),40,X(md),250,'ink',2,'6 4')
  g+=T(X(m)+(m>=md?6:-6),34,'mean','red',m>=md?'start':'end')+T(X(md)+(m>=md?-6:6),34,'median','ink',m>=md?'end':'start')
  g+=T(50,288,name,'ink','start')
  $('#dsHistPlot').innerHTML=g
  const gap=(m-md)/sd(data)
  $('#dsHistInfo').innerHTML='<b>'+k+' bins of width '+fmt(width,2)+'</b><br>Mean '+fmt(m)+' · Median '+fmt(md)+' · Standard deviation '+fmt(sd(data))+'<br>'+(Math.abs(gap)<.05?'Mean and median almost agree. The shape is roughly symmetric.':gap>0?'The mean exceeds the median. Expect a long right tail.':'The mean is below the median. Expect a long left tail.')+(cur===2?' Look for two peaks, which a single mean hides.':'')
 }
 bank('#dsHistSets',sets.map(s=>s.name),i=>{cur=i;const [a,b,c]=sets[i].w;sliders('#dsHistControls',[['Bin width',a,b,a,c]],draw)})
}

// 4 · Base rates
{
 sliders('#dsBayesControls',[['Prevalence (%)',.1,50,.1,1],['Sensitivity (%)',50,100,.5,90],['Specificity (%)',50,99.9,.1,91]],(p,se,sp)=>{
  p/=100;se/=100;sp/=100
  const sick=Math.round(1000*p),tp=Math.round(sick*se),fp=Math.round((1000-sick)*(1-sp))
  let g='',i=0
  const cell=(c,op)=>{const x=20+12*(i%50),y=8+12*Math.floor(i/50);i++;return R(x,y,10,10,c,op)}
  for(let k=0;k<sick;k++)g+=k<tp?cell('red',1):cell('neg',1)
  for(let k=0;k<1000-sick;k++)g+=k<fp?cell('red',.33):cell('line',1)
  $('#dsBayesPlot').innerHTML=g
  const N=10000,S=N*p,TP=S*se,FP=(N-S)*(1-sp),TN=(N-S)*sp,FN=S-TP
  $('#dsBayesInfo').innerHTML='<b>P(condition | positive test) = '+fmt(100*TP/(TP+FP))+'%</b><br>Out of 10,000 people, '+fmt(S,0)+' have the condition and '+fmt(TP,0)+' of them test positive. Of the '+fmt(N-S,0)+' without it, '+fmt(FP,0)+' also test positive.<br>P(no condition | negative test) = '+fmt(100*TN/(TN+FN))+'%.'
 })
}

// 5 · Sampling distribution
{
 const r=rng(11),draws=()=>-10*Math.log(1-r())
 let n=5,means=[]
 function simulate(){means=Array.from({length:1000},()=>{let s=0;for(let i=0;i<n;i++)s+=draws();return s/n})}
 function draw(){
  const se=10/Math.sqrt(n),lo=Math.max(0,10-4.5*se),hi=10+4.5*se,k=30,w=(hi-lo)/k,counts=Array(k).fill(0)
  means.forEach(x=>{const j=Math.floor((x-lo)/w);if(j>=0&&j<k)counts[j]++})
  const top=Math.max(...counts,1000*w*.3989/se)*1.05,X=v=>250+370*(v-lo)/(hi-lo),Y=c=>250-200*c/top
  let g=T(110,28,'Population','ink')+T(435,28,'1,000 sample means, n = '+n,'ink')
  let path='M20 250'
  for(let v=0;v<=50;v+=1)path+='L'+(20+3.6*v)+' '+(250-180*Math.exp(-v/10))
  g+='<path d="'+path+'L200 250Z" fill="var(--neg)" fill-opacity=".25" stroke="var(--neg)" stroke-width="2"/>'+L(20,250,200,250,'muted')
  for(let v=0;v<=50;v+=10)g+=T(20+3.6*v,270,v)
  g+=L(56,62,56,250,'red',2)+T(60,76,'μ = 10','red','start')
  counts.forEach((c,i)=>{g+=R(X(lo+i*w)+.5,Y(c),X(lo+(i+1)*w)-X(lo+i*w)-1,250-Y(c),'neg',.55)})
  let curve=''
  for(let j=0;j<=120;j++){const v=lo+(hi-lo)*j/120,d=Math.exp(-(((v-10)/se)**2)/2)/(se*Math.sqrt(2*Math.PI));curve+=(j?'L':'M')+X(v).toFixed(1)+' '+Y(1000*w*d).toFixed(1)}
  g+='<path d="'+curve+'" fill="none" stroke="var(--ink)" stroke-width="2" stroke-dasharray="6 4"/>'+L(250,250,620,250,'muted')
  for(let i=0;i<=4;i++){const v=lo+(hi-lo)*i/4;g+=T(X(v),270,fmt(v,1))}
  $('#dsCltPlot').innerHTML=g
  const inside=means.filter(x=>Math.abs(x-10)<=1.96*se).length
  $('#dsCltInfo').innerHTML='<b>Mean of the sample means '+fmt(mean(means),2)+' · their standard deviation '+fmt(sd(means),2)+'</b><br>Theory: σ/√n = 10/√'+n+' = '+fmt(se,2)+'. '+fmt(inside/10)+'% of the means fall within 1.96 standard errors of 10, compared with 95% for a normal curve.'
 }
 sliders('#dsCltControls',[['Sample size n',1,100,1,5]],v=>{n=v;simulate();draw()})
 $('#dsCltDraw').onclick=()=>{simulate();draw()}
}

// 6 · Confidence intervals
{
 const r=rng(23),z=[1.2816,1.6449,1.96,2.5758],names=['80%','90%','95%','99%']
 let level=2,n=25,u=[]
 const fresh=()=>{u=Array.from({length:100},()=>gauss(r))}
 fresh()
 function draw(){
  const se=10/Math.sqrt(n),h=z[level]*se,X=v=>40+560*(Math.min(80,Math.max(20,v))-20)/60
  let g='',miss=0
  for(let t=20;t<=80;t+=10)g+=L(X(t),10,X(t),300)+T(X(t),320,t)
  u.forEach((e,i)=>{const m=50+e*se,y=12+2.86*i,hit=Math.abs(m-50)<=h;if(!hit)miss++;g+=L(X(m-h),y,X(m+h),y,hit?'neg':'red',hit?1.5:2.5)+C(X(m),y,1.6,hit?'var(--neg)':'var(--red)')})
  g+=L(X(50),6,X(50),302,'ink',2)
  $('#dsCiPlot').innerHTML=g
  $('#dsCiInfo').innerHTML='<b>'+(100-miss)+' of 100 intervals contain μ = 50</b><br>'+names[level]+' intervals with n = '+n+' have half-width '+fmt(z[level],2)+' × 10/√'+n+' = '+fmt(h,2)+'. In the long run '+names[level]+' of them capture μ.'
 }
 bank('#dsCiLevels',names.map(s=>s+' confidence'),i=>{level=i;draw()},2)
 sliders('#dsCiControls',[['Sample size n',5,100,1,25]],v=>{n=v;draw()})
 $('#dsCiDraw').onclick=()=>{fresh();draw()}
}

// 7 · Permutation test
{
 const a=[14,17,12,19,16,15,18,13,20,16,17,15],b=[12,14,11,15,13,16,10,14,12,15,13,11],all=[...a,...b]
 const obs=mean(a)-mean(b),tally=new Map()
 let total=0,last=null
 $('#dsPermData').innerHTML='<table><tr><th>Group</th><th>Puzzles solved</th><th>Mean</th></tr><tr><td>8 hours</td><td>'+a.join(', ')+'</td><td>'+fmt(mean(a))+'</td></tr><tr><td>5 hours</td><td>'+b.join(', ')+'</td><td>'+fmt(mean(b))+'</td></tr></table>'
 function shuffle(){
  const s=[...all]
  for(let i=s.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[s[i],s[j]]=[s[j],s[i]]}
  const d=mean(s.slice(0,12))-mean(s.slice(12)),k=Math.round(d*12)
  tally.set(k,(tally.get(k)||0)+1);total++;last=d
 }
 function draw(){
  const X=v=>40+560*(v+4)/8,top=Math.max(1,...tally.values()),Y=c=>220-180*c/top
  let g=''
  for(let t=-4;t<=4;t++)g+=L(X(t),30,X(t),220)+T(X(t),242,t)
  for(const [k,c] of tally){const d=k/12;g+=R(X(d)-2.6,Y(c),5.2,220-Y(c),Math.abs(d)>=obs-1e-9?'red':'neg',.75)}
  g+=L(X(obs),24,X(obs),222,'red',2)+L(X(-obs),24,X(-obs),222,'red',1.5,'5 4')+T(X(obs),18,'observed '+fmt(obs),'red')
  g+=T(320,264,'Difference in means after shuffling (8-hour group minus 5-hour group)','ink')
  $('#dsPermPlot').innerHTML=g
  const extreme=[...tally].filter(([k])=>Math.abs(k/12)>=obs-1e-9).reduce((s,[,c])=>s+c,0)
  $('#dsPermInfo').innerHTML=total?'<b>'+total.toLocaleString('en-US')+' shuffles · '+extreme+' at least as extreme as ±'+fmt(obs)+'</b><br>Estimated two-sided p-value '+fmt(extreme/total,4)+'.'+(last!==null?' Last shuffle gave a difference of '+fmt(last,2)+'.':''):'<b>Observed difference '+fmt(obs)+' puzzles.</b><br>Shuffle the labels to see what differences chance alone produces.'
 }
 $('#dsPermOne').onclick=()=>{shuffle();draw()}
 $('#dsPermMany').onclick=()=>{for(let i=0;i<1000;i++)shuffle();draw()}
 $('#dsPermReset').onclick=()=>{tally.clear();total=0;last=null;draw()}
 draw()
}

// 8 · Least squares
{
 const base=[[1,55],[2,58],[2,62],[3,60],[4,68],[4,64],[5,71],[6,74],[6,79],[7,77],[8,85],[9,88]]
 let pts=base,b0=50,b1=3
 const X=v=>60+550*v/15,Y=v=>290-260*(v-30)/70
 function fit(p){const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),mx=mean(xs),my=mean(ys),sx=sd(xs),sy=sd(ys),r=sum(p.map(([x,y])=>(x-mx)*(y-my)))/((p.length-1)*sx*sy),s=r*sy/sx;return {r,b1:s,b0:my-s*mx}}
 const sse=(p,a,b)=>sum(p.map(([x,y])=>(y-a-b*x)**2))
 function draw(){
  const best=fit(pts),mine=sse(pts,b0,b1),opt=sse(pts,best.b0,best.b1)
  let g=''
  for(let t=0;t<=15;t+=3)g+=L(X(t),30,X(t),290)+T(X(t),310,t)
  for(let t=30;t<=100;t+=10)g+=L(60,Y(t),610,Y(t))+T(52,Y(t)+5,t,'muted','end')
  g+=T(335,328,'Hours studied','ink')+T(60,18,'Exam score','ink','start')
  const clipY=v=>Y(Math.min(100,Math.max(30,v)))
  const seg=(a,b)=>{let lo=0,hi=15;if(Math.abs(b)<1e-9){if(a<30||a>100)return null}else{const p=(30-a)/b,q=(100-a)/b;lo=Math.max(lo,Math.min(p,q));hi=Math.min(hi,Math.max(p,q))}return lo<hi?[X(lo),Y(a+b*lo),X(hi),Y(a+b*hi)]:null}
  const sb=seg(best.b0,best.b1),sm=seg(b0,b1)
  if(sb)g+=L(...sb,'muted',1.5,'6 5')
  pts.forEach(([x,y])=>{g+=L(X(x),Y(y),X(x),clipY(b0+b1*x),'red',1.5)})
  if(sm)g+='<line x1="'+sm[0]+'" y1="'+sm[1]+'" x2="'+sm[2]+'" y2="'+sm[3]+'" stroke="var(--neg)" stroke-width="3"/>'
  pts.forEach(([x,y],i)=>{g+=C(X(x),Y(y),5.5,i>=base.length?'var(--red)':'var(--ink)')})
  $('#dsFitPlot').innerHTML=g
  $('#dsFitInfo').innerHTML='<b>Your line ŷ = '+fmt(b0)+' + '+fmt(b1,2)+'x · sum of squared residuals '+fmt(mine,0)+'</b><br>Least squares (dashed) ŷ = '+fmt(best.b0)+' + '+fmt(best.b1,2)+'x · sum '+fmt(opt,0)+'<br>r = '+fmt(best.r,3)+' · R² = '+fmt(best.r**2,3)+(mine-opt<.5?' · You have found the minimum.':' · Your line is '+fmt(mine-opt,0)+' worse.')
 }
 bank('#dsFitSets',['Original data','Add a high-leverage point'],i=>{pts=i?[...base,[14,50]]:base;draw()})
 sliders('#dsFitControls',[['Intercept b₀',20,100,.1,50],['Slope b₁',-5,10,.01,3]],(a,b)=>{b0=a;b1=b;draw()})
 $('#dsFitSnap').onclick=()=>{const f=fit(pts);[f.b0,f.b1].forEach((v,i)=>{const s=$('#dsFitControlsParam'+i);s.value=v;s.oninput()})}
}

// 9 · Overfitting
{
 const r=rng(3),f=x=>Math.sin(3*x)
 const xs=Array.from({length:20},(_,i)=>-1+2*i/19),ys=xs.map(x=>f(x)+.25*gauss(r))
 const testIdx=new Set([1,4,8,11,15,18]),train=[],test=[]
 xs.forEach((x,i)=>(testIdx.has(i)?test:train).push([x,ys[i]]))
 function polyfit(p,d){
  const m=d+1,A=Array.from({length:m},()=>Array(m+1).fill(0))
  for(const [x,y] of p)for(let i=0;i<m;i++){for(let j=0;j<m;j++)A[i][j]+=x**(i+j);A[i][m]+=y*x**i}
  for(let c=0;c<m;c++){
   let piv=c;for(let i=c+1;i<m;i++)if(Math.abs(A[i][c])>Math.abs(A[piv][c]))piv=i
   ;[A[c],A[piv]]=[A[piv],A[c]]
   for(let i=0;i<m;i++)if(i!==c){const k=A[i][c]/A[c][c];for(let j=c;j<=m;j++)A[i][j]-=k*A[c][j]}
  }
  return A.map((row,i)=>row[m]/row[i])
 }
 const ev=(co,x)=>co.reduce((s,c,i)=>s+c*x**i,0),mse=(co,p)=>mean(p.map(([x,y])=>(y-ev(co,x))**2))
 const fits=Array.from({length:10},(_,d)=>{const co=polyfit(train,d);return {co,tr:mse(co,train),te:mse(co,test)}})
 sliders('#dsPolyControls',[['Polynomial degree',0,9,1,1]],d=>{
  const X=x=>20+340*(x+1)/2,Y=y=>150-55*y,clip=v=>Math.max(14,Math.min(270,v))
  let g=L(20,150,360,150)
  let path='',true_=''
  for(let j=0;j<=200;j++){const x=-1+2*j/200;path+=(j?'L':'M')+X(x).toFixed(1)+' '+clip(Y(ev(fits[d].co,x))).toFixed(1);true_+=(j?'L':'M')+X(x).toFixed(1)+' '+Y(f(x)).toFixed(1)}
  g+='<path d="'+true_+'" fill="none" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="3 4"/><path d="'+path+'" fill="none" stroke="var(--red)" stroke-width="3"/>'
  train.forEach(([x,y])=>{g+=C(X(x),Y(y),5,'var(--ink)')})
  test.forEach(([x,y])=>{g+=C(X(x),Y(y),5,'var(--paper)','var(--neg)')})
  const lx=k=>420+20*k,lg=v=>Math.log10(Math.max(v,1e-3)),ly=v=>Math.max(30,Math.min(262,262-58*(lg(v)+3)))
  for(let e=-3;e<=1;e++)g+=L(420,262-58*(e+3),600,262-58*(e+3))+T(414,266-58*(e+3),['0.001','0.01','0.1','1','10'][e+3],'muted','end',12)
  for(let k=0;k<=9;k++)g+=T(lx(k),282,k,'muted','middle',12)
  g+='<polyline points="'+fits.map((o,k)=>lx(k)+','+ly(o.tr)).join(' ')+'" fill="none" stroke="var(--ink)" stroke-width="2"/><polyline points="'+fits.map((o,k)=>lx(k)+','+ly(o.te)).join(' ')+'" fill="none" stroke="var(--neg)" stroke-width="2" stroke-dasharray="6 4"/>'
  g+=C(lx(d),ly(fits[d].tr),5,'var(--ink)')+C(lx(d),ly(fits[d].te),5,'var(--paper)','var(--neg)')
  g+=T(510,12,'Mean squared error by degree','ink')+T(510,298,'Degree','ink','middle',12)
  $('#dsPolyPlot').innerHTML=g
  const bestD=fits.reduce((b,o,k)=>o.te<fits[b].te?k:b,0)
  $('#dsPolyInfo').innerHTML='<b>Degree '+d+' · training error '+fmt(fits[d].tr,3)+' · test error '+fmt(fits[d].te,3)+'</b><br>The noise added to every point has variance 0.0625, so no model can expect a test error much below that. The lowest test error here occurs at degree '+bestD+'.'
 })
}

practice('#dsQuiz',[
 ['Find the sample standard deviation of 2, 4, 4, 5 and 10.','units',3,.01,'The mean is 5. Divide the sum of squared deviations by n − 1.','The squared deviations are 9, 1, 1, 0 and 25. Their sum, 36, divided by 4 is 9, and √9 = 3.'],
 ['An exam has mean 70 and standard deviation 8. What is the z-score of a score of 82?','standard deviations',1.5,.001,'Subtract the mean, then divide by the standard deviation.','(82 − 70) / 8 = 1.5.'],
 ['A condition affects 2% of people. A test has 95% sensitivity and 90% specificity. What percent of people who test positive have the condition?','percent',16.24,.3,'Count 10,000 people and split them twice.','200 have it and 190 test positive. Of the 9,800 without it, 980 test positive. 190 / 1,170 ≈ 16.2%.'],
 ['A population has standard deviation 12. What is the standard error of the mean for samples of size 36?','units',2,.001,'Divide σ by the square root of n.','12 / √36 = 12 / 6 = 2.'],
 ['A sample mean is 50 with standard error 2. Using 1.96, what is the upper end of the 95% confidence interval?','units',53.92,.02,'Add the critical value times the standard error.','50 + 1.96 × 2 = 53.92.'],
 ['Two variables have correlation r = −0.6. What percent of the variance in y does the least squares line explain?','percent',36,.01,'Square r.','(−0.6)² = 0.36, so 36%. The sign does not matter.'],
 ['The line ŷ = 20 + 3x was fitted to data. A point has x = 5 and y = 38. What is its residual?','points',3,.001,'Residual = observed − predicted.','The prediction is 35, so the residual is 38 − 35 = 3.'],
 ['A classifier has 40 true positives, 10 false positives, 20 false negatives and 130 true negatives. What is its recall in percent?','percent',66.67,.1,'Recall divides true positives by all actual positives.','40 / (40 + 20) ≈ 66.7%. Its precision is 40 / 50 = 80%.']
])
})();

