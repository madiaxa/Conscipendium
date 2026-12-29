'use strict';
;(function(){
const {PI,sqrt,log,sin,cos,acos,abs}=Math,MZ=91.1879
const run=(a,b,n,f)=>Array.from({length:n+1},(_,i)=>{const x=a+(b-a)*i/n;return [x,f(x)]})
const deg=v=>{v=((v+180)%360+360)%360-180;return round(v,0)+'°'}
// Phases on the links of a square. A link from i to j changes by t(i) - t(j)
sliders('#gaLat',[['Convention at corner A (degrees)',-180,180,10,0],['Convention at corner C (degrees)',-180,180,10,0],['Extra phase on the link AB (degrees)',-90,90,10,0]],(a,c,x)=>{
 const t=[a,0,c,0],base=[30+x,-10,40,-20],P=[[190,270],[430,270],[430,70],[190,70]],N='ABCD',v=base.map((b,i)=>b+t[i]-t[(i+1)%4]),sum=v.reduce((s,k)=>s+k,0)
 let s=''
 P.forEach((p,i)=>{const q=P[(i+1)%4],ux=(q[0]-p[0])/240,uy=(q[1]-p[1])/200,sx=Math.sign(ux)*30,sy=Math.sign(uy)*30;s+=svgArrow(p[0]+sx,p[1]+sy,q[0]-sx,q[1]-sy,'neg',4)})
 P.forEach((p,i)=>{const r=t[i]*PI/180;s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="22" fill="var(--paper)" stroke="var(--ink)" stroke-width="3"/>'+svgSeg(p[0],p[1],p[0]+20*sin(r),p[1]-20*cos(r),'red',4)})
 s+=svgTag(310,304,deg(v[0]),'neg','middle')+svgTag(446,176,deg(v[1]),'neg')+svgTag(310,52,deg(v[2]),'neg','middle')+svgTag(174,176,deg(v[3]),'neg','end')+svgTag(310,176,'loop '+deg(sum),'ink','middle')
 s+=[[150,302],[470,302],[470,50],[150,50]].map((p,i)=>svgTag(p[0],p[1],N[i],'ink','middle')).join('')
 $('#gaLatPlot').innerHTML=s
 $('#gaLatRead').innerHTML='Links: '+v.map(deg).join(', ')+'. The sum around the loop is <b>'+deg(sum)+'</b>. '+(x?'The extra phase on a link is a real field and changes the loop.':a||c?'The conventions changed the links, and the loop stayed the same.':'The hands show the conventions at the corners.')
})
// Group commutator of two rotations
const left=(a,b)=>2*acos(1-2*(sin(a/2)*sin(b/2))**2)*180/PI
sliders('#gaLoop',[['Rotation about x (degrees)',0,90,1,30],['Rotation about y (degrees)',0,90,1,30]],(a,b)=>{
 const r=PI/180
 plotChart('#gaLoopPlot',[['product of the angles',run(0,90,60,x=>a*r*x),'muted'],['remaining rotation',run(0,90,60,x=>left(a*r,x*r)),'red']],[0,90,0,145],'rotation about y (degrees)','degrees',[[b,left(a*r,b*r),'','ink']])
 $('#gaLoopRead').innerHTML='After the four turns a rotation by <b>'+round(left(a*r,b*r),1)+'°</b> remains. The product of the two angles gives '+round(a*r*b,1)+'°.'+(a&&b?' For small angles its axis is z.':' With only one axis everything cancels.')
})
// Strong coupling at one loop
const as=(n,Q)=>1/(1/.1177+(11-2*n/3)/2/PI*log(Q/MZ))
sliders('#gaRun',[['Kinds of quarks',0,20,1,5],['Power of ten of the energy Q (GeV)',.3,4,.05,3]],(n,p)=>{
 const pts=run(.3,4,120,x=>as(n,10**x)).filter(q=>q[1]>0&&q[1]<=.6),v=as(n,10**p),b=11-2*n/3
 plotChart('#gaRunPlot',[['strong coupling',pts,'red']],[.3,4,0,.6],'power of ten of Q (GeV)','coupling',[[log(MZ)/log(10),.1177,'','muted'],...(v>0&&v<.6?[[p,v,'','ink']]:[])])
 $('#gaRunRead').innerHTML='b₀ = '+round(b,2)+'. '+(v>0&&v<.6?'At Q = '+commas(round(10**p,10**p<20?1:0))+' GeV the coupling is <b>'+round(v,4)+'</b>. ':'At this energy the formula is no longer valid. ')+(b>0?'The force fades at high energy.':'<b>The force grows at high energy.</b> The quarks screen more than the gluons can make up for.')
})
// Broken U(1). Coupling lambda = 1/4 fixed
sliders('#gaHat',[['μ²',-1,1,.05,-.5],['Charge q',0,1,.05,.5]],(m,q)=>{
 const l=.25,V=x=>-m*x*x/2+l*x**4/4,v=m>0?sqrt(m/l):0
 plotChart('#gaHatPlot',[['potential',run(-3,3,120,V).filter(p=>p[1]<=2),'muted']],[-3,3,-1.2,2],'size of the field, √2|φ|','V',[[v,V(v),'','red']])
 $('#gaHatRead').innerHTML=m<=0?'<b>The vacuum is symmetric.</b> Gauge boson: massless, 2 states. Scalar field: 2 states of mass '+round(sqrt(-m),2)+'. Together 4.':'<b>The vacuum lies at v = '+round(v,2)+'.</b> '+(q>0?'Gauge boson: mass '+round(q*v,2)+', 3 states. Higgs boson: mass '+round(sqrt(2*m),2)+', 1 state. Together 4.':'With q = 0 the gauge boson keeps 2 states without mass. The scalar field gives a Goldstone boson and one particle of mass '+round(sqrt(2*m),2)+'. Together 4.')
})
// W and Z masses at lowest order
const e=sqrt(4*PI/127.93),W=s=>246.22/2*e/sqrt(s),Z=s=>W(s)/sqrt(1-s)
sliders('#gaWeak',[['Square of the sine of the mixing angle',.1,.6,.001,.4]],s=>{
 plotChart('#gaWeakPlot',[['Z boson',run(.1,.6,80,Z),'red'],['W boson',run(.1,.6,80,W),'neg'],['measured Z',[[.1,91.188],[.6,91.188]],'muted'],['measured W',[[.1,80.363],[.6,80.363]],'muted']],[.1,.6,40,140],'square of the sine','mass (GeV)',[[s,W(s),'','neg'],[s,Z(s),'','red']])
 const d=[W(s)/80.3625-1,Z(s)/91.1879-1].map(x=>100*x)
 $('#gaWeakRead').innerHTML='M<sub>W</sub> = <b>'+round(W(s),2)+' GeV</b> ('+round(d[0],1)+'% from the measured value), M<sub>Z</sub> = <b>'+round(Z(s),2)+' GeV</b> ('+round(d[1],1)+'%).'+(d.every(x=>abs(x)<.5)?' Both fit within half a percent.':'')
})
// Anomaly sums of one generation
const ys=[[0,'0'],[1/8,'1/8'],[1/6,'1/6'],[1/4,'1/4'],[1/2,'1/2']];let yi=0,N=3
function anom(){
 const y=ys[yi][0],q=[N*y,-1.5*N*y],l=[-.5,.75],X=v=>310+v*105,rows=[['pairs: sum of Y',80],['all: sum of Y³',210]]
 let s=svgSeg(310,40,310,320,'line',2)
 rows.forEach(([t,h],i)=>{s+=svgTag(20,h-22,t,'ink');[[q[i],'red','quarks'],[l[i],'neg','leptons']].forEach(([v,c,n],k)=>{const w=abs(v)*105,yy=h+k*36,x=v<0?310-w:310;s+='<rect x="'+x.toFixed(1)+'" y="'+yy+'" width="'+w.toFixed(1)+'" height="26" fill="var(--'+c+')"/>'+svgTag(v<0||(!v&&k===0)?322:298,yy+19,n+' '+round(v,2),c,v<0||(!v&&k===0)?'start':'end')})})
 $('#gaAnomPlot').innerHTML=s
 const a=q[0]+l[0],b=q[1]+l[1],ok=abs(a)<1e-9
 $('#gaAnomRead').innerHTML='The sums are '+round(a,3)+' and '+round(b,3)+'. '+(ok?'<b>Consistent.</b>':'<b>Inconsistent.</b>')+' The quarks have the electric charges '+round(y+.5,3)+' and '+round(y-.5,3)+'.'
}
bank('#gaAnomY',ys.map(v=>'y = '+v[1]),k=>{yi=k;anom()})
sliders('#gaAnom',[['Number of colors N',1,4,1,3]],n=>{N=n;anom()})
practice('#gaPractice',[
['How many gauge bosons does a theory with the group SU(5) have?','bosons',24,.1,'The dimension of SU(N) is N² − 1.','25 − 1 = 24.'],
['What is the strong coupling at 1,000 GeV? Use one loop with 5 kinds of quarks, 1/0.1177 = 8.496 at 91.19 GeV.','units',.0876,.0006,'b₀/2π = 1.220, and ln(1000/91.19) = 2.395.','8.496 + 2.922 = 11.418, so 0.0876.'],
['From the W mass of 80.3625 GeV and v = 246.22 GeV, what is the coupling g at lowest order?','units',.6528,.002,'The mass is gv/2.','2 × 80.3625/246.22 = 0.653.'],
['What is the range of the weak force? Use a W mass of 80.36 GeV, and 0.1973 GeV × 10⁻¹⁵ m for ħc.','× 10⁻¹⁸ m',2.455,.03,'Divide 0.1973 by 80.36.','0.1973/80.36 = 0.002455, in units of 10⁻¹⁵ m.'],
['A field is a pair under SU(2) and has the hypercharge 7/6. What is the larger one of its electric charges?','elementary charges',1.6667,.01,'T₃ is ½ for the upper component.','½ + 7/6 = 5/3.']])
})();
