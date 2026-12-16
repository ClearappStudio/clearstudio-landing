import {remember} from './theme.mjs'
// Render the real overview at the visitor's aspect ratio. Only the parent
// runs JS, so this view creates no extra 3D scenes or audio contexts.
export function compare(from){
  const options=[...document.querySelectorAll('#backdrops [data-sky]')]
  const returnTo=options.find(b=>b.dataset.sky===from)||options[0]
  const copy=document.documentElement.cloneNode(true)
  copy.querySelectorAll('script,noscript,dialog,link[rel="preload"],#sculptures,#reader,#backdrops').forEach(el=>el.remove())
  const page=copy.querySelector('body')
  page.className='static'
  copy.querySelector('#clock').textContent=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Madrid',hour:'2-digit',minute:'2-digit'}).format(new Date())
  document.title='Backdrops — Clear Studio'
  document.body.className='comparison'
  const top=document.createElement('header')
  const brand=document.querySelector('.brand')
  const defs=document.querySelector('body > svg')
  brand.href='?sky='+returnTo.dataset.sky
  const label=document.createElement('h1')
  label.textContent='Backdrops'
  const exit=document.createElement('a')
  exit.className='close'
  exit.href=brand.href
  exit.setAttribute('aria-label','Return to Clear Studio')
  exit.innerHTML='<svg><use href="#plus"/></svg>'
  top.append(brand,label,exit)
  const grid=document.createElement('nav')
  grid.setAttribute('aria-label','Choose a backdrop')
  document.body.replaceChildren(defs,top,grid)
  const previews=options.map(button=>{
    const key=button.dataset.sky
    const link=document.createElement('a')
    link.href='?sky='+key
    link.addEventListener('click',()=>remember(key))
    link.innerHTML='<span class="sample"><span class="sample-name">Clear <em>Studio</em></span></span><span class="choice">'+button.textContent+'<span aria-hidden="true"><svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.35"><path d="M3.5 14.5l11-11m-9 0h9v9"/></svg></span></span>'
    const sample=link.firstElementChild
    sample.style.backgroundImage='url('+button.querySelector('img').src+')'
    sample.firstElementChild.setAttribute('aria-hidden','true')
    if(key==='nocturne')sample.style.color='#fffaf4'
    const frame=document.createElement('iframe')
    frame.title=button.textContent
    frame.tabIndex=-1
    frame.inert=true
    frame.setAttribute('aria-hidden','true')
    page.dataset.sky=key
    frame.addEventListener('load',()=>frame.classList.add('loaded'),{once:true})
    frame.srcdoc='<!doctype html>'+copy.outerHTML
    sample.append(frame)
    grid.append(link)
    return {link,frame,sample}
  })
  function fit(){
    const w=window.innerWidth,h=window.innerHeight
    const first=previews[0]
    const space=first.link.clientHeight-first.link.lastElementChild.offsetHeight
    const scale=Math.min(first.link.clientWidth/w,space/h)
    for(const {link,sample,frame} of previews){
      link.style.setProperty('--sw',w*scale+'px')
      sample.style.height=h*scale+'px'
      frame.style.width=w+'px'
      frame.style.height=h+'px'
      frame.style.transform='scale('+scale+')'
    }
  }
  fit()
  new ResizeObserver(fit).observe(grid)
  document.addEventListener('keydown',e=>{if(e.key==='Escape')exit.click()})
}
