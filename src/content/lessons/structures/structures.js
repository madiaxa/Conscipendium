(() => {
    const elements = [0, 1];
    const table = document.createElement('table');
    table.setAttribute('aria-label', 'Binary operation on two cards');
    table.innerHTML = '<thead><tr><th>⋆</th><th>0</th><th>1</th></tr></thead>';
    const body = table.createTBody();
    const buttons = elements.map(left => {
        const row = body.insertRow();
        const heading = document.createElement('th');
        heading.textContent = left;
        row.append(heading);
        return elements.map(right => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'secondary';
            button.addEventListener('click', () => {
                button.textContent = 1 - Number(button.textContent);
                classify();
            });
            row.insertCell().append(button);
            return button;
        });
    });

    function classify() {
        const product = (x, y) => Number(buttons[x][y].textContent);
        const identity = elements.find(e => elements.every(x =>
            product(e, x) === x && product(x, e) === x
        ));
        let witness = '';
        let commutes = true;
        let latin = true;
        for (const x of elements) {
            if (product(x, 0) === product(x, 1) || product(0, x) === product(1, x)) {
                latin = false;
            }
            for (const y of elements) {
                buttons[x][y].setAttribute('aria-label', `${x} star ${y} equals ${product(x, y)}. Toggle result.`);
                if (product(x, y) !== product(y, x)) commutes = false;
                for (const z of elements) {
                    const left = product(product(x, y), z);
                    const right = product(x, product(y, z));
                    if (left !== right && !witness) {
                        witness = `(${x} ⋆ ${y}) ⋆ ${z} = ${left}, but ${x} ⋆ (${y} ⋆ ${z}) = ${right}.`;
                    }
                }
            }
        }
        const labels = ['magma'];
        if (!witness) labels.push('semigroup');
        if (latin) labels.push('quasigroup');
        if (identity !== undefined) {
            if (!witness) labels.push('monoid');
            if (latin) labels.push('loop');
            if (latin && !witness) labels.push(commutes ? 'abelian group' : 'group');
        }
        document.getElementById('binaryReport').textContent = [
            labels.join(', ') + '.',
            identity === undefined ? 'No two-sided identity.' : `Identity = ${identity}.`,
            commutes ? 'Commutative.' : 'Order matters.',
            witness || 'All eight triples associate.'
        ].join(' ');
    }

    function reset() {
        for (const x of elements) {
            for (const y of elements) buttons[x][y].textContent = (x + y) % 2;
        }
        classify();
    }
    document.getElementById('binaryTable').append(table);
    document.getElementById('binaryReset').addEventListener('click', reset);
    reset();
})();

// Each array lists the elements at or below one point in the diagram.
(() => {
    const points = ['0', 'a', 'b', 'c', '1'];
    const lowerSets = {
        diamond: ['0', '0a', '0b', '0c', '0abc1'],
        pentagon: ['0', '0a', '0ab', '0c', '0abc1'],
        chain: ['0', '0a', '0ab', '0abc', '0abc1']
    };
    const picker = document.getElementById('orderShape');
    const report = document.getElementById('orderResult');

    function compareLaws() {
        const below = lowerSets[picker.value || 'diamond'];
        const le = (x, y) => below[points.indexOf(y)].includes(x);

        function meet(x, y) {
            const bounds = points.filter(p => le(p, x) && le(p, y));
            return bounds.find(p => bounds.every(q => le(q, p)));
        }

        function join(x, y) {
            const bounds = points.filter(p => le(x, p) && le(y, p));
            return bounds.find(p => bounds.every(q => le(p, q)));
        }

        let distribution = '';
        let modularity = '';
        let comparable = 0;
        for (const x of points) {
            for (const y of points) {
                for (const z of points) {
                    const left = join(x, meet(y, z));
                    const right = meet(join(x, y), join(x, z));
                    if (left !== right && !distribution) {
                        distribution = `${x} ∨ (${y} ∧ ${z}) = ${left}, while (${x} ∨ ${y}) ∧ (${x} ∨ ${z}) = ${right}.`;
                    }
                    if (!le(x, z)) continue;
                    comparable++;
                    const restricted = meet(join(x, y), z);
                    if (left !== restricted && !modularity) {
                        modularity = `${x} ≤ ${z}, yet ${x} ∨ (${y} ∧ ${z}) = ${left} and (${x} ∨ ${y}) ∧ ${z} = ${restricted}.`;
                    }
                }
            }
        }
        report.textContent = [
            distribution || 'Distribution holds for all 125 triples.',
            modularity || `Modularity holds for all ${comparable} triples with x ≤ z.`
        ].join(' ');
    }

    picker.addEventListener('change', compareLaws);
    compareLaws();
})();

// Merged chapter: tensor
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

// Merged chapter: fieldalgebras
;(function(){
 const out=(id,value)=>$('#fa'+id).textContent=value
 const pair=(x,y)=>'('+x+', '+y+')'
 const coord=['a','b','c','d']
 const rows=values=>values.map((x,i)=>[coord[i],-3,3,1,x])
 let s=-1,inputs=[0,1,0,1]
 function multiply(){
  const [a,b,c,d]=inputs,m=a*c+s*b*d,n=a*d+b*c
  out('Product','With u² = '+s+', '+pair(a,b)+' × '+pair(c,d)+' = '+pair(m,n)+'. '+(!m&&!n&&(a||b)&&(c||d)?'Both factors are nonzero. This product exposes zero divisors.':'First coordinate ac + sbd. Second coordinate ad + bc.'))
 }
 bank('#faRule',['u² = −1','u² = 0','u² = 1'],i=>{s=i-1;multiply()})
 sliders('#faPairs',rows(inputs),(...v)=>{inputs=v;multiply()})
 bank('#faSide',['Multiply on left','Multiply on right'],i=>out('SideRead',i?'E₁₁ E₁₂ = E₁₂. The second column now has a 1, so right multiplication can escape.':'E₁₂ E₁₁ = 0. Both columns vanish. Left multiplication preserves every zero column.'))
 bank('#faRad',['√3','√8','√6','√18'],i=>out('RadRead',[
  'Degree 4 over ℚ. A basis is 1, √2, √3, √6.',
  'Degree 2 over ℚ. Since √8 = 2√2, the second step has degree one.',
  'Degree 4 over ℚ. Dividing √6 by √2 recovers √3, giving the same field as the first choice.',
  'Degree 2 over ℚ. Since √18 = 3√2, there is no new coordinate.'
 ][i]))
 sliders('#faFinite',[['Base exponent n',1,8,1,4],['Target exponent m',1,12,1,6]],(n,m)=>{
  out('FiniteRead','From '+2**n+' to '+2**m+' elements. '+(m%n?'No such inclusion. '+n+' does not divide '+m+'.':'Degree '+m/n+'. Each of '+m/n+' coordinates has '+2**n+' choices.'))
 })
 sliders('#faMoves',[['Step t',.0625,1,.0625,1]],t=>{
  const a=(2+t)*(1+t),b=2*(1+t)+t
  const mark=(title,x,y,c)=>'<text x="12" y="'+(y+6)+'" font-size="17" fill="var(--ink)">'+title+'</text><path d="M160 '+y+'h350" stroke="var(--line)" stroke-width="3"/><circle cx="'+(160+(x-2)*87.5)+'" cy="'+y+'" r="7" fill="var(--'+c+')"/>'
  $('#faAxis').innerHTML=mark('Move first',a,42,'red')+mark('Stretch first',b,103,'neg')+[2,3,4,5,6].map((n,i)=>'<text x="'+(160+i*87.5)+'" y="144" text-anchor="middle" font-size="17" fill="var(--ink)">'+n+'</text>').join('')
  out('Gap','Endpoints '+round(a,5)+' and '+round(b,5)+' · gap '+round(a-b,5)+' · scaled gap '+round((a-b)/(t*t),2)+'.')
 })
 sliders('#faAffine',rows([1,0,0,1]),(a,b,c,d)=>{
  const k=a*d-b*c
  out('AffRead','First '+pair(a,b)+' · second '+pair(c,d)+' in basis X,Y. Bracket '+k+'Y · reversed '+(-k)+'Y. '+(k?'The order matters.':'These motions commute.'))
 })
 const names=['H','E','F'],table=[['0','2E','−2F'],['−2E','0','H'],['2F','−H','0']]
 let left=1,right=2
 const bracket=()=>out('Bracket','['+names[left]+', '+names[right]+'] = '+table[left][right]+'. '+(left===right?'Alternation forces zero.':left*right===2?'This direction lies outside the chosen plane.':'H scales the other direction under the bracket.'))
 bank('#faLeft',names.map(x=>'First '+x),i=>{left=i;bracket()},left)
 bank('#faRight',names.map(x=>'Second '+x),i=>{right=i;bracket()},right)
 sliders('#faLadder',[['Degree n',0,8,1,2],['Requested exponent k',0,8,1,1]],(n,k)=>{
  k=Math.min(k,n)
  const powers='⁰¹²³⁴⁵⁶⁷⁸'
  const word=j=>'x'+powers[n-j]+' y'+powers[j]
  out('LadderRead',word(k)+' · weight '+(n-2*k)+' · E gives '+(k?k+' × '+word(k-1):'0')+' · F gives '+(k<n?(n-k)+' × '+word(k+1):'0')+'.')
 })
 bank('#faSeries',['Abelian plane','Affine line','Heisenberg','sl(2,ℂ)'],i=>out('SeriesRead',[
  'Both series · plane → 0. All brackets vanish.',
  'Lower central · plane → KY → KY → ⋯. Derived · plane → KY → 0. Solvable only.',
  'Both series · space → KZ → 0. The remaining direction is central.',
  'Both series · space → space → ⋯. Each basis direction occurs as a bracket up to a nonzero factor.'
 ][i]))
})();

