'use strict';
;(function(){
const symbols='– H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca'.split(' ')
const names='void Hydrogen Helium Lithium Beryllium Boron Carbon Nitrogen Oxygen Fluorine Neon Sodium Magnesium Aluminium Silicon Phosphorus Sulfur Chlorine Argon Potassium Calcium'.split(' ')
const text=(x,y,s,c='ink',size=17)=>'<text x="'+x+'" y="'+y+'" fill="var(--'+c+')" text-anchor="middle" font-size="'+size+'">'+s+'</text>'
function atom(z,n,e){
 const q=z-e, config=[],unpaired=[]
 let g='<circle cx="104" cy="120" r="78" stroke="var(--line)" stroke-width="2" fill="var(--soft)"/>'+text(104,108,symbols[z],'red',42)+text(104,140,z+' protons')+text(104,164,n+' neutrons')
 let left=e
 ;['1s','2s','2p','3s','3p','4s'].forEach((orb,i)=>{
   const size=orb.endsWith('p')?3:1,filled=Math.min(left,2*size),y=224-i*39
   left-=filled
   if(filled)config.push(orb+'<sup>'+filled+'</sup>')
   g+=text(251,y,orb)
   for(let j=0;j<size;j++){
    const count=+(filled>j)+ +(filled>j+size),x=311+72*j
    if(count===1)unpaired.push(orb)
    g+='<rect x="'+(x-30)+'" y="'+(y-24)+'" width="60" height="33" rx="5" stroke="var(--muted)" fill="var(--paper)"/>'+text(x,y,['','↑','↑↓'][count],'neg',23)
   }
 })
 $('#atomPlot').innerHTML=g
 $('#atomRead').innerHTML='<b>'+names[z]+'-'+(z+n)+'</b> · charge '+(q>0?'+':'')+q+' · '+e+' electrons<br>'+(config.join(' ')||'No electrons')+' · '+unpaired.length+' unpaired'+(n>2*z||n<z*.65&&z>1||q< -1?'<br>Check stability separately. These counts may describe an unbound system.':'')
}
bank('#atomPresets',['Oxygen','Chloride','Calcium ion'],i=>{
 const [z,n,e]=[[8,8,8],[17,20,18],[20,20,18]][i]
 sliders('#atomVars',[['Protons',1,20,1,z],['Neutrons',0,30,1,n],['Electrons',0,20,1,e]],atom)
})
$('#atomVars').addEventListener('input',()=>$$('#atomPresets button').forEach(b=>b.setAttribute('aria-pressed','false')))

const rad=d=>d*Math.PI/180,ring=(n,r=1,z=0)=>Array.from({length:n},(_,j)=>[r*Math.cos(j*2*Math.PI/n),r*Math.sin(j*2*Math.PI/n),z])
const axial=[[0,0,1],[0,0,-1]],tetra=a=>[...ring(3,Math.sin(rad(a)),Math.cos(rad(a))),[0,0,1]]
const mols=[
 ['CO₂','C','O',2,ring(2),'linear','linear','180°','Nonpolar. The two equal pulls oppose each other.'],
 ['BF₃','B','F',3,ring(3),'trigonal planar','trigonal planar','120°','Nonpolar. Three equal vectors close a triangle.'],
 ['CH₄','C','H',4,tetra(Math.acos(-1/3)*180/Math.PI),'tetrahedral','tetrahedral','109.47°','Nonpolar. Four equivalent directions cancel.'],
 ['NH₃','N','H',3,tetra(112.15),'tetrahedral','trigonal pyramidal','≈107°','Polar. The three N–H dipoles have a common axial component.'],
 ['H₂O','O','H',2,[[-Math.sin(rad(52.25)),Math.cos(rad(52.25)),0],[Math.sin(rad(52.25)),Math.cos(rad(52.25)),0],[0,-.58,.815],[0,-.58,-.815]],'tetrahedral','bent','104.5°','Polar. The two O–H dipoles add along the bisector.'],
 ['PCl₅','P','Cl',5,[...ring(3),...axial],'trigonal bipyramidal','trigonal bipyramidal','90°, 120°, 180°','Nonpolar in the ideal gas-phase structure. The axial and equatorial sets cancel separately.'],
 ['SF₄','S','F',4,[...axial,...ring(3)],'trigonal bipyramidal','seesaw','near 90°, 120°, 180°','Polar. An equatorial direction is occupied by a lone pair.'],
 ['SF₆','S','F',6,[...ring(4),...axial],'octahedral','octahedral','90°, 180°','Nonpolar. Three opposing pairs cancel.'],
 ['XeF₄','Xe','F',4,[...ring(4),...axial],'octahedral','square planar','90°, 180°','Nonpolar. Two opposite lone pairs leave a symmetric square.']
]
let active=4,yaw=24,tilt=18
function molecule(){
 const [formula,center,other,bonds,directions,domain,shape,angles,why]=mols[active]
 const A=rad(yaw),B=rad(tilt)
 const points=directions.map(([x,y,z],i)=>{
  const d=z*Math.cos(A)-x*Math.sin(A)
  return {x:260+119*(x*Math.cos(A)+z*Math.sin(A)),y:163+119*(y*Math.cos(B)-d*Math.sin(B)),z:d*Math.cos(B)+y*Math.sin(B),pair:i>=bonds}
 }).filter(p=>!p.pair||$('#showPairs').checked)
 points.push({x:260,y:163,z:0,center:true})
 let g=''
 for(const p of points.sort((a,b)=>a.z-b.z)){
  const {x,y,z}=p,r=p.center?29:21+7*z
  if(!p.center){
   const scale=z>0?Math.min(1,30/Math.max(.001,Math.hypot(x-260,y-163))):0
   g+='<path d="M'+(260+(x-260)*scale)+' '+(163+(y-163)*scale)+'L'+x+' '+y+'" stroke="var(--muted)" '+(p.pair?'stroke-dasharray="4 6" stroke-width="2"':'stroke-width="5"')+'/>'
  }
  if(p.pair)g+=[-7,7].map(d=>'<circle cx="'+(x+d)+'" cy="'+y+'" r="5" fill="var(--ink)"/>').join('')
  else g+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="var(--paper)" stroke-width="4" stroke="var(--'+(p.center?'red':'neg')+')"/>'+text(x,y+6,p.center?center:other,'ink',Math.min(19,r))
 }
 $('#molView').innerHTML=g
 $('#molRead').innerHTML='<b>'+formula+' · AX'+sub(bonds)+(directions.length>bonds?'E'+sub(directions.length-bonds):'')+'</b> · '+directions.length+' domains, '+(directions.length-bonds)+' lone pairs on '+center+'<br>Domains form a '+domain+' arrangement. Molecular shape is '+shape+'. Bond angles '+angles+'. '+why
}
bank('#molPick',mols.map(m=>m[0]),i=>{active=i;molecule()},4)
sliders('#molVars',[['Turn (°)',-180,180,1,yaw],['Tilt (°)',-90,90,1,tilt]],(a,b)=>{yaw=a;tilt=b;molecule()})
$('#showPairs').onchange=molecule

// Species list, number on the left, conserved counts per species and a worked reduction.
const reactions=[
 ['Iron oxide',['Fe','O₂','Fe₂O₃'],2,{Fe:[1,0,2],O:[0,2,3]},'The first common oxygen count is six. Two oxide units need four Fe.'],
 ['Water',['H₂','O₂','H₂O'],2,{H:[2,0,2],O:[0,2,1]},'One O₂ makes two waters, which need four hydrogen atoms.'],
 ['Ammonia',['N₂','H₂','NH₃'],2,{N:[2,0,1],H:[0,2,3]},'Match nitrogen with two ammonia units, then count six H.'],
 ['Propane',['C₃H₈','O₂','CO₂','H₂O'],2,{C:[3,0,1,0],H:[8,0,0,2],O:[0,2,2,1]},'Three carbons give three CO₂. Eight H give four waters. Together they need ten O atoms.'],
 ['Precipitation',['CaCl₂','Na₃PO₄','Ca₃(PO₄)₂','NaCl'],2,{Ca:[1,0,3,0],Cl:[2,0,0,1],Na:[0,3,0,1],P:[0,1,2,0],O:[0,4,8,0]},'One calcium phosphate needs three calcium ions and two phosphates. Six sodium and chloride ions remain.'],
 ['Electron transfer',['Al','Cu²⁺','Al³⁺','Cu'],2,{Al:[1,0,1,0],Cu:[0,1,0,1],Charge:[0,2,3,0]},'Two Al release six electrons, accepted by three Cu²⁺. Both sides have total charge +6.']
]
// Eliminate columns over integers. With one free column, each pivot value
// is a rational multiple of that free variable. Clear denominators at the end.
function gcd(a,b){return b?gcd(b,a%b):a<0n?-a:a}
function primitive(row){
 const d=row.reduce(gcd,0n)
 return d?row.map(v=>v/d):row
}
function smallest(rows,left,n){
 const a=rows.map(row=>row.map((v,j)=>BigInt(j<left?v:-v)))
 const pivots=[],free=[]
 for(let j=0;j<n;j++){
  const i=pivots.length,k=a.findIndex((row,r)=>r>=i&&row[j]!==0n)
  if(k<0){free.push(j);continue}
  ;[a[i],a[k]]=[a[k],a[i]]
  for(let r=0;r<a.length;r++)if(r!==i&&a[r][j]){
   a[r]=primitive(a[r].map((v,c)=>v*a[i][j]-a[r][j]*a[i][c]))
  }
  pivots.push(j)
 }
 if(free.length>1)throw Error('More than one independent balance variable remains. Try a simpler reaction.')
 const fail='There is no balance with all coefficients positive. Check the formulas on both sides.'
 if(!free.length)throw Error(fail)
 const scale=pivots.reduce((s,j,i)=>s*(a[i][j]<0n?-a[i][j]:a[i][j]),1n)
 const answer=Array(n).fill(scale)
 pivots.forEach((j,i)=>answer[j]=-a[i][free[0]]*scale/a[i][j])
 if(answer.some(x=>x<=0n))throw Error(fail)
 const reduced=primitive(answer)
 if(reduced.some(x=>x>9999n))throw Error('A coefficient exceeds the display limit of 9999.')
 return reduced.map(Number)
}
const elements=new Set([...symbols.slice(1),...'Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ')])
function formula(s){
 let pos=0
 const invalid='Check element symbols, parentheses and positive subscripts. Omit coefficients, charges and phases.'
 function number(){
  const digits=s.slice(pos).match(/^\d+/)?.[0]||''
  if(digits.startsWith('0')||digits.length>3)throw Error(invalid)
  pos+=digits.length
  return +digits||1
 }
 function group(depth){
  if(depth>4)throw Error('Use at most four nested groups.')
  const counts={}
  while(pos<s.length&&s[pos]!==')'){
   let part
   if(s[pos]==='('){
    pos++;part=group(depth+1)
    if(s[pos++]!==')')throw Error(invalid)
   }else{
    const el=s.slice(pos).match(/^[A-Z][a-z]?/)?.[0]
    if(!elements.has(el))throw Error(invalid)
    pos+=el.length;part={[el]:1}
   }
   const multiple=number()
   for(const [key,k] of Object.entries(part)){
    counts[key]=(counts[key]||0)+multiple*k
    if(counts[key]>1000000)throw Error('Use smaller formulas.')
   }
  }
  if(!Object.keys(counts).length)throw Error(invalid)
  return counts
 }
 const result=group(0)
 if(pos!==s.length)throw Error(invalid)
 return result
}
function customReaction(input){
 const sides=input.replace(/[₀-₉]/g,c=>String(c.charCodeAt(0)-8320)).split(/->|→|=/)
 if(sides.length!==2)throw Error('Separate the two sides with one arrow or equals sign.')
 const [lhs,rhs]=sides.map(s=>s.split('+').map(x=>x.trim()))
 const list=[...lhs,...rhs]
 if(list.length>10||input.length>160)throw Error('Use up to 10 formulas and 160 characters.')
 const counts=list.map(formula),rows={}
 for(const el of new Set(counts.flatMap(o=>Object.keys(o))))rows[el]=counts.map(o=>o[el]||0)
 return ['Custom',list.map(s=>s.replace(/\d/g,c=>sub(+c))),lhs.length,rows,'Each element has the same count on both sides. This checks conservation only.']
}
function loadReaction(reaction){
 const [,species,left,rows,hint]=reaction,answer=smallest(Object.values(rows),left,species.length)
 $('#balVars').innerHTML=species.map((s,j)=>'<label>'+s+' · '+(j<left?'reactant':'product')+'<input id="coef'+j+'" type="number" min="1" max="9999" step="1" value="1"></label>').join('')
 const fields=species.map((s,j)=>$('#coef'+j))
 function update(){
  const v=fields.map(f=>Number(f.value))
  const valid=x=>Number.isInteger(x)&&x>0&&x<=9999
  $('#balEq').textContent=species.map((s,j)=>(j===left?' → ':j?' + ':'')+(valid(v[j])?v[j]===1?'':v[j]:'?')+s).join('')
  $('#balCounts').innerHTML=''
  if(!v.every(valid)){$('#balRead').textContent='Use whole numbers from 1 to 9999 in all boxes.';return}
  let issue=''
  $('#balCounts').innerHTML='<table><tr><th>Count</th><th>Left</th><th>Right</th><th>Check</th></tr>'+Object.entries(rows).map(([label,row])=>{
   let a=0,b=0
   row.forEach((x,j)=>{if(j<left)a+=x*v[j];else b+=x*v[j]})
   if(a!==b&&!issue)issue='Compare '+label+'. The '+(a>b?'left':'right')+' side has '+Math.abs(a-b)+' more.'
   return '<tr><td>'+label+'</td><td>'+a+'</td><td>'+b+'</td><td>'+(a===b?'Equal':'Different')+'</td></tr>'
  }).join('')+'</table>'
  $('#balRead').textContent=issue||(v.every((x,j)=>x===answer[j])?'Balanced in lowest terms. '+hint:'Balanced. Divide every coefficient by '+v[0]/answer[0]+' to simplify.')
 }
 fields.forEach(f=>f.oninput=update)
 $('#balClear').onclick=()=>{fields.forEach(f=>f.value=1);update()}
 $('#balSolve').onclick=()=>{fields.forEach((f,j)=>f.value=answer[j]);update()}
 update()
}
bank('#balPick',reactions.map(r=>r[0]),i=>{
 $('#balError').textContent=''
 loadReaction(reactions[i])
})
function loadCustom(){
 try{
  loadReaction(customReaction($('#balInput').value))
  $$('#balPick button').forEach(b=>b.setAttribute('aria-pressed','false'))
  $('#balError').textContent='Custom equation loaded.'
 }catch(error){$('#balError').textContent=error.message+' The previous equation remains below.'}
}
$('#balCustom').onclick=loadCustom
$('#balInput').onkeydown=e=>{if(e.key==='Enter')loadCustom()}
let mode=0,values
function equilibrium(){
 const [K,b0,speed,add,t]=values
 const kf=speed*K/(1+K),kr=speed/(1+K)
 function state(x,after=x>=5){
  const C=1+(after?add:0)
  const b=K/(1+K)+(b0-K/(1+K))*Math.exp(-speed*x)+(after?add*(K+Math.exp(-speed*(x-5)))/(1+K):0)
  const a=Math.max(0,C-b)
  return [a,b,kf*a,kr*b]
 }
 const points=[[],[]]
 for(let j=0;j<=200;j++){
  const x=j/20
  for(const after of j===100?[false,true]:[x>=5]){
   const pair=state(x,after)
   points.forEach((p,i)=>p.push([x,pair[2*mode+i]]))
  }
 }
 const top=mode?Math.max(.1,...points.flat().map(p=>p[1]))*1.1:1+add
 graph('#eqPlot',[[mode?'Forward':'A',points[0],'red'],[mode?'Reverse':'B',points[1],'neg']],[0,10,0,top],'Time (s)',mode?'Rate (M/s)':'Concentration (M)')
 $('#eqPlot').insertAdjacentHTML('beforeend','<path d="M'+(66+t*50.5)+' 56V294" stroke="var(--ink)" stroke-width="2"/>')
 const [a,b,f,r]=state(t),net=f-r
 $('#eqRead').innerHTML='At '+t+' s · A '+round(a)+' M · B '+round(b)+' M · Q '+(a===0?'undefined (no A)':round(b/a))+'<br>Forward '+round(f,4)+' M/s · reverse '+round(r,4)+' M/s · '+(Math.abs(net)<.00005?'equal within display precision':net>0?'net toward B':'net toward A')+'<br>Final equilibrium after additions · A '+round((1+add)/(1+K))+' M · B '+round((1+add)*K/(1+K))+' M. Time constant '+round(1/speed,2)+' s.'
}
sliders('#eqVars',[['Equilibrium constant K',.25,8,.25,4],['Initial B (M) in 1 M total',0,1,.05,0],['Sum of rate constants (s⁻¹)',.1,3,.1,1],['Add B at 5 s (M)',0,1,.05,0],['Sample time (s)',0,10,.1,3]],(...v)=>{values=v;equilibrium()})
bank('#eqMode',['Concentrations','Rates'],i=>{mode=i;equilibrium()})
practice('#chemPractice',[
 ['How many electrons can the n = 4 shell hold?','electrons',32,0,'Count the s, p, d and f states.','2 + 6 + 10 + 14 = 32.'],
 ['For 2H₂ + O₂ → 2H₂O, start with 5 mol H₂ and 2 mol O₂. How much water can form?','mol',4,.001,'Divide each supply by its coefficient.','Oxygen limits the extent to 2 mol. Double this to obtain 4 mol.'],
 ['A first-order concentration falls to 25% in 40 s. Find k.','s⁻¹',Math.log(4)/40,.0005,'How many halvings occurred?','Two halvings give a 20 s half-life, so k = ln 2/20 ≈ 0.0347 s⁻¹.'],
 ['A buffer has three times as much conjugate base as acid and pKₐ = 4.74. Find pH.','pH units',5.2171,.015,'Add the base-ten log of the ratio.','4.74 + log₁₀ 3 ≈ 5.22.'],
 ['At 298 K a two-electron cell has E° = 0.80 V and Q = 0.01. Find E.','V',.85916,.002,'The logarithm is negative.','0.80 − (0.05916/2)(−2) = 0.85916 V.']
])
})();
