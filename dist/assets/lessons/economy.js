'use strict';
;(function(){
const ink='var(--ink)',red='var(--red)',blue='var(--neg)',line='var(--line)',mut='var(--muted)'
const path=(d,c,w=2,extra='')=>'<path fill="none" stroke="'+c+'" stroke-width="'+w+'" d="M'+d+'" '+extra+'/>',
label=(x,y,t,c=mut,a='middle')=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="16" text-anchor="'+a+'">'+t+'</text>',
dot=(x,y,c)=>'<circle cx="'+x+'" cy="'+y+'" r="4.7" fill="'+c+'"/>',fix=x=>x.toFixed(2)
const offers=[
 ['Bank loan','The bank supplies $8,000 for one year at 5% interest. Luis pledges the oven.','Luis keeps the votes. Lending by itself gives the bank no vote for directors.','The $8,400 is still due. If Luis fails to pay, the bank may be able to sell the pledged oven.'],
 ['Shares in a company','Luis puts in $2,000 and an investor supplies $8,000. Each $100 buys one voting share.','Luis gets 20 votes. The investor gets 80 and can outvote him under majority rule.','No loan payment is due on these shares. The investor could receive no dividend and lose the investment if the business fails.'],
 ['Worker cooperative','Luis and four coworkers each put in $2,000. Each worker-member has one vote.','Luis has one vote out of five. The five members elect the board.','No loan payment is due on these contributions. All five may lose money. Their membership rules tell them how to share any loss.']
]
bank('#ovenOffers',offers.map(o=>o[0]),i=>{
 const [,funding,votes,loss]=offers[i]
 $('#ovenTerms').innerHTML=funding+'<br><b>Who decides?</b> '+votes+'<br><b>No profit this year?</b> '+loss
})
let tax,b
function market(){
 const q0=10/(1+b),q=(10-tax)/(1+b),p=2+q0,s=2+q,d=s+tax
 const x=v=>58+51*v,y=v=>288-19*v
 let g=label(15,24,'Price',ink,'start')+label(568,334,'Loaves',ink)
 for(let i=0;i<=12;i+=2)g+=path('58 '+y(i)+'H568',line,1)+label(39,y(i)+5,i)
 for(let i=0;i<=10;i+=2)g+=label(x(i),311,i)
 let limit=Math.min(10,12/b)
 g+=path('58 43V288H568',mut,1)+'<path fill="'+red+'" opacity=".24" d="M'+x(q)+' '+y(d)+'L'+x(q0)+' '+y(p)+'L'+x(q)+' '+y(s)+'Z"/>'
 g+=path('58 '+y(12)+'L'+x(limit)+' '+y(12-b*limit),blue,3)+path('58 '+y(2)+'L568 '+y(12),red,3)
 for(const price of [d,s])g+=path('58 '+y(price)+'H'+x(q),mut,1,'stroke-dasharray="5 4"')
 g+=path(x(q)+' '+y(d)+'V288',mut,1,'stroke-dasharray="5 4"')+path(x(q)+' '+y(d)+'V'+y(s),ink,4)+dot(x(q0),y(p),mut)+dot(x(q),y(d),blue)+dot(x(q),y(s),red)
 $('#marketPlot').innerHTML=g+label(216,24,'Demand',blue)+label(340,24,'Supply',red)+label(480,24,'Tax gap',ink)
 $('#marketRead').innerHTML='<b>Loaves sold '+fix(q0)+' → '+fix(q)+'</b><br>Buyer pays '+fix(d)+' (up '+fix(d-p)+') · Seller keeps '+fix(s)+' (down '+fix(p-s)+')<br>Town tax revenue '+fix(q*tax)+' · Lost gains from trade '+fix((q0-q)*tax/2)
}
function resetMarket(){
 tax=0;b=1;$('#marketSliders').innerHTML=''
 range($('#marketSliders'),'sliceTax','Tax per loaf ($)',0,8,.25,tax,v=>{tax=v;market()})
 range($('#marketSliders'),'slopeBread','Price drop per extra loaf ($), b',.25,3,.05,b,v=>{b=v;market()});market()
}
$('#marketReset').onclick=resetMarket;resetMarket()
let model=0,seed=106,settings=[[4,40],[120,1,24]]
function simulate(){
 const [m,s,v]=settings[model],mu=m/100,sd=s/100,h=1/12,e=Math.exp(-s*h)
 let z=seed,rand=()=>((z=(Math.imul(z,1664525)+1013904223)>>>0)+.5)/4294967296
 const drift=t=>model?m+(100-m)*Math.exp(-s*t):100*Math.exp(mu*t),mid=t=>model?drift(t):100*Math.exp((mu-sd*sd/2)*t)
 const lines=Array.from({length:12},()=>{
 let a=[100]
 for(let i=0;i<60;i++){
 const u=Math.sqrt(-2*Math.log(rand()))*Math.cos(2*Math.PI*rand()),x=a[i]
 a.push(model?m+(x-m)*e+v*Math.sqrt((1-e*e)/(2*s))*u:x*Math.exp((mu-sd*sd/2)*h+sd*Math.sqrt(h)*u))
 }
 return a
 })
 const time=Array.from({length:61},(_,i)=>i*h),avg=time.map(drift),med=time.map(mid)
 const vals=lines.flat().concat(avg,med),min=Math.min(...vals),max=Math.max(...vals),span=Math.max(10,max-min)
 const lo=Math.floor((min-.04*span)/5)*5,step=Math.ceil((max+.04*span-lo)/5)
 const y=x=>286-(x-lo)*47/step,coords=a=>a.map((u,i)=>(72+i*8.6)+' '+y(u).toFixed(2)).join('L')
 let g=label(72,25,'Index',ink,'start')+label(287,25,'Mean',red)+label(450,25,model?'Median = mean':'Median  – –',ink)
 for(let i=0;i<=5;i++)g+=path('72 '+(286-i*47)+'H588',line,1)+label(61,291-i*47,lo+step*i,mut,'end')+label(72+i*103.2,310,i)
 $('#pathPlot').innerHTML=g+lines.map(a=>path(coords(a),blue,1.7,'opacity=".48"')).join('')+path(coords(avg),red,3)+(model?'':path(coords(med),ink,2,'stroke-dasharray="6 5"'))+label(330,337,'Years',ink)
 $('#pathRead').innerHTML='<b>Year 5</b> · Mean '+fix(avg[60])+' · Median '+fix(med[60])+'<br>Average of 12 endings '+fix(lines.reduce((t,a)=>t+a[60],0)/12)+(model?' · Half-life '+fix(Math.log(2)/s)+' years':' · Average log change '+fix(100*(mu-sd*sd/2))+'% per year')
 $('#pathSeed').textContent='Seed '+seed
}
function controls(){
 $('#pathSettings').innerHTML=''
 const rows=model?[['Target θ',50,160,1],['Speed κ per year',.1,3,.1],['Noise η in index units / √year',0,50,1]]:[['Growth μ per year (%)',-10,20,1],['Volatility σ per √year (%)',0,65,1]]
 rows.forEach(([name,lo,hi,step],i)=>range($('#pathSettings'),'pathParam'+i,name,lo,hi,step,settings[model][i],x=>{settings[model][i]=x;simulate()}))
 simulate()
}
group('#pathMode',i=>{model=i;controls()})
$('#resample').onclick=()=>{seed++;simulate()}
$('#pathReset').onclick=()=>{seed=106;model=0;settings=[[4,40],[120,1,24]];$$('#pathMode button').forEach((a,i)=>{a.classList.toggle('active',i===0);a.setAttribute('aria-pressed',String(i===0))});controls()};controls()
})();
;(()=>{
sliders('#smokeVars',[['Smoke damage per loaf ($)',0,10,.25,4],['Tax per loaf ($)',0,10,.25,0]],(d,t)=>{
 const q=(10-t)/2,opt=(10-d)/2
 $('#smokeRead').innerHTML='Output '+round(q,2)+' · Efficient output '+round(opt,2)+'<br>Buyers’ surplus '+round(q*q/2,2)+' · Sellers’ surplus '+round(q*q/2,2)+'<br>Town tax revenue '+round(q*t,2)+' · Damage '+round(q*d,2)+'<br>Net gains '+round(q*(10-d-q),3)+' · Loss relative to efficient output '+round((q-opt)**2,3)
})
sliders('#lorenzVars',[['Fifth income',4,40,1,10],['Share above 4 given away (%)',0,100,5,0]],(x,p)=>{
 const t=(x-4)*p/100,v=[1+t/4,2+t/4,3+t/4,4+t/4,x-t].sort((a,b)=>a-b)
 const pts=[[0,0]],total=10+x
 let acc=0,diff=0
 v.forEach((z,i)=>{acc+=z;pts.push([20*(i+1),100*acc/total]);v.forEach(y=>diff+=Math.abs(z-y))})
 graph('#lorenzCurve',[['Income',pts,'red'],['Equality',[[0,0],[100,100]],'neg']],[0,100,0,100],'Households (%)','Income (%)')
 $('#lorenzRead').textContent='Sorted incomes '+v.map(a=>round(a,2)).join(', ')+' · Mean '+round(total/5,2)+' · Median '+round(v[2],2)+' · Gini '+round(diff/(10*total),3)
})
})();
