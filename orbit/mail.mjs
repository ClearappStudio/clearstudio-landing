const folders=[
 ['Action Items','You need to do something.','M4 12l5 5L20 6'],
 ['Read Later','Give it time when you have it.','M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14'],
 ['Waiting On','The next move belongs to someone else.','M12 7v5l4 2 M12 2a10 10 0 1 0 .01 0'],
 ['Vault','Keep a small number of important records.','M3 4h18v5H3z M5 9v11h14V9 M10 13h4'],
 ['Archive','Nothing needs your attention.','M3 13v7h18v-7 M12 3v12m-5-5 5 5 5-5']
]
const messages=[
 ['Inés · Print studio','One last look','Can you check the cover proof by noon? I’ll hold the press until I hear from you.',0],
 ['Leo · Field notes','The colour of shadows','I found the essay we talked about. Save it for a quiet afternoon.',1],
 ['Clara · Gallery','Opening night','I have your dates. I’ll confirm the room with the team and get back to you on Friday.',2],
 ['Andrés · Editions','Signed agreement','Here’s the final licence for the exhibition. Please keep this copy for your records.',3],
 ['Marta · Studio','All set','The books arrived this morning. Thanks for arranging delivery!',4]
]
const stamp='<span class="cmSeal" aria-hidden="true"></span>'
const head=(tag,title,body)=>'<div class="cmText"><div class="cmTag">'+tag+'</div><h2 tabindex="-1">'+title+'</h2><p>'+body+'</p></div>'
const envelope='<button class="cmEnvelope" data-move="1" aria-label="Open Clear Mail"><span class="cmLetter">Clear Mail<small>One message at a time.</small></span><i></i><b></b>'+stamp+'</button>'
const purposes=[
 'You need to reply or do something.',
 'Save it for a quieter moment.',
 'You’re waiting for someone else to respond.',
 'Keep key records, like a contract.'
]
function setup(){
  const files=folders.slice(0,4).map(([name,,path],i)=>
    '<li><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg><strong>'+name+'</strong><span>'+purposes[i]+'</span></li>'
  ).join('')
  return '<div class="cmSetup"><h2 tabindex="-1">Create four <em>folders.</em></h2><p>Set them up in the mail app you already use.</p><ul>'+files+'</ul><p>None of these fit? Just archive the message.</p><button class="primary" data-move="1">Try five sample emails　→</button></div>'
}
const labels=['Clear Mail','The problem','Four folders','Practice','The routine','Private beta']
const mailto='mailto:hello@clearstudio.app?subject=Clear%20Mail%20private%20beta'
export function openMail(panel,exit){
 let step=0,opening=false
 const moves=[]
 panel.innerHTML='<article class="cm"><div class="cmTop"><a class="crumb" href="#projects">← All projects</a><span>'+stamp+' Clear Mail</span></div><div class="cmStage"></div><nav class="cmNav" aria-label="Clear Mail pages"><button aria-label="Previous" data-move="-1">←</button><span aria-live="polite"></span><button aria-label="Next" data-move="1">→</button></nav></article>'
 const root=panel.querySelector('.cm'),stage=root.querySelector('.cmStage')
 function practice(){
   const i=moves.length,m=messages[i]
   if(!m)return '<div class="cmDone">'+stamp+'<h2 tabindex="-1">Room to <em>think.</em></h2><p>Five decisions. Nothing left in the inbox.</p><div>'+folders.map(([name],j)=>'<span>'+name+'　'+moves.filter(v=>v===j).length+'</span>').join('')+'</div><button class="primary" data-move="1">See the routine　→</button><button class="next" data-reset>Try again ↻</button></div>'
   return '<div class="cmTry"><div class="cmMessage"><small>Sample inbox　 /　 '+(i+1)+' of 5</small><h2 tabindex="-1">'+m[1]+'</h2><small>'+m[0]+'</small><p>'+m[2]+'</p><div class="cmTools"><button data-undo '+(!i?'disabled':'')+'>↶ Undo</button><button data-hint>Show suggestion</button></div></div><div class="cmFolders"><div class="cmTag">Where does it belong?</div>'+folders.map(([name,desc,path],j)=>'<button data-file="'+j+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg><span>'+name+'<small>'+desc+'</small></span><b>↗</b></button>').join('')+'</div></div>'
 }
 function render(){
   const views=[
    ()=>'<div class="cmHero"><div>'+head('System 01　 /　 Private beta','Clear <em>Mail</em>','Email should end in a decision.')+'<p class="cmIntro">A simple way to handle email with four folders in the mail app you already use.</p><button class="primary" data-move="1">Open the envelope　→</button></div>'+envelope+'</div>',
    ()=>'<div class="cmProblem"><div class="cmStack" aria-hidden="true">'+messages.slice(0,3).map(([from,sub])=>'<div><small>'+from+'</small>'+sub+'</div>').join('')+'</div><div>'+head('The problem','Still on <em>your mind.</em>','A proof to approve. An essay to read. A reply you’re waiting for. Every time you open your inbox, you make the same decisions all over again.')+'<button class="primary" data-move="1">Meet the four folders　→</button></div></div>',
    setup,
    practice,
    ()=>'<div class="cmRoutine">'+head('Decide　 /　 Defer　 /　 Archive','Four places. <em>No limbo.</em>','An email should remain visible only while it needs your attention.')+'<ol>'+['Decide what each new message needs.','If it needs attention, choose one of the four folders.','Archive it straight away if there’s nothing to do.','Once the work is done, archive the conversation.'].map((s,i)=>'<li><span>0'+(i+1)+'</span>'+s+'</li>').join('')+'</ol></div>',
    ()=>'<div class="cmEnd">'+stamp+head('Private beta　 /　 Guide and practice','Your inbox should not<br>live in <em>your head.</em>','Try the four folders for seven days with your own mail app. We’re testing Clear Mail with a small group and would love to hear how it works for you.')+'<a class="primary" href="'+mailto+'">I want to try Clear Mail　↗</a><a href="/projects/clear-mail/guide/" class="cmPrivacy">Read the guide ↗︎</a><button class="cmPrivacy" aria-expanded="false" data-privacy>Your email remains yours　+</button><p hidden>We do not store the full content of your messages, read attachments or sell data. This demo uses fictional messages and never connects to your inbox.</p></div>'
   ]
   stage.innerHTML=views[step]()
   root.querySelector('.cmNav span').textContent='0'+(step+1)+' / 0'+labels.length+'　·　'+labels[step]
   root.querySelector('.cmNav button:last-child').textContent=step===labels.length-1?'↩︎':'→'
   root.querySelector('.cmNav button:last-child').setAttribute('aria-label',step===labels.length-1?'Return to projects':'Next')
 }
 function advance(dir){
   if(opening)return
   if(step+dir<0||step+dir>=labels.length)return exit()
   if(step===0&&dir===1&&!document.body.classList.contains('static')){
     const letter=stage.querySelector('.cmLetter')
     letter.animate([{transform:'translateY(0)'},{transform:'translateY(-42%) rotate(6deg)'}],{duration:380,easing:'ease-in-out',fill:'forwards'})
     stage.querySelector('.cmEnvelope').animate([{opacity:1},{opacity:0,transform:'translateY(16%) rotate(0) scale(.93)'}],{delay:200,duration:230,fill:'forwards'})
     opening=true;step++
     setTimeout(()=>{opening=false;if(root.isConnected&&step===1)render()},420)
     return
   }
   step+=dir
   render()
 }
 root.addEventListener('click',e=>{
   const b=e.target.closest('button')
   if(!b)return
   if(b.dataset.move)return advance(+b.dataset.move)
   if(b.hasAttribute('data-privacy')){
     const p=b.nextElementSibling
     p.hidden=!p.hidden
     b.setAttribute('aria-expanded',!p.hidden)
     b.textContent='Your email remains yours　'+(p.hidden?'+':'−')
     return
   }
   if(b.hasAttribute('data-hint')){
     const target=root.querySelector('[data-file="'+messages[moves.length][3]+'"]')
     target.classList.add('suggested')
     b.textContent=folders[+target.dataset.file][0]
     return
   }
   if(b.dataset.file){
     const old=root.querySelector('.cmMessage'),rect=old.getBoundingClientRect(),to=b.getBoundingClientRect()
     if(!document.body.classList.contains('static')&&old.animate){
       const ghost=old.cloneNode(true)
       ghost.inert=true
       ghost.querySelector('.cmTools').remove()
       ghost.style.cssText='position:fixed;pointer-events:none;z-index:8;animation:none;top:'+rect.top+'px;left:'+rect.left+'px;width:'+rect.width+'px;height:'+rect.height+'px'
       document.body.append(ghost)
       ghost.animate([{opacity:1},{opacity:0,transform:'translate('+(to.x-rect.x+(to.width-rect.width)/2)+'px,'+(to.y-rect.y+(to.height-rect.height)/2)+'px) scale(.14) rotate(9deg)'}],{duration:480,easing:'ease-in',fill:'forwards'}).finished.then(()=>ghost.remove())
     }
     moves.push(+b.dataset.file)
   }else if(b.hasAttribute('data-undo'))moves.pop()
   else if(b.hasAttribute('data-reset'))moves.length=0
   else return
   stage.innerHTML=practice()
   if(!e.detail)stage.querySelector('h2').focus({preventScroll:true})
 })
 render()
 return {advance}
}
