import {boundBook} from './views.mjs'
import {bookParts,introductionExcerpt} from './book-data.mjs'

const events=[
 ['Monday','Meeting note','A launch for 200','The team plans to invite 200 customers next month.'],
 ['Tuesday','Technical review','A limit of five','Capacity tests cover just five customers. A wider launch needs more testing.'],
 ['Wednesday','Email','A smaller pilot','The team agrees to start with five. How will they judge whether the pilot succeeds?'],
 ['Two weeks later','Task','Prepare the pilot.','The task is still there. Do you remember why the plan changed, or what you still need to decide?']
]
const titles=['The book','The idea','Contents','Introduction','Editions']
const num=n=>String(n).padStart(2,'0')
const move=(n,copy,cls='next')=>'<button class="'+cls+'" data-to="'+n+'">'+copy+'</button>'
const heading=(k,t)=>'<div class="bkLabel">'+k+'</div><h2 tabindex="-1">'+t+'</h2>'
const ext=(url,name,shop,detail='')=>`<a target="_blank" rel="noopener noreferrer" href="${url}">
  <span>${name}${detail?'<small>'+detail+'</small>':''}</span>${shop}
  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 16 16 4M5 4h11v11"/></svg>
</a>`
const hero=()=>'<div class="bkHero">'+boundBook()+'<div>'+heading('An idea & a book　 /　 Francisco G. Olmedo','Context-first<br><em>Computing</em>')+'<p>What if software began with the situation you need to understand, rather than the information you need to organise?</p><div class="bkActions">'+move(1,'Explore the idea　→','primary')+move(3,'Read an excerpt')+move(4,'Editions')+'</div></div></div>'

function idea(index){
 const [day,format,title,line]=events[index]
 const joined=index===events.length-1
 const stack=events.slice(0,3).map(([time,type,t],i)=>'<button data-event="'+i+'" aria-label="'+time+' · '+type+'" aria-pressed="'+(i===index)+'"><small>'+num(i+1)+'</small><span>'+type+'</span></button>').join('')
 const tabs=events.map(([time],i)=>'<button data-event="'+i+'" aria-pressed="'+(i===index)+'">'+time+'</button>').join('')
 return '<div class="bkIdea"><div class="bkStack" data-layer="'+index+'">'+stack+'</div><div class="bkMoment">'+heading('Fictional example　 /　 '+format,title)+'<p>'+line+'</p>'+(joined?'<div class="bkRecall" hidden>The plan changed from 200 to five after capacity testing. Before inviting anyone, agree on a measure of success.</div><button class="primary bkRestore" aria-expanded="false">Bring back the context　→</button>':'<button class="next" data-event="'+(index+1)+'">'+events[index+1][0]+'　→</button>')+'</div><nav class="bkTime" aria-label="Follow the decision">'+tabs+'</nav></div>'
}
function contents(index){
 const part=bookParts[index]
 const list=bookParts.map((p,i)=>'<button data-part="'+i+'" aria-pressed="'+(i===index)+'"><span>'+p.number+'</span><b>'+p.title+'</b></button>').join('')
 return '<div class="bkIndex"><div>'+heading('Five parts　 /　 Twenty chapters','Inside the <em>book.</em>')+'<div class="bkTabs">'+list+'</div></div><div class="bkSheet"><small>'+part.number+'</small><h3>'+part.title+'</h3><p>'+part.description+'</p><ol>'+part.chapters.map((c,i)=>'<li><span>'+num(i+part.start)+'</span>'+c+'</li>').join('')+'</ol></div></div>'
}
const editions=()=>`<div class="bkBuy">${boundBook()}<div>
  ${heading('English　 /　 Francisco G. Olmedo','Choose your <em>edition.</em>')}
  <div class="bkFormats">
    ${ext('https://www.amazon.es/dp/8409935163','Paperback','Amazon','ISBN 978-84-09-93516-1')}
    ${ext('https://www.amazon.es/dp/B0HQZXKW89?nodl=1','Kindle','Amazon')}
    ${ext('https://clearstudioapp.gumroad.com/l/context-first-computing','EPUB','Gumroad')}
  </div>
  <div class="bkBeyond"><p>What would a notebook remember if it could keep the connections between your ideas?</p><a class="next" href="#journal/introducing-context-first-computing">Read the Journal essay　→</a></div>
</div></div>`


