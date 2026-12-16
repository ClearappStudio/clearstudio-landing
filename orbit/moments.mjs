// Each example remains readable at its default setting.
const picture=(id,alt)=>'<button class="journal-art" aria-label="Enlarge '+alt+'"><img draggable="false" alt="'+alt+'" src="work/'+id+'.webp"></button>'
function switcher(names,views,selected=0){
  return '<div class="examples"><div class="panes">'+views.map((v,i)=>'<div aria-hidden="'+(i!==selected)+'" '+(i!==selected?'inert':'')+'>'+v+'</div>').join('')+'</div><div class="choices">'+names.map((n,i)=>'<button data-pick="'+i+'" aria-pressed="'+(i===selected)+'">'+n+'</button>').join('')+'</div></div>'
}
const note='Call Alex about Friday'
const margin='<div class="paperNote"><small>Tuesday, 3 November</small><div>08.00　 Project catch-up</div><em>'+note+'</em></div>'
const task='<div class="paperNote"><small>Tasks　 /　 Tuesday</small><div>○　'+note+'</div><small>From Project catch-up</small></div>'
const docs=['Technical review · Email','Meeting note','Task']
const details=['Capacity tests are still under way.','Start with five customers until testing ends.','Define success before sending invitations.']
const fragments=(names,lines)=>'<div class="fragments">'+names.map((n,i)=>'<div><small>'+n+'</small>'+lines[i]+'</div>').join('')+'</div>'
const records=fragments(docs,details)
const sourceView=switcher(['Evidence','Decision','Open task'],docs.map((d,i)=>'<div class="paperNote"><small>'+d+'　 /　 Pilot</small>'+details[i]+'</div>'),1)
const monthNames='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const costs=[1400,1400,1450,1400,1400,1550,1600,1400,1800,1400,1400,1550]
const money=n=>'€'+n.toLocaleString('en-US')
function year(){
  return '<div class="yearBars">'+costs.map((v,i)=>'<button data-month="'+i+'" aria-pressed="'+(i===8)+'" aria-label="'+monthNames[i]+' '+money(v)+'" style="--h:'+((v-1250)/550*100)+'%">'+monthNames[i][0]+'</button>').join('')+'</div><output>Sep · €1,800 planned</output><small>Illustrative monthly expenses</small>'
}
function dashboard(){
  return `<div class="prDesk">
    <div class="prPanel">
      <div class="prTop"><span><img src="work/prisma.webp" alt=""> PRISMA</span>Overview</div>
      <div class="prOverview">
        <div class="prRing" aria-hidden="true"></div>
        <div><small>Account balance</small><strong>€2,400</strong>
          <div class="prLine">Committed <b>€1,400</b></div>
          <div class="prLine">Trip savings <b data-trip></b></div>
          <div class="prLine">Available <b data-free></b></div>
        </div>
      </div>
    </div>
    <div class="prForecast">${year()}</div>
    <div class="prGoal"><small>Holiday fund · After close</small><strong data-total></strong> / €1,200<progress value="600" max="1200"></progress></div>
  </div><small class="prCaption">PRISMA concept · Illustrative figures</small>`
}
export function moment(s){
  if(s.continued)return ''
  switch((s.series||s.briefSeries)+s.part){
    case 'daylight2':return margin
    case 'daylight4':return '<small>Tuesday, 3 November</small>'+switcher(['Day','Week','Month'],['day','week-agenda','month'].map(id=>picture(id,'Daylight '+id)))
    case 'daylight5':return switcher(['Margin','Task','Notebook'],[margin,task,picture('notebook','Daylight notebook')],1)
    case 'prisma2':return year()
    case 'prisma4':return switcher(['Travel','Work'],['Holiday travel','Work expenses'].map(n=>'<div class="paperNote"><small>12 Jan　 /　 Example</small>Rail ticket　 − €48<em>'+n+'</em></div>'))
    case 'prisma5':return '<small>Holiday fund　 /　 €1,200 goal</small><output class="fund">€600</output><progress max="1200" value="600"></progress><small>At this month’s close</small><input type="range" min="0" max="200" value="0" step="10" aria-label="Add to savings"><output>+ €0 from reserves</output>'
    case 'prisma6':return s.short?'':dashboard()
    case 'book1':return s.short?records:''
    case 'book2':case 'book6':return sourceView
    case 'studio5':return s.short?picture('book','Introducing Context-first Computing'):''
    case 'bloom10':return '<div class="proofPair">'+switcher(['01','02','03','04'],[1,2,3,4].map(i=>picture('bloom-'+i,'Bloom study '+i)),3)+'<div>'+picture('bloom-5','Bloom')+'<small>Bloom</small></div></div>'
    default:return ''
  }
}
// Keep fictional values across edition changes, only for this page session.
let saved=600, transfer=0, selectedMonth=8
export function bindMoments(root,on){
  function showMonth(){
    root.querySelectorAll('.yearBars').forEach(chart=>{
      Array.from(chart.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===selectedMonth))
      chart.nextElementSibling.textContent=monthNames[selectedMonth]+' · '+money(costs[selectedMonth])+' planned'
    })
  }
  function balance(){
    showMonth()
    root.querySelectorAll('.prDesk').forEach(d=>{
      d.querySelector('[data-trip]').textContent=money(saved)
      d.querySelector('[data-free]').textContent=money(1000-saved)
      d.querySelector('[data-total]').textContent=money(saved+transfer)
      d.querySelector('progress').value=saved+transfer
      d.style.setProperty('--split',((1400+saved)/24)+'%')
    })
    root.querySelectorAll('.trip').forEach(el=>{
      el.value=saved
      const panel=el.closest('.ledger')
      panel.style.setProperty('--split',((1400+saved)/24)+'%')
      panel.querySelector('.reserved').textContent='− '+money(saved)
      panel.querySelector('.remaining').textContent=money(1000-saved)
    })
    root.querySelectorAll('.fund').forEach(el=>{
      const range=el.parentElement.querySelector('input')
      range.value=transfer
      el.textContent=money(saved+Number(range.value))
      el.style.setProperty('--arc',(saved+transfer)/12+'%')
      el.nextElementSibling.value=saved+Number(range.value)
      range.nextElementSibling.textContent='+ '+money(Number(range.value))+' from reserves'
    })
  }
  on(root,'input',e=>{
    if(e.target.matches('.trip'))saved=Number(e.target.value)
    if(e.target.matches(".moment input"))transfer=Number(e.target.value)
    if(e.target.matches('.trip,.moment input'))balance()
  })
  on(root,'click',e=>{
    const pick=e.target.closest('[data-pick],[data-month]')
    if(pick){
      for(const b of pick.parentElement.children)b.setAttribute('aria-pressed',b===pick)
      const m=pick.dataset.month
      if(m!=null){selectedMonth=Number(m);showMonth()}
      else [...pick.parentElement.previousElementSibling.children].forEach((el,i)=>{
        el.inert=i!==Number(pick.dataset.pick)
        el.setAttribute('aria-hidden',el.inert)
      })
    }
    const art=e.target.closest('.ch-objects .motif img')
    if(art&&!document.body.classList.contains('static'))art.animate([{transform:'rotate(-10deg)'},{transform:'rotateY(360deg)'}],{duration:900})
  })
  return balance
}
