'use strict';
;(function(){
const dot=(x,y,r,f='red',s='ink')=>'<circle cx="'+(+x).toFixed(1)+'" cy="'+(+y).toFixed(1)+'" r="'+r+'" fill="var(--'+f+')" stroke="var(--'+s+')" stroke-width="2"/>'
sliders('#exSplit',[['Members in the left group',0,12,1,3]],a=>{
 const b=12-a,y=(k,i)=>150+(i-(k-1)/2)*22,L=Array.from({length:a},(_,i)=>[170,y(a,i)]),R=Array.from({length:b},(_,i)=>[450,y(b,i)])
 $('#exSplitPlot').innerHTML=L.map(p=>R.map(q=>svgSeg(...p,...q,'muted',1.3)).join('')).join('')+L.map(p=>dot(...p,8)).join('')+R.map(p=>dot(...p,8,'node')).join('')+svgTag(110,157,a,'red','middle')+svgTag(510,157,b,'ink','middle')
 $('#exSplitRead').innerHTML='Groups of '+a+' and '+b+' give '+a+' × '+b+' = <b>'+a*b+' pairs</b> without a triangle. '+(a===6?'No other graph on 12 vertices without triangles has as many.':'The best possible is 36, so '+(36-a*b)+' are missing.')
})
sliders('#exTuran',[['Vertices',4,20,1,12],['Groups',1,8,1,3]],(n,r)=>{
 const k=Math.min(n,r),g=[],size=Array.from({length:k},(_,i)=>Math.floor(n/k)+(i<n%k?1:0));size.forEach((s,i)=>{for(let j=0;j<s;j++)g.push(i)})
 const step=2*Math.PI/(n+.6*k),q=g.map((c,i)=>{const t=-Math.PI/2+step*(i+.6*c);return [310+165*Math.cos(t),185+165*Math.sin(t)]});let e=0,s=''
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(g[i]!==g[j]){e++;s+=svgSeg(...q[i],...q[j],'muted',1.1)}
 $('#exTuranPlot').innerHTML=s+q.map((p,i)=>dot(...p,11,g[i]%2?'node':'paper','red')+svgTag(p[0],p[1]+5.5,'ABCDEFGH'[g[i]],'ink','middle')).join('')
 $('#exTuranRead').innerHTML='Groups of '+size.join(', ')+' give <b>'+e+' edges</b> of '+n*(n-1)/2+' possible. '+(k===1?'With one group no edge is allowed.':'No graph on '+n+' vertices without '+(k+1)+' vertices that are all joined has more.')+' The bound (1 − 1/r)n²/2 is '+round((1-1/r)*n*n/2,1)+'.'
})
let q=3,rows=[0,5]
const points=q=>{const p=[[0,0,1]];for(let a=0;a<q;a++)p.push([0,1,a]);for(let a=0;a<q;a++)for(let b=0;b<q;b++)p.push([1,a,b]);return p}
function plane(){
 const p=points(q),n=p.length,on=(i,j)=>(p[i][0]*p[j][0]+p[i][1]*p[j][1]+p[i][2]*p[j][2])%q===0,c=600/n,[a,b]=rows;let s='',ones=0,meet=[]
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){if(!on(i,j))continue;ones++;const pick=i===a||i===b;s+='<rect x="'+(10+c*j+c*.08).toFixed(1)+'" y="'+(10+c*i+c*.08).toFixed(1)+'" width="'+(c*.84).toFixed(1)+'" height="'+(c*.84).toFixed(1)+'" fill="var(--'+(pick?'red':'neg')+')"'+(pick?'':' opacity=".55"')+'/>'}
 for(let j=0;j<n;j++)if(on(a,j)&&on(b,j))meet.push(j)
 const band=i=>'<rect x="10" y="'+(10+c*i).toFixed(1)+'" width="600" height="'+c.toFixed(1)+'" fill="var(--tint)" stroke="var(--red)" stroke-width="1.5"/>'
 $('#exPlanePlot').innerHTML='<rect x="10" y="10" width="600" height="600" fill="none" stroke="var(--line)" stroke-width="2"/>'+band(a)+band(b)+s+(a===b?'':meet.map(j=>'<rect x="'+(10+c*j).toFixed(1)+'" y="10" width="'+c.toFixed(1)+'" height="600" fill="none" stroke="var(--ink)" stroke-width="3"/>').join(''))
 $('#exPlaneRead').innerHTML=(a===b?'Both sliders choose row '+(a+1)+'. Choose two different rows.':'Rows '+(a+1)+' and '+(b+1)+' are both filled in <b>'+meet.length+' column'+(meet.length===1?'':'s')+'</b>, column '+meet.map(j=>j+1).join(' and ')+'. A rectangle would need two.')+' The table has '+n+' rows and '+ones+' filled cells, '+(q+1)+' in each row.'
}
bank('#exOrder',['Order 2','Order 3','Order 5'],i=>{q=[2,3,5][i];const n=q*q+q+1;sliders('#exRows',[['First row',1,n,1,1],['Second row',1,n,1,6]],(a,b)=>{rows=[a-1,b-1];plane()})},1)
sliders('#exBlock',[['Joined inside A',0,1,.05,.2],['Joined between A and B',0,1,.05,.8],['Joined inside B',0,1,.05,.2]],(a,b,c)=>{
 const t=(a+c)/2,D=(a*c-b*b)/4,p=(a+2*b+c)/4,k3=t**3-3*D*t,k4=(t*t-2*D)**2-2*D*D,cell=(x,y,v)=>'<rect x="'+x+'" y="'+y+'" width="100" height="100" fill="var(--red)" fill-opacity="'+(v*.75).toFixed(3)+'" stroke="var(--ink)" stroke-width="2"/>'
 const bar=(y,name,v,u)=>{const X=z=>290+290*Math.min(1,z);return svgTag(290,y-12,name)+'<rect x="290" y="'+y+'" width="290" height="30" fill="none" stroke="var(--line)" stroke-width="2"/><rect x="290" y="'+y+'" width="'+(290*Math.min(1,Math.max(0,v))).toFixed(1)+'" height="30" fill="var(--node)" stroke="var(--red)" stroke-width="2"/>'+svgSeg(X(u),y-6,X(u),y+36,'ink',4)}
 $('#exBlockPlot').innerHTML=cell(40,40,a)+cell(140,40,b)+cell(40,140,b)+cell(140,140,c)+[[90,45],[190,45]].map(([x],i)=>svgTag(x,30,'AB'[i],'muted','middle')).join('')+svgTag(28,96,'A','muted','end')+svgTag(28,196,'B','muted','end')+bar(75,'Triangle',k3,p**3)+bar(185,'Cycle with 4 vertices',k4,p**4)+svgTag(290,265,'Line: random graph','muted')
 const eq=(x,y)=>Math.abs(x-y)<1e-9?'equal to':x<y?'<b>below</b>':'above'
 $('#exBlockRead').innerHTML='The edge density is p = '+round(p,3)+'. The triangle has density '+round(Math.abs(k3)<1e-9?0:k3,4)+', '+eq(k3,p**3)+' p³ = '+round(p**3,4)+'. The C₄ has density '+round(k4,4)+', '+eq(k4,p**4)+' p⁴ = '+round(p**4,4)+'.'
})
})();
