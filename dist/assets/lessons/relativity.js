'use strict';
;(function(){
const c=299.792458 // meters per microsecond
sliders('#reMuon',[['Speed, as a part of c',.9,.999,.001,.995],['Height (m)',200,10000,1,1917]],(b,h)=>{
 const g=1/Math.sqrt(1-b*b),f=(x,k)=>Math.exp(-x/(b*c*2.197*k)),A=[],B=[];for(let i=0;i<=300;i++){const x=h*i/300;A.push([x,100*f(x,g)]);B.push([x,100*f(x,1)])}
 plotChart('#reMuonPlot',[['slow clocks',A,'red'],['equal clocks',B,'ink']],[0,h,0,100],'distance (m)','surviving (%)')
 const small=v=>v<.01?'less than 0.01%':round(v,v<1?2:1)+'%'
 $('#reMuonRead').innerHTML='With γ = '+round(g,2)+', <b>'+small(100*f(h,g))+'</b> arrive. If moving clocks kept your time, it would be only '+small(100*f(h,1))+'. For the muons the way is '+commas(h/g)+' m long.'
})
sliders('#reOrder',[['Place x of B (light-seconds)',0,4,.5,3],['Time t of B (s)',0,4,.5,1],['Speed of the observer, as a part of c',-.9,.9,.05,0]],(x,t,v)=>{
 const g=1/Math.sqrt(1-v*v),tt=g*(t-v*x),xx=g*(x-v*t),s=t*t-x*x,X=a=>250+a*68,Y=a=>300-a*68
 let q=svgSeg(20,Y(0),600,Y(0),'muted',2)+svgSeg(X(0),20,X(0),365,'muted',2)+svgSeg(X(-.95),Y(-.95),X(4),Y(4),'line',3)+svgSeg(X(.95),Y(-.95),X(-3.3),Y(3.3),'line',3)
 const cut=(dx,dy)=>{const k=Math.min(dx?5/Math.abs(dx):1e9,dy?(dy>0?4:.9)/Math.abs(dy):1e9),m=Math.min(dx?3.3/Math.abs(dx):1e9,dy?(dy>0?.9:4)/Math.abs(dy):1e9);return [k,m]}
 {const [k,m]=cut(1,v);q+=svgSeg(X(-m),Y(-m*v),X(k),Y(k*v),'red',3,'9 6')}
 {const [k,m]=cut(v,1);q+=svgSeg(X(-m*v),Y(-m),X(k*v),Y(k),'red',3)}
 q+='<circle cx="'+X(0)+'" cy="'+Y(0)+'" r="8" fill="var(--ink)"/><circle cx="'+X(x)+'" cy="'+Y(t)+'" r="8" fill="var(--red)"/>'+svgTag(X(0)-14,Y(0)+26,'A','ink','end')+svgTag(X(x)+14,Y(t)+(t>3.6?26:-10),'B','red')+svgTag(600,Y(0)+26,'x','muted','end')+svgTag(X(0)-12,34,'t','muted','end')
 $('#reOrderPlot').innerHTML=q
 $('#reOrderRead').innerHTML=(x===0&&t===0?'Both events are the same one. ':'')+'For the moving observer B happens at t′ = <b>'+round(Math.abs(tt)<5e-4?0:tt,2)+' s</b> and x′ = '+round(Math.abs(xx)<5e-4?0:xx,2)+' light-seconds, '+(Math.abs(tt)<5e-4?'at the same time as A':tt>0?'after A':'<b>before A</b>')+'. All find t² − x² = '+round(s,2)+(s>0?', which is timelike. No speed below c changes the order.':s<0?', which is spacelike. The order depends on the observer.':', which is lightlike.')
})
let kind=0,T=3;const m=.938272
const usable=(t,k)=>k?2*(t+m):Math.sqrt(2*m*m+2*m*(t+m))
function drawColl(){
 const pts=k=>Array.from({length:201},(_,i)=>[8*i/200,usable(8*i/200,k)]),E=usable(T,kind),need=4*m,ok=E>=need-1e-3
 plotChart('#reCollPlot',[['two beams',pts(1),'ink'],['target at rest',pts(0),'red']],[0,8,0,10],'kinetic energy (GeV)','usable (GeV)',[[T,E,'',kind?'ink':'red']])
 $('#reCollRead').innerHTML='The usable energy is <b>'+round(E,2)+' GeV</b>. Four protons need '+round(need,2)+' GeV, so the reaction is <b>'+(ok?'possible':'not possible')+'</b>.'+(kind&&E>10?' The point lies above the drawing.':'')
}
sliders('#reColl',[['Kinetic energy of each beam proton (GeV)',.1,8,.01,3]],t=>{T=t;drawColl()})
bank('#reCollKind',['Target at rest','Two beams, head on'],k=>{kind=k;drawColl()})
practice('#rePractice',[
['A clock flies past you at 0.8c. How many seconds pass on your clocks while it ticks 3 s?','s',5,.01,'Compute γ first.','γ = 1/√(1 − 0.64) = 1/0.6, and 3/0.6 = 5 s.'],
['A ship at 0.5c fires a probe forward at 0.5c relative to the ship. What is the speed of the probe for you, as a part of c?','c',.8,.002,'Speeds do not simply add.','(0.5 + 0.5)/(1 + 0.25) = 0.8.'],
['Two events are 5 s apart in time and 3 light-seconds apart in space. How much time passes on a clock that is present at both?','s',4,.01,'Use the interval.','√(25 − 9) = 4 s.'],
['A particle has the energy 13 GeV and the momentum 5 GeV/c. What is its mass?','GeV/c²',12,.01,'E² − p² is the same for all.','√(169 − 25) = 12 GeV/c².'],
['Two photons of 3 GeV and 12 GeV fly in exactly opposite directions. What is the mass of the pair?','GeV/c²',12,.01,'Add the four-momenta and square.','√(15² − 9²) = √144 = 12 GeV/c².']])
})();
