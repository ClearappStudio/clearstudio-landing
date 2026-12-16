import {edition,editionPath,pages} from './edition.mjs'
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
const thresholds={
 0:['A room appears.','Light enters.','Walls, openings, distances and directions remain readable. Light enters spaces that still feel possible to understand.'],
 3:['The room is still there.','It simply stops obeying.','Architecture gives way to relationships between surfaces, forms, colour and light. The room becomes a material rather than a setting.'],
 6:['Edges soften.','Objects recede.','The distinction between room, surface and atmosphere becomes increasingly uncertain.']
}
const tour=[['entrance',0,'Entrance']]
rooms.forEach((room,i)=>{
 if(thresholds[i])tour.push(['threshold',i,'Movement '+curation[i].movement.split(' ')[0]])
 tour.push(['wall',i,room.name])
 if(curation[i].pause)tour.push(['inside',i,'Inside '+room.name])
})
tour.push(['end',7,'Closing'])
const pathIndex=(mode,i)=>tour.findIndex(([m,k])=>m===mode&&i===k)
export function visit(route,go){
 const host=document.querySelector('#reader'),sound=document.querySelector('#sound')
 const ac=new AbortController(),signal=ac.signal
 const prints=rooms.map(r=>{const img=new Image();img.src='work/'+r.id+'.webp';return img})
 let returnTo=['entrance',0], i=route.index,mode='',previous='',bookmark='',current
 host.className='gl';host.hidden=false
 document.body.classList.add('visiting')
 sound.inert=false
 host.innerHTML='<div class="glFrame"></div><div class="glBar"></div><div class="glControls"></div>'
 const frame=host.firstChild,bar=frame.nextSibling,controls=host.lastChild
 function paint(next,k=i){
  if(next==='entrance')k=0
  if(next==='threshold'&&!thresholds[k])next='wall'
  if(next==='end')k=7
  if(pages.includes(next)&&mode&&!pages.includes(mode))returnTo=[mode,i]
  if(k<0){k=0;next='entrance'}
  if(k>7){k=7;next='end'}
  if(next==='inside'&&!curation[k].pause)next='notes'
  if(next==='plan')bookmark=mode||'entrance'
  if(next==='close')previous=mode||'wall'
  const from=mode,delta=k-i,old=current
  i=k;mode=next
  const r=rooms[i],c=curation[i],entry=mode==='entrance',wall=mode==='wall',map=mode==='plan',end=mode==='end',notes=mode==='notes',zoom=mode==='close'
  const digital=pages.includes(mode),threshold=mode==='threshold'
  const path=digital?editionPath+(mode==='edition'?'':'/'+mode):entry?galleryPath:roomPath(r)+(wall?'':'/'+mode)
  if(location.hash!=='#'+path)history.replaceState(null,'','#'+path)
  if(!digital&&!map&&delta)ring(i+1)
  document.title=digital?'Digital Edition — Rooms of Light':(entry?'':map?'Floor plan · ':r.name+' · ')+'Rooms of Light — Clear Studio'
  host.setAttribute('aria-label',document.title)
  document.querySelector('#announce').textContent=document.title
  document.body.classList.toggle('glDark',zoom||i===5&&!map&&!entry&&!digital)
  host.dataset.view=mode
  if(prints[i+1])prints[i+1].decode().catch(()=>{})
  const art=photo(i)
  const mount=`<button class="glArt" data-gl="${entry?'enter':'close'}" aria-label="${entry?'Enter exhibition':'Look closer at '+r.name}">${art}</button>`
  const space=`<div class="glWall"></div><div class="glFloor"><div aria-hidden="true">${art}</div></div>`
  let scene=''
  if(digital)scene=edition(mode)
  else if(threshold){
   const [first,second,body]=thresholds[i]
   scene=`<div class="glThreshold"><small>Movement ${c.movement}</small><h2>${first}<span>${second}</span></h2><p>${body}</p></div>`
  }
  else if(entry)scene=`<div class="glDoor">${space}${mount}<i></i></div><div class="glIntro"><small>Digital Art Gallery　 /　 Exhibition 01</small><h1>Rooms of<br><em>Light</em></h1><p>Eight works in three movements.</p>${button('enter','Enter exhibition　→','glLine')}<div class="glHint">Swipe or use the arrows to move through the rooms.</div></div>`
  else if(map)scene=`<div class="glPlan">${plan()}</div>`
  else if(end)scene=`<div class="glEnd"><small>Rooms of Light　 /　 08</small><h2>The first work enters a space.<br><em>The last one looks beyond it.</em></h2><p>Everything between them is an attempt to understand what light can change.</p><nav>${button('plan','Revisit the rooms')}${essay}${button('edition','Digital Edition →')}</nav></div>`
  else if(zoom)scene='<div class="glFull"><div class="glDetail" tabindex="0">'+button('detail',art,'glMagnify')+'</div></div>'
  else if(mode==='inside')scene=`<div class="glPause">${art}</div><div class="glMeditation"><small>${r.name}　 /　 Inside the work</small>${text(c.pause)}${i===4?'<a href="#journal/finding-bloom">Read Finding Bloom →</a>':''}</div>`
  else if(wall)scene=space+mount+`<div class="glCaption"><h2>${r.name}</h2><p>${c.lead}</p>${button('notes','About the work','glNote')}</div>`
  else scene=`<div class="glSpread">${mount}<div class="glScroll" tabindex="0"><small>${r.name}　 /　 About the work</small>${text(c)}</div></div>`
  current=document.createElement('div')
  current.className='glScene gl-'+mode+' gl-'+r.id
  current.style.setProperty('--tone',tones[i])
  current.innerHTML=scene
  frame.replaceChildren(...(old?[old]:[]),current)
  if(old){old.inert=true;old.setAttribute('aria-hidden','true')}
  bar.innerHTML=button(map||zoom?'leave':'back',digital?'←　Exhibition':map||zoom||entry?'←　Projects':notes?'←　'+r.name:'←　Entrance','parent')+
   '<span>'+(digital?'Rooms of Light':entry?'Clear Studio':map?'Floor plan':zoom?r.name:threshold||end?'Rooms of Light':c.movement)+'</span>'+
   (digital?button(mode==='licence'?'edition':'licence',mode==='licence'?'Digital Edition':'Licence'):map||zoom?button('back','Close ×'):button('plan','<i></i> Floor plan','glMap'))
  const pos=pathIndex(mode,i)
  const pair=(left,right)=>button('prev','←　'+left,'glPrev')+button('next',right+'　→','glNext')
  controls.innerHTML=entry?essay+button('edition','Digital Edition'):zoom?button('detail','＋　View detail','glSize'):map?button('edition','Digital Edition'):notes?button('back','←　Return to '+r.name):digital?
    (mode==='edition'?button('works','Individual editions　→'):button('edition','←　All editions')):
    pair('Previous',end?'Digital Edition':tour[pos+1][2])
  if(!digital&&!map&&!zoom&&!entry&&!notes){
   controls.firstChild.insertAdjacentHTML('afterend',`<span>${number(i)} / 08</span>`)
  }
  if(old&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const forward=pos>=pathIndex(from,i-delta)?1:-1
   const walk=from==='wall'&&wall
   const opts={duration:walk?1050:850,easing:'cubic-bezier(.42,0,.2,1)',fill:'both'}
   const shift=walk?9:1.6
   const departing={opacity:0,transform:'translateX('+(-forward*shift)+'%) scale(.985)'}
   const arriving={opacity:0,transform:'translateX('+(forward*shift)+'%) scale(1.015)'}
   if(from==='entrance'&&threshold){
    const d=old.querySelector('.glDoor').getBoundingClientRect()
    old.style.transformOrigin=(d.x+d.width/2)+'px '+(d.y+d.height/2)+'px'
    departing.transform='translate('+(innerWidth/2-d.x-d.width/2)+'px,'+(innerHeight/2-d.y-d.height/2)+'px) scale(2.4)'
    opts.duration=1250
   }
   const steady={opacity:1,transform:'none'}
   old.animate([steady,departing],opts).onfinish=()=>old.remove()
   current.animate([arriving,steady],opts)
   if(threshold)current.querySelector('h2 span').animate([{opacity:0},{opacity:.6}],{delay:430,duration:900,fill:'both'})
  }else old?.remove()
  if(from&&document.activeElement===document.body)bar.firstChild.focus({preventScroll:true})
 }
 function back(){
  if(pages.includes(mode))paint(...returnTo)
  else if(mode==='entrance')go('projects')
  else if(mode==='plan')paint(bookmark||'entrance')
  else if(mode==='close')paint(previous||'wall')
  else if(mode==='notes')paint('wall')
  else paint('entrance',0)
 }
 function advance(dir){
  if(mode==='plan'||mode==='close')return
  if(mode==='notes')return back()
  if(pages.includes(mode)){
   const page=pages.indexOf(mode)+dir
   if(page<0)return back()
   if(pages[page])paint(pages[page])
   return
  }
  const next=tour[pathIndex(mode,i)+dir]
  if(next)paint(next[0],next[1])
  else if(dir>0)paint('edition')
  else go('projects')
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
  else if(key==='enter')paint('threshold',0)
  else if(key==='prev'||key==='next')advance(key==='prev'?-1:1)
  else if(key==='edition'&&mode==='plan'){paint('edition');returnTo=[bookmark||'entrance',i]}
  else if(key==='plan'&&mode==='plan')back()
  else if(Number.isInteger(+key))paint('wall',+key)
  else paint(key)
 },{signal})
 paint([...pages,'threshold','entrance','notes','inside','end','plan','close'].includes(route.phase)?route.phase:'wall')
 return {back,advance,stop(){ac.abort();host.replaceChildren();host.hidden=true;host.className='';delete host.dataset.view;document.body.classList.remove('visiting','glDark');host.setAttribute('aria-label','Reading view')}}
}
