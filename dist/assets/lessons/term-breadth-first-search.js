'use strict';
;(function(){
 const M=['S..#....','.#.#.##.','.#...#..','.####.#.','......#E'],h=5,w=8,d={},q=[[0,0]];d['0,0']=0
 while(q.length){const [r,c]=q.shift();for(const [a,b] of [[1,0],[0,1],[-1,0],[0,-1]]){const y=r+a,x=c+b,k=y+','+x;if(y>=0&&x>=0&&y<h&&x<w&&M[y][x]!=='#'&&!(k in d)){d[k]=d[r+','+c]+1;q.push([y,x])}}}
 const goal=d['4,7']
 termSliders([['Rings explored',0,goal,1,3]],n=>{
  let g='',seen=0
  for(let r=0;r<h;r++)for(let c=0;c<w;c++){const k=r+','+c,x=70+c*60,y=10+r*48,wall=M[r][c]==='#',on=!wall&&d[k]<=n;seen+=on;g+=svgBox(x,y,56,44,wall?'ink':on?(d[k]===n?'red':'tint'):'soft','',4);if(!wall)g+=svgTag(x+28,y+29,on?d[k]:r===4&&c===7?'exit':'',on&&d[k]===n?'paper':'ink','middle')}
  termShow(256,'A maze of 40 cells with the number of steps from the start written on the explored ones',g)
  return n===0?'Only the start is marked.':'After '+n+' rings, '+seen+' cells are marked. '+(n===goal?'The exit has the number '+goal+', so the shortest way takes '+goal+' steps.':'The exit has not been reached, so no way of '+n+' steps or fewer exists.')
 })
})()
