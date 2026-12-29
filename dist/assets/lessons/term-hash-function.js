'use strict';
;(function(){
 const H=t=>{let h=2166136261;for(const c of unescape(encodeURIComponent(t))){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>16;h=Math.imul(h,2246822507);h^=h>>>13;h=Math.imul(h,3266489909);h^=h>>>16;return h>>>0}
 $('#termControls').innerHTML='<label class="range" for="termA"><span>First text</span><input id="termA" type="text" maxlength="60" value="The moon is up." autocomplete="off"></label><label class="range" for="termB"><span>Second text</span><input id="termB" type="text" maxlength="60" value="The moon is up!" autocomplete="off"></label>'
 const draw=()=>{const a=H($('#termA').value),b=H($('#termB').value),d=(a^b)>>>0;let n=0,g=''
  ;[a,b].forEach((v,r)=>{for(let i=0;i<32;i++){const on=v>>>(31-i)&1;g+=svgBox(22+i*18,34+r*56,15,30,on?(r?'red':'neg'):'soft','muted')}})
  for(let i=0;i<32;i++)if(d>>>(31-i)&1){n++;g+=svgDot(29.5+i*18,77,3.5,'ink')}
  g+=svgTag(22,24,'first','neg')+svgTag(22,142,'second','red')+svgTag(598,142,'dot: this bit differs','muted','end')
  termShow(152,'Two fingerprints of 32 bits with a dot between bits that differ',g)
  termSay('Fingerprints '+a.toString(16).padStart(8,'0')+' and '+b.toString(16).padStart(8,'0')+'. '+(d?n+' of 32 bits differ. For unrelated fingerprints you expect about half, 16.':$('#termA').value===$('#termB').value?'The texts are equal, so the fingerprints are too.':'Two different texts with one fingerprint: a collision. With 32 bits this can happen.'))}
 $('#termA').oninput=$('#termB').oninput=draw;draw()
})()