// Merged chapter: functional
;(function(){
// Three norms of a spike
sliders('#fnNorm',[['Height',.5,12,.5,4],['Width',.01,1,.01,.5]],(h,w)=>{
 plotChart('#fnNormPlot',[['spike',[[0,0],[.5-w/2,0],[.5,h],[.5+w/2,0],[1,0]],'red']],[0,1,0,12],'x','height')
 $('#fnNormRead').innerHTML='Largest value <b>'+round(h,1)+'</b>, area <b>'+round(h*w/2,3)+'</b>, root of the integral of the square <b>'+round(h*Math.sqrt(w/3),3)+'</b>.'
})
// Weak convergence
let tool=0,waves=3
const tools=[['A smooth hill',x=>x*(Math.PI-x)/2.4674*.8],['A step at 2',x=>x<2?.8:0]]
function drawWeak(){
 const n=waves,c=Math.sqrt(2/Math.PI),g=tools[tool][1],a=[],b=[];let s=0;const N=20000
 for(let i=0;i<=1200;i++){const x=Math.PI*i/1200;a.push([x,c*Math.sin(n*x)]);b.push([x,g(x)])}
 for(let i=0;i<N;i++){const x=Math.PI*(i+.5)/N;s+=c*Math.sin(n*x)*g(x)*Math.PI/N}
 plotChart('#fnWeakPlot',[['wave '+n,a,'red'],['instrument',b,'ink']],[0,3.1416,-1,1],'x','height')
 $('#fnWeakRead').innerHTML='The overlap is <b>'+round(Math.abs(s)<5e-6?0:s,4)+'</b>. The norm of the wave is <b>1</b>, as for every n.'+(!tool&&n%2===0?' Here the two halves cancel exactly, because the hill is symmetric.':'')
}
sliders('#fnWeak',[['Number of the wave n',1,40,1,3]],n=>{waves=n;drawWeak()})
bank('#fnWeakKind',tools.map(t=>t[0]),k=>{tool=k;drawWeak()})
// Undo a blur. The block is 1 between 2 and 4 on a circle of length 2π.
const sign=[];{let s=11;for(let i=0;i<200;i++){s=(s*75+74)%65537;sign.push(s%2?1:-1)}}
sliders('#fnBlur',[['Waves used',0,40,1,10],['Size of the error 10⁻ᵏ with k',1,8,1,4]],(n,k)=>{
 const e=10**-k,A=j=>(Math.sin(4*j)-Math.sin(2*j))/(Math.PI*j),B=j=>(Math.cos(2*j)-Math.cos(4*j))/(Math.PI*j),grow=j=>Math.exp(.02*j*j)
 const a=[],b=[];let miss=0
 for(let i=0;i<=800;i++){const x=2*Math.PI*i/800;let v=1/Math.PI;for(let j=1;j<=n;j++){const g=e*grow(j);v+=(A(j)+sign[2*j]*g)*Math.cos(j*x)+(B(j)+sign[2*j+1]*g)*Math.sin(j*x)}
  const f=x>=2&&x<=4?1:0;a.push([x,v]);b.push([x,f]);if(i<800)miss+=(v-f)**2/800}
 miss=Math.sqrt(miss);const amp=e*grow(Math.max(1,n))
 plotChart('#fnBlurPlot',[['restored',a,'red'],['original',b,'ink']],[0,6.2832,-.5,1.5],'x','height')
 $('#fnBlurRead').innerHTML='The average miss (root mean square) is <b>'+(miss<100?round(miss,3):commas(miss))+'</b>.'+(n===0?' Only the average height is used.':' In wave '+n+' the error has been enlarged '+(grow(n)<100?round(grow(n),1):commas(grow(n)))+' times, to '+(amp<.0001?'less than 0.0001':amp<100?round(amp,4):commas(amp))+'.')
})
// Almost eigenvectors
sliders('#fnSpec',[['Place t',-.5,1.5,.05,.4],['Width of the block',.02,.6,.02,.3]],(t,w)=>{
 const c=Math.min(1-w/2,Math.max(w/2,t)),miss=Math.sqrt((c-t)**2+w*w/12),h=1/Math.sqrt(w),X=x=>180+260*x,Y=y=>240-26*y
 let g=svgSeg(20,240,600,240,'muted',2)+svgSeg(X(0),240,X(1),240,'ink',5)+svgTag(X(0),266,'0','muted','middle')+svgTag(X(1),266,'1','muted','middle')
 g+='<rect x="'+X(c-w/2).toFixed(1)+'" y="'+Y(h).toFixed(1)+'" width="'+(260*w).toFixed(1)+'" height="'+(26*h).toFixed(1)+'" fill="var(--node)" stroke="var(--red)" stroke-width="2.5"/>'
 g+=svgSeg(X(t),40,X(t),240,'ink',2.5,'6 5')+svgTag(X(t),30,'t = '+round(t,2),'ink','middle')+svgTag(20,292,'The block has the height '+round(h,2)+' and the norm 1.','muted')
 $('#fnSpecPlot').innerHTML=g
 const near=Math.max(0,-t,t-1)
 $('#fnSpecRead').innerHTML='The error is <b>'+round(miss,3)+'</b>. '+(near>1e-9?'Outside the interval it can never fall below '+round(near,2)+', the distance from t to the interval. So t is not in the spectrum.':'With a narrower block it comes as close to 0 as you like. So t is in the spectrum, although no function is an exact eigenvector.')
})
practice('#fnPractice',[
['In ℝ³ take the vector (2, −3, 6). By how much does its 1-norm exceed its Euclidean norm?','units',4,.01,'The 1-norm adds the sizes. The Euclidean norm is the root of the sum of squares.','11 − 7 = 4.'],
['The operator T multiplies functions in L²[0, 1] by 3x − 1. What is its norm?','units',2,.01,'Look for the largest size of the factor on [0, 1].','|3x − 1| is largest at x = 1, where it is 2.'],
['Let P be the orthogonal projection onto a closed subspace, ‖x‖ = 13 and ‖Px‖ = 5. How far is x from the subspace?','units',12,.01,'x − Px is at a right angle to Px.','√(169 − 25) = 12.'],
['A contraction operator satisfies ‖K‖ = 0.8. How large can the solution of x = y + Kx be at most if ‖y‖ = 3?','units',15,.05,'Sum the series y + Ky + K²y + …','3/(1 − 0.8) = 15.'],
['The operator (Tx)(t) = ∫ t s x(s) ds, with s from 0 to 1, has one eigenvalue that is not 0. Which?','units',.3333,.002,'Every value of T is a multiple of the function t. Insert x(s) = s.','T sends t to t × ∫ s² ds = t/3.']])
})();

// Merged chapter: galois
;(function(){
// The cubic x³ + px + q with real coefficients p and q, solved numerically
function cubic(p,q){
 const D=-4*p**3-27*q*q
 if(D>=0){if(!p)return {D,roots:[[0,0],[0,0],[0,0]]};const r=2*Math.sqrt(-p/3),t=Math.acos(Math.max(-1,Math.min(1,3*q/(p*r))))/3;return {D,roots:[0,1,2].map(k=>[r*Math.cos(t-2*Math.PI*k/3),0])}}
 const s=Math.sqrt(q*q/4+p**3/27),a=Math.cbrt(q>0?-q/2-s:-q/2+s),x=a-(a?p/(3*a):0),im=Math.sqrt(Math.max(0,3*x*x/4+p))
 return {D,roots:[[x,0],[-x/2,im],[-x/2,-im]]}
}
sliders('#gaCubic',[['Coefficient p of x',-9,9,1,-3],['Constant term q',-9,9,1,1]],(p,q)=>{
 const {D,roots}=cubic(p,q),S=40,X=x=>310+x*S,Y=y=>150-y*S;let g=svgSeg(20,150,600,150,'line',2)+svgSeg(310,15,310,285,'line',2)
 for(let k=-7;k<=7;k++)if(k)g+=svgSeg(X(k),145,X(k),155,'muted',1.5)
 roots.forEach(([x,y])=>g+='<circle cx="'+X(x).toFixed(1)+'" cy="'+Y(y).toFixed(1)+'" r="9" fill="var(--red)"/>')
 $('#gaCubicPlot').innerHTML=g+svgTag(598,140,'real numbers','muted','end')+svgTag(320,30,'imaginary','muted')
 let rational=null;for(let t=-10;t<=10;t++)if(t**3+p*t+q===0){rational=t;break}
 const minus=n=>String(n).replace('-','−'),square=D>=0&&Number.isInteger(Math.sqrt(D))
 let s='The discriminant is '+minus(D)+'. '
 if(D===0)s+='<b>Two roots coincide,</b> and all roots are whole numbers, so nothing has to be added to ℚ.'
 else if(rational!==null){s+='<b>'+minus(rational)+' is a root,</b> so the cubic splits. ';const d=-3*rational*rational-4*p,r=Math.sqrt(d);s+=d>=0&&Number.isInteger(r)?'All roots are rational, and the group has one element.':'The other two need a square root, and the group has 2 elements.'}
 else s+='No root is rational, so the cubic is irreducible. '+(square?'<b>The discriminant is the square of '+Math.sqrt(D)+', so the group is A₃ with 3 elements.</b> One root gives the other two by rational operations.':'<b>The discriminant is not a square, so the group is S₃ with 6 elements.</b> All arrangements of the roots occur.')
 $('#gaCubicRead').innerHTML=s
})
// Subgroups and fields of x⁴ − 2. r sends the root t to it and fixes i. s is complex conjugation.
const rows=[['{e}','ℚ(t, i)',8,1,'The whole splitting field. Only the identity fixes everything.'],
['{e, s}','ℚ(t)',4,0,'Conjugation fixes the real numbers t = ⁴√2.'],
['{e, r²s}','ℚ(it)',4,0,'This element sends t to −t and i to −i, so it fixes the product it.'],
['{e, r²}','ℚ(√2, i)',4,1,'r² sends t to −t and fixes i, so it fixes t² = √2 and i.'],
['{e, rs}','ℚ((1 + i)t)',4,0,'rs sends t to it and i to −i. So (1 + i)t goes to (1 − i)it = (1 + i)t.'],
['{e, r³s}','ℚ((1 − i)t)',4,0,'r³s sends t to −it and i to −i. So (1 − i)t goes to (1 + i)(−it) = (1 − i)t.'],
['{e, r², s, r²s}','ℚ(√2)',2,1,'All four fix t² = √2 and move i.'],
['{e, r, r², r³}','ℚ(i)',2,1,'The four powers of r fix i and turn the square of roots.'],
['{e, r², rs, r³s}','ℚ(i√2)',2,1,'r² fixes both i and √2. The element rs changes the sign of each, so it fixes their product.'],
['All eight','ℚ',1,1,'Only the rational numbers stay fixed under every symmetry.']]
const at=[[310,40],[70,130],[190,130],[310,130],[430,130],[550,130],[130,220],[310,220],[490,220],[310,310]],up=[[0,1],[0,2],[0,3],[0,4],[0,5],[1,6],[2,6],[3,6],[3,7],[3,8],[4,8],[5,8],[6,9],[7,9],[8,9]],short=['L','t','it','√2, i','(1+i)t','(1−i)t','√2','i','i√2','ℚ']
bank('#gaTower',rows.map(r=>r[0]),i=>{
 const [H,F,deg,normal,why]=rows[i];let g=up.map(([a,b])=>svgSeg(...at[a],...at[b],a===i||b===i?'red':'line',a===i||b===i?3:2)).join('')
 at.forEach(([x,y],k)=>{const on=k===i;g+='<rect x="'+(x-50)+'" y="'+(y-20)+'" width="100" height="40" rx="7" fill="var(--'+(on?'node':'paper')+')" stroke="var(--'+(on?'red':'muted')+')" stroke-width="'+(on?3:1.5)+'"/>'+svgTag(x,y+6,short[k],'ink','middle')})
 $('#gaTowerPlot').innerHTML=g
 $('#gaTowerRead').innerHTML='<b>The fixed field is '+F+', of degree '+deg+' over ℚ.</b> The subgroup has '+8/deg+(deg===8?' element, and 8 / 1 = 8. ':' elements, and 8 / '+8/deg+' = '+deg+'. ')+why+(normal?' The subgroup is normal, so this field is itself a Galois extension of ℚ.':' The subgroup is not normal, so this field is not a splitting field over ℚ.')
},0)
// The Frobenius map and subfields
bank('#gaFrob',['2','3','4','6','8','12'],i=>{
 const n=[2,3,4,6,8,12][i],q=2**n,seen=new Set(),count={}
 // Nonzero elements are powers of a generator, so squaring doubles the exponent modulo q − 1. Zero is alone.
 for(let a=0;a<q-1;a++)if(!seen.has(a)){let k=0,x=a;while(!seen.has(x)){seen.add(x);x=2*x%(q-1);k++}count[k]=(count[k]||0)+1}
 count[1]++
 $('#gaFrobRead').innerHTML='<div class="tableView" tabindex="0" role="region" aria-label="Orbits of squaring"><table><tr><th>Size of an orbit</th><th>Orbits</th><th>Elements</th></tr>'+Object.keys(count).map(k=>'<tr><td>'+k+'</td><td>'+commas(count[k])+'</td><td>'+commas(k*count[k])+'</td></tr>').join('')+'</table></div>Squaring returns to the start after '+n+' steps on all '+commas(q)+' elements. An orbit of size d belongs to an irreducible polynomial of degree d, so there are <b>'+commas(count[n])+' irreducible polynomials of degree '+n+' over 𝔽₂.</b>'
},1)
// Regular polygons
sliders('#gaPoly',[['Corners of the polygon',3,30,1,7]],n=>{
 const gcd=(a,b)=>b?gcd(b,a%b):a,un=[];for(let k=1;k<n;k++)if(gcd(k,n)===1)un.push(k)
 const phi=un.length,ok=Number.isInteger(Math.log2(phi)),R=115,P=k=>[155+R*Math.cos(2*Math.PI*k/n),150-R*Math.sin(2*Math.PI*k/n)]
 let g='<circle cx="155" cy="150" r="'+R+'" fill="none" stroke="var(--line)" stroke-width="2"/><path d="M'+Array.from({length:n},(_,k)=>P(k).map(v=>v.toFixed(1)).join(' ')).join('L')+'Z" fill="none" stroke="var(--muted)" stroke-width="2"/>'
 for(let k=0;k<n;k++){const [x,y]=P(k),on=un.includes(k);g+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(on?8:5)+'" fill="var(--'+(on?'red':'paper')+')" stroke="var(--'+(on?'red':'muted')+')" stroke-width="2"/>'}
 g+=svgTag(320,100,'Large dots: powers ζᵏ','ink')+svgTag(320,126,'with k coprime to '+n,'ink')+svgTag(320,176,'There are '+phi+' of them.','red')
 $('#gaPolyPlot').innerHTML=g
 $('#gaPolyRead').innerHTML='<b>The regular '+n+'-gon '+(ok?'can':'cannot')+' be constructed with compass and straightedge.</b> The field of its corners has degree '+phi+' over ℚ, which is '+(ok?'a power of 2.':'not a power of 2.')
})
})();

