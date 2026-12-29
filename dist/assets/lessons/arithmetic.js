'use strict';
;(function(){
const gcd=(a,b)=>b?gcd(b,a%b):a
const neg=n=>String(n).replace('-','−')
const frac=(a,b)=>{const g=gcd(a,b)||1;return b/g===1?String(a/g):a/g+'/'+b/g}
// One heap, bundles of different sizes
sliders('#arPlace',[['Matches',1,120,1,50],['Size of a bundle',2,12,1,10]],(n,b)=>{
 const digits=[];let r=n;do{digits.unshift(r%b);r=Math.floor(r/b)}while(r)
 const k=digits.length;let g=''
 if(k<=3){
  digits.forEach((d,i)=>{const place=k-1-i,left=20+i*600/k,w=600/k-14
   g+=svgTag(left,24,d+' '+(d===1?['single','bundle','box'][place]:['singles','bundles','boxes'][place]),place===k-1?'red':'ink')
   const cols=place===2?2:3,cw=Math.min(w/cols,70)
   for(let j=0;j<d;j++){const x=left+(j%cols)*cw,y=42+Math.floor(j/cols)*46,size=place===2?38:place?30:0
    g+=place?'<rect x="'+x+'" y="'+y+'" width="'+(place===2?Math.min(cw-8,56):16)+'" height="'+size+'" rx="3" fill="var(--node)" stroke="var(--'+(place===2?'red':'ink')+')" stroke-width="2"/>':svgSeg(x+8,y,x+8,y+30,'ink',4)
   }})
 }else g=svgTag(20,60,'This bundle size needs '+k+' places:','muted')+digits.map((d,i)=>svgTag(40+i*80,120,d,'red')+svgTag(40+i*80,150,'× '+commas(b**(k-1-i)),'muted')).join('')
 $('#arPlacePlot').innerHTML=g
 $('#arPlaceRead').innerHTML='<b>'+n+' matches are written '+(b>10?digits.join(' | '):digits.join(''))+' in bundles of '+b+'.</b> '+digits.map((d,i)=>d+' × '+commas(b**(k-1-i))).join(' + ')+' = '+n+(b>10?'. Bundles of more than ten need more signs than 0 to 9, so the places are separated here.':'.')
})
// Partial products
sliders('#arRect',[['First number',2,29,1,23],['Second number',2,19,1,14]],(a,b)=>{
 const s=Math.min(560/a,270/b),x0=40,y0=36,A=[a-a%10,a%10].filter(Boolean),B=[b-b%10,b%10].filter(Boolean),parts=[];let g='',y=y0
 for(const v of B){let x=x0;for(const u of A){const w=u*s,h=v*s;parts.push([u,v]);g+='<rect x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+h.toFixed(1)+'" fill="var(--'+(u>=10&&v>=10?'node':'paper')+')" stroke="var(--red)" stroke-width="2"/>'
   if(w>34&&h>18)g+=svgTag(x+w/2,y+h/2+6,u*v,'ink','middle')
   if(v===B[0])g+=svgTag(x+w/2,y0-10,u,'muted','middle')
   if(u===A[0])g+=svgTag(x0-8,y+h/2+6,v,'muted','end')
   x+=w}y+=v*s}
 $('#arRectPlot').innerHTML=g
 $('#arRectRead').innerHTML='<b>'+a+' × '+b+' = '+commas(a*b)+'.</b> '+(parts.length>1?parts.map(([u,v])=>u+' × '+v+' = '+u*v).join(', ')+'. The parts add up to the product.':'There is nothing to cut at a ten here.')
})
// Arrows on the number line
let minus=0,pair=[4,-3]
function walk(){
 const [a,b]=pair,end=minus?a-b:a+b,X=v=>310+v*14.2;let g=svgSeg(X(-20.5),110,X(20.5),110,'ink',2)
 for(let v=-20;v<=20;v++){g+=svgSeg(X(v),v%5?106:102,X(v),v%5?114:118,'ink',1.5);if(v%5===0)g+=svgTag(X(v),140,neg(v),v?'muted':'ink','middle')}
 if(a)g+=svgArrow(X(0),82,X(a),82,'ink',4)
 if(b)g+=svgArrow(X(a),56,X(end),56,'red',4)+svgSeg(X(a),50,X(a),110,'muted',1,'4 4')
 g+='<circle cx="'+X(end)+'" cy="110" r="7" fill="var(--red)"/>'
 $('#arLinePlot').innerHTML=g
 const w=n=>n<0?'('+neg(n)+')':n,dir=end-a
 $('#arLineRead').innerHTML='<b>'+neg(a)+(minus?' − ':' + ')+w(b)+' = '+neg(end)+'.</b> '+(b?'The second arrow has the length '+Math.abs(b)+' and points to the '+(dir>0?'right':'left')+'. '+(minus?'It is the arrow of '+neg(b)+' turned around, so the result equals '+neg(a)+' + '+w(-b)+'.':''):'The second number is 0, so nothing moves.')
}
bank('#arLineKind',['Add','Subtract'],i=>{minus=i;walk()},0)
sliders('#arLine',[['First number',-10,10,1,4],['Second number',-10,10,1,-3]],(a,b)=>{pair=[a,b];walk()})
// Two fractions
sliders('#arFrac',[['First numerator',0,12,1,3],['First denominator',1,12,1,4],['Second numerator',0,12,1,5],['Second denominator',1,12,1,7]],(a,b,c,d)=>{
 const n=b*d/gcd(b,d),p=a*n/b,q=c*n/d,top=Math.max(1,Math.ceil((p+q)/n)),X=v=>30+560*v/top;let g=svgSeg(30,130,590,130,'ink',2)
 if(top*n<=150)for(let i=0;i<=top*n;i++)g+=svgSeg(X(i/n),130,X(i/n),139,'muted',1)
 const gap=Math.ceil(top/12);for(let i=0;i<=top;i++){g+=svgSeg(X(i),120,X(i),142,'ink',2);if(i%gap===0)g+=svgTag(X(i),164,i,'ink','middle')}
 const put=(v,s,y,c)=>svgSeg(X(v),130,X(v),y+6,c,2)+'<circle cx="'+X(v).toFixed(1)+'" cy="130" r="6" fill="var(--'+c+')"/>'+svgTag(X(v)+(X(v)>520?-6:6),y+4,s,c,X(v)>520?'end':'start')
 g+=put(a/b,a+'/'+b,84,'ink')+put(c/d,c+'/'+d,54,'ink')+put((p+q)/n,'sum',24,'red')
 g+=svgTag(30,198,top*n<=150?'Small steps of 1/'+n:'The steps of 1/'+n+' are too small to draw.','muted')
 $('#arFracPlot').innerHTML=g
 $('#arFracRead').innerHTML='<b>'+a+'/'+b+(p===q?' and '+c+'/'+d+' are the same number.':' is '+(p>q?'larger':'smaller')+' than '+c+'/'+d+'.')+'</b> In steps of 1/'+n+' they are '+p+' and '+q+' steps from 0. The sum is '+(p+q)+'/'+n+(frac(p+q,n)!==(p+q)+'/'+n?' = '+frac(p+q,n):'')+'.'
})
// A part of a part
sliders('#arPart',[['First numerator',1,8,1,2],['First denominator',1,8,1,3],['Second numerator',1,8,1,4],['Second denominator',1,8,1,5]],(a,b,c,d)=>{
 const U=Math.min(270/Math.max(1,c/d),540/Math.max(1,a/b)),x0=40,y1=300;let g='<rect x="'+x0+'" y="'+(y1-c/d*U).toFixed(1)+'" width="'+(a/b*U).toFixed(1)+'" height="'+(c/d*U).toFixed(1)+'" fill="var(--node)"/>'
 const cols=Math.max(a,b),rows=Math.max(c,d)
 for(let i=0;i<=cols;i++)g+=svgSeg(x0+i/b*U,y1,x0+i/b*U,y1-rows/d*U,'muted',1)
 for(let j=0;j<=rows;j++)g+=svgSeg(x0,y1-j/d*U,x0+cols/b*U,y1-j/d*U,'muted',1)
 g+='<rect x="'+x0+'" y="'+(y1-U).toFixed(1)+'" width="'+U.toFixed(1)+'" height="'+U.toFixed(1)+'" fill="none" stroke="var(--ink)" stroke-width="3"/><rect x="'+x0+'" y="'+(y1-c/d*U).toFixed(1)+'" width="'+(a/b*U).toFixed(1)+'" height="'+(c/d*U).toFixed(1)+'" fill="none" stroke="var(--red)" stroke-width="3"/>'+svgTag(x0,y1+22,'width '+a+'/'+b,'red')+(x0+cols/b*U<470?svgTag(x0+cols/b*U+12,y1-c/d*U/2,'height '+c+'/'+d,'red'):'')
 $('#arPartPlot').innerHTML=g
 const s=a*c+'/'+b*d,t=frac(a*c,b*d)
 $('#arPartRead').innerHTML='<b>'+a+'/'+b+' × '+c+'/'+d+' = '+s+(t!==s?' = '+t:'')+'.</b> The square has '+b+' × '+d+' = '+b*d+' equal pieces, and the marked rectangle covers '+a*c+' pieces of that size.'
})
// Long division of 1 by n
sliders('#arDec',[['n',2,40,1,8]],n=>{
 const seen=new Map(),digits=[];let r=1
 while(r&&!seen.has(r)){seen.set(r,digits.length);r*=10;digits.push(Math.floor(r/n));r%=n}
 const from=r?seen.get(r):digits.length,len=digits.length-from,row=digits.slice(0,40);let g=svgTag(20,40,'0.','ink')
 row.forEach((d,i)=>{const x=46+(i%20)*28,y=22+Math.floor(i/20)*52,on=i>=from;g+='<rect x="'+x+'" y="'+y+'" width="24" height="28" rx="3" fill="var(--'+(on?'node':'paper')+')" stroke="var(--'+(on?'red':'muted')+')" stroke-width="1.5"/>'+svgTag(x+12,y+20,d,'ink','middle')})
 $('#arDecPlot').innerHTML=g+svgTag(20,150,r?'Then the marked digits begin again.':'The division ends here.','muted')
 $('#arDecRead').innerHTML=r?'<b>1/'+n+' repeats '+(len===1?'one digit':len+' digits')+'.</b> '+(from?'Before that '+(from===1?'stands one digit that does not repeat':'stand '+from+' digits that do not repeat')+'. ':'')+'There are only '+(n-1)+' possible remainders, from 1 to '+(n-1)+', so a repetition had to come.':'<b>1/'+n+' ends after '+(digits.length===1?'one digit':digits.length+' digits')+'.</b> The only prime factors of '+n+' are 2 and 5'+(n%5?', and here only 2':n%2?', and here only 5':'')+'.'
})
})();
