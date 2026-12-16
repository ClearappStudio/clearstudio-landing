import {routeKey,visitPath} from './navigation.mjs'
import {openPrisma} from "./prisma.mjs"
import {openDaylight} from "./daylight.mjs"
import {visit} from './gallery.mjs'
import {openBook} from './book.mjs'
import {openMail} from './mail.mjs'
import {openStudy} from './blue.mjs'
let study=null
import {startWorld,changeWorld,spin,onSculpture,rotateSculpture} from './world.mjs'
import {setupAudio,ring} from './music.mjs'
import {catalogs,routes,sections,resolve,showPath} from './catalogue.mjs'
import {navigation,content,filterList,collection} from './views.mjs'
import {createReader} from './reader.mjs'
import {setupBackdrops} from './backdrops.mjs'

history.scrollRestoration='manual'
const $=q=>document.querySelector(q)
const dir=$('#directory'),map=$('#map'),panel=$('#focus'),exit=$('#recenter'),menu=$('#index'),clock=$('#clock'),wash=$('#wash')
const timezone=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Madrid',hour:'2-digit',minute:'2-digit'})
const updateClock=()=>clock.textContent=timezone.format(new Date())
updateClock()
setInterval(updateClock,12000)
const backdrops=setupBackdrops()
startWorld()
setupAudio($('#sound'))
const nav=navigation()
$('#steps').innerHTML=nav.steps
$('#directory-links').innerHTML=nav.menu

