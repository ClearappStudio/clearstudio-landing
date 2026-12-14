import {apply,remember,preference} from './theme.mjs'
export function setupBackdrops(){
  const picker=document.getElementById('sky-picker')
  const trigger=document.getElementById('backdrop')
  const list=document.getElementById('backdrops')
  const options=[...list.querySelectorAll('[data-sky]')]
  const shuffle=document.getElementById('shuffle')
  let rotating=preference()==='shuffle'
  let selected=document.body.dataset.sky
  const active=()=>list.querySelector('[aria-pressed=true]')
  function sync(){
    const url=new URL(location.href)
    const choice=options.find(b=>b.dataset.sky===selected)||options[0]
    if(rotating){
      remember(selected,'.last')
      url.searchParams.delete('sky')
    }
    else if(url.searchParams.has('sky')||selected!=='tide')url.searchParams.set('sky',selected)
    if(url.href!==location.href)history.replaceState(null,'',url)
    apply(selected)
    shuffle.setAttribute('aria-checked',String(rotating))
    trigger.setAttribute('aria-label','Backdrop, '+choice.textContent)
    list.querySelector('a').href='?sky=compare&from='+choice.dataset.sky
    for(const b of options)b.setAttribute('aria-pressed',String(b===choice))
  }
  function close(focus=false){
    list.hidden=true
    trigger.setAttribute('aria-expanded','false')
    if(focus)trigger.focus({preventScroll:true})
  }
  function select(b){
    selected=b.dataset.sky
    rotating=false
    remember(selected)
    sync()
    close(true)
  }
  shuffle.addEventListener('click',()=>{
    rotating=!rotating
    remember(rotating?'shuffle':selected)
    sync()
  })
  function place(home,reading){
    const host=document.querySelector(home?'.foot-start':reading?'.reader-tools':'.topnav')
    if(home)host.append(picker)
    else host.insertBefore(picker,host.lastElementChild)
    list.querySelector('a').hidden=!home
  }
  trigger.addEventListener('click',e=>{
    if(!list.hidden){close();return}
    list.hidden=false
    trigger.setAttribute('aria-expanded','true')
    if(!e.detail)active().focus({preventScroll:true})
  })
  for(const b of options)b.addEventListener('click',()=>select(b))
  document.addEventListener('pointerdown',e=>{if(!picker.contains(e.target))close()})
  document.addEventListener('focusin',e=>{if(!picker.contains(e.target))close()})
  document.addEventListener('keydown',e=>{
    if(list.hidden)return
    if(e.key==='Escape'){e.preventDefault();close(true);return}
    if(e.target===shuffle||e.target.closest('a'))return
    const dir={ArrowDown:2,ArrowUp:-2,ArrowLeft:-1,ArrowRight:1}[e.key]
    if(!dir)return
    e.preventDefault()
    const source=options.includes(document.activeElement)?document.activeElement:active()
    options[(options.indexOf(source)+dir+options.length)%options.length].focus({preventScroll:true})
  })
  window.addEventListener('popstate',sync)
  sync()
  return {sync,close,place,get open(){return !list.hidden}}
}