// Merged chapter: groups
;(function(){
// Perfect shuffles
const cyclesOf=p=>{const seen=new Set(),out=[];p.forEach((_,i)=>{if(!seen.has(i)){const c=[];for(let x=i;!seen.has(x);x=p[x]){seen.add(x);c.push(x)}out.push(c)}});return out}
const gcd=(a,b)=>b?gcd(b,a%b):a,lcm=(a,b)=>a/gcd(a,b)*b
let half=26,kind=0
const move=(i,n)=>kind?(2*i+1)%(n+1):i===n-1?i:2*i%(n-1) // where the card at place i goes
function shuffles(){
 const n=2*half,p=Array.from({length:n},(_,i)=>move(i,n)),c=cyclesOf(p),lens=c.map(x=>x.length),order=lens.reduce(lcm,1)
 const count={};lens.forEach(l=>count[l]=(count[l]||0)+1)
 $('#grShufRead').innerHTML='<b>'+n+' cards return to their order after '+order+(order===1?' shuffle.':' shuffles.')+'</b> The cycles have these lengths: '+Object.keys(count).map(l=>count[l]===1?l:l+' ('+count[l]+' times)').join(', ')+'. Their least common multiple is '+order+'.'
}
bank('#grShufKind',['Top card stays on top','Top card goes second'],i=>{kind=i;shuffles()},0)
sliders('#grShufSize',[['Cards in each half',2,32,1,26]],h=>{half=h;shuffles()})

// The square. An element is a power of the quarter turn r and perhaps the flip s, written r^a s^b, with s acting first.
const moves=[[0,0],[1,0],[2,0],[3,0],[0,1],[1,1],[2,1],[3,1]],say=['Leave it','Turn 90°','Turn 180°','Turn 270°','Flip left and right','Flip over one diagonal','Flip top and bottom','Flip over the other diagonal']
const mul=([a,b],[c,d])=>[(a+(b?4-c:c))%4,b^d],index=([a,b])=>a+4*b
const corner=(m,k)=>{let x=m[1]?[1,0,3,2][k]:k;return (x+m[0])%4} // corners run clockwise from the top left
const picture=(m,x,y)=>{const at=[[0,0],[1,0],[1,1],[0,1]],s=104;let g='<rect x="'+x+'" y="'+y+'" width="'+s+'" height="'+s+'" fill="var(--node)" stroke="var(--ink)" stroke-width="3"/>';for(let k=0;k<4;k++){const c=at[corner(m,k)];g+=svgTag(x+18+c[0]*68,y+26+c[1]*66,'ABCD'[k],k?'ink':'red','middle')}return g}
let one=1,two=4
function square(){
 const ab=mul(moves[two],moves[one]),ba=mul(moves[one],moves[two])
 $('#grSqPlot').innerHTML=[[[0,0],20,'start'],[moves[one],143,'after the first'],[ab,266,'after both'],[ba,476,'other order']].map(([m,x,t])=>picture(m,x,30)+svgTag(x+52,162,t,'muted','middle')).join('')+svgSeg(423,20,423,170,'line',2,'5 6')
 $('#grSqRead').innerHTML='First “'+say[one].toLowerCase()+'”, then “'+say[two].toLowerCase()+'” has the effect of <b>“'+say[index(ab)].toLowerCase()+'”.</b> In the other order it is “'+say[index(ba)].toLowerCase()+'”. '+(index(ab)===index(ba)?'These two moves commute.':'The order matters.')
}
bank('#grSqOne',say,i=>{one=i;square()},1);bank('#grSqTwo',say,i=>{two=i;square()},4)

// Cosets in the table of the square
const names=['e','r','r²','r³','s','rs','r²s','r³s'],subs=[['{e, r²}',[0,2]],['{e, s}',[0,4]],['{e, r, r², r³}',[0,1,2,3]],['{e, r², s, r²s}',[0,2,4,6]],['{e, rs}',[0,5]]]
bank('#grCoset',subs.map(s=>s[0]),i=>{
 const H=subs[i][1],sets=[],where={}
 for(let g=0;g<8;g++)if(where[g]===undefined){const c=H.map(h=>index(mul(moves[g],moves[h])));c.forEach(x=>where[x]=sets.length);sets.push(c)}
 const order=sets.flat(),q=33,X=k=>76+k*q,Y=k=>48+k*q,fills=['node','soft','tint','paper']
 let g='',mixed=null
 order.forEach((a,r)=>order.forEach((b,c)=>{const v=index(mul(moves[a],moves[b])),k=where[v];g+='<rect x="'+X(c)+'" y="'+Y(r)+'" width="'+q+'" height="'+q+'" fill="var(--'+fills[k]+')"/>'+svgTag(X(c)+q/2,Y(r)+23,k+1,'ink','middle')
  const u=index(mul(moves[order[Math.floor(r/H.length)*H.length]],moves[order[Math.floor(c/H.length)*H.length]]));if(where[u]!==k&&!mixed)mixed=[a,b,order[Math.floor(r/H.length)*H.length],order[Math.floor(c/H.length)*H.length],k,where[u]]}))
 order.forEach((a,k)=>{g+=svgTag(68,Y(k)+23,names[a],'ink','end')+svgTag(X(k)+q/2,38,names[a],'ink','middle')})
 for(let k=0;k<=8;k++){const w=k%H.length?0:2.5;if(w)g+=svgSeg(X(k),Y(0),X(k),Y(8),'ink',w)+svgSeg(X(0),Y(k),X(8),Y(k),'ink',w)}
 g+=sets.map((s,k)=>svgTag(366,80+k*52,'Coset '+(k+1),'ink')+svgTag(366,102+k*52,'{'+s.map(x=>names[x]).join(', ')+'}','muted')).join('')
 $('#grCosetPlot').innerHTML=g
 $('#grCosetRead').innerHTML=mixed?'<b>The cosets cannot be multiplied.</b> '+names[mixed[2]]+' and '+names[mixed[0]]+' lie in one coset, and so do '+names[mixed[3]]+' and '+names[mixed[1]]+'. Yet one product falls into coset '+(mixed[5]+1)+' and the other into coset '+(mixed[4]+1)+'.':'<b>Every block holds a single number, so the cosets multiply.</b> They form a group with '+sets.length+' elements.'
},0)

// Necklaces
let beads=4,colors=2,flips=1
function necklaces(){
 const rows=[];let sum=0
 for(let k=0;k<beads;k++){const c=gcd(k,beads);rows.push(c)}
 if(flips)for(let k=0;k<beads;k++)rows.push(beads%2?(beads+1)/2:k%2?beads/2:beads/2+1)
 rows.forEach(c=>sum+=colors**c)
 const by={};rows.forEach(c=>by[c]=(by[c]||0)+1)
 $('#grNeckRead').innerHTML='<b>'+commas(sum/rows.length)+' different necklaces</b>, out of '+commas(colors**beads)+' colored strings with fixed places. The '+rows.length+' motions leave '+Object.keys(by).sort((a,b)=>b-a).map(c=>by[c]+' × '+commas(colors**c)).join(' + ')+' = '+commas(sum)+' colorings unchanged, and '+commas(sum)+' / '+rows.length+' = '+commas(sum/rows.length)+'.'
}
bank('#grNeckKind',['Turning only','Turning and flipping over'],i=>{flips=i;necklaces()},1)
sliders('#grNeck',[['Beads',3,12,1,4],['Colors',1,5,1,2]],(b,c)=>{beads=b;colors=c;necklaces()})

practice('#grPractice',[
 ['A permutation of 12 things has cycles of lengths 3, 4 and 5. What is its order?','applications',60,0,'All three cycles must be back at the start at the same time.','The least common multiple of 3, 4 and 5 is 60.'],
 ['How many elements has a group G if a subgroup H has 6 elements and there are 20 cosets of H?','elements',120,0,'The cosets have equal size and do not overlap.','20 cosets with 6 elements each make 120.'],
 ['A group with 24 rotations acts on the 8 corners of a cube, and each corner can be moved to every other. How many rotations fix one given corner?','rotations',3,0,'Divide the size of the group by the size of the orbit.','24 / 8 = 3. They turn the cube about the diagonal through the corner.'],
 ['How many abelian groups of order 72 are there, up to isomorphism?','groups',6,0,'72 = 2³ × 3². Partition each exponent.','The exponent 3 has 3 partitions and the exponent 2 has 2, and 3 × 2 = 6.']
])
})();

