'use strict';
;(function(){
 const f=c=>{c/=255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4}
 termSliders([['Red in the text',0,255,5,200],['Green in the text',0,255,5,120],['Blue in the text',0,255,5,120]],(r,g,b)=>{
  const L=.2126*f(r)+.7152*f(g)+.0722*f(b),c=1.05/(L+.05)
  termShow(130,'Sample text in the chosen color on white','<rect x="10" y="10" width="600" height="110" rx="8" fill="#fff" stroke="var(--line)"/><text x="310" y="56" text-anchor="middle" font-size="26" fill="rgb('+r+','+g+','+b+')">Can you read this easily?</text><text x="310" y="98" text-anchor="middle" font-size="17" fill="rgb('+r+','+g+','+b+')">And this smaller line?</text>')
  return 'The luminance of the text is '+round(L,3)+'. The ratio is 1.05 / '+round(L+.05,3)+' = '+round(c,2)+'. '+(c>=4.5?'This is enough for ordinary text.':c>=3?'This is enough for large text only.':'This is too little for any text.')
 })
})()