let current=-1,selected=-1,inited=false,lastMove=-1200,fromKey=false
let mouseSample=-1,reader=null
const full=$('#lightbox')
const shades=['#c2dcff','#decfe9','#fbebd9','#dfe7fc']
function lighting(n,i,reading=false){
  const item=catalogs[n]?.[i]
  const gallery=n===0&&item?.id==='digital-art-gallery'
  wash.style.backgroundColor=gallery?'#ffdbc1':item?.wash||shades[n]||'#e4edff'
  wash.style.opacity=n<0?'0':n===1&&item?'.27':'.12'
  changeWorld(gallery?3:n===3?4:n,!!reading||(!!item&&n===0&&!gallery),item?.tone)
}
function render(){
  const {section:n,item:i,exhibit,reading:article}=resolve(routeKey())
  const reading=exhibit?(article||{id:"exhibition",index:0,phase:"entrance"}):article
  const isHome=n<0,work=catalogs[n]?.[i],previous=current
  backdrops.close()
  backdrops.sync()
  if(dir.open)dir.close()
  if(full.open)full.close()
  if(inited&&n===current&&i===selected&&!reader&&!reading){study?.route?.();return}
  $('#universe').scrollTop=0

  reader?.stop()
  reader=null
  const label=work?.name||sections[n]||'Overview'
  document.title=isHome?'Clear Studio — Ideas for a clearer digital life':label+' — Clear Studio'
  document.body.classList.toggle('inward',!isHome)
  document.body.classList.toggle('reading',!!reading)
  for(const area of document.querySelectorAll('#universe>header,#universe>main,#steps,#sound'))area.inert=!!reading
  document.body.classList.toggle('exhibit',exhibit&&!reading)
  map.classList.toggle('returning',isHome&&inited)
  map.classList.toggle('inactive',!isHome)
  map.inert=!isHome
  map.setAttribute('aria-hidden',String(!isHome))
  panel.hidden=isHome
  exit.hidden=isHome
  exit.setAttribute('aria-label',i<0?'Return to overview':'Return to '+sections[n])
  $('#explore').hidden=!isHome
  $('#steps').hidden=isHome
  $('#about-link').hidden=n===3
  study?.stop?.()
  study=null
  panel.classList.toggle('blueStudy',n===1&&i>=0)
  panel.classList.toggle('mailProject',work?.id==='clear-mail')
  panel.classList.toggle('bookProject',work?.id==='context-first-computing')
  panel.classList.toggle('dayProject',work?.id==='daylight')
  panel.classList.toggle('prismaProject',work?.id==='prisma')
  if(work?.id==='prisma')study=openPrisma(panel,()=>go('projects'),work)
  else
  if(work?.id==='daylight')study=openDaylight(panel,()=>go('projects'),work)
  else
  if(work?.id==='context-first-computing')study=openBook(panel,()=>go('projects'))
  else if(work?.id==='clear-mail')study=openMail(panel,()=>go('projects'))
  else if(n===1&&i>=0)study=openStudy(panel,()=>go('studies'),work)
  else panel.innerHTML=reading?'':content(n,i)
  if((n===0||n===1)&&i<0)filterList(n,panel)
  panel.classList.toggle('changing',n!==current)
  document.querySelectorAll('#steps a,#directory-links a').forEach(el=>{
    const active=el.hash==='#'+routes[n+1]
    if(active) el.setAttribute('aria-current','page')
    else el.removeAttribute('aria-current')
  })
  current=n;selected=i;mouseSample=-1
  lighting(n,i,reading||study)
  if(reading)reader=exhibit?visit(reading,go):createReader(reading,go)
  if(inited){
    lastMove=performance.now()
    ring(n+1+(i<0?0:i+1))
    $('#announce').textContent=label
    if(fromKey) {
      const heading=panel.querySelector('h2')
      const origin=document.querySelector('header a[href="#'+routes[previous+1]+'"]')
      const dest=reading?$('#reader .parent'):isHome?(origin?.offsetWidth?origin:$('.brand')):heading
      dest?.focus({preventScroll:true})
    }
  }
  inited=true
}
function go(part,replace=false){
  if(dir.open)dir.close()
  visitPath(part,replace)
  render()
}
function up(){
  if(dir.open){dir.close();return}
  if(study?.back?.())return
  if(reader?.back){reader.back();return}
  if(reader){go(reader.exit);return}
  if(selected>=0)go(routes[current+1])
  else go('home')
}
function step(dir,horizontal=false) {
  if(reader){reader.advance(dir,horizontal);return}
  if(study){study.advance(dir);return}
  const item=catalogs[current]?.[selected],cat=collection(current,item),next=cat?.indexOf(item)+dir
  if(!horizontal&&current===0&&item?.id==='digital-art-gallery'){
    go(dir>0?showPath+'/arrival':'projects')
    return
  }
  if(selected>=0&&cat?.length){
    if(next>=0&&next<cat.length || horizontal) {
      go(routes[current+1]+'/'+cat[(next+cat.length)%cat.length].id,true)
      return
    }
    if(next<0){go(routes[current+1]);return}
  }
  const route=routes[(current+1+dir+routes.length)%routes.length]
  go(route)
}
menu.onclick=()=>{
  menu.setAttribute('aria-expanded','true')
  dir.showModal()
}
dir.querySelector('.close').onclick=()=>dir.close()
dir.addEventListener('close',()=>menu.setAttribute('aria-expanded','false'))
dir.addEventListener('click',e=>{
  if(e.target!==dir)return
  const rect=dir.getBoundingClientRect()
  if(e.clientX<rect.left||e.clientY<rect.top||e.clientX>rect.right||e.clientY>rect.bottom)dir.close()
})
$('#explore').onclick=()=>go('projects')
exit.onclick=up
window.addEventListener('popstate',render)
full.addEventListener('click',()=>full.close())
document.addEventListener('click',e=>{
  const button=e.target.closest('.painting,.journal-art,.bound,.dlScreen')
  if(!button||full.open)return
  const image=button.querySelector('img')
  const img=full.querySelector('img')
  img.src=image.src
  img.alt=image.alt
  full.showModal()
})
let consumed=-500
document.addEventListener('click',e=>{
  if(performance.now()-consumed<310 && e.detail>0) {e.preventDefault();e.stopPropagation();return}
  const filter=e.target.closest('[data-filter]')
  if(filter){filterList(current,panel,+filter.dataset.filter);return}
  const a=e.target.closest('a[href^="#"]')
  if(a && !e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey) {
    e.preventDefault()
    go(a.hash.slice(1))
  } else if(!e.target.closest('a,button')&&current>=0&&panel.contains(e.target)) {
    spin(.65)
  }
},true)
function sample(i) {
  if(current!==1 || selected>=0 || mouseSample===i)return
  mouseSample=i
  lighting(1,i)
  if(i>=0)spin(.24)
}
function findSample(e){
  const row=e.target.closest('[data-sample]')
  sample(row?Number(row.dataset.sample):-1)
}
panel.addEventListener('pointerover',findSample)
panel.addEventListener('focusin',findSample)
panel.addEventListener('focusout',()=>sample(-1))
panel.addEventListener('pointerleave',()=>sample(-1))

