'use strict';
;(function(){
const small=v=>{if(!v)return '0';const k=Math.floor(Math.log10(Math.abs(v)));return k>=-3&&k<4?round(v,Math.max(0,2-k)):round(v/10**k,1)+' × 10'+String(k).replace('-','⁻').replace(/\d/g,sub)}
const sub=d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]
// Two formulas for a slope
const E=Math.E,one=h=>Math.abs((Math.exp(1+h)-E)/h-E),two=h=>Math.abs((Math.exp(1+h)-Math.exp(1-h))/(2*h)-E),lg=v=>Math.log10(Math.max(v,1e-14))
const oneLine=[],twoLine=[];for(let i=0;i<=320;i++){const k=-16+i/20;if(k<=0){oneLine.push([k,lg(one(10**k))]);twoLine.push([k,lg(two(10**k))])}}
sliders('#nuDiff',[['h = 10⁻ᵏ with k',0,15,.25,1]],k=>{
 const h=10**-k,a=one(h),b=two(h)
 plotChart('#nuDiffPlot',[['one-sided',oneLine,'red'],['symmetric',twoLine,'ink']],[-16,0,-14,2],'power of ten of h','power of ten of the error',[[-k,lg(a),'','red'],[-k,lg(b),'','ink']])
 $('#nuDiffRead').innerHTML='With h = '+small(h)+' the one-sided formula is off by <b>'+small(a)+'</b> and the symmetric one by <b>'+small(b)+'</b>. The true slope is e ≈ 2.718282.'
})
// Bisection and Newton
const f=x=>x**3-2*x+2,root=(()=>{let x=-1.77;for(let i=0;i<9;i++)x-=f(x)/(3*x*x-2);return x})(),digits=x=>Math.max(0,Math.min(15,Number.isFinite(x)?-Math.log10(Math.max(1e-15,Math.abs(x-root))):0))
const cut=(()=>{let a=-3,b=1;const out=[];for(let i=0;i<=20;i++){const m=(a+b)/2;out.push(m);if(f(a)*f(m)<=0)b=m;else a=m}return out})()
sliders('#nuRoot',[['Start of Newton’s method',-3,3,.1,-1],['Steps',0,20,1,5]],(s,n)=>{
 const go=[s];for(let i=0;i<20;i++){const x=go[i];go.push(x-f(x)/(3*x*x-2))}
 plotChart('#nuRootPlot',[['Newton',go.slice(0,n+1).map((x,i)=>[i,digits(x)]),'red'],['bisection',cut.slice(0,n+1).map((x,i)=>[i,digits(x)]),'ink']],[0,20,0,16],'steps','good decimal places',n<=20?go.slice(0,n+1).map((x,i)=>[i,digits(x),'','red']):[])
 const first=go.findIndex(x=>digits(x)>=14),cycle=first<0
 $('#nuRootRead').innerHTML='After '+n+(n===1?' step':' steps')+' Newton’s method is at <b>'+(Math.abs(go[n])<1e4?round(go[n],8):commas(go[n]))+'</b> and bisection at <b>'+round(cut[n],8)+'</b>. '+(cycle?'From this start Newton’s method does not find the root within 20 steps.':'From this start Newton’s method needs '+first+' steps for 14 places.')
})
// Two lines
sliders('#nuSys',[['Difference of the slopes s',.005,1,.005,.5],['Shift',0,.05,.005,.01]],(s,d)=>{
 const x=1+d/s,k=x>3.95?1:0
 plotChart('#nuSysPlot',[['sloping line',Array.from({length:401},(_,j)=>[j/100,s*(j/100-1)]),'ink'],['',[],'ink'],['shifted line',[[0,d],[4,d]],'red'],['first line',[[0,0],[4,0]],'muted']],[0,4,-.2,.2],'x','y',[[1,0,'','ink'],[x,d,'','red']])
 $('#nuSysRead').innerHTML='The solution was x = 1 and is now <b>x = '+round(x,3)+'</b>. A shift of '+round(d,3)+' has moved it by '+round(d/s,3)+', which is '+(1/s<20?round(1/s,1):commas(1/s))+' times as much.'+(k?' The new point lies outside the picture.':'')
})
// Interpolation
let place=0,count=9
const hill=x=>1/(1+25*x*x)
function drawRun(){
 const n=count-1,xs=[],ws=[]
 for(let k=0;k<=n;k++){xs.push(place?Math.cos(k*Math.PI/n):-1+2*k/n);let w=k%2?-1:1;if(place){if(k===0||k===n)w/=2}else for(let j=0;j<k;j++)w*=(n-j)/(j+1);ws.push(w)}
 const p=x=>{let a=0,b=0;for(let k=0;k<=n;k++){const d=x-xs[k];if(Math.abs(d)<1e-13)return hill(xs[k]);a+=ws[k]/d*hill(xs[k]);b+=ws[k]/d}return a/b}
 const a=[],b=[];let miss=0,at=0;for(let i=0;i<=1000;i++){const x=-1+i/500,y=p(x);a.push([x,y]);b.push([x,hill(x)]);if(Math.abs(y-hill(x))>miss){miss=Math.abs(y-hill(x));at=x}}
 plotChart('#nuRunPlot',[['polynomial',a,'red'],['function',b,'ink']],[-1,1,-.5,1.5],'x','height',xs.map(x=>[x,hill(x),'','ink']))
 $('#nuRunRead').innerHTML='The polynomial through '+count+' points has at most the degree '+n+'. Its largest error is <b>'+round(miss,3)+'</b>, near x = ±'+round(Math.abs(at),2)+'.'
}
sliders('#nuRun',[['Points',3,25,2,9]],n=>{count=n;drawRun()})
bank('#nuRunKind',['Evenly spaced','Chebyshev points'],k=>{place=k;drawRun()})
// Stiff equation
sliders('#nuStiff',[['Step h',.005,.2,.005,.05]],h=>{
 let y=0,z=0;const a=[[0,0]],b=[[0,0]],c=[],N=Math.round(3/h),far=[0]
 for(let i=1;i<=N;i++){const t=(i-1)*h;y+=-50*h*(y-Math.cos(t));z=(z+50*h*Math.cos(t+h))/(1+50*h);a.push([t+h,y]);b.push([t+h,z]);far.push(Math.abs(y))}
 plotChart('#nuStiffPlot',[['explicit',a,'red'],['implicit',b,'ink']],[0,3,-1,3],'time','y')
 const big=Math.max(...far),m=1-50*h
 $('#nuStiffRead').innerHTML='In each step the explicit method multiplies the distance by <b>'+round(m,2)+'</b> and the implicit one by '+round(1/(1+50*h),2)+'. '+(m<-1.001?'<b>The explicit solution grows out of control.</b> Its largest value up to time 3 is '+(big<1000?round(big,1):big<1e6?commas(big):small(big))+'.':m<-.999?'The explicit solution swings and does not settle.':m<-.001?'The explicit solution swings at first and then settles.':'Both follow the slow curve.')
})
practice('#nuPractice',[
['A formula has a truncation error of about h² and a rounding error of about 10⁻¹⁵/h. For which k is h = 10⁻ᵏ about best?','units (the number k)',5,.15,'Set both errors equal.','h³ = 10⁻¹⁵, so h = 10⁻⁵.'],
['A method of order 3 has an error of 0.08 with 50 steps. What error do you expect with 100 steps?','units',.01,.0005,'Half the step divides the error by 2³.','0.08/8 = 0.01.'],
['Use the trapezoidal results T(h) = 5.30 and T(h/2) = 5.15 for an extrapolation. What is the better value?','units',5.10,.002,'Use (4T(h/2) − T(h))/3.','(20.60 − 5.30)/3 = 5.10.'],
['Do one step of Newton’s method for x³ − 10 = 0 from x = 2. Where do you land?','units',2.1667,.002,'Subtract f(2)/f′(2).','2 − (−2)/12 = 2.1667.'],
['For y′ = −200y, what is the largest step for which the explicit Euler method does not grow?','units of time',.01,.0002,'The factor 1 − 200h must stay at least −1.','1 − 200h ≥ −1 gives h ≤ 0.01.']])
})();
