'use strict';
;(function(){
 const f=x=>.55*Math.sin(2.6*x)+.25*x;let s=5;const rnd=()=>{s=(s*48271)%2147483647;return s/2147483647-.5},A=steps(-1,1,11).map(x=>[x,f(x)+.42*rnd()]),B=steps(-.93,.93,10).map(x=>[x,f(x)+.42*rnd()])
 const leg=(x,n)=>{const L=[1,x];for(let i=2;i<=n;i++)L.push(((2*i-1)*x*L[i-1]-(i-1)*L[i-2])/i);return L.slice(0,n+1)}
 const fit=n=>{const m=n+1,M=Array.from({length:m},()=>Array(m+1).fill(0));for(const [x,y] of A){const L=leg(x,n);for(let i=0;i<m;i++){for(let j=0;j<m;j++)M[i][j]+=L[i]*L[j];M[i][m]+=L[i]*y}}
  for(let i=0;i<m;i++){let p=i;for(let r=i;r<m;r++)if(Math.abs(M[r][i])>Math.abs(M[p][i]))p=r;[M[i],M[p]]=[M[p],M[i]];for(let r=0;r<m;r++)if(r!==i){const q=M[r][i]/M[i][i];for(let c=i;c<=m;c++)M[r][c]-=q*M[i][c]}}return M.map((r,i)=>r[m]/r[i])}
 termSliders([['Bends the curve may have',0,10,1,2]],b=>{
  const n=b+1,W=fit(Math.min(n,11)),y=x=>leg(x,W.length-1).reduce((q,l,i)=>q+l*W[i],0),e=D=>Math.sqrt(D.reduce((q,[x,v])=>q+(y(x)-v)**2,0)/D.length),X=x=>310+x*280,Y=v=>120-v*105
  termShow(240,'Training data, test data and the fitted curve','<defs><clipPath id="termClip"><rect x="0" y="0" width="620" height="240"/></clipPath></defs><g clip-path="url(#termClip)">'+svgLine(steps(-1,1,300).map(x=>[X(x),Y(y(x))]),'red',3)+'</g>'+B.map(p=>svgDot(X(p[0]),Y(p[1]),6,'paper','neg')).join('')+A.map(p=>svgDot(X(p[0]),Y(p[1]),6)).join(''))
  const a=e(A),t=e(B);return 'Training error '+round(a,3)+', test error '+round(t,3)+'. '+(b===0?'A straight line misses the pattern. It underfits.':a<.02||t>2*a+.05?'The curve bends to reach the dots and misses the rings. It overfits.':'Both errors are similar. The curve has found the pattern.')
 })
})()
