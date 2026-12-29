'use strict';
;(function(){
 termSliders([['Each fifth narrower by (cents)',0,8,.1,0]],c=>{
  const F=701.955-c,T=4*F-2400,P=386.314,X=v=>60+(v-370)*9.2;let g=svgSeg(20,90,600,90,'muted',3)+svgSeg(X(P),50,X(P),110,'neg',4)+svgTag(X(P),136,'pure third','neg','middle')+svgSeg(X(400),74,X(400),106,'muted',2)+svgTag(X(400),160,'piano','muted','middle')+svgPath('M'+X(T)+' 88l-9 -20h18z','red',1,'red')+svgTag(X(T),40,'four fifths','red','middle')
  termShow(172,'The third reached by four fifths on a scale of cents',g)
  const d=T-P;return 'The third measures '+round(T,1)+' cents, '+(Math.abs(d)<.3?'practically pure. Each fifth had to give up a quarter of the comma. This is *quarter-comma meantone* tuning.'.replace(/\*/g,''):round(Math.abs(d),1)+' cents too '+(d>0?'wide':'narrow')+'.')+(c===0?' This gap, 21.5 cents, is the syntonic comma.':Math.abs(c-2)<.06?' This is close to a piano, whose fifths are narrower by 1.96 cents.':'')
 })
})()
