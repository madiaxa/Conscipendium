'use strict';
orbitLab(document.getElementById('orbitLab'),'branch-tracer')
;(function(){
 const minus=t=>String(t).replace('-','−')
 // The landscape V(x) = −εx − μx²/2 + x⁴/4 of the flow x′ = ε + μx − x³.
 sliders('#bfWell',[['Parameter μ',-1,4,.1,1],['Bias ε',-2.5,2.5,.1,0]],(mu,bias)=>{
  const V=x=>-bias*x-mu*x*x/2+x**4/4,flow=x=>bias+mu*x-x**3
  const curve=Array.from({length:301},(_,i)=>-3+i/50).map(x=>[x,V(x)])
  // A sign change of the flow marks an equilibrium. From plus to minus it attracts.
  const rests=[]
  for(let i=0;i<6000;i++){
   const a=-3.0005+i/1000,b=a+.001,left=flow(a),right=flow(b)
   if(left*right<0)rests.push([a+.001*left/(left-right),left>0])
  }
  const marks=rests.map(([x,attracts])=>[x,V(x),attracts?'valley':'hill',attracts?'red':'neg'])
  plotChart('#bfWellPlot',[['V(x)',curve,'ink']],[-3,3,-8,8],'state x','height V',marks)
  const valleys=rests.filter(p=>p[1]),hills=rests.filter(p=>!p[1])
  $('#bfWellRead').textContent=(valleys.length===1?'One valley':'Two valleys')+' at x = '+valleys.map(p=>minus(round(p[0],2))).join(' and ')+(hills.length?', with a hill at '+minus(round(hills[0][0],2))+' between them. The past decides which valley holds the state.':'. Every start ends there.')
 })
 // The flip map x → −(1 + μ)x + x³, followed for forty steps.
 sliders('#bfFlip',[['Parameter μ',-.5,.9,.05,.2],['Start x',-.9,.9,.05,.1]],(mu,start)=>{
  const F=x=>-(1+mu)*x+x**3,values=[start]
  for(let i=0;i<40;i++)values.push(F(values[i]))
  plotChart('#bfFlipPlot',[['state after each step',values.map((x,i)=>[i,x]),'red']],[0,40,-1.2,1.2],'step','state x')
  let x=start;for(let i=0;i<4000;i++)x=F(x)
  const pair=[Math.abs(x),-Math.abs(x)],factor=(2*mu-1)**2
  $('#bfFlipRead').textContent=start===0?'The state stays at 0, because it started exactly on the fixed point.':
   mu<0?'The offset changes sign at each step and shrinks to 0. Two steps multiply a small offset by '+round((1+mu)**2,3)+'.':
   mu===0?'The offset changes sign and shrinks very slowly, because the multiplier is exactly −1.':
   'The state settles into a two-cycle, '+round(pair[0],3)+' and '+minus(round(pair[1],3))+'. The formula √μ gives '+round(Math.sqrt(mu),3)+'. Two steps multiply a small error on the cycle by '+round(factor,3)+'.'
 })
})();
