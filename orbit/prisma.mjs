import {routeKey,visitPath} from './navigation.mjs'
import {guides} from './prisma-help.mjs'
import {crystal} from './crystal.mjs'
const year=[[3200,2850],[3200,2660],[3200,2550],[4050,2930],[3200,2760],[3200,2480],[3500,3120],[3200,3020],[3200,2690],[4050,2860],[3200,2600],[3500,3090]]
const total=year.reduce((s,[income,cost])=>s+income-cost,0)
const chips=['#6df0ce','#a491ff','#ffc574','#ff91ad']
export function openPrisma(panel,exit,work){
 let step=0,month=5,es=false,shot=0,stop
 const angles={x:.24,y:-.54}
 const budget=year.map(([a,b])=>({trip:Math.floor((a-b)*.3),reserve:Math.floor((a-b)*.2),category:-1}))
 const t=(en,sp)=>es?sp:en
 const money=n=>new Intl.NumberFormat(es?'es-ES':'en-IE',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(n)
 const btn=(k,label,cls='')=>`<button data-px="${k}" class="${cls}">${label}</button>`
 const link=(url,copy,cls='')=>`<a href="${url}" class="${cls}" target="_blank" rel="noopener noreferrer">${copy}</a>`
 const label=i=>new Intl.DateTimeFormat(es?'es':'en',{month:'long'}).format(new Date(2026,i,1))
 const heading=(tag,h,p)=>`<small>${tag}</small><h2 tabindex="-1">${h}</h2><p>${p}</p>`
 panel.innerHTML='<div class="pxGlow"></div><article class="cm px"><div class="cmTop"></div><div class="cmStage"></div><nav class="cmNav"></nav></article>'
 const root=panel.lastChild,[top,stage,nav]=root.children
 const tag=()=>t('Illustration · Fictional data','Ejemplo · Datos ficticios')
 const monthTag=()=>label(month)+' 2026　 /　 '+tag()
 let page='',topic=0
 const guidePath=(name,spanish=es)=>'#projects/prisma/'+name+(spanish?'/es':'/en')
 const guideLink=name=>`<a href="${guidePath(name)}">${name==='support'?t('Support','Soporte'):t('Privacy','Privacidad')}</a>`
 function route(){
  const [,,name,lang]=routeKey().split('/')
  const next=['support','privacy'].includes(name)?name:''
  if(next!==page)topic=0
  page=next
  if(page)es=(lang||new URLSearchParams(location.search).get('lang'))==='es'
  render()
 }
 function guide(){
  const privacy=page==='privacy',label=privacy?t('Privacy','Privacidad'):t('Support','Soporte')
  const {title,intro,date,topics}=guides[page+'-'+root.lang]
  const [question,answer]=topics[topic]
  document.title=title+(privacy?' — PRISMA':'')+' · Clear Studio'
  top.innerHTML=`<a class="crumb" href="#projects/prisma">← PRISMA</a><span><img src="work/prisma.webp" alt="">${label} ${btn('lang',es?'EN':'ES')}</span>`
  const labels=privacy?t(['Your data','CSV and Apple Intelligence','Deletion and backups','Apple','Your rights'],['Tus datos','CSV y Apple Intelligence','Borrado y copias','Apple','Tus derechos']):t(['Bank connection','Budget vs. actual','Storage','Backups','Contact'],['Conexión bancaria','Presupuesto y gasto','Almacenamiento','Copias de seguridad','Contacto'])
  stage.innerHTML=`<div class="dhSpread">
   <div><small>PRISMA　 /　 iPad</small><h2>${title}</h2><p>${intro}</p>
   <div class="pxLinks">${privacy?date:'<a href="'+topics[4][1].match(/href="([^"]+)"/)[1]+'">hello@clearstudio.app ↗︎</a>'}${guideLink(privacy?'support':'privacy')}</div></div>
   <div class="dhPage"><select aria-label="${t('Topic','Tema')}">${labels.map((v,i)=>`<option value="${i}" ${i===topic?'selected':''}>${v}</option>`).join('')}</select>
    <div class="dhRead" tabindex="0"><h3>${question}</h3>${answer}</div>
   </div></div>`
  stage.querySelector('select').onchange=e=>{topic=+e.target.value;guide();stage.querySelector('select').focus({preventScroll:true})}
  nav.innerHTML=btn('prev','←')+`<span aria-live="polite">0${topic+1} / 05　·　${label}</span>`+btn('next',topic===4?'↩︎':'→')
  nav.firstChild.ariaLabel=topic?t('Previous','Anterior'):'PRISMA'
  nav.lastChild.ariaLabel=topic===4?'PRISMA':t('Next','Siguiente')
 }
 function render(){
  stop?.()
  root.lang=es?'es':'en'
  panel.style.setProperty('--intensity',[.2,.46,.64,.84,1,.65,.36,.12][step])
  root.classList.toggle('pxHelp',!!page)
  if(page)return guide()
  document.title='PRISMA — Clear Studio'
  const titles=t(['Perspective','Plan','Understand','Decide','Overview','Inside PRISMA','Privacy','App Store'],['Perspectiva','Planificar','Entender','Decidir','Resumen','La app','Privacidad','App Store'])
  const store=link(work.store,t('View on the App Store','Ver en App Store')+'　↗︎','primary')
  const help=guideLink('support')+guideLink('privacy')
  top.innerHTML=`<a class="crumb" href="#projects">← ${t('All projects','Proyectos')}</a><span><img src="work/prisma.webp" alt="">PRISMA　${btn('lang',es?'EN':'ES')}</span>`
  nav.innerHTML=btn('prev','←')+`<span aria-live="polite">0${step+1} / 08　·　${titles[step]}</span>`+btn('next',step===7?'⟲':'→')
  nav.firstChild.ariaLabel=t('Previous','Anterior')
  nav.lastChild.ariaLabel=step===7?t('Projects','Proyectos'):t('Next','Siguiente')
  const [income,cost]=year[month],room=income-cost,b=budget[month]
  const rows=list=>list.map(([name,value],i)=>`<div class="pxRow" style="--key:${chips[i]}"><span>${name}</span><b>${money(value)}</b></div>`).join('')
  const cats=t(['Travel','Work','Leisure'],['Viajes','Trabajo','Ocio'])
  const bars=year.map(([a,c],i)=>`<button data-px="month${i}" aria-label="${label(i)} · ${money(a-c)}" aria-pressed="${i===month}" style="--bar:${(a-c)/12}%"><i></i>${label(i).slice(0,3)}</button>`).join('')
  const switchMonth=btn('plan',t('Change month','Cambiar mes')+'　↗︎','pxChange')
  const prism=`<div class="pxGlass"><canvas class="pxCrystal" width="1040" height="1040" aria-label="${t('Rotating glass prism','Prisma de cristal giratorio')}"></canvas><span>${t('Drag to rotate','Arrastra para girar')}</span></div>`
  let copy,art
  if(step===0){
   copy=heading(t('Personal finance for iPad','Finanzas personales para iPad'),'PRISMA',t('Your money, in perspective. Plan a year, look closer at a month and decide what to do with the difference.','Tu dinero, en perspectiva. Planifica el año, explora un mes y decide qué hacer con la diferencia.'))+`<div class="pxLinks">${btn('next',t('Explore a year','Explorar un año')+'　→','primary')}${link(work.store,'App Store ↗︎')}</div>`
   art=prism
  }
  if(step===1){
   copy=heading(tag(),t('A year in <em>view.</em>','El año de <em>un vistazo.</em>'),t('Some months leave more room than others. Pick a bar to see what’s left after expenses. We’ll take that month through the rest of the demo.','Hay meses con más margen que otros. Elige una barra para ver cuánto queda tras los gastos. Seguiremos con ese mes en la demo.'))
   art=`<div class="pxPanel"><small>2026　 /　 ${t('Monthly surplus','Margen mensual')}</small><div class="pxBars">${bars}</div><div id="pxMonth"></div></div>`
  }
  if(step===2){
   copy=heading(monthTag(),t('Where did <em>it go?</em>','¿En qué <em>lo gasté?</em>'),t('You’ve imported a CSV. One payment needs a category. Choose where it belongs and watch the breakdown change.','Tras importar un CSV queda un pago por clasificar. Elige una categoría y observa cómo cambia el desglose.'))+switchMonth
   art=`<div class="pxPanel"><small>${t('Transactions','Movimientos')}　 /　 ${label(month)}</small><div class="pxRow pxTx">Northside Studio <b>−${money(42)}</b></div><div class="pxPills">${cats.map((c,i)=>btn('cat'+i,c)).join('')}</div><div id="pxSplit" aria-live="polite"></div></div>`
  }
  if(step===3){
   copy=heading(monthTag(),t('Give it <em>a purpose.</em>','Dale un <em>destino.</em>'),t('You have '+money(room)+' left this month. Split it between a trip, a safety cushion and money to keep available.','Te quedan '+money(room)+' este mes. Reparte el dinero entre un viaje, un colchón y lo que prefieras dejar disponible.'))+switchMonth
   art=`<div class="pxPanel pxFunds">${['trip','reserve'].map((key,j)=>`<label>${j?t('Emergency reserve','Fondo de emergencia'):t('Next trip','Próximo viaje')}<output></output><input type="range" min="0" max="${room}" step="1" value="${b[key]}" data-fund="${key}"></label>`).join('')}<div id="pxTotals"></div></div>`
  }
  if(step===4){
   const saved=b.trip+b.reserve,free=room-saved
   copy=heading(monthTag(),t('Your <em>perspective.</em>','Tu <em>perspectiva.</em>'),t('After expenses and savings, '+money(free)+' remains available in '+label(month)+'. '+(b.category<0?'One payment still needs a category.':'The €42 payment is included in '+cats[b.category]+'.'),'Después de gastos y ahorro quedan '+money(free)+' disponibles en '+label(month)+'. '+(b.category<0?'Queda un pago por clasificar.':'El pago de 42 € figura en '+cats[b.category]+'.')))+`<div class="pxLinks">${btn('plan',t('Month','Mes'))}${btn('review',t('Categories','Categorías'))}${btn('funds',t('Savings','Ahorro'))}</div>`
   art=`<div class="pxPanel pxBoard"><small>PRISMA　 /　 ${label(month)} 2026</small><div class="pxGrid"><div class="pxRing" style="--e:${cost/income*100}%;--s:${(cost+saved)/income*100}%"><b>${money(income)}</b></div><div>${rows([[t('Expenses','Gastos'),cost],[t('Savings','Ahorro'),saved],[t('Available','Disponible'),free]])}</div></div><div class="pxBars">${bars}</div>${projection()}</div>`
  }
  if(step===5){
   const names=t(['Overview','Privacy','Accounts','History','Transactions','Categories'],['Resumen','Privacidad','Cuentas','Histórico','Movimientos','Categorías'])
   copy=heading('PRISMA　 /　 iPad',t('Inside <em>PRISMA.</em>','Por <em>dentro.</em>'),t('Explore the app. Tap any screen to enlarge it.','Explora las vistas de la app. Toca una captura para ampliarla.'))+`<div class="pxPills">${names.map((n,j)=>btn('shot'+j,n)).join('')}</div>`
   art=`<button class="dlScreen pxShot" aria-label="${t('Enlarge','Ampliar')}"><img src="work/prisma-0${shot+1}.webp" alt="${names[shot]}"></button>`
  }
  if(step===6){
   copy=heading(t('Privacy','Privacidad'),t('On <em>your terms.</em>','A <em>tu manera.</em>'),t('Your budget lives on your iPad. Import a CSV when you choose, without connecting your bank.','Tu presupuesto se guarda en tu iPad. Importa un CSV cuando quieras, sin conectar el banco.'))+`<div class="pxLinks">${help}</div>`
   art='<div class="pxSafe"><img src="work/prisma.webp" alt="PRISMA"></div>'
  }
  if(step===7){
   copy=heading('PRISMA　 /　 iPad',t('A clearer <em>direction.</em>','Un rumbo <em>más claro.</em>'),t('€4.99 in Spain · One-time purchase','4,99 € en España · Pago único'))+store+`<div class="pxLinks"><a href="#journal/prisma-the-balance-is-only-the-beginning">${t('Read the essay','Leer el ensayo')}</a>${help}</div>`
   art=prism
  }
  stage.innerHTML=`<div class="pxScene px${step}"><div class="pxCopy">${copy}</div>${art}</div>`
  if(step===0||step===7)stop=crystal(stage.querySelector('canvas'),angles)
  if(step===1)stage.querySelector('#pxMonth').innerHTML=`<div class="pxBig">${label(month)} <b>${money(room)}</b></div>`+rows([[t('Income','Ingresos'),income],[t('Expenses','Gastos'),cost]])
  if(step===2){
   pressed('cat',b.category)
   const amounts=[100,90,160].map((v,j)=>v+(b.category===j?42:0))
   stage.querySelector('#pxSplit').innerHTML=rows([...cats.map((n,j)=>[n,amounts[j]]),[t('Other expenses','Otros gastos'),cost-392],...(b.category<0?[[t('To review','Por revisar'),42]]:[])])
  }
  if(step===3)update()
  if(step===5)pressed('shot',shot)
 }
 function pressed(k,n){stage.querySelectorAll('.pxPills button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.px===k+n))}
 function projection(){
  const annual=budget.reduce((s,b)=>s+b.trip+b.reserve,0)
  return `<div class="pxForecast">${t('2026 · Planned savings','2026 · Ahorro previsto')}<b>${money(annual)}</b></div><progress max="${total}" value="${annual}"></progress>`
 }
 function update(){
  const b=budget[month],free=year[month][0]-year[month][1]-b.trip-b.reserve
  stage.querySelectorAll('input').forEach(el=>{
   const n=b[el.dataset.fund]
   el.value=n;el.previousElementSibling.textContent=money(n);el.setAttribute('aria-valuetext',money(n))
  })
  stage.querySelector('#pxTotals').innerHTML=`<div class="pxBig">${t('Available','Disponible')} <b>${money(free)}</b></div>`+projection()
 }
 root.oninput=e=>{
  const key=e.target.dataset.fund
  if(!key)return
  const b=budget[month],other=key==='trip'?'reserve':'trip'
  b[key]=+e.target.value
  b[other]=Math.min(b[other],year[month][0]-year[month][1]-b[key])
  update()
 }
 function advance(dir){
  if(page){
   if(topic+dir<0||topic+dir>4){visitPath('projects/prisma');route()}
   else {topic+=dir;guide()}
   return
  }
  if(step+dir<0||step+dir>7)return exit()
  step+=dir;render()
 }
 root.onclick=e=>{
  const k=e.target.closest('[data-px]')?.dataset.px
  if(!k)return
  if(k==='prev'||k==='next')return advance(k==='prev'?-1:1)
  if(k==='lang'&&page){visitPath(guidePath(page,!es).slice(1));route();return}
  if(k==='lang')es=!es
  else if(k.startsWith('month'))month=+k.slice(5)
  else if(k.startsWith('cat'))budget[month].category=+k.slice(3)
  else if(k.startsWith('shot'))shot=+k.slice(4)
  else step={plan:1,review:2,funds:3}[k]
  render()
  stage.firstChild.style.animation='none'
  if(!e.detail)root.querySelector('[data-px="'+k+'"]')?.focus({preventScroll:true})
 }
 route()
 return {advance,route,back(){if(!page)return false;visitPath('projects/prisma');route();return true},stop(){stop?.();panel.style.removeProperty('--intensity')}}
}
