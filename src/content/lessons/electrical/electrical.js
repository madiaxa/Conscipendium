;(function(){
'use strict';
const el=id=>document.getElementById(id)
const fmt=(v,p=3)=>Number.isFinite(v)?Number(v.toFixed(p)).toString():'∞'
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]]
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]]
const div=(a,b)=>{const d=b[0]**2+b[1]**2;return d<1e-24?null:[(a[0]*b[0]+a[1]*b[1])/d,(a[1]*b[0]-a[0]*b[1])/d]}
const polar=(a,t)=>[a[0]*Math.cos(t)-a[1]*Math.sin(t),a[0]*Math.sin(t)+a[1]*Math.cos(t)]
const mag=a=>Math.hypot(...a)
const gamma=z=>div(sub(z,[1,0]),add(z,[1,0]))
const impedance=g=>div(add([1,0],g),sub([1,0],g))
const complex=(z,unit='')=>z?fmt(z[0])+(z[1]<-1e-9?' − j':' + j')+fmt(Math.abs(z[1]))+unit:'open (infinite impedance)'
const svgText=(x,y,s,a='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+a+'" fill="currentColor" font-size="12">'+s+'</text>'
const bind=(ids,draw)=>{for(const id of ids)el(id).addEventListener('input',draw);draw()}
bind(['eeLoad'],()=>{
 const r=+el('eeLoad').value,rp=10*r/(10+r),v=5*rp/(10+rp)
 el('eeLoadValue').textContent=r+' kΩ'
 el('eeDividerRead').textContent='Loaded resistance '+fmt(rp)+' kΩ; loaded output '+fmt(v)+' V; unloaded output 2.5 V. Error '+fmt(100*(v/2.5-1),1)+'%.'
 el('eeDividerPlot').innerHTML='<path d="M140 165H580" stroke="currentColor"/><rect x="140" y="38" width="400" height="30" fill="var(--muted)"/><rect x="140" y="95" width="'+(160*v)+'" height="30" fill="var(--red)"/>'+svgText(130,58,'Unloaded','end')+svgText(130,115,'Loaded','end')+svgText(550,58,'2.5 V','start')+svgText(150+160*v,115,fmt(v)+' V','start')
})
function response(t,a,w){
 const d=a*a-w*w
 if(Math.abs(d)<1e-5)return 1-Math.exp(-a*t)*(1+a*t)
 if(d<0){const b=Math.sqrt(-d);return 1-Math.exp(-a*t)*(Math.cos(b*t)+a/b*Math.sin(b*t))}
 const b=Math.sqrt(d),p=-a+b,q=-a-b
 return 1+(q*Math.exp(p*t)-p*Math.exp(q*t))/(p-q)
}
bind(['eeDamp'],()=>{
 const r=+el('eeDamp').value,a=r/.02,w=10000
 el('eeDampValue').textContent=r+' Ω';const pts=[]
 for(let i=0;i<=240;i++){const t=i/240*.002;pts.push((50+i/240*540).toFixed(2)+','+(205-response(t,a,w)*85).toFixed(2))}
 el('eeRlcPlot').innerHTML='<path d="M50 30V205H590 M50 120H590" stroke="currentColor" stroke-opacity=".5" fill="none"/><polyline points="'+pts.join(' ')+'" stroke="var(--red)" stroke-width="3" fill="none"/>'+svgText(46,123,'1 V','end')+svgText(46,208,'0','end')+svgText(50,225,'0 ms')+svgText(320,225,'1 ms')+svgText(580,225,'2 ms')
 el('eeRlcRead').textContent=(r<200?'Underdamped (oscillatory)':r===200?'Critically damped (repeated pole)':'Overdamped (distinct real poles)')+'. At 1 ms, '+fmt(response(.001,a,w))+' V.'
})
// Parameterize each Smith arc in impedance space; project by the bilinear map.
// Only passive impedances are drawn, so the locus stays inside the unit disk.
const cx=310,cy=245,R=207
const X=g=>cx+R*g[0],Y=g=>cy-R*g[1]
const path=points=>points.map((g,i)=>(i?'L':'M')+X(g).toFixed(2)+' '+Y(g).toFixed(2)).join('')
const circleMarker=(g,stroke)=>'<circle cx="'+X(g)+'" cy="'+Y(g)+'" r="7" fill="var(--paper)" stroke="'+stroke+'" stroke-width="3"/>'
let grid='<circle cx="'+cx+'" cy="'+cy+'" r="'+R+'" stroke="currentColor" stroke-width="2" fill="none"/><path d="M103 245H517" stroke="currentColor" stroke-width="1.5"/>'
for(const r of [.2,.5,1,2,5]){
 const center=r/(1+r),rad=1/(1+r)
 grid+='<circle cx="'+(cx+R*center)+'" cy="'+cy+'" r="'+(R*rad)+'" fill="none" stroke="currentColor" stroke-opacity=".36"/>'
 const g=gamma([r,0]);grid+=svgText(X(g),cy+16,r)
}
for(const x of [-5,-2,-1,-.5,-.2,.2,.5,1,2,5]){
 const pts=[];for(let i=0;i<=180;i++){const r=i===180?1e10:Math.tan(i/180*Math.PI/2);pts.push(gamma([r,x]))}
 const g=gamma([0,x]);grid+='<path d="'+path(pts)+'" stroke="currentColor" stroke-opacity=".32" fill="none"/>'+svgText(cx+(R+17)*g[0],cy-(R+17)*g[1]+4,(x>0?'+':'')+x)
}
grid+=svgText(310,22,'Inductive (+x)')+svgText(310,480,'Capacitive (−x)')+svgText(92,264,'Short','end')+svgText(528,264,'Open','start')+svgText(310,229,'Match')
const ids=['eeZ0','eeR','eeX','eeLen','eeSeries']
function smith(){
 const [z0,r,x,l,s]=ids.map(id=>+el(id).value)
 for(const id of ids)el(id+'V').textContent=fmt(+el(id).value)
 const g=gamma([r/z0,x/z0]),gi=polar(g,-4*Math.PI*l),zi=impedance(gi)
 const zc=zi?add(zi,[0,s/z0]):null,gc=zc?gamma(zc):[1,0]
 const ratio=mag(gc),loadRatio=mag(g),pathPts=[]
 for(let i=0;i<=150;i++)pathPts.push(polar(g,-4*Math.PI*l*i/150))
 const readZ=z=>z?complex(z.map(n=>n*z0),' Ω'):'open (infinite impedance)'
 let gMarkup=grid+'<circle cx="'+cx+'" cy="'+cy+'" r="'+(R*loadRatio)+'" fill="none" stroke="var(--muted)" stroke-width="2" stroke-dasharray="6 5"/>'
 gMarkup+='<path d="'+path(pathPts)+'" fill="none" stroke="var(--neg)" stroke-width="4"/>'
 if(zi){const points=[];for(let i=0;i<=100;i++)points.push(gamma(add(zi,[0,s/z0*i/100])));gMarkup+='<path d="'+path(points)+'" fill="none" stroke="var(--red)" stroke-width="3" stroke-dasharray="8 4"/>'}
 gMarkup+=circleMarker(g,'var(--neg)')+'<rect x="'+(X(gi)-5)+'" y="'+(Y(gi)-5)+'" width="10" height="10" fill="var(--paper)" stroke="currentColor" stroke-width="2"/><path d="M'+X(gc)+' '+(Y(gc)-9)+'L'+(X(gc)+9)+' '+Y(gc)+'L'+X(gc)+' '+(Y(gc)+9)+'L'+(X(gc)-9)+' '+Y(gc)+'Z" fill="none" stroke="var(--red)" stroke-width="3"/>'
 el('eeSmith').innerHTML=gMarkup
 const vswr=ratio>=1-1e-10?'∞':fmt((1+ratio)/(1-ratio))
 const rl=ratio<1e-10?'∞':fmt(-20*Math.log10(Math.min(1,ratio)),2)
 el('eeSmithRead').textContent='Load z = '+complex([r/z0,x/z0])+'. Load Γ = '+complex(g)+'. At input: '+readZ(zi)+', Γ = '+complex(gi)+'. After series compensation: '+readZ(zc)+', Γ = '+complex(gc)+'. Reflected power '+fmt(100*ratio**2,2)+'%; VSWR '+vswr+'; return loss '+rl+' dB.'
}
bind(ids,smith)
el('eeSmithReset').addEventListener('click',()=>{[50,100,50,0,0].forEach((v,i)=>el(ids[i]).value=v);smith()})
})();
