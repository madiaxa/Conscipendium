'use strict';
;(function(){
 let A,B,C
 const start=()=>{A=B=0;C=[]},K=[0,.6,1];let k=1
 const add=n=>()=>{for(let i=0;i<n&&A+B<120;i++){const d=A-B,p=.5+K[k]*.5*Math.sign(d)*Math.min(1,Math.abs(d)/2);if(Math.random()<p)A++;else B++}draw()}
 const draw=()=>{let g=svgBox(20,40,275,130,'soft','red',6)+svgBox(325,40,275,130,'soft','neg',6)+svgTag(30,28,'left: '+A,'red')+svgTag(335,28,'right: '+B,'neg');for(let i=0;i<A;i++)g+=svgDot(34+(i%15)*17.4,54+Math.floor(i/15)*14,5,'red','red');for(let i=0;i<B;i++)g+=svgDot(339+(i%15)*17.4,54+Math.floor(i/15)*14,5,'neg','neg')
  termShow(182,'Guests in two restaurants of equal quality',g);termSay((A+B?A+B+' guests have chosen. ':'Both restaurants are empty. ')+['Guests ignore each other.','Guests follow the majority most of the time.','Guests always follow a clear majority.'][k]+(A+B>=60&&Math.abs(A-B)>40?' One is crowded and the other empty, though they are equally good.':''))}
 termButtons([['One guest',add(1)],['Twenty guests',add(20)],['Change how much they copy',()=>{k=(k+1)%3;start();draw()}],['Start again',()=>{start();draw()}]]);start();draw()
})()
