import {visitPath} from './navigation.mjs'
import {bindMoments} from './moments.mjs'
import {articles,rooms,galleryPath} from './catalogue.mjs'
import {getScenes,html,shell,pad} from './reading-content.mjs'
import {ring} from './music.mjs'
const root=document.querySelector('#reader')
const full=document.querySelector('#lightbox')
const q=selector=>root.querySelector(selector)
const minmax=(value,min,max)=>Math.max(min,Math.min(max,value))
const clamp=x=>minmax(x,0,1)
const smooth=x=>x*x*(3-2*x)
const mix=(a,b,t)=>a+(b-a)*t
const motion=()=>!document.body.classList.contains('static')
const colour=(a,b,t)=>'rgb('+[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),t))).join(',')+')'
function leaf(s){
  const node=document.createElement('article')
  node.className='leaf '+s.kind+(s.continued?' continued':'')+(s.room%2===1?' reverse':'')
  if(s.briefSeries){node.dataset.brief=s.briefSeries;node.dataset.part=s.part}
  if(s.series){node.dataset.series=s.series;node.dataset.part=s.part}
  node.innerHTML=html(s)
  node.inert=true
  return node
}

// Keep paragraphs intact whenever the device permits it. The measuring node uses
// the same text styles and space as the visible leaf, including on orientation changes.
function paginate(source,holder){
  const pages=[]
  for(const entry of source){
    let rest=entry.body.slice(),sub=0
    const base=entry.path
    do{
      const data={...entry,body:rest,offset:entry.body.length-rest.length,continued:sub>0,path:base+(sub?'-more-'+sub:'')}
      const test=leaf(data)
      holder.append(test)
      const fits=()=>test.firstElementChild.offsetHeight<=test.clientHeight+1
      if(!fits()&&['notes','text','plate','quote','sketch'].includes(entry.kind)&&rest.length) {
        const words=rest.slice()
        data.last=false
        while(words.length>1&&!fits()){
          words.pop()
          data.body=words.slice()
          test.innerHTML=html(data)
        }
        if(!fits()){
          const list=words[0].split(' ')
          let a=1,b=list.length
          while(a<b){
            const cut=Math.ceil((a+b)/2)
            data.body=[list.slice(0,cut).join(' ')]
            test.innerHTML=html(data)
            if(fits())a=cut
            else b=cut-1
          }
          let cut=a
          for(let k=a-1;k>=a*.57;k--)if(/[.?!]$/.test(list[k])){cut=k+1;break}
          if(cut===1&&list.length>10){cut=list.length;data.compact=true}
          data.body=[list.slice(0,cut).join(' ')]
          rest=[list.slice(cut).join(' '),...rest.slice(1)].filter(Boolean)
        }else rest=rest.slice(words.length)
        if(!rest.length)data.last=entry.last
      } else rest=[]
      test.remove()
      pages.push(data)
      sub++
    } while(rest.length)
  }
  return pages
}
export function createReader(route,go){
  const id=route.id, exhibition=id==='exhibition'
  const short=!exhibition&&(!route.phase||route.phase.startsWith('story-'))
  const source=getScenes(id,short),label=exhibition?'Rooms of Light':articles[route.index].name
  const exit=exhibition?galleryPath:'journal',parent=exhibition?'Exhibition':'Journal'
  let stopped=false,frame=0,cursor=0,unit=0,pages,leaves,tween=0,active=-1,tall,resizeTicket
  const subs=new AbortController(),on=(el,event,handler,opts={})=>el.addEventListener(event,handler,{...opts,signal:subs.signal})
  root.className=exhibition?'museum':short?'folio brief':'folio'
  root.setAttribute('aria-label',label)
  root.hidden=false
  root.innerHTML=shell(exhibition,label)
  const rail=q('.rail'),strip=q('.strip'),holder=q('.leaves'),wash=q('.paper-wash'),marks=[...root.querySelectorAll('.miniatures button')],paintings=[...root.querySelectorAll('.painting')],meter=q('.page-meter input')
  const next=q('.forward'),prev=q('.prev'),edition=q('.edition')
  if(edition){
    edition.textContent=short?'Full essay':'Short read'
    on(edition,'click',()=>{
      const alternate=getScenes(id,!short)
      const part=pages[active].part
      const matches=alternate.filter(p=>p.part>0||part===0)
      const closest=matches.reduce((a,b)=>Math.abs(a.part-part)<=Math.abs(b.part-part)?a:b)
      go(closest.path,true)
    })
  }
  const syncAmounts=bindMoments(root,on)
  const last=()=>pages.length-1
  const idxForRoom=k=>pages.findIndex(p=>p.room===k)
  function status(index){
    const s=pages[index]
    const path='#'+s.path
    visitPath(s.path,true)
    if(active===index)return
    if(active>=0) {
      leaves[active].inert=true
      leaves[active].setAttribute('aria-hidden','true')
      if(exhibition&&pages[active].room!==s.room)ring((s.room??0)+1)
    }
    active=index
    leaves[active].inert=false
    leaves[active].removeAttribute('aria-hidden')
    const title=rooms[s.room]?.name
    document.title=(title?title+' · '+label:label)+' — Clear Studio'
    q('.announcer').textContent=s.title+' · '+(index+1)+' of '+pages.length
    prev.textContent=index===0?parent:'Previous'
    const following=pages[index+1]
    let action='Continue'
    if(!following)action=exhibition?'Projects':'Journal'
    else if(s.kind==='room')action='About the work'
    else if(s.kind==='cover')action=short?'Begin':'Read essay'
    else if(following.kind==='pause')action='Inside the work'
    else if(exhibition&&following.room!==s.room)action=s.room===7?'Finish':'Next room'
    next.textContent=action
    if(exhibition){
      paintings.forEach((p,i)=>{p.inert=i!==s.room})
      marks.forEach((a,i)=>a.setAttribute('aria-current',String(i===s.room)))
    }else{
      meter.value=index+1
      meter.previousElementSibling.textContent=pad(index+1)
      meter.nextElementSibling.textContent=pad(pages.length)
      meter.style.setProperty('--pos',100*index/last()+'%')
      meter.setAttribute('aria-valuetext','Page '+(index+1)+' of '+pages.length)
    }
  }
  function draw(){
    frame=0
    if(stopped||!unit||!pages?.length)return
    let pos=minmax(rail.scrollTop/unit,0,last())
    if(!motion())pos=Math.round(pos)
    const near=Math.round(pos)
    if(tween===0)cursor=near
    status(near)
    const lo=Math.floor(pos),hi=Math.min(lo+1,last()),t=smooth(pos-lo)
    const c1=pages[lo].colour,c2=pages[hi].colour
    wash.style.setProperty('--paper',colour(c1[0],c2[0],t))
    wash.style.setProperty('--mist',colour(c1[1],c2[1],t))
    root.classList.toggle('nocturne',exhibition&&pages[near].room===5&&pages[near].kind==='pause')
    if(exhibition){
      const blend=mix(Number(pages[lo].kind==='pause'),Number(pages[hi].kind==='pause'),t)
      root.style.setProperty('--inside',blend)
    }
    leaves.forEach((node,i)=>{
      const d=i-pos,v=Math.abs(d)
      if(v>=.67){node.style.visibility='hidden';return}
      node.style.visibility='visible'
      const factor=smooth(clamp((.59-v)/.49))
      const bloom=pages[i].briefSeries==='bloom'&&[6,8].includes(pages[i].part)
      if(pages[i].briefSeries==='book'&&pages[i].part===1){
        const connect=motion()?smooth(clamp(-d*2)):0
        node.style.setProperty('--join',connect)
      }
      node.style.opacity=bloom?smooth(clamp((.44-v)/.38)):factor
      node.style.transform='translate3d(0,'+d*(exhibition?27:16)+'%,0) scale('+(1-.07*d)+')'
    })
    if(exhibition){
      paintings.forEach((p,i)=>{
        const start=p._start,finish=p._end
        const d=pos<start?start-pos:pos>finish?finish-pos:0
        if(Math.abs(d)>=.85){p.style.visibility='hidden';return}
        p.style.visibility='visible'
        const read=smooth(clamp(pos-start)),dir=(i%2===0?1:-1)
        const opacity=1-smooth(clamp((Math.abs(d)-.055)/.65))
        p.style.opacity=opacity
        const inside=pages[finish].kind==='pause'?smooth(clamp(pos-finish+1)):0
        const anchor=mix(31,24,read)
        const x=mix(tall?50:i%2?100-anchor:anchor,50,inside)
        const y=mix(tall?mix(32,20,read):49,50,inside)
        const framed=tall?mix(1,.41,read):mix(1,.68,read)
        const k=mix(framed,p._cover,inside)*(1-.28*d)
        const dx=d*dir*(tall?9:-12)
        p.style.transform='translate3d('+(x+dx)+'vw,'+(y+d*32)*unit/100+'px,0) translate(-50%,-50%) scale('+k+') rotateY('+d*dir*18+'deg) rotateZ('+d*dir*3+'deg)'
      })
    }
  }
  function requestDraw(){if(!frame)frame=requestAnimationFrame(draw)}
  function reset(){
    cancelAnimationFrame(tween)
    tween=0
    rail.style.scrollSnapType=''
  }
  function jump(index,instant=false){
    index=minmax(index,0,last())
    reset()
    cursor=index
    const start=rail.scrollTop,end=index*unit
    if(instant||!motion()||Math.abs(end-start)>unit*1.6){
      rail.scrollTop=end
      draw()
      if(!instant&&motion())q('.pin').animate([{opacity:.55},{opacity:1}],{duration:480,easing:'ease-out'})
      return
    }
    rail.style.scrollSnapType='none'
    const immerse=[pages[index],pages[Math.round(start/unit)]].some(p=>p?.kind==='pause')
    let startTime
    const tick=time=>{
      if(stopped)return
      startTime??=time
      const t=clamp((time-startTime)/(immerse?1170:exhibition?840:670))
      rail.scrollTop=mix(start,end,smooth(t))
      if(t<1)tween=requestAnimationFrame(tick)
      else {tween=0;rail.style.scrollSnapType=''}
      draw()
    }
    tween=requestAnimationFrame(tick)
  }
  function advance(delta,horizontal=false,manual=false){
    if(full.open)return
    if(horizontal&&exhibition){
      const k=(pages[cursor].room??8)+delta
      if(k<0)return go(exit)
      return jump(k>=8?last():idxForRoom(k),true)
    }
    const to=cursor+delta
    if(to<0){go(exit);return}
    if(to>last()) {if(manual)go(exhibition?'projects':'journal');return}
    jump(to)
  }
  function layout(path){
    if(stopped)return
    reset()
    const old=pages?.[active]
    const wanted=path||old?.path||source[0].path
    tall=matchMedia('(max-aspect-ratio: 1/1)').matches
    rail.style.scrollSnapType='none'
    unit=Math.max(1,rail.clientHeight)
    root.style.setProperty('--screen',unit+'px')
    holder.replaceChildren()
    pages=paginate(source,holder)
    leaves=pages.map(s=>{
      const element=leaf(s)
      element.setAttribute('aria-hidden','true')
      if(s.compact)element.classList.add('compact')
      holder.append(element)
      return element
    })
    syncAmounts()
    strip.querySelectorAll('.stop').forEach(el=>el.remove())
    strip.style.height=unit*pages.length+'px'
    const stops=document.createDocumentFragment()
    pages.forEach((s,i)=>{
      const marker=document.createElement('div')
      marker.className='stop'
      marker.style.top=i*unit+'px'
      stops.append(marker)
    })
    strip.append(stops)
    if(meter)meter.max=pages.length
    paintings.forEach((p,i)=>{
      // The three full-bleed pieces are 4:3. Size the image to the viewport
      // before decoding so deep links land without a change of scale.
      const fitWidth=Math.min(p.clientWidth,unit*(tall?.38:.66)*4/3,1448)
      p._cover=1.03*Math.max(rail.clientWidth,unit*4/3)/fitWidth
      p._start=idxForRoom(i)
      p._end=(i===7?last():idxForRoom(i+1))-1
    })
    let start=pages.findIndex(s=>s.path===wanted)
    if(start===-1)start=pages.findIndex(s=>s.path===wanted.replace(/-more-\d+$/,''))
    if(start===-1&&exhibition)start=idxForRoom(route.index)
    active=-1
    jump(Math.max(start,0),true)
  }
  function resize(){cancelAnimationFrame(resizeTicket);resizeTicket=requestAnimationFrame(()=>layout())}
  const initial=exhibition?source.find(p=>p.room===route.index&&p.kind==='room').path:'journal/'+id
  const frontPage=route.phase?initial+'/'+route.phase:initial
  layout(frontPage)
  on(window,'resize',resize)
  if(document.fonts?.status==='loading')document.fonts.ready.then(()=>{if(!stopped)resize()})
  on(rail,'scroll',requestDraw,{passive:true})
  on(rail,'pointerdown',()=>{if(tween)reset()})
  on(next,'click',()=>advance(1,false,true))
  on(prev,'click',()=>advance(-1,false,true))
  on(q('.reader-head .close'),'click',()=>go(exit))
  if(meter)on(meter,'input',()=>jump(+meter.value-1,true))
  marks.forEach((button,k)=>on(button,'click',()=>jump(idxForRoom(k))))
  function stop(){
    stopped=true
    subs.abort()
    reset()
    cancelAnimationFrame(frame)
    cancelAnimationFrame(resizeTicket)
    if(full.open)full.close()
    root.replaceChildren()
    root.hidden=true
  }
  return {advance,stop,exit,rail,id}
}
