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

// Each layer has a flat optical surface with a continuous round-over.
function stack() {
  const g=grid(), r=.205, a=.625, h=.114, b=.056
  const path = [[0,-h,0,-1]]
  for(let i=0;i<=20;i++) {
    const t=(i/20-.5)*Math.PI, s=i<=10?-1:1
    if(i===11) path.push([a,h-b,1,0])
    path.push([a-b+b*cos(t),s*(h-b)+b*sin(t),cos(t),sin(t)])
  }
  path.push([0,h,0,1])
  for(let layer=-1;layer<=1;layer++){
    g.add(100,path.length-1,(_,__,i,j)=>{
      const [rad,y,nv,ny]=path[j], turn=Math.floor(i/25)*Math.PI/2, phi=turn+(i%25)/24*Math.PI/2
      const x=cos(phi), z=sin(phi), s=rad===0?0:a-r
      const X=(s*(cos(turn)-sin(turn))+Math.max(0,rad-s)*x)
      const Z=(s*(cos(turn)+sin(turn))+Math.max(0,rad-s)*z)
      return [[X,y+.35*layer,Z],[x*nv,ny,z*nv],[layer,y,0]]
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

// A gathering of leaves, curved around a fold and gradually opening in a fan.
function pages(){
  const g=grid(),count=38
  for(let j=0;j<count;j++){
    const t=j/(count-1),s=t-.5
    const f=(u,v)=>{
      const x=1.44*(u-.5), z=(v-.5)*.99
      const a=s*.76
      const wave=.268*sin(5.21*x+.04+s*.26+.26*z)+.01*x
      return [cos(a)*x-sin(a)*z, wave+s*(.41+.34*x*x)-.08*z, cos(a)*z+sin(a)*x]
    }
    g.add(62,18,(u,v)=>{
      const n=unit(cross(sub(f(u+.001,v),f(u-.001,v)),sub(f(u,v+.001),f(u,v-.001))))
      return [f(u,v),n,[u,v,t]]
    })
  }
  return g.finish()
}

function moon(){
  const g=grid()
  g.add(120,54,(u,v)=>{
    const t=u*TAU, a=v*TAU, rad=.59, m=.228-.177*cos(t)
    const n=[cos(t)*cos(a),sin(t)*cos(a),sin(a)]
    return [[rad*cos(t)+n[0]*m+.15,rad*sin(t)+n[1]*m,n[2]*m],n,[u,v,1]]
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
export const models = [stack,knot,pages,bloom,moon,sphere]
export const angles = [[.41,.7,.33],[-.34,.12,.43],[.34,-.53,.39],[.42,-.45,.31],[-.28,-.42,.74],[0,0,0]]
