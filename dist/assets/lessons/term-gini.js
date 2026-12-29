'use strict';
;(function(){
 termSliders([['Poorest two, each',0,20,1,2],['Middle two, each',0,40,1,8],['Richest',0,100,1,30]],(a,b,c)=>{
  const v=[a,a,b,b,c].sort((x,y)=>x-y),S=v.reduce((x,y)=>x+y,0);if(!S){termShow(40,'No income',svgTag(310,26,'nobody has an income','muted','middle'));return 'Give somebody an income above zero.'}
  let G=0;for(const x of v)for(const y of v)G+=Math.abs(x-y);G/=2*25*S/5
  const X=p=>170+p*260,Y=p=>270-p*250;let t=0;const L=[[0,0],...v.map((x,i)=>[(i+1)/5,(t+=x)/S])]
  let g=svgPath('M'+L.map(([x,y])=>X(x)+' '+Y(y)).join('L')+'Z','red',0,'tint')+svgSeg(X(0),Y(0),X(1),Y(1),'neg',3,'7 5')+svgLine(L.map(([x,y])=>[X(x),Y(y)]),'red',4)+svgSeg(X(0),Y(0),X(1),Y(0),'muted')+svgSeg(X(1),Y(0),X(1),Y(1),'muted')
  L.forEach(([x,y])=>{g+=svgDot(X(x),Y(y),5,'red')})
  g+=svgTag(300,296,'share of the people','muted','middle')+svgTag(160,40,'share of','muted','end')+svgTag(160,62,'the income','muted','end')+svgTag(444,150,'Gini '+round(G,2),'red')
  termShow(306,'The Lorenz curve of five incomes below the dashed diagonal',g)
  return 'The incomes are '+v.join(', ')+'. The coefficient is '+round(G,3)+'. '+(G<.001?'Everyone has the same.':v[4]===S?'One person has everything. With five people the highest possible value is 0.8, and it nears 1 in a large group.':'Doubling all incomes would not change it, because only the shares count.')
 })
})()
