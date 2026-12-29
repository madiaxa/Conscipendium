'use strict';
;(function(){
const TAU=2*Math.PI
// Eigenvalues and eigenvectors of a real symmetric matrix by Jacobi rotations
function eigen(M){
 const n=M.length,A=M.map(r=>r.slice()),V=M.map((_,i)=>M.map((_,j)=>+(i===j)))
 for(let sweep=0;sweep<30;sweep++){
  let off=0;for(let i=0;i<n;i++)for(let j=0;j<i;j++)off+=A[i][j]**2
  if(off<1e-16)break
  for(let p=0;p<n;p++)for(let q=p+1;q<n;q++){
   if(Math.abs(A[p][q])<1e-11)continue
   const h=(A[q][q]-A[p][p])/(2*A[p][q]),t=(h<0?-1:1)/(Math.abs(h)+Math.sqrt(h*h+1)),c=1/Math.sqrt(t*t+1),s=t*c
   for(let k=0;k<n;k++){const a=A[k][p],b=A[k][q];A[k][p]=c*a-s*b;A[k][q]=s*a+c*b}
   for(let k=0;k<n;k++){const a=A[p][k],b=A[q][k];A[p][k]=c*a-s*b;A[q][k]=s*a+c*b}
   for(let k=0;k<n;k++){const a=V[k][p],b=V[k][q];V[k][p]=c*a-s*b;V[k][q]=s*a+c*b}
  }
 }
 return A.map((r,i)=>[r[i],V.map(v=>v[i])]).sort((a,b)=>a[0]-b[0])
}
// Spin around a cone, from overlaps of neighboring states
sliders('#gpCone',[['Half angle of the cone in degrees',0,180,5,30],['Steps on the way',3,60,1,60]],(d,n)=>{
 const t=d*Math.PI/180;let re=1,im=0
 for(let i=0;i<n;i++){const c=Math.cos(t/2)**2,s=Math.sin(t/2)**2,a=TAU/n,x=c+s*Math.cos(a),y=s*Math.sin(a);[re,im]=[re*x-im*y,re*y+im*x]}
 let g=-Math.atan2(im,re)*180/Math.PI;const f=-180*(1-Math.cos(t));g+=360*Math.round((f-g)/360)
 const cx=165,cy=172,R=122,tilt=.35,P=v=>[cx+R*v[0],cy-R*(v[2]*Math.cos(tilt)+v[1]*Math.sin(tilt)),v[1]*Math.cos(tilt)-v[2]*Math.sin(tilt)],at=i=>[Math.sin(t)*Math.cos(TAU*i/n),Math.sin(t)*Math.sin(TAU*i/n),Math.cos(t)]
 let front='',back='',o='<circle cx="'+cx+'" cy="'+cy+'" r="'+R+'" fill="var(--node)" stroke="var(--muted)" stroke-width="2"/>'
 const between=(a,b,u)=>{const v=a.map((x,k)=>x*(1-u)+b[k]*u),l=Math.hypot(...v)||1;return v.map(x=>x/l)}
 for(let i=0;i<n;i++){const a=at(i),b=at(i+1),m=Math.max(1,Math.ceil(60/n));for(let k=0;k<m;k++){const p=P(between(a,b,k/m)),q=P(between(a,b,(k+1)/m)),s='M'+p[0].toFixed(1)+' '+p[1].toFixed(1)+'L'+q[0].toFixed(1)+' '+q[1].toFixed(1);if(p[2]+q[2]<=0)front+=s;else back+=s}}
 o+='<path d="'+back+'" fill="none" stroke="var(--red)" stroke-width="2" opacity=".45"/><path d="'+front+'" fill="none" stroke="var(--red)" stroke-width="4" stroke-linecap="round"/>'
 const now=P(at(Math.round(n*.8)));o+=svgArrow(cx,cy,now[0],now[1],'ink',3)
 const a=g*Math.PI/180,X=465,Y=172
 o+=svgTag(cx,30,'Path of the field','muted','middle')+svgTag(X,30,'Phase of the state','muted','middle')+'<circle cx="'+X+'" cy="'+Y+'" r="100" fill="var(--node)" stroke="var(--muted)" stroke-width="2"/>'+svgSeg(X,Y,X+100,Y,'muted',2,'5 5')+svgArrow(X,Y,X+100*Math.cos(a),Y-100*Math.sin(a),'red',5)+svgTag(X,308,round(g,1)+'°','ink','middle')
 $('#gpConePlot').innerHTML=o
 $('#gpConeRead').innerHTML='The product of the overlaps gives <b>'+round(g,1)+'°</b>. Minus half the solid angle of the cone is <b>'+round(f,1)+'°</b>. '+(Math.abs(g+180)<.05?'The state returns with the opposite sign.':Math.abs(g-f)>1?'With few steps the path is a polygon with a smaller area.':'')
})
// Two narrow slits with a hidden flux
sliders('#gpFlux',[['Flux in units of h/e',0,2,.05,0]],f=>{
 const env=x=>{const u=Math.PI*x/3.2;return Math.abs(u)<1e-9?1:(Math.sin(u)/u)**2},a=[],b=[];for(let i=0;i<=600;i++){const x=-3+i/100;a.push([x,env(x)*Math.cos(Math.PI*(x-f))**2]);b.push([x,env(x)])}
 plotChart('#gpFluxPlot',[['counts',a,'red'],['envelope',b,'ink']],[-3,3,0,1],'position in fringe spacings','counts')
 const part=f%1
 $('#gpFluxRead').innerHTML='The fringes have moved by <b>'+round(f,2)+'</b> of a spacing. '+(part<1e-9?f?'The pattern looks as it did without a flux.':'There is no flux.':Math.abs(part-.5)<1e-9?'Bright and dark places are exchanged.':'The envelope has not moved.')
})
// Chain with two kinds of bonds, w = 1
sliders('#gpChain',[['Bond v inside a cell',0,2,.05,1.5]],v=>{
 const n=24,M=Array.from({length:n},()=>Array(n).fill(0));for(let i=0;i<n-1;i++)M[i][i+1]=M[i+1][i]=i%2?1:v
 const E=eigen(M).map(e=>e[0]),X=x=>70+54*(x+.4),Y=y=>172-54*y
 let g=svgTag(150,30,'Path of d(k)','muted','middle')+svgSeg(X(-1.2),172,X(3.2),172,'muted',1.5)+svgSeg(X(0),62,X(0),282,'muted',1.5)+'<circle cx="'+X(v).toFixed(1)+'" cy="172" r="54" fill="none" stroke="var(--red)" stroke-width="4"/><circle cx="'+X(0).toFixed(1)+'" cy="172" r="7" fill="var(--ink)"/>'+svgTag(X(0)-10,304,'origin','muted','middle')
 g+=svgTag(460,30,'Energies of 24 sites','muted','middle')+svgSeg(330,172,600,172,'line',1.5)+svgSeg(330,50,330,294,'muted',2);for(const e of[-3,-2,-1,0,1,2,3])g+=svgTag(320,172-38*e+6,String(e).replace('-','−'),'muted','end')
 E.forEach((e,i)=>{const mid=i===11||i===12;g+='<circle cx="'+(342+10.6*i).toFixed(1)+'" cy="'+(172-38*e).toFixed(1)+'" r="'+(mid?7:4.5)+'" fill="var(--'+(mid?'red':'ink')+')"/>'})
 $('#gpChainPlot').innerHTML=g
 const m=Math.abs(E[12]),closed=Math.abs(v-1)<1e-9
 $('#gpChainRead').innerHTML=(closed?'The circle passes through the origin. In a long chain the gap is closed.':'The winding number is <b>'+(v<1?1:0)+'</b>, and the gap of a long chain is '+round(2*Math.abs(1-v),2)+'.')+' The two middle levels lie at <b>±'+(m<1e-9?'0':m<.001?m.toExponential(1).replace('e-','&nbsp;×&nbsp;10<sup>−')+'</sup>':round(m,3))+'</b>.'
})
// Curvature of the lower band on a grid that avoids the points where the gap can close
function chern(u,n=24){
 const st=(i,j)=>{const x=TAU*(i+.5)/n,y=TAU*(j+.5)/n,a=Math.sin(x),b=Math.sin(y),c=u+Math.cos(x)+Math.cos(y),d=Math.hypot(a,b,c);return c>0?(l=>[a/l,-b/l,-(d+c)/l,0])(Math.sqrt(2*d*(d+c))):(l=>[(d-c)/l,0,-a/l,-b/l])(Math.sqrt(2*d*(d-c)))}
 const S=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>st(i,j))),dot=(p,q)=>[p[0]*q[0]+p[1]*q[1]+p[2]*q[2]+p[3]*q[3],p[0]*q[1]-p[1]*q[0]+p[2]*q[3]-p[3]*q[2]],mul=(p,q)=>[p[0]*q[0]-p[1]*q[1],p[0]*q[1]+p[1]*q[0]]
 let sum=0;const F=[]
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){const a=S[i][j],b=S[(i+1)%n][j],c=S[(i+1)%n][(j+1)%n],d=S[i][(j+1)%n],z=mul(mul(dot(a,b),dot(b,c)),mul(dot(c,d),dot(d,a))),f=-Math.atan2(z[1],z[0]);sum+=f;F.push([i,j,f])}
 return [sum/TAU,F]
}
const seen=new Map()
sliders('#gpChern',[['Parameter u',-3,3,.1,-3]],u=>{
 u=Math.round(u*10)/10
 const gap=2*Math.min(Math.abs(u+2),Math.abs(u),Math.abs(u-2)),closed=gap<1e-9,[c,F]=chern(u),C=Math.round(c);if(!closed)seen.set(u,C)
 let g=svgTag(172,28,'Curvature','muted','middle')+'<rect x="40" y="44" width="264" height="264" fill="var(--node)" stroke="var(--muted)" stroke-width="1.5"/>',full='',rings=''
 for(const [i,j,f] of F){const r=Math.min(24,13*Math.sqrt(Math.abs(f)));if(r<.7)continue;const x=40+11*((i+12)%24+1),y=308-11*((j+12)%24+1),s='<circle cx="'+x+'" cy="'+y+'" r="'+r.toFixed(1)+'"/>';if(f>0)full+=s;else rings+=s}
 g+='<g fill="var(--red)">'+full+'</g><g fill="none" stroke="var(--ink)" stroke-width="1.6">'+rings+'</g>'
 const X=v=>370+37*(v+3),Y=v=>180-70*v
 g+=svgTag(482,28,'Chern number','muted','middle');for(const v of[-1,0,1])g+=svgSeg(360,Y(v),604,Y(v),'line',1.5)+svgTag(350,Y(v)+6,String(v).replace('-','−'),'muted','end')
 for(const v of[-2,0,2])g+=svgTag(X(v),300,String(v).replace('-','−'),'muted','middle')
 g+=svgTag(604,328,'u','muted','end');for(const [v,k] of seen)g+='<circle cx="'+X(v).toFixed(1)+'" cy="'+Y(k)+'" r="3.5" fill="var(--ink)"/>'
 if(!closed)g+='<circle cx="'+X(u).toFixed(1)+'" cy="'+Y(C)+'" r="8" fill="var(--red)"/>'
 $('#gpChernPlot').innerHTML=g
 $('#gpChernRead').innerHTML=closed?'The gap is <b>closed</b>, so the band has no Chern number here.':'The sum of the curvature over 2π is <b>'+String(C).replace('-','−')+'</b>. The smallest gap at the special points is '+round(gap,1)+'.'
})
// A strip of the same crystal, 12 sites wide
sliders('#gpEdge',[['Parameter u',-3,3,.1,-3]],u=>{
 const W=12,n=2*W,X=k=>62+534*(k+Math.PI)/TAU,Y=e=>170-37*e;let bulk='',one='',two='',cross=0
 for(let q=0;q<=48;q++){
  const k=-Math.PI+TAU*q/48,M=Array.from({length:n},()=>Array(n).fill(0)),s=Math.sin(k),m=u+Math.cos(k)
  for(let y=0;y<W;y++){const a=2*y,b=a+1;M[a][a]=m;M[b][b]=-m;M[a][b]=M[b][a]=s;if(y<W-1){const c=a+2,d=a+3;M[a][c]=M[c][a]=.5;M[b][d]=M[d][b]=-.5;M[a][d]=M[d][a]=-.5;M[b][c]=M[c][b]=.5}}
  for(const [e,v] of eigen(M)){if(Math.abs(e)>3.4)continue;let lo=0,hi=0;for(let i=0;i<6;i++){lo+=v[i]**2;hi+=v[n-1-i]**2}
   const x=X(k).toFixed(1),y=Y(e).toFixed(1);if(lo>.7)one+='<circle cx="'+x+'" cy="'+y+'" r="5"/>';else if(hi>.7)two+='<circle cx="'+x+'" cy="'+y+'" r="5"/>';else bulk+='M'+x+' '+y+'h.1'}
 }
 let g=svgTag(12,24,'energy','muted')+svgTag(596,344,'wave number along the strip','muted','end');for(const e of[-3,-2,-1,0,1,2,3])g+=svgSeg(62,Y(e),596,Y(e),'line',1)+svgTag(50,Y(e)+6,String(e).replace('-','−'),'muted','end')
 g+=svgTag(X(-Math.PI),316,'−π','muted','middle')+svgTag(X(0),316,'0','muted','middle')+svgTag(X(Math.PI),316,'π','muted','middle')
 g+='<path d="'+bulk+'" stroke="var(--muted)" stroke-width="4" stroke-linecap="round"/><g fill="var(--red)">'+one+'</g><g fill="var(--paper)" stroke="var(--ink)" stroke-width="2">'+two+'</g>'
 $('#gpEdgePlot').innerHTML=g
 const r=Math.round(u*10)/10,closed=r===0||Math.abs(r)===2
 $('#gpEdgeRead').innerHTML=closed?'The gap in the interior is closed.':Math.abs(r)>2?'The Chern number is <b>0</b>. No curve joins the lower band to the upper one.':'The Chern number is <b>'+(r<0?'':'−')+'1</b>. One curve on each edge joins the two bands, near k = '+(r<0?'0':'±π')+'.'
})
practice('#gpPractice',[
['The field of a spin ½ goes around a cone with a half angle of 60°. How large is the Berry phase, without its sign?','degrees',90,.2,'The solid angle is 2π(1 − cos θ).','The solid angle is π, and half of it is 90°.'],
['Electrons pass around a ring with a diameter of 1 μm. How much must the magnetic field change to move the fringes by one spacing? Use h/e = 4.14 × 10⁻¹⁵ Wb.','millitesla',5.27,.05,'Divide the flux quantum by the area.','4.14 × 10⁻¹⁵/(7.85 × 10⁻¹³) = 5.27 × 10⁻³ T.'],
['Which Hall resistance does a sample have on the step ν = 2?','ohm',12906,3,'Divide h/e² by the integer.','25,812.8/2 = 12,906.4 ohms.'],
['A chain has the bonds v = 0.6 and w = 1. How large is its gap?','units of w',.8,.005,'The gap is 2|v − w|.','2 × 0.4 = 0.8.'],
['For v = 0.5 and w = 1, an end state has the amplitude 1 in the first cell. Which amplitude has it in the fourth?','units',.125,.002,'The size falls by the factor v/w from cell to cell.','(1/2)³ = 1/8, up to a sign.'],
['A spin 3/2 has m = 3/2 along a field that goes around a solid angle of π/2. How large is the Berry phase, without its sign?','degrees',135,.3,'The phase is mΩ.','1.5 × 90° = 135°.']])
})();
