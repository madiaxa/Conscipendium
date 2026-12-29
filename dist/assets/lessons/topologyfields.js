'use strict';
;(function(){
const tag=(x,y,s,c='ink',size=20)=>'<text x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" text-anchor="middle" font-size="'+size+'" fill="var(--'+c+')">'+esc(String(s))+'</text>'
const ring=(x,y,r,c,w=3,f='none')=>'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r+'" fill="'+f+'" stroke="var(--'+c+')" stroke-width="'+w+'"/>'
const signed=n=>String(n).replace('-','−')
const many=(n,one,more=one+'s')=>n+' '+(n===1?one:more)

// A sphere with g handles and c cross-caps.
const known={o0:'the sphere',o1:'the torus',o2:'the two-holed torus',n1:'the projective plane',n2:'the Klein bottle'}
function drawSurface(g,c){
 const chi=2-2*g-c,total=g+c
 let s='<ellipse cx="310" cy="110" rx="290" ry="88" fill="var(--soft)" stroke="var(--ink)" stroke-width="3"/>'
 for(let k=0;k<total;k++){
  const x=310+(k-(total-1)/2)*66
  s+=k<g?'<path d="M'+(x-20)+' 126C'+(x-24)+' 62 '+(x+24)+' 62 '+(x+20)+' 126" fill="none" stroke="var(--red)" stroke-width="12" stroke-linecap="round"/>'
   :ring(x,110,20,'neg',3)+svgSeg(x-14,96,x+14,124,'neg',3)+svgSeg(x-14,124,x+14,96,'neg',3)
 }
 $('#tbSurfPlot').innerHTML=s
 const name=c?known['n'+(2*g+c)]||'a sphere with '+(2*g+c)+' cross-caps':known['o'+g]||'a sphere with '+g+' handles'
 $('#tbSurfRead').innerHTML='<b>χ = 2 − 2·'+g+' − '+c+' = '+signed(chi)+'. This is '+name+'.</b> '+(c?'Not orientable. Betti numbers 1, '+(2*g+c-1)+', 0. Torsion 2.':'Orientable. Betti numbers 1, '+2*g+', 1. No torsion.')+(c&&g?' '+(g===1?'The handle counts':'Each handle counts')+' as two cross-caps.':'')
}
sliders('#tbSurfVars',[['Handles',0,4,1,0],['Cross-caps',0,4,1,0]],drawSurface)

// Zeros of a field and the sum of their indices.
function drawZeros(g,sources,sinks,saddles){
 const all=[...Array(sources).fill(0),...Array(sinks).fill(1),...Array(saddles).fill(2)]
 let s=''
 all.forEach((kind,k)=>{
  const x=62+99*(k%6),y=58+124*Math.floor(k/6),R=38
  for(let j=0;j<4;j++){
   const a=Math.PI/4*(2*j+(kind===2?0:1)),u=Math.cos(a),v=Math.sin(a),out=kind===0||(kind===2&&j%2===0)
   s+=out?svgArrow(x+7*u,y+7*v,x+R*u,y+R*v,'neg',3):svgArrow(x+R*u,y+R*v,x+9*u,y+9*v,'neg',3)
  }
  if(kind===2)for(const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1]])s+='<path d="M'+(x+a*9)+' '+(y+b*34)+'Q'+(x+a*10)+' '+(y+b*10)+' '+(x+a*34)+' '+(y+b*9)+'" fill="none" stroke="var(--muted)" stroke-width="2"/>'
  s+=ring(x,y,5,'red',2,'var(--red)')+tag(x,y+62,kind===2?'−1':'+1','red',22)
 })
 if(!all.length)s=tag(310,120,'No zeros: the surface is combed.','muted',24)
 $('#tbCombPlot').innerHTML=s
 const sum=sources+sinks-saddles,chi=2-2*g
 $('#tbCombRead').innerHTML='<b>Sum of indices '+signed(sum)+', Euler number '+signed(chi)+'.</b> '+(sum===chi?(all.length?'They agree, so a field with these zeros is possible.':'They agree. A torus can be combed without a zero.'):sum>chi?'The sum is too large by '+(sum-chi)+'. No field on this surface has exactly these zeros.':'The sum is too small by '+(chi-sum)+'. No field on this surface has exactly these zeros.')
}
sliders('#tbCombVars',[['Handles g',0,3,1,0],['Sources',0,3,1,1],['Sinks',0,3,1,0],['Saddles',0,6,1,0]],drawZeros)

