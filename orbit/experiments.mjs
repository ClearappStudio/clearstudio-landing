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
function signal(){
  const state={shade:2}
  let amount=12,focus=1
  const pulse='<div class="pulse" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>'
  return {number:2,chapters:['Presence','Palette','Wayfinding','Proportion','Designer’s note'],reverse:[1,3],render(ctx){
    const {page,show,find}=ctx
    if(page===0){
      show(pulse,'Soft <em>Signal</em>','How little orange does it take to catch your eye? Move the slider to let a single point grow into a field.',range('Signal',amount,3,70))
      slider(ctx,v=>{amount=v;find('.pulse').style.setProperty('--size',v+'%');return v+'%'})
    }else if(page===1){
      palette(ctx,orange,['Peach','Apricot','Soft Signal','Ember','Clay'],state,'A little <em>warmer.</em>','Choose a swatch. The lightest peach can fill a surface. The darkest clay can carry a word.')
    }else if(page===2){
      show('<div class="demo mail"><small>Studio mail</small><strong>Inbox</strong><div>Exhibition proofs</div><div>Cover approval</div><div>Friday notes</div></div>','Where did you <em>look?</em>','Keep the words in place. Move the orange mark and see which message you read first.',buttons(['First','Second','Third']))
      choice(ctx,focus,i=>{focus=i;ctx.scene.querySelectorAll('.mail div').forEach((e,j)=>e.classList.toggle('lit',i===j))})
    }else if(page===3){
      show('<div class="ratio"><i></i><i></i><i></i></div>','One warm <em>edge.</em>','Paper, ink and a sliver of orange. Increase the orange until it stops feeling like a cue.',range('Orange',state.share??5,1,55))
      slider(ctx,v=>{state.share=v;find('.ratio').style.setProperty('--share',v+'%');return v+'%'})
    }else show('<div class="single">'+pulse+'</div>','Save it for <em>one thing.</em>','When three messages all ask for attention, the mark loses its meaning. Leave two of them quiet.',exit)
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
function room(){
  let mode=1,selected=1,gap=12,step=0
  const tasks=['Sketch the opening','Review the first draft','Choose a cover']
  const notes=['Set the scene in Madrid.','Read the first paragraph aloud.','Compare the two paper stocks.']
  const list='<div class="demo tasks"><small>Notebook &nbsp; / &nbsp; Today</small>'+tasks.map(t=>'<div>'+t+'</div>').join('')+'</div>'
  return {number:4,chapters:['Density','Focus','Rhythm','Sequence','Designer’s note'],reverse:[1,3],render(ctx){
    const {page,show,find}=ctx
    if(!page){
      show(list,'Room to <em>think</em>','Three tasks, three ways to space them. Try each layout and notice when you start reading one line at a time.',buttons(['Compact','Balanced','Open']))
      choice(ctx,mode,i=>{mode=i;find('.tasks').style.setProperty('--space',[.32,.8,1.35][i]+'em')})
    }else if(page===1){
      show('<div class="demo tasks">'+tasks.map((t,i)=>'<button>'+t+'<small>'+notes[i]+'</small></button>').join('')+'</div>','Make space <em>locally.</em>','Select a task. Only the line you’re working on opens up, so you can still see what comes next.')
      choice(ctx,selected,i=>selected=i)
    }else if(page===2){
      show(list,'Find your <em>rhythm.</em>','Adjust the gap between lines. Where does a single list start to feel like three separate notes?',range('Spacing',gap,2,24))
      slider(ctx,v=>{gap=v;find('.tasks').style.setProperty('--space',v/16+'em');return v+'px'})
    }else if(page===3){
      show('<div class="demo sequence"><small></small><strong></strong><p></p><button></button></div>','One step <em>at a time.</em>','Move through the three tasks on the card. What do you gain by hiding the list? What do you miss?')
      const update=()=>{find('small').textContent='Task 0'+(step+1)+' / 03';find('strong').textContent=tasks[step];find('.sequence p').textContent=notes[step];find('button').textContent=step===2?'Start again ↺':'Next task →'}
      find('button').onclick=()=>{step=(step+1)%3;update()};update()
    }else show('<div class="frames"><i></i><i></i><i></i></div>','Space is a <em>choice.</em>','A compact list helps us compare. A single open note helps us write. The right amount of space depends on what we’re here to do.',exit)
  }}
}
export function experiment(id){
  return ({'soft-signal':signal,'new-leaf':leaf,'room-to-think':room})[id]?.()
}
