'use strict';
;(function(){
const neg=(v,d=2)=>{const n=+Number(v).toFixed(d);return String(n===0?0:n).replace('-','−')}
const pair=(x,y,d=2)=>'('+neg(x,d)+', '+neg(y,d)+')'
// The stress tensor on a turning cut, in MPa.
sliders('#tnCut',[['Direction of n (degrees)',0,180,1,0]],deg=>{
 const a=deg*Math.PI/180,n=[Math.cos(a),Math.sin(a)],t=[3*n[0]+n[1],n[0]+2*n[1]]
 const pull=t[0]*n[0]+t[1]*n[1],side=t[1]*n[0]-t[0]*n[1],cx=310,cy=165,k=36
 let g='<circle cx="'+cx+'" cy="'+cy+'" r="105" fill="var(--soft)" stroke="var(--line)" stroke-width="2"/>'
 g+=svgSeg(cx+105*n[1],cy+105*n[0],cx-105*n[1],cy-105*n[0],'ink',3)
 g+=svgArrow(cx,cy,cx+70*n[0],cy-70*n[1],'neg',4)+svgArrow(cx,cy,cx+k*t[0],cy-k*t[1],'red',5)
 g+=svgTag(30,30,'n, length 1','neg')+svgTag(30,56,'traction t','red')+svgTag(30,82,'cut','ink')
 $('#tnCutPlot').innerHTML=g
 $('#tnCutRead').innerHTML='t = '+pair(...t)+' MPa. Straight out of the cut: '+neg(pull)+' MPa. Along the cut: '+neg(side)+' MPa. '+(Math.abs(side)<.03?'<b>The pull is almost exactly straight.</b>':'')
})
// Candidate rules with two slots.
const v=[1,2],w=[-1,1]
const rules=[
 ['u₁v₁ + u₂v₂',(a,b)=>a[0]*b[0]+a[1]*b[1],1],
 ['u₁v₂ − u₂v₁',(a,b)=>a[0]*b[1]-a[1]*b[0],1],
 ['u₁ + v₁',(a,b)=>a[0]+b[0],0],
 ['u₁v₁ + 1',(a,b)=>a[0]*b[0]+1,0],
 ['length of u × length of v',(a,b)=>Math.hypot(...a)*Math.hypot(...b),0],
 ['3u₂v₁',(a,b)=>3*a[1]*b[0],1]
]
let rule=0,u=[2,1]
function test(){
 const [name,f,good]=rules[rule],l1=f([2*u[0],2*u[1]],v),r1=2*f(u,v),l2=f([u[0]+w[0],u[1]+w[1]],v),r2=f(u,v)+f(w,v)
 const row=(n,a,b)=>'<tr><th scope="row">'+n+'</th><td>'+neg(a)+'</td><td>'+neg(b)+(Math.abs(a-b)<1e-9?' ✓':' ✗')+'</td></tr>'
 $('#tnSlotRows').innerHTML=row('T(2u, v) and 2 T(u, v)',l1,r1)+row('T(u + w, v) and T(u, v) + T(w, v)',l2,r2)
 const pass=Math.abs(l1-r1)<1e-9&&Math.abs(l2-r2)<1e-9
 $('#tnSlotRead').innerHTML=good?'<b>Bilinear.</b> Every term contains exactly one coordinate of u and one of v.':'<b>Not bilinear.</b> '+(pass?'These values pass by accident. Move u to find a failure.':'At least one test fails.')
}
sliders('#tnSlot',[['u₁',-4,4,1,2],['u₂',-4,4,1,1]],(...x)=>{u=x;test()})
bank('#tnSlotPick',rules.map(r=>r[0]),i=>{rule=i;test()})
// A skewed basis b1=(s,0), b2=(h,1), the arrow (3,2) and the covector (2,1).
sliders('#tnBasis',[['Length s of b₁',.5,3,.25,2],['Lean h of b₂',-1,2,.25,1]],(s,h)=>{
 const X=x=>110+x*62,Y=y=>250-y*62,c2=2,c1=(3-2*h)/s,p1=2*s,p2=2*h+1
 let g='<defs><clipPath id="tnClip"><rect x="0" y="0" width="620" height="320"/></clipPath></defs><g clip-path="url(#tnClip)">'
 for(let i=-20;i<=30;i++)g+=svgSeg(X(i*s-4*h),Y(-4),X(i*s+5*h),Y(5),'line',1)
 for(let j=-1;j<=4;j++)g+=svgSeg(0,Y(j),620,Y(j),'line',1)
 g+=svgSeg(X(c1*s),Y(0),X(3),Y(2),'muted',2)+svgArrow(X(0),Y(0),X(c1*s),Y(0),'muted',2)
 g+=svgArrow(X(0),Y(0),X(s),Y(0),'neg',4)+svgArrow(X(0),Y(0),X(h),Y(1),'neg',4)+svgArrow(X(0),Y(0),X(3),Y(2),'red',5)+'</g>'
 g+=svgTag(X(s)-6,Y(0)+26,'b₁','neg')+svgTag(X(h)-26,Y(1)-10,'b₂','neg')+svgTag(X(3)+10,Y(2)-8,'x','red')
 $('#tnBasisPlot').innerHTML=g
 const row=(n,a,b)=>'<tr><th scope="row">'+n+'</th><td>'+a+'</td><td>'+b+'</td></tr>'
 $('#tnBasisRows').innerHTML=row('Arrow x','(3, 2)',pair(c1,c2,3))+row('Covector p','(2, 1)',pair(p1,p2))+row('Dot product, row by row','(1, 0), (0, 1)',pair(s*s,s*h,3)+', '+pair(s*h,h*h+1,3))
 $('#tnBasisRead').innerHTML='p(x) = '+neg(p1)+' × '+neg(c1,3)+' + '+neg(p2)+' × 2 = <b>'+neg(p1*c1+p2*c2)+'</b>. Squared length of x = <b>'+neg(s*s*c1*c1+2*s*h*c1*c2+(h*h+1)*c2*c2)+'</b>. Neither depends on the basis.'
})
// Is a two by two table a single product?
sliders('#tnSimple',[['T₁₁',-6,6,1,1],['T₁₂',-6,6,1,2],['T₂₁',-6,6,1,3],['T₂₂',-6,6,1,5]],(a,b,c,d)=>{
 const det=a*d-b*c
 let s='T₁₁T₂₂ − T₁₂T₂₁ = '+neg(det)+'. '
 if(!a&&!b&&!c&&!d)s+='<b>This is the zero tensor.</b> It needs no product at all.'
 else if(det)s+='<b>Two products are needed.</b> For example e₁ ⊗ '+pair(a,b)+' + e₂ ⊗ '+pair(c,d)+'.'
 else{
  const row=a||b?[a,b]:[c,d],q=row[0]?0:1,left=[[a,b][q]/row[q],[c,d][q]/row[q]]
  s+='<b>One product is enough:</b> '+pair(...left,3)+' ⊗ '+pair(...row)+'.'
 }
 $('#tnSimpleRead').innerHTML=s
})
// Reads a product of tensors in index notation.
function readIndices(text){
 const parts=text.trim().split(/\s+/).filter(Boolean),up={},down={}
 if(!parts.length)return {bad:'Write at least one tensor.'}
 for(const p of parts){
  const m=p.match(/^([A-Za-z])((?:[\^_][a-z]+)*)$/)
  if(!m)return {bad:'“'+p+'” is not a letter followed by indices such as ^i or _jk.'}
  for(const [,h,s] of m[2].matchAll(/([\^_])([a-z]+)/g))for(const c of s){const t=h==='^'?up:down;t[c]=(t[c]||0)+1}
 }
 const sum=[],a=[],b=[]
 for(const c of [...new Set([...Object.keys(up),...Object.keys(down)])].sort()){
  const x=up[c]||0,y=down[c]||0
  if(x>1||y>1)return {bad:'The index '+c+' appears '+(x+y)+' times'+(x&&y?'':' at the same height')+'. A summed index stands once above and once below.'}
  if(x&&y)sum.push(c);else (x?a:b).push(c)
 }
 return {sum,up:a,down:b}
}
function showIndices(){
 const r=readIndices($('#tnIndexIn').value)
 if(r.bad){$('#tnIndexRead').textContent='Not allowed. '+r.bad;return}
 const n=r.up.length+r.down.length
 $('#tnIndexRead').textContent=(r.sum.length?'Summed: '+r.sum.join(', ')+'. ':'Nothing is summed. ')+(n?'Free: '+[...r.up.map(c=>c+' above'),...r.down.map(c=>c+' below')].join(', ')+'. ':'No free index. ')+'The result has type ('+r.up.length+', '+r.down.length+')'+(n?'':', a number')+'. In three dimensions it has '+3**n+' component'+(n?'s':'')+'.'
}
const samples=['A^i_j B^j_k','g_ij v^i v^j','p_i v^j','A^i_i','u^i v^i','R^a_bcd g^be']
$('#tnIndexIn').oninput=showIndices
bank('#tnIndexPick',samples,i=>{$('#tnIndexIn').value=samples[i];showIndices()})
// Free components of tensors with symmetry.
sliders('#tnCount',[['Dimension n',1,6,1,3],['Order k',1,7,1,2]],(n,k)=>{
 const choose=(a,b)=>{if(b>a)return 0;let r=1;for(let i=1;i<=b;i++)r=r*(a-b+i)/i;return Math.round(r)}
 const s=choose(n+k-1,k),a=choose(n,k)
 $('#tnCountRead').innerHTML='Without symmetry: '+commas(n**k)+'. Symmetric in all indices: <b>'+commas(s)+'</b>. Alternating in all indices: <b>'+commas(a)+'</b>.'+(k===2?' The two add up to '+n*n+'.':k===1?' With one index there is nothing to swap.':' Tensors of order three or more can also have mixed symmetry, so the two counts do not add up to the total.')
})
// The wedge product of two arrows in the plane.
sliders('#tnWedge',[['u₁',-4,4,.5,3],['u₂',-2,3,.5,1],['v₁',-4,4,.5,1],['v₂',-2,3,.5,2]],(a,b,c,d)=>{
 const X=x=>310+x*38,Y=y=>190-y*38,area=a*d-b*c
 let g=svgSeg(20,Y(0),600,Y(0),'line',2)+svgSeg(X(0),8,X(0),312,'line',2)
 g+='<path d="M'+X(0)+' '+Y(0)+'L'+X(a)+' '+Y(b)+'L'+X(a+c)+' '+Y(b+d)+'L'+X(c)+' '+Y(d)+'Z" fill="var(--'+(area<0?'soft':'tint')+')" stroke="var(--muted)" stroke-width="2"'+(area<0?' stroke-dasharray="7 5"':'')+'/>'
 g+=svgArrow(X(0),Y(0),X(a),Y(b),'red',5)+svgArrow(X(0),Y(0),X(c),Y(d),'neg',5)+svgTag(X(a)+8,Y(b)+18,'u','red')+svgTag(X(c)+8,Y(d)-6,'v','neg')
 $('#tnWedgePlot').innerHTML=g
 $('#tnWedgeRead').innerHTML='u ∧ v = <b>'+neg(area)+' e₁ ∧ e₂</b> and v ∧ u = '+neg(-area)+' e₁ ∧ e₂. '+(area>0?'The short turn from u to v is counterclockwise.':area<0?'The short turn from u to v is clockwise, so the sign is negative.':'The arrows are dependent and span no area.')
})
// A patch between two circles and two rays.
sliders('#tnPatch',[['Radius r',.5,4,.5,2],['Step dr',.1,1,.1,.5],['Step dθ (degrees)',5,60,5,30]],(r,dr,deg)=>{
 const a=deg*Math.PI/180,k=52,cx=90,cy=280,pt=(q,t)=>(cx+k*q*Math.cos(t)).toFixed(1)+' '+(cy-k*q*Math.sin(t)).toFixed(1),out=r+dr
 let g=svgSeg(cx,cy,600,cy,'line',2)+svgSeg(cx,cy,cx,10,'line',2)
 g+='<path d="M'+pt(0,0)+'L'+pt(r,a)+'" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="5 5" fill="none"/>'
 g+='<path d="M'+pt(r,0)+'L'+pt(out,0)+'A'+k*out+' '+k*out+' 0 0 0 '+pt(out,a)+'L'+pt(r,a)+'A'+k*r+' '+k*r+' 0 0 1 '+pt(r,0)+'Z" fill="var(--tint)" stroke="var(--red)" stroke-width="3"/>'
 $('#tnPatchPlot').innerHTML=g+svgTag(cx-12,cy+4,'0','muted','end')
 const real=(out*out-r*r)/2*a,form=r*dr*a
 $('#tnPatchRead').innerHTML='r dr dθ = <b>'+neg(form,4)+'</b> with dθ = '+neg(a,4)+' radians. True area: '+neg(real,4)+'. The form is '+neg(100*(1-form/real),1)+'% too small, because the outer edge is longer than the inner one.'
})
practice('#tnFinal',[
 ['The component K(b₁, b₁)','units of the table',2.5,.01,'Insert b₁ into both slots: the entries are 4 × (1/√2)² and 1 × (1/√2)².','½ × 4 + ½ × 1 = 2.5.'],
 ['The component K(b₁, b₂)','units of the table',-1.5,.01,'Multiply the first coordinates with 4 and the second ones with 1.','4 × (1/√2)(−1/√2) + 1 × (1/√2)(1/√2) = −2 + 0.5 = −1.5.'],
 ['The angle between the heat flow and b₁','degrees',31,.6,'In the old axes the flow points along (4, 1).','(4, 1) lies 14.0° from the grain and b₁ lies 45° from it. The difference is 31.0°.']
])
})();