// Two contacts on a chain. The first joins places 4 and 9.
function drawFold(p,q){
 const X=n=>35+50*(n-1),a=Math.min(p,q),b=Math.max(p,q)
 const arc=(m,n,c,side)=>'<path d="M'+X(m)+' '+(115-side*11)+'Q'+(X(m)+X(n))/2+' '+(115-side*(30+(n-m)*17))+' '+X(n)+' '+(115-side*11)+'" fill="none" stroke="var(--'+c+')" stroke-width="4"/>'
 let s=svgSeg(35,115,585,115,'ink',4)
 for(let n=1;n<=12;n++)s+=ring(X(n),115,11,'ink',2,'var(--soft)')+tag(X(n),121,n,'ink',15)
 s+=arc(4,9,'red',1)+(a<b?arc(a,b,'neg',-1):'')
 $('#tbFoldPlot').innerHTML=s
 const shared=[a,b].some(n=>n===4||n===9)
 $('#tbFoldRead').innerHTML=a===b?'<b>No second contact.</b> Its two ends must be different places.'
  :a===4&&b===9?'<b>The same contact.</b> Both join places 4 and 9.'
  :shared?'<b>The contacts share a place.</b> They meet at '+(a===4||b===4?4:9)+', a limit case between two of the relations.'
  :b<4||a>9?'<b>Series.</b> One contact ends before the other begins.'
  :a>4&&b<9?'<b>Parallel.</b> The second contact lies inside the first.'
  :a<4&&b>9?'<b>Parallel.</b> The first contact lies inside the second.'
  :'<b>Cross.</b> The order of the places is '+[[4,'first'],[9,'first'],[a,'second'],[b,'second']].sort((u,v)=>u[0]-v[0]).map(e=>e[1]).join(', ')+'.'
}
sliders('#tbFoldVars',[['One end of the second contact',1,12,1,1],['Other end of the second contact',1,12,1,3]],drawFold)

// A joint that starts at 0 degrees and takes the shorter way.
function drawPlan(goal){
 const P=(deg,r)=>[310+r*Math.cos(deg*Math.PI/180),150-r*Math.sin(deg*Math.PI/180)],turn=goal<180?goal:goal-360,middle=goal===180
 let s=ring(310,150,100,'line',10)
 if(!middle&&turn){
  const pts=[...Array(41).keys()].map(k=>P(turn*k/40,100).map(v=>v.toFixed(1)).join(' '))
  s+='<path d="M'+pts.join('L')+'" fill="none" stroke="var(--red)" stroke-width="8"/>'
 }
 const [x,y]=P(goal,100),[u,v]=P(goal,146)
 s+=svgSeg(310,150,x,y,'ink',4)+ring(410,150,9,'ink',3,'var(--soft)')+ring(x,y,9,'red',3,'var(--red)')+tag(478,157,'start','ink',22)
 if(goal>25&&goal<335)s+=tag(u,v+7,'goal','red',22)
 $('#tbPlanPlot').innerHTML=s
 $('#tbPlanRead').innerHTML=middle?'<b>Both ways are 180° long.</b> The rule has to choose one. On one side of this goal the plan then changes from a half turn one way to a half turn the other way.'
  :!turn?'<b>The joint stays where it is.</b>':'<b>Turn '+Math.abs(turn)+'° '+(turn>0?'counterclockwise':'clockwise')+'.</b> A goal a little farther on changes this plan '+(Math.abs(turn)>=175?'completely if it crosses 180°.':'only a little.')
}
sliders('#tbPlanVars',[['Goal, in degrees',0,360,5,90]],drawPlan)
})();
