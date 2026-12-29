'use strict';
;(function(){
 const H=t=>{let a=2166136261,b=5381;for(const c of t){a=Math.imul(a^c.charCodeAt(0),16777619);b=Math.imul(b,33)^c.charCodeAt(0)}a=Math.imul(a^a>>>15,2246822519);b=Math.imul(b^b>>>13,3266489917);return ((a^b>>>7)>>>0).toString(16).padStart(8,'0')}
 termChoice(['Without salt','With salt'],(k,m)=>{
  const U=[['Ann','sunshine','7f3a'],['Ben','sunshine','c21e'],['Cleo','r4in.b0w','09d5']];let g=svgTag(30,24,'name','muted')+(k?svgTag(180,24,'salt','muted'):'')+svgTag(360,24,'stored hash','muted')
  U.forEach(([n,p,s],i)=>{g+=svgBox(20,36+i*46,580,38,i<2&&!k?'tint':'soft','line',4)+svgTag(30,61+i*46,n)+(k?svgTag(180,61+i*46,s,'neg'):'')+svgTag(360,61+i*46,H(k?s+p:p),i<2&&!k?'red':'ink')})
  termShow(180,'The list of names and hashes that the thief sees',g)
  const a=10**m,t=k?a*1000:1000
  return (k?'Ann and Ben look different, and nobody can see that they chose the same password.':'Ann and Ben have the same hash, so they have the same password.')+' To try the 1,000 most common passwords on '+commas(a)+' accounts, the thief needs '+commas(t)+' hashes.'
 },[['Stolen accounts (powers of ten)',1,6,1,4]])
})()
