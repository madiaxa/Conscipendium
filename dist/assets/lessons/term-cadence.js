'use strict';
;(function(){
 const P=[['G to C',[[55,59,62,67],[48,60,64,67]],'A perfect cadence. The B in the first chord rises a semitone to C, and the phrase is closed.'],['F to C',[[53,57,60,65],[48,60,64,67]],'A plagal cadence. It rests too, but without the pull of the B. Hymns end this way on “amen.”'],['C to G',[[48,60,64,67],[55,59,62,67]],'A half cadence. The phrase stops, and you wait for more.'],['G to A minor',[[55,59,62,67],[57,60,64,69]],'A deceptive cadence. The step to C seemed certain and did not come.']]
 let audio=null
 termChoice(P.map(p=>p[0]),i=>{
  const names=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];let g=''
  P[i][1].forEach((ch,k)=>{ch.forEach((m,j)=>{g+=svgBox(150+k*180,190-(m-46)*7,150,12,k?'red':'neg','',4)});g+=svgTag(225+k*180,232,[...new Set(ch.map(m=>names[m%12]))].join(' '),k?'red':'neg','middle')})
  termShow(246,'Two chords drawn as bars, higher bars for higher notes',g)
  return P[i][2]
 })
 let now=0;$$('#termBank button').forEach((b,i)=>b.addEventListener('click',()=>{now=i}))
 termButtons([['Play this pair',()=>{
  try{audio=audio||new (window.AudioContext||window.webkitAudioContext)()}catch{termSay('This browser cannot play sound. The drawing shows the notes.');return}
  audio.resume&&audio.resume()
  P[now][1].forEach((ch,k)=>ch.forEach(m=>{const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime+.05+k*.9;o.type='triangle';o.frequency.value=440*2**((m-69)/12);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.09,t+.02);v.gain.exponentialRampToValueAtTime(.001,t+(k?1.8:.95));o.connect(v);v.connect(audio.destination);o.start(t);o.stop(t+2)}))
 }]])
 addEventListener('pagehide',()=>{if(audio)audio.close();audio=null})
})()
