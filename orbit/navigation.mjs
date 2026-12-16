// Permanent public paths, with fragments only for individual reading and gallery states.
export function routeKey(){
 const hash=location.hash.slice(1).replace(/^\//,'')
 return /^(home|projects|studies|journal|about|gallery)(\/|$)/.test(hash)?hash:location.pathname.replace(/^\/|\/$/g,'')||'home'
}
export function visitPath(path,replace=false){
 const parts=path.split('/')
 const depth=parts[0]==='journal'?2:4
 const base=path==='home'?'':parts.slice(0,depth).join('/')
 if(!/^[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(path))return
 const url='/'+(base?base+'/':'')+location.search+(parts.length>depth?'#'+path:'')
 if(location.pathname+location.search+location.hash!==url)history[replace?'replaceState':'pushState'](null,'',url)
}
