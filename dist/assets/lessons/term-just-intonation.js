'use strict';
;(function(){
 let audio=null,freq=500
 sliders('#termControls',[['Upper note (Hz)',490,515,.5,504]],f=>{
  freq=f;const b=Math.abs(4*f-5*400),X=t=>20+t*580
  let g=svgLine(steps(0,1,900).map(t=>[X(t),90-34*(Math.cos(2*Math.PI*60*t)+Math.cos(2*Math.PI*(60+b/4)*t))]),'red',1.5)+svgTag(20,196,'the loudness swells and fades over a quarter of a second','muted')
  termShow(206,'Two overtones added together. Their sum swells and fades when they differ',g)
  termSay('The ratio is '+round(f/400,4)+'. Overtones at '+round(4*f,0)+' and 2,000 Hz differ by '+round(b,0)+', so you hear '+(b<.5?'no beats. The third is pure, 5 to 4.':round(b,0)+' beats each second.')+(Math.abs(f-504)<.3?' This is the third of a piano.':''))
 })
 termButtons([['Play for three seconds',()=>{try{audio=audio||new (window.AudioContext||window.webkitAudioContext)()}catch{return}
  audio.resume&&audio.resume();const t=audio.currentTime+.05,v=audio.createGain();v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.07,t+.05);v.gain.setValueAtTime(.07,t+2.7);v.gain.linearRampToValueAtTime(0,t+3);v.connect(audio.destination)
  for(const f of [400,freq]){const o=audio.createOscillator();o.type='sawtooth';o.frequency.value=f;o.connect(v);o.start(t);o.stop(t+3.05)}}]])
 addEventListener('pagehide',()=>{if(audio)audio.close();audio=null})
})()
