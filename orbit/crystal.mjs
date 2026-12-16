// Orthographic glass prism. Draw far facets first, then the polished edge highlights.
export function crystal(canvas,angles){
 const ctx=canvas.getContext('2d'),still=matchMedia('(prefers-reduced-motion: reduce)').matches
 let drag,frame,last=0
 const faces=[[0,1,2],[5,4,3],[0,3,4,1],[1,4,5,2],[2,5,3,0]]
 function draw(t=0){
  if(!canvas.isConnected)return
  if(!still&&!drag)frame=requestAnimationFrame(draw)
  if(t&&t-last<40)return
  last=t
  const a=angles.y+(drag||still?0:.14*Math.sin(t/2700)),b=angles.x
  const c=Math.cos,s=Math.sin
  const vertices=[-80,80].flatMap(z=>[[0,-191],[-173,109],[173,109]].map(([x,y])=>{
   const X=x*c(a)+z*s(a),Z=z*c(a)-x*s(a),Y=y*c(b)-Z*s(b)
   return [260+X*.99-Y*.14,265+X*.14+Y*.99,Z*c(b)+y*s(b)]
  }))
  ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,520,520)
  const poly=pts=>{ctx.beginPath();pts.forEach(([x,y])=>ctx.lineTo(x,y));ctx.closePath()}
  const grad=(x,y,u,v,colors)=>{let g=ctx.createLinearGradient(x,y,u,v);colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g}
  const planes=faces.map(f=>f.map(k=>vertices[k]))
  const depth=f=>f.reduce((n,p)=>n+p[2],0)/f.length
  planes.sort((u,v)=>depth(u)-depth(v))
  for(const [i,f] of planes.entries()){
   const [x,y]=f[0],[u,v]=f[1]
   poly(f)
   ctx.fillStyle=grad(x,y,u,v,['#211783c9','#4978ffd9','#d4fff87a','#fcfaffbf','#9866fc92','#241975db'])
   ctx.fill()
   ctx.save();ctx.clip()
   ctx.fillStyle=grad(90,360,400,125,['#101754a6','#24fddf77','#ddffff27','#ffffffa8','#a05dff70','#101b9bc4'])
   ctx.fillRect(0,0,520,520)
   const m=240+80*s(a*3+i)
   poly([[0,410],[520,m-140],[520,m],[0,418]])
   ctx.fillStyle=grad(0,390,500,m,['#4affff00','#edffffbe','#ff8ce466','#f9ff9d88']);ctx.fill()
   ctx.restore()
   const mid=f.reduce(([x,y],p)=>[x+p[0]/f.length,y+p[1]/f.length],[0,0])
   f.forEach(([x,y],j)=>{
    const [u,v]=f[(j+1)%f.length]
    const inner=(x,y)=>[x*.948+mid[0]*.052,y*.948+mid[1]*.052]
    poly([[x,y],[u,v],inner(u,v),inner(x,y)])
    ctx.fillStyle=grad(x,y,u,v,['#252798cc','#c9ffff','#ffffff','#5dd5ffaa','#604dd9','#ffe0ff'])
    ctx.fill()
   })
   poly(f);ctx.strokeStyle='#ffffffad';ctx.lineWidth=1.1;ctx.stroke()
  }
 }
 canvas.onpointerdown=e=>{
  if(drag)return
  cancelAnimationFrame(frame);canvas.setPointerCapture(e.pointerId)
  drag=[e.clientX,e.clientY,angles.x,angles.y]
 }
 canvas.onpointermove=e=>{
  if(!drag||!canvas.hasPointerCapture(e.pointerId))return
  angles.y=drag[3]+(e.clientX-drag[0])*.012
  angles.x=drag[2]-(e.clientY-drag[1])*.012
  canvas.parentNode.style.setProperty('--beam',Math.sin(angles.y)*18+'deg')
  draw()
 }
 canvas.onlostpointercapture=()=>{drag=null;draw()}
 draw()
 return ()=>cancelAnimationFrame(frame)
}
