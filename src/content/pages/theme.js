// Runs at the top of the page, before anything is drawn. Storage may be closed, and then the page keeps its defaults.
(()=>{
 const asks=query=>matchMedia(query).matches
 const read=name=>{
  try{return localStorage.getItem('cscp-'+name)??localStorage.getItem('cp-'+name)}catch{return null}
 }
 wearSettings(read,{dark:asks('(prefers-color-scheme: dark)'),still:asks('(prefers-reduced-motion: reduce)')})
})()
