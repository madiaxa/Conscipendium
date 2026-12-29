'use strict';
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
