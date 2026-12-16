import {moment} from './moments.mjs'
import {abridge} from './stories.mjs'
import {articles,rooms,roomPath,galleryPath} from './catalogue.mjs'
import {curation} from './curation.mjs'
import {essays} from './essays.mjs'
import {icon,boundBook} from './views.mjs'

const paper={
  bloom:['#fff4e7','#f2d2bb'],arrival:['#fcf5e9','#d7c6a9'],book:['#f5f2e7','#bbd3d4'],
  prisma:['#f6f7ff','#bfc9ed'],daylight:['#fdf7e9','#f2d8a1'],studio:['#f3f6fc','#c4d6eb']
}
const washes=[
 ['#f9ecd8','#e5b68a'],['#f7f3e8','#acc8d5'],['#f6edf1','#c4b8db'],['#f9ede7','#bfd7cf'],
 ['#fff0de','#f7a68e'],['#1d2241','#394479'],['#fbf8ef','#d3cfc5'],['#f1f5f6','#b9d1e4']
]
export const pad=x=>String(x).padStart(2,'0')
const photo=(name,alt,cl='')=>'<img draggable="false" alt="'+alt+'" class="'+cl+'" src="work/'+name+(name==='daylight'?'.png':name==='editions'?'.jpg':'.webp')+'">'
const title=t=>'<h2>'+t+'</h2>'
const label=t=>'<p class="eyeline">'+t+'</p>'
const text=body=>'<div class="prose">'+body.map(p=>'<p>'+p+'</p>').join('')+'</div>'
const italicLast=str=>str.replace(/(\S+)$/, '<em>$1</em>')
export function getScenes(id,short=false){
  if(id==='exhibition'){
    const scenes=rooms.flatMap((room,i)=>{
      const copy=curation[i]
      const shared={room:i,art:room.id,alt:room.alt,colour:washes[i],movement:copy.movement}
      const pair=[{...shared,kind:'room',title:room.name,body:[copy.lead],path:roomPath(room)},
        {...shared,kind:'notes',title:copy.title,body:copy.body,path:roomPath(room)+'/notes'}]
      if(copy.pause)pair.push({...shared,kind:'pause',...copy.pause,path:roomPath(room)+'/inside'})
      return pair
    })
    scenes.push({kind:'outro',title:'The journey stays open.',body:['Rooms of Light ends with a direction rather than an answer. From here, the exhibition can be revisited as a sequence of spaces still in conversation.'],path:roomPath(rooms.at(-1))+'/end',colour:['#f3f5ef','#bccfdc']})
    return scenes
  }
  const entry=articles.find(p=>p.id===id), story=essays[id]
  const root='journal/'+id
  const head={kind:'cover',title:story.headline,body:[entry.body],art:story.art,label:story.label,date:entry.date}
  const complete=[head,...story.chapters].map((s,k)=>({...s,topic:story.label,part:k,colour:paper[story.art],path:root+(k?'/part-'+k:''),last:k===story.chapters.length,related:story.related,action:story.action}))
  if(short)return abridge(complete,story.art).map(s=>({...s,briefSeries:story.art}))
  complete[0].path+='/full'
  complete.forEach(s=>s.series=story.art)
  return complete
}
function coverArt(s){
  if(s.art==='arrival')return '<div class="exWindows">'+['arrival','open-sky','north'].map(id=>photo(id,rooms.find(r=>r.id===id).name)).join('')+'</div>'
  if(s.art==='bloom')return '<div class="prints">'+[1,2,3,4,5].map((j,i)=>photo('bloom-'+j,i===4?'Bloom and four earlier studies in colour and light.':'','print')).join('')+'</div>'
  if(s.art==='book')return boundBook()
  if(s.art==='studio')return '<img class="studio-icon" src="art/4-close.webp" alt="">'
  return photo(s.art,({arrival:'Arrival, the first work in Rooms of Light.'})[s.art]||'', 'cover-image artwork-'+s.art)
}
function endlinks(s){
  return '<nav class="endlinks"><a class="primary" href="#'+s.related+'">'+s.action+'</a><a class="next" href="#journal">All essays</a></nav>'
}
function ledger(){
  return '<div class="ledger"><dl><div><dt>In the account</dt><dd>€2,400</dd></div><div><dt>Upcoming commitments</dt><dd>− €1,400</dd></div><div><dt>Trip savings</dt><dd class="reserved">− €600</dd></div><input class="trip" aria-label="Trip savings in euros" type="range" min="0" max="1000" step="25" value="600"><div><dt>Available</dt><dd class="remaining" aria-live="polite">€400</dd></div></dl><p>Concept illustration · Fictional amounts</p></div>'
}
function pilot(s){
  const labels=['Evidence','Decision','Still open'],sources=['Email','Meeting note','Task']
  const rows=s.body.map((line,i)=>{
    const n=i+(s.offset||0)
    return !line?'':n===0?text([line]):'<div><small>'+sources[n-1]+'</small><dt>'+labels[n-1]+'</dt><dd>'+line+'</dd></div>'
  })
  const intro=s.offset?'':rows.shift()
  return '<div class="pilot">'+label('Design sketch · Fictional scenario')+title(italicLast(s.title))+intro+'<dl>'+rows.join('')+'</dl></div>'
}
function briefPage(s){
  const head=title(italicLast(s.title))
  const copy=text(s.body)
  if(s.briefSeries==='prisma'){
    if(s.part===1)return '<div class="figureLead">'+label('In the account')+'<div class="sum">€2,400</div>'+head+copy+'</div>'
    if(s.part===2)return '<div class="yearView">'+head+'<div class="months" aria-hidden="true">'+[...'JFMAMJJASOND'].map(m=>'<span>'+m+'</span>').join('')+'</div>'+copy+'</div>'
    if(s.part===6)return '<div class="finalNote">'+head+copy+'</div>'
  }
  if(s.briefSeries==='book'){
    if(s.part===1)return '<div class="returnNote">'+label('Two weeks later')+head+copy+'</div>'
    if(s.part===6)return '<div class="finalNote">'+head+copy+'</div>'
  }
}
// A walk through the works, then a comparison of the actual editions.
function printButton(id,caption,alt){
  return '<button class="journal-art" aria-label="Enlarge '+caption+'">'+photo(id,alt)+'<span>'+caption+'</span></button>'
}
function exhibitionEssay(s){
  const roomPrint=id=>{
    const room=rooms.find(r=>r.id===id)
    return printButton(id,room.name,room.alt)
  }
  const heading=title(italicLast(s.title))
  if(s.part===4){
    const [first,...rest]=s.title.split('. ')
    const caption=s.short?s.body:rest
    const screens=[['arrival','macOS'],['arrival-ipad','iPadOS'],['arrival-iphone','iOS']]
    return '<div class="exEditions">'+title(italicLast(rest.length?first+'.':first))+
      '<div class="exScreens">'+screens.map(([id,os])=>printButton(id,os,'Arrival composed for '+os)).join('')+'</div>'+text(caption)+'</div>'
  }
  if(!s.short)return
  if(s.part===1)return '<div class="exEntrance">'+roomPrint('arrival')+'<div>'+heading+text(s.body)+'</div></div>'
  if(s.part===3)return '<div class="exPair">'+heading+'<div>'+roomPrint('open-sky')+roomPrint('north')+'</div>'+text(s.body)+'</div>'
  if(s.part===7)return '<div class="exExit">'+heading+text(s.body)+'</div>'
}
export function html(s){
  if(s.briefSeries==='studio'&&s.part===1)return '<div class="returnNote">'+title(italicLast(s.title))+text(s.body)+'</div>'
  if(s.briefSeries==='studio'&&s.part===3)return '<div class="studioForms">'+title(italicLast(s.title))+'<div>'+photo('prisma','PRISMA')+photo('arrival','Rooms of Light')+photo('book','Context-first Computing')+'</div>'+text(s.body)+'</div>'
  const example=moment(s)
  if(example){
    const tag=s.briefSeries||s.series
    const name=tag==='book'?'Fictional pilot':s.topic
    const visual='<div class="moment">'+example+'</div>'
    const copy='<div class="momentCopy">'+label(name)+title(italicLast(s.title))+text(s.body)+'</div>'
    return '<div class="featurePage illustrated '+tag+s.part+'">'+visual+copy+'</div>'
  }
  if(s.kind==='ledger'&&s.short)s={...s,body:['Move the slider to set money aside for a trip. What remains available today?']}
  if(s.series==='studio'&&s.last&&!s.continued)return '<div class="passage studioEnd"><img src="art/4-close.webp" alt="">'+title(s.title)+text(s.body)+endlinks(s)+'</div>'

  if((s.series||s.briefSeries)==='arrival'&&!s.continued){
    const spread=exhibitionEssay(s)
    if(spread)return spread
  }

  if(s.kind==='sketch')return pilot(s)
  if(s.briefSeries&&s.kind==='text'){
    const page=briefPage(s)
    if(page)return page
  }
  if(s.series&&s.kind==="text")return feature(s)
  if(s.kind==='room')return '<div class="room-copy">'+label(s.movement)+title(s.title)+'<p class="poem">'+s.body[0]+'</p></div>'
  if(s.kind==='pause')return '<div class="silent-copy">'+label(rooms[s.room].name+' · Inside the work')+title(s.title)+text(s.body)+(s.art==='bloom'?'<a class="next" href="#journal/finding-bloom">Read Finding Bloom</a>':'')+'</div>'
  if(s.kind==='notes')return '<div class="notes-copy">'+label(rooms[s.room].name+' · About the work')+title(s.title)+text(s.body)+'</div>'
  if(s.kind==='outro')return '<div class="ending">'+label('Rooms of Light · An open ending')+title(s.title)+text(s.body)+'<nav class="endlinks"><a href="#journal/designing-the-first-digital-exhibition" class="primary">Behind the exhibition</a><a class="next" href="https://clearstudio.app/projects/digital-art-gallery/rooms-of-light/digital-edition" target="_blank" rel="noopener noreferrer">Digital edition</a><a class="next" href="#projects">All projects</a></nav></div>'
  if(s.kind==='cover')return '<div class="jcover"><div class="jintro">'+label(s.label)+title(italicLast(s.title))+text(s.body)+'<div class="byline">Clear Studio <span>·</span> '+s.date+'</div></div><div class="coverart">'+coverArt(s)+'</div></div>'
  if(s.kind==='quote')return '<div class="passage">'+title(s.title)+text(s.body)+(s.last?endlinks(s):'')+'</div>'
  if(s.kind==='plate')return '<div class="spread"><button style="--ratio:'+(s.art==='editions'?1:4/3)+'" class="journal-art" aria-label="Enlarge image">'+photo(s.art,s.alt)+'</button><div class="plate-copy">'+(s.art.startsWith('bloom-')?label(s.art==='bloom-5'?'Bloom · Final work':'Bloom · Study '+s.art.slice(-1)):'')+title(s.title)+text(s.body)+'</div></div>'
  const prefix=s.topic,words=text(s.body)
  return '<div class="essay-body"><div class="essay-title">'+label(prefix)+title(s.title)+(s.kind==='ledger'?text(s.body):'')+'</div>'+(s.kind==='ledger'?ledger():words)+'</div>'
}

