import {models,angles} from './models.mjs'
import {vertex,fragment} from './light.mjs'

// A single transparent canvas keeps all of the geometry in the same scene.
export function createRenderer(canvas, rebuild) {
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,premultipliedAlpha:false,preserveDrawingBuffer:false})
  if (!gl) return null
  const scene=gl.createProgram()
  for (const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader=gl.createShader(type)
    gl.shaderSource(shader,src)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader))
    gl.attachShader(scene,shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(scene)
  if (!gl.getProgramParameter(scene,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(scene))
  const names=['clip','lightTime','tint','angles','blend','open','kind','alpha']
  const u=Object.fromEntries(names.map(name=>[name,gl.getUniformLocation(scene,name)]))
  const attributes=['aPos','aNormal','aData'].map(name=>gl.getAttribLocation(scene,name))
  gl.useProgram(scene)
  gl.enable(gl.DEPTH_TEST)
  const meshes=[]
  function upload(target,data) {
    const buf=gl.createBuffer()
    gl.bindBuffer(target,buf)
    gl.bufferData(target,data,gl.STATIC_DRAW)
    return buf
  }
  function prepare(i) {
    if(meshes[i]) return meshes[i]
    const {vertices,indices}=models[i]()
    return meshes[i]={v:upload(gl.ARRAY_BUFFER,vertices),i:upload(gl.ELEMENT_ARRAY_BUFFER,indices),count:indices.length}
  }
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault()
    rebuild(false)
  },{once:true})
  canvas.addEventListener('webglcontextrestored',()=>rebuild(true),{once:true})
  function paint(objects,w,h,time,boost) {
    const density=Math.min(window.devicePixelRatio||1,2.1,Math.sqrt((boost?4.3:3.5)*1e6/(w*h)))
    const width=Math.round(w*density),height=Math.round(h*density)
    if(canvas.width!==width||canvas.height!==height) {
      canvas.width=width
      canvas.height=height
      gl.viewport(0,0,width,height)
    }
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.uniform1f(u.lightTime,.52*Math.sin(time*.58))
    for(const o of objects) {
      if(o.alpha<.013||o.size<1||o.x+o.size<0||o.y+o.size<0||o.x-o.size>w||o.y-o.size>h) continue
      const k=o.kind, m=prepare(k)
      gl.bindBuffer(gl.ARRAY_BUFFER,m.v)
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.i)
      attributes.forEach((v,i)=>{
        gl.enableVertexAttribArray(v)
        gl.vertexAttribPointer(v,3,gl.FLOAT,false,36,12*i)
      })
      gl.uniform4f(u.clip,2*o.x/w-1,1-2*o.y/h,.92*o.size/w,.92*o.size/h)
      gl.uniform3f(u.angles,...angles[k].map((val,i)=>val+o.rot[i]))
      gl.uniform1i(u.kind,k)
      gl.uniform1f(u.open,o.unfold||0)
      gl.uniform1f(u.blend,o.tint?.[3]||0)
      gl.uniform3f(u.tint,...(o.tint||[1,1,1]).slice(0,3))
      gl.uniform1f(u.alpha,o.alpha)
      gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_SHORT,0)
    }
  }
  return {paint,prepare}
}