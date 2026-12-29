'use strict';
;(function(){
 const say=(id,t)=>$('#gr'+id).textContent=t
 sliders('#grSize',[['Width (pixels)',400,3200,400,800],['Height (pixels)',300,2400,300,600],['Channels',1,4,1,4],['Buffers',1,3,1,1]],(w,h,c,b)=>{
  const n=w*h*c*b
  say('Bytes',n.toLocaleString('en-US')+' bytes · '+round(n/1048576,2)+' MiB without padding or depth data.')
 })
 sliders('#grCurveVars',[['Parameter t (%)',0,100,1,50],['B vertical coordinate',30,220,10,40]],(percent,y)=>{
  const t=percent/100,A=[40,220],B=[240,y],C=[440,220]
  const lerp=(a,b)=>a.map((v,i)=>v+(b[i]-v)*t)
  const P=lerp(A,B),Q=lerp(B,C),R=lerp(P,Q)
  $('#grCurve').innerHTML='<g fill="none" stroke-width="3"><path d="M40 220L240 '+y+'L440 220" stroke="var(--line)"/><path d="M40 220Q240 '+y+' 440 220" stroke="var(--red)" stroke-width="5"/><path d="M'+P+'L'+Q+'" stroke="var(--neg)" stroke-dasharray="6 5"/></g>'+[A,B,C,P,Q,R].map(([x,h],i)=>'<circle cx="'+x+'" cy="'+h+'" r="'+(i===5?7:4)+'" fill="var(--'+(i===5?'red':'ink')+')"/>'+(i<3?'<text x="'+x+'" y="'+(h+(i===1?-10:28))+'" text-anchor="middle" fill="var(--ink)" font-size="20">'+'ABC'[i]+'</text>':'')).join('')
  say('Point','P ('+P.map(n=>round(n,1)).join(', ')+') · Q ('+Q.map(n=>round(n,1)).join(', ')+') · curve point ('+R.map(n=>round(n,1)).join(', ')+')')
 })
 bank('#grOrder',['Move then turn','Turn then move'],i=>say('OrderRead',i?'(2, 1) → (−1, 2) → (2, 2). The last move is right.':'(2, 1) → (5, 1) → (−1, 5). The turn also rotates the displacement.'))
 bank('#grRecords',['8 shared','24 face corners','36 unindexed'],i=>say('Cost',[
 '8 × 32 + 72 = 328 bytes. One normal at each shared corner cannot represent all three face directions.',
 '24 × 32 + 72 = 840 bytes. Each face gets four records with its own normal.',
 '36 × 32 = 1,152 bytes. Independent triangle corners allow sharp edges but repeat data.'
 ][i]))
 // A small software triangle rasterizer. The two projection modes differ in how depth interpolates.
 const canvas=$('#grCanvas'),ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height
 const faces=[[0,1,3,2],[4,6,7,5],[0,2,6,4],[1,5,7,3],[0,4,5,1],[2,3,7,6]]
 const colors=[[220,91,57],[105,100,175],[49,153,141],[241,173,61],[62,116,180],[172,79,131]]
 let ortho=0,mode=0,yaw=32,distance=5
 function draw(){
  if(!ctx)return
  const a=yaw*Math.PI/180,c=Math.cos(a),s=Math.sin(a),b=.38
  const v=Array.from({length:8},(_,i)=>{
   const x=i&1?1:-1,y=i&2?1:-1,z=i&4?1:-1
   const X=c*x+s*z,Z=c*z-s*x,Y=Math.cos(b)*y-Math.sin(b)*Z,D=distance+Math.sin(b)*y+Math.cos(b)*Z
   const scale=210/(ortho?5:D)
   return [w/2+X*scale,h/2-Y*scale,ortho?-D:1/D]
  })
  const image=ctx.createImageData(w,h),depth=new Float64Array(w*h).fill(-Infinity)
  function triangle(A,B,C,color){
   const [x,y]=A,dx=B[0]-x,dy=B[1]-y,ex=C[0]-x,ey=C[1]-y,det=dx*ey-dy*ex
   if(Math.abs(det)<1e-8)return
   const left=Math.max(0,Math.floor(Math.min(x,B[0],C[0]))),right=Math.min(w,Math.ceil(Math.max(x,B[0],C[0])))
   const top=Math.max(0,Math.floor(Math.min(y,B[1],C[1]))),bottom=Math.min(h,Math.ceil(Math.max(y,B[1],C[1])))
   for(let j=top;j<bottom;j++)for(let i=left;i<right;i++){
    const u=i+.5-x,t=j+.5-y,q=(u*ey-t*ex)/det,r=(dx*t-dy*u)/det,p=1-q-r
    if(Math.min(p,q,r)<-1e-9)continue
    const at=j*w+i,d=A[2]*p+B[2]*q+C[2]*r
    if(mode===0&&depth[at]>=d)continue
    depth[at]=d
    image.data[4*at]=color[0];image.data[4*at+1]=color[1];image.data[4*at+2]=color[2];image.data[4*at+3]=255
   }
  }
  ctx.clearRect(0,0,w,h)
  faces.forEach(([i,j,k,l],n)=>{
   if(mode===2){
    ctx.strokeStyle='#214560';ctx.lineWidth=1.6;ctx.beginPath()
    ctx.moveTo(...v[i].slice(0,2))
    for(const index of [j,k,l,i,k])ctx.lineTo(...v[index].slice(0,2))
    ctx.stroke()
   }else{
    triangle(v[i],v[j],v[k],colors[n]);triangle(v[i],v[k],v[l],colors[n])
   }
  })
  if(mode!==2)ctx.putImageData(image,0,0)
  const xs=v.map(p=>p[0])
  say('View',(ortho?'Orthographic':'Perspective')+' · projected width '+round(Math.max(...xs)-Math.min(...xs),1)+' pixels. '+['Nearest surface wins.','Last triangle wins, even behind another face.','All edges and six diagonals are visible.'][mode])
 }
 bank('#grCamera',['Perspective','Orthographic'],i=>{ortho=i;draw()})
 bank('#grPass',['Depth test','No depth test','Wireframe'],i=>{mode=i;draw()})
 sliders('#grPose',[['Turn (degrees)',0,360,1,32],['Camera distance (units)',4,10,.5,5]],(a,d)=>{yaw=a;distance=d;draw()})
 sliders('#grWeights',[['Sample x',0,8,1,2],['Sample y',0,8,1,2]],(x,y)=>{
  const a=1-(x+y)/8
  say('Mix','Weights '+[a,x/8,y/8].map(n=>round(n,3)).join(', ')+'. '+(a<0?'Outside. No contribution.':a*x*y===0?'On a boundary. Apply the shared edge rule.':'Inside. The weights give the linear RGB channels.'))
 })
 let redFront=true,alpha=.5
 function blend(){
  const back=alpha*(1-alpha),r=redFront?alpha:back,b=redFront?back:alpha
  const channel=n=>Math.round(255*(n<=.0031308?12.92*n:1.055*n**(1/2.4)-.055))
  $('#grSwatch').style.backgroundColor='rgb('+channel(r)+',0,'+channel(b)+')'
  say('Blend','Linear contributions · red '+round(r,3)+' · blue '+round(b,3)+'. The swatch converts these to display RGB.')
 }
 bank('#grLayers',['Red in front','Blue in front'],i=>{redFront=!i;blend()})
 sliders('#grOpacity',[['Opacity (%)',0,100,5,50]],p=>{alpha=p/100;blend()})
})();