export function painting(r,i){
  return '<button class="painting" data-room="'+i+'" aria-label="Enlarge '+r.name+'">'+photo(r.id,r.alt)+'</button>'
}
export function shell(exhibit,name){
  const returnTo=exhibit?galleryPath:'journal',parent=exhibit?'Digital Art Gallery':'Journal'
  const middle=exhibit?'<nav class="miniatures" aria-label="Choose a room">'+rooms.map((r,i)=>'<button data-room="'+i+'" aria-label="'+r.name+'" data-caption="'+r.name+'">'+photo(r.id,'')+'</button>').join('')+'</nav>':'<div class="page-meter"><span></span><input type="range" min="1" step="1" value="1" aria-label="Reading position"><span></span></div>'
  const edition=exhibit?'':'<button class="edition" type="button"></button>'
  return '<div class="rail"><div class="strip"><div class="pin"><div class="paper-wash"></div><div class="paintings">'+(exhibit?rooms.map(painting).join(''):'')+'</div><div class="leaves"></div></div></div></div>'+
    '<div class="reader-head"><a class="parent" href="#'+returnTo+'">'+icon('grid')+parent+'</a><div class="running-name">'+name+'</div><div class="reader-tools">'+edition+'<button class="close" aria-label="Close and return to '+parent+'">'+icon('plus')+'</button></div></div>'+
    '<div class="reader-foot"><button class="prev">Previous</button>'+middle+'<button class="forward">Continue</button></div><div class="sr announcer" aria-live="polite"></div>'
}