export function openBook(panel,exit){
 let step=0,part=0,event=0,start=0,spreads=[]
 panel.innerHTML='<article class="bk"><div class="bkTop"><a class="crumb" href="#projects">← All projects</a><button data-to="0">Context-first Computing</button></div><div class="bkStage"></div><nav class="bkNav" aria-label="Book navigation"><button data-dir="-1" aria-label="Previous">←</button><span aria-live="polite"></span><button data-dir="1" aria-label="Next">→</button></nav></article>'
 const root=panel.querySelector('.bk'), stage=root.querySelector('.bkStage')
 // Measure with the live typeface. Keep paragraphs intact where possible.
 function read(){
   const count=stage.clientWidth/stage.clientHeight>1.18&&innerWidth>680?2:1
   stage.innerHTML='<div class="bkOpen" data-pages="'+count+'"><div class="bkSpread">'+Array.from({length:count},()=>'<section><small>Introduction</small><div class="bkPrint"></div><small>01</small></section>').join('')+'</div><div class="bkReading">'+move(2,'Contents')+'<span>© 2026 Francisco G. Olmedo</span>'+move(4,'Editions　→')+'</div></div>'
   const probe=stage.querySelector('.bkPrint'),pages=[]
   if(!probe.clientHeight)return 'Introduction'
   let page='',offset=0
   function fits(value){probe.innerHTML=value;return probe.scrollHeight<=probe.clientHeight+1}
   function flush(){pages.push({offset,html:page});offset+=page.replace(/<[^>]+>/g,'').trim().split(/\s+/).length;page=''}
   for(const paragraph of introductionExcerpt){
     let words=paragraph.split(' ')
     const para=n=>'<p>'+words.slice(0,n).join(' ')+'</p>'
     if(page&&!fits(page+para(words.length)))flush()
     while(!fits(para(words.length))){
       let n=1,hi=words.length
       while(n<hi){const mid=Math.ceil((n+hi)/2);if(fits(para(mid)))n=mid;else hi=mid-1}
       page=para(n);flush();words=words.slice(n)
     }
     page+=para(words.length)
   }
   if(page)flush()
   spreads=[]
   for(let i=0;i<pages.length;i+=count)spreads.push(pages.slice(i,i+count))
   const pos=Math.max(0,spreads.findLastIndex(group=>group[0].offset<=start))
   start=spreads[pos][0].offset
   stage.querySelectorAll('section').forEach((el,j)=>{
     const data=spreads[pos][j]
     el.firstChild.textContent=j?'Context-first Computing':'Introduction'
     el.querySelector('.bkPrint').innerHTML=data?.html||'<div class="bkFin">§</div>'
     el.lastChild.textContent=data?num(pos*count+j+1):''
   })
   return 'Introduction　'+(pos+1)+' / '+spreads.length
 }
 function render(){
   const regular=[hero,()=>idea(event),()=>contents(part),null,editions]
   let label=num(step+1)+' / 05　·　'+titles[step]
   if(step===3)label=read()
   else stage.innerHTML=regular[step]()
   root.querySelector('.bkNav span').textContent=label
   root.querySelector('[data-dir="1"]').setAttribute('aria-label',step===4?'Return to projects':'Next')
   root.querySelector('.bkTop button').hidden=step===0
 }
 function advance(dir){
   if(step===3){
     const idx=spreads.findIndex(s=>s[0].offset===start)
     if(spreads[idx+dir]){start=spreads[idx+dir][0].offset;render();return}
   }
   if(step===1&&event+dir>=0&&event+dir<events.length){event+=dir;render();return}
   if(step+dir<0||step+dir>=titles.length)return exit()
   step+=dir
   if(step===3)start=dir>0?0:Infinity
   render()
 }
 root.addEventListener('click',e=>{
   const b=e.target.closest('button')
   if(!b||b.matches('.bound'))return
   if(b.matches('.bkRestore')){
     const info=b.parentElement.querySelector(".bkRecall")
     info.hidden=!info.hidden
     b.setAttribute('aria-expanded',!info.hidden)
     b.textContent=info.hidden?'Bring back the context　→':'Show task alone'
     b.parentElement.querySelector("p").hidden=!info.hidden
     root.querySelector('.bkStack').classList.toggle('connected',!info.hidden)
     return
   }
   const d=b.dataset
   if(d.dir)return advance(+d.dir)
   if(d.event!=null)event=+d.event
   if(d.part!=null)part=+d.part
   if(d.to!=null){step=+d.to;start=0;if(!step)event=0}
   render()
   if(!e.detail){
     const sel=d.part!=null?'[data-part="'+part+'"]':d.event!=null?'.bkTime [data-event="'+event+'"]':'h2'
     ;(stage.querySelector(sel)||root.querySelector('[data-dir="1"]')).focus({preventScroll:true})
   }
 })
 const observer=new ResizeObserver(()=>{if(step===3&&root.isConnected)render()})
 observer.observe(stage)
 document.fonts.ready.then(()=>{if(step===3&&root.isConnected)render()})
 render()
 return {advance,stop:()=>observer.disconnect()}
}
