export const skies=['tide','veil','dawn','nocturne']
const key='clear-studio.backdrop'
export function preference(suffix=""){
  try{return localStorage.getItem(key+suffix)}catch{return null}
}
export function remember(value,suffix=""){
  try{localStorage.setItem(key+suffix,value)}catch{}
}
export function initial(request, saved=preference(), random=Math.random,last=preference(".last")){
  if(skies.includes(request))return request
  if(saved==='shuffle'){
    const choices=skies.filter(sky=>sky!==last)
    return choices[Math.floor(random()*choices.length)]
  }
  return skies.includes(saved)?saved:'tide'
}
export function apply(sky){
  document.body.dataset.sky=sky
  const colour={tide:'#bdcff0',nocturne:'#0b132b',veil:'#faf3ed',dawn:'#8fbeef'}[sky]
  document.documentElement.style.backgroundColor=colour
  document.querySelector('meta[name=theme-color]').content=colour
}