// Chapter order stays tied to the original essays, including their short editions.
const sequences={
  studio:['','opening','','objects','quiet','desk'],
  daylight:['','margin','page','','hours','desk','closing'],
  prisma:['','opening','year','','entries','quiet','prism'],
  book:['','thread','page','','quiet','','trail','desk'],
  arrival:['','doorway','','sequence','','page','frames','quiet'],
  bloom:['','proofs','','','','','','','','','proofs']
}
function artwork(key){
  const strip=names=>names.map(name=>photo(name,'')).join('')
  switch(key){
    case 'objects':return [0,1,2].map(n=>'<img alt="" src="art/'+n+'-close.webp">').join('')
    case 'doorway':return photo('arrival','')
    case 'sequence':return rooms.map(r=>printButton(r.id,r.name,r.alt)).join('')

    case 'proofs':return strip([1,2,3,4,5].map(i=>'bloom-'+i))
    case 'year':return 'JFMAMJJASOND'.split('').map(m=>'<i>'+m+'</i>').join('')
    case 'hours':return '<i>Day</i><i>Week</i><i>Month</i>'
    case 'margin':return '<i>09:00</i><i></i><i>10:00</i>'
    case 'trail':return '<i>Source</i><i>Interpretation</i><i>Review</i>'
    case 'prism':return '<i></i><i></i><i></i>'
    default:return ''
  }
}
function feature(s){
  const layout=s.continued?'continuation':sequences[s.series][s.part]
  const art=layout==='desk'&&s.series==='daylight'?'':artwork(layout)
  const figure=layout==='sequence'?'<div class="motif">'+art+'</div>':art?'<div aria-hidden="true" class="motif">'+art+'</div>':''
  const heading=title(italicLast(s.title))
  const number=pad(s.part)
  const chapter='<div class="chapterNo">'+s.topic+'　 /　 '+number+'</div>'
  const open='<div class="featurePage ch-'+layout+'">'
  if(layout==='desk'&&s.series!=='daylight')return '<div class="bookLeaf">'+photo('book','Introducing Context-first Computing')+'<div>'+chapter+heading+text(s.body)+'</div></div>'
  if(layout==='frames'){
    const [intro,...body]=s.body
    return open+'<div class="featureHead">'+chapter+heading+text([intro])+'</div>'+text(body)+'</div>'
  }
  if(layout==='thread')return open+chapter+heading+text(s.body)+'</div>'
  if(layout==='continuation')return open+'<div class="chapterNo">'+s.title+'　 /　 '+number+'</div>'+text(s.body)+'</div>'
  if(layout==='opening'&&s.series==='studio')return open+chapter+title(italicLast(s.body[0].split('. ')[0]+'.'))+text([s.body[0].split('. ').slice(1).join('. '),...s.body.slice(1)].filter(Boolean))+'</div>'
  if(layout==='opening'&&s.body[0].includes('. ')){
    const first=s.body[0],cut=first.indexOf('. ')+1
    return open+chapter+'<h2>'+italicLast(cut?first.slice(0,cut):first)+'</h2>'+text([cut?first.slice(cut).trim():'',...s.body.slice(1)].filter(Boolean))+'</div>'
  }
  if(['sequence','proofs','page','quiet','closing','entries'].includes(layout))
    return open+chapter+heading+figure+text(s.body)+'</div>'
  return open+'<div class="featureHead">'+chapter+heading+figure+'</div>'+text(s.body)+'</div>'
}
