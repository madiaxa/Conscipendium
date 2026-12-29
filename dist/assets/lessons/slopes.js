'use strict';
;(function(){
const factors=n=>{const f=[];for(let p=2;n>1;p++){let k=0;while(n%p===0){n/=p;k++}if(k)f.push([p,k])}return f}
sliders('#slDeg',[['Number n in s = ne',1,60,1,12],['Length c of the generator',.2,3,.1,.5]],(n,c)=>{
 const f=factors(n),zero=Math.log(n),size=Math.log(n*c),d=-Math.log(c)||0
 $('#slDegRead').innerHTML='Zeros at primes: '+(f.length?f.map(([p,k])=>k+' × ln '+p).join(' + '):'none')+' = '+round(zero,3)+'. The length of s is '+round(n*c,1)+', with logarithm '+round(size,3)+'. <b>The degree is '+round(zero,3)+' − ('+round(size,3)+') = '+round(d,3)+'.</b>'
})
sliders('#slPoly',[['Height y',.5,4,.05,1],['Shift x',0,.5,.05,0]],(y,x)=>{
 const list=[]
 for(let b=0;b<=6;b++)for(let a=-6;a<=6;a++){let p=Math.abs(a),q=b;while(q)[p,q]=[q,p%q];if(p===1&&(b||a>0))list.push(-.5*Math.log(((a+b*x)**2+(b*y)**2)/y))}
 const top=Math.max(...list),X=r=>90+r*220,Y=d=>165-110*d,up=top>1e-9
 let g=svgSeg(70,Y(0),570,Y(0),'line',1.5)+svgTag(14,26,'degree','muted')+[0,1,2].map(r=>svgTag(X(r),318,'rank '+r,'muted','middle')+svgSeg(X(r),40,X(r),292,'line',1)).join('')
 for(const d of list)if(Y(d)<292)g+='<circle cx="'+X(1)+'" cy="'+Y(d).toFixed(1)+'" r="5" fill="var(--neg)"/>'
 g+='<path d="M'+X(0)+' '+Y(0)+(up?'L'+X(1)+' '+Y(top).toFixed(1):'')+'L'+X(2)+' '+Y(0)+'" fill="none" stroke="var(--red)" stroke-width="4"/>'
 g+=[0,2].map(r=>'<circle cx="'+X(r)+'" cy="'+Y(0)+'" r="7" fill="var(--red)"/>').join('')
 $('#slPolyPlot').innerHTML=g
 $('#slPolyRead').innerHTML='The densest line has degree '+round(top,3)+'. '+(up?'<b>The lattice is unstable.</b> The string has a corner at rank 1, with slopes '+round(top,3)+' and '+round(-top,3)+'.':'<b>The lattice is semistable.</b> No line rises above the straight string from (0, 0) to (2, 0).')
})
})();
