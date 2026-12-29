'use strict';
const ink='var(--ink)',blue='var(--neg)',red='var(--red)';
function graph(id,xlo,xhi,ylo,yhi,dx,dy){
 const x=u=>48+666*(u-xlo)/(xhi-xlo),y=v=>254-236*(v-ylo)/(yhi-ylo);
 let axes='',data='';
 const line=(x1,y1,x2,y2,c,w=1)=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+c+'" stroke-width="'+w+'"/>';
 const lab=(a,b,v)=>'<text fill="var(--muted)" font-size="17" x="'+a+'" y="'+b+'" text-anchor="middle">'+(+v.toFixed(2))+'</text>';
 for(let i=Math.ceil(xlo/dx);i<=xhi/dx;i++)axes+=line(x(i*dx),18,x(i*dx),254,i?'var(--line)':'var(--muted)')+lab(x(i*dx),278,i*dx);
 for(let i=Math.ceil(ylo/dy);i<=yhi/dy;i++)axes+=line(48,y(i*dy),714,y(i*dy),i?'var(--line)':'var(--muted)')+lab(24,y(i*dy)+5,i*dy);
 return {
 curve(f,c,dash=''){let s='';for(let i=0;i<=400;i++){let a=xlo+(xhi-xlo)*i/400;s+=x(a).toFixed(2)+','+y(f(a)).toFixed(2)+' '}data+='<polyline points="'+s+'" stroke="'+c+'" stroke-width="3.5" fill="none" stroke-dasharray="'+(dash||'none')+'"/>'},
 point(a,b,c){data+='<circle cx="'+x(a)+'" cy="'+y(b)+'" r="7" stroke="var(--paper)" stroke-width="2" fill="'+c+'"/>'},
 guide(a,b){data+=line(x(a),y(0),x(a),y(b),red,1.4)},
 cell(a,b,h,k){data+='<polygon points="'+[[a,0],[a,h],[b,k],[b,0]].map(([u,v])=>x(u)+','+y(v)).join(' ')+'" fill="var(--pos)" fill-opacity=".18" stroke="var(--pos)" stroke-width="1"/>'},
 finish(){ $('#'+id).innerHTML=axes+'<clipPath id="'+id+'Clip"><rect x="46" y="9" width="671" height="248"/></clipPath><g clip-path="url(#'+id+'Clip)">'+data+'</g>'}
 }
}
let t=2,h=1;
function tangent(){
 let g=graph('secant',-.2,4.2,-1,17,1,4),q=t+h;
 g.curve(x=>x*x,ink);
 if(h!==0)g.curve(x=>t*t+(2*t+h)*(x-t),blue,'8 6');
 g.curve(x=>t*t+2*t*(x-t),red);g.guide(t,t*t);
 if(h!==0)g.point(q,q*q,blue);
 g.point(t,t*t,red);g.finish();
 $('#rates').innerHTML=(h?'Average velocity <b>'+round(2*t+h,2)+' m/s</b>':'Average undefined at h = 0')+'<span>Instantaneous velocity <b>'+round(2*t,2)+' m/s</b></span>'
}
const tControl=range($('#motion'),'time','Time t (s)',1,3,.05,t,x=>{t=x;tangent()},x=>round(x,2));
const hControl=range($('#motion'),'gap','Interval h (s)',-1,1,.01,h,x=>{h=x;tangent()},x=>round(x,2));
$('#restore').onclick=()=>{tControl.value=2;hControl.value=1;tControl.oninput();hControl.oninput()};tangent();
let n=4,method=1;
function integral(){
 const g=graph('area',0,2.1,0,4.5,.5,1),width=2/n;let result=0;
 for(let i=0;i<n;i++){
 const a=i*width,b=a+width,f=(a+method*width/2)**2,left=method===3?a*a:f,right=method===3?b*b:f;
 g.cell(a,b,left,right);result+=width*(left+right)/2
 }
 g.curve(u=>u*u,ink);g.finish();
 $('#sumRead').innerHTML='Estimate <b>'+round(result,6)+'</b><span>Exact <b>8/3</b></span><span>Absolute error <b>'+round(Math.abs(result-8/3),6)+'</b></span>'
}
range($('#partitions'),'rects','Subintervals',1,128,1,n,x=>{n=x;integral()});
group('#sampling',i=>{method=i;integral()});integral();
let degree=3,where=2;
function polynomial(x){
 let z=x,sum=z;for(let j=3;j<=degree;j+=2){z*=-x*x/(j*(j-1));sum+=z}return sum
}
function taylor(){
 const g=graph('poly',-6.4,6.4,-2,2,2,1);
 g.curve(Math.sin,ink);g.curve(polynomial,blue,'8 5');g.guide(where,Math.sin(where));g.point(where,Math.sin(where),ink);g.point(where,polynomial(where),blue);g.finish();
 const v=polynomial(where),sin=Math.sin(where);
 $('#err').innerHTML='sin x <b>'+round(sin,5)+'</b><span>P(x) <b>'+round(v,5)+'</b></span><span>Absolute error <b>'+Math.abs(v-sin).toPrecision(4)+'</b></span>'+(Math.abs(v)>2?'<span>Polynomial outside plot</span>':'')
}
range($('#orders'),'degree','Degree',1,19,2,degree,x=>{degree=x;taylor()});
range($('#orders'),'eval','Point x (radians)',-6,6,.1,where,x=>{where=x;taylor()});taylor();

