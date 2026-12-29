'use strict';
;(function(){
const mean=x=>45+60*(x-.5)**2
sliders('#routeSet',[['Shortcut share (%)',0,100,1,50],['Toll in minutes',0,90,1,0]],(share,toll)=>{
 const x=share/100,eq=Math.max(0,1-toll/60)
 const X=u=>60+455*u,Y=u=>180-(mean(u)-45)*8
 const line=Array.from({length:101},(_,i)=>X(i/100)+','+Y(i/100)).join(' ')
 const label=(x,y,s)=>'<text x="'+x+'" y="'+y+'" fill="var(--ink)" text-anchor="middle" font-size="19">'+s+'</text>'
 $('#routePlot').innerHTML='<path d="M60 40V198H515 M60 180H515 M60 60H515" stroke="var(--muted)" fill="none"/>'+label(30,66,60)+label(30,186,45)+label(60,226,'0%')+label(287,226,'50%')+label(515,226,'100%')+label(287,25,'Mean minutes on the road')+
 '<polyline points="'+line+'" stroke="var(--ink)" stroke-width="4" fill="none"/><circle cx="'+X(eq)+'" cy="'+Y(eq)+'" r="12" stroke="var(--red)" stroke-width="4" fill="none"/><circle cx="'+X(x)+'" cy="'+Y(x)+'" r="6" fill="var(--ink)"/>'
 const diff=60*x+toll-60
 const advice=Math.abs(x-eq)<1e-8?'Stable flow.':diff>0?'Drivers prefer the fixed road.':'Drivers prefer the shortcut.'
 $('#routeRead').textContent='Dot at '+share+'%. Mean travel '+round(mean(x),2)+' min. Shortcut including toll '+round(60*x+toll,1)+' versus 60. '+advice+' Ring at equilibrium '+round(eq*100,1)+'% with mean travel '+round(mean(eq),2)+' min.'
})
sliders('#bidSet',[['Kim reports',0,25,1,7],['Jo values the block at',7,22,1,12]],(bid,jo)=>{
 const wins=bid+6>jo,price=wins?jo-6:0
 $('#bidRead').textContent=(wins?'Kim and Lee win. Lee pays '+Math.max(0,jo-bid)+'.':'Jo wins and pays '+(bid+6)+'.')+' Kim pays '+price+' and gains '+(wins?7-price:0)+'. True total value '+(wins?13:jo)+'.'
})
})();
