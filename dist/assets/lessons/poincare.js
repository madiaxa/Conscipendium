'use strict';
;(function(){
sliders('#pcPer',[['Width of the bump',.05,.8,.05,.2]],w=>{
 const f=x=>Math.exp(-Math.PI*(x/w)**2)/w,F=x=>{let s=0;for(let n=-8;n<=8;n++)s+=f(x+n);return s}
 const xs=Array.from({length:321},(_,i)=>-2+i/80),top=Math.max(1.4,F(0))*1.05
 plotChart('#pcPerPlot',[['sum of copies',xs.map(x=>[x,F(x)]),'red'],['one bump',xs.map(x=>[x,f(x)]),'neg']],[-2,2,0,top],'x','height')
 $('#pcPerRead').innerHTML='The sum repeats after every step of 1. It runs from '+round(F(.5),2)+' to '+round(F(0),2)+'. '+(F(0)-F(.5)<.02?'<b>It is almost constant</b>, because the copies overlap so much.':'Its average over one period is always 1, the area of one bump.')
})
const J=(k,x)=>{let s=0;for(let i=0;i<400;i++){const t=Math.PI*(i+.5)/400;s+=Math.cos(k*t-x*Math.sin(t))}return s/400}
const gcd=(a,b)=>b?gcd(b,a%b):a
const K=(n,c)=>{let s=0;for(let x=1;x<=c;x++)if(gcd(x,c)===1){let y=1;while(x*y%c!==1%c)y++;s+=Math.cos(2*Math.PI*(x+n*y)/c)}return s}
const term={},part=(n,c)=>term[n+' '+c]??=K(n,c)/c*J(11,4*Math.PI*Math.sqrt(n)/c)
const tau=[1,-24,252,-1472,4830],num=(x,d)=>(x<0?'−':'')+Math.abs(x).toFixed(d).replace(/\B(?=(\d{3})+(?!\d)\.)/g,',')
sliders('#pcTau',[['Largest c in the sum',1,20,1,1]],C=>{
 const p=tau.map((_,i)=>{const n=i+1;let s=0;for(let c=1;c<=C;c++)s+=part(n,c);return (n===1?1:0)+2*Math.PI*n**5.5*s})
 $('#pcTauTable').innerHTML='<thead><tr><th>n</th>'+tau.map((_,i)=>'<th>'+(i+1)+'</th>').join('')+'</tr></thead><tbody><tr><th>Ratio p₁(n)/p₁(1)</th>'+p.map(x=>'<td>'+num(x/p[0],2)+'</td>').join('')+'</tr><tr><th>τ(n)</th>'+tau.map(t=>'<td>'+commas(t).replace('-','−')+'</td>').join('')+'</tr></tbody>'
 const worst=Math.max(...p.map((x,i)=>Math.abs(x/p[0]-tau[i])))
 $('#pcTauRead').innerHTML='p₁(1) is '+round(p[0],4)+'. '+(worst<.1?'<b>All five ratios are within 0.1 of whole numbers.</b>':'The largest distance from τ(n) is '+num(worst,1)+'.')
})
sliders('#pcHoro',[['Wave number m',1,5,1,2],['Points on the line',2,24,1,4]],(m,P)=>{
 const y=.25;let s=0
 for(let j=0;j<P;j++){
  const x=j/P;let a=1,b=0
  for(let n=1;n<60;n++){const r=Math.exp(-2*Math.PI*n*y),u=1-r*Math.cos(2*Math.PI*n*x),v=-r*Math.sin(2*Math.PI*n*x);for(let k=0;k<24;k++)[a,b]=[a*u-b*v,a*v+b*u]}
  const r=Math.exp(-2*Math.PI*y),t=2*Math.PI*x*(1-m);s+=r*(a*Math.cos(t)-b*Math.sin(t))
 }
 const got=s/P*Math.exp(2*Math.PI*m*y),near=Math.abs(got-tau[m-1])<.5
 $('#pcHoroRead').innerHTML='The average over '+P+' points gives <b>'+num(got,2)+'</b> for the coefficient of q'+(m>1?'<sup>'+m+'</sup>':'')+'. The true value is '+commas(tau[m-1]).replace('-','−')+'. '+(near?'The line has been sampled finely enough.':'Use more points.')
})
const oddPrimes=[];for(let p=3;p<=199;p++){let ok=true;for(let d=2;d*d<=p;d++)if(p%d===0)ok=false;if(ok)oddPrimes.push(p)}
let kept=0,ratios=[]
sliders('#pcKloos',[['Number n',1,30,1,1],['Largest prime',11,199,2,101]],(n,P)=>{
 if(kept!==n){kept=n;ratios=oddPrimes.map(p=>[p,K(n,p)/Math.sqrt(p)])}
 const list=ratios.filter(([p])=>p<=P),X=p=>50+540*p/P,Y=v=>140-48*v
 $('#pcKloosPlot').innerHTML='<rect x="50" y="'+Y(2)+'" width="548" height="'+(Y(-2)-Y(2))+'" fill="var(--soft)"/>'+[2,0,-2].map(v=>svgSeg(50,Y(v),598,Y(v),v?'neg':'muted',v?2.5:1.5)+svgTag(42,Y(v)+8,String(v).replace('-','−'),'muted','end')).join('')+list.map(([p,v])=>'<circle cx="'+X(p).toFixed(1)+'" cy="'+Y(v).toFixed(1)+'" r="6" fill="var(--red)"/>').join('')+svgTag(324,285,'primes p from 3 to '+P,'muted','middle')
 const top=list.reduce((a,b)=>Math.abs(b[1])>Math.abs(a[1])?b:a)
 $('#pcKloosRead').innerHTML='The band holds <b>all '+list.length+' dots</b>. The one farthest from 0 belongs to p = '+top[0]+', where K(1, '+n+'; '+top[0]+') is '+num(top[1]*Math.sqrt(top[0]),2)+' and the limit 2√p is '+num(2*Math.sqrt(top[0]),2)+'.'
})
})();
