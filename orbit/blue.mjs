import {experiment} from './experiments.mjs'
const family=[
  ['Air','#F4F8FB','almost white'],['Mist','#EAF2F7','quiet surface'],
  ['Paper Blue','#DAE7EF','soft structure'],['Still Water','#C3D7E4','gentle presence'],
  ['Distance','#91B1C8','visible, not loud'],['Deep Quiet','#587F9A','calm emphasis']
]
const moods=[
  ['Low','#dce7f1','#243849','The blue almost disappears into the surface.'],
  ['Balanced','#91b1c8','#10253f','The button catches the eye without drawing it away from the words.'],
  ['High','#305a79','#fff','A deeper blue makes the action the first thing you see.']
]
const blueChapters=['Palette','Attention','Mixer','In use','Designer’s note']
function hex([h,s,l]){
  const a=s/100*Math.min(l/100,1-l/100)
  return '#'+[0,8,4].map(n=>{
    const k=(n+h/30)%12
    return Math.round(255*(l/100-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')
  }).join('').toUpperCase()
}
export function openStudy(panel,leave,work){
  const lab=experiment(work.id)
  const chapters=lab?.chapters||blueChapters
  const last=chapters.length-1
  let page=0,swatch=4,mood=1
  const mix=[205,35,70]
  panel.innerHTML=`<article class="qb">
    <a class="crumb" href="#studies">← All studies</a>
    <div class="qbScene"></div>
    <nav aria-label="${work.name} chapters"><button aria-label="Previous chapter">←</button>
    <span aria-live="polite"></span><button aria-label="Next chapter">→</button></nav>
  </article>`
  const scene=panel.querySelector('.qbScene'),nav=panel.querySelector('nav')
  const [prev,next]=nav.querySelectorAll('button')
  function advance(d){
    if(page+d<0||page+d>=chapters.length){leave();return}
    page+=d
    paint()
  }
  prev.onclick=()=>advance(-1)
  next.onclick=()=>advance(1)
  function paint(){
    prev.setAttribute('aria-label',page?'Previous chapter':'All studies')
    next.setAttribute('aria-label',page===last?'All studies':'Next chapter')
    nav.querySelector('span').textContent='0'+(page+1)+' / 0'+chapters.length+'   ·   '+chapters[page]
    const show=(art,title,body,controls='')=>{
      scene.innerHTML=`<div class="qbArt">${art}</div><div class="qbText">
      <p class="qbLabel">${page?work.name:'Studio study Nº 00'+(lab?.number||1)} &nbsp; / &nbsp; ${chapters[page]}</p>
      <h2 tabindex="-1">${title}</h2><p class="qbBody">${body}</p>${controls}</div>`
    }
    const find=s=>scene.querySelector(s)
    function select(i){
      scene.querySelectorAll('button').forEach((el,k)=>el.setAttribute('aria-pressed',String(i===k)))
    }
    scene.classList.remove('wide')
    scene.classList.toggle('reverse',lab?lab.reverse.includes(page):page===4)
    if(lab){lab.render({page,show,find,select,scene,advance});return}
    if(page===0){
      show('<div class="fan">'+family.map(([name,c],i)=>`<button style="--blue:${c};--n:${i-2.5}" aria-label="${name}"><span>0${i+1}</span></button>`).join('')+'</div>',
        'Quiet <em>Blue</em>','How much space can a colour give you? Pick a shade to see how its role changes.','<output class="sampleName"></output>')
      function choose(i){
        swatch=i;select(i)
        const [name,c,note]=family[i]
        find('output').innerHTML=`<i style="background:${c}"></i><span>${name} · ${c}<small>${note}</small></span>`
      }
      scene.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>choose(i))
      choose(swatch)
    }else if(page===1){
      show('<div class="mock"><small>Notebook &nbsp; / &nbsp; Today</small><strong>Continue your work.</strong><span>Open notebook &nbsp; →</span></div>',
        'Only the <em>blue</em> changed.','', '<div class="filters">'+moods.map(([m])=>'<button>'+m+'</button>').join('')+'</div>')
      function change(i){
        mood=i;select(i)
        const [,bg,ink,text]=moods[i]
        find('.mock span').style.cssText='background:'+bg+';color:'+ink
        find('.qbBody').textContent=text
      }
      scene.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>change(i))
      change(mood)
    }else if(page===2){
      show('<div class="pool"></div>','Build your <em>blue.</em>','',
        '<output></output>'+[['Hue',190,220],['Saturation',12,55],['Lightness',45,92]].map(([n,min,max],i)=>
          `<label>${n}<input type="range" min="${min}" max="${max}" value="${mix[i]}"><span></span></label>`).join(''))
      const update=()=>{
        find('output').textContent=hex(mix)
        find('.pool').style.background=hex(mix)
        scene.querySelectorAll('label span').forEach((s,i)=>s.textContent=mix[i]+(i?'%':'°'))
      }
      scene.querySelectorAll('input').forEach((el,i)=>el.oninput=()=>{mix[i]=+el.value;update()})
      update()
    }else if(page===3){
      show('<div class="mock use"><small>Today</small><strong>Continue where you left off.</strong><p>One task needs your attention.</p><b>Review the foundation note →</b></div>',
        'A quiet <em>signal.</em>','Paper Blue holds the day’s work together. Deep Quiet draws the eye to the one line that needs a decision.')
    }else{
      show('<div class="horizon" aria-hidden="true"><i></i></div>','Room for <em>everything else.</em>',
        'Can blue create structure without creating urgency? The answer depends on proportion, contrast and restraint. The quietest blue is often the one used least.',
        '<a class="next" href="#studies">Return to studies →</a>')
    }
  }
  paint()
  return {advance}
}
