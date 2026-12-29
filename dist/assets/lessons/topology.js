'use strict';
;(function(){
const line=(pts,c,w=3,extra='')=>'<path d="M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'" fill="none" stroke="var(--'+c+')" stroke-width="'+w+'" stroke-linejoin="round" '+extra+'/>'
const dot=(x,y,r,c)=>'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r+'" fill="var(--'+c+')"/>'
const many=(n,one,more=one+'s')=>n+' '+(n===1?one:more)

let withZero=0
function drawCover(n,e){
 const X=x=>40+540*x,low=1/n,zero=e/100,gap=withZero?Math.max(0,low-zero):low,done=withZero&&zero>low
 $('#tpCoverPlot').innerHTML=svgTag(20,28,withZero?'The interval with 0':'The interval without 0','ink')+
  '<rect x="'+X(low).toFixed(1)+'" y="70" width="'+(X(1)-X(low)).toFixed(1)+'" height="34" fill="var(--node)" stroke="var(--red)" stroke-width="2"/>'+
  (withZero?'<rect x="'+X(0)+'" y="52" width="'+(540*zero).toFixed(1)+'" height="70" fill="none" stroke="var(--neg)" stroke-width="3" stroke-dasharray="7 4"/>':'')+
  svgSeg(X(0),140,X(1),140,'ink',3)+(withZero?dot(X(0),140,7,'ink'):'<circle cx="'+X(0)+'" cy="140" r="6" fill="var(--paper)" stroke="var(--ink)" stroke-width="3"/>')+dot(X(1),140,7,'ink')+svgTag(X(0),174,'0','muted','middle')+svgTag(X(1),174,'1','muted','middle')
 $('#tpCoverRead').innerHTML=withZero?(done?'<b>Everything is lit by '+many(n+1,'lamp')+'.</b> The lamp at 0 reaches to '+round(zero,2)+', and lamp '+n+' lights every point above '+round(low,3)+'.':'<b>Still dark from '+round(zero,2)+' to '+round(low,3)+'.</b> Add numbered lamps until they reach the stretch lit from 0.'):'<b>'+many(n,'lamp')+(n===1?' leaves':' leave')+' every point from 0 to '+round(low,3)+' dark.</b> Each point is lit by some lamp, but no finite number lights them all.'
}
bank('#tpCoverKind',['Without 0','With 0'],i=>{withZero=i;sliders('#tpCoverVars',[['Numbered lamps',1,60,1,4]].concat(i?[['Reach of the lamp at 0 (hundredths)',2,50,1,10]]:[]),(n,e=0)=>drawCover(n,e))})

askSeries('tpTell',[
 ['The closed interval from 0 to 1, and the line',2,'The interval is compact and the line is not. Both are connected, and in both some points divide the space.'],
 ['A circle, and two separate circles',0,'One is connected and the other is not. Both are compact.'],
 ['A circle, and the closed interval from 0 to 1',1,'An inner point of the interval leaves two pieces, and no point of the circle does. Both are compact and connected.'],
 ['The line, and the plane',1,'Every point divides the line, and none divides the plane. Neither is compact, and both are connected.'],
 ['The letter T, and the letter C',1,'The branching point of T leaves three pieces. A point of C leaves at most two.']
],['Connected or not','Pieces left after removing a point','Compact or not'],'Choose a property.')

const curves=[
 ['Once around',t=>[2*Math.cos(t),1.4*Math.sin(t)]],
 ['Figure eight',t=>[2.3*Math.sin(t),1.5*Math.sin(2*t)]],
 ['Inner loop',t=>{const r=.9+1.6*Math.cos(t);return [r*Math.cos(t)-.6,r*Math.sin(t)]}],
 ['Three turns',t=>{const r=1.5+.45*Math.cos(t);return [1.2*r*Math.cos(3*t),r*Math.sin(3*t)]}]]
const turnsOf=(pts,x,y)=>{let s=0;for(let i=0;i<pts.length;i++){const [a,b]=pts[i],[c,d]=pts[(i+1)%pts.length];s+=Math.atan2((a-x)*(d-y)-(b-y)*(c-x),(a-x)*(c-x)+(b-y)*(d-y))}return s/2/Math.PI}
const near=(pts,x,y)=>Math.min(...pts.map(([a,b])=>Math.hypot(a-x,b-y)))
function drawWind(k,x,y){
 const pts=Array.from({length:720},(_,i)=>curves[k][1](i*Math.PI/360)),X=a=>310+105*a,Y=b=>190-95*b
 let g=line(pts.concat([pts[0]]).map(([a,b])=>[X(a),Y(b)]),'red',3)
 for(const i of [60,240,420,600]){const [a,b]=pts[i],[c,d]=pts[i+9];g+=svgArrow(X(a),Y(b),X(c),Y(d),'red',3)}
 $('#tpWindPlot').innerHTML=g+dot(X(x),Y(y),10,'ink')+svgTag(X(x)+16,Y(y)+6,'post','ink')
 const n=Math.round(turnsOf(pts,x,y))
 $('#tpWindRead').innerHTML=near(pts,x,y)<.012?'The post touches the curve, so the number of turns is not defined here. Move the post a little.':'<b>The winding number is '+round(n,0)+'.</b> '+(n?'Seen from the post, the point turns '+many(Math.abs(n),'time')+(n>0?' counterclockwise.':' clockwise.'):'Seen from the post, the turns cancel.')
}
bank('#tpWindKind',curves.map(c=>c[0]),k=>sliders('#tpWindVars',[['Post, left to right',-2.8,2.8,.05,0],['Post, down to up',-1.9,1.9,.05,k===1?.3:.15]],(x,y)=>drawWind(k,x,y)))

const cubic=(R,t)=>{const c=Math.cos,s=Math.sin;return [R**3*c(3*t)-2*R*c(t)+2,R**3*s(3*t)-2*R*s(t)]}
sliders('#tpPolyVars',[['Radius R',0,3,.01,.5]],R=>{
 const pts=Array.from({length:1440},(_,i)=>cubic(R,i*Math.PI/720)),big=Math.max(3,...pts.map(p=>Math.hypot(...p))),k=165/big,X=a=>310+k*a,Y=b=>190-k*b
 const close=near(pts,0,0),n=Math.round(turnsOf(pts,0,0))
 $('#tpPolyPlot').innerHTML=svgSeg(40,190,580,190,'line',1.5)+svgSeg(310,15,310,365,'line',1.5)+line(pts.concat([pts[0]]).map(([a,b])=>[X(a),Y(b)]),'red',3)+(R<.03?dot(X(2),Y(0),6,'red'):'')+dot(310,190,8,'ink')+svgTag(296,214,'0','ink','end')
 $('#tpPolyRead').innerHTML=close<.02?'<b>The curve passes through 0 near R = '+round(R,2)+'.</b> A point on this circle is a root, and the number of turns is about to jump.':'<b>The curve turns '+(n?many(n,'time'):'0 times')+' around 0.</b> '+(R<1.063?'No root lies within this distance of 0.':n<3?'Two roots lie inside the circle of radius '+round(R,2)+'.':'All three roots lie inside the circle of radius '+round(R,2)+'.')
})

sliders('#tpFoldVars',[['Place shown at the left end (%)',0,100,1,85],['Place shown at the right end (%)',0,100,1,15],['Folds',0,6,1,3]],(a,b,k)=>{
 const f=x=>Math.min(1,Math.max(0,(a+(b-a)*x)/100+.28*Math.sin(k*Math.PI*x))),N=600,pts=Array.from({length:N+1},(_,i)=>[i/N,f(i/N)]),hits=[]
 for(let i=0;i<N;i++){const p=pts[i][1]-pts[i][0],q=pts[i+1][1]-pts[i+1][0];if(p===0&&(!i||pts[i-1][1]!==pts[i-1][0]))hits.push(i/N);else if(p*q<0)hits.push((i+p/(p-q))/N)}
 if(pts[N][1]===1&&pts[N-1][1]!==pts[N-1][0])hits.push(1)
 plotChart('#tpFoldPlot',[['map',pts,'red'],['diagonal',[[0,0],[1,1]],'neg']],[0,1,0,1],'Place shown on the map','Place on the ground',hits.slice(0,1).map(x=>[x,x,'','ink']))
 const flat=hits.length>12
 $('#tpFoldRead').innerHTML='<b>'+(hits.length===1?'One point of the map lies':many(hits.length,'point')+' of the map lie')+' on the place shown.</b> '+(hits.length===1?'It':'The first')+' is at '+round(hits[0],3)+'. No setting removes the last one.'
})

let cord=['a','b','A','B']
const cancel=s=>{const out=[];for(const c of s){const last=out[out.length-1];if(last&&last!==c&&last.toLowerCase()===c.toLowerCase())out.pop();else out.push(c)}return out}
const show=s=>s.length?s.join(' '):'nothing'
function drawNails(){
 let g=''
 cord.forEach((c,i)=>{
  const left=c.toLowerCase()==='a',x=left?190:430,r=26+i*9,back=c!==c.toLowerCase(),top=110-r
  g+='<path d="M310 285C'+(left?310-40-i*8:310+40+i*8)+' 220 '+(x+(left?r:-r))+' 180 '+(x+(left?r:-r))+' 110A'+r+' '+r+' 0 1 '+(left?0:1)+' '+x+' '+(110+r)+'" fill="none" stroke="var(--'+(back?'neg':'red')+')" stroke-width="2.5"'+(back?' stroke-dasharray="7 4"':'')+'/>'+svgTag(x,top-3,c+(i+1),back?'neg':'red','middle')
 })
 $('#tpNailPlot').innerHTML=g+dot(190,110,9,'ink')+dot(430,110,9,'ink')+dot(310,285,6,'ink')
 const now=cancel(cord),noA=cancel(cord.filter(c=>c.toLowerCase()!=='a')),noB=cancel(cord.filter(c=>c.toLowerCase()!=='b'))
 const solved=now.length&&!noA.length&&!noB.length
 $('#tpNailRead').innerHTML='Cord: '+show(cord)+'. After canceling: <b>'+show(now)+'</b>. '+(!now.length?'The picture falls at once.':'The picture hangs. Pull the left nail and '+(noA.length?'it stays up, because '+show(noA)+' is left.':'it falls.')+' Pull the right nail and '+(noB.length?'it stays up, because '+show(noB)+' is left.':'it falls.'))+(solved?' <b>This solves the puzzle.</b>':'')
}
const keys=['a','A','b','B','Undo','Clear'],names=['Left nail, a','Left nail, back','Right nail, b','Right nail, back','Undo the last turn','Take the cord off']
$('#tpNailKeys').innerHTML=names.map(n=>'<button type="button">'+n+'</button>').join('')
$$('#tpNailKeys button').forEach((b,i)=>b.onclick=()=>{if(i<4){if(cord.length<8)cord.push(keys[i]);else toast('Eight turns fit in the drawing. Undo one first.')}else if(i===4)cord.pop();else cord=[];drawNails()})
cord=['a','b'];drawNails()

const gcd=(a,b)=>b?gcd(b,a%b):a
sliders('#tpLiftVars',[['Sheets of the covering',1,6,1,3],['Turns of the loop below',1,12,1,2]],(n,k)=>{
 const end=k%n,Y=i=>200-i*(150/Math.max(1,n-1||1)),need=n/gcd(n,k)
 let g=''
 for(let i=0;i<n;i++){const y=n===1?120:Y(i);g+=svgSeg(150,y,520,y,'muted',2)+svgTag(135,y+6,'sheet '+i,'muted','end')}
 const y0=n===1?120:Y(0),y1=n===1?120:Y(end)
 g+=svgSeg(150,245,520,245,'ink',4)+svgTag(135,251,'circle','ink','end')+svgTag(520,268,'cut open at the base point','muted','end')
 g+=dot(150,y0,9,'ink')+svgTag(164,y0-9,'start','ink')+(end?dot(150,y1,9,'red')+svgTag(164,y1-9,'end','red'):svgTag(214,y0-9,'and end','red'))
 $('#tpLiftPlot').innerHTML=g
 $('#tpLiftRead').innerHTML='<b>The lift climbs '+many(k,'sheet')+' and ends on sheet '+end+' of '+n+', '+(end?'so it does not close.':'where it began. It closes.')+'</b> '+(end?'Run through the loop '+need+' times, and the lift closes for the first time.':k+' is a multiple of '+n+'.')
})
})();
