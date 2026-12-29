'use strict';
;(function(){
const dot=(x,y,r,c)=>'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r+'" fill="var(--'+c+')"/>'
const line=(pts,c,w=3,extra='')=>'<path d="M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'" fill="none" stroke="var(--'+c+')" stroke-width="'+w+'" stroke-linejoin="round" '+extra+'/>'
const rad=Math.PI/180,{sin,cos,sqrt,abs,floor}=Math
const num=(z,d=2)=>{const f=v=>round(abs(v)<.5*10**-d?0:v,d);return f(z[0])+(f(z[1])[0]==='−'?' − ':' + ')+f(z[1]).replace('−','')+'i'}

sliders('#rsRootVars',[['Radius of the walk',.2,2,.1,.6],['Way around (°)',0,720,10,360]],(R,d)=>{
 const f=a=>{const x=R*cos(a),y=R*sin(a);return [x*x-y*y-x,2*x*y-y]},onOne=abs(R-1)<1e-9,A=R<1?0:.02
 let w=null;const zs=[],ws=[]
 for(let i=0;i<=720;i++){const a=(onOne?1e-6:0)+d*rad*i/720,[x,y]=f(a),r=Math.hypot(x,y),t=Math.atan2(y,x)/2;let v=[sqrt(r)*cos(t),sqrt(r)*sin(t)];if(w&&v[0]*w[0]+v[1]*w[1]<0)v=[-v[0],-v[1]];w=v;zs.push([R*cos(a),R*sin(a)]);ws.push(v)}
 const Z=p=>[155+62*p[0],165-62*p[1]],W=p=>[465+55*p[0],165-55*p[1]]
 $('#rsRootPlot').innerHTML=svgSeg(20,165,290,165,'line',2)+svgSeg(155,30,155,300,'line',2)+svgSeg(330,165,600,165,'line',2)+svgSeg(465,30,465,300,'line',2)+svgTag(24,28,'z','ink')+svgTag(334,28,'w','ink')+dot(...Z([0,0]),6,'neg')+dot(...Z([1,0]),6,'neg')+svgTag(Z([0,0])[0]-10,186,'0','neg','end')+svgTag(Z([1,0])[0],192,'1','neg','middle')+(onOne?'':line(zs.map(Z),'red',3)+line(ws.map(W),'red',3)+dot(...Z(zs[720]),7,'red')+dot(...W(ws[0]),7,'ink')+dot(...W(ws[720]),7,'red'))
 $('#rsRootRead').innerHTML=onOne?'This circle runs through the branch point 1, where the two roots meet. The walk cannot tell them apart. Choose another radius.':'z = '+num(zs[720])+' and w = '+num(ws[720])+', from w = '+num(ws[0])+' at the start. <b>'+(d%360||!d?'The walk has not closed yet.':Math.hypot(ws[720][0]-ws[0][0],ws[720][1]-ws[0][1])<1e-3?'The root is back at its first value.':'The root has become its opposite.')+'</b> The circle encloses '+(R<1?'one branch point.':'both branch points.')
})

sliders('#rsTauVars',[['Real part of τ',-2,2,.01,.37],['Imaginary part of τ',.02,2,.01,.08]],(x,y)=>{
 let z=[x,y],steps=[z],word=[];
 for(let i=0;i<60;i++){
  const k=Math.round(z[0]);if(k&&abs(z[0])>.5+1e-12){z=[z[0]-k,z[1]];word.push('τ − '+k);steps.push(z)}
  const n=z[0]**2+z[1]**2;if(n<1-1e-12){z=[-z[0]/n,z[1]/n];word.push('−1/τ');steps.push(z)}else break
 }
 const X=a=>310+120*a,Y=b=>300-100*Math.min(b,2.9),arc=[];for(let a=60;a<=120;a+=2)arc.push([X(cos(a*rad)),Y(sin(a*rad))])
 let g='<path d="M'+X(-.5)+' 10L'+arc.slice().reverse().map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L')+'L'+X(.5)+' 10Z" fill="var(--node)" stroke="var(--red)" stroke-width="2"/>'+svgSeg(20,300,600,300,'ink',3)
 for(let k=-2;k<=2;k++)g+=svgTag(X(k),322,round(k,0),'muted','middle')
 const seen=steps.map(p=>[X(p[0]),Y(p[1])]).filter(p=>p[0]>12&&p[0]<608);if(seen.length>1)g+=line(seen,'neg',2,'stroke-dasharray="6 5"');seen.forEach((p,i)=>{g+=dot(...p,i&&i<seen.length-1?4:8,i===seen.length-1?'red':'ink')})
 $('#rsTauPlot').innerHTML=g
 $('#rsTauRead').innerHTML='<b>The standard value is τ = '+num(z,3)+'</b>, after '+word.length+(word.length===1?' step':' steps')+(word.length?': '+word.map(s=>s.replace('− -','+ ')).join(', '):'')+'. The torus is the same as for τ = '+num([x,y])+'.'+(z[1]>2.9?' The last point lies above the picture and is drawn at its upper edge.':'')
})

sliders('#rsHurVars',[['Sheets d',1,6,1,2],['Genus of the surface below',0,3,1,0],['Sum of all e − 1',0,16,1,4]],(d,h,b)=>{
 const v=d*(2*h-2)+b,g=v/2+1,most=d===1?0:Infinity
 $('#rsHurRead').innerHTML='2g − 2 = '+d+' · '+(h?round(2*h-2,0):'(−2)')+' + '+b+' = '+round(v,0)+'. <b>'+(b>most?'With one sheet nothing can branch, so the sum has to be 0.':v%2?'No surface fits, because this number is odd.':g<0?'No connected surface fits. More branching is needed to join the sheets.':'The surface above has genus '+g+'.')+'</b>'+(b<=most&&!(v%2)&&g>=0?(g===0?' It is a sphere.':g===1?' It is a torus.':' It has '+g+' handles.'):'')
})

sliders('#rsHypVars',[['Degree of P',1,10,1,3]],n=>{
 const pairs=Math.ceil(n/2),g=pairs-1,odd=n%2===1;let s=''
 for(const y of [75,215])s+='<ellipse cx="310" cy="'+y+'" rx="285" ry="52" fill="var(--soft)" stroke="var(--ink)" stroke-width="2.5"/>'
 for(let i=0;i<pairs;i++){const x=310+(i-(pairs-1)/2)*(480/Math.max(pairs,2)),r=22;s+='<path d="M'+(x-r)+' 75V215A'+r+' 9 0 0 0 '+(x+r)+' 215V75A'+r+' 9 0 0 0 '+(x-r)+' 75Z" fill="var(--node)" stroke="var(--red)" stroke-width="2.5"/>'+dot(x-r,75,5,'ink')+dot(x+r,75,5,'ink');if(odd&&i===pairs-1)s+=svgTag(x+r+4,62,'∞','ink')}
 $('#rsHypPlot').innerHTML=s+svgTag(20,308,'Each tube stands for one cut between two branch points.','muted')
 $('#rsHypRead').innerHTML='The '+n+(n===1?' root':' roots')+(odd?' and ∞ are':' are')+' the '+2*pairs+' branch points, joined by '+pairs+(pairs===1?' cut':' cuts')+'. <b>The genus is '+g+'.</b> '+(g===0?'The surface is a sphere.':g===1?'The surface is a torus.':'The surface is hyperelliptic.')
})

sliders('#rsRochVars',[['Genus g',0,6,1,3],['Degree of D',-2,14,1,2]],(g,d)=>{
 const low=n=>n<0?0:Math.max(n===0&&g===0?1:0,n+1-g),high=n=>n<0?0:n>2*g-2?n+1-g:Math.max(n+1-g,floor(n/2)+1),ns=Array.from({length:17},(_,i)=>i-2)
 plotChart('#rsRochPlot',[['greatest',ns.map(n=>[n,high(n)]),'red'],['least',ns.map(n=>[n,low(n)]),'neg']],[-2,14,0,16],'Degree of D','ℓ(D)',[[d,high(d),'','red'],[d,low(d),'','ink']])
 $('#rsRochRead').innerHTML='deg D + 1 − g = '+round(d+1-g,0)+'. <b>'+(d<0?'ℓ(D) = 0, because a function has as many zeros as poles.':low(d)===high(d)?'ℓ(D) = '+low(d)+' for every such divisor on every surface of genus '+g+'.':'ℓ(D) lies between '+low(d)+' and '+high(d)+', depending on the surface and the points.')+'</b> '+(g?'From degree '+(2*g-1)+' on, the number is certain.':'On the sphere it is always certain.')
})

const gcd=(a,b)=>b?gcd(b,a%b):a
function modular(N){ // points (c:d) of the projective line modulo N
 if(N===1)return {m:1,e2:1,e3:1,cusps:1,g:0}
 const units=[];for(let u=1;u<N;u++)if(gcd(u,N)===1)units.push(u)
 const id=new Int32Array(N*N).fill(-1),rep=[]
 for(let c=0;c<N;c++)for(let d=0;d<N;d++)if(id[c*N+d]<0&&gcd(gcd(c,d),N)===1){for(const u of units)id[(c*u%N)*N+d*u%N]=rep.length;rep.push([c,d])}
 const at=(c,d)=>id[((c%N+N)%N)*N+(d%N+N)%N]
 let e2=0,e3=0,cusps=0;const seen=new Set()
 rep.forEach(([c,d],i)=>{if(at(d,-c)===i)e2++;if(at(d,d-c)===i)e3++;if(!seen.has(i)){cusps++;let [a,b]=[c,d],k=i;while(!seen.has(k)){seen.add(k);[a,b]=rep[k];k=at(a,a+b)}}})
 return {m:rep.length,e2,e3,cusps,g:Math.round(1+rep.length/12-e2/4-e3/3-cusps/2)}
}
const table=Array.from({length:100},(_,i)=>modular(i+1))
sliders('#rsModVars',[['N',1,100,1,11]],N=>{
 const t=table[N-1]
 plotChart('#rsModPlot',[['genus',[],'red']],[0,100,0,12],'N','Genus of X₀(N)',table.map((v,i)=>[i+1,v.g,'',i+1===N?'red':'muted']))
 $('#rsModRead').innerHTML='m = '+t.m+', ν₂ = '+t.e2+', ν₃ = '+t.e3+' and '+t.cusps+(t.cusps===1?' cusp':' cusps')+'. <b>X₀('+N+') has genus '+t.g+'.</b> '+(t.g===0?'It is a sphere, and there are no cusp forms of weight 2.':'So there '+(t.g===1?'is one cusp form':'are '+t.g+' independent cusp forms')+' of weight 2.')
})
})();
