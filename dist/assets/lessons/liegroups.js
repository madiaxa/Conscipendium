'use strict';
;(function(){
const dot=(x,y,r,c)=>'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r+'" fill="var(--'+c+')"/>'
const line=(pts,c,w=3,extra='')=>'<path d="M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'" fill="none" stroke="var(--'+c+')" stroke-width="'+w+'" stroke-linejoin="round" '+extra+'/>'
const rad=Math.PI/180,{sin,cos,sqrt,abs}=Math
const times=(A,B)=>A.map(r=>B[0].map((_,j)=>r.reduce((s,v,k)=>s+v*B[k][j],0))),flip=A=>A[0].map((_,j)=>A.map(r=>r[j]))

const Rx=t=>[[1,0,0],[0,cos(t),-sin(t)],[0,sin(t),cos(t)]],Ry=t=>[[cos(t),0,sin(t)],[0,1,0],[-sin(t),0,cos(t)]]
sliders('#lgOrderVars',[['Angle of both turns (°)',0,90,1,40]],d=>{
 const t=d*rad,A=times(Ry(t),Rx(t)),B=times(Rx(t),Ry(t)),D=times(A,flip(B)),turn=Math.acos(Math.max(-1,Math.min(1,(D[0][0]+D[1][1]+D[2][2]-1)/2)))
 const corners=[];for(const x of [-1.25,1.25])for(const y of [-.75,.75])for(const z of [-.4,.4])corners.push([x,y,z])
 const see=p=>[310+82*(p[0]*.94-p[2]*.34),165-82*(p[1]*.96+.25*(p[0]*.34+p[2]*.94))]
 const box=(M,c,dash)=>{const q=corners.map(v=>see(times(M,v.map(x=>[x])).map(r=>r[0])));let g='';for(let i=0;i<8;i++)for(const b of [1,2,4])if(!(i&b))g+=svgSeg(...q[i],...q[i|b],c,3,dash);return g}
 $('#lgOrderPlot').innerHTML=box(B,'neg','8 5')+box(A,'red','')+svgTag(20,28,'solid: x first','red')+svgTag(600,28,'dashed: y first','neg','end')
 $('#lgOrderRead').innerHTML='<b>One more turn of '+round(turn/rad,2)+'° leads from the dashed box to the solid one.</b> '+(d?'In radians the angle of each turn is '+round(t,3)+', its square '+round(t*t,3)+', and the difference '+round(turn,3)+'.':'Nothing was turned.')
})

sliders('#lgExpVars',[['a',-1.5,1.5,.1,0],['b',-1.5,1.5,.1,1],['c',-1.5,1.5,.1,-.6],['Time t',0,4,.05,1]],(a,b,c,t)=>{
 let q=a*a+b*c;if(abs(q)<1e-9)q=0
 const w=sqrt(abs(q)),at=s=>{const C=q>0?Math.cosh(w*s):q<0?cos(w*s):1,S=q>0?Math.sinh(w*s)/w:q<0?sin(w*s)/w:s;return [[C+a*S,b*S],[c*S,C-a*S]]},X=x=>310+62*x,Y=y=>170-62*y
 let g=svgSeg(20,170,600,170,'line',2)+svgSeg(310,10,310,330,'line',2)
 for(const [x,y] of [[1,0],[0,1],[-1,0],[0,-1],[2,0],[-2,0]]){
  const path=[];for(let i=0;i<=120;i++){const M=at(t*i/120),p=[M[0][0]*x+M[0][1]*y,M[1][0]*x+M[1][1]*y];if(abs(p[0])>4.6||abs(p[1])>2.5)break;path.push([X(p[0]),Y(p[1])])}
  if(path.length>1)g+=line(path,'red',2.5);g+='<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="5" fill="var(--paper)" stroke="var(--ink)" stroke-width="2"/>'
  if(path.length===121)g+=dot(...path[120],6,'red')
 }
 $('#lgExpPlot').innerHTML=g
 const M=at(t),r=v=>round(abs(v)<5e-7?0:v,2)
 $('#lgExpRead').innerHTML='a² + bc = '+r(q)+'. <b>'+(q<0?'Elliptic: every point runs around a closed curve.':q>0?'Hyperbolic: one direction is stretched and another shrinks.':a||b||c?'Parabolic: the plane is sheared.':'X is 0, and nothing moves.')+'</b> exp(tX) has the rows ('+r(M[0][0])+', '+r(M[0][1])+') and ('+r(M[1][0])+', '+r(M[1][1])+'), with trace '+r(M[0][0]+M[1][1])+'.'
})

sliders('#lgBeltVars',[['Turn of the plate (°)',0,720,10,0]],d=>{
 const t=d*rad,h=t/2,S=(r,a)=>[450+r*cos(a),145-r*sin(a)],arc=[];for(let a=0;a<=h+1e-9;a+=.02)arc.push(S(105,a))
 const whole=d%360===0
 $('#lgBeltPlot').innerHTML='<ellipse cx="160" cy="145" rx="105" ry="105" fill="var(--soft)" stroke="var(--ink)" stroke-width="3"/>'+svgArrow(160,145,160+88*cos(t),145-88*sin(t),'red',5)+svgTag(160,278,'the plate','muted','middle')+
  '<circle cx="450" cy="145" r="105" fill="none" stroke="var(--line)" stroke-width="3"/>'+(arc.length>1?line(arc,'red',4):'')+dot(...S(105,h),9,'red')+dot(555,145,5,'ink')+dot(345,145,5,'ink')+svgTag(567,151,'1','ink')+svgTag(333,151,'−1','ink','end')+svgTag(450,278,'a circle in SU(2)','muted','middle')
 $('#lgBeltRead').innerHTML='<b>The plate has turned by '+d+'°, and the lifted point has moved '+d/2+'° around its circle.</b> '+(whole?(d===360?'The plate is back, but the lift stands at −1. The arm is twisted.':d===720?'Both are back. The loop can be pulled together, and the arm is free.':'Both stand at the beginning.'):'The matrix has the diagonal entries exp(i · '+d/2+'°) and exp(−i · '+d/2+'°).')
})

const slopes=[['3/2',1.5,2],['5/3',5/3,3],['√2',Math.SQRT2,0],['Golden ratio',(1+sqrt(5))/2,0]]
bank('#lgLineKind',slopes.map(s=>'Slope '+s[0].toLowerCase()),k=>sliders('#lgLineVars',[['Turns to the right',1,60,1,5]],n=>{
 const [name,m,close]=slopes[k];let g='<rect x="170" y="20" width="280" height="280" fill="var(--soft)" stroke="var(--ink)" stroke-width="2.5"/>'
 const turns=close?Math.min(n,close):n
 for(let i=0;i<turns;i++){let x=0,y=(i*m)%1;while(x<1-1e-9){const s=Math.min(1-x,(1-y)/m);g+=svgSeg(170+280*x,300-280*y,170+280*(x+s),300-280*(y+s*m),'red',2);x+=s;y=(y+s*m)%1;if(y>1-1e-9)y=0}}
 $('#lgLinePlot').innerHTML=g+dot(170,300,8,'ink')
 const hits=Array.from({length:turns},(_,i)=>(i*m)%1).sort((a,b)=>a-b),gap=Math.max(...hits.map((h,i)=>(i+1<hits.length?hits[i+1]:hits[0]+1)-h))
 $('#lgLineRead').innerHTML=close?(n>=close?'<b>The line closed after '+close+' turns to the right and '+Math.round(close*m)+' upward.</b> More turns run over it again. It is a closed subgroup, a circle.':'<b>Not closed yet.</b> It will close after '+close+' turns to the right.'):'<b>After '+n+(n===1?' turn':' turns')+' the line has not closed, and it never will.</b> The widest gap on the left side is '+round(gap,3)+' of its height. More turns make it as small as you like.'
}),2)

sliders('#lgSplitVars',[['m',0,6,1,3],['n',0,6,1,2]],(m,n)=>{
 const pieces=[];for(let k=m+n;k>=abs(m-n);k-=2)pieces.push(k)
 const top=Math.max(1,m+n),w=Math.min(34,540/(2*top+2)),h=Math.min(32,190/pieces.length);let g=''
 pieces.forEach((k,row)=>{for(let j=-k;j<=k;j+=2)g+='<rect x="'+(310+j*w-w*.9).toFixed(1)+'" y="'+(232-(row+1)*h).toFixed(1)+'" width="'+(1.8*w).toFixed(1)+'" height="'+(h-4).toFixed(1)+'" rx="4" fill="var(--'+(row%2?'soft':'node')+')" stroke="var(--'+(row%2?'neg':'red')+')" stroke-width="2"/>'})
 for(let j=-top;j<=top;j+=2)if(top<8||abs(j)%4===top%4||j===0)g+=svgTag(310+j*w,258,round(j,0),'muted','middle')
 $('#lgSplitPlot').innerHTML=g+svgTag(310,288,'weight','muted','middle')
 const s=x=>String(x).split('').map(c=>'₀₁₂₃₄₅₆₇₈₉'[c]).join('')
 $('#lgSplitRead').innerHTML='<b>V'+s(m)+' ⊗ V'+s(n)+' = '+pieces.map(k=>'V'+s(k)).join(' ⊕ ')+'.</b> The dimensions are '+(m+1)+' × '+(n+1)+' = '+pieces.map(k=>k+1).join(' + ')+(pieces.length>1?' = '+(m+1)*(n+1):'')+'.'
})

sliders('#lgNakVars',[['Turn θ (°)',0,360,5,30],['Stretch y',.3,3,.1,2],['Shift x',-2,2,.1,1]],(d,y,x)=>{
 const t=d*rad,r=sqrt(y),M=times(times([[1,x],[0,1]],[[r,0],[0,1/r]]),[[cos(t),sin(t)],[-sin(t),cos(t)]]),X=u=>310+80*u,Y=v=>255-72*v,z=v=>round(abs(v)<5e-7?0:v,2)
 const a=Math.PI/2+2*t // the derivative of the turn at i multiplies by exp(2iθ)
 $('#lgNakPlot').innerHTML=svgSeg(20,255,600,255,'ink',3)+dot(310,Y(1),7,'neg')+svgTag(296,Y(1)+6,'i','neg','end')+svgArrow(310,Y(1),310,Y(1)-34,'neg',3)+dot(X(x),Y(y),8,'red')+svgArrow(X(x),Y(y),X(x)+34*y**.5*cos(a),Y(y)-34*y**.5*sin(a),'red',4)+svgTag(X(x)+16,Y(y)+22,'g·i','red')+svgTag(600,280,'real line','muted','end')
 $('#lgNakRead').innerHTML='g has the rows ('+z(M[0][0])+', '+z(M[0][1])+') and ('+z(M[1][0])+', '+z(M[1][1])+'). <b>It moves i to '+z(x)+' + '+z(y)+'i.</b> The angle θ turns the arrow by '+(2*d)%360+'° and leaves the point where it is.'
})

let draws=[]
function haar(){
 const bins=Array(18).fill(0);draws.forEach(a=>bins[Math.min(17,Math.floor(a/Math.PI*18))]++)
 const dens=bins.map(b=>draws.length?b/draws.length/(Math.PI/18):0),steps=[];dens.forEach((v,i)=>{steps.push([i*10,Math.min(.99,v)],[i*10+10,Math.min(.99,v)])})
 plotChart('#lgHaarPlot',[['samples',draws.length?steps:[],'red'],['2/π · sin²α',Array.from({length:91},(_,i)=>[2*i,2/Math.PI*sin(2*i*rad)**2]),'neg']],[0,180,0,1],'Angle α (°)','Share for each radian')
 const mid=draws.filter(a=>a>Math.PI/3&&a<2*Math.PI/3).length
 $('#lgHaarRead').innerHTML=draws.length?'<b>'+commas(draws.length)+' samples, '+round(100*mid/draws.length,1)+'% of them between 60° and 120°.</b> The formula gives '+round(100*(1/3+sqrt(3)/2/Math.PI),1)+'%. An even spread would give 33.3%.':'No samples yet. The dashed curve shows what the formula predicts.'
}
const normal=()=>sqrt(-2*Math.log(1-Math.random()))*cos(2*Math.PI*Math.random())
$('#lgHaarDraw').onclick=()=>{for(let i=0;i<500;i++){const v=[normal(),normal(),normal(),normal()];draws.push(Math.acos(v[0]/Math.hypot(...v)))}haar()}
$('#lgHaarClear').onclick=()=>{draws=[];haar()}
haar()

bank('#lgSignKind',['Definite: |x|² + |y|²','Not definite: |x|² − |y|²'],k=>sliders('#lgSignVars',[['Parameter t',0,3,.05,1]],t=>{
 const f=k?s=>[Math.cosh(s),Math.sinh(s)]:s=>[cos(s),sin(s)],u=k?28:115,X=x=>(k?90:310)+u*x*(k?1.75:1),Y=y=>(k?300:160)-u*y,all=[],run=[]
 for(let i=-160;i<=345;i++){const p=f(i/80*(k?.75:1));if(!k||(Y(p[1])>8&&Y(p[1])<315))all.push([X(p[0]),Y(p[1])])}
 for(let i=0;i<=80;i++){const p=f(t*i/80);run.push([X(p[0]),Y(p[1])])}
 const [x,y]=f(t)
 $('#lgSignPlot').innerHTML=svgSeg(20,Y(0),600,Y(0),'line',2)+svgSeg(X(0),10,X(0),312,'line',2)+line(all,'neg',2.5,'stroke-dasharray="8 5"')+line(run,'red',4)+dot(X(1),Y(0),6,'ink')+dot(X(x),Y(y),9,'red')
 $('#lgSignRead').innerHTML='<b>The point (1, 0) has moved to ('+round(x,2)+', '+round(y,2)+').</b> '+(k?'cosh² t − sinh² t = 1, so the form is kept, while the entries grow without limit.':'cos² t + sin² t = 1, so the form is kept and no entry can exceed 1.')
}))
})();
