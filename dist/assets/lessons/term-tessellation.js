'use strict';
;(function(){
 termSliders([['Bump on the side',-24,24,1,14],['Bump on the top',-24,24,1,-10]],(a,b)=>{
  const S=78;let g='<defs><clipPath id="termClip"><rect x="0" y="0" width="620" height="250"/></clipPath></defs><g clip-path="url(#termClip)">';for(let j=-1;j<4;j++)for(let i=-1;i<9;i++){const x=i*S,y=8+j*S
   g+='<path d="M'+x+' '+y+'q'+S*.25+' '+b*2+' '+S*.5+' 0t'+S*.5+' 0q'+a*2+' '+S*.25+' 0 '+S*.5+'t0 '+S*.5+'q'+-S*.25+' '+-b*2+' '+-S*.5+' 0t'+-S*.5+' 0q'+-a*2+' '+-S*.25+' 0 '+-S*.5+'t0 '+-S*.5+'z" fill="var(--'+((i+j)%2?'red':'soft')+')" stroke="var(--ink)" stroke-width="1.5"/>'}
  termShow(250,'A tiling made of squares with bent sides',g+'</g>')
  return a===0&&b===0?'Plain squares.':'What bulges out on one side is missing on the opposite side, so every tile fits its neighbors. The area is still that of the square.'
 })
})()
