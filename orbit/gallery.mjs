import {rooms,roomPath,galleryPath} from './catalogue.mjs'
import {curation} from './curation.mjs'
import {ring} from './music.mjs'

const number=i=>String(i+1).padStart(2,'0')
const photo=i=>`<img draggable="false" src="work/${rooms[i].id}.webp" alt="${rooms[i].alt}">`
const button=(key,label,cls='')=>`<button class="${cls}" data-gl="${key}">${label}</button>`
const text=copy=>`<h2>${copy.title}</h2>${copy.body.map(p=>'<p>'+p+'</p>').join('')}`
const essay='<a href="#journal/designing-the-first-digital-exhibition">Behind the exhibition　→</a>'
const plan=()=>[0,3,6].map((start,j)=>`<div><small>${curation[start].movement}</small>${rooms.slice(start,[3,6,8][j]).map((r,k)=>button(start+k,photo(start+k)+number(start+k)+'　'+r.name)).join('')}</div>`).join('')
const tones=['#eed9bb','#ffedcf','#ecdff0','#d3ded7','#ffcab0','#28305b','#e6e2de','#dfeaf1']
export function visit(route,go){
 const host=document.querySelector('#reader'),sound=document.querySelector('#sound')
 const ac=new AbortController(),signal=ac.signal
 let i=route.index,mode='',previous='',bookmark='',current
 host.className='gl';host.hidden=false
 document.body.classList.add('visiting')
 sound.inert=false
 host.innerHTML='<div class="glFrame"></div><div class="glBar"></div><div class="glControls"></div>'
 const frame=host.firstChild,bar=frame.nextSibling,controls=host.lastChild
 function paint(next,k=i){
  if(next==='entrance')k=0
  if(k<0){k=0;next='entrance'}
  if(k>7){k=7;next='end'}
  if(next==='inside'&&!curation[k].pause)next='notes'
  if(next==='plan')bookmark=mode||'entrance'
  if(next==='close')previous=mode||'wall'
  const from=mode,delta=k-i,old=current
  i=k;mode=next
  const r=rooms[i],c=curation[i],entry=mode==='entrance',wall=mode==='wall',map=mode==='plan',end=mode==='end',notes=mode==='notes',zoom=mode==='close'
  const path=entry?galleryPath:roomPath(r)+(wall?'':'/'+mode)
  if(location.hash!=='#'+path)history.replaceState(null,'','#'+path)
  if(delta||from==='entrance')ring(i+1)
  document.title=(entry?'':map?'Floor plan · ':r.name+' · ')+'Rooms of Light — Clear Studio'
  host.setAttribute('aria-label',document.title)
  document.querySelector('#announce').textContent=document.title
  document.body.classList.toggle('glDark',zoom||i===5&&!map&&!entry)
  host.dataset.view=mode
  const art=photo(i)
  const mount=`<button class="glArt" data-gl="${entry?'enter':'close'}" aria-label="${entry?'Enter exhibition':'Look closer at '+r.name}">${art}</button>`
  const space=`<div class="glWall"></div><div class="glFloor"><div aria-hidden="true">${art}</div></div>`
  let scene=''
  if(entry)scene=`<div class="glDoor">${space}${mount}<i></i></div><div class="glIntro"><small>Digital Art Gallery　 /　 Exhibition 01</small><h1>Rooms of<br><em>Light</em></h1><p>Eight works in three movements.</p>${button('enter','Enter exhibition　→','glLine')}</div>`
  else if(map)scene=`<div class="glPlan">${plan()}</div>`
  else if(end)scene=`<div class="glEnd"><small>Rooms of Light　 /　 08</small><h2>The journey<br>stays <em>open.</em></h2><nav>${button('plan','Revisit the rooms')}${essay}<a href="https://clearstudio.app/projects/digital-art-gallery/rooms-of-light/digital-edition" target="_blank" rel="noopener noreferrer">Digital edition ↗︎</a></nav></div>`
  else if(zoom)scene='<div class="glFull"><div class="glDetail" tabindex="0">'+button('detail',art,'glMagnify')+'</div></div>'
  else if(mode==='inside')scene=`<div class="glPause">${art}</div><div class="glMeditation"><small>${r.name}　 /　 Inside the work</small>${text(c.pause)}${i===4?'<a href="#journal/finding-bloom">Read Finding Bloom →</a>':''}</div>`
  else if(wall)scene=space+mount+`<div class="glCaption"><h2>${r.name}</h2><p>${c.lead}</p></div>`
  else scene=`<div class="glSpread">${mount}<div class="glScroll" tabindex="0"><small>${r.name}　 /　 About the work</small>${text(c)}</div></div>`
  current=document.createElement('div')
  current.className='glScene gl-'+mode+' gl-'+r.id
  current.style.setProperty('--tone',tones[i])
  current.innerHTML=scene
  frame.replaceChildren(current)
  bar.innerHTML=button(map||zoom?'leave':'back',entry?'←　Projects':map||zoom?'←　Projects':wall?'←　Entrance':'←　'+r.name,'parent')+
   '<span>'+(entry?'Clear Studio':map?'Floor plan':zoom?r.name:c.movement)+'</span>'+
   (map||zoom?button('back','Close ×'):button('plan','<i></i> Floor plan','glMap'))
  const onward=wall?'About the work':notes&&c.pause?'Inside the work':i===7?'Finish':'Next room'
  controls.innerHTML=entry?essay:zoom?button('detail','＋　View detail','glSize'):map?'':end?'<a href="#projects">All projects　→</a>':
   button('prev','←','glArrow')+`<span>${number(i)} / 08</span>`+button('advance',onward+'　↓','glLine')+button('next','→','glArrow')
  controls.querySelectorAll('.glArrow').forEach((el,j)=>el.setAttribute('aria-label',j?(i===7?'Finish':'Next room'):(i?'Previous room':'Entrance')))
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   if(old&&delta&&from==='wall'&&wall){
    old.inert=true;frame.prepend(old)
    const x=Math.sign(delta)*100,opts={duration:950,easing:'cubic-bezier(.58,.02,.22,1)',fill:'both'}
    old.animate([{transform:'none'},{transform:'translateX('+(-x)+'%)'}],opts).onfinish=()=>old.remove()
    current.animate([{transform:'translateX('+x+'%)'},{transform:'none'}],opts)
    const pier=document.createElement('div')
    pier.className='glPier';frame.append(pier)
    pier.animate([{transform:'translateX('+x*.79+'vw)'},{transform:'translateX('+(-x*.79)+'vw)'}],opts).onfinish=()=>pier.remove()
   }else if(old&&from==='entrance'&&wall){
    old.inert=true;frame.append(old)
    const d=old.querySelector('.glDoor').getBoundingClientRect()
    old.style.transformOrigin=(d.x+d.width/2)+'px '+(d.y+d.height/2)+'px'
    old.animate([{opacity:1},{opacity:1,offset:.36},{opacity:0,transform:'translate('+(innerWidth/2-d.x-d.width/2)+'px,'+(innerHeight/2-d.y-d.height/2)+'px) scale(2.7)'}],{duration:1100,easing:'cubic-bezier(.56,0,.18,1)'}).onfinish=()=>old.remove()
   }else current.animate([{opacity:0,transform:'scale('+(zoom||notes?'.94':'1.035')+')'},{opacity:1,transform:'none'}],{duration:680,easing:'cubic-bezier(.22,.76,.18,1)'})
  }
  if(from&&document.activeElement===document.body)bar.firstChild.focus({preventScroll:true})
 }
 function back(){
  if(mode==='entrance')go('projects')
  else if(mode==='plan')paint(bookmark||'entrance')
  else if(mode==='close')paint(previous||'wall')
  else if(mode==='wall')paint('entrance',0)
  else paint('wall')
 }
 function advance(dir,horizontal=false){
  if(mode==='plan'||mode==='close')return back()
  if(mode==='entrance')return dir>0?paint('wall',0):go('projects')
  if(mode==='end')return dir<0?paint('wall',7):go('projects')
  if(horizontal)return paint('wall',i+dir)
  if(dir>0)return mode==='wall'?paint('notes'):mode==='notes'&&curation[i].pause?paint('inside'):paint('wall',i+1)
  if(mode==='wall')return paint('wall',i-1)
  paint(mode==='inside'?'notes':'wall')
 }
 host.addEventListener('click',e=>{
  const key=e.target.closest('[data-gl]')?.dataset.gl
  if(!key)return
  if(key==='detail'){
   const viewport=current.querySelector('.glDetail'),img=viewport.querySelector('img')
   const rect=img.getBoundingClientRect()
   const point=e.target===img&&e.detail?[(e.clientX-rect.x)/rect.width,(e.clientY-rect.y)/rect.height]:[.5,.5]
   const enlarged=viewport.classList.toggle('enlarged')
   controls.firstChild.textContent=enlarged?'−　Whole work':'＋　View detail'
   viewport.scrollLeft=point[0]*img.offsetWidth-viewport.clientWidth/2
   viewport.scrollTop=point[1]*img.offsetHeight-viewport.clientHeight/2
  }
  else if(key==='leave')go('projects')
  else if(key==='back')back()
  else if(key==='enter')paint('wall',0)
  else if(key==='prev'||key==='next')advance(key==='prev'?-1:1,true)
  else if(key==='advance')advance(1)
  else if(key==='plan'&&mode==='plan')back()
  else if(Number.isInteger(+key))paint('wall',+key)
  else paint(key)
 },{signal})
 paint(['entrance','notes','inside','end','plan','close'].includes(route.phase)?route.phase:'wall')
 return {back,advance,stop(){ac.abort();host.replaceChildren();host.hidden=true;host.className='';delete host.dataset.view;document.body.classList.remove('visiting','glDark');host.setAttribute('aria-label','Reading view')}}
}
