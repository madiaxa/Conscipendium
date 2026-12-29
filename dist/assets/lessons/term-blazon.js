'use strict';
;(function(){
 $('#termControls').innerHTML='<p class="termAsk">Field</p><div class="bank" id="termField"></div><p class="termAsk">Charge</p><div class="bank" id="termCharge"></div>'
 const F=[['Azure','#24538f','blue'],['Gules','#b22a22','red'],['Vert','#1f7a45','green'],['Sable','#222222','black']],K=['Cross','Bend','Chief','Pale'],M=['Argent','Or'];let f=0,k=0
 const S='M210 20H410V130C410 190 360 230 310 250C260 230 210 190 210 130Z'
 const draw=()=>{
  const metal=k%2?'#e3b62c':'#f4f4f4',shape=['M290 20H330V105H410V145H330V250H290V145H210V105H290Z','M210 20H250L400 170L380 205L210 52Z','M210 20H410V85H210Z','M275 20H345V240L310 250L275 238Z'][k]
  termShow(264,'A shield with a '+F[f][2]+' field and a '+K[k].toLowerCase(),'<defs><clipPath id="termClip"><path d="'+S+'"/></clipPath></defs><path d="'+S+'" fill="'+F[f][1]+'"/><path clip-path="url(#termClip)" d="'+shape+'" fill="'+metal+'"/><path d="'+S+'" fill="none" stroke="var(--ink)" stroke-width="4"/>')
  termSay('“'+F[f][0]+', a '+K[k].toLowerCase()+' '+M[k%2]+'.” The field is '+F[f][2]+', and '+['the cross runs from edge to edge in silver','the diagonal band is gold','the band across the top is silver','the upright band is gold'][k]+'.')
 }
 bank('#termField',F.map(x=>x[0]),i=>{f=i;draw()});bank('#termCharge',K,i=>{k=i;draw()})
})()
