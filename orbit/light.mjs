export const vertex = `
precision highp float;
attribute vec3 aPos,aNormal,aData;
uniform mediump int kind;
uniform vec3 angles;
uniform vec4 clip;
uniform float open;
varying vec3 P,N,V,D;
vec2 rotate(vec2 p,float a) {
  return mat2(cos(a),sin(a),-sin(a),cos(a))*p;
}
vec3 world(vec3 p){
  p.xz=rotate(p.xz,angles.y);
  p.yz=rotate(p.yz,angles.x);
  p.xy=rotate(p.xy,angles.z);
  return p;
}
void main() {
  vec3 p=aPos,n=aNormal;
  D=aData;
  if(kind==0) {
    p.y+=open*D.x*.105;
    p.xz=rotate(p.xz,open*D.x*.23);
    n.xz=rotate(n.xz,open*D.x*.23);
  } else if (kind==2) {
    float turn=(D.z-.5)*open*.28;
    p.xz=rotate(p.xz,turn);
    n.xz=rotate(n.xz,turn);
    p.y+=(D.z-.5)*.21*open;
  } else if (kind==3) {
    p.xy+=.085*open*vec2(cos(D.z),sin(D.z));
  }
  P=p;
  V=world(p);
  N=world(n);
  float w=1.0-V.z*.125;
  gl_Position=vec4(clip.xy*w+clip.zw*V.xy,-V.z*.4,w);
}
`
export const fragment = `
precision highp float;
varying vec3 P,N,V,D;
uniform mediump int kind;
uniform vec3 tint;
uniform float blend;
uniform float alpha;
uniform float lightTime;
float sat(float v){return clamp(v,0.,1.);}
float sq(float a){return a*a;}
float noise(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float lobe(vec3 v,vec3 axis,float e) {return pow(max(0.,dot(v,normalize(axis))),e);}
vec3 environment(vec3 r) {
  float h=r.y+.06*r.x+.085*sin(6.*r.z+3.*r.x+lightTime);
  vec3 sky=mix(vec3(.905,.955,1.08),vec3(.23,.49,.94),smoothstep(.0,.97,h));
  sky+=vec3(.32,.23,.09)*smoothstep(.4,.96,r.x);
  vec3 floor=mix(vec3(.17,.18,.27),vec3(.96,.945,.985),(1.-smoothstep(-.60,-.30,h)));
  floor=mix(floor,vec3(.67,.72,.84),(1.-smoothstep(-.99,-.62,h)));
  vec3 env=mix(floor,sky,smoothstep(-.17,.29,h));
  env=mix(env,vec3(1.,.79,.65),.74*exp(-sq((h+.03)*10.)));
  env+=vec3(.55,.53,.42)*exp(-sq((h+.13)*38.));
  env*=1.-.78*exp(-sq((h+.205+.07*r.x)*13.));
  env+=1.17*smoothstep(.72,.74,h);
  env+=2.2*lobe(r,vec3(-.75,.65,.38),16.);
  env+=3.8*lobe(r,vec3(.72,.55,.3),60.);
  env+=1.3*lobe(r,vec3(-.52,-.65,.72),26.);
  env+=vec3(1.,.88,.75)*exp(-sq((r.x+.39*r.y-.83)*28.))*.75;
  env*=1.-.71*exp(-sq((r.x+.22*r.y+.9)*16.));
  return env;
}
float box(vec2 p, float b, float rad){
  vec2 q=abs(p)-(b-rad);
  return length(max(q,0.))+min(max(q.x,q.y),0.)-rad;
}
vec3 glass(vec3 n,vec3 r,vec3 v, float nv) {
  float rad=-box(P.xz,.625,.205);
  float side=1.-smoothstep(.005,.061,rad);
  float h=D.y/.114;
  float lvl=(D.x+1.)*.5;
  float k=1.-pow(1.-nv,3.);
  vec3 env=environment(r);
  vec3 base=mix(vec3(.055,.078,.57),vec3(.026,.27,.94),.5+.45*sin(5.*P.x+3.*P.z+lvl*2.));
  base=mix(base,vec3(.08,.38,.99),smoothstep(.31,.98,lvl)*.55);
  vec3 edge=mix(vec3(.015,.018,.235),vec3(.036,.16,.805),smoothstep(-.79,.54,h));
  edge+=vec3(.04,.40,.81)*pow(abs(h),2.);
  edge+=vec3(.14,.28,.62)*(.5+.5*cos(P.x*5.-3.*P.z+1.6*D.x));
  edge*=.34+.85*smoothstep(-.80,.44,h);
  edge+=vec3(.22,.55,1.)*.96*exp(-sq((h+.62)*12.));
  edge+=vec3(.40,.92,1.)*.7*exp(-sq((h-.56)*20.));
  vec3 face=base+vec3(.055,.1,.25)*sat(.55+V.y+.28*V.x);
  face*=.70+.30*lvl;
  face+=vec3(.18,.37,.6)*exp(-sq((rad-.07)*31.));
  float inset=-box(P.xz+vec2(-.105,.18),.625,.205);
  face=mix(face,vec3(.028,.046,.64)+.25*base,smoothstep(-.012,.013,inset)*(.44+.44*(1.-lvl)));
  face+=vec3(.075,.42,.8)*exp(-sq(84.*inset))*.65;
  face+=vec3(.10,.18,.31)*smoothstep(.16,.42,P.x-.5*P.z);
  vec3 result=mix(face,edge,side);
  result=mix(result,mix(result,vec3(.005,.0,.20),.77),(1.-smoothstep(.004,.018,rad))*.84);
  result+=vec3(.21,.57,.97)*exp(-sq((rad-.027)*158.));
  result+=env*(.10+side*.145+.38*(1.-k));
  result+=pow(1.-nv,9.)*vec3(.91,.97,1.);
  result+=vec3(.45,.55,.72)*exp(-sq((V.x-.38*V.y-.49)*12.));
  result+=.64*exp(-sq((h-.11)*20.))*side*smoothstep(.32,.69,P.z);
  return result*vec3(.86,.82,.96);
}
vec3 metal(vec3 n,vec3 r,vec3 v,float nv) {
  float h=1.6*nv+2.6*V.y-1.6*V.x+1.8*P.z;
  vec3 film=.5+.5*cos(h*1.6+vec3(.3,2.4,4.5));
  vec3 env=environment(r);
  vec3 paint=mix(vec3(.55,.54,.67)+film*.52,tint,blend);
  if(kind==4||kind==5) paint=mix(vec3(.88,.9,.98),tint,blend);
  float f=pow(1.-nv,3.);
  vec3 c=paint*(env*.86+.14);
  c+=mix(vec3(.28,.18,.45),vec3(.03,.095,.15),blend)*(.52*env+.1);
  c=mix(c,env,f*.73)+.35*f;
  c+=1.52*lobe(r,vec3(-.71,.56,.45),145.);
  return c*(D.z*.96+.04);
}
vec3 paper(vec3 n,vec3 r,float nv) {
  float t=D.z;
  float edge=min(min(D.x,1.-D.x),min(D.y,1.-D.y));
  float light=dot(n,normalize(vec3(.44,.9,.81)));
  float sheen=pow(1.-nv,3.);
  vec3 core=mix(vec3(.245,.15,.46),vec3(.53,.43,.885),smoothstep(.0,.97,t));
  vec3 ivory=mix(vec3(.96,.76,.53),vec3(1.,.976,.93),t);
  vec3 paper=mix(core,ivory,.45+.38*sin(4.5*D.x+2.35*D.y+1.6*t));
  float glow=exp(-edge*39.);
  float ao= (.43+.58*glow)*(.8+.24*t);
  if(t>.994||t<.001)ao=1.;
  vec3 c=paper*ao*(.74+.225*light)+vec3(.065,.057,.108)*(.41+.69*t);
  c+=sheen*vec3(.23,.21,.21)+glow*vec3(.21,.17,.22);
  c+=lobe(r,vec3(-.6,.7,.42),8.)*.14;
  return c;
}
vec3 petals(vec3 n,vec3 r,float nv){
  float t=D.z;
  float a=6.283185*D.x;
  float side=abs(sin(D.y*6.283185));
  float outwards=dot(normalize(P.xy),P.xy);
  float l=dot(n,normalize(vec3(.68,.65,.73)));
  float k=.5+.5*l;
  float rim=pow(max(0.,sin(D.y*6.283185)),5.);
  float shadow=mix(.38,1.,smoothstep(.23,.82,outwards))*(.51+.49*rim);
  vec3 base=mix(vec3(.76,.028,.005),vec3(1.,.45,.055),.45+.50*sin(t*2.+1.36));
  base=mix(base,vec3(1.,.54,.12),.44*smoothstep(-.15,.28,V.y));
  vec3 c=base*(.74+.60*k)*shadow;
  c+=vec3(.20,.027,.001)*(.70+.30*rim);
  c+=vec3(.96,.55,.21)*rim*(.08+.45*k*k)*(.6+.4*shadow);
  c+=vec3(.97,.57,.26)*pow(1.-nv,3.)*.28;
  c+=vec3(.94,.82,.59)*lobe(r,vec3(.68,.62,.56),12.)*.48;
  return c;
}
void main() {
  vec3 n=normalize(N),v=normalize(vec3(0.,0.,8.)-V);
  if(dot(n,v)<0.)n=-n;
  vec3 r=reflect(-v,n);
  float nv=sat(dot(n,v));
  vec3 c;
  if(kind==0)c=glass(n,r,v,nv);
  else if(kind==2)c=paper(n,r,nv);
  else if(kind==3)c=petals(n,r,nv);
  else c=metal(n,r,v,nv);
  c+=.023*(noise(gl_FragCoord.xy)-.5);
  gl_FragColor=vec4(c,alpha);
}
`
