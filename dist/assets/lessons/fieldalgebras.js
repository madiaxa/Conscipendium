'use strict';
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
