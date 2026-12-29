// Same controls, equations and numerical readouts inside the lessons and the Laboratory.
function orbitValues(r,x,skip,n){
 const a=[]
 for(let i=0;i<skip+n;i++){
  if(i>=skip)a.push(x)
  x=r*x*(1-x)
 }
 return a
}
function orbitRoots(type,m){
 const roots=type===0?[0]:[]
 if(type===1)return m===0?[[0,0]]:[[0,m],[m,-m]]
 if(m>0)roots.push(-Math.sqrt(m),Math.sqrt(m))
 if(m===0&&type===2)roots.push(0)
 return roots.map(x=>[x,type===0?m-3*x*x:-2*x])
}
function orbitLab(box,id){
 const clock=id==='orbit-clock',branch=id==='branch-tracer',diagram=id==='period-window'
 const fields=clock?[['Angle (degrees)',0,360,1,60],['Scale',0.5,1.1,.01,1],['Steps',1,50,1,12]]:
  branch?[['Flow',['Pitchfork','Transcritical','Fold']],['Parameter μ',-1,1,.01,.25]]:
  diagram?[['Rate r',0,4,.000001,3.5],['Seed',0,1,.000001,.213],['Discard',0,5000,1,500],['Sweep width',.001,4,.001,1.5]]:
  [['Rate r',0,4,.000001,4],['Start',0,.99,.000001,.213],['Initial gap',[.001,.000001,1e-9,1e-12]]]
 box.innerHTML='<div class="orbitPlot"><div class="knobs">'+fields.map(([name,lo,hi,step,v])=>'<label>'+name+(Array.isArray(lo)?'<select>'+lo.map((t,i)=>'<option value="'+(branch?i:t)+'">'+t+'</option>').join('')+'</select>':'<input type="number" min="'+lo+'" max="'+hi+'" step="'+step+'" value="'+v+'">')+'</label>').join('')+'</div><div class="orbitGraph"></div><output aria-live="polite"></output><button type="button" class="secondary">Reset experiment</button></div>'
 const inputs=[...box.querySelectorAll('input,select')],out=box.querySelector('output'),graph=box.querySelector('.orbitGraph')
 const fixed=x=>Number(x.toFixed(7))
 function plot(){
  if(inputs.some(x=>x.value===''||!x.validity.valid)){
   out.textContent='Enter a number in the allowed range. Use the arrow keys for smaller steps.'
   graph.replaceChildren();return
  }
  const [r,x,n,width]=inputs.map(i=>+i.value)
  let s='',report='',desc=''
  const line=(d,color='ink',dash=false,w=2)=>{s+='<path d="'+d+'" stroke="var(--'+color+')" fill="none" stroke-width="'+w+'"'+(dash?' stroke-dasharray="6 5"':'')+'/>'}
  const dot=(a,b,c='red',size=4)=>{s+='<circle cx="'+a+'" cy="'+b+'" fill="var(--'+c+')" r="'+size+'"/>'}
  const label=(a,b,val)=>{s+='<text x="'+a+'" y="'+b+'" text-anchor="middle" font-size="16" fill="var(--ink)">'+val+'</text>'}
  const path=(count,p)=>Array.from({length:count},(_,i)=>(i?'L':'M')+p(i).map(a=>a.toFixed(2)).join(' ')).join('')
  if(clock){
   desc='Sampled positions in the plane, starting on the positive horizontal axis'
   line('M45 160H575M310 15V305','muted',false,1)
   const turn=r*Math.PI/180,R=127/Math.max(1,x**n)
   const point=i=>[310+R*x**i*Math.cos(turn*i),160-R*x**i*Math.sin(turn*i)]
   line(path(n+1,point))
   for(let i=0;i<n;i++)dot(...point(i),'ink',3)
   dot(...point(n),'red',6)
   const first=Array.from({length:n},(_,i)=>i+1).find(i=>i*r%360===0&&x===1)
   report='After '+n+' steps, radius '+fixed(x**n)+', angle '+(n*r%360)+'°. '+(first?'First return at step '+first+'.':'No return to the start in this interval.')
  }else if(branch){
   desc='Equilibrium x vertically against parameter μ horizontally. Dashed branches repel.'
   line('M60 150H570M315 15V278','muted',false,1)
   label(60,300,'−1');label(315,300,'μ = 0');label(570,300,'1');label(32,35,'1');label(32,275,'−1')
   const X=a=>315+255*a,Y=a=>150-120*a
   if(r!==2){line('M60 150H315');line('M315 150H570','ink',true)}
   if(r===1){line('M60 270L315 150','ink',true);line('M315 150L570 30')}
   else for(const sign of [-1,1])line(path(121,i=>[X((i/120)**2),Y(sign*i/120)]),'ink',r===2&&sign===-1)
   line('M'+X(x)+' 20V279','red')
   const roots=orbitRoots(r,x)
   for(const [u] of roots)dot(X(x),Y(u),'red',5)
   report=['x′ = μx − x³','x′ = μx − x²','x′ = μ − x²'][r]+'. Solid attracts, dashed repels. '+(roots.map(([u,d])=>'x = '+fixed(u)+' (slope '+fixed(d)+', '+(d<0?'attracting':d>0?'repelling':'inspect nonlinear terms')+')').join(' · ')||'No equilibria.')
  }else{
   const Y=u=>268-244*u
   line('M50 24V268H590','muted',false,1)
   label(24,31,1);label(24,273,0)
   if(diagram){
    desc='Late population fractions vertically against rate r horizontally. The vertical line marks the chosen rate.'
    const lo=Math.max(0,Math.min(4-width,r-width/2))
    let d=''
    for(let j=0;j<=540;j++){
     const a=orbitValues(lo+width*j/540,x,n,72)
     for(const y of new Set(a.map(u=>Math.round(Y(u)))))d+='M'+(50+j)+' '+y+'h1'
    }
    line(d,'ink',false,1.35)
    const at=50+540*(r-lo)/width
    line('M'+at+' 20V270','red',false,1)
    const a=orbitValues(r,x,n,512),tail=a.slice(-12)
    for(const y of tail)dot(at,Y(y),'red',3)
    label(59,300,fixed(lo));label(320,300,'rate r');label(578,300,fixed(lo+width))
    const p=Array.from({length:32},(_,i)=>i+1).find(j=>a.slice(-96).every((y,i)=>Math.abs(y-a[a.length-96+i-j])<1e-6))
    const ly=a.reduce((s,y)=>s+Math.log(Math.abs(r*(1-2*y))),0)/a.length
    report='Last 12 of 512 samples at r = '+r+' (72 shown per column). '+tail.map(fixed).join(' · ')+'. '+(p?'First repeat lag within 0.000001 across 96 pairs is '+p:'No repeat detected through lag 32')+'. Mean log stretch '+(Number.isFinite(ly)?fixed(ly):'−∞')+'.'
   }else{
    desc='Two trajectories over 80 steps. The second is dashed.'
    const a=orbitValues(r,x,0,81),b=orbitValues(r,x+n,0,81)
    for(const series of [a,b])line(path(81,i=>[50+6.75*i,Y(series[i])]),series===a?'ink':'red',series===b)
    label(50,300,0);label(320,300,'step');label(590,300,80)
    const when=a.findIndex((y,i)=>Math.abs(y-b[i])>=.1)
    report=(when<0?'Gap stays below 0.1 for 80 steps.':'Gap first reaches 0.1 at step '+when+'.')+' Absolute gap at steps 5, 10, 20 and 40 respectively is '+[5,10,20,40].map(i=>Math.abs(a[i]-b[i]).toPrecision(3)).join(', ')+'.'
   }
  }
  graph.innerHTML='<svg role="img" aria-label="'+desc+'" viewBox="0 0 620 320">'+s+'</svg>'
  out.textContent=report
 }
 for(const input of inputs)input.oninput=plot
 box.querySelector('button').onclick=()=>{inputs.forEach((a,i)=>{if(a.tagName==='SELECT')a.selectedIndex=0;else a.value=fields[i][4]});plot()}
 plot()
}
