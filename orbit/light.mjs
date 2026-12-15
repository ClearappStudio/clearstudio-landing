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
  if(kind==0) p+=.021*open*D;
  if (kind==3) {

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
vec3 enamel(vec3 r,float nv){
  float t=smoothstep(-.8,.85,P.y+.32*P.x+.35*P.z);
  vec3 pigment=mix(vec3(.085,.075,.56),vec3(.12,.77,.99),t);
  float occlusion=.56+.44*smoothstep(.22,.7,length(P));
  vec3 env=environment(r);
  return occlusion*(pigment*(.39+.74*env)+.14*env+pow(1.-nv,2.)*.46*env);
}
vec3 pages(vec3 n,vec3 r,float nv){
  float edge=smoothstep(.954,1.,D.x);
  float cover=step(.49,abs(D.z-.5));
  float lit=.64+.33*abs(dot(n,normalize(vec3(.4,.8,.44))));
  vec3 paper=mix(vec3(.51,.28,.14),vec3(1.,.945,.81),smoothstep(.05,.93,D.x));
  paper=mix(paper,vec3(.09,.17,.22),cover);
  return paper*lit+edge*vec3(.37,.26,.12)+.12*environment(r);
}
vec3 porcelain(vec3 r,float nv){
  vec3 env=environment(r);
  vec3 blue=mix(vec3(.025,.055,.14),vec3(.17,.33,.56),smoothstep(-.85,.9,V.y));
  return blue*(.7+.55*env)+env*(.09+.62*pow(1.-nv,2.))+.16*pow(1.-nv,3.);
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
  if(kind==0)c=enamel(r,nv);
  else if(kind==2)c=pages(n,r,nv);
  else if(kind==4)c=porcelain(r,nv);
  else if(kind==3)c=petals(n,r,nv);
  else c=metal(n,r,v,nv);
  c+=.023*(noise(gl_FragCoord.xy)-.5);
  gl_FragColor=vec4(c,alpha);
}
`