// Merged chapter: liegroups
;(function(){
const dot=(x,y,r,c)=>'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r+'" fill="var(--'+c+')"/>'
const line=(pts,c,w=3,extra='')=>'<path d="M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'" fill="none" stroke="var(--'+c+')" stroke-width="'+w+'" stroke-linejoin="round" '+extra+'/>'
const rad=Math.PI/180,{sin,cos,sqrt,abs}=Math
const times=(A,B)=>A.map(r=>B[0].map((_,j)=>r.reduce((s,v,k)=>s+v*B[k][j],0))),flip=A=>A[0].map((_,j)=>A.map(r=>r[j]))

const Rx=t=>[[1,0,0],[0,cos(t),-sin(t)],[0,sin(t),cos(t)]],Ry=t=>[[cos(t),0,sin(t)],[0,1,0],[-sin(t),0,cos(t)]]
sliders('#lgOrderVars',[['Angle of both turns (°)',0,90,1,40]],d=>{
 const t=d*rad,A=times(Ry(t),Rx(t)),B=times(Rx(t),Ry(t)),D=times(A,flip(B)),turn=Math.acos(Math.max(-1,Math.min(1,(D[0][0]+D[1][1]+D[2][2]-1)/2)))
 const corners=[];for(const x of [-1.25,1.25])for(const y of [-.75,.75])for(const z of [-.4,.4])corners.push([x,y,z])
 const see=p=>[310+82*(p[0]*.94-p[2]*.34),165-82*(p[1]*.96+.25*(p[0]*.34+p[2]*.94))]
 const box=(M,c,dash)=>{const q=corners.map(v=>see(times(M,v.map(x=>[x])).map(r=>r[0])));let g='';for(let i=0;i<8;i++)for(const b of [1,2,4])if(!(i&b))g+=svgSeg(...q[i],...q[i|b],c,3,dash);return g}
 $('#lgOrderPlot').innerHTML=box(B,'neg','8 5')+box(A,'red','')+svgTag(20,28,'solid: x first','red')+svgTag(600,28,'dashed: y first','neg','end')
 $('#lgOrderRead').innerHTML='<b>One more turn of '+round(turn/rad,2)+'° leads from the dashed box to the solid one.</b> '+(d?'In radians the angle of each turn is '+round(t,3)+', its square '+round(t*t,3)+', and the difference '+round(turn,3)+'.':'Nothing was turned.')
})

sliders('#lgExpVars',[['a',-1.5,1.5,.1,0],['b',-1.5,1.5,.1,1],['c',-1.5,1.5,.1,-.6],['Time t',0,4,.05,1]],(a,b,c,t)=>{
 let q=a*a+b*c;if(abs(q)<1e-9)q=0
 const w=sqrt(abs(q)),at=s=>{const C=q>0?Math.cosh(w*s):q<0?cos(w*s):1,S=q>0?Math.sinh(w*s)/w:q<0?sin(w*s)/w:s;return [[C+a*S,b*S],[c*S,C-a*S]]},X=x=>310+62*x,Y=y=>170-62*y
 let g=svgSeg(20,170,600,170,'line',2)+svgSeg(310,10,310,330,'line',2)
 for(const [x,y] of [[1,0],[0,1],[-1,0],[0,-1],[2,0],[-2,0]]){
  const path=[];for(let i=0;i<=120;i++){const M=at(t*i/120),p=[M[0][0]*x+M[0][1]*y,M[1][0]*x+M[1][1]*y];if(abs(p[0])>4.6||abs(p[1])>2.5)break;path.push([X(p[0]),Y(p[1])])}
  if(path.length>1)g+=line(path,'red',2.5);g+='<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="5" fill="var(--paper)" stroke="var(--ink)" stroke-width="2"/>'
  if(path.length===121)g+=dot(...path[120],6,'red')
 }
 $('#lgExpPlot').innerHTML=g
 const M=at(t),r=v=>round(abs(v)<5e-7?0:v,2)
 $('#lgExpRead').innerHTML='a² + bc = '+r(q)+'. <b>'+(q<0?'Elliptic: every point runs around a closed curve.':q>0?'Hyperbolic: one direction is stretched and another shrinks.':a||b||c?'Parabolic: the plane is sheared.':'X is 0, and nothing moves.')+'</b> exp(tX) has the rows ('+r(M[0][0])+', '+r(M[0][1])+') and ('+r(M[1][0])+', '+r(M[1][1])+'), with trace '+r(M[0][0]+M[1][1])+'.'
})

sliders('#lgBeltVars',[['Turn of the plate (°)',0,720,10,0]],d=>{
 const t=d*rad,h=t/2,S=(r,a)=>[450+r*cos(a),145-r*sin(a)],arc=[];for(let a=0;a<=h+1e-9;a+=.02)arc.push(S(105,a))
 const whole=d%360===0
 $('#lgBeltPlot').innerHTML='<ellipse cx="160" cy="145" rx="105" ry="105" fill="var(--soft)" stroke="var(--ink)" stroke-width="3"/>'+svgArrow(160,145,160+88*cos(t),145-88*sin(t),'red',5)+svgTag(160,278,'the plate','muted','middle')+
  '<circle cx="450" cy="145" r="105" fill="none" stroke="var(--line)" stroke-width="3"/>'+(arc.length>1?line(arc,'red',4):'')+dot(...S(105,h),9,'red')+dot(555,145,5,'ink')+dot(345,145,5,'ink')+svgTag(567,151,'1','ink')+svgTag(333,151,'−1','ink','end')+svgTag(450,278,'a circle in SU(2)','muted','middle')
 $('#lgBeltRead').innerHTML='<b>The plate has turned by '+d+'°, and the lifted point has moved '+d/2+'° around its circle.</b> '+(whole?(d===360?'The plate is back, but the lift stands at −1. The arm is twisted.':d===720?'Both are back. The loop can be pulled together, and the arm is free.':'Both stand at the beginning.'):'The matrix has the diagonal entries exp(i · '+d/2+'°) and exp(−i · '+d/2+'°).')
})

const slopes=[['3/2',1.5,2],['5/3',5/3,3],['√2',Math.SQRT2,0],['Golden ratio',(1+sqrt(5))/2,0]]
bank('#lgLineKind',slopes.map(s=>'Slope '+s[0].toLowerCase()),k=>sliders('#lgLineVars',[['Turns to the right',1,60,1,5]],n=>{
 const [name,m,close]=slopes[k];let g='<rect x="170" y="20" width="280" height="280" fill="var(--soft)" stroke="var(--ink)" stroke-width="2.5"/>'
 const turns=close?Math.min(n,close):n
 for(let i=0;i<turns;i++){let x=0,y=(i*m)%1;while(x<1-1e-9){const s=Math.min(1-x,(1-y)/m);g+=svgSeg(170+280*x,300-280*y,170+280*(x+s),300-280*(y+s*m),'red',2);x+=s;y=(y+s*m)%1;if(y>1-1e-9)y=0}}
 $('#lgLinePlot').innerHTML=g+dot(170,300,8,'ink')
 const hits=Array.from({length:turns},(_,i)=>(i*m)%1).sort((a,b)=>a-b),gap=Math.max(...hits.map((h,i)=>(i+1<hits.length?hits[i+1]:hits[0]+1)-h))
 $('#lgLineRead').innerHTML=close?(n>=close?'<b>The line closed after '+close+' turns to the right and '+Math.round(close*m)+' upward.</b> More turns run over it again. It is a closed subgroup, a circle.':'<b>Not closed yet.</b> It will close after '+close+' turns to the right.'):'<b>After '+n+(n===1?' turn':' turns')+' the line has not closed, and it never will.</b> The widest gap on the left side is '+round(gap,3)+' of its height. More turns make it as small as you like.'
}),2)

sliders('#lgSplitVars',[['m',0,6,1,3],['n',0,6,1,2]],(m,n)=>{
 const pieces=[];for(let k=m+n;k>=abs(m-n);k-=2)pieces.push(k)
 const top=Math.max(1,m+n),w=Math.min(34,540/(2*top+2)),h=Math.min(32,190/pieces.length);let g=''
 pieces.forEach((k,row)=>{for(let j=-k;j<=k;j+=2)g+='<rect x="'+(310+j*w-w*.9).toFixed(1)+'" y="'+(232-(row+1)*h).toFixed(1)+'" width="'+(1.8*w).toFixed(1)+'" height="'+(h-4).toFixed(1)+'" rx="4" fill="var(--'+(row%2?'soft':'node')+')" stroke="var(--'+(row%2?'neg':'red')+')" stroke-width="2"/>'})
 for(let j=-top;j<=top;j+=2)if(top<8||abs(j)%4===top%4||j===0)g+=svgTag(310+j*w,258,round(j,0),'muted','middle')
 $('#lgSplitPlot').innerHTML=g+svgTag(310,288,'weight','muted','middle')
 const s=x=>String(x).split('').map(c=>'₀₁₂₃₄₅₆₇₈₉'[c]).join('')
 $('#lgSplitRead').innerHTML='<b>V'+s(m)+' ⊗ V'+s(n)+' = '+pieces.map(k=>'V'+s(k)).join(' ⊕ ')+'.</b> The dimensions are '+(m+1)+' × '+(n+1)+' = '+pieces.map(k=>k+1).join(' + ')+(pieces.length>1?' = '+(m+1)*(n+1):'')+'.'
})

sliders('#lgNakVars',[['Turn θ (°)',0,360,5,30],['Stretch y',.3,3,.1,2],['Shift x',-2,2,.1,1]],(d,y,x)=>{
 const t=d*rad,r=sqrt(y),M=times(times([[1,x],[0,1]],[[r,0],[0,1/r]]),[[cos(t),sin(t)],[-sin(t),cos(t)]]),X=u=>310+80*u,Y=v=>255-72*v,z=v=>round(abs(v)<5e-7?0:v,2)
 const a=Math.PI/2+2*t // the derivative of the turn at i multiplies by exp(2iθ)
 $('#lgNakPlot').innerHTML=svgSeg(20,255,600,255,'ink',3)+dot(310,Y(1),7,'neg')+svgTag(296,Y(1)+6,'i','neg','end')+svgArrow(310,Y(1),310,Y(1)-34,'neg',3)+dot(X(x),Y(y),8,'red')+svgArrow(X(x),Y(y),X(x)+34*y**.5*cos(a),Y(y)-34*y**.5*sin(a),'red',4)+svgTag(X(x)+16,Y(y)+22,'g·i','red')+svgTag(600,280,'real line','muted','end')
 $('#lgNakRead').innerHTML='g has the rows ('+z(M[0][0])+', '+z(M[0][1])+') and ('+z(M[1][0])+', '+z(M[1][1])+'). <b>It moves i to '+z(x)+' + '+z(y)+'i.</b> The angle θ turns the arrow by '+(2*d)%360+'° and leaves the point where it is.'
})

let draws=[]
function haar(){
 const bins=Array(18).fill(0);draws.forEach(a=>bins[Math.min(17,Math.floor(a/Math.PI*18))]++)
 const dens=bins.map(b=>draws.length?b/draws.length/(Math.PI/18):0),steps=[];dens.forEach((v,i)=>{steps.push([i*10,Math.min(.99,v)],[i*10+10,Math.min(.99,v)])})
 plotChart('#lgHaarPlot',[['samples',draws.length?steps:[],'red'],['2/π · sin²α',Array.from({length:91},(_,i)=>[2*i,2/Math.PI*sin(2*i*rad)**2]),'neg']],[0,180,0,1],'Angle α (°)','Share for each radian')
 const mid=draws.filter(a=>a>Math.PI/3&&a<2*Math.PI/3).length
 $('#lgHaarRead').innerHTML=draws.length?'<b>'+commas(draws.length)+' samples, '+round(100*mid/draws.length,1)+'% of them between 60° and 120°.</b> The formula gives '+round(100*(1/3+sqrt(3)/2/Math.PI),1)+'%. An even spread would give 33.3%.':'No samples yet. The dashed curve shows what the formula predicts.'
}
const normal=()=>sqrt(-2*Math.log(1-Math.random()))*cos(2*Math.PI*Math.random())
$('#lgHaarDraw').onclick=()=>{for(let i=0;i<500;i++){const v=[normal(),normal(),normal(),normal()];draws.push(Math.acos(v[0]/Math.hypot(...v)))}haar()}
$('#lgHaarClear').onclick=()=>{draws=[];haar()}
haar()

bank('#lgSignKind',['Definite: |x|² + |y|²','Not definite: |x|² − |y|²'],k=>sliders('#lgSignVars',[['Parameter t',0,3,.05,1]],t=>{
 const f=k?s=>[Math.cosh(s),Math.sinh(s)]:s=>[cos(s),sin(s)],u=k?28:115,X=x=>(k?90:310)+u*x*(k?1.75:1),Y=y=>(k?300:160)-u*y,all=[],run=[]
 for(let i=-160;i<=345;i++){const p=f(i/80*(k?.75:1));if(!k||(Y(p[1])>8&&Y(p[1])<315))all.push([X(p[0]),Y(p[1])])}
 for(let i=0;i<=80;i++){const p=f(t*i/80);run.push([X(p[0]),Y(p[1])])}
 const [x,y]=f(t)
 $('#lgSignPlot').innerHTML=svgSeg(20,Y(0),600,Y(0),'line',2)+svgSeg(X(0),10,X(0),312,'line',2)+line(all,'neg',2.5,'stroke-dasharray="8 5"')+line(run,'red',4)+dot(X(1),Y(0),6,'ink')+dot(X(x),Y(y),9,'red')
 $('#lgSignRead').innerHTML='<b>The point (1, 0) has moved to ('+round(x,2)+', '+round(y,2)+').</b> '+(k?'cosh² t − sinh² t = 1, so the form is kept, while the entries grow without limit.':'cos² t + sin² t = 1, so the form is kept and no entry can exceed 1.')
}))
})();

