'use strict';
;(function(){
const divisor=(a,b)=>b?divisor(b,a%b):a
const prime=n=>{if(n<2)return false;for(let d=2;d*d<=n;d++)if(n%d===0)return false;return true}
// Powers of a around a circle of residue classes.
sliders('#ntPow',[['Modulus n',2,30,1,13],['Number a',2,29,1,5]],(n,a)=>{
 const X=i=>310+128*Math.sin(2*Math.PI*i/n),Y=i=>165-128*Math.cos(2*Math.PI*i/n),b=a%n,list=[1%n],seen=new Set(list)
 let v=b
 while(!seen.has(v)){list.push(v);seen.add(v);v=v*b%n}
 let g='<circle cx="310" cy="165" r="128" fill="none" stroke="var(--line)" stroke-width="1.5"/>'
 list.forEach((x,i)=>{const y=i+1<list.length?list[i+1]:v;if(x!==y)g+=svgSeg(X(x),Y(x),X(y),Y(y),'red',2)})
 for(let i=0;i<n;i++)g+='<circle cx="'+X(i).toFixed(1)+'" cy="'+Y(i).toFixed(1)+'" r="12" fill="var(--'+(seen.has(i)?'tint':'paper')+')" stroke="var(--'+(seen.has(i)?'red':'muted')+')" stroke-width="'+(seen.has(i)?2:1)+'"/><text x="'+X(i).toFixed(1)+'" y="'+(Y(i)+5).toFixed(1)+'" font-size="13" text-anchor="middle" fill="var(--ink)">'+i+'</text>'
 $('#ntPowPlot').innerHTML=g
 const whole=divisor(a,n)===1,phi=Array.from({length:n},(_,i)=>i+1).filter(i=>divisor(i,n)===1).length
 $('#ntPowRead').innerHTML='Powers of '+a+' modulo '+n+': '+list.slice(0,14).join(', ')+(list.length>14?', …':'')+', then '+v+'. '+(whole?'<b>They return to 1 after '+list.length+' step'+(list.length===1?'':'s')+'.</b> φ('+n+') = '+phi+' = '+phi/list.length+' × '+list.length+'.':'<b>They never return to 1</b>, because '+a+' and '+n+' share the factor '+divisor(a,n)+'.')
})
// Continued fractions. The numbers are given by exact quotients, so rounding cannot change them.
const same=(a,n)=>Array(n).fill(a)
const chosen=[
 ['Calendar excess 0.24219',.24219,[0,4,7,1,3,24]],
 ['π',Math.PI,[3,7,15,1,292,1,1]],
 ['e',Math.E,[2,1,2,1,1,4,1,1,6,1]],
 ['√2',Math.SQRT2,[1,...same(2,8)]],
 ['Golden ratio',(1+Math.sqrt(5))/2,same(1,11)]]
function convergents(list){
 let p=1,q=0,P=list[0],Q=1;const out=[[P,Q]]
 for(const a of list.slice(1)){[p,q,P,Q]=[P,Q,a*P+p,a*Q+q];out.push([P,Q])}
 return out
}
bank('#ntCfPick',chosen.map(c=>c[0]),i=>{
 const [name,x,list]=chosen[i],rows=convergents(list)
 $('#ntCfRows').innerHTML=rows.map(([p,q],k)=>{const e=Math.abs(x-p/q);return '<tr><td>'+list[k]+'</td><td>'+commas(p)+'/'+commas(q)+'</td><td>'+(e<1e-4?e.toExponential(1).replace('e-',' × 10<sup>−')+'</sup>':round(e,5))+'</td><td>'+round(e*q*q,4)+'</td></tr>'}).join('')
 const best=rows.map(([p,q],k)=>[Math.abs(x-p/q)*q*q,p,q,k]).filter(r=>r[3]).sort((a,b)=>a[0]-b[0])[0]
 $('#ntCfRead').innerHTML='<b>'+esc(name)+': the best value in the last column belongs to '+commas(best[1])+'/'+commas(best[2])+'.</b> '+(list[best[3]+1]?'The next partial quotient is '+list[best[3]+1]+'.':'')
})
// Error times q squared for each denominator.
const targets=[['Golden ratio',(1+Math.sqrt(5))/2],['√2',Math.SQRT2],['π',Math.PI],['e',Math.E],['Calendar excess',.24219]]
const slip=v=>Math.abs(v-Math.round(v))
bank('#ntErrPick',targets.map(t=>t[0]),i=>{
 const [name,x]=targets[i],top=1.5
 let g=svgTag(12,20,'error × q²','muted')+svgTag(600,334,'denominator q','muted','end'),low=[9,0],under=0
 const Y=v=>282-230*v/top
 for(const v of [0,.5,1,1.5])g+=svgSeg(70,Y(v),600,Y(v),v===1?'neg':'line',v===1?2:1,v===1?'7 5':'')+svgTag(62,Y(v)+5,round(v,1),'muted','end')
 for(const q of [1,20,40,60,80,100,120])g+=svgTag(70+q*4.35,304,q,'muted','middle')
 for(let q=1;q<=120;q++){const v=q*slip(q*x),X=70+q*4.35;if(v<low[0]&&q>1)low=[v,q];if(v<1){under++;g+=svgSeg(X,Y(0),X,Y(v),'red',2)+'<circle cx="'+X.toFixed(1)+'" cy="'+Y(v).toFixed(1)+'" r="4" fill="var(--red)"/>'}else g+=svgSeg(X,Y(0),X,Y(Math.min(v,top)),'line',1.5)}
 $('#ntErrPlot').innerHTML=g
 $('#ntErrRead').innerHTML='<b>'+esc(name)+': '+under+' of 120 denominators stay below 1.</b> The lowest value for q above 1 is '+round(low[0],4)+' at '+commas(Math.round(low[1]*x))+'/'+low[1]+'.'
})
// Footprints on a circle.
const steps=[['Golden step',(Math.sqrt(5)-1)/2],['π',Math.PI-3],['√2',Math.SQRT2-1],['Fraction 3/8',.375]]
let step=0,redo=null
bank('#ntSpinPick',steps.map(s=>s[0]),i=>{step=i;if(redo)redo()})
sliders('#ntSpin',[['Number of steps',1,400,1,113]],n=>{
 const show=()=>{
  const a=steps[step][1],count=Array(12).fill(0)
  let g='<circle cx="165" cy="165" r="130" fill="none" stroke="var(--line)" stroke-width="2"/>'+svgTag(600,24,'footprints in each twelfth','muted','end')
  for(let k=1;k<=n;k++){const f=(k*a)%1,t=2*Math.PI*f;count[Math.min(11,Math.floor(f*12+1e-9))]++;g+=svgSeg(165+122*Math.sin(t),165-122*Math.cos(t),165+138*Math.sin(t),165-138*Math.cos(t),'red',1.5)}
  const top=Math.max(...count,1)
  count.forEach((c,i)=>{const h=200*c/top;g+='<rect x="'+(340+i*22)+'" y="'+(285-h).toFixed(1)+'" width="17" height="'+h.toFixed(1)+'" fill="var(--tint)" stroke="var(--red)"/>'})
  g+=svgSeg(335,285-200*n/12/top,605,285-200*n/12/top,'neg',2,'7 5')+svgTag(605,310,'dashed: even share','neg','end')
  $('#ntSpinPlot').innerHTML=g
  $('#ntSpinRead').innerHTML='<b>The fullest twelfth has '+Math.max(...count)+' and the emptiest '+Math.min(...count)+' of '+n+' footprints.</b> An even share is '+round(n/12,1)+'.'
 }
 redo=show;show()
})
// Primes in imaginary quadratic fields.
const fields=[1,2,3,5,7,11,23]
bank('#ntSplitPick',fields.map(d=>'√−'+d),i=>{
 const d=fields[i],kind={split:[],inert:[],ramified:[]},even=(4-d%4)%4===1
 for(let p=2;p<100;p++)if(prime(p)){
  let k
  if(p===2)k=even?((8-d%8)%8===1?'split':'inert'):'ramified'
  else if(d%p===0)k='ramified'
  else{k='inert';for(let x=1;x<p;x++)if((x*x+d)%p===0)k='split'}
  kind[k].push(p)
 }
 $('#ntSplitRows').innerHTML='<table><tbody>'+Object.entries(kind).map(([k,v])=>'<tr><th>'+k[0].toUpperCase()+k.slice(1)+'</th><td>'+v.join(', ')+'</td></tr>').join('')+'</tbody></table>'
 $('#ntSplitRead').innerHTML='<b>In ℚ(√−'+d+'), '+kind.inert.length+' of the 25 primes below 100 are inert</b>, '+kind.split.length+' split and '+kind.ramified.length+(kind.ramified.length===1?' is':' are')+' ramified.'
})
// Product formula.
sliders('#ntPlace',[['Numerator',1,400,1,48],['Denominator',1,400,1,35]],(a,b)=>{
 const g=divisor(a,b),n=a/g,m=b/g,rows=[['Ordinary',n,m]]
 for(let p=2;p<=Math.max(n,m);p++)if(prime(p)){let v=1;for(let x=n;x%p===0;x/=p)v*=p;let w=1;for(let x=m;x%p===0;x/=p)w*=p;if(v*w>1)rows.push([p+'-adic',w,v])}
 const text=(x,y)=>{const c=divisor(x,y);return y/c===1?commas(x/c):commas(x/c)+'/'+commas(y/c)}
 let P=1,Q=1
 $('#ntPlaceRows').innerHTML=rows.map(([name,x,y])=>{P*=x;Q*=y;const c=divisor(P,Q);P/=c;Q/=c;return '<tr><th>'+name+'</th><td>'+text(x,y)+'</td><td>'+text(P,Q)+'</td></tr>'}).join('')
 $('#ntPlaceRead').innerHTML='<b>The product is '+text(P,Q)+'.</b> At every other prime '+text(n,m)+' has size 1.'
})
})();
