'use strict';
;(function(){
 const N=['C','G','D','A','E','B','F♯','D♭','A♭','E♭','B♭','F'],scale=r=>[0,2,4,5,7,9,11].map(s=>(r+s)%12)
 termSliders([['Steps clockwise from C',0,11,1,1]],k=>{
  const base=scale(0),set=scale(k*7%12),common=set.filter(x=>base.includes(x)).length,cx=310,cy=160,R=122
  let g=svgDot(cx,cy,R,'none','line')
  N.forEach((n,i)=>{const a=i*Math.PI/6,x=cx+R*Math.sin(a),y=cy-R*Math.cos(a),in7=set.includes(i*7%12);g+=svgDot(x,y,23,i===k?'red':in7?'tint':'paper',in7?'red':'muted')+svgTag(x,y+6,n,i===k?'paper':'ink','middle')})
  g+=svgTag(cx,cy-4,N[k]+' major','red','middle')+svgTag(cx,cy+22,common+' of 7 shared','muted','middle')
  termShow(312,'Twelve notes in a circle, with the seven notes of the chosen key marked',g)
  const sharps=k<=6?k+(k===1?' sharp':' sharps'):(12-k)+(k===11?' flat':' flats')
  return N[k]+' major has '+(k===0?'no sharps or flats':sharps)+' and shares '+common+' of its 7 notes with C major. Its notes always form an unbroken arc of seven neighbors on the circle.'
 })
})()
