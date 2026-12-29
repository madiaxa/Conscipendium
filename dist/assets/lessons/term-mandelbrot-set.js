'use strict';
;(function(){
 const inM=(a,b,n)=>{let x=0,y=0,k=0;while(k<n&&x*x+y*y<=4){const t=x*x-y*y+a;y=2*x*y+b;x=t;k++}return k}
 let bg='';{let d='';const W=124,H=72;for(let j=0;j<H;j++){let s=-1;for(let i=0;i<=W;i++){const on=i<W&&inM(-2.2+3.1*(i+.5)/W*1.12,(1.25-2.5*(j+.5)/H)*.805*1,80)===80;if(on&&s<0)s=i;if(!on&&s>=0){d+='M'+s*5+' '+j*5+'h'+(i-s)*5+'v5h'+(s-i)*5+'z';s=-1}}}bg='<path d="'+d+'" fill="var(--muted)" opacity=".45"/>'}
 const PX=620/(3.1*1.12),X=a=>(a+2.2)*PX,Y=b=>(1.25*.805-b)*360/(2.5*.805)
 termSliders([['Real part of c',-2,.6,.01,-.5],['Imaginary part of c',-1,1,.01,.5]],(a,b)=>{
  let x=0,y=0;const P=[[X(0),Y(0)]];for(let i=0;i<40&&x*x+y*y<=4;i++){const t=x*x-y*y+a;y=2*x*y+b;x=t;P.push([X(x),Y(y)])}
  termShow(360,'The Mandelbrot set with the path of the sequence for the chosen c','<defs><clipPath id="termClip"><rect x="0" y="0" width="620" height="360"/></clipPath></defs>'+bg+'<g clip-path="url(#termClip)">'+svgLine(P,'neg',2)+P.map(p=>svgDot(p[0],p[1],3.5,'neg','neg')).join('')+'</g>'+svgDot(X(a),Y(b),7,'red'))
  const k=inM(a,b,2000),c='c = '+round(a,2)+(b<0?' − ':' + ')+round(Math.abs(b),2)+'i'
  return c+'. '+(k===2000?'The sequence stays close for 2,000 steps, so c very probably belongs to the set.':'The sequence passes the distance 2 after '+k+(k===1?' step':' steps')+'. This c does not belong to the set.')
 })
})()
