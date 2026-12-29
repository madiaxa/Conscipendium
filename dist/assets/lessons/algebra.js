'use strict';
;(function(){
 const out=(id,msg)=>$('#am'+id).textContent=msg
 const row=(n,f)=>Array.from({length:n+1},(_,i)=>[i,f(i)])
 const lab=(id,rows,draw)=>sliders('#am'+id,rows,draw)
 lab('Budget',[['Budget ($)',0,60,1,30],['Booking fee ($)',0,20,1,5],['Price per mile ($)',0,5,.5,2]],(b,f,m)=>{
  const d=m?(b-f)/m:0
  out('Bound',b<f?'No affordable booking. The fee exceeds the budget.':m===0?'Every distance is affordable under this flat fare.':d===0?'Only zero miles fits.':'Limit '+round(d,2)+' miles (rounded) · '+Math.floor(d)+' whole miles.')
 })
 lab('Lines',[['Second fee ($)',0,15,1,11],['Second rate ($/mile)',0,4,.5,1],['Trip (miles)',0,20,1,14]],(b,m,d)=>{
  graph('#amFare',[['First',row(20,x=>5+2*x),'red'],['Second',row(20,x=>b+m*x),'neg']],[0,20,0,Math.max(48,b+20*m)],'Distance (miles)','Fare ($)')
  const a=5+2*d,c=b+m*d
  let cross=b===5?'Same fares throughout.':'Parallel lines, no meeting.'
  if(m!==2){
   const x=(b-5)/(2-m)
   cross=x>=0&&x<=20?'Equal at '+round(Math.abs(x),2)+' miles.':'No meeting in the service area.'
  }
  out('Compare','At '+d+' miles · first $'+round(a,2)+' · second $'+round(c,2)+'. '+cross)
 })
 const revenue=x=>(12-x)*(20+4*x)
 lab('Cut',[['Price cut ($)',0,10,1,3]],x=>{
  graph('#amReceipts',[],[0,10,0,320],'Price cut ($)','Revenue ($)')
  $('#amReceipts').innerHTML+=row(10,revenue).map(([k,y])=>'<circle cx="'+(66+50.5*k)+'" cy="'+(294-238*y/320)+'" r="'+(x===k?9:5)+'" fill="var(--'+(x===k?'red':'neg')+')"/>').join('')
  out('Income',(20+4*x)+' riders × $'+(12-x)+' = $'+revenue(x)+(x?' · change from previous cut $'+round(revenue(x)-revenue(x-1),0):' · starting price'))
 })
 lab('Years',[['Annual change (%)',-20,20,1,10],['Years elapsed',0,12,1,8]],(p,n)=>{
  const exp=x=>20*(1+p/100)**x
  graph('#amGrowth',[['Add $2',row(12,x=>20+2*x),'neg'],['Percent',row(12,exp),'red']],[0,12,0,Math.max(48,Math.ceil(exp(12)/8)*8)],'Years','Pass price ($)')
  out('Prices','Year '+n+' · fixed increase $'+(20+2*n)+' · percentage rule $'+round(exp(n),2)+'. '+(p>0?'First year at or above $40 is '+Math.ceil(Math.log(2)/Math.log1p(p/100))+'.':'The percentage rule never reaches $40.'))
 })
 const fact=n=>n<2?1:n*fact(n-1)
 // Integer shapes have an exact exponential tail from repeated integration by parts.
 lab('Area',[['Gamma input x',1,5,1,1],['Right edge R',0,12,.5,3]],(x,r)=>{
  const h=t=>t**(x-1)*Math.exp(-t),top=h(x-1)*1.1
  const curve=row(240,i=>h(i/20)).map(([i,y])=>[i/20,y])
  graph('#amDensity',[['Height',curve,'red']],[0,12,0,top],'t','Integrand')
  const points=curve.filter(([t])=>t<=r).map(([t,y])=>(66+505*t/12)+','+(294-238*y/top))
  $('#amDensity').innerHTML+='<polygon points="66,294 '+points.join(' ')+' '+(66+505*r/12)+',294" fill="var(--neg)" opacity=".28"/>'
  const full=fact(x-1),tail=full*Math.exp(-r)*row(x-1,i=>r**i/fact(i)).reduce((v,a)=>v+a[1],0)
  out('AreaRead','Area through '+r+' ≈ '+round(full-tail,5)+' · remaining ≈ '+round(tail,5)+' · total Γ('+x+') = '+full+'. Each curve uses its own vertical scale.')
 })
 // Shift a positive argument up before using the log-Gamma asymptotic series.
 function gamma(x){
  let f=1
  while(x<12){f*=x;x++}
  return Math.exp((x-.5)*Math.log(x)-x+.5*Math.log(2*Math.PI)+1/(12*x)-1/(360*x**3)+1/(1260*x**5))/f
 }
 lab('Wiggle',[['Input x',.25,5,.25,1.25]],x=>{
  const g=gamma(x),alt=g*(1+.2*Math.sin(2*Math.PI*x))
  out('Two','At x · Γ ≈ '+round(g,4)+' · modified ≈ '+round(alt,4)+'. At x + 1 · Γ ≈ '+round(x*g,4)+' · modified ≈ '+round(x*alt,4)+'.')
 })
 lab('Shift',[['Input z',-4,3,.5,-.5]],z=>{
  let t=z,f=1,terms=[]
  while(t<=0){terms.push('('+t+')');f*=t;t++}
  out('ShiftRead',f===0?'Pole at '+z+'. The denominator '+terms.join(' × ')+' contains zero.':'Γ('+z+')'+(terms.length?' = Γ('+t+') / ['+terms.join(' × ')+']':'')+' ≈ '+round(gamma(t)/f,5))
 })
 const readings=[$('#amFourth'),$('#amFifth')]
 for(const el of readings)el.oninput=()=>out('Report','Compare both predictions when ready.')
 $('#amCheck').onclick=()=>{
  const v=readings.map(el=>el.valueAsNumber)
  if(v.some(n=>!Number.isFinite(n)||n<0)){out('Report','Enter two nonnegative readings.');return}
  const a=8.2-v[0],b=5.4-v[1]
  out('Report','Observed 8.2 and 5.4. Residuals '+round(a,3)+' and '+round(b,3)+' (observed minus predicted). '+(Math.max(Math.abs(a),Math.abs(b))<=.5?'Both predictions meet the tolerance. What happens at cycle 6?':'At least one misses by more than 0.5. Compare the successive losses.'))
 }
})();
