'use strict';
;(function(){
const dot=(x,y,r,c)=>'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r+'" fill="var(--'+c+')"/>'
const line=(pts,c,w=3,extra='')=>'<path d="M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'" fill="none" stroke="var(--'+c+')" stroke-width="'+w+'" stroke-linejoin="round" '+extra+'/>'
const rad=Math.PI/180,{sin,cos,sqrt,abs,PI}=Math

sliders('#rmClimbVars',[['Height h of the way across',.4,4.4,.1,1]],h=>{
 const X=x=>310+105*x,Y=y=>300-62*y,arc=[],s=Math.atan2(1,2);for(let a=s;a<=PI-s+1e-9;a+=(PI-2*s)/60)arc.push([X(sqrt(5)*cos(a)),Y(sqrt(5)*sin(a))])
 const total=2*abs(Math.log(h))+4/h
 $('#rmClimbPlot').innerHTML=svgSeg(20,300,600,300,'ink',3)+line(arc,'neg',3,'stroke-dasharray="8 5"')+line([[X(-2),Y(1)],[X(-2),Y(h)],[X(2),Y(h)],[X(2),Y(1)]],'red',4)+dot(X(-2),Y(1),8,'ink')+dot(X(2),Y(1),8,'ink')+svgTag(600,290,'edge, y = 0','muted','end')
 $('#rmClimbRead').innerHTML='<b>This route has the length '+round(total,3)+'.</b> Up and down cost '+round(2*abs(Math.log(h)),3)+' and the way across '+round(4/h,3)+'. '+(abs(h-2)<.01?'No other height does better with this kind of route.':h<1?'Below the starting height a step across is longer than before.':'The dashed arc, the shortest way of all, has the length 2.887.')
})

sliders('#rmCarryVars',[['Latitude (°)',0,85,5,30],['Way around (°)',0,360,5,360]],(p,l)=>{
 const S=[250,170],R=140,r=R*cos(p*rad),at=a=>[S[0]+r*cos(a*rad),S[1]-r*sin(a*rad)],turn=l*sin(p*rad)
 const arrow=(a,b,c,w)=>{const [x,y]=at(a),n=[-cos(a*rad),sin(a*rad)],e=[-sin(a*rad),-cos(a*rad)],k=[n[0]*cos(b*rad)+e[0]*sin(b*rad),n[1]*cos(b*rad)+e[1]*sin(b*rad)];return svgArrow(x,y,x+44*k[0],y+44*k[1],c,w)}
 let g='<circle cx="250" cy="170" r="140" fill="var(--soft)" stroke="var(--ink)" stroke-width="3"/><circle cx="250" cy="170" r="'+r.toFixed(1)+'" fill="none" stroke="var(--muted)" stroke-width="2"/>'+dot(...S,5,'ink')+svgTag(262,164,'pole','muted')
 for(let a=45;a<l;a+=45)g+=arrow(a,a*sin(p*rad),'muted',2)
 $('#rmCarryPlot').innerHTML=g+arrow(0,0,'neg',4)+arrow(l,turn,'red',4)+svgTag(610,40,'first arrow','neg','end')+svgTag(610,68,'last arrow','red','end')
 $('#rmCarryRead').innerHTML='<b>The arrow now points '+round(turn,1)+'° to the right of north.</b> '+(l===360&&p===0?'It is back in its first position, because the equator is a geodesic. The area north of it is 2π, a full turn, which agrees.':l===360?'After the full round it differs from the first arrow by '+round(360-turn,1)+'°, or '+round(2*PI-turn*rad,3)+' in radians. The cap north of the path has the area '+round(2*PI*(1-sin(p*rad)),3)+' on a sphere of radius 1.':'It began by pointing north.')
})

const slide=(d,L)=>{ // geodesic on a ring with r = 2 + cos v
 const c=3*cos(d*rad),f=([u,v,w])=>{const r=2+cos(v);return [c/r/r,w,-sin(v)*c*c/r**3]},h=.02,out=[[0,0]];let s=[0,0,sin(d*rad)],low=3
 for(let i=0;i<L/h;i++){const add=(a,k,m)=>a.map((x,j)=>x+m*k[j]),a=f(s),b=f(add(s,a,h/2)),e=f(add(s,b,h/2)),g=f(add(s,e,h));s=s.map((x,j)=>x+h/6*(a[j]+2*b[j]+2*e[j]+g[j]));low=Math.min(low,2+cos(s[1]));out.push([s[0],s[1]])}
 return {out,low}
}
sliders('#rmRingVars',[['Starting angle α (°)',0,90,.5,50],['Length of the path',1,60,1,14]],(d,L)=>{
 const {out,low}=slide(d,L),c=3*cos(d*rad),P=([u,v])=>[310+50*(2+cos(v))*cos(u),165-50*(2+cos(v))*sin(u)]
 let g='<circle cx="310" cy="165" r="150" fill="var(--soft)" stroke="var(--ink)" stroke-width="3"/><circle cx="310" cy="165" r="50" fill="var(--paper)" stroke="var(--ink)" stroke-width="3"/>',run=[P(out[0])],up=true
 const draw=()=>{if(run.length>1)g+=line(run,up?'red':'neg',up?3:2.5,up?'':'stroke-dasharray="6 5"')}
 for(const q of out.slice(1)){const now=sin(q[1])>=-1e-9;run.push(P(q));if(now!==up){draw();run=[P(q)];up=now}}
 draw()
 $('#rmRingPlot').innerHTML=g+dot(...P(out[0]),8,'ink')
 $('#rmRingRead').innerHTML='r cos α = '+round(c,2)+' all along the path. <b>'+(c>1.0001?'The path turns back at r = '+round(c,2)+' and never reaches the inner rim.':'The path can pass the inner rim at r = 1'+(low>1.02?', but it is still too short.':'.'))+'</b> The smallest r so far is '+round(low,2)+'.'
})

const spread=(K,s)=>K>1e-9?sin(sqrt(K)*s)/sqrt(K):K<-1e-9?Math.sinh(sqrt(-K)*s)/sqrt(-K):s
sliders('#rmGapVars',[['Curvature K',-1,1,.1,1],['Distance walked s',0,6,.1,1.5]],(K,s)=>{
 const pts=Array.from({length:241},(_,i)=>[i/40,spread(K,i/40)]),j=spread(K,s),end=K>1e-9?PI/sqrt(K):Infinity
 plotChart('#rmGapPlot',[['gap',pts,'red'],['flat',[[0,0],[6,6]],'neg']],[0,6,-2,10],'Distance walked','Gap for each radian',[[s,j,'','ink']])
 $('#rmGapRead').innerHTML='<b>After s = '+round(s,1)+' the gap is '+round(j*rad*1000,1)+' thousandths, against '+round(s*rad*1000,1)+' on a flat surface.</b> '+(abs(K)<1e-9?'The two agree.':K<0?'The paths are pushed apart. A circle of this radius has the length '+round(2*PI*j,2)+' in place of '+round(2*PI*s,2)+'.':s<end-.05?'The paths will meet at s = '+round(end,2)+'.':abs(s-end)<=.05?'The paths meet here.':'They met at s = '+round(end,2)+' and have crossed.')
})

sliders('#rmEggVars',[['Height as a multiple of the width',.4,2.5,.1,1]],c=>{
 const K=t=>c*c/(c*c*cos(t)**2+sin(t)**2)**2,N=2000;let total=0,area=0
 for(let i=0;i<N;i++){const t=-PI/2+PI*(i+.5)/N,a=2*PI*cos(t)*sqrt(sin(t)**2+c*c*cos(t)**2)*PI/N;area+=a;total+=K(t)*a}
 const R=Math.min(170,140/c),pt=(t,k=1)=>[310+R*cos(t)*k,160-R*c*sin(t)],big=Math.max(c*c,1/c/c);let g=''
 for(let i=0;i<72;i++){const a=i*PI/36,b=a+PI/36;g+=line([pt(a),pt(b)],'red',2+16*K((a+b)/2)/big)}
 $('#rmEggPlot').innerHTML=g+svgTag(20,28,'Thicker for','muted')+svgTag(20,54,'larger K','muted')
 $('#rmEggRead').innerHTML='<b>The total curvature is '+round(total,3)+', and 4π = 12.566.</b> K is '+round(c*c,2)+' at the poles and '+round(1/c/c,2)+' on the equator. The area is '+round(area,2)+'.'+(abs(c-1)<1e-9?' This is a round ball of radius 1.':'')
})

sliders('#rmToneVars',[['Limit λ',1,100,1,30],['Shape: side a as a multiple of 2π',1,3,.1,1]],(m,q)=>{
 const all=[];for(let i=-31;i<=31;i++)for(let j=-11;j<=11;j++){const v=i*i/q/q+j*j*q*q;if(v<=100+1e-9)all.push(v)}
 all.sort((a,b)=>a-b);const steps=[];let k=0
 for(let x=0;x<=100;x+=.25){while(k<all.length&&all[k]<=x+1e-9)k++;steps.push([x,k])}
 const n=all.filter(v=>v<=m+1e-9).length
 plotChart('#rmTonePlot',[['tones',steps,'red'],['Weyl',[[0,0],[100,100*PI]],'neg']],[0,100,0,400],'Limit λ','Number of tones',[[m,n,'','ink']])
 $('#rmToneRead').innerHTML='<b>'+n+' tones have λ ≤ '+m+'. Weyl’s law gives '+round(PI*m,1)+'.</b> The sides are '+round(q,1)+' and '+round(1/q,2)+' times 2π, so the area is always 4π². The lowest tone above 0 has λ = '+round(1/q/q,2)+'.'
})
})();