// Treat an inertial trackpad gesture as a single trip, even through its long tail.
let lastWheel=-500, travel=0, locked=false
window.addEventListener('wheel',e=>{
  const note=e.target.closest('.glScroll')
  if(e.target.closest('.workspace,.glDetail,.dhRead,select')||note&&note.scrollHeight>note.clientHeight)return
  if(e.ctrlKey||e.metaKey||dir.open||full.open||backdrops.open)return
  e.preventDefault()
  const t=performance.now()
  const horizontal=Math.abs(e.deltaX)>Math.abs(e.deltaY)
  const delta=(horizontal?e.deltaX:e.deltaY)*(e.deltaMode===1?18:e.deltaMode===2?innerHeight:1)
  if(t-lastWheel>158||Math.sign(travel)!==Math.sign(delta)){travel=0;locked=false}
  lastWheel=t
  if(locked||t-lastMove<680)return
  travel+=delta
  if(Math.abs(travel)<32)return
  locked=true;fromKey=false
  step(Math.sign(travel),horizontal)
},{passive:false})
let swipe
window.addEventListener('pointerdown',e=>{
  fromKey=false
  if(!e.isPrimary||dir.open||backdrops.open||e.target.closest('#sky-picker,input,label,.workspace,.glScroll,.dhRead,select,.pxCrystal')||e.button!==0||full.open||(reader&&e.target.closest('input,a,button:not(.painting,.journal-art,.glArt)'))){swipe=null;rotateSculpture();return}
  swipe={x:e.clientX,y:e.clientY,id:e.pointerId,canRotate:!reader&&onSculpture(e.clientX,e.clientY)&&!e.target.closest('a,button')}
  if(swipe.canRotate)e.target.setPointerCapture(e.pointerId)
})
window.addEventListener('pointermove',e=>{
  if(!swipe?.canRotate||swipe.id!==e.pointerId)return
  const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y
  if(Math.hypot(dx,dy)>4)swipe.rotating=true
  if(swipe.rotating){
    rotateSculpture(dx-(swipe.dx||0),dy-(swipe.dy||0))
    swipe.dx=dx;swipe.dy=dy
  }
})
window.addEventListener('pointercancel',()=>{swipe=null;rotateSculpture()})
window.addEventListener('pointerup',e=>{
  if(!swipe||swipe.id!==e.pointerId||dir.open)return
  if(swipe.rotating){rotateSculpture();swipe=null;consumed=performance.now();return}
  const dx=swipe.x-e.clientX,dy=swipe.y-e.clientY
  swipe=null
  const horizontal=Math.abs(dx)>Math.abs(dy)
  if(reader&&!reader.back&&!horizontal&&(e.pointerType!=='mouse'||window.getSelection()?.toString()))return
  const delta=horizontal?dx:dy
  if(Math.abs(delta)<Math.max(33,Math.min(innerHeight,innerWidth)*.06))return
  consumed=performance.now()
  if(consumed-lastMove>395)step(Math.sign(delta),horizontal)
})
document.addEventListener('dragstart',e=>e.preventDefault())
document.addEventListener('keydown',e=>{
  fromKey=true
  if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||dir.open||full.open||backdrops.open)return
  if(e.key==='Escape'){e.preventDefault();up();return}
  if(e.target.matches('input,select,textarea')||e.target.closest('.dhRead')&&['ArrowUp','ArrowDown','PageUp','PageDown',' '].includes(e.key))return
  if(e.key==='Home'||e.key==='End'){e.preventDefault();go(e.key==='Home'?'home':'about');return}
  if(e.key===' '&&e.target.closest('button,a,summary'))return
  const d=({ArrowUp:-1,ArrowLeft:-1,PageUp:-1,ArrowDown:1,ArrowRight:1,PageDown:1,' ':e.shiftKey?-1:1})[e.key]
  if(!d)return
  e.preventDefault()
  if(e.repeat&&performance.now()-lastMove<760)return
  step(d,e.key==='ArrowLeft'||e.key==='ArrowRight')
})
render()
// Keep a drag attached to its original track, even outside the thumb.
panel.addEventListener('pointerdown',event=>{
  const track=event.target.closest('.qb input[type=range]')
  if(!track||!event.isPrimary||event.button!==0)return
  event.preventDefault()
  const id=event.pointerId
  track.setPointerCapture(id)
  track.focus({preventScroll:true})
  const move=e=>{
    if(e.pointerId!==id)return
    const box=track.getBoundingClientRect()
    const ratio=Math.max(0,Math.min(1,(e.clientX-box.left-11)/(box.width-22)))
    track.value=+track.min+ratio*(track.max-track.min)
    track.dispatchEvent(new Event('input',{bubbles:true}))
  }
  track.addEventListener('pointermove',move)
  track.addEventListener('lostpointercapture',()=>track.removeEventListener('pointermove',move),{once:true})
  move(event)
})