const exercises=[
 ['Find the slope of y = (x² + 1)³ at x = 1.',24,'The chain rule gives 3(x² + 1)² · 2x. At 1 this is 3 × 4 × 2 = 24.'],
 ['Find the limit of (√(9 + h) − 3)/h as h approaches 0.',1/6,'Multiply by the conjugate to get 1/(√(9 + h) + 3), which tends to 1/6.'],
 ['What is the average value of x² on [1, 3]?',13/3,'Integrate x² to get (27 − 1)/3. Divide by the interval length 2 to obtain 13/3.'],
 ['If F(x) = ∫₀ˣ² (1 + t) dt with upper bound x², find F′(2).',20,'Multiply the integrand at x² by the derivative of x². At 2 this gives (1 + 4) × 4 = 20.'],
 ['Sum 3 + 1 + 1/3 + 1/9 + … .',4.5,'The first term is 3 and the common ratio is 1/3. The sum is 3/(1 − 1/3) = 4.5.'],
 ['Find the directional derivative of f(x,y) = xy at (3,4) in the unit direction (0.6,0.8).',4.8,'The gradient is (y,x). Its dot product with the given direction is 4 × 0.6 + 3 × 0.8 = 4.8.']
];
let problem=0;
function ask(){
 $('#problem').textContent=(problem+1)+' / '+exercises.length+'   ·   '+exercises[problem][0];$('#number').value='';$('#feedback').hidden=true;$('#solution').open=false;$('#working').textContent=exercises[problem][2];$('#nextProblem').textContent=problem===exercises.length-1?'Start over':'Next problem'
}
$('#test').onsubmit=e=>{
 e.preventDefault();const ok=Math.abs(Number($('#number').value)-exercises[problem][1])<=.001;
 $('#feedback').hidden=false;$('#feedback').textContent=ok?'Correct. '+exercises[problem][2]:'Try again, or open the calculation below.'
};
$('#nextProblem').onclick=()=>{problem=(problem+1)%exercises.length;ask()};ask()

;practice('#firstExam',[
 ['Evaluate lim as x → 0 of sin(5x)/(2x), in radians.','ratio',2.5,.001,'Factor out 5/2.','sin(5x)/(5x) tends to one.'],
 ['At (3,4) on x²+y² = 25, find dy/dx.','slope',-.75,.001,'Differentiate both sides in x.','2x+2yy′=0, so y′=−3/4.'],
 ['What is the derivative of x² exp(3x) at x=1?','rate',5*Math.exp(3),.001,'Use product and chain rules together.','At one the rate is (2+3)e³.'],
 ['Find the average value of 1/x on [1,4].','average',Math.log(4)/3,.001,'Divide by the interval length.','The integral is ln 4. The interval has length 3.'],
 ['Evaluate the derivative of ∫ from 1 to x³ of ln t dt at x=2.','rate',12*Math.log(8),.001,'Differentiate the upper endpoint too.','The rate is 3x² ln(x³), giving 12 ln 8.'],
 ['Compute ∫ from 0 to 1 of 6x(1+x²)² dx.','area',7,.001,'Set u=1+x² and change both bounds.','Integrate 3u² from 1 to 2, giving 8−1.']
]);
