'use strict';
;(function(){
 termSliders([['Each fifth narrower by (cents)',0,5,.01,0]],c=>{
  const F=701.955-c,over=12*F-8400,N=['C','G','D','A','E','B','F♯','C♯','G♯','E♭','B♭','F'];let g='<circle cx="310" cy="140" r="104" fill="none" stroke="var(--line)" stroke-width="2"/>';const A=(i,r)=>{const q=i*F/8400*2*Math.PI*1;return [310+r*Math.sin(q+over/8400*0),140-r*Math.cos(q)]}
  const k=8,ang=i=>2*Math.PI*i/12*(1+over*k/8400),P=i=>[310+104*Math.sin(ang(i)),140-104*Math.cos(ang(i))]
  for(let i=0;i<=12;i++){const p=P(i),q=[310+130*Math.sin(ang(i)),146-130*Math.cos(ang(i))];g+=svgDot(p[0],p[1],i===12?8:6,i===12?'red':'neg',i===12?'red':'neg')+(i<12?svgTag(q[0],q[1],N[i],'ink','middle'):'')}
  termShow(286,'Twelve fifths around a circle. The red dot is the thirteenth note, which should meet the first',g)
  return 'After twelve fifths the red dot is '+round(Math.abs(over),1)+' cents '+(over>=0?'beyond':'short of')+' the starting note. '+(Math.abs(over)<.15?'The circle closes. This is equal temperament, with fifths of 700 cents.':Math.abs(c)<.005?'This gap is called the Pythagorean comma.':c>5.2?'':over<-30?'With fifths this narrow the major thirds are nearly pure, but the last fifth is far too wide.':'')
 })
})()
