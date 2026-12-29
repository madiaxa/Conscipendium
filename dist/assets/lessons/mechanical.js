'use strict';
const mRed='var(--red)',mBlue='var(--neg)',mInk='var(--ink)';
function pathME(d,c=mInk,w=2,fill='none'){return '<path d="'+d+'" fill="'+fill+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round"/>'}
function labelME(x,y,v,c=mInk,a='middle'){return '<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="'+a+'" font-size="17">'+v+'</text>'}
function arrowME(x,y,z,c){
 const s=Math.sign(z-y);return pathME('M'+x+' '+y+'V'+z+'m-6 '+(-10*s)+'l6 '+10*s+' 6 '+(-10*s),c,3)
}
function beam(p,a,h){
 const b=2-a,RA=p*b/2,RB=p*a/2,M=p*a*b/2,I=.04*h**3/12;
 return {RA,RB,M,sigma:M*h/(2*I*1e6),def:p*a*a*b*b*1000/(6*200e9*I)}
}
let force=1000,pos=.6,depth=80;
function beamView(){
 const {RA,RB,M,sigma,def}=beam(force,pos,depth/1000),x=100+260*pos;
 const vy=202-RA/force*48,zy=202+RB/force*48;
 let s=pathME('M100 83H620',mInk,9)+pathME('M83 111L100 89 117 111ZM603 111L620 89 637 111Z',mInk,2,'var(--soft)')+'<circle cx="612" cy="116" r="4" fill="var(--ink)"/><circle cx="628" cy="116" r="4" fill="var(--ink)"/>';
 s+=arrowME(100,76,25,mBlue)+arrowME(620,76,25,mBlue);
 s+=arrowME(x,40,77,mRed)+labelME(x,33,force+' N',mRed)+labelME(81,18,Math.round(RA)+' N',mBlue)+labelME(639,18,Math.round(RB)+' N',mBlue);
 s+=labelME(63,105,'A')+labelME(657,105,'B')+labelME(360,117,'a = '+pos.toFixed(2)+' m from A');
 s+=pathME('M100 202H620 M100 321H620','var(--muted)',1.4)+labelME(16,208,'V (N)',mBlue,'start')+labelME(10,326,'M (N m)',mRed,'start');
 s+=pathME('M100 202V'+vy+'H'+x+'V'+zy+'H620V202',mBlue,3)+labelME((100+x)/2,vy-8,Math.round(RA),mBlue)+labelME((620+x)/2,zy+18,Math.round(-RB),mBlue);
 s+=pathME('M100 321L'+x+' 277L620 321',mRed,3,'var(--tint)')+labelME(x,267,round(M,1),mRed);
 $('#beamPlot').innerHTML=s;$('#beamReport').innerHTML='<span>Peak moment <b>'+round(M,1)+' N m</b></span><span>Stress <b>'+round(sigma,2)+' MPa</b></span><span>Deflection at load <b>'+round(def,3)+' mm</b></span>'
}
const bc=$('#beamControls');
const beamSliders=[range(bc,'P','Force (N)',100,2000,50,force,v=>{force=v;beamView()}),range(bc,'a','Distance a (m)',.2,1.8,.05,pos,v=>{pos=v;beamView()}),range(bc,'thick','Depth (mm)',50,120,5,depth,v=>{depth=v;beamView()})];
$('#beamReset').onclick=()=>beamSliders.forEach((r,i)=>{r.value=[1000,.6,80][i];r.oninput()});beamView();
let damping=.15,ratio=1;
const amp=(z,r)=>1/Math.hypot(1-r*r,2*z*r);
function vibration(){
 const mag=amp(damping,ratio),peak=damping<Math.SQRT1_2?Math.sqrt(1-2*damping**2):0;
 const high=Math.max(2,Math.ceil(amp(damping,peak)*1.1)),x=u=>50+196*u,y=v=>233-200*v/high;
 let s='',d='';
 for(let j=0;j<=4;j++)s+=pathME('M50 '+y(j*high/4)+'H638','var(--line)',1)+labelME(24,y(j*high/4)+5,j*high/4);
 for(let j=0;j<=3;j+=.5)s+=labelME(x(j),258,j);
 for(let k=0;k<=600;k++){const r=k/200;d+=(k?'L':'M')+x(r).toFixed(2)+' '+y(amp(damping,r)).toFixed(2)}
 s+=labelME(48,20,'X / (F₀/k)',mInk,'start')+labelME(663,257,'r')+pathME('M246 33V233',mBlue,1)+pathME(d,mRed,3)+'<circle cx="'+x(ratio)+'" cy="'+y(mag)+'" r="6" fill="'+mInk+'"/>';
 $('#vibration').innerHTML=s;
 $('#oscRead').textContent='Magnification '+round(mag)+' ×   ·   Phase lag '+round(Math.atan2(2*damping*ratio,1-ratio*ratio)*180/Math.PI,1)+'°   ·   Peak at r = '+round(peak)
}
range($('#oscControls'),'zetaV','Damping ratio ζ',.03,1.3,.01,damping,v=>{damping=v;vibration()});
range($('#oscControls'),'freq','Frequency ratio r',0,3,.01,ratio,v=>{ratio=v;vibration()});vibration();
let flow=3,pipe=10,heat=600;
function loopModel(litres,dmm,watts){
 const Q=litres/60000,D=dmm/1000,V=4*Q/(Math.PI*D*D),Re=1e6*V*D,f=Re<2300?64/Re:Re>=4000&&Re<=1e5?.3164/Re**.25:null;
 const dp=f===null?null:(f*4/D+3)*500*V*V;
 return {V,Re,f,dp,W:dp===null?null:dp*Q/.60,dT:watts/(4180*Q*1000)}
}
function flowView(){
 const {V,Re,f,dp,W,dT}=loopModel(flow,pipe,heat);
 $('#flowRead').innerHTML='<table><tr><th>Fluid speed</th><td>'+round(V)+' m/s</td></tr><tr><th>Reynolds number</th><td>'+Math.round(Re)+' · '+(f===null?'Transition':Re<2300?'Laminar':'Turbulent')+'</td></tr><tr><th>Temperature rise</th><td>'+round(dT,2)+' K</td></tr><tr><th>Darcy factor</th><td>'+(f===null?'Uncertain':round(f,4))+'</td></tr><tr><th>Pressure drop</th><td>'+(f===null?'Uncertain':round(dp/1000)+' kPa')+'</td></tr><tr><th>Shaft power</th><td>'+(f===null?'Uncertain':round(W,4)+' W')+'</td></tr></table>'
}
range($('#flowControls'),'Lpm','Flow (L/min)',.5,10,.1,flow,v=>{flow=v;flowView()});
range($('#flowControls'),'dia','Tube bore (mm)',6,25,1,pipe,v=>{pipe=v;flowView()});
range($('#flowControls'),'loadW','Heat input (W)',100,1500,50,heat,v=>{heat=v;flowView()});flowView();