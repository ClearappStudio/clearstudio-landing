// Geometry for the five studio sculptures. Y points up. Normals are stored per vertex.
const TAU = Math.PI * 2, {sin, cos, hypot, abs, sqrt} = Math
const sub = (a,b) => a.map((v,i)=>v-b[i])
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit = a => { const len = hypot(...a)||1; return a.map(x=>x/len) }
function grid() {
  const vertices = [], indices = []
  function add(w, h, vertex) {
    const start = vertices.length/9
    for(let j=0;j<=h;j++) for(let i=0;i<=w;i++){
      const [p,n,data] = vertex(i/w,j/h,i,j)
      vertices.push(...p,...n,...data)
      const k=start+i+j*(w+1)
      if(i<w && j<h) indices.push(k,k+1,k+w+1,k+1,k+w+2,k+w+1)
    }
  }
  return {add,finish:()=>({vertices:new Float32Array(vertices),indices:new Uint16Array(indices)})}
}

// Eight soft cubes, separated just enough to see the light between them.
function assembly(){
  const g=grid()
  for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){
    g.add(84,42,(u,v)=>{
      const a=u*TAU,b=(v-.5)*Math.PI
      const d=[cos(a)*cos(b),sin(b),sin(a)*cos(b)]
      const r=.278/Math.pow(d.reduce((s,n)=>s+n**5*Math.sign(n),0),.2)
      const n=unit(d.map(c=>Math.sign(c)*c**4))
      const q=d.map(c=>c*r),p=q.map((c,i)=>c+[x,y,z][i]*.291)
      return [p,n,[x,y,z]]
    })
  }
  return g.finish()
}

// A continuous trefoil with a variable circular section and precomputed proximity shadows.
function knot() {
  const g=grid()
  const at=t=>[.232*(sin(t)+2*sin(2*t)),.232*(cos(t)-2*cos(2*t)),-.27*sin(3*t)]
  const trace=Array.from({length:72},(_,k)=>at(k*TAU/72))
  const rings=Array.from({length:225},(_,i)=>{
    const t=i*TAU/224, p=at(t), T=unit(sub(at(t+.002),at(t-.002)))
    const B=unit(cross(T,[0,0,1])), N=cross(B,T)
    return {p,B,N,t}
  })
  g.add(224,48,(u,v,i)=>{
    const {p,B,N,t}=rings[i], n=B.map((c,k)=>c*cos(v*TAU)+N[k]*sin(v*TAU))
    const pt=p.map((c,k)=>c+n[k]*(.194+.016*cos(t*3)))
    let ao=0
    for(let k=0;k<72;k+=2) {
      const q=trace[k], x=q[0]-pt[0],y=q[1]-pt[1],z=q[2]-pt[2]
      const d2=x*x+y*y+z*z
      ao+=Math.max(0,n[0]*x+n[1]*y+n[2]*z)*.021/(d2*d2+.002)
    }
    return [pt,n,[u,v,1-Math.min(.82,ao*.55)]]
  })
  return g.finish()
}

// A ring of individual folded, twisted leaves, with an elliptical cross section.
function bloom(){
  const g=grid(), count=64
  for(let i=0;i<count;i++){
    const t=i/count*TAU
    const f=(u,v)=>{
      const a=u*TAU,b=v*TAU, twist=.65+.62*sin(2*t+.45)
      const f=.53+.47*sin(b), r=.575+f*(.36*cos(a)*cos(twist)-.245*sin(a)*sin(twist))
      const z=f*(.36*cos(a)*sin(twist)+.245*sin(a)*cos(twist))+.095*cos(t*2+.3)
      const theta=t+.62*(r-.55)+.35*z+.021*cos(b)
      return [(r+.012*sin(b)*cos(a+twist))*cos(theta),(r+.012*sin(b)*cos(a+twist))*sin(theta),z+.012*sin(b)*sin(a+twist)]
    }
    // Rounded rim, and slightly convex broad sides.
    g.add(52,14,(u,v)=>{
      const p=f(u,v),n=unit(cross(sub(f(u+.001,v),f(u-.001,v)),sub(f(u,v+.002),f(u,v-.002))))
      return [p,n,[u,v,t]]
    })
  }
  return g.finish()
}

// A pair of cast quotation marks, each tapering from bowl to terminal.
function quotes(){
  const g=grid()
  for(const side of [-1,1]){
    const f=(u,v)=>{
      const a=v*TAU,t=Math.max(0,u-.4)/.6
      const r=u<.4?.298*sqrt(Math.max(0,1-(1-u/.4)**2)):.298*(1-t**1.45)*(.76+.24*cos(Math.PI*t))
      return [side*.353+.045+.15*t-.58*t**2.5+r*cos(a),.484-(u<.4?.745*u:.298+.69*t),r*sin(a)*.88]
    }
    g.add(144,72,(u,v)=>{
      const q=Math.min(.999,Math.max(.001,u))
      const n=unit(cross(sub(f(q+.0001,v),f(q-.0001,v)),sub(f(q,v+.0001),f(q,v-.0001))))
      return [f(u,v),n,[u,v,side]]
    })
  }
  return g.finish()
}
// Rounded section swept between the two circles in the studio mark.
function moon(){
  const g=grid()
  const f=(u,v)=>{
    const a=TAU*u,b=TAU*v
    const inner=[.18+.616*cos(a),.15+.616*sin(a)]
    const outer=[.87*cos(a),.87*sin(a)]
    const t=.5+.5*Math.tanh(2*cos(b))/Math.tanh(2)
    return [...inner.map((x,i)=>x+t*(outer[i]-x)),.114*Math.tanh(2*sin(b))]
  }
  g.add(196,72,(u,v)=>{
    const n=unit(cross(sub(f(u+.0001,v),f(u-.0001,v)),sub(f(u,v+.0001),f(u,v-.0001))))
    return [f(u,v),n,[u,v,1]]
  })
  return g.finish()
}
function sphere(){
  const g=grid()
  g.add(48,24,(u,v)=>{
    const n=[cos(u*TAU)*sin(v*Math.PI),cos(Math.PI*v),sin(u*TAU)*sin(v*Math.PI)]
    return [n,n,[u,v,1]]
  })
  return g.finish()
}
export const models = [assembly,knot,quotes,bloom,moon,sphere]
export const angles = [[.46,.44,.07],[-.34,.12,.43],[.06,-.53,.03],[.42,-.45,.31],[-.15,-.46,.17],[0,0,0]]