// Merged chapter: rings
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

// Merged chapter: commutative
;(function(){
// A number without zeros at its end.
const tidy=(v,d=2)=>round(v,d).replace(/\.?0+$/,'')
// A growing monomial ideal in two variables.
const mono=(a,b)=>{const up=n=>n>1?'<sup>'+n+'</sup>':'';return (a?'x'+up(a):'')+(b?'y'+up(b):'')||'1'}
let chosen=[],at=[8,3]
function stair(message){
 const W=44,H=31,X=i=>50+i*W,Y=j=>300-j*H,inside=(i,j)=>chosen.some(([a,b])=>i>=a&&j>=b)
 let g=''
 for(let i=0;i<=12;i++)for(let j=0;j<=8;j++){
  const c=chosen.some(([a,b])=>a===i&&b===j),t=inside(i,j)
  g+='<rect x="'+(X(i)-W/2+1)+'" y="'+(Y(j)-H/2+1)+'" width="'+(W-2)+'" height="'+(H-2)+'" fill="var(--'+(c?'red':t?'line':'paper')+')" stroke="var(--line)"/>'
 }
 g+='<circle cx="'+X(at[0])+'" cy="'+Y(at[1])+'" r="8" fill="none" stroke="var(--ink)" stroke-width="3"/>'
 for(let i=0;i<=12;i+=2)g+=svgTag(X(i),332,i,'muted','middle')
 for(let j=0;j<=8;j+=2)g+=svgTag(18,Y(j)+5,j,'muted','middle')
 $('#caStairPlot').innerHTML=g
 const col=chosen.length?Math.min(...chosen.map(p=>p[0])):Infinity,row=chosen.length?Math.min(...chosen.map(p=>p[1])):Infinity
 let left=0;if(col===0&&row===0)for(let i=0;i<60;i++)for(let j=0;j<60;j++)if(!inside(i,j))left++
 $('#caStairRead').innerHTML='<b>'+(message||'The circle marks '+mono(...at)+'.')+'</b> '+(chosen.length?'Chosen: '+chosen.map(p=>mono(...p)).join(', ')+'. ':'Nothing is chosen yet. ')+(col===0&&row===0?(left?'Only '+left+(left===1?' monomial is':' monomials are')+' still free, so the end is near.':'No monomial is left, because 1 was chosen.'):chosen.length?'A whole '+(col?'column':'row')+' is still free, so infinitely many first moves remain.':'')
}
sliders('#caStair',[['Exponent of x',0,12,1,8],['Exponent of y',0,8,1,3]],(a,b)=>{at=[a,b];stair()})
$('#caStairAdd').onclick=()=>{
 const m=chosen.find(([a,b])=>at[0]>=a&&at[1]>=b)
 if(m)return stair(mono(...at)+' is a multiple of '+mono(...m)+', so it adds nothing.')
 chosen.push([...at]);stair(mono(...at)+' was added.')
}
$('#caStairNew').onclick=()=>{chosen=[];stair()}

// The common points of x² + y² = r and xy = c.
sliders('#caElim',[['x² + y² =',1,9,.5,5],['xy =',-4,4,.25,2]],(r,c)=>{
 const X=v=>310+45*v,Y=v=>170-45*v,d=r*r-4*c*c,s=v=>tidy(v)
 let g=svgSeg(20,170,600,170,'line',2)+svgSeg(310,8,310,332,'line',2)+'<circle cx="310" cy="170" r="'+(45*Math.sqrt(r)).toFixed(1)+'" fill="none" stroke="var(--ink)" stroke-width="3"/>'
 if(c)for(const e of [1,-1]){const p=[];for(let u=Math.abs(c)/3.6;u<=6.3;u*=1.06)p.push(X(e*u).toFixed(1)+','+Y(e*c/u).toFixed(1));g+='<polyline points="'+p.join(' ')+'" fill="none" stroke="var(--red)" stroke-width="3"/>'}
 else g+=svgSeg(20,170,600,170,'red',3)+svgSeg(310,8,310,332,'red',3)
 let pts=[]
 if(c===0)pts=[[Math.sqrt(r),0],[-Math.sqrt(r),0],[0,Math.sqrt(r)],[0,-Math.sqrt(r)]]
 else if(d>=0)for(const w of d?[(r+Math.sqrt(d))/2,(r-Math.sqrt(d))/2]:[r/2])for(const e of [1,-1])pts.push([c/(e*Math.sqrt(w)),e*Math.sqrt(w)])
 pts.forEach(([x,y])=>{g+='<circle cx="'+X(x).toFixed(1)+'" cy="'+Y(y).toFixed(1)+'" r="7" fill="var(--ink)" stroke="var(--paper)" stroke-width="2"/>'})
 $('#caElimPlot').innerHTML=g
 $('#caElimRead').innerHTML='The equation for y is y⁴ − '+s(r)+'y² + '+s(c*c)+' = 0. <b>'+(d<0?'There is no real common point.':pts.length+' real common points: '+pts.map(p=>'('+s(p[0])+', '+s(p[1])+')').join(', ')+'.')+'</b> '+(d<0?'The four roots for y are complex, and so are the points.':d===0?'The curves touch, and each root for y is double.':'')
})

// Points of xy = 1 over the value t of x + cy.
sliders('#caHyp',[['Value t',-4,4,.25,0],['Lean c',-1,1,.05,0]],(t,c)=>{
 const X=v=>310+45*v,Y=v=>170-35*v,s=v=>tidy(v)
 let g=svgSeg(20,170,600,170,'line',2)+svgSeg(310,8,310,332,'line',2)
 for(const e of [1,-1]){const p=[];for(let u=.215;u<=6.4;u*=1.06)p.push(X(e*u).toFixed(1)+','+Y(e/u).toFixed(1));g+='<polyline points="'+p.join(' ')+'" fill="none" stroke="var(--ink)" stroke-width="3"/>'}
 g+=svgSeg(X(t-c*4.6),Y(4.6),X(t+c*4.6),Y(-4.6),'red',2,'6 5')
 const d=t*t-4*c;let ys=[]
 if(Math.abs(c)<1e-9)ys=t?[1/t]:[];else if(d>=0)ys=d?[(t+Math.sqrt(d))/(2*c),(t-Math.sqrt(d))/(2*c)]:[t/(2*c)]
 ys.forEach(y=>{if(Math.abs(y)<4.7)g+='<circle cx="'+X(1/y).toFixed(1)+'" cy="'+Y(y).toFixed(1)+'" r="7" fill="var(--red)"/>'})
 $('#caHypPlot').innerHTML=g+svgTag(X(t)+10,192,'t','red')
 $('#caHypRead').innerHTML='The points over t = '+s(t)+' satisfy '+(Math.abs(c)<1e-9?s(t)+' · y = 1':s(c)+' · y² − ('+s(t)+') · y + 1 = 0')+'. <b>'+(Math.abs(c)<1e-9?(t?'One point, y = '+s(ys[0])+'.':'No point at all, real or complex.'):d>0?'Two real points, y = '+s(ys[0])+' and y = '+s(ys[1])+'.':Math.abs(d)<1e-9?'One point, counted twice.':'Two complex points, y = '+s(t/(2*c))+' ± '+s(Math.sqrt(-d)/Math.abs(2*c))+'i.')+'</b>'
})
practice('#caPractice',[
 ['What is the dimension over k of k[x, y]/(x³, y⁴)?','dimensions',12,.01,'Count the monomials that are multiples of neither.','3 × 4 = 12.'],
 ['How many elements has ℤ/12 ⊗ ℤ/18 over ℤ?','elements',6,.01,'Use the greatest common divisor.','gcd(12, 18) = 6.'],
 ['What is the Krull dimension of ℂ[x, y, z]/(x² + y² + z² − 1)?','dimensions',2,.01,'One equation in three variables.','3 − 1 = 2.'],
 ['What is the dimension of 𝔪/𝔪² at the origin of the surface z² = xy?','dimensions',3,.01,'Does the equation have a linear part?','It has none, so x, y and z are independent, and the answer is 3. The surface is singular there.']
])
})();

