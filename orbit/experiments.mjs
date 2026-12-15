const exit='<a class="next" href="#studies">Return to studies →</a>'
const orange=['#F7D7C5','#F3B89C','#E98552','#D45F3D','#B7572A']
const greens=['#CAD9C2','#A6BD98','#91AE83','#7D9A6F','#4D6E4D']
const buttons=labels=>'<div class="filters">'+labels.map(l=>'<button>'+l+'</button>').join('')+'</div>'
const range=(label,v,min,max)=>`<label>${label}<input type="range" min="${min}" max="${max}" value="${v}"><span></span></label>`
function choice({scene,select},v,fn){
  const apply=i=>{select(i);fn(i)}
  scene.querySelectorAll('button').forEach((el,i)=>el.onclick=()=>apply(i))
  apply(v)
}
function slider({find},fn){
  const input=find('input')
  input.oninput=()=>find('label span').textContent=fn(+input.value)
  input.oninput()
}
function palette(ctx,colours,names,state,title,body){
  ctx.show('<div class="strips">'+colours.map((c,i)=>`<button style="background:${c}" aria-label="${names[i]}">0${i+1}</button>`).join('')+'</div>',title,body,'<output></output>')
  choice(ctx,state.shade,i=>{
    state.shade=i
    ctx.find('output').innerHTML='<i style="background:'+colours[i]+'"></i>'+names[i]+' · '+colours[i]
  })
}
function spread(scene,title,body,html){
  scene.classList.add('wide')
  scene.innerHTML='<div class="studySpread"><h2 tabindex="-1">'+title+'</h2>'+html+'<p>'+body+'</p></div>'
}
function signal(){
  const state={shade:2}
  let amount=12,share=40,usage=0,pair=1
  const pairs=[['Warm Paper','#F2EFE7'],['Burnt Umber','#4F2814'],['Deep Navy','#173044'],['Quiet Blue','#6D8FB8'],['Sage','#92AD80']]
  return {number:2,chapters:['Presence','Palette','In context','Applications','Pairings','Balance'],reverse:[1],render(ctx){
    const {page,show,find,scene}=ctx
    if(!page){
      show('<div class="pulse">'+('<i></i>'.repeat(5))+'</div>','Soft <em>Signal</em>','How little orange does it take to catch your eye? Let a single point grow into a field.',range('Signal',amount,3,70))
      slider(ctx,v=>{amount=v;find('.pulse').style.setProperty('--size',v+'%');return v+'%'})
    }else if(page===1){
      palette(ctx,orange,['Peach','Apricot','Soft Signal','Ember','Clay'],state,'A little <em>warmer.</em>','Choose a swatch. The lightest peach can fill a surface. The darkest clay can carry a word.')
    }else if(page===2){
      spread(scene,'One inbox. <em>Three signals.</em>','The message stays the same. Which one would you open first?',
        '<div class="triptych">'+['Neutral grey','Soft Signal','Strong red'].map((n,i)=>`<div style="--tone:${['#96999c','#e98552','#cf272e'][i]}"><small>${n}</small><strong>Inbox</strong><span>Today</span><span>Updates <b>3</b></span><span>Messages</span><span>Settings</span></div>`).join('')+'</div>')
    }else if(page===3){
      const samples=['<span>Overview　 <b>Work</b>　 Notes</span>','<b>Review proofs →</b>','<span>Messages　 <b>3</b></span>','<span>Exporting · 65%</span><i></i>','<b>Exhibition</b>']
      show('<div class="signals"></div>','Where it <em>works.</em>','',buttons(['Wayfinding','Actions','Notifications','Progress','Labels']))
      choice(ctx,usage,i=>{
        usage=i;find('.signals').dataset.use=i;find('.signals').innerHTML=samples[i]
        find('.qbBody').textContent=['An underline tells you where you are.','One warm surface invites the next action.','A small badge lets new messages wait.','A line shows how far the work has come.','A soft tint groups related work.'][i]
      })
    }else if(page===4){
      spread(scene,'A change of <em>company.</em>','Choose a background. The orange stays at #E98552.',
        '<div class="duet"><span>Soft<br><em>Signal</em></span><i></i></div>'+buttons(pairs.map(p=>p[0])))
      choice(ctx,pair,i=>{pair=i;find('.duet').style.background=pairs[i][1]})
    }else{
      spread(scene,'How much is <em>enough?</em>','Try the studio balance of 40% orange, 45% paper and 15% ink. Then make your own.',
        '<div class="balance"><span></span><span></span><span>15%</span></div>'+range('Orange',share,8,72))
      slider(ctx,v=>{share=v;find('.balance').style.gridTemplateColumns=v+'% 1fr 15%';find('.balance span').textContent=v+'%';find('.balance span:nth-child(2)').textContent=85-v+'%';return v+'%'})
    }
  }}
}
function branch(){
  return '<svg class="sprig" viewBox="0 0 360 360" aria-hidden="true"><path d="M75 332 Q155 170 277 72" fill="none" stroke="#547957" stroke-width="3"/>'+
  [[101,284,-112,4],[119,251,13,3],[151,209,-100,2],[182,173,9,1],[212,140,-92,2],[243,105,-32,0]].map(([x,y,a,k])=>
    `<g transform="translate(${x} ${y}) rotate(${a})"><g class="bud"><path fill="${greens[k]}" d="M0 0Q40 -85 133 0Q63 70 0 0"/><path fill="#154826" opacity=".19" d="M0 0Q56 -12 133 0Q63 70 0 0"/></g></g>`).join('')+'</svg>'
}
function leaf(){
  const state={shade:2}
  let growth=5,tone=0,done=false
  return {number:3,chapters:['Growth','Palette','Neighbours','Feedback','Designer’s note'],reverse:[2,4],render(ctx){
    const {page,show,find}=ctx
    if(!page){
      show(branch(),'New <em>Leaf</em>','A green for work in progress. Grow the branch one leaf at a time and watch the balance shift.',range('Leaves',growth,1,6))
      slider(ctx,v=>{growth=v;ctx.scene.querySelectorAll('.bud').forEach((el,i)=>el.style.scale=i<v?'1':'0');return v})
    }else if(page===1){
      palette(ctx,greens,['Haze','Shoot','New Leaf','Sage','Moss'],state,'From mist to <em>moss.</em>','Pick a green. A pale tint can hold a whole page, while a deeper shade gives a small mark more weight.')
    }else if(page===2){
      show('<div class="pair"><i></i><i></i></div>','The same <em>green?</em>','Both squares are #91AE83. Change the colour around the right one and compare them again.',buttons(['Pine','Clay','Sky']))
      choice(ctx,tone,i=>{tone=i;find('.pair i:last-child').style.background=['#173820','#D77A5D','#BFD7E4'][i]})
    }else if(page===3){
      show('<div class="demo garden"><small>Field notes</small><strong>Morning rounds</strong><button aria-pressed="false"></button></div>','A small <em>reward.</em>','Check the task on the card. A wash of green records the change while the words stay in place.')
      const b=find('button')
      const update=()=>{b.setAttribute('aria-pressed',done);b.textContent=(done?'✓':'○')+'   Water the seedlings'}
      b.onclick=()=>{done=!done;update()};update()
    }else show(branch(),'Give growth <em>time.</em>','The first leaf changes the whole branch. A small sign of progress can do the same for an unfinished list.',exit)
  }}
}
const initialTasks=[
  { id: 1, title: "Sketch the opening", project: "Rooms of Light", date: "2026-11-12", note: "Give the first image a little more time. Let the room arrive before the words.", done: false },
  { id: 2, title: "Review the colour proofs", project: "Studio Studies", date: "2026-11-12", note: "Compare the quiet blue on warm paper and on screen.", done: false },
  { id: 3, title: "Send the exhibition notes", project: "Rooms of Light", date: "2026-11-13", note: "Include the final sequence and the updated captions.", done: false },
  { id: 4, title: "Collect material references", project: "Research", date: "2026-11-13", note: "Glass, soft reflections and the texture of uncoated paper.", done: true },
  { id: 5, title: "Write a quieter introduction", project: "Journal", date: "2026-11-16", note: "Start with the question. Leave the explanation for later.", done: false },
  { id: 6, title: "Test the reading rhythm", project: "Studio Studies", date: "2026-11-17", note: "Read the page on a tablet. Notice where the pace changes.", done: false },
  { id: 7, title: "Prepare the next conversation", project: "Clear Studio", date: "2026-11-18", note: "Three ideas, one useful question, enough room to listen.", done: false },
]
function room(){
  let tasks,mode,current,step
  const reset=()=>{tasks=initialTasks.map(t=>({...t}));mode=1;current=0;step=0}
  reset()
  const labels=['Compact','Balanced','Spacious']
  const prompts=['Open “Send the exhibition notes”.','Move that task to Monday, 16 November.','Complete “Review the colour proofs”.','All three actions finished. Try a different rhythm.']
  return {number:4,chapters:['Space','Workspace','Exercise','Reflection'],reverse:[3],render({scene,page,show,find}){
    if(!page){
      spread(scene,'Room to <em>think.</em>','How much space does a thought need?','<div class="spacing">'+labels.map((l,i)=>'<div style="--gap:'+(i+1)*.52+'em"><i></i><i></i><i></i><i></i><span>'+l+'</span></div>').join('')+'</div>')
      return
    }
    if(page===3){
      show('<div class="frames"><i></i><i></i><i></i></div>','What did you <em>notice?</em>',[
        'The compact view keeps the week in sight. Which task would you open first if you had time for only one?',
        'Balanced spacing keeps each task close to its neighbours. Try the same exercise with more space between them.',
        'With more room around each line, a task stands out. How much of the week do you still want in sight?'
      ][mode],exit)
      return
    }
    scene.classList.add('wide')
    scene.innerHTML='<div class="desk"><div class="toolbar"><h2 tabindex="-1">'+(page===1?'Find your rhythm.':'A small exercise.')+'</h2>'+buttons(labels.concat('Reset'))+'</div><p class="prompt" aria-live="polite"></p><div class="workspace"><section><div class="week"></div><div class="todos"></div></section><aside></aside></div></div>'
    function draw(){
      const task=tasks[current]
      if(page===2){
        if(!step&&current===2)step++
        if(step===1&&tasks[2].date==='2026-11-16')step++
        if(step===2&&tasks[1].done)step++
      }
      find('.desk').dataset.mode=mode
      find('.prompt').textContent=page===1?['Scan the week. Select a task to edit it.','Change the spacing as you work. Your edits stay with you.','Give each task more room. Scroll within the list to see the rest.'][mode]:(step===3?'✓ ':step+1+' / 3   ')+prompts[step]
      scene.querySelectorAll('.filters button').forEach((el,i)=>{
        if(i<3)el.setAttribute('aria-pressed',mode===i)
        el.onclick=()=>{if(i===3)reset();else mode=i;draw();reveal()}
      })
      find('.week').innerHTML='<span>Studio week · November 2026</span><span>'+tasks.filter(t=>!t.done).length+' open</span>'
      const list=find('.todos')
      const scroll=list.scrollTop
      list.innerHTML=tasks.map((t,i)=>`<div aria-current="${i===current}"><button aria-label="Complete ${t.title}" aria-pressed="${t.done}">${t.done?'✓':'○'}</button><button>${t.title}<small>${t.project}</small></button><time>${date(t.date)}</time></div>`).join('')
      list.scrollTop=scroll
      Array.from(list.children).forEach((row,i)=>{
        row.firstChild.onclick=()=>{tasks[i].done=!tasks[i].done;draw()}
        row.children[1].onclick=()=>{current=i;draw()}
      })
      find('aside').innerHTML=`<small>${task.project}</small><strong>${task.title}</strong><p>${task.note}</p><label>Planned for<input type="date" value="${task.date}"></label><button>${task.done?'Reopen task':'Mark complete'}</button>`
      find('aside input').onchange=e=>{if(e.target.value){task.date=e.target.value;draw()}}
      find('aside button').onclick=()=>{task.done=!task.done;draw()}
    }
    function date(s){return new Date(s+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short'})}
    function reveal(){find('.todos [aria-current=true]').scrollIntoView({block:'nearest'})}
    draw();reveal()
  }}
}
export function experiment(id){
  return ({'soft-signal':signal,'new-leaf':leaf,'room-to-think':room})[id]?.()
}
