'use strict';
;(function(){
const N=13,form=(a,b,c)=>{const r=Array(N+1).fill(0);for(let x=-15;x<=15;x++)for(let y=-15;y<=15;y++){const n=a*x*x+b*x*y+c*y*y;if(n<=N)r[n]++}return r}
const r=[form(1,1,6),form(2,1,3),form(2,-1,3)],num=x=>round(x,Number.isInteger(x)?0:1)
sliders('#tlLift',[['φ on L₁',-3,3,1,2],['φ on L₂',-3,3,1,-1],['φ on L₃',-3,3,1,-1]],(...f)=>{
 const c=Array.from({length:N+1},(_,n)=>f.reduce((s,v,i)=>s+v*r[i][n]/2,0)),sum=f[0]+f[1]+f[2]
 $('#tlLiftTable').innerHTML='<tbody><tr><th>Power of q</th>'+c.map((_,n)=>'<td>'+n+'</td>').join('')+'</tr><tr><th>Coefficient</th>'+c.map(v=>'<td>'+num(v)+'</td>').join('')+'</tr></tbody>'
 $('#tlLiftRead').innerHTML=c.every(v=>!v)?(f.every(v=>!v)?'The zero form lifts to 0.':'<b>This nonzero form lifts to 0.</b> The equal counts of L₂ and L₃ cancel.'):sum?'The three values add to '+num(sum)+', so <b>the constant term is '+num(sum/2)+'</b>. This is not a cusp form.':'The three values add to 0. <b>The lift is a cusp form'+(f[0]===1?'.':', '+num(f[0])+' times q − q² − q³ + q⁶ + q⁸ − q¹³ − … .')+'</b>'
})
const p=7,e=k=>[Math.cos(2*Math.PI*k/p),Math.sin(2*Math.PI*k/p)],mul=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]]
let v,log
function draw(){
 const s=v.map(a=>Math.hypot(...a))
 $('#tlWeilPlot').innerHTML=s.map((h,x)=>'<rect x="'+(30+x*82)+'" y="'+(200-155*h).toFixed(1)+'" width="58" height="'+(155*h).toFixed(1)+'" fill="var(--node)" stroke="var(--red)" stroke-width="2"/>'+svgTag(59+x*82,232,String(x),'muted','middle')).join('')+svgSeg(20,200,600,200,'muted',1.5)
 const even=[1,2,3].every(x=>Math.hypot(v[x][0]-v[p-x][0],v[x][1]-v[p-x][1])<1e-6),flat=Math.max(...s)-Math.min(...s)<1e-6
 $('#tlWeilRead').innerHTML=(log.length?'Done so far: '+log.slice(-6).join(', ')+'. ':'')+'The sizes at 0 to 6 are '+s.map(a=>round(a,2)).join(', ')+'. '+(flat?'<b>All seven values have the same size.</b> ':'')+(even?'The function is even, φ(−x) = φ(x), and every operation keeps it even.':'Their squares still add to '+round(s.reduce((a,b)=>a+b*b,0),2)+'.')
}
const act=(name,fn)=>()=>{v=fn(v);log.push(name);draw()}
$('#tlTurn').onclick=act('turn',f=>f.map((_,y)=>f.reduce((s,a,x)=>{const b=mul(a,e(2*x*y));return [s[0]+b[0]/Math.sqrt(p),s[1]+b[1]/Math.sqrt(p)]},[0,0])))
$('#tlTwist').onclick=act('twist',f=>f.map((a,x)=>mul(a,e(x*x))))
$('#tlStretch').onclick=act('stretch',f=>f.map((_,x)=>f[3*x%p]))
const start=(...at)=>()=>{v=Array.from({length:p},(_,x)=>[at.includes(x)?1/Math.sqrt(at.length):0,0]);log=[];draw()}
$('#tlSpike').onclick=start(1);$('#tlEven').onclick=start(1,6);start(1)()
const K=[[2,1],[0,3],[-1,4]]
sliders('#tlSeesaw',[['f in column 1',-3,3,1,1],['f in column 2',-3,3,1,2],['h in row 1',-3,3,1,1],['h in row 2',-3,3,1,-1],['h in row 3',-3,3,1,2]],(a,b,...h)=>{
 const f=[a,b],lf=K.map(row=>row[0]*a+row[1]*b),lh=[0,1].map(j=>K.reduce((s,row,i)=>s+row[j]*h[i],0)),x=lf.reduce((s,t,i)=>s+t*h[i],0),y=lh[0]*a+lh[1]*b,n=t=>round(t,0)
 $('#tlSeesawTable').innerHTML='<thead><tr><th></th><th>f = '+n(a)+'</th><th>f = '+n(b)+'</th><th>lift of f</th></tr></thead><tbody>'+K.map((row,i)=>'<tr><th>h = '+n(h[i])+'</th><td>'+n(row[0])+'</td><td>'+n(row[1])+'</td><td>'+n(lf[i])+'</td></tr>').join('')+'<tr><th>lift of h</th><td>'+n(lh[0])+'</td><td>'+n(lh[1])+'</td><td></td></tr></tbody>'
 $('#tlSeesawRead').innerHTML='Lift f, then pair with h: '+lf.map((t,i)=>n(t)+' × '+n(h[i])).join(' + ')+' = <b>'+n(x)+'</b>. Lift h, then pair with f: '+n(lh[0])+' × '+n(a)+' + '+n(lh[1])+' × '+n(b)+' = <b>'+n(y)+'</b>.'
})
})();