// Merged chapter: numberfields
;(function(){
const primes=[];for(let n=2;n<2000;n++)if(primes.every(p=>p*p>n||n%p))primes.push(n)
// Coefficients from the constant term up. Every leading coefficient is 1.
const fields=[['x² + 5',[5,0,1]],['x² − x − 1',[-1,-1,1]],['x³ − 2',[-2,0,0,1]],['x³ − x − 1',[-1,-1,0,1]],['x⁴ + 1',[1,0,0,0,1]]]
const mod=(a,p)=>((a%p)+p)%p
const at=(f,x,p)=>f.reduceRight((s,c)=>mod(s*x+c,p),0)
// Divide f by a monic g modulo p. Return the quotient, or null if a remainder is left.
function divide(f,g,p){
 const r=f.map(c=>mod(c,p)),q=[]
 for(let i=r.length-g.length;i>=0;i--){const c=r[i+g.length-1];q[i]=c;g.forEach((b,j)=>{r[i+j]=mod(r[i+j]-c*b,p)})}
 return r.some(Boolean)?null:q
}
function factor(f,p){
 let rest=f.map(c=>mod(c,p));const out=[]
 for(let x=0;x<p&&rest.length>1;x++)while(rest.length>1&&at(rest,x,p)===0){const g=[mod(-x,p),1];out.push(g);rest=divide(rest,g,p)}
 if(rest.length===5){
  search:for(let b=0;b<p;b++)for(let c=0;c<p;c++){const q=divide(rest,[c,b,1],p);if(q){out.push([c,b,1],q);rest=[1];break search}}
 }
 if(rest.length>1)out.push(rest)
 return out
}
const power=n=>n===1?'':[...String(n)].map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('')
const write=g=>g.map((c,i)=>[c,i]).filter(t=>t[0]).reverse().map(([c,i])=>(c===1&&i?'':c)+(i?'x'+power(i):'')).join(' + ')
const pattern=(f,p)=>{const g=factor(f,p),keys=g.map(String),many=new Set(keys).size<keys.length;return many?'ramified':g.map(h=>h.length-1).sort((a,b)=>a-b).join(' + ')}
let field=0,place=3
function showPrime(){
 const f=fields[field][1],p=primes[place],g=factor(f,p),seen={}
 g.forEach(h=>{const k=write(h);seen[k]=seen[k]||[0,h.length-1];seen[k][0]++})
 const parts=Object.entries(seen)
 $('#nfPrimeRead').innerHTML='<b>Modulo '+p+', '+fields[field][0]+' ≡ '+parts.map(([k,[e]])=>(parts.length>1||e>1?'('+k+')'+power(e):k)).join('')+'.</b> '+(parts.length===1&&parts[0][1][0]===1?'It does not factor, so ('+p+') stays prime, with norm '+p+power(f.length-1)+'.':'So ('+p+') is a product of prime ideals of norm '+parts.map(([k,[e,d]])=>p+power(d)+(e>1?' (taken '+e+' times)':'')).join(' and ')+(parts.some(t=>t[1][0]>1)?'. This prime ramifies.':'.'))
}
function tally(){
 const n={};primes.forEach(p=>{const k=field===4&&p>2?(p%8===1?'1 + 1 + 1 + 1':'2 + 2'):pattern(fields[field][1],p);n[k]=(n[k]||0)+1})
 $('#nfTally').innerHTML=Object.entries(n).sort((a,b)=>b[1]-a[1]).map(([k,v])=>'<tr><th>'+k+'</th><td>'+v+'</td><td>'+round(100*v/primes.length,1)+'%</td></tr>').join('')
}
bank('#nfField',fields.map(f=>f[0]),i=>{field=i;tally();showPrime()})
range($('#nfPrime'),'nfPrimeN','Prime p',0,45,1,3,v=>{place=v;showPrime()},v=>primes[v])

const list=[2,3,7,23,29,41,43,47,61,67],form=n=>{for(let y=0;5*y*y<=n;y++){const x=Math.sqrt(n-5*y*y);if(Number.isInteger(x))return [x,y]}return null}
let first=1,second=2
$('#nfPair').innerHTML=['First','Second'].map((n,i)=>'<label>'+n+' prime <select id="nfPick'+i+'">'+list.map((p,j)=>'<option value="'+j+'"'+(j===i+1?' selected':'')+'>'+p+'</option>').join('')+'</select></label> ').join('')
function showPair(){
 const a=list[first],b=list[second],say=n=>{const r=form(n);return n+(r?' = '+r[0]+'² + 5 × '+r[1]+'²':' does not have the form')},c=p=>form(p)?'first (principal)':'second'
 $('#nfPairRead').innerHTML=say(a)+', so its prime ideals lie in the '+c(a)+' class. '+(a===b?'':say(b)+', so its prime ideals lie in the '+c(b)+' class. ')+'<b>The product: '+say(a*b)+'.</b> '+(form(a)&&form(b)?'Principal times principal is principal.':!form(a)&&!form(b)?'Second class times second class is the first class.':'First class times second class is the second class.')
}
$('#nfPick0').onchange=e=>{first=+e.target.value;showPair()}
$('#nfPick1').onchange=e=>{second=+e.target.value;showPair()}
showPair()

const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a),frac=(n,d)=>{const g=gcd(n,d)||1;n/=g;d/=g;return (n<0?'−':'')+Math.abs(n)+(d>1?'/'+d:'')}
sliders('#nfAdele',[['Entry at 2, in eighths',0,7,1,3],['Entry at 3, in ninths',0,8,1,4],['Entry at 5, in fifths',0,4,1,2],['Real entry, in tenths',-50,50,1,27]],(a,b,c,x)=>{
 const start=a*45+b*40+c*72,real=x/10,n=Math.floor(real-start/360+1e-12),q=start+360*n
 const row=(name,m,d)=>{const t=m*(360/d)-q;return '<tr><th>'+name+'</th><td>'+frac(m,d)+'</td><td>'+frac(t,360)+'</td></tr>'}
 $('#nfAdeleRows').innerHTML=row('2',a,8)+row('3',b,9)+row('5',c,5)+'<tr><th>real</th><td>'+round(real,1)+'</td><td>'+round(real-q/360,4)+'</td></tr>'
 $('#nfAdeleRead').innerHTML='<b>Subtract '+frac(a,8)+' + '+frac(b,9)+' + '+frac(c,5)+(n?(n<0?' − ':' + ')+Math.abs(n):'')+' = '+frac(q,360)+'.</b> In the last column the entry at 2 has an odd denominator, the entry at 3 has none divisible by 3, and the entry at 5 none divisible by 5. All are integral at their own prime, and the real entry lies between 0 and 1.'
})

const chi=n=>[1,3,7,9].includes(n%20)?1:[11,13,17,19].includes(n%20)?-1:0,most=3000,total=[0]
{const a=Array(most+1).fill(0);for(let d=1;d<=most;d++){const c=chi(d);if(c)for(let m=d;m<=most;m+=d)a[m]+=c}for(let n=1;n<=most;n++)total[n]=total[n-1]+a[n]}
const limit=Math.PI*2/Math.sqrt(20)
sliders('#nfCount',[['Largest norm N',20,3000,20,200]],N=>{
 const pts=[];for(let n=5;n<=N;n+=Math.max(1,Math.floor(N/200)))pts.push([n,total[n]/n])
 plotChart('#nfCountPlot',[['ideals ÷ N',pts,'red'],['h = 2',[[0,limit],[N,limit]],'neg'],['h = 1',[[0,limit/2],[N,limit/2]],'muted']],[0,N,0,2],'Largest norm N','Ideals ÷ N')
 $('#nfCountRead').innerHTML='<b>There are '+commas(total[N])+' ideals of norm at most '+commas(N)+', which is '+round(total[N]/N,3)+' for each unit of N.</b> The formula gives '+round(limit/2,3)+' × h, so the count points to h = '+Math.round(total[N]/N/(limit/2))+'.'
})
practice('#nfPractice',[
 ['What is the norm of 3 + 2√−5?','whole numbers',29,.01,'Use a² + 5b².','9 + 5 × 4 = 29. So 29 is a value of the form.'],
 ['A prime p factors in a field of degree 6 into prime ideals that all have e = 1 and residue degree 2. How many are there?','prime ideals',3,.01,'The sum of e × f over the prime ideals is the degree.','6 ÷ 2 = 3.'],
 ['A field has 2 real embeddings and 3 pairs of complex ones. What is the rank of its unit group?','independent units',4,.01,'r + s − 1.','2 + 3 − 1 = 4. The degree of the field is 8.'],
 ['A polynomial of degree 4 has the Galois group S₄. What share of primes (in %) leaves it irreducible modulo p?','%',25,.1,'Count the 4-cycles among the 24 permutations.','There are 6 cycles of length 4, and 6/24 = 25%.']
])
})();

// Merged chapter: harmonic
;(function(){
const N=12,hours=new Set([0,4,8])
$('#haHours').innerHTML=Array.from({length:N},(_,i)=>'<button type="button">'+(i||12)+'</button>').join('')
const buttons=$$('#haHours button')
function clock(){
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(hours.has(i))))
 const size=Array.from({length:N},(_,k)=>{let c=0,s=0;hours.forEach(x=>{const a=-2*Math.PI*k*x/N;c+=Math.cos(a);s+=Math.sin(a)});return Math.hypot(c,s)}),top=Math.max(1,hours.size)
 let g=svgTag(30,30,'Size of f̂(k), from 0 to '+top,'muted')
 size.forEach((v,k)=>{const h=220*v/top,x=36+k*47;g+='<rect x="'+x+'" y="'+(275-h).toFixed(1)+'" width="32" height="'+h.toFixed(1)+'" fill="var(--'+(k?'node':'soft')+')" stroke="var(--red)" stroke-width="2"/>'+svgTag(x+16,302,k,'ink','middle')})
 $('#haClockPlot').innerHTML=g+svgSeg(26,275,602,275,'ink',2)
 const live=size.map((v,k)=>[v,k]).filter(t=>t[0]>1e-9).map(t=>t[1])
 $('#haClockRead').innerHTML=hours.size?'<b>'+hours.size+(hours.size===1?' mark':' marks')+' and '+live.length+' frequencies that are not 0: '+live.join(', ')+'.</b> The product '+hours.size+' × '+live.length+' = '+hours.size*live.length+(hours.size*live.length===12?' is exactly 12, the smallest value possible.':' is at least 12, as it must be.'):'No hour is marked, so the transform is 0. Mark at least one hour.'
}
buttons.forEach((b,i)=>b.onclick=()=>{hours.has(i)?hours.delete(i):hours.add(i);clock()})
clock()

const need=t=>{let n=0;while(2*Math.exp(-Math.PI*n*n*t)>1e-10)n++;return n}
sliders('#haTheta',[['t, as a power of 10',-2,2,.1,-1]],e=>{
 const t=10**e,sum=u=>{let s=1;for(let n=1;n<60;n++)s+=2*Math.exp(-Math.PI*n*n*u);return s},A=sum(t),B=sum(1/t)/Math.sqrt(t)
 const half=(y0,u,h,name,c)=>{let d='',g=svgTag(20,y0-104,name,'ink')+svgSeg(20,y0,600,y0,'line',2);for(let i=0;i<=290;i++){const x=(i-145)/145*8;d+=(i?'L':'M')+(310+x*36).toFixed(1)+' '+(y0-90*Math.exp(-Math.PI*x*x*u)).toFixed(1)}
  for(let n=-8;n<=8;n++){const v=90*Math.exp(-Math.PI*n*n*u),X=310+36*n;g+=svgSeg(X,y0,X,y0-v,c,3)+'<circle cx="'+X+'" cy="'+(y0-v).toFixed(1)+'" r="4" fill="var(--'+c+')"/>'}
  return g+'<path d="'+d+'" fill="none" stroke="var(--'+c+')" stroke-width="2"/>'}
 $('#haThetaPlot').innerHTML=half(150,t,1,'The bell curve, height 1','red')+half(320,1/t,1,'Its transform, height '+round(1/Math.sqrt(t),2),'neg')
 const a=need(t),b=need(1/t),w=n=>n===1?'only the term n = 0':'the terms up to n = '+(n-1)
 $('#haThetaRead').innerHTML='<b>t = '+(t<.1||t>=10?round(t,t<.1?3:1):round(t,2))+'. The left side is '+A.toFixed(10)+' and the right side '+B.toFixed(10)+'.</b> To reach an error near 10⁻¹⁰, the left side needs '+w(a)+' and the right side '+w(b)+'.'
})

