import {createRenderer} from './renderer.mjs'
const $=q=>document.querySelector(q)
const {cos,sin,min,max}=Math
const clip=x=>max(0,min(1,x)),mix=(a,b,t)=>a+(b-a)*t
const turns=new Map()
const tones=['blue','orange','green','paper']
function loadStudyTones(){
  if(gl)return
  for(const name of tones){
    if(turns.has(name))continue
    const img=new Image()
    img.onload=needsFrame
    img.src='art/knot-'+name+'.webp'
    turns.set(name,img)
  }
}
function loadTurn(k){
  if(k<0||gl||turns.has(k))return
  const sheet=new Image(),close=new Image()
  for(const [name,img] of [['turn',sheet],['close',close]]){
    img.onload=needsFrame
    img.src='art/'+k+'-'+name+'.webp'
  }
  turns.set(k,{sheet,close})
}
const staticShots=[0,1,2,3,4].map(k=>{
  const img=document.createElement('div')
  img.style.backgroundImage='url(art/'+k+'.webp)'
  $('#stills').append(img)
  return img
})
const motionQuery=matchMedia('(prefers-reduced-motion: reduce)')
let motion=!motionQuery.matches,gl,raf=0,now=0,last=0,initial=true,target=-1,detail=false
const bg=$('#sky'), canvas=$('#canvas'), glints=$('#glints')
let w,h,portrait,short,items=[],transitionStart=-1000,from=[],to=[],mx=0,my=0,px=0,py=0
let destination=null, exiting=false, dragging=false, vx=0, vy=0, lastDrag=0, tint=[1,1,1,0],nextTint=tint,relativeMotion=0
const posesByModel=staticShots.map(()=>[0,0])
function needsFrame(){
  if(!document.hidden&&!raf) raf=requestAnimationFrame(draw)
}
export function setMotion(value){
  motion=value
  if(!motion) mx=my=px=py=0
  document.body.classList.toggle('static',!motion)
  $('#motion').textContent=motion?'Motion on':'Motion off'
  $('#motion').setAttribute('aria-pressed',String(motion))
  needsFrame()
}
motionQuery.addEventListener('change',()=>setMotion(!motionQuery.matches))
function enableWebGL(on) {
  gl=null
  canvas.classList.remove('ready')
  document.body.classList.remove('rendered')
  if(on) try {
    gl=createRenderer(canvas,enableWebGL)
    if(gl) {
      // Stage the more complex meshes across frames on slower tablets.
      let k=0
      function prep(){
        if(!gl) return
        gl.prepare(k++)
        if(k<5) requestAnimationFrame(prep)
        else {canvas.classList.add('ready');needsFrame()}
      }
      requestAnimationFrame(prep)
    }
  } catch(e) {console.warn('Using still artwork',e)}
  needsFrame()
}
function layout(){
  const shell=$('#universe')
  w=shell.clientWidth||innerWidth;h=shell.clientHeight||innerHeight
  portrait=w<=h
  short=h<520 && !portrait
  to=poses()
  from=to.map(x=>({...x}));items=to.map(x=>({...x}));transitionStart=-1200
  needsFrame()
}
function poses(){
  const p=[]
  for(let i=0;i<5;i++){
    const active=i===target
    // Each sculpture enters from a vanishing point in the unoccupied sky.
    let x=w*(portrait?.50:.267),y=h*(portrait?(h<740?.218:.248):.475)
    let size=portrait?min(.42*w,.267*h):min(w*.414,h*.69)
    size*=.81
    if(short)size*=.86
    // Fade at the anchor. Never cross the wordmark or intersect another mesh.
    if(!active||detail)size*=.93
    p.push({x,y,size,alpha:active&&!detail?1:0,open:active?1:0})
  }
  return p
}
export function changeWorld(index,hideModel=false,color=null) {
  loadTurn(index)
  if(index===1)loadStudyTones()
  nextTint=color||[1,1,1,0]
  if(target===index&&detail===hideModel) {needsFrame();return}
  from=items.map(x=>({...x}))
  exiting=from.some(x=>x.alpha>.001)
  destination=null
  if(index<0&&exiting&&motion){
    const box=$('.brand svg').getBoundingClientRect()
    destination={x:box.x+box.width/2,y:box.y+box.height/2,size:box.width}
  }
  document.body.classList.toggle('landing',!!destination)
  vx=vy=0;dragging=false;target=index;detail=hideModel
  to=poses()
  transitionStart=performance.now()
  relativeMotion=0
  needsFrame()
}
function draw(stamp) {
  raf=0
  if(document.hidden)return
  const dt=min(50,max(0,stamp-last))*.001
  if(motion && target>=0 && dt<.029 && stamp-transitionStart>1250&&!initial&&!relativeMotion&&!dragging&&!vx&&!vy) {needsFrame();return}
  last=stamp
  if(!dragging&&target>=0&&motion){
    posesByModel[target][0]+=vx*dt
    posesByModel[target][1]+=vy*dt
    const slow=v=>Math.abs(v)<.025?0:v*Math.exp(-dt*5.7)
    vx=slow(vx);vy=slow(vy)
  }
  const t=motion?(now+=dt):0
  const elapsed=stamp-transitionStart
  const pause=destination?240:exiting?300:110
  const k=motion?clip(elapsed/(pause+460)):1
  const smooth=motion?1-Math.exp(-dt*5.4):1
  px=mix(px,mx,smooth);py=mix(py,my,smooth)
  tint=tint.map((c,i)=>mix(c,nextTint[i],smooth))
  let moving=vx||vy
  const drawables=to.map((end,i)=>{
    const start=from[i]
    const mid=items[i]
    const progress=motion?clip(end.alpha?(elapsed-pause)/460:elapsed/(destination?630:290)):1
    const f=progress*progress*(3-2*progress)
    for(const key in end)mid[key]=mix(start[key],end[key],f)
    const scale=motion?min(1,w/1050):0, phase=i*2.7
    if(destination&&start.alpha>0){
      const arc=sin(f*Math.PI)
      mid.x=mix(start.x,destination.x,f)-arc*w*.056
      mid.y=mix(start.y,destination.y,f)+arc*h*.034
      mid.size=mix(start.size,destination.size,1-(1-f)**1.5)
      mid.alpha=start.alpha*(1-clip((progress-.58)/.39))
    }
    const lift=destination?0:(1-mid.alpha)*mid.size*.045*(end.alpha?1:-1)
    const x=mid.x+scale*(sin(.67*t+phase)*5+px*(10+2*i))
    const y=mid.y+scale*(cos(.81*t+phase)*7+py*(9+1.25*i))+lift
    const size=mid.size
    const pointed=1
    const rx=motion?.073*sin(t*.71+phase)+py*.10:0
    const ry=motion?.13*cos(.57*t+phase)+px*.15:0
    const rz=motion?.058*sin(.68*t+phase):0
    const flick=motion?(relativeMotion*mid.open):0
    const rot=[rx+.1*pointed,ry+pointed*(i===2?.18:.30)+flick,rz+pointed*(i===2?.14:-.18)+(i===3&&motion?.22*sin(.37*t):0)]
    if(motion){
      rot[1]+=destination?f*1.7:(end.alpha?1-f:-f)*.49
      rot[2]+=destination?f*.48:(end.alpha?1-f:-f)*.12
    }
    rot[0]+=posesByModel[i][0]
    rot[1]+=posesByModel[i][1]
    return {x,y,size,rot,alpha:mid.alpha,kind:i,unfold:pointed,tint:i===1?tint:null}
  })
  const focus=items.slice(0,5).reduce((amt,obj)=>amt+obj.open,0)
  const lean=items.slice(0,5).reduce((a,p,i)=>a+p.open*[1,-.82,-.63,.88,0][i],0)
  bg.style.transform='translate3d('+(-px*5+lean*w*.012)+'px,'+(-py*4+focus*h*.006)+'px,0) scale('+(1+.045*focus)+')'
  glints.style.transform='translate3d('+(px*7)+'px,'+(py*5)+'px,0)'
  if((target===-1||detail) && k>=1){
    canvas.style.visibility='hidden'
    $('#stills').style.visibility='hidden'
  } else {
    canvas.style.visibility=''
    $('#stills').style.visibility=''
  }
  if((target===-1||detail)&&k>=1){ /* Only the sky is visible. */ }
  else if(gl && canvas.classList.contains('ready')) {
    gl.paint(drawables,w,h,t,target>=0)
    if(!document.body.classList.contains('rendered'))document.body.classList.add('rendered')
  } else {
    drawables.forEach(({x,y,alpha,size},i)=>{
      const el=staticShots[i].style
      if(!alpha){el.opacity=0;return}
      const frame=Math.round(24-8*clip(Math.abs(relativeMotion)))
      const pack=turns.get(i)
      const full=frame===24&&pack?.close.naturalWidth
      const rotating=!full&&frame&&pack?.sheet.naturalWidth
      const tone=i===1&&full&&nextTint[3]?turns.get(tones[nextTint[0]>.95?1:nextTint[0]>.8?3:nextTint[1]>.6?2:0]):null
      const art=rotating?pack.sheet.src:full?(tone?.naturalWidth?tone:pack.close).src:'art/'+(i<=4?i:5)+'.webp'
      if(staticShots[i].dataset.frame!==art){
        el.backgroundImage='url("'+art+'")'
        el.backgroundSize=rotating?'500% 500%':'100% 100%'
        staticShots[i].dataset.frame=art
      }
      el.backgroundPosition=rotating?(frame%5)*25+'% '+Math.floor(frame/5)*25+'%':'0 0'
      el.width=el.height=size+'px'
      el.opacity=alpha
      el.transform='translate3d('+(x-size/2)+'px,'+(y-size/2)+'px,0) rotate('+(posesByModel[i][0]-posesByModel[i][1]+(destination?1-alpha:0))+'rad)'
    })
  }
  initial=false
  if(motion) {
    relativeMotion=Math.abs(relativeMotion)>.002?relativeMotion*Math.exp(-dt*4):0
    if(k<1 || moving || Math.abs(mx-px)+Math.abs(my-py)>.005 || (target>=0&&!detail&&!$('#directory').open)) needsFrame()
  }
}
function stars(){
  let seed=76
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  const sparks=[[13,26],[88,35],[9,59],[82,70]]
  let html=''
  for(let i=0;i<30;i++){
    const [x,y]=sparks[i]||[rand()*100,rand()*85+6]
    if(x>23&&x<77&&y>34&&y<62)continue
    html+='<i class="'+(sparks[i]?'star':'')+'" style="left:'+x+'%;top:'+y+'%;--size:'+(sparks[i]?6+rand()*5:1+rand()*1.7)+'px;--pace:'+(2+rand()*3)+'s;--delay:-'+(4*rand())+'s"></i>'
  }
  $('#glints').innerHTML=html
}
export function startWorld(){
  $('#motion').onclick=()=>setMotion(!motion)
  document.addEventListener('pointermove',e=>{
    if(!motion)return
    if(e.pointerType!=='touch'){mx=2*e.clientX/w-1;my=2*e.clientY/h-1;if(!detail)needsFrame()}
  })
  document.addEventListener('pointerout',e=>{if(!e.relatedTarget){mx=my=0;needsFrame()}})
  document.addEventListener('visibilitychange',needsFrame)
  $('#directory').addEventListener('close',needsFrame)
  window.addEventListener('resize',layout)
  layout()
  stars()
  setMotion(motion)
  requestAnimationFrame(()=>{
    enableWebGL(true)
    if(!gl){
      loadTurn(target)
      if(!navigator.connection?.saveData) {
        loadTurn(0)
        for(let i=1;i<=4;i++)setTimeout(()=>{if(!document.hidden&&motion)loadTurn(i)},i*840)
      }
    }
  })
}
export function onSculpture(x,y){
  if(target<0 || detail || !motion)return false
  const p=items[target]
  return Math.hypot(x-p.x,y-p.y)<p.size*.51
}
export function rotateSculpture(dx,dy){
  const time=performance.now()
  if(dx===undefined){
    if(time-lastDrag>70)vx=vy=0
    dragging=false
    document.body.style.cursor=''
    needsFrame()
    return
  }
  if(!motion||target<0||detail)return
  document.body.style.cursor='grabbing'
  const gain=5/Math.max(145,items[target].size)
  const speed=d=>min(7,max(-7,d*gain*1000/max(10,time-lastDrag)))
  vx=dragging?mix(vx,speed(dy),.38):0
  vy=dragging?mix(vy,speed(-dx),.38):0
  posesByModel[target][0]+=dy*gain
  posesByModel[target][1]-=dx*gain
  lastDrag=time;dragging=true
  needsFrame()
}
export function spin(delta){if(motion){relativeMotion+=delta;needsFrame()}}