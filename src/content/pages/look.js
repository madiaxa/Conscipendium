// Puts the reader's settings on the page. build.py adds this file to shared.js, and to assets/theme.js,
// which runs before the page is first drawn. Without that a dark page would flash white on every visit.
function zoomFrom(read){
 const older=Math.round(Number(read('size')||1.13)/1.13*100)
 return Math.min(175,Math.max(90,Number(read('zoom'))||older||100))
}
// "read" returns a saved setting by its name. "device" says what the reader's device asks for. The answer tells whether the page is dark.
function wearSettings(read,device){
 const body=document.body,theme=read('theme')||'light'
 const dark=theme==='system'?device.dark:theme==='dark'||theme==='midnight'
 const still=read('reduce-motion')==='yes'||device.still&&read('reduce-motion')!=='full'
 const zoom=zoomFrom(read)
 const classes={
  dark,midnight:theme==='midnight',lessMotion:still,moving:!still,largeText:zoom>=130,
  'extra-contrast':read('contrast')==='yes','extra-links':read('links')==='yes','extra-spacing':read('spacing')==='yes'
 }
 for(const [name,on] of Object.entries(classes))body.classList.toggle(name,on)
 body.dataset.theme=theme
 body.dataset.palette=read('palette')||'classic'
 body.dataset.font=read('font')||'Original'
 body.dataset.width=read('width')||'Normal'
 body.dataset.density=read('density')||'Comfortable'
 document.documentElement.style?.setProperty('font-size',zoom+'%')
 return dark
}
