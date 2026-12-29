'use strict';
;(function(){
// A number without zeros at its end.
const s=(v,d=2)=>round(v,d).replace(/\.?0+$/,'')
// Circles of radii r and 1 whose centers have the distance a.
sliders('#vaCircles',[['Distance of the centers',.5,4,.25,1.5],['Radius of the second circle',.5,2,.25,1.25]],(a,r)=>{
 const X=v=>220+70*v,Y=v=>170-70*v,x=(1-r*r+a*a)/(2*a),q=1-x*x
 let g=svgSeg(10,170,610,170,'line',2)+'<circle cx="'+X(0)+'" cy="170" r="70" fill="none" stroke="var(--ink)" stroke-width="3"/><circle cx="'+X(a)+'" cy="170" r="'+70*r+'" fill="none" stroke="var(--red)" stroke-width="3"/>'
 g+=svgSeg(X(x),10,X(x),330,'muted',2,'6 5')
 const touch=Math.abs(q)<1e-9
 if(q>1e-9||touch)for(const e of touch?[1]:[1,-1])g+='<circle cx="'+X(x)+'" cy="'+Y(e*Math.sqrt(Math.max(0,q)))+'" r="7" fill="var(--ink)"/>'
 $('#vaCirclesPlot').innerHTML=g
 $('#vaCirclesRead').innerHTML='Subtract the equations: x = '+s(x,3)+', the dashed line. Then y² = '+s(q,3)+'. <b>'+(touch?'One ordinary point, counted twice':q>0?'Two real points, ('+s(x)+', ±'+s(Math.sqrt(q))+')':'Two complex points, ('+s(x)+', ±'+s(Math.sqrt(-q))+'i)')+', and the two circular points [1 : ±i : 0].</b> The total is 4.'
})
// The line of slope m/n through (−1, 0).
sliders('#vaSlope',[['Numerator m',1,12,1,1],['Denominator n',1,12,1,2]],(m,n)=>{
 const X=v=>310+145*v,Y=v=>170-145*v,t=m/n,x=(n*n-m*m)/(n*n+m*m),y=2*m*n/(n*n+m*m)
 const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a),T=[n*n-m*m,2*m*n,n*n+m*m],d=gcd(gcd(T[0],T[1]),T[2]),[a,b,c]=T.map(v=>v/d)
 $('#vaSlopePlot').innerHTML=svgSeg(120,170,500,170,'line',2)+svgSeg(310,10,310,332,'line',2)+'<circle cx="310" cy="170" r="145" fill="none" stroke="var(--ink)" stroke-width="3"/>'+svgSeg(X(-1),Y(0),X(x),Y(y),'red',3)+'<circle cx="'+X(-1)+'" cy="170" r="7" fill="var(--ink)"/><circle cx="'+X(x)+'" cy="'+Y(y)+'" r="8" fill="var(--red)"/>'
 $('#vaSlopeRead').innerHTML='Slope '+m+'/'+n+' gives the point ('+(String(a).replace('-','−'))+'/'+c+', '+b+'/'+c+'). '+(a===0?'<b>This is the top of the circle, and no triangle belongs to it.</b>':'<b>'+Math.abs(a)+'² + '+b+'² = '+c+'²</b>, that is '+a*a+' + '+b*b+' = '+c*c+'.')
})
// Pole orders at the point at infinity of y² = a polynomial of degree 2g + 1.
sliders('#vaPoles',[['Genus g',0,6,1,2],['Largest pole order n',0,15,1,6]],(g,n)=>{
 const has=k=>k%2===0||k>=2*g+1,W=37;let h='',c=0,miss=[]
 for(let k=0;k<=15;k++){const x=14+k*W;if(k<=n)has(k)?c++:miss.push(k);h+='<rect x="'+x+'" y="60" width="'+(W-5)+'" height="60" rx="6" fill="var(--'+(has(k)?(k<=n?'red':'node'):'paper')+')" stroke="var(--'+(k<=n?'ink':'line')+')" stroke-width="2"'+(has(k)?'':' stroke-dasharray="4 4"')+'/>'+svgTag(x+16,148,k,k<=n?'ink':'muted','middle')}
 $('#vaPolesPlot').innerHTML=svgTag(14,40,'Pole orders 0 to 15','muted')+h
 const f=n+1-g
 $('#vaPolesRead').innerHTML='<b>ℓ('+n+'P) = '+c+'.</b> Missing up to '+n+': '+(miss.length?miss.join(', '):'none')+'. The number n + 1 − g is '+s(f)+(c===f?', the same.':', so ℓ(K − nP) = '+(c-f)+'.')
})
// Points of y² = f(x) over the field with p elements, with one point at infinity.
const curves=[['y² = x, genus 0',x=>x,0],['y² = x³ − x, genus 1',(x,p)=>x*x%p*x%p-x,1],['y² = x⁵ − x, genus 2',(x,p)=>{const a=x*x%p;return a*a%p*x%p-x},2],['y² = x⁷ − x, genus 3',(x,p)=>{const a=x*x%p;return a*a%p*a%p*x%p-x},3]]
const primes=[];for(let n=5;n<230;n++){let ok=true;for(let d=2;d*d<=n;d++)if(n%d===0)ok=false;if(ok)primes.push(n)}
const count=(f,p)=>{const r=Array(p).fill(0);for(let y=0;y<p;y++)r[y*y%p]++;let n=1;for(let x=0;x<p;x++)n+=r[((f(x,p)%p)+p)%p];return n}
const table=curves.map(c=>primes.map(p=>count(c[1],p)))
let which=1,at=3
bank('#vaCurve',curves.map(c=>c[0]),i=>{which=i;show()},1)
range($('#vaPrime'),'vaPrimeP','Prime p',0,primes.length-1,1,at,v=>{at=v;show()},v=>primes[v])
function show(){
 const g=curves[which][2],X=p=>30+2.5*p,Y=v=>170-145*v/(2*(g||1)*Math.sqrt(229)),p=primes[at],n=table[which][at],d=n-p-1
 let h=svgSeg(30,170,600,170,'line',2)
 if(g)for(const e of [1,-1]){let path='';for(let x=0;x<=228;x+=2)path+=(x?'L':'M')+X(x).toFixed(1)+' '+Y(e*2*g*Math.sqrt(x)).toFixed(1);h+='<path d="'+path+'" fill="none" stroke="var(--muted)" stroke-width="2"/>'}
 primes.forEach((q,i)=>{h+='<circle cx="'+X(q)+'" cy="'+Y(table[which][i]-q-1).toFixed(1)+'" r="'+(i===at?8:4)+'" fill="var(--'+(i===at?'red':'ink')+')"/>'})
 $('#vaCountPlot').innerHTML=h+svgTag(30,28,'N − (p + 1)','muted')+svgTag(600,162,'p','muted','end')
 $('#vaCountRead').innerHTML='For p = '+p+' the curve has N = '+n+' points. <b>N − (p + 1) = '+s(d)+'</b>, and Weil’s bound 2g√p is '+s(2*g*Math.sqrt(p),1)+'.'
}
practice('#vaPractice',[
 ['In how many points do a cubic and a quartic without a common component meet, counted with multiplicity?','points',12,.01,'Multiply the degrees.','3 × 4 = 12.'],
 ['What is the genus of a smooth plane curve of degree 5?','holes',6,.01,'(n − 1)(n − 2)/2.','4 × 3/2 = 6.'],
 ['A curve has genus 4. What is the degree of a canonical divisor K?','points',6,.01,'2g − 2.','8 − 2 = 6.'],
 ['A curve of genus 1 over the field with 25 elements has N points. What is the largest N that Weil’s bound allows?','points',36,.01,'q + 1 + 2g√q.','25 + 1 + 10 = 36.']
])
})();
