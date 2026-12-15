import {routes,sections,catalogs,articles,projects,studies,showPath} from './catalogue.mjs'
const studio='https://clearstudio.app'
export const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>'
const more='<span class="plus">'+icon('plus')+'</span>'
const external=(label,path,cls='primary')=>'<a class="'+cls+'" href="'+(path.startsWith('/')?studio:'')+path+'" target="_blank" rel="noopener noreferrer">'+label+'</a>'
const heading=(name,cls='')=>'<h2 tabindex="-1" class="'+cls+'">'+name+'</h2>'
const back=(n,label)=>'<a class="crumb" href="#'+routes[n+1]+'">'+icon('grid')+' '+label+'</a>'
const subroute=(n,id)=>'#'+routes[n+1]+'/'+id
export function boundBook(){
  return '<button class="bound" type="button" aria-label="Enlarge the cover of Context-first Computing">'+
    '<span class="volume"><span class="back-board"></span>'+
    '<span class="volume-spine" aria-hidden="true"><b>Context-first Computing</b><i>Francisco G. Olmedo</i></span>'+
    '<span class="page-edges top"></span><span class="page-edges bottom"></span>'+
    '<span class="volume-front"><img src="work/book.webp" draggable="false" alt="Introducing Context-first Computing by Francisco G. Olmedo"></span></span></button>'
}
function mark(p){
  if(p.id==='digital-art-gallery')return '<img class="mark gallery" src="art/3.webp" alt="">'
  if(p.image)return '<img class="mark '+p.image+'" alt="" src="work/'+p.image+'.webp" draggable="false">'
  if(p.id==='clear-projects')return '<span class="mark board"><svg viewBox="0 0 32 32" fill="currentColor"><rect x="5" y="7" width="6" height="18" rx="2" opacity=".54"/><rect x="13" y="7" width="6" height="12" rx="2" opacity=".79"/><rect x="21" y="7" width="6" height="8" rx="2"/></svg></span>'
  return '<span class="mark envelope"><svg viewBox="0 0 42 42" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="5" y="9" width="32" height="24" rx="4"/><path d="M6 12 21 24 36 12"/></svg></span>'
}
const groups=[['All','Apps','Methods & Ideas','Digital Art'],['All','Colour','Interface']]
const active=[0,0]
function category(n,p){
  if(n===1)return groups[1].indexOf(p.type)
  if(p.id==='digital-art-gallery')return 3
  return ['clear-mail','context-first-computing'].includes(p.id)?2:1
}
export function collection(n,item){
  const cat=catalogs[n]
  if(!active[n]||item&&category(n,item)!==active[n])return cat
  return cat.filter(p=>category(n,p)===active[n])
}
function filters(n){
  return '<div class="filters" role="group" aria-label="Filter '+routes[n+1]+'">'+groups[n].map((label,i)=>
    '<button data-filter="'+i+'" aria-pressed="'+(i===active[n])+'">'+label+'</button>').join('')+'</div>'
}
export function filterList(n,panel,choice=active[n]){
  active[n]=choice
  panel.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.filter===choice)))
  panel.querySelectorAll('.rows a').forEach((a,i)=>a.hidden=!!choice&&category(n,catalogs[n][i])!==choice)
}
function projectList(){
  return heading('Projects')+filters(0)+'<nav class="rows projects" aria-label="All projects">'+projects.map(p=>
    '<a href="'+subroute(0,p.id)+'">'+mark(p)+'<span>'+p.name+'</span><small>'+p.type+'</small>'+more+'</a>'
  ).join('')+'</nav>'
}
function studyList(){
  return heading('Studies')+filters(1)+'<nav class="rows studies" aria-label="Colour and interface studies">'+studies.map((p,i)=>
    '<a data-sample="'+i+'" href="'+(i===0?subroute(1,p.id):studio+'/studies/'+p.id+'" target="_blank" rel="noopener noreferrer')+'"><i style="background:'+p.value+'"></i><span>'+p.name+'</span><small>'+(i<3?p.value:p.type)+'</small>'+(i?'<span class="plus">↗</span>':more)+'</a>'
  ).join('')+'</nav>'
}
function journal(){
  return heading('Journal')+'<nav class="rows articles" aria-label="Journal entries">'+[...articles].sort((a,b)=>Number(b.id==="finding-bloom")-Number(a.id==="finding-bloom")).map(p=>
    '<a href="'+subroute(2,p.id)+'"><span>'+p.name+'</span>'+more+'</a>'
  ).join('')+'</nav>'
}
function nextItem(n,i,label) {
  const item=catalogs[n][i],cat=collection(n,item),dest=cat[(cat.indexOf(item)+1)%cat.length].id
  return '<a class="next" href="'+subroute(n,dest)+'">'+label+'</a>'
}
function project(p,i) {
  return back(0,'All projects')+'<div class="detail-title">'+heading(p.name,p.name.length>16?'long':'')+'</div><p class="meta">'+p.note+'</p><p class="body">'+p.body+
  '</p><div class="actions">'+external(p.action,'/projects/'+p.id+(p.id==='prisma'?'/':''))+(p.store?external('App Store',p.store,'next'):p.image==='book'?'<a class="next" href="#journal/introducing-context-first-computing">Read the essay</a>':'')+'</div><div class="other">'+nextItem(0,i,'Next project')+'</div>'
}
function study(p,i) {
  return back(1,'All studies')+heading(p.name)+'<p class="meta">'+(i===3?'Interface study':'Colour study · '+p.value)+'</p><p class="body">'+p.body+'</p><div class="actions">'+external('Open study','/studies/'+p.id)+'</div>'
}
function gallery(){
  return back(0,'All projects')+'<p class="kicker">Digital Art Gallery · Exhibition</p>'+heading('Rooms of <em>Light</em>')+'<p class="body">Eight studies on light, space and the quiet transformations between them.</p><div class="actions"><a class="primary" href="#'+showPath+'/arrival">Enter exhibition</a><a href="#journal/designing-the-first-digital-exhibition" class="next">Behind the exhibition</a></div>'
}
function about() {
  return '<p class="kicker">About Clear Studio</p>'+heading('Small studio.<br><em>Wide curiosity.</em>')+
    '<p class="body">Clear Studio is an independent studio founded in Madrid by Francisco Olmedo. We make software, write about design and exhibit digital art.</p>'+
    '<p class="body">A question about how we plan a day became Daylight. A question about how we pick up a thread of work became a book.</p><div class="actions"><a class="primary" href="#projects">Explore projects</a><a href="#journal/why-clear-studio-exists" class="next">Our story</a></div>'
}
export function content(n,i) {
  if(n<0)return ''
  const item=catalogs[n][i]
  if(n===2 && item)return ''
  if(item?.id==='digital-art-gallery')return '<article class="copy gallery is-detail">'+gallery()+'</article>'
  const detail=item?[project,study][n](item,i):[projectList,studyList,journal,about][n]()
  const media=n===0&&item?'<div class="feature-art '+item.id+'">'+(item.id==='daylight'?'<img class="ipad" src="work/day.webp" draggable="false" alt="The Daylight planner in day view">':item.image==='book'?boundBook():mark(item))+'</div>':''
  return media+'<article class="copy '+routes[n+1]+(item?' is-detail':'')+'">'+detail+'</article>'
}
export function navigation() {
  const labels=['Overview',...sections]
  const link=(n,body)=>'<a href="#'+routes[n]+'" aria-label="'+labels[n]+'">'+body+'</a>'
  const menu=labels.map((v,i)=>link(i,(i===0?icon('home-icon'):'<img draggable="false" src="art/'+[0,1,2,4][i-1]+'.webp" alt="">')+'<span>'+v+'</span>'+more)).join('')
  const steps=labels.map((v,i)=>link(i,i===0?icon('home-icon'):'<span>'+v+'</span>')).join('')
  return {menu,steps}
}