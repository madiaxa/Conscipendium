'use strict';
;(function(){
 termSliders([['Temperature by the sea (°C)',5,35,1,20],['Clouds begin at (m)',200,2500,100,800],['Height of the ridge (m)',500,4000,100,3000]],(t,c,h)=>{
  c=Math.min(c,h);const top=t-9.8*c/1000-5.5*(h-c)/1000,end=top+9.8*h/1000,Y=v=>210-v*.045;let g=svgPath('M120 210L310 '+Y(h)+'L500 210Z','ink',2,'soft')
  if(h>c){const f=c/h;g+='<ellipse cx="'+(310-190*(1-(1+f)/2)-46)+'" cy="'+(Y((h+c)/2)-24)+'" rx="52" ry="'+Math.max(12,(Y(c)-Y(h))/2.6)+'" fill="var(--muted)" opacity=".45"/>';for(let i=0;i<5;i++){const x=205+i*17;g+=svgSeg(x,Y(h)*.35+Y(c)*.65,x-5,Y(h)*.35+Y(c)*.65+16,'neg',3)}}
  g+=svgArrow(20,190,96,190,'red',4)+svgArrow(516,190,596,190,'red',4)+svgTag(20,240,t+' °C, moist','neg')+svgTag(600,240,round(end,1)+' °C, dry','red','end')+svgTag(330,Math.max(20,Y(h)-6),round(top,1)+' °C','ink')
  termShow(250,'Air that climbs a ridge, loses rain and sinks on the other side',g)
  return h>c?'Up to the clouds the air cools by 9.8 °C for each kilometer, above that by only about 5.5, because condensing water gives off heat. On the way down it warms by 9.8 all the way. It arrives '+round(end-t,1)+' °C warmer than it started.':'The ridge is too low for clouds. The air arrives as it came, and there is no shadow.'
 })
})()
