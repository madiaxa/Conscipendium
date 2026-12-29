'use strict';
;(function(){
 termSliders([['Concert',0,100,5,70],['Extra work',0,100,5,60],['Dinner with friends',0,100,5,45]],(...v)=>{
  const n=['concert','work','dinner'],b=v.indexOf(Math.max(...v)),o=Math.max(...v.filter((x,i)=>i!==0));let g='';v.forEach((x,i)=>{g+=svgTag(20,36+i*50,n[i],i===b?'red':'ink')+svgBox(130,16+i*50,420,28,'soft')+svgBox(130,16+i*50,4.2*x,28,i===b?'red':'neg')+svgTag(600,36+i*50,x,'ink','end')})
  termShow(166,'What each way to spend the evening is worth',g)
  return 'Going to the concert costs you '+o+', the value of the best alternative, and not '+(v[1]+v[2])+', the sum of both. '+(v[0]>o?'It is worth '+v[0]+', so go.':v[0]===o?'It is worth just as much, so either choice is fine.':'It is worth only '+v[0]+', so the '+(v[1]>=v[2]?'work':'dinner')+' is the better choice.')
 })
})()
