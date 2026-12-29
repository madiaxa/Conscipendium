'use strict';
;(function(){
 const rad=Math.PI/180
 const line=(x,y,u,v,c='muted',dash='',w=2.5)=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="var(--'+c+')" stroke-width="'+w+'" stroke-dasharray="'+(dash||'none')+'"/>'
 const label=(x,y,s)=>'<text x="'+x+'" y="'+y+'" font-size="18" fill="var(--ink)" text-anchor="middle">'+s+'</text>'
 let reverse=0,theta=30,index=1.5
 function trace(){
  const n=reverse?index:1,m=reverse?1:index,s=n*Math.sin(rad*theta)/m,b=Math.asin(Math.min(1,s)),critical=Math.asin(1/index)/rad
  const x=125*Math.sin(theta*rad),y=125*Math.cos(theta*rad)
  let svg=line(12,148,528,148)+line(270,4,270,292,'muted','6 5',1.5)+label(65,44,reverse?'Glass':'Air')+label(65,262,reverse?'Air':'Glass')
  svg+=line(270-x,148-y,270,148,'red','',4)+line(270,148,270+x,148-y,'ink','8 4')
  if(s<=1)svg+=line(270,148,270+125*Math.sin(b),148+125*Math.cos(b),'neg','',4)
  $('#glassPlot').innerHTML=svg
  $('#glassRead').textContent='Reflection '+theta+'°. '+(s>1?'Total internal reflection. The required sine would be '+round(s,3)+'.':'Transmission '+round(b/rad,2)+'° from the normal. '+(theta===0?'The rays share a line.':reverse?'The ray turns away from the normal.':'The ray turns toward the normal.'))+(reverse?' Critical angle '+round(critical,2)+'°.':'')
 }
 bank('#glassWay',['Air into glass','Glass into air'],i=>{reverse=i;trace()})
 sliders('#glassVars',[['Incidence (°)',0,85,1,30],['Glass index',1.2,2,.01,1.5]],(t,n)=>{theta=t;index=n;trace()})
 sliders('#lensVars',[['Focal length (mm)',20,80,5,50],['Object distance (mm)',10,300,5,150]],(f,u)=>{
  const inf=u===f,v=inf?0:f*u/(u-f),m=-v/u
  const left=Math.max(u,f,-v),right=Math.max(f*1.25,v),scale=Math.min(545/(left+right),115/(12*Math.max(1,Math.abs(m),right/u,right/f-1)))
  const X=x=>310+scale*(x+(left-right)/2),Y=h=>162-h*scale
  function arrow(x,h,c,hollow){
   const a=X(x),b=Y(h),q=Math.sign(h)*Math.min(9,Math.abs(h*scale)*.6)
   return line(a,162,a,b+q,c,'',4)+'<path d="M'+a+' '+b+'l-6 '+q+'h12Z" fill="var(--'+(hollow?'paper':c)+')" stroke="var(--'+c+')" stroke-width="2"/>'
  }
  let g=line(8,162,612,162,'muted','5 5',1.5)+line(X(0),22,X(0),302,'neg','',5)+label(X(0),18,'Lens')
  for(const x of [-f,f])g+=line(X(x),155,X(x),169,'ink')
  g+=line(X(-u),Y(12),X(0),Y(12),'red')+line(X(0),Y(12),X(right),Y(12*(1-right/f)),'red')+line(X(-u),Y(12),X(right),Y(-12*right/u),'neg')
  if(v<0)g+=line(X(0),Y(12),X(v),Y(12*m),'red','6 5')+line(X(-u),Y(12),X(v),Y(12*m),'neg','6 5')
  $('#lensPlot').innerHTML=g+arrow(-u,12,'ink',false)+(inf?'':arrow(v,12*m,'red',true))
  $('#lensRead').textContent=inf?'Parallel output. No finite image or magnification.':(v<0?'Virtual and upright. ':'Real and inverted. ')+'Image distance '+round(v,2)+' mm · Magnification '+round(m,2)+' · Signed height '+round(12*m,2)+' mm. '+(v>0?'Place the screen on the right.':'The extensions meet on the left.')
 })
 sliders('#fringeVars',[['Wavelength (nm)',400,700,10,600],['Screen distance (m)',1,4,.1,2],['Slit separation (mm)',.1,.8,.05,.3]],(lambda,L,d)=>{
  const spacing=lambda*L/(1000*d),limit=Math.min(12,spacing*5)
  graph('#fringePlot',[['Intensity',Array.from({length:601},(_,i)=>{const x=(i/300-1)*limit;return [x,Math.cos(Math.PI*x/spacing)**2]}),'red']],[-limit,limit,0,1],'Position (mm)','Relative brightness')
  $('#fringeRead').textContent='Spacing '+round(spacing,3)+' mm · First dark stripe '+round(spacing/2,3)+' mm from center. '+(spacing>limit?'The next maximum is outside this window.':'The maxima repeat on either side.')+' Check the axis scale as it adjusts.'
 })
 sliders('#resolveVars',[['Wavelength (nm)',400,700,10,550],['Aperture diameter (mm)',2,30,1,10],['Focal length (mm)',40,250,10,100],['Pixel pitch (μm)',1,10,1,4],['Lamp separation (mm)',1,40,1,12]],(l,d,f,p,a)=>{
  const min=1.22*l*.1/d,sep=f*a/100
  $('#resolveRead').textContent='Diffraction scale at 100 m · '+round(min,2)+' mm. '+(a>=min?'The gap meets the optical criterion.':'The gap is below the optical criterion.')+' Sensor gap '+round(sep,2)+' μm or '+round(sep/p,2)+' pixels. '+(sep<2*p?'Check undersampling.':'At least two pixels span the gap.')+' Assumes ideal focus and equal point sources.'
 })
 let filter=0,angle=45
 function pol(){
  const step=.5*Math.cos(angle*rad)**2,last=filter?step*Math.sin(angle*rad)**2:0
  $('#polRead').textContent='First filter transmits 50% of the original unpolarized beam. '+(filter?'After the middle filter '+round(100*step,2)+'% remains. ':'The angle applies only with the middle filter inserted. ')+'Final transmission '+round(100*last,2)+'%.'
 }
 bank('#polMode',['Crossed pair','Insert middle filter'],i=>{filter=i;pol()})
 sliders('#polVars',[['Middle angle from first (°)',0,90,1,45]],a=>{angle=a;pol()})
 sliders('#photoVars',[['Incident signal photons',0,50000,100,1000],['Quantum efficiency (%)',0,100,1,60],['Background electrons',0,2000,10,200],['Read noise (electrons)',0,30,1,5],['Equal reads',1,20,1,1]],(p,q,b,r,n)=>{
  const s=p*q/100,noise=Math.sqrt(s+b+n*r*r),level=(s+b)/n
  $('#photoRead').textContent='Expected signal '+round(s,0)+' electrons · Mean load per read '+round(level,1)+' electrons. '+(level>=10000?'At or above capacity. Clipping makes the linear estimate unreliable.':noise?'Total noise '+round(noise,2)+' electrons · SNR '+round(s/noise,2)+'. '+(level>9500?'Allow headroom for fluctuations.':'Assumes independent reads and no dead time.'):'Zero noise and zero signal. The ratio is undefined.')
 })
})();
