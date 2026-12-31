;(function(){
 sliders('#tornado-may2025Angle',[['Shadow angle (°)',5,10,.1,7.2]],a=>{
  $('#tornado-may2025Read').textContent='The Earth measures '+Math.round(360/a*5000).toLocaleString('en-US')+' stadia around.'
 })
})();
