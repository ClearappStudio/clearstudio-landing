import {routeKey,visitPath} from './navigation.mjs'
import {helpPage} from './daylight-help.mjs'
const views=[
 ['day','Day','See your Apple Calendar events, tasks and handwritten notes together.'],
 ['week-agenda','Weekly agenda','Annotate the week with Apple Pencil, then switch back to editing events.'],
 ['week-tasks','Weekly tasks','Give a task a day, even when you don’t know what time it will fit.'],
 ['month','Month','Look ahead across calendars. All-day events appear first.'],
 ['notebook','Notebook','Link a page to a meeting, mix typing and drawing, or turn selected handwriting into a task.'],
 ['habits','Habits','Follow small routines across a month and carry them into the next.']
]
const titles=['Daylight','A change of plan','In the margin','Tasks','Inside the app','For iPad']
const ext=(url,label,cls='')=>`<a class="${cls}" target="_blank" rel="noopener noreferrer" href="${url}">${label}</a>`
const action=(key,label,cls='')=>`<button class="${cls}" data-dl="${key}">${label}</button>`
const title=(label,heading,copy)=>`<small>${label}</small><h2 tabindex="-1">${heading}</h2><p>${copy}</p>`
export function openDaylight(panel,exit,work){
 const hours=['09:00','11:00','14:00','16:00']
 let step=0,slot=0,view=0,strokes=[]
 let page='',lang='en',topic=0,count=0,chosen=0
 const tasks=['Test the light at the entrance','Send the sketch to the gallery']
 const status=['','']
 const store=ext(work.store,'View on the App Store　↗︎','primary')
 panel.innerHTML=`<article class="cm dl"><div class="cmTop"><a class="crumb" href="#projects">← All projects</a><span><img src="work/daylight.png" alt="">Daylight</span></div><div class="cmStage"></div><nav class="cmNav" aria-label="Daylight pages">${action('prev','←')}<span aria-live="polite"></span>${action('next','→')}</nav></article>`
 const root=panel.firstChild,stage=root.children[1],nav=root.lastChild
 const top=root.firstChild,original=top.innerHTML
 function route(){
  const parts=routeKey().split('/')
  const next=['support','privacy'].includes(parts[2])?parts[2]:''
  if(next!==page)topic=0
  page=next
  lang=parts[3]==='es'||(!parts[3]&&new URLSearchParams(location.search).get('lang')==='es')?'es':'en'
  render()
 }
 function help(){
  const es=lang==='es',info=helpPage(page,lang,topic)
  count=info.count
  document.title='Daylight · '+info.label+' — Clear Studio'
  top.innerHTML=`<a class="crumb" href="#projects/daylight">← Daylight</a><a href="#projects/daylight/${page}/${es?'en':'es'}">${es?'English':'Español'}</a>`
  stage.innerHTML=info.content
  stage.querySelector('select').onchange=e=>{topic=+e.target.value;help();stage.querySelector('select').focus({preventScroll:true})}
  stage.querySelectorAll('details').forEach(d=>d.name='daylight-faq')
  nav.children[1].textContent=info.label+'　·　0'+(topic+1)+' / 0'+count
  nav.firstChild.disabled=topic===0
  nav.lastChild.disabled=topic===count-1
  nav.lastChild.textContent='→'
  nav.firstChild.setAttribute('aria-label',es?'Anterior':'Previous')
  nav.lastChild.setAttribute('aria-label',es?'Siguiente':'Next')
 }
 function taskScene(){
  const state=status[chosen]
  return `<div class="dlSpread dlTasks"><div class="dlSheet"><div>Rooms of Light　 /　 Notes</div>
  ${strokes.length?'<svg viewBox="0 0 400 255" aria-label="Your sketch">'+ink()+'</svg>':'<em>One shaft of light. A quiet opening.</em>'}
  ${tasks.map((task,i)=>`<button data-dl="line${i}" aria-pressed="${i===chosen}">${task}${status[i]?' ✓':''}</button>`).join('')}</div>
  <div>${title('Notebook　 /　 Interactive example','From note<br> to <em>task.</em>','In Daylight, select handwriting to create a task. Try it here with either sample line on the page.')}
  <div class="dlResult" aria-live="polite">${state?'<small>Inbox</small>'+action('tick',(state==='done'?'✓　':'○　')+tasks[chosen],state)+action('remove','Remove task','dlRemove'):action('create','Create task　→','primary')}</div></div></div>`
 }
 function render(){
  root.classList.toggle('dh',!!page)
  if(page)return help()
  document.title='Daylight — Clear Studio'
  top.innerHTML=original
  document.title='Daylight — Clear Studio'
  nav.firstChild.disabled=nav.lastChild.disabled=false
  const [file,label,description]=views[view]
  const recap=strokes.length?`<div class="dlSheet dlRecap"><div>Tuesday　 /　 ${hours[slot]}</div><svg viewBox="0 0 400 255" role="img" aria-label="Your entrance sketch">${ink()}</svg><div>Rooms of Light　 /　 Entrance</div></div>`:''
  const scenes=[
   `<div class="dlSpread dlCover"><div>${title('A planner for iPad','Daylight','A little room for your day. Your calendar, tasks and handwritten notes, together on one page.')}<div class="dlLinks">${action('next','Try a day　→','primary')}${store.replace('class="primary"','class="dlLink"')}</div></div><button data-dl="next" aria-label="Try a day in Daylight" class="dlWindow"><img src="work/daylight.png" alt=""></button></div>`,
   `<div class="dlSpread"><div class="dlAgenda"><div>Tuesday <em>Studio day</em></div><div class="dlHours">${[9,10,11,12,13,14,15,16].map(h=>'<span>'+String(h).padStart(2,'0')+':00</span>').join('')}<b>Gallery visit</b><b>Lunch</b><b>Call with the printer</b><strong>Review the proofs</strong></div></div><div>${title('09:00　 /　 Interactive example','Plans <em>change.</em>','The proofs came in late. Give the review a new time and see how it fits around your meetings.')}<div class="dlOptions">${hours.map((h,i)=>action('time'+i,h)).join('')}</div><p class="dlFine">In Daylight, you can drag an event to a new time or day and resize it. Edits sync back to its writable Apple calendar.</p></div></div>`,
   `<div class="dlSpread dlMargin"><div>${title('After the review　 /　 Sketchbook','A thought in<br>the <em>margin.</em>','What if the exhibition opened with a single shaft of light? Sketch an entrance on the paper with your finger, pencil or mouse.')}<p class="dlFine">Your sketch stays in this preview until you leave Daylight.</p></div><div class="dlSheet"><div>Rooms of Light　 /　 Entrance</div><svg class="workspace" viewBox="0 0 400 255" aria-label="Sketch paper" role="img"></svg><div>${action('undo','Undo')}${action('clear','Clear page')}</div></div></div>`,
   step===3?taskScene():"",
   `<div class="dlSpread dlGallery"><button class="dlScreen" aria-label="Enlarge ${label}"><img src="work/${file}-en-v2.webp" alt="Daylight · ${label}"></button><div>${title('Inside Daylight　 /　 0'+(view+1),'Six ways to see <em>your day.</em>',description)}<div class="dlOptions">${views.map((v,i)=>action('view'+i,v[1])).join('')}</div><p class="dlFine">Tap the screen to enlarge · Sample content</p></div></div>`,
   `<div class="dlEnd ${recap?'dlSpread':''}">${recap}<div><small>Daylight　 /　 Clear Studio</small><h2 tabindex="-1">${recap?'A day to <em>keep.</em>':'A fresh <em>page.</em>'}</h2><p>Made for iPadOS 17 or later. English and Spanish.<br>Work offline or enable iCloud to sync across your iPads.</p>${store}<p class="dlFine">One-time purchase · €14.99 in Spain</p><div class="dlLinks"><a href="#journal/daylight-making-room-for-the-unfinished">Read the essay</a><a href="#projects/daylight/support">Support</a><a href="#projects/daylight/privacy">Privacy</a><a href="mailto:hello@clearstudio.app?subject=Daylight">Contact</a></div></div></div>`
  ]
  stage.innerHTML=scenes[step]
  nav.children[1].textContent='0'+(step+1)+' / 06　·　'+titles[step]
  nav.firstChild.setAttribute('aria-label',step?'Previous':'All projects')
  nav.lastChild.setAttribute('aria-label',step===5?'All projects':'Next')
  nav.lastChild.textContent=step===5?'⟲':'→'
  if(step===1)reschedule()
  if(step===2)sketch()
  if(step===4)select('view',view)
 }
 function select(key,n){
  root.querySelectorAll('.dlOptions button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.dl===key+n)))
 }
 function reschedule(){
  select('time',slot)
  root.querySelector('small').textContent=hours[slot]+'　 /　 Interactive example'
  root.style.setProperty('--hour',[0,2,5,7][slot])
  root.querySelector('strong').setAttribute('aria-label','Review the proofs at '+[9,11,14,16][slot]+':00')
 }
 function ink(){return strokes.map(points=>'<polyline points="'+points.join(' ')+'"/>').join('')}
 function sketch(){
  const svg=root.querySelector('svg')
  let pen=null
  function redraw(){
   svg.innerHTML=ink()
   root.querySelectorAll('.dlSheet button').forEach(b=>b.disabled=!strokes.length)
  }
  function mark(e){
   if(e.pointerId!==pen)return
   const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
   strokes.at(-1).push(pt.x.toFixed(1)+','+pt.y.toFixed(1))
   svg.lastChild.setAttribute('points',strokes.at(-1).join(' '))
  }
  svg.onpointerdown=e=>{
   if(pen!==null||e.button!==0)return
   pen=e.pointerId;svg.setPointerCapture(pen);strokes.push([]);redraw();mark(e);mark(e)
  }
  svg.onpointermove=mark
  svg.onlostpointercapture=e=>{if(e.pointerId===pen)pen=null}
  redraw()
 }
 function advance(dir){
  if(page){
   if(topic+dir>=0&&topic+dir<count){topic+=dir;help()}
   return
  }
  if(step+dir<0||step+dir>=titles.length)return exit()
  step+=dir;render()
 }
 root.onclick=e=>{
  const k=e.target.closest('[data-dl]')?.dataset.dl
  if(!k)return
  if(k==='next'||k==='prev')advance(k==='next'?1:-1)
  else if(k.startsWith('line')||['create','remove','tick'].includes(k)){
   if(k.startsWith('line'))chosen=+k.slice(4)
   else status[chosen]=k==='remove'?'':k==='tick'&&status[chosen]==='open'?'done':'open'
   stage.innerHTML=taskScene()
   stage.firstChild.style.animation='none'
   if(!e.detail)stage.querySelector('[data-dl="'+(k.startsWith('line')?k:status[chosen]?'tick':'create')+'"]').focus({preventScroll:true})
  }
  else if(k.startsWith('time')){slot=+k.slice(4);reschedule()}
  else if(k.startsWith('view')){
   view=+k.slice(4)
   const [file,label,desc]=views[view],screen=root.querySelector('.dlScreen')
   screen.firstChild.src='work/'+file+'-en-v2.webp'
   screen.firstChild.alt='Daylight · '+label
   screen.setAttribute('aria-label','Enlarge '+label)
   root.querySelector('small').textContent='Inside Daylight　 /　 0'+(view+1)
   root.querySelector('p').textContent=desc;select('view',view)
  }else if(k==='undo'||k==='clear'){if(k==='undo')strokes.pop();else strokes=[];sketch()}
 }
 route()
 return {advance,route,back(){if(!page)return false;visitPath('projects/daylight');route();return true}}
}
