'use strict';
;(function(){
 termSliders([['Specific impulse (s)',200,3500,10,300],['Change of speed (km/s)',1,15,.1,9.4]],(i,d)=>{
  const v=i*9.81/1000,f=1-Math.exp(-d/v),h=170*f;let g=svgPath('M270 190V60Q270 26 310 10Q350 26 350 60V190Z','ink',3,'soft')+'<defs><clipPath id="termClip"><path d="M270 190V60Q270 26 310 10Q350 26 350 60V190Z"/></clipPath></defs><g clip-path="url(#termClip)">'+svgBox(268,190-180*f,84,180*f,'red')+'</g>'+svgTag(370,120,'fuel: '+round(100*f,1)+'%','red')+svgTag(370,60,'all the rest: '+round(100-100*f,1)+'%','ink')
  termShow(200,'A rocket filled with its share of propellant',g)
  return 'The exhaust leaves at '+round(v,2)+' km/s. For each ton that arrives, '+round(1/(1-f)-1,1)+' tons of propellant are needed.'+(i>1000?' Engines like this push so weakly that they work only in space.':'')
 })
})()