sliders('#haWalk',[['Hours on the clock',3,24,1,12],['Steps',0,300,1,20],['Chance to stay in place (%)',0,60,5,0]],(n,m,r)=>{
 const stay=r/100,hat=k=>stay+(1-stay)*Math.cos(2*Math.PI*k/n)
 const p=Array.from({length:n},(_,x)=>{let s=0;for(let k=0;k<n;k++)s+=(m?hat(k)**m:1)*Math.cos(2*Math.PI*k*x/n);return Math.max(0,s/n)})
 const top=Math.max(...p),w=560/n
 let g=svgTag(30,28,'Tallest bar: '+round(100*top,1)+'%','muted')
 p.forEach((v,x)=>{const h=200*v/top;g+='<rect x="'+(30+x*w).toFixed(1)+'" y="'+(255-h).toFixed(1)+'" width="'+(w*.8).toFixed(1)+'" height="'+h.toFixed(1)+'" fill="var(--node)" stroke="var(--red)" stroke-width="1.5"/>';if(n<=12||x%3===0)g+=svgTag(30+x*w+w*.4,282,x||n,'ink','middle')})
 const even=255-200/n/top
 $('#haWalkPlot').innerHTML=g+svgSeg(24,even,596,even,'neg',2.5,'8 5')+svgSeg(24,255,596,255,'ink',2)
 const gap=p.reduce((s,v)=>s+Math.abs(v-1/n),0)/2,slow=Math.max(...Array.from({length:n-1},(_,i)=>Math.abs(hat(i+1))))
 $('#haWalkRead').innerHTML='<b>After '+m+(m===1?' step':' steps')+' the distance from the even distribution is '+round(gap,3)+'.</b> '+(slow>1-1e-9?'One frequency has size 1 and never fades, so the walk alternates between even and odd hours.':'The slowest frequency shrinks by the factor '+round(slow,3)+' with each step. The dashed line marks the even distribution.')
})
practice('#haPractice',[
 ['How many characters does the group ℤ/4 × ℤ/6 have?','characters',24,.01,'There are as many as elements.','4 × 6 = 24.'],
 ['On a clock with 15 hours, H consists of the multiples of 5. How many characters are 1 on all of H?','characters',5,.01,'|H| × |H⊥| = 15.','H has 3 elements, so there are 15/3 = 5.'],
 ['Add e^(−πn²/4) over all whole n. Give the total to 4 decimals.','decimal form',2.00001,.0002,'Use Poisson’s formula with t = 1/4.','1/√t = 2, and the total is 2(1 + 2e^(−4π) + …) ≈ 2.00001.'],
 ['A walk on a clock with 8 hours stays with probability 1/2 and otherwise moves one hour either way. What is the transform of one step at k = 4?','whole numbers',0,.001,'1/2 + (1/2) cos(2πk/8).','cos π = −1, so it is 1/2 − 1/2 = 0. This frequency vanishes after a single step.']
])
})();

