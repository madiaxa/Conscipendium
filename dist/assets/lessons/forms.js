'use strict';
;(function(){
const tidy=(x,d)=>String(Number(x.toFixed(d))).replace('-','−')
const choose=(n,k)=>{let c=1;for(let i=1;i<=k;i++)c=c*(n-k+i)/i;return k>n?0:Math.round(c)}
// Length of J^n v for the last basis vector of a block
sliders('#lfPower',[['Eigenvalue',.5,1.1,.05,.9],['Size of the block',1,5,1,3]],(l,k)=>{
 const len=n=>Math.sqrt(Array.from({length:Math.min(k,n+1)},(_,j)=>(choose(n,j)*l**(n-j))**2).reduce((a,b)=>a+b))
 const N=80,pts=[],plain=[];let top=0,at=0,back=-1
 for(let n=0;n<=N;n++){const y=len(n);pts.push([n,y]);plain.push([n,l**n]);if(y>top+1e-9){top=y;at=n}}
 for(let n=N;n>at&&len(n)<1;n--)back=n
 const high=Math.max(1.2,l>1?Math.min(top,60):top*1.1)
 plotChart('#lfPowerPlot',[['Block',pts,'red'],['Diagonal',plain,'ink']],[0,N,0,high],'Power n','Length',l<1&&at?[[at,top,tidy(top,1)+' at n = '+at,'red']]:[])
 $('#lfPowerRead').innerHTML=l>1?'<b>The length grows without bound.</b> The drawing ends at the top of its scale.':l===1?(k===1?'<b>The length stays 1.</b> A block of size 1 with the eigenvalue 1 does nothing.':'<b>The length grows without bound.</b> It grows about as fast as the power '+(k-1)+' of n, although the only eigenvalue is 1.'):!at?'<b>The length shrinks from the first step.</b>'+(k===1?' A block of size 1 is a diagonal matrix.':' For this eigenvalue the factor λ outweighs the 1 above the diagonal.'):'<b>The length first grows to '+tidy(top,1)+' at n = '+at+' and then shrinks to 0.</b>'+(back>0?' It falls below 1 at n = '+back+'.':' It is still above 1 at n = '+N+'.')
})
// Eigenvalues 1 + n-th roots of a small number
sliders('#lfShake',[['Size of the block',1,16,1,3],['Disturbance 10 to the power',-16,-1,1,-8]],(n,e)=>{
 const r=10**(e/n),S=150,ox=310,oy=165;let g=svgSeg(130,oy,490,oy,'line',1)+svgSeg(ox,10,ox,320,'line',1)
 for(const c of [.5,1])g+='<circle cx="'+ox+'" cy="'+oy+'" r="'+c*S+'" fill="none" stroke="var(--line)" stroke-width="2"/>'
 g+='<circle cx="'+ox+'" cy="'+oy+'" r="'+(r*S).toFixed(2)+'" fill="none" stroke="var(--red)" stroke-width="1.5" stroke-dasharray="6 4"/>'
 for(let j=0;j<n;j++){const a=2*Math.PI*j/n;g+='<circle cx="'+(ox+r*S*Math.cos(a)).toFixed(1)+'" cy="'+(oy-r*S*Math.sin(a)).toFixed(1)+'" r="6" fill="var(--red)"/>'}
 g+=svgTag(ox+S+8,oy-8,'2')+svgTag(ox-S-8,oy-8,'0','ink','end')+svgTag(20,30,'Rings at distance 0.5 and 1','muted')
 $('#lfShakePlot').innerHTML=g
 const sup=x=>'10<sup>−'+-x+'</sup>'
 $('#lfShakeRead').innerHTML='<b>The eigenvalues move by '+(r<1e-3?r.toExponential(1).replace(/e-(\d+)/,(m,k)=>' × 10<sup>−'+k+'</sup>'):tidy(r,3))+'.</b> '+(n===1?'A block of size 1 changes only as much as its entry.':'That is '+(r/10**e<1e8?commas(r/10**e):(r/10**e).toExponential(1).replace(/e\+(\d+)/,' × 10<sup>$1</sup>'))+' times the disturbance of '+sup(e)+'.')
})
// Level curves of a quadratic form
sliders('#lfSig',[['a, factor of x²',-2,2,.5,1],['b, half the factor of xy',-2,2,.25,0],['d, factor of y²',-2,2,.5,1]],(a,b,d)=>{
 const S=60,ox=310,oy=165,paths={1:'','-1':''};let was=0,down=false
 for(let i=0;i<=1440;i++){
  const t=i*Math.PI/720,x=Math.cos(t),y=Math.sin(t),q=a*x*x+2*b*x*y+d*y*y,r=1/Math.sqrt(Math.abs(q)),s=Math.sign(q),ok=Math.abs(q)>1e-9&&Math.abs(r*x)<5&&Math.abs(r*y)<2.7
  if(!ok){down=false;continue}
  paths[s]+=(down&&was===s?'L':'M')+(ox+r*x*S).toFixed(1)+' '+(oy-r*y*S).toFixed(1);down=true;was=s
 }
 $('#lfSigPlot').innerHTML=svgSeg(10,oy,610,oy,'line',1)+svgSeg(ox,5,ox,325,'line',1)+'<path d="'+paths[1]+'" fill="none" stroke="var(--red)" stroke-width="3"/><path d="'+paths[-1]+'" fill="none" stroke="var(--ink)" stroke-width="3" stroke-dasharray="8 5"/>'+svgTag(604,oy-8,'x','muted','end')+svgTag(ox+8,20,'y','muted')
 const D=a*d-b*b,p=D>0?(a>0?2:0):D<0?1:a+d>0?1:0,q=D>0?2-p:D<0?1:a+d<0?1:0
 const kind=D>0?(p?'The form is positive definite, and the curve is closed.':'The form is negative definite, and only the value −1 occurs.'):D<0?'The form is indefinite, and both values occur on hyperbolas.':a||b||d?'The form is degenerate, and the curve is a pair of parallel lines.':'Every value is 0.'
 $('#lfSigRead').innerHTML='<b>Signature ('+p+', '+q+').</b> ad − b² = '+tidy(D,4)+'. '+kind
})
// One vector under the group of a form
let form=0,move=1
function orbit(){
 const S=42,ox=310,oy=165,p=form?[Math.cosh(move),Math.sinh(move)]:[Math.cos(move),Math.sin(move)],X=x=>ox+x*S,Y=y=>oy-y*S;let g=svgSeg(10,oy,610,oy,'line',1)+svgSeg(ox,5,ox,325,'line',1)
 if(form){for(const s of [1,-1]){const q=[];for(let t=-2;t<=2.001;t+=.1)q.push(X(s*Math.cosh(t)).toFixed(1)+' '+Y(Math.sinh(t)).toFixed(1));g+='<path d="M'+q.join('L')+'" fill="none" stroke="var(--ink)" stroke-width="2"/>'}g+=svgSeg(X(-3.7),Y(-3.7),X(3.7),Y(3.7),'muted',1,'5 5')+svgSeg(X(-3.7),Y(3.7),X(3.7),Y(-3.7),'muted',1,'5 5')}
 else g+='<circle cx="'+ox+'" cy="'+oy+'" r="'+S+'" fill="none" stroke="var(--ink)" stroke-width="2"/>'
 $('#lfOrbitPlot').innerHTML=g+svgArrow(ox,oy,X(p[0]),Y(p[1]))
 const len=tidy(Math.hypot(...p),2)
 $('#lfOrbitRead').innerHTML='<b>The form keeps the value 1. The ordinary length is '+len+'.</b> '+(form?'The vector can run along the curve toward a dashed line, without any bound on its length. The group is not compact.':'The vector stays on a circle, so its length cannot change. The group is compact.')
}
bank('#lfOrbit',['Form x² + y²','Form x² − y²'],i=>{form=i;orbit()},0)
sliders('#lfOrbitMove',[['Parameter t',-2,2,.1,1]],t=>{move=t;orbit()})
// Two lattices in one genus
let mode=0,m=6
const forms=[['x² + 14y²',1,14],['2x² + 7y²',2,7]]
function genus(){
 const top=mode?m:m-1,count=forms.map(([,A,B])=>{
  const c=Array(top+1).fill(0)
  if(mode)for(let x=-6;x<=6;x++)for(let y=-3;y<=3;y++){const v=A*x*x+B*y*y;if(v<=top)c[v]++}
  else for(let x=0;x<m;x++)for(let y=0;y<m;y++)c[(A*x*x+B*y*y)%m]++
  return c})
 const high=Math.max(...count[0],...count[1]),w=570/(top+1);let g=''
 forms.forEach(([name],i)=>{
  const base=i?270:125
  g+=svgTag(30,base-100,name,i?'ink':'red')+svgSeg(25,base,600,base,'muted',1)
  count[i].forEach((c,v)=>{const h=80*c/high,x=28+v*w;if(c)g+='<rect x="'+(x+w*.12).toFixed(1)+'" y="'+(base-h).toFixed(1)+'" width="'+(w*.76).toFixed(1)+'" height="'+h.toFixed(1)+'" fill="var(--'+(i?'ink':'red')+')"/>';if(top<16||v%5===0)g+=svgTag(x+w/2,base+19,v,'muted','middle')})
 })
 $('#lfGenusPlot').innerHTML=g
 const same=count[0].every((c,i)=>c===count[1][i]),first=count[0].findIndex((c,i)=>c!==count[1][i])
 $('#lfGenusRead').innerHTML=mode?'<b>'+(same?'No difference up to length '+m+'.':'The lattices differ at length '+first+'.')+'</b> Number of vectors of that length: '+count[0][first]+' in the first lattice and '+count[1][first]+' in the second.':'<b>'+(same?'No difference modulo '+m+'.':'A difference modulo '+m+'.')+'</b> Every remainder occurs equally often in both rows, if x and y run through all '+m*m+' pairs of remainders.'
}
bank('#lfGenus',['Remainders modulo m','Lengths up to m'],i=>{mode=i;genus()},0)
sliders('#lfGenusSet',[['m',2,30,1,6]],v=>{m=v;genus()})
})();
