'use strict';
;(function(){
const curve=(pts,c='red',dash='')=>'<path d="'+pts.map(([x,y],i)=>(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)).join('')+'" fill="none" stroke="var(--'+c+')" stroke-width="3"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'
const ring=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="var(--node)" stroke="var(--muted)" stroke-width="2"/>'
const h2=p=>p<=1e-12||p>=1-1e-12?0:-p*Math.log2(p)-(1-p)*Math.log2(1-p)
// Two qubits in the state cos α|00⟩ + sin α(cos β|11⟩ + sin β|01⟩)
sliders('#enSchmidt',[['Angle α in degrees',0,90,1,20],['Angle β in degrees',0,90,5,0]],(a,b)=>{
 a*=Math.PI/180;b*=Math.PI/180
 const s=Math.sin(a),w=[Math.cos(a)**2,(s*Math.sin(b))**2,0,(s*Math.cos(b))**2],C=Math.abs(Math.sin(2*a)*Math.cos(b)),r=Math.sqrt(Math.max(0,1-C*C)),x=2*s*s*Math.sin(b)*Math.cos(b),z=w[0]+w[1]-w[3]
 let g=svgTag(20,28,'Weights','muted')
 w.forEach((v,i)=>{const X=30+66*i,H=170*v;g+='<rect x="'+X+'" y="'+(262-H).toFixed(1)+'" width="44" height="'+H.toFixed(1)+'" fill="var(--red)"/>'+svgSeg(X-6,262,X+50,262,'muted',2)+svgTag(X+22,290,['00','01','10','11'][i],'ink','middle')+svgTag(X+22,252-H,round(v,2),'muted','middle')})
 g+=svgTag(450,28,'Arrow of Ana’s qubit','muted','middle')+ring(450,168,104)+svgTag(450,58,'0','muted','middle')+svgTag(450,298,'1','muted','middle')+svgArrow(450,168,450+104*x,168-104*z,'red',5)+'<circle cx="450" cy="168" r="4" fill="var(--ink)"/>'
 $('#enSchmidtPlot').innerHTML=g
 $('#enSchmidtRead').innerHTML='The entanglement is <b>'+round(h2((1+r)/2),3)+' ebit</b>. The arrow has the length <b>'+round(r,2)+'</b>. The Schmidt weights are '+round((1+r)/2,3)+' and '+round((1-r)/2,3)+'.'
})
// CHSH with three neighboring angles φ and one angle 3φ
const quantum=t=>3*Math.cos(t)-Math.cos(3*t),fold=t=>{t%=2*Math.PI;return 1-2*(t>Math.PI?2*Math.PI-t:t)/Math.PI},local=t=>3*fold(t)-fold(3*t)
sliders('#enBell',[['Angle φ in degrees',0,180,1,20]],d=>{
 const a=[],b=[],t=d*Math.PI/180;for(let i=0;i<=180;i++){a.push([i,quantum(i*Math.PI/180)]);b.push([i,local(i*Math.PI/180)])}
 const S=quantum(t),L=local(t)
 plotChart('#enBellPlot',[['quantum pairs',a,'red'],['local plan',b,'ink'],['',[[0,2],[180,2]],'muted'],['',[],'muted'],['',[[0,-2],[180,-2]],'muted']],[0,180,-3,3],'angle φ in degrees','S',[[d,S,'','red'],[d,L,'','ink']])
 $('#enBellRead').innerHTML='Quantum pairs give S = <b>'+round(Math.abs(S)<5e-4?0:S,2)+'</b>, the local plan <b>'+round(Math.abs(L)<5e-4?0:L,2)+'</b>. With S the game is won in '+round(50+12.5*S,1)+'% of the rounds.'+(Math.abs(S)>2.0005?' The bound 2 for all local plans is broken.':'')
})
// Teleportation of a state with real amplitudes. Angles are measured on the Bloch sphere from |0⟩.
let result=0,angle=60
const bellStates=[['Φ⁺',t=>t,'nothing to do'],['Φ⁻',t=>-t,'apply σz'],['Ψ⁺',t=>180-t,'apply σx'],['Ψ⁻',t=>180+t,'apply σx, then σz']]
function drawTele(){
 const before=bellStates[result][1](angle);let g=''
 ;[['Original',angle],['Ben, before',before],['Ben, after',angle]].forEach(([name,t],i)=>{const x=110+200*i,r=t*Math.PI/180;g+=svgTag(x,30,name,'ink','middle')+ring(x,170,78)+svgTag(x,84,'0','muted','middle')+svgTag(x,270,'1','muted','middle')+svgArrow(x,170,x+78*Math.sin(r),170-78*Math.cos(r),i===1?'ink':'red',5)})
 $('#enTelePlot').innerHTML=g
 const same=Math.abs(((before-angle)%360+360)%360)<1e-9
 $('#enTeleRead').innerHTML='Result '+bellStates[result][0]+', with probability <b>¼</b>. Correction: <b>'+bellStates[result][2]+'</b>.'+(same&&result?' For this state the arrow already points the right way.':'')
}
sliders('#enTele',[['Direction of the original in degrees',0,360,5,60]],t=>{angle=t;drawTele()})
bank('#enTeleBell',bellStates.map(r=>r[0]),i=>{result=i;drawTele()})
// Werner states
sliders('#enWerner',[['Quality p of the pair',0,1,.01,1]],p=>{
 const S=2*Math.SQRT2*p,E=1-3*p
 plotChart('#enWernerPlot',[['CHSH value',[[0,0],[1,2*Math.SQRT2]],'red'],['4 × eigenvalue',[[0,1],[1,-2]],'ink'],['',[[0,2],[1,2]],'muted'],['',[],'muted'],['',[[0,0],[1,0]],'muted']],[0,1,-2,3],'quality p','',[[p,S,'','red'],[p,E,'','ink']])
 $('#enWernerRead').innerHTML='S = <b>'+round(S,2)+'</b>, smallest eigenvalue <b>'+round(Math.abs(E)<5e-4?0:E/4,3)+'</b>. '+(S>2?'The pair is entangled and wins against every local plan.':E<-1e-9?'The pair is still entangled, but it no longer violates the inequality.':'The pair is not entangled.')
})
// Grover search
sliders('#enGrover',[['Qubits n',2,12,1,10],['Steps k',0,60,1,5]],(n,k)=>{
 const N=2**n,t=Math.asin(1/Math.sqrt(N)),f=j=>Math.sin((2*j+1)*t)**2,pts=[];for(let i=0;i<=60;i++)pts.push([i,f(i)])
 let best=0;while(f(best+1)>f(best))best++
 plotChart('#enGroverPlot',[['chance to find it',pts,'red']],[0,60,0,1],'steps','probability',[[k,f(k),'','red']])
 $('#enGroverRead').innerHTML='Among '+commas(N)+' entries, '+k+' step'+(k===1?'':'s')+' give a chance of <b>'+round(100*f(k),1)+'%</b>. '+(k===best?'This is the first maximum.':k<best?'The best value is not reached yet.':'The first maximum is passed.')
})
// Repetition code with majority vote
function fails(n,p){if(p<=0)return 0;let c=0,s=0;for(let k=0;k<=n;k++){if(k>n/2)s+=Math.exp(c+k*Math.log(p)+(n-k)*Math.log(1-p));c+=Math.log((n-k)/(k+1))}return s}
sliders('#enCode',[['Error of one qubit p in percent',0,70,1,10],['Qubits in the code',1,51,2,3]],(p,n)=>{
 const pts=[];for(let i=0;i<=70;i++)pts.push([i,100*fails(n,i/100)])
 const v=100*fails(n,p/100)
 plotChart('#enCodePlot',[['code with '+n,pts,'red'],['one qubit',[[0,0],[70,70]],'ink']],[0,70,0,100],'error of one qubit in percent','error of the code in percent',[[p,v,'','red']])
 $('#enCodeRead').innerHTML='The code fails with a chance of <b>'+(v===0?'0':v<.0001?'less than 0.0001':v<1?round(v,4):round(v,1))+'%</b>, a single qubit with '+p+'%. '+(n===1||p===0?'':p<50?'The code helps.':p===50?'At 50% the code changes nothing.':'The code makes it worse.')
})
practice('#enPractice',[
['A pair is in the state (3|00⟩ + 4|11⟩)/5. How strongly is it entangled?','ebit',.943,.005,'The weights are 9/25 and 16/25. Insert them in Shannon’s formula.','−0.36 log₂ 0.36 − 0.64 log₂ 0.64 = 0.943.'],
['Three pairs of directions enclose 60° and the fourth 180°. What is S = 3 cos φ − cos 3φ?','units',2.5,.01,'cos 180° = −1.','3 × 0.5 + 1 = 2.5, which is above 2 and below 2.83.'],
['A source makes Werner pairs with p = 0.80. What is the largest CHSH value?','units',2.263,.01,'The noise adds nothing to any correlation.','0.80 × 2√2 = 2.26, so the inequality is still violated.'],
['Ana shares 5 ebits with Ben and sends him 5 qubits. How many classical bits can she transmit?','bits',10,.01,'Superdense coding uses one ebit for each qubit.','2 bits for each qubit give 10.'],
['One entry out of 1,000,000 is marked. About how many steps does Grover’s search need?','steps',785,2,'The number is (π/4)√N.','0.785 × 1,000 = 785.'],
['Each qubit of the code with three qubits flips with a chance of 2%. With which chance does the code fail?','percent',.1184,.002,'Use 3p² − 2p³.','3 × 0.0004 − 2 × 0.000008 = 0.001184.']])
})();
