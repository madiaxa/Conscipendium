'use strict';
;(function(){
const line=(a,b,n,f)=>Array.from({length:n+1},(_,i)=>{const x=a+(b-a)*i/n;return [x,f(x)]})
const halfs=x=>{const d=Math.round(2*x),s=d<0?'−':'',a=Math.abs(d);return a%2?s+a+'/2':s+a/2}
const fact=n=>{let f=1;for(let i=2;i<=n;i++)f*=i;return f}
// The rungs of one ladder
sliders('#qsVec',[['j',.5,6,.5,1],['Rung, counted from the top',1,13,1,1]],(j,k)=>{
 const n=Math.round(2*j+1),r=Math.min(k,n)-1,L=Math.sqrt(j*(j+1)),s=150/L,X=v=>200+s*v,Y=v=>180-s*v
 let g='<path d="M200 '+(180-150)+'A150 150 0 0 1 200 '+(180+150)+'" fill="none" stroke="var(--line)" stroke-width="2"/>'+svgSeg(200,16,200,344,'muted',1.5)+svgTag(210,30,'z','muted')
 for(let i=0;i<n;i++){const m=j-i,on=i===r,x=Math.sqrt(Math.max(0,L*L-m*m));g+=svgSeg(196,Y(m),204,Y(m),'ink',2)+(on?svgSeg(X(x),Y(m),200,Y(m),'red',1.5,'5 5')+svgArrow(200,180,X(x),Y(m),'red',5):svgArrow(200,180,X(x),Y(m),'muted',2));if(on||n<8)g+=svgTag(188,Y(m)+6,halfs(m),on?'red':'muted','end')}
 g+=svgTag(400,60,'length '+round(L,3)+' ħ','ink')+svgTag(400,92,'z part '+halfs(j-r)+' ħ','red')
 $('#qsVecPlot').innerHTML=g
 const m=j-r
 $('#qsVecRead').innerHTML='For j = '+halfs(j)+' there are <b>'+n+' rungs</b>. The rung m = '+halfs(m)+' stands at <b>'+round(Math.acos(m/L)*180/Math.PI,1)+'°</b> to the axis. The top rung stands at '+round(Math.acos(j/L)*180/Math.PI,1)+'°.'
})
// Spherical harmonics, squared
const legendre=(l,m,x)=>{let p=1;const s=Math.sqrt(1-x*x);for(let i=1;i<=m;i++)p*=-(2*i-1)*s;if(l===m)return p;let q=x*(2*m+1)*p;for(let k=m+2;k<=l;k++)[p,q]=[q,((2*k-1)*x*q-(k+m-1)*p)/(k-m)];return q}
const sphere=(l,m,t)=>(2*l+1)/4/Math.PI*fact(l-m)/fact(l+m)*legendre(l,m,Math.cos(t))**2
sliders('#qsHar',[['Quantum number l',0,8,1,4],['Quantum number m',0,8,1,0]],(l,mm)=>{
 const m=Math.min(l,mm);let top=0,best=0;for(let i=0;i<=180;i++){const v=sphere(l,m,i*Math.PI/360);if(v>top+1e-12){top=v;best=i/2}}
 let d='';for(let i=0;i<=720;i++){const t=i*Math.PI/360,r=150*sphere(l,m,t)/top;d+=(i?'L':'M')+(310+r*Math.sin(t)).toFixed(1)+' '+(180-r*Math.cos(t)).toFixed(1)}
 $('#qsHarPlot').innerHTML='<circle cx="310" cy="180" r="150" fill="none" stroke="var(--line)" stroke-width="1.5"/>'+svgSeg(310,14,310,346,'muted',1.5,'6 5')+svgTag(322,28,'axis','muted')+'<path d="'+d+'Z" fill="var(--node)" stroke="var(--red)" stroke-width="3"/>'
 let eq=0;for(let i=0;i<600;i++){const t=Math.PI/3+Math.PI/3*(i+.5)/600;eq+=2*Math.PI*Math.sin(t)*sphere(l,m,t)*Math.PI/1800}
 $('#qsHarRead').innerHTML=(mm>l?'m cannot exceed l, so m = '+l+' is shown. ':'')+'<b>l = '+l+', m = '+m+'.</b> '+(l===0?'All directions are equally likely.':'The likeliest direction is '+round(best,0)+'° from the axis.')+' With probability '+round(100*eq,0)+'% the particle is found within 30° of the equator. Even spread would give 50%.'
})
// Turn one beam
sliders('#qsTurn',[['Turn (°)',0,1080,10,0]],a=>{
 const f=s=>a=>(1+Math.cos(s*a*Math.PI/180))/2
 plotChart('#qsTurnPlot',[['spin 1/2',line(0,1080,360,f(.5)),'red'],['spin 1',line(0,1080,360,f(1)),'neg']],[0,1080,0,1],'turn (degrees)','brightness',[[a,f(.5)(a),'','red']])
 const c=Math.cos(a*Math.PI/360)
 $('#qsTurnRead').innerHTML='Spin 1/2, m = 1/2: brightness <b>'+round(f(.5)(a),2)+'</b>. '+(a%720===0?'The turned state equals the original one.':a%720===360?'After a full turn the state has the opposite sign, and the two halves cancel.':'The turned half has a phase of '+round(-a/2,0)+'° against the other.')+' For spin 1 with m = 1 the brightness is '+round(f(1)(a),2)+'.'
})
// Clebsch–Gordan coefficients by Racah's formula
const cg=(a,x,b,y,J)=>{const M=x+y;if(Math.abs(M)>J+1e-9||J>a+b||J<Math.abs(a-b))return 0
 const F=v=>fact(Math.round(v)),pre=Math.sqrt((2*J+1)*F(J+a-b)*F(J-a+b)*F(a+b-J)/F(a+b+J+1)*F(J+M)*F(J-M)*F(a-x)*F(a+x)*F(b-y)*F(b+y));let s=0
 for(let k=0;k<20;k++){const v=[k,a+b-J-k,a-x-k,b+y-k,J-b+x+k,J-a-y+k];if(v.every(q=>q>-1e-9))s+=(k%2?-1:1)/v.reduce((t,q)=>t*F(q),1)}
 return pre*s}
const fraction=v=>{for(let q=1;q<2000;q++){const p=v*q;if(Math.abs(p-Math.round(p))<1e-7)return Math.round(p)===0?'0':q===1?String(Math.round(p)):Math.round(p)+'/'+q}return round(v,4)}
sliders('#qsAdd',[['j₁',.5,2,.5,1],['j₂',.5,2,.5,.5],['Steps of total m below the top',0,8,1,1]],(a,b,k)=>{
 const top=a+b,step=Math.min(k,Math.round(2*top)),M=top-step,js=[],rows=[]
 for(let j=top;j>=Math.abs(a-b)-1e-9;j--)js.push(j)
 for(let x=a;x>=-a-1e-9;x--)if(Math.abs(M-x)<=b+1e-9)rows.push([x,M-x])
 const now=js.filter(j=>j>=Math.abs(M)-1e-9)
 $('#qsAddRead').innerHTML='The total j can be <b>'+js.map(halfs).join(', ')+'</b>. The states count '+js.map(j=>Math.round(2*j+1)).join(' + ')+' = '+Math.round((2*a+1)*(2*b+1))+'. The table shows total m = '+halfs(M)+', where '+now.length+(now.length===1?' state exists.':' states exist.')
 $('#qsAddTable').innerHTML='<table><tr><th>m₁, m₂</th>'+now.map(j=>'<th>j = '+halfs(j)+'</th>').join('')+'</tr>'+rows.map(([x,y])=>'<tr><td>'+halfs(x)+', '+halfs(y)+'</td>'+now.map(j=>{const c=cg(a,x,b,y,j),f=fraction(c*c);return '<td>'+(f==='0'?'0':(c<0?'−':'')+(f==='1'?'1':'√('+f+')'))+'</td>'}).join('')+'</tr>').join('')+'</table>'
})
// Radial waves of hydrogen, lengths in Bohr radii
const radial=(n,l)=>{const c=[1];for(let k=0;k<n-l-1;k++)c.push(c[k]*2*((k+l+1)/n-1)/((k+1)*(k+2*l+2)));const f=r=>r**(l+1)*Math.exp(-r/n)*c.reduceRight((s,v)=>s*r+v,0);let N=0;const end=4*n*n+20*n,h=end/4000;for(let i=1;i<4000;i++)N+=h*f(i*h)**2;return r=>f(r)**2/N}
sliders('#qsHyd',[['Quantum number n',1,6,1,2],['Quantum number l',0,5,1,0]],(n,ll)=>{
 const l=Math.min(ll,n-1),u=radial(n,l),end=n===1?8:Math.ceil((2.1*n*n+4*n)/4)*4,pts=line(0,end,600,u),mean=(3*n*n-l*(l+1))/2;let top=0,at=0;pts.forEach(([x,y])=>{if(y>top){top=y;at=x}})
 plotChart('#qsHydPlot',[['n = '+n+', l = '+l,pts,'red']],[0,end,0,Math.ceil(top*22)/20],'distance (Bohr radii)','per Bohr radius',[[mean,u(mean),'mean','ink']])
 $('#qsHydRead').innerHTML=(ll>l?'l must be below n, so l = '+l+' is shown. ':'')+'Energy <b>'+round(-13.6057/n/n,2)+' eV</b>, with '+2*n*n+' states at this level. The average distance is '+round(mean,1)+' Bohr radii, the likeliest '+round(at,1)+'. The wave has '+(n-l-1)+(n-l-1===1?' zero':' zeros')+' on the way out.'
})
// Zeeman effect of 2p. Energies in millionths of an electron volt.
const split=45.28,mu=57.88
const six=B=>{const c=2*split/3,z=mu*B,two=(p,q)=>{const o=c/Math.SQRT2,s=(p+q)/2,d=Math.sqrt((p-q)**2/4+o*o);return [s+d,s-d]},u=two(z,-c/2),v=two(-c/2,-z);return [c/2+2*z,u[0],v[0],c/2-2*z,u[1],v[1]]}
sliders('#qsZee',[['Magnetic field (tesla)',0,3,.02,.1]],B=>{
 const E=six(B),X=b=>80+500*b/3,Y=e=>165-e*.33
 let g=[0,1,2,3].map(b=>svgSeg(X(b),34,X(b),296,'line',1)+svgTag(X(b),318,b,'muted','middle')).join('')+[-300,0,300].map(e=>svgSeg(80,Y(e),580,Y(e),'line',1)+svgTag(70,Y(e)+6,e<0?'−300':e,'muted','end')).join('')
 for(let i=0;i<6;i++)g+='<path d="M'+line(0,3,60,b=>six(b)[i]).map(([b,e])=>X(b).toFixed(1)+' '+Y(e).toFixed(1)).join('L')+'" fill="none" stroke="var(--'+(i<4?'red':'neg')+')" stroke-width="2.6"'+(i<4?'':' stroke-dasharray="9 5"')+'/>'
 g+=svgSeg(X(B),34,X(B),296,'ink',2)+E.map(e=>'<circle cx="'+X(B).toFixed(1)+'" cy="'+Y(e).toFixed(1)+'" r="5" fill="var(--ink)"/>').join('')+svgTag(80,23,'energy (µeV)','muted')
 $('#qsZeePlot').innerHTML=g
 const weak=(E[1]-E[2])/(mu*B||1)
 $('#qsZeeRead').innerHTML=B===0?'<b>No field.</b> Four states with j = 3/2 lie 45.3 µeV above two with j = 1/2.':'The magnetic energy μB × B is '+round(mu*B,1)+' µeV, against 45.3 µeV of fine structure. The two middle states of j = 3/2 are '+round(weak,2)+' × μB × B apart. The weak-field rule gives 1.33 and the strong-field rule 1. <b>'+(mu*B<.25*split?'The fine structure still rules.':mu*B<3*split?'Neither side rules.':'The field rules.')+'</b>'
})
practice('#qsPractice',[
['How long is the angular momentum vector for l = 3?','units of ħ',3.464,.005,'Take √(l(l + 1)).','√12 ≈ 3.464.'],
['Two particles have j₁ = 2 and j₂ = 3/2. How many different values can the total j have?','values',4,.01,'The total runs in whole steps from 1/2 to 7/2.','1/2, 3/2, 5/2 and 7/2. They hold 2 + 4 + 6 + 8 = 20 states, which is 5 × 4.'],
['Hydrogen falls from n = 3 to n = 2. What is the energy of the light?','eV',1.89,.01,'Use 13.606 × (1/4 − 1/9).','13.606 × 0.13889 ≈ 1.890. This is the red line H-alpha.'],
['What is the average distance of the electron in the 3d state?','Bohr radii',10.5,.01,'Use (3n² − l(l + 1))/2.','(27 − 6)/2 = 10.5.'],
['A molecule turns freely with the energies l(l + 1) × 0.24 meV. What is the energy of the photon absorbed between l = 1 and l = 2?','meV',.96,.005,'The energies are 2 × 0.24 and 6 × 0.24.','4 × 0.24 = 0.96.']])
})();
