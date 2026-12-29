'use strict';
;(function(){
 termSliders([['Real part of c',-1.5,.5,.01,-.4],['Imaginary part of c',-1,1,.01,.6]],(a,b)=>{
  const W=124,H=80,rows=[];let inside=0
  for(let j=0;j<H;j++){let r='',s=-1;for(let i=0;i<=W;i++){let on=false;if(i<W){let x=-1.7+3.4*(i+.5)/W,y=1.1-2.2*(j+.5)/H,k=0;while(k<60&&x*x+y*y<4){const t=x*x-y*y+a;y=2*x*y+b;x=t;k++}on=k===60;inside+=on}if(on&&s<0)s=i;if(!on&&s>=0){r+='M'+s*5+' '+j*5+'h'+(i-s)*5+'v5h'+(s-i)*5+'z';s=-1}}rows.push(r)}
  termShow(404,'Points of the plane that stay close under the rule, drawn as a dark area','<path d="'+rows.join('')+'" fill="var(--ink)"/>'+svgTag(4,398,'c = '+round(a,2)+(b<0?' − ':' + ')+round(Math.abs(b),2)+'i','red'))
  let x=0,y=0,k=0;while(k<400&&x*x+y*y<4){const t=x*x-y*y+a;y=2*x*y+b;x=t;k++}
  return (a===0&&b===0?'A disk. Its edge, the unit circle, is the Julia set. ':'')+(k===400?'The point 0 stays close for 400 steps, a sign that this Julia set hangs together in one piece.':'The point 0 escapes after '+k+' steps, so this Julia set is a dust of separate points.'+(inside===0?' The drawing is too coarse to show any of them.':''))
 })
})()
