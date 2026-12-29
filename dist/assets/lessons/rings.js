'use strict';
;(function(){
const gcd=(a,b)=>b?gcd(b,Math.abs(a)%Math.abs(b)):Math.abs(a)
sliders('#rgIdeal',[['a',1,20,1,6],['b',1,20,1,10]],(a,b)=>{
 const d=gcd(a,b);let g=svgSeg(20,70,600,70,'muted',2)
 for(let n=0;n<=30;n++){const x=26+n*19;const on=n%d===0;g+='<circle cx="'+x+'" cy="70" r="'+(on?8:3.5)+'" fill="var(--'+(on?'red':'muted')+')"/>';if(n%5===0)g+=svgTag(x,112,n,'ink','middle')}
 $('#rgIdealPlot').innerHTML=svgTag(20,30,'Values of '+a+'x + '+b+'y','muted')+g
 let x=0,y=0;search:for(let s=0;s<=20;s++)for(x=-s;x<=s;x++){y=(d-a*x)/b;if(Number.isInteger(y))break search}
 const part=(n,k)=>n+' × '+(k<0?'(−'+-k+')':k)
 $('#rgIdealRead').innerHTML='<b>('+a+', '+b+') = ('+d+').</b> The smallest positive value is '+d+' = '+part(a,x)+' + '+part(b,y)+(d===1?', so every whole number can be reached.':'. Every value is a multiple of '+d+'.')
})
// The quotient by a quadratic polynomial
let p=3,b=0,c=1
const term=(k,s,first)=>k===0?'':(first?'':' + ')+(k===1&&s?'':k)+s
function quad(){
 const B=b%p,C=c%p,f='x²'+term(B,'x')+term(C,''),roots=[]
 for(let x=0;x<p;x++)if((x*x+B*x+C)%p===0)roots.push(x)
 const lin=r=>r?'(x + '+(p-r)+')':'x'
 let s='<b>'
 if(!roots.length)s+='A field with '+p*p+' elements.</b> '+f+' has no root modulo '+p+', so it is irreducible.'
 else if(roots.length===2)s+='Not a field. It splits into two copies of 𝔽'+sub(p)+'.</b> '+f+' = '+lin(roots[0])+' '+lin(roots[1])+' modulo '+p+'. The classes of the two factors are not 0, and their product is.'
 else s+='Not a field. It has a nilpotent element.</b> '+f+' = '+lin(roots[0])+'² modulo '+p+'. The class of '+(roots[0]?'x + '+(p-roots[0]):'x')+' is not 0, and its square is.'
 $('#rgQuadRead').innerHTML=s
}
bank('#rgPrime',['p = 2','p = 3','p = 5','p = 7'],i=>{p=[2,3,5,7][i];quad()},1)
sliders('#rgQuad',[['Coefficient b of x',0,6,1,0],['Constant term c',0,6,1,1]],(u,v)=>{b=u;c=v;quad()})
// Ideals in Z[root -5], given by two basis vectors
const shapes=[['The whole ring',[1,0],[0,1],'1'],['(2)',[2,0],[0,2],'4'],['(1 + √−5)',[1,1],[-5,1],'6'],['(2, 1 + √−5)',[2,0],[1,1],'2'],['(3, 1 + √−5)',[3,0],[1,1],'3']]
bank('#rgShape',shapes.map(s=>s[0]),i=>{
 const [name,u,v,index]=shapes[i],S=34,X=(a)=>310+a*S,Y=k=>165-k*S*Math.sqrt(5),det=u[0]*v[1]-u[1]*v[0];let g=''
 const inside=(a,k)=>[(a*v[1]-k*v[0])/det,(u[0]*k-u[1]*a)/det].every(Number.isInteger)
 const cell=i===2?[[0,0],[1,1],[-4,2],[-5,1]]:[[0,0],u,[u[0]+v[0],u[1]+v[1]],v]
 g+='<path d="M'+cell.map(([a,k])=>X(a).toFixed(1)+' '+Y(k).toFixed(1)).join('L')+'Z" fill="var(--node)" stroke="var(--red)" stroke-width="2"/>'
 for(let k=-2;k<=2;k++)for(let a=-8;a<=8;a++){const on=inside(a,k);g+='<circle cx="'+X(a)+'" cy="'+Y(k).toFixed(1)+'" r="'+(on?7:2.5)+'" fill="var(--'+(on?'red':'muted')+')"/>'}
 g+=svgTag(X(0)-9,Y(0)+24,'0','ink','end')
 $('#rgShapePlot').innerHTML=g
 $('#rgShapeRead').innerHTML='<b>'+name+(i===0?'.</b> Its cells are rectangles with sides 1 and √5.':i<3?' is principal.</b> The marked cell is a rectangle again, and its longer side is √5 times the shorter one. One number in '+index+' is marked.':' is not principal.</b> No cell of the marked points is a rectangle with sides in the ratio 1 to √5. One number in '+index+' is marked.')
},3)
// Smith normal form of a 2 by 2 matrix
sliders('#rgSmith',[['First relation, multiple of u',-6,6,1,2],['First relation, multiple of v',-6,6,1,4],['Second relation, multiple of u',-6,6,1,6],['Second relation, multiple of v',-6,6,1,2]],(a,b,c,d)=>{
 const det=Math.abs(a*d-b*c),g1=gcd(gcd(a,b),gcd(c,d)),S=26,X=x=>310+x*S,Y=y=>165-y*S;let g=''
 if(det)g+='<path d="M'+[[0,0],[a,b],[a+c,b+d],[c,d]].map(([x,y])=>X(x)+' '+Y(y)).join('L')+'Z" fill="var(--node)" stroke="var(--red)" stroke-width="2"/>'
 for(let x=-11;x<=11;x++)for(let y=-6;y<=6;y++){const on=det?[(x*d-y*c)/(a*d-b*c),(a*y-b*x)/(a*d-b*c)].every(Number.isInteger):x===0&&y===0;g+='<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="'+(on?6.5:2.2)+'" fill="var(--'+(on?'red':'muted')+')"/>'}
 $('#rgSmithPlot').innerHTML=g
 const Z=n=>n===1?'':'ℤ/'+n+'ℤ',join=[Z(g1),Z(det/g1)].filter(Boolean).join(' × ')
 $('#rgSmithRead').innerHTML=!g1?'<b>ℤ × ℤ.</b> There are no relations.':!det?'<b>'+[Z(g1),'ℤ'].filter(Boolean).join(' × ')+'.</b> One relation is a consequence of the other, up to multiples, so the group is infinite. The drawing shows no cell.':'<b>'+(join||'The group has only one element')+'.</b> The normal form has the entries '+g1+' and '+det/g1+', so the group has '+commas(det)+(det===1?' element.':' elements.')+(det>1?g1===1?' It is cyclic.':' It is not cyclic, because '+g1+' divides both entries.':'')
})
})();