// Merged chapter: reptheory
;(function(){
// The plane x+y+z=0 with an orthonormal basis (1,-1,0)/√2 and (1,1,-2)/√6.
const flat=(x,y,z)=>[(x-y)/Math.SQRT2,(x+y-2*z)/Math.sqrt(6)]
const perms=[[0,1,2],[2,0,1],[1,2,0],[1,0,2],[0,2,1],[2,1,0]]
const num=v=>round(v,Math.abs(v-Math.round(v))<1e-9?0:2)
sliders('#rtSplit',[['Number on corner 1',-6,6,1,5],['Number on corner 2',-6,6,1,2],['Number on corner 3',-6,6,1,2]],(x,y,z)=>{
 const v=[x,y,z],m=(x+y+z)/3,w=v.map(a=>a-m),k=13,cx=310,cy=175
 let g=svgSeg(130,cy,490,cy,'line',1.5)+svgSeg(cx,20,cx,320,'line',1.5)
 const seen=new Set()
 perms.forEach((p,i)=>{const [a,b]=flat(...p.map(j=>w[j])),X=cx+a*k*1.35,Y=cy-b*k*1.35,id=X.toFixed(1)+','+Y.toFixed(1);if(!seen.has(id)){seen.add(id);if(Math.hypot(a,b)>1e-9)g+=svgArrow(cx,cy,X,Y,i?'neg':'red',i?2.5:4)}})
 g+='<circle cx="'+cx+'" cy="'+cy+'" r="4" fill="var(--ink)"/>'
 $('#rtSplitPlot').innerHTML=g
 const t=a=>'('+a.map(num).join(', ')+')',zero=w.every(a=>Math.abs(a)<1e-9)
 $('#rtSplitRead').innerHTML='<b>'+t(v)+' = '+t([m,m,m])+' + '+t(w)+'.</b> '+(zero?'The second part is 0, so every symmetry leaves these numbers alone.':'The second part has '+seen.size+' different images, and they do not share a line. So they span the whole plane.')
})
// Rotations of the cube: identity, 6 half turns about edges, 3 half turns about faces, 8 turns about diagonals, 6 quarter turns.
const kinds=[['None',1],['Half turn about an axis through edges',6],['Half turn about an axis through faces',3],['Third of a turn about a long diagonal',8],['Quarter turn about an axis through faces',6]]
const table=[['Trivial',[1,1,1,1,1]],['Sign',[1,-1,1,1,-1]],['W',[2,0,2,-1,0]],['U',[3,1,-1,0,-1]],['U ⊗ Sign',[3,-1,-1,0,1]]]
const things=[['6 faces',[6,0,2,0,2]],['8 corners',[8,0,0,2,0]],['12 edges',[12,2,0,0,0]],['4 long diagonals',[4,2,0,1,0]]]
bank('#rtCube',things.map(t=>t[0]),i=>{
 const f=things[i][1],parts=table.map(([n,r])=>[n,r.reduce((s,v,j)=>s+v*f[j]*kinds[j][1],0)/24,r[0]]).filter(p=>p[1])
 $('#rtCubeRows').innerHTML=kinds.map(([n,c],j)=>'<tr><th>'+n+'</th><td>'+c+'</td><td>'+f[j]+'</td></tr>').join('')
 $('#rtCubeRead').innerHTML='<b>'+things[i][0]+': '+parts.map(p=>(p[1]>1?p[1]+' × ':'')+p[0]).join(' ⊕ ')+'.</b> The degrees add up: '+parts.map(p=>(p[1]>1?p[1]+' × ':'')+p[2]).join(' + ')+' = '+f[0]+'. The trivial representation appears once, because the rotations can carry any of these objects to any other.'
})
// Three beads on a triangle. The matrix of the springs acts on six coordinates.
const at=[[0,1],[-Math.sqrt(3)/2,-.5],[Math.sqrt(3)/2,-.5]],pairs=[[0,1],[1,2],[2,0]]
function springs(extra){
 const K=Array.from({length:6},()=>Array(6).fill(0))
 pairs.forEach(([a,b],i)=>{
  const d=[at[a][0]-at[b][0],at[a][1]-at[b][1]],l=Math.hypot(...d),u=d.map(x=>x/l),k=i===1?extra:1
  for(let r=0;r<2;r++)for(let s=0;s<2;s++){const q=k*u[r]*u[s];K[2*a+r][2*a+s]+=q;K[2*b+r][2*b+s]+=q;K[2*a+r][2*b+s]-=q;K[2*b+r][2*a+s]-=q}
 })
 return K
}
// Jacobi rotations for a symmetric matrix.
function eigen(M){
 const n=M.length,A=M.map(r=>r.slice()),V=A.map((_,i)=>A.map((_,j)=>i===j?1:0))
 for(let sweep=0;sweep<60;sweep++)for(let p=0;p<n;p++)for(let q=p+1;q<n;q++){
  if(Math.abs(A[p][q])<1e-14)continue
  const th=(A[q][q]-A[p][p])/(2*A[p][q]),t=(th<0?-1:1)/(Math.abs(th)+Math.sqrt(th*th+1)),c=1/Math.sqrt(t*t+1),s=t*c
  for(let k=0;k<n;k++){const a=A[k][p],b=A[k][q];A[k][p]=c*a-s*b;A[k][q]=s*a+c*b}
  for(let k=0;k<n;k++){const a=A[p][k],b=A[q][k];A[p][k]=c*a-s*b;A[q][k]=s*a+c*b}
  for(let k=0;k<n;k++){const a=V[k][p],b=V[k][q];V[k][p]=c*a-s*b;V[k][q]=s*a+c*b}
 }
 return A.map((r,i)=>[r[i],V.map(v=>v[i])]).sort((a,b)=>b[0]-a[0])
}
let mode=0,vals=[25,0,1]
function shake(){
 const [time,mix,k]=vals,e=eigen(springs(k)).slice(0,3),f=e.map(x=>Math.sqrt(x[0])),pair=Math.abs(f[1]-f[2])<1e-6
 const c=Math.cos(mix*Math.PI/180),s=Math.sin(mix*Math.PI/180),T=time/100*4
 // Fix the arbitrary signs of the computed motions.
 e.forEach(x=>{const j=x[1].findIndex(v=>Math.abs(v)>.05);if(x[1][j]<0)x[1]=x[1].map(v=>-v)})
 const u=mode===0?e[0][1].map(v=>v*Math.cos(2*Math.PI*f[0]*T)):e[1][1].map((v,i)=>c*v*Math.cos(2*Math.PI*f[1]*T)+s*e[2][1][i]*Math.cos(2*Math.PI*f[2]*T))
 const P=(i,d)=>[310+120*(at[i][0]+d*u[2*i]),190-120*(at[i][1]+d*u[2*i+1])]
 let g=''
 pairs.forEach(([a,b],i)=>{g+=svgSeg(...P(a,0),...P(b,0),'line',2,'5 5')+svgSeg(...P(a,.45),...P(b,.45),i===1&&k!==1?'red':'muted',i===1?2+2*k:4)})
 for(let i=0;i<3;i++){const [x,y]=P(i,.45);g+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="15" fill="var(--node)" stroke="var(--red)" stroke-width="3"/>'}
 $('#rtModePlot').innerHTML=g
 $('#rtModeRead').innerHTML='<b>The three frequencies are '+round(f[0],3)+', '+round(f[1],3)+' and '+round(f[2],3)+'.</b> '+(pair?(mode?'Every mixture of the pair keeps one pitch, '+round(f[1],3)+'.':'Two are equal, and the breathing motion is √2 times as fast.'):'One spring differs, so the pair has split. '+(mode?'A mixture now holds two pitches.':'The fastest motion is no longer a pure breathing.'))
}
bank('#rtMode',['Fastest motion','The pair'],i=>{mode=i;if($('#rtModeRead').innerHTML)shake()})
sliders('#rtModeVars',[['Time (hundredths of the drawing)',0,100,1,0],['Mixture of the pair (°)',0,180,5,0],['Stiffness of the lower spring',.5,2,.1,1]],(a,b,c)=>{vals=[a,b,c];shake()})
practice('#rtPractice',[
 ['A representation of S₃ has the character 5 at the identity, −1 at rotations and 1 at reflections. How often does it contain E?','times',2,.01,'Multiply by the row 2, −1, 0, weigh the classes with 1, 2 and 3 and divide by 6.','(5 × 2 + 2 × (−1) × (−1) + 0)/6 = 12/6 = 2. The rest is the trivial representation.'],
 ['A group of order 12 has irreducible representations of degrees 1, 1, 1 and one more. What is the last degree?','dimensions',3,.01,'The squares add up to 12.','12 − 3 = 9, so the degree is 3. This is the group of rotations of a tetrahedron.'],
 ['A group acts on 10 objects with 3 orbits. How often does the permutation representation contain the trivial one?','times',3,.01,'Vectors that no element changes are constant on each orbit.','Each orbit gives one independent invariant vector, so 3.'],
 ['A subgroup H has 5 cosets in G. You induce a representation of H of degree 2. What is the degree of the result?','dimensions',10,.01,'There is one copy for each coset.','5 × 2 = 10.']
])
})();

// Merged chapter: categories
;(function(){
const s=v=>String(v).replace('-','−'),gcd=(a,b)=>b?gcd(b,a%b):a
// Products in the category of divisibility.
sliders('#cgDiv',[['a',1,60,1,24],['b',1,60,1,36],['Candidate P',1,60,1,6]],(a,b,p)=>{
 const div=n=>Array.from({length:n},(_,i)=>i+1).filter(d=>n%d===0),A=div(a),B=div(b),all=[...new Set([...A,...B])].sort((x,y)=>x-y),both=all.filter(d=>a%d===0&&b%d===0)
 const col=[A.filter(d=>b%d),both,B.filter(d=>a%d)],xs=[120,310,500];let g=''
 ;['Only a','Both','Only b'].forEach((t,i)=>{g+=svgTag(xs[i],24,t,'muted','middle')})
 col.forEach((c,i)=>{const row=Math.min(38,300/Math.max(1,c.length));c.forEach((d,j)=>{const y=58+j*row,ok=i===1&&p%d===0
  g+=svgTag(xs[i],y+6,d,i===1?(d===p?'red':'ink'):'muted','middle')
  if(i===1&&d!==p)g+=svgTag(xs[i]+34,y+6,ok?'divides P':'does not divide P',ok?'muted':'neg')
  if(d===p&&i===1)g+=svgTag(xs[i]+34,y+6,'this is P','red')})})
 $('#cgDivPlot').innerHTML=g
 const one=a%p===0&&b%p===0,miss=both.filter(d=>p%d)
 $('#cgDivRead').innerHTML='First test, P has arrows to a and to b: <b>'+(one?'passed':'failed')+'</b>. Second test, everything with arrows to both has an arrow to P: <b>'+(miss.length?'failed, for example for '+miss.at(-1):'passed')+'</b>. '+(one&&!miss.length?'<b>So '+p+' is the product of '+a+' and '+b+'.</b> The coproduct, with all arrows reversed, is '+a*b/gcd(a,b)+'.':'')
})
// Multiplication by m on the residues modulo n.
sliders('#cgExt',[['m',1,12,1,4],['n',2,12,1,6]],(m,n)=>{
 const Y=i=>28+i*(290/(n-1||1)),hit=new Set();let g=''
 for(let x=0;x<n;x++){const y=m*x%n;hit.add(y);g+=svgArrow(168,Y(x),448,Y(y),y===0?'red':'muted',y===0?3:2)}
 for(let x=0;x<n;x++){g+='<circle cx="150" cy="'+Y(x)+'" r="12" fill="var(--'+(m*x%n===0?'red':'paper')+')" stroke="var(--ink)" stroke-width="2"/>'+svgTag(112,Y(x)+6,x,'ink','middle')
  g+='<circle cx="470" cy="'+Y(x)+'" r="12" fill="var(--'+(hit.has(x)?'node':'paper')+')" stroke="var(--ink)" stroke-width="2"'+(hit.has(x)?'':' stroke-dasharray="4 4"')+'/>'+svgTag(508,Y(x)+6,x,'ink','middle')}
 $('#cgExtPlot').innerHTML=g
 const ker=Array.from({length:n},(_,x)=>x).filter(x=>m*x%n===0)
 $('#cgExtRead').innerHTML='The kernel is {'+ker.join(', ')+'}, with '+ker.length+(ker.length===1?' element':' elements')+'. It is Hom(ℤ/'+m+', ℤ/'+n+') and also Tor₁. The image has '+hit.size+(hit.size===1?' element':' elements')+', so the cokernel has '+n/hit.size+'. It is Ext¹ and also the tensor product. <b>Each of the four groups has gcd('+m+', '+n+') = '+gcd(m,n)+(gcd(m,n)===1?' element':' elements')+'.</b>'
})
// Carries in base 5 for a choice of digits.
sliders('#cgCarry',[1,2,3,4].map(d=>['Shift of the digit '+d+', in fives',-1,1,1,0]),(...k)=>{
 const m=5,h=[0,...k],dig=h.map((v,d)=>d+m*v),f=(a,b)=>(dig[a]+dig[b]-dig[(a+b)%m])/m
 $('#cgCarryHead').innerHTML='<tr><th>+</th>'+dig.map(d=>'<th>'+s(d)+'</th>').join('')+'</tr>'
 let n=0;$('#cgCarryRows').innerHTML=dig.map((d,a)=>'<tr><th>'+s(d)+'</th>'+dig.map((_,b)=>{const c=f(a,b);if(c)n++;return '<td>'+(c?'<b>'+s(c)+'</b>':'0')+'</td>'}).join('')+'</tr>').join('')
 const row=dig.map((_,b)=>f(1,b)),sum=row.reduce((x,y)=>x+y,0)
 $('#cgCarryRead').innerHTML='The digits are '+dig.map(s).join(', ')+'. <b>'+n+' of the 25 sums need a carry.</b> The row of the digit '+s(dig[1])+' has the carries '+row.map(s).join(', ')+', and their sum is '+s(sum)+'. That is the digit itself.'
})
practice('#cgPractice',[
 ['How many elements has Ext¹(ℤ/8, ℤ/12)?','elements',4,.01,'The greatest common divisor.','gcd(8, 12) = 4.'],
 ['How many elements has H²(ℤ/6, ℤ) for the trivial action?','elements',6,.01,'Invariants modulo norms. The norm multiplies by 6.','ℤ/6ℤ has 6 elements.'],
 ['How many homomorphisms are there from ℤ/9 to ℤ/15?','homomorphisms',3,.01,'Elements of ℤ/15 killed by 9.','gcd(9, 15) = 3.'],
 ['In the category of divisibility, what is the coproduct of 12 and 18?','whole numbers',36,.01,'Both must have an arrow to it.','The least common multiple is 36.']
])
})();

// Merged chapter: vectors
;(function(){
let law=0,values=[2,1,-1,2,2,-1]
const add=([a,b],[c,d])=>[a+c,b+d],mul=(s,[a,b])=>[s*a,s*b],fmt=x=>'('+x.map(y=>round(y,2)).join(', ')+')'
function check(){
 const [x,y,z,t,a,b]=values,u=[x,y],v=[z,t],w=[1,-2]
 const [title,l,r]=[
 ['u + v = v + u',add(u,v),add(v,u)],
 ['(u + v) + w = u + (v + w)',add(add(u,v),w),add(u,add(v,w))],
 ['u + 0 = u',add(u,[0,0]),u],
 ['u + (−u) = 0',add(u,mul(-1,u)),[0,0]],
 ['a(bu) = (ab)u',mul(a,mul(b,u)),mul(a*b,u)],
 ['1u = u',mul(1,u),u],
 ['a(u + v) = au + av',mul(a,add(u,v)),add(mul(a,u),mul(a,v))],
 ['(a + b)u = au + bu',mul(a+b,u),add(mul(a,u),mul(b,u))]
 ][law]
 $('#vectorRead').innerHTML=title+'<br>'+fmt(l)+' = '+fmt(r)
}
bank('#vectorRules',['Commute','Associate','Zero','Inverse','Compose','Unit','Vector sum','Scalar sum'],i=>{law=i;check()})
sliders('#vectorNums',['u₁','u₂','v₁','v₂','a','b'].map((s,i)=>[s,-3,3,1,values[i]]),(...v)=>{values=v;check()})
function matrix(a,b,c,d){
 const det=a*d-b*c,r=det!==0?2:a||b||c||d?1:0
 const scale=153/Math.max(3,Math.abs(a)+Math.abs(b),Math.abs(c)+Math.abs(d))
 const raw=(x,y)=>[220+scale*x,180-scale*y].join(','),pt=(x,y)=>raw(a*x+b*y,c*x+d*y)
 let s=''
 for(let i=-7;i<=7;i++)s+='<path d="M'+raw(-8,i)+'L'+raw(8,i)+'M'+raw(i,-8)+'L'+raw(i,8)+'" stroke="var(--'+(i?'line':'muted')+')" />'
 for(let i=-1;i<=1;i++)s+='<path d="M'+pt(-1,i)+'L'+pt(1,i)+'M'+pt(i,-1)+'L'+pt(i,1)+'" stroke="var(--neg)" opacity=".55"/>'
 s+='<polygon points="'+[pt(0,0),pt(1,0),pt(1,1),pt(0,1)].join(' ')+'" fill="var(--neg)" fill-opacity=".13" stroke="var(--neg)"/><polygon points="'+[raw(0,0),raw(1,0),raw(1,1),raw(0,1)].join(' ')+'" fill="none" stroke="var(--ink)" stroke-dasharray="5 4"/>'
 ;[[1,0,'red'],[0,1,'neg']].forEach(([x,y,col])=>s+='<path d="M220,180L'+pt(x,y)+'" stroke-width="4" stroke="var(--'+col+')"/><circle transform="translate('+pt(x,y)+')" r="4" fill="var(--'+col+')"/>')
 $('#basisPlot').innerHTML=s
 $('#matrixRead').textContent='Columns '+fmt([a,c])+' and '+fmt([b,d])+' · det '+round(det,2)+' · Rank '+r+' · '+(det===0?'Collapsed area':det>0?'Orientation preserved':'Orientation reversed')+' · Image of (1, 1) is '+fmt([a+b,c+d])
}
bank('#matrixPresets',['Shear','Rotate 90°','Reflect','Collapse','Stretch'],i=>{
 const rows=[[1,1,0,1],[0,-1,1,0],[-1,0,0,1],[1,2,.5,1],[2,0,0,1]][i]
 sliders('#matrixVars',['a · top left','b · top right','c · bottom left','d · bottom right'].map((n,j)=>[n,-3,3,.5,rows[j]]),matrix)
})
let mode=0,time=2
function flow(){
 const x=t=>[[Math.cos(t),Math.sin(t)],[t,1],[Math.exp(-t),Math.exp(-2*t)]][mode]
 const pts=j=>Array.from({length:121},(_,i)=>[time*i/120,x(time*i/120)[j]])
 graph('#flowGraph',[['First',pts(0),'red'],['Second',pts(1),'neg']],[0,Math.max(.1,time),-1,mode===1?Math.max(2,Math.ceil(time)):1],'Time','Coordinate')
 $('#flowRead').textContent=['J acting from (1, 0)','N acting from (0, 1)','Diagonal (−1, −2) acting from (1, 1)'][mode]+' · x(t) = '+fmt(x(time))
}
bank('#flowMode',['Rotation','Shear','Decay'],i=>{mode=i;flow()})
range($('#flowTime'),'expTime','Time t',.1,6.3,.1,2,t=>{time=t;flow()})
sliders('#fourierVars',[['Odd harmonics',1,35,1,4]],n=>{
 const pi=Math.PI,coef=Array.from({length:n},(_,i)=>4/(pi*(2*i+1)))
 const sample=Array.from({length:901},(_,j)=>{const x=(j-450)/450;return [x,coef.reduce((s,c,i)=>s+c*Math.sin((2*i+1)*x*pi),0)]})
 graph('#fourierGraph',[['Projection',sample,'red'],['Target',[[-1,-1],[0,-1],[0,1],[1,1]],'neg']],[-1,1,-1.5,1.5],'x / π','Function value')
 $('#fourierRead').textContent='Highest frequency '+(2*n-1)+' · Mean squared error '+round(1-coef.reduce((s,c)=>s+c*c,0)/2,5)+' · Sampled peak '+round(Math.max(...sample.map(p=>p[1])),3)
})
practice('#svdExam',[
 ['Find the largest singular value of the observation map.','singular value',Math.sqrt(3),.01,'Take the square root of the larger eigenvalue of A*A.','The maximum length expansion is √3.'],
 ['Find the coefficient of the first column in the least-squares fit.','coordinate units',2,.01,'Divide the dot product with (1,1,0) by its squared norm.','(3 + 1)/2 = 2. The second coefficient is (3 − 1 + 4)/3 = 2 as well.'],
 ['Find the squared norm of the residual after fitting both columns.','squared units',6,.01,'Subtract the fitted vector from the target before squaring.','The residual (−1,1,2) has squared length 6. Its dot product with either column is zero.']
])
})();
