export const articles=[
  {
    "id": "prisma-the-balance-is-only-the-beginning",
    "name": "The balance is only the beginning",
    "type": "Process",
    "date": "11 Nov 2026",
    "order": "2026-11-11",
    "body": "A number tells you how much is there. Understanding what it means takes a wider view. That question shaped PRISMA."
  },
  {
    "id": "daylight-making-room-for-the-unfinished",
    "name": "Making room for the unfinished",
    "type": "Process",
    "date": "11 Nov 2026",
    "order": "2026-11-11",
    "body": "A day contains appointments, tasks and thoughts that have not found their shape yet. Designing Daylight meant giving all three somewhere to belong."
  },
  {
    "id": "introducing-context-first-computing",
    "name": "Introducing Context-first Computing",
    "type": "Idea",
    "date": "11 Nov 2026",
    "order": "2026-11-11",
    "body": "We have become very good at saving the work. Finding our way back into it still asks a great deal of us. This is where the book begins."
  },
  {
    "id": "designing-the-first-digital-exhibition",
    "name": "Designing the first digital exhibition",
    "type": "Process",
    "date": "12 Oct 2026",
    "order": "2026-10-12",
    "body": "Rooms of Light began with eight images. The harder question was how to make them feel like an exhibition rather than a gallery page."
  },
  {
    "id": "finding-bloom",
    "name": "Finding Bloom",
    "type": "Process",
    "date": "7 Aug 2026",
    "order": "2026-08-07",
    "body": "Five images, four increasingly convincing directions, and one final decision to leave them behind."
  },
  {
    "id": "why-clear-studio-exists",
    "name": "Why Clear Studio exists",
    "type": "Foundations",
    "date": "5 Aug 2026",
    "order": "2026-08-05",
    "body": "Digital life has become extraordinarily capable. It has also become more fragmented, demanding and complicated than it needs to be."
  }
]

export const projects=[
  {id:'clear-projects',name:'Clear Projects',type:'In development',note:'iPad & Mac · In development',body:'Move from a single task to the timeline of an entire project. We’re building a shared workspace where the team can see what needs attention and what comes next.',action:'See the project'},
  {id:'prisma',name:'PRISMA',type:'iPad',note:'Personal finance for iPad',image:'prisma',body:'Plan a year of income and expenses, see where the money went and decide how much to set aside. PRISMA keeps your budget on your iPad.',action:'Discover PRISMA',store:'https://apps.apple.com/es/app/prisma-by-clear-studio/id6832618491'},
  {id:'daylight',name:'Daylight',type:'iPad',note:'A planner for iPad',image:'daylight',body:'See the day’s appointments, fit tasks around them and leave space to write by hand. Turn the page for a wider view of your week.',action:'Discover Daylight',store:'https://apps.apple.com/app/id6831361678'},
  {id:'context-first-computing',name:'Context-first Computing',type:'Book',note:'A book by Francisco G. Olmedo',image:'book',body:'You saved the file. Can you remember what led to that decision? This book explores how software could help us return to a piece of work with its meaning intact.',action:'Explore the book'},
  {id:'clear-mail',name:'Clear Mail',type:'Private beta',note:'Email system · Private beta',body:'Give each message a destination. Take action, read later, wait for a reply or keep it for reference. Once you’ve decided, you can leave the inbox.',action:'Explore Clear Mail'},
  {id:'digital-art-gallery',name:'Rooms of Light',type:'Exhibition',wash:'#ffddbf'}
]
export const studies=[
  {id:'quiet-blue',name:'Quiet Blue',type:'Colour',value:'#6D8FB8',wash:'#c7dcfa',tone:[.16,.52,.97,.94],body:'How much space can a colour give you? A blue for the quieter parts of an interface, where a thought needs room to form.'},
  {id:'soft-signal',name:'Soft Signal',type:'Colour',value:'#E98552',wash:'#ffdcc1',tone:[1,.36,.15,.93],body:'A warm accent can help the eye find its way. Here we explore how little orange it takes to bring a single action into focus.'},
  {id:'new-leaf',name:'New Leaf',type:'Colour',value:'#91AE83',wash:'#cfe7c3',tone:[.34,.74,.24,.89],body:'Green often marks the end of a task. This softer shade looks at the moment just after, when the next step is still open.'},
  {id:'room-to-think',name:'Room to think',type:'Interface',value:'#f2f0e9',wash:'#eee9dc',tone:[.92,.87,.82,.78],body:'Keep the information and change the space around it. See how density, margins and rhythm affect what you notice first.'}
]
export const rooms=[
  ['arrival','Arrival','A shaft of amber light spills through a dark opening.','#f2dbc6'],
  ['open-sky','Open Sky','Pale sky meets a distant horizon of gold and blue.','#fbe5cd'],
  ['signals','Signals','A fine lilac mark crosses a field of pale yellow light.','#d7e5ef'],
  ['between-shapes','Between Shapes','Translucent planes of teal, cream and sienna converge.','#d7dfdc'],
  ['bloom','Bloom','Waves of apricot, coral and blue unfold from a point of light.','#ffdccb'],
  ['blue-hour','Blue Hour','Indigo walls surround a luminous violet horizon.','#c2c9f3'],
  ['still-water','Still Water','A cream plane rests on a seam of silver light.','#e2dcea'],
  ['north','North','Vertical fields of blue and gold reflected in water.','#e5e5dd']
].map(([id,name,alt,wash])=>({id,name,alt,wash}))
export const sections=['Projects','Studies','Journal','About']
export const routes=['home',...sections.map(n=>n.toLowerCase())]
export const catalogs=[projects,studies,articles,[]]
export const galleryPath='projects/digital-art-gallery'
export const showPath=galleryPath+'/rooms-of-light'
export const roomPath=work=>showPath+'/'+work.id
export function resolve(hash) {
  let path=hash.replace(/^#\/?/,'')
  if(path==='gallery')path=galleryPath
  if(path.startsWith('gallery/'))path=showPath+'/'+path.slice(8)
  const [chapter,id,child,room,phase] = path.split('/')
  const section=Math.max(-1,routes.indexOf(chapter)-1)
  const item=catalogs[section]?.findIndex(p=>p.id===id)??-1
  const exhibit=section===0&&id==='digital-art-gallery'
  const journal=section===2&&item>=0
  let reading=null
  if(exhibit && child==='rooms-of-light') {
    const index=rooms.findIndex(p=>p.id===room)
    reading={id:'exhibition',index:Math.max(0,index),phase:room==='digital-edition'?(phase||'edition'):phase||''}
  } else if(journal) {
    reading={id,index:item,phase:child||''}
  }
  return {section,item,exhibit,reading}
}
