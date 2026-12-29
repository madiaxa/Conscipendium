'use strict';
;(function(){
 let au=null,F=[220,330]
 sliders('#termControls',[['Lower note (Hz)',110,440,1,220],['Semitones up',0,12,1,7]],(f,n)=>{
  const h=f*2**(n/12);F=[f,h];const N=['unison','minor second','major second','minor third','major third','fourth','tritone','fifth','minor sixth','major sixth','minor seventh','major seventh','octave'];let g='';const bl=[1,3,6,8,10],wx=[0,2,4,5,7,9,11,12]
  wx.forEach((k,i)=>{g+=svgBox(90+i*56,10,54,150,k===n||k===0?'red':'paper','ink')});const at={1:1,3:2,6:4,8:5,10:6};bl.forEach(k=>{g+=svgBox(90+at[k]*56-17,10,34,94,k===n?'red':'ink','ink')})
  termShow(172,'A keyboard of one octave with the two keys marked',g)
  termSay(f+' Hz × 1.0595'+(n===1?'':', '+n+' times over,')+' = '+round(h,1)+' Hz. The interval is a '.replace('is a ',n===0||n===12?'is an ':n===0?'is a ':'is a ').replace('is an ',n===0?'is a ':'is an ')+N[n]+', '+round(h-f,1)+' Hz wide. From '+2*f+' Hz the same interval would be '+round(2*(h-f),1)+' Hz wide.')
 })
 termButtons([['Play both notes',()=>{try{au=au||new (window.AudioContext||window.webkitAudioContext)()}catch{return}
  au.resume&&au.resume();F.forEach((f,i)=>{const t=au.currentTime+.05+i*.7,o=au.createOscillator(),v=au.createGain();o.type='triangle';o.frequency.value=f;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.14,t+.02);v.gain.exponentialRampToValueAtTime(.001,t+.9);o.connect(v);v.connect(au.destination);o.start(t);o.stop(t+1)})}]])
 addEventListener('pagehide',()=>{if(au)au.close();au=null})
})()
