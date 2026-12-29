'use strict';
;(function(){
 const R=[[1,0],[-.5,.866],[-.5,-.866]],step=([x,y])=>{const d=3*(x*x+y*y)**2||1e-9,a=x*x-y*y,b=2*x*y;return [2*x/3+a/d,2*y/3-b/d]}
 const root=p=>{for(let i=0;i<40;i++)p=step(p);return R.findIndex(r=>(p[0]-r[0])**2+(p[1]-r[1])**2<.01)}
 const bg=(()=>{const d=['','',''],W=124,H=72;for(let j=0;j<H;j++){let s=0,c=-2;for(let i=0;i<=W;i++){const k=i<W?root([(i+.5-W/2)*.0323+.0001,(H/2-j-.5)*.0323]):-9;if(k!==c){if(c>=0)d[c]+='M'+s*5+' '+j*5+'h'+(i-s)*5+'v5h'+(s-i)*5+'z';s=i;c=k}}}return d.map((v,i)=>'<path d="'+v+'" fill="var(--'+['red','neg','line'][i]+')"/>').join('')})()
 const X=x=>310+x/.0323*5,Y=y=>180-y/.0323*5
 termSliders([['Start, horizontal',-1.9,1.9,.01,-.6],['Start, vertical',-1.1,1.1,.01,.1]],(x,y)=>{
  let p=[x,y];const P=[[X(x),Y(y)]];let n=0;while(n<40&&!R.some(r=>(p[0]-r[0])**2+(p[1]-r[1])**2<1e-6)){p=step(p);n++;P.push([X(p[0]),Y(p[1])])}
  termShow(360,'Starting points colored by the solution they reach, with the path of one start','<defs><clipPath id="termClip"><rect x="0" y="0" width="620" height="360"/></clipPath></defs>'+bg+'<g clip-path="url(#termClip)">'+svgLine(P,'ink',2)+'</g>'+R.map(r=>svgDot(X(r[0]),Y(r[1]),7,'paper','ink')).join('')+svgDot(X(x),Y(y),7,'ink','paper'))
  const k=R.findIndex(r=>(p[0]-r[0])**2+(p[1]-r[1])**2<.01),near=R.map((r,i)=>[(x-r[0])**2+(y-r[1])**2,i]).sort((a,b)=>a[0]-b[0])[0][1]
  return k<0?'After 40 steps no solution is reached from here.':'After '+n+(n===1?' step':' steps')+' the point arrives at the '+['right','upper left','lower left'][k]+' solution. '+(k===near?'That is the nearest one.':'That is not the nearest one.')
 })
})()
