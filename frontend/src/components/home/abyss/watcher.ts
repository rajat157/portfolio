// Watcher: three hundred thousand particles that settle into an eye, and look at you. The particles are simulated on
// the GPU (positions and velocities in two float textures); press and everything falls into the pupil.
import { TRI, clamp, ease, facing, lookAt, mix, mul, norm, persp, type SceneMaker, type Uniforms, type V3 } from "./stage";

export const watcher: SceneMaker = ({ gl, program, target, tri, points, additive, small }) => {
  const S = small ? 384 : 560;

  const EYE = `
uniform float uT,uOpen,uPup,uHold;uniform mat3 uEye;
const float R=1.32,RI=.66;
float almond(float x,float p){float u=clamp(abs(x)/1.62,0.,1.);return pow(max(1.-u*u,0.),p);}
float upY(float x,float o){return mix(-.16,.60,o)*almond(x-.10*(1.-x*x*.3),.62)+x*.05-.02;}
float loY(float x,float o){return mix(-.17,-.50,o)*almond(x+.12*(1.-x*x*.3),.85)+x*.05-.02;}
float skinZ(vec2 p){return 1.46*exp(-(p.x*p.x*.26+p.y*p.y*.34));}
// where particle ij wants to be, its light, its size; kind: 0 iris 1 sclera 2 lid 3 lash 4 dust
void part(vec2 ij,out vec3 g,out vec3 col,out float sz,out float kind){
 vec4 a=h42(ij+.5),b=h42(ij*1.37+91.7);sz=1.;g=vec3(0);
 if(a.x<.42){kind=0.;
  float fib=floor(a.y*260.);float fr=h11(fib+.7);
  float s=fract(b.x-uT*.012*(.4+fr));float q=pow(s,.85);
  float th=(fib+.5+(b.y-.5)*(.35+.5*q))/260.*TAU;
  float wav=.05*sin(q*9.+fr*30.)*fr+.02*sin(q*31.+fr*50.);th+=wav;
  float rho=mix(uPup*(1.+.05*sin(th*9.+fr*5.)),RI,q);
  float z=sqrt(R*R-rho*rho)-.02-.10*(1.-q)*(1.-q);
  g=uEye*vec3(cos(th)*rho,sin(th)*rho,z+.02*(b.z-.5));
  float inner=exp(-sq((rho-uPup)/.05)),coll=exp(-sq((q-.34-.07*sin(th*13.+fr*3.))/.10)),limb=smoothstep(1.,.86,q);
  float streak=.25+1.5*fr*fr*fr;float n=vn(vec3(cos(th)*3.,sin(th)*3.,q*4.));
  vec3 ash=mix(vec3(.50,.55,.60),vec3(.95,.93,.88),n);
  col=ash*streak*(.25+.9*q)*limb*(.4+n);
  col+=vec3(1.5,.16,.035)*coll*streak*1.5+vec3(2.6,.42,.08)*inner*(.7+streak);
  col+=ash*.9*smoothstep(.93,.975,q)*smoothstep(1.,.985,q)*.5;
  sz=.75+.5*b.w;}
 else if(a.x<.56){kind=1.;
  if(b.w<.45){ // veins
   float v=floor(a.y*46.),h=h11(v*1.7+2.);float s=b.x;float side=h<.5?-1.:1.;
   float th=(side<0.?PI:0.)+(h11(v+9.)-.5)*1.5;float wob=(vn(vec3(v*7.,s*5.,1.))-.5)*.75+(vn(vec3(v*3.,s*17.,4.))-.5)*.2;
   float an=mix(1.35,.62+.25*h11(v+4.),s);th+=wob*(1.2-s*.6);
   g=uEye*(vec3(cos(th)*sin(an),sin(th)*sin(an),cos(an))*(R-.01));
   g.x*=1.17;col=vec3(1.3,.13,.06)*(1.-s*.7)*(.5+h)*smoothstep(0.,.3,s);sz=.7;
  }else{float an=.52+a.z*1.05,th=a.w*TAU;g=uEye*(vec3(cos(th)*sin(an),sin(th)*sin(an),cos(an))*(R-.03));g.x*=1.17;
   col=vec3(.50,.54,.60)*(.7+1.4*smoothstep(-.4,1.,sin(th)*.4+cos(an)));sz=.9;}}
 else if(a.x<.84){kind=2.;
  bool up=b.w<.6;float x=(fract(a.y+uT*.004*(up?1.:-1.))*2.-1.)*1.62;float k0=b.x;
  float o=uOpen;
  if(up){float e=upY(x,o),cr=upY(x,1.)+.17+.05*almond(x,1.);
   float seg=b.y;
   if(seg<.30){float k=k0*k0;g=vec3(x,mix(e,cr,k),0);col=vec3(.9,.92,.95)*(1.1*exp(-k*7.)+.13+.35*exp(-sq((k-.96)/.05)));}
   else{float L=22.;float l=floor(k0*L);float k=(l+pow(a.z,2.)*.6)/L;x*=1.+.28*k;
    float y=cr+.02+k*1.25+.10*k*sin(x*1.3+.8)+.045*(vn(vec3(x*1.7,k*4.,2.))-.5);
    g=vec3(x,y,0);float shade=vn(vec3(x*1.4,k*3.,5.));col=vec3(.62,.67,.74)*(1.7*exp(-k*2.3)+.10)*(.25+1.7*shade*shade)*smoothstep(1.75,1.1,abs(x));}
  }else{float e=loY(x,o);float seg=b.y;
   if(seg<.28){float k=k0*k0;g=vec3(x,e-.10*k,0);col=vec3(.9,.85,.82)*(.95*exp(-k*4.)+.08);}
   else{float L=18.;float l=floor(k0*L);float k=(l+pow(a.z,2.)*.6)/L;x*=1.+.2*k;
    float y=loY(x,1.)-.13-k*1.05-.16*k*almond(x,1.)+.04*(vn(vec3(x*1.9,k*4.,8.))-.5);
    g=vec3(x,y,0);float shade=vn(vec3(x*1.6,k*3.,11.));col=vec3(.58,.62,.70)*(1.4*exp(-k*2.6)+.07)*(.25+1.6*shade*shade)*smoothstep(1.7,1.,abs(x));}}
  g.z=skinZ(g.xy)+.03;sz=.8+.4*b.z;}
 else if(a.x<.885){kind=3.;
  bool up=b.w<.74;float n=up?84.:58.;float i=floor(a.y*n),h=h11(i*3.1+(up?0.:70.));
  float x=((i+.5+.5*(h-.5))/n*2.-1.)*1.40;float s=b.x;float o=uOpen;
  float y=up?upY(x,o):loY(x,o);float len=(up?.34:.17)*(.65+.6*h);
  float dirY=up?mix(-.55,.75,o):-.7;
  g=vec3(x+(x*.32+.10*(h-.5))*s*len*2.4,y+len*(dirY*s*s+(up?-.18*s*(1.-s):0.)),0);
  g.z=skinZ(vec2(x,y))+.04+len*s*.9;
  col=vec3(.85,.88,.92)*(1.-s*.8)*1.5;sz=.7;}
 else{kind=4.;float r=mix(1.5,5.2,sqrt(b.x));float th=a.y*TAU+uT*.05/r;
  g=vec3(cos(th)*r*1.25,sin(th)*r*.8,(b.y-.5)*3.6);col=mix(vec3(.45,.55,.7),vec3(1.,.35,.12),step(.9,b.z))*1.1;sz=1.25;}
}
`;
  const seed = program(TRI, `in vec2 uv;layout(location=0) out vec4 p;layout(location=1) out vec4 v;void main(){vec4 r=h42(gl_FragCoord.xy);float a=r.x*TAU,q=1.5+4.*sqrt(r.y);p=vec4(cos(a)*q,sin(a)*q,(r.z-.5)*7.,0);v=vec4(-sin(a),cos(a),0,0)*.6;}`);
  const sim = program(TRI, `${EYE}
layout(location=0) out vec4 oP;layout(location=1) out vec4 oV;
uniform sampler2D tP,tV;uniform float dt,uBurst,uGather;uniform vec3 uE,uRay;uniform vec2 uVel;
vec3 swirl(vec3 p){vec3 q=p*1.15+vec3(0,0,uT*.12);
 return vec3(vn(q+vec3(7,0,0))-vn(q+vec3(0,31,0)),vn(q+vec3(0,57,9))-vn(q+vec3(83,0,0)),vn(q.zxy+13.)-vn(q.yzx+41.))*2.;}
void main(){
 ivec2 ij=ivec2(gl_FragCoord.xy);vec3 p=texelFetch(tP,ij,0).xyz,v=texelFetch(tV,ij,0).xyz;
 vec3 g,c;float s,k;part(vec2(ij),g,c,s,k);vec4 r=h42(vec2(ij)*.77+5.);
 float free=k>3.5?1.:0.;
 float K=mix(mix(14.,46.,r.x),1.1,free)*uGather*pow(1.-uHold,3.)*(k<.5?1.5:1.);
 float D=mix(mix(6.,9.,r.y),1.3,max(free,uHold));
 vec3 acc=(g-p)*K-v*D;
 acc+=swirl(p)*mix(.5,1.5,free)*(1.+3.*(1.-uGather)*2.);
 // the pointer's wake
 vec3 w=p-uE;float along=dot(w,uRay);vec3 off=w-uRay*along;float d2=dot(off,off);
 float sp=min(length(uVel),4.);acc+=(normalize(off+1e-4)*7.+vec3(uVel,0.)*5.)*sp*exp(-d2*14.);
 // held: everything falls into the pupil
 vec3 hole=uEye*vec3(0,0,R*.72),ax=uEye[2];vec3 e=hole-p;float L=length(e)+1e-3;
 acc+=uHold*(e/L*(5.+7./(.18+L))+cross(ax,e/L)*(6.5/(.25+L)+1.5)+ax*(.5-r.z)*1.5);
 v+=acc*dt;
 v+=uBurst*normalize(p-hole+(r.xyz-.5)*.4)*(3.+9.*r.w*r.w)*exp(-L*.35);
 float cap=14.;float vl=length(v);if(vl>cap)v*=cap/vl;
 p+=v*dt;
 if(uHold>.12&&L<.13+.05*r.x){float a=(r.y+uT*.37)*TAU;float q=2.6+2.6*r.z;p=vec3(cos(a)*q*1.2,sin(a)*q,(r.w-.4)*3.);v=vec3(-sin(a),cos(a),0.)*2.2;}
 if(k<.5&&uHold<.05&&uGather>.9&&length(g-p)>.28&&vl<1.2&&r.w<.5)p=mix(p,g,.12);
 if(!(dot(p,p)<900.)){p=g;v=vec3(0);}
 oP=vec4(p,1);oV=vec4(v,1);
}`);
  const draw = program(`${EYE}
uniform sampler2D tP,tV;uniform mat4 uVP;uniform vec3 uE;uniform float uS,uFocus;uniform int uN;out vec3 vC;
void main(){
 ivec2 ij=ivec2(gl_VertexID%uN,gl_VertexID/uN);vec3 p=texelFetch(tP,ij,0).xyz,v=texelFetch(tV,ij,0).xyz;
 vec3 g,c;float s,k;part(vec2(ij),g,c,s,k);
 float d=distance(p,uE);float sp=length(v);
 // eyeball particles are hidden by the lids
 if(k<1.5){float u=smoothstep(-.015,.03,upY(p.x,uOpen)-p.y)*smoothstep(-.015,.03,p.y-loY(p.x,uOpen))*step(abs(p.x),1.62);
  float home=exp(-dot(p-g,p-g)*9.);c*=mix(1.,u,home*(1.-uHold));
  float shade=smoothstep(0.,.34,upY(p.x,uOpen)-p.y);c*=mix(1.,.25+.75*shade,home);}
 c=mix(c,vec3(1.,.30,.09)*.55+c*.5,clamp(sp*.09*uHold,0.,.85));
 float far=length(p-g);c*=mix(1.,.55,clamp(far*.6,0.,1.));
 float coc=abs(d-uFocus);coc=max(0.,coc-.25)*1.15;
 float size=s*(1.+coc*2.2);
 gl_Position=uVP*vec4(p,1);
 float px=uS*size/max(d,.2);gl_PointSize=clamp(px,1.,uS*2.6);
 vC=c*min(1.,px*px)/(1.+coc*coc*6.)*smoothstep(.15,.9,d);
}`, `in vec3 vC;out vec4 o;uniform float uGain;void main(){float r=length(gl_PointCoord-.5)*2.;o=vec4(vC*uGain*smoothstep(1.,.1,r),1);}`);

  const mk = () => target(S, S, { n: 2, float: true, linear: false });
  let A = mk(), B = mk(), born = false, open = 0, pup = 0.24, yaw = 0, pitch = 0, gather = 0, blink = 4, bl = 0, sx = 0, sy = 0, nextS = 1, T = 0;
  return {
    samples: 0, programs: [seed, sim, draw],
    frame(dt, t, I, out) {
      const d = Math.min(dt, 1 / 30) || 0; T += dt;
      if (!born) { gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); A.bind(); seed.use({}); tri(); born = true; }
      gather = mix(gather, T > 0.5 ? 1 : 0.02, ease(1.6, dt));
      // blinks and tiny saccades keep it alive
      blink -= dt; if (blink < 0) { bl = 1; blink = 2.6 + Math.random() * 5; }
      bl = Math.max(0, bl - dt * 4.2);
      const lid = bl > 0 ? Math.abs(bl * 2 - 1) ** 1.6 : 1;
      const want = clamp(T * 0.55 - 0.9, 0, 1) * lid * (0.93 + 0.32 * I.hold);
      open = mix(open, want, ease(26, dt || 0.016));
      nextS -= dt; if (nextS < 0) { sx = (Math.random() - 0.5) * 0.07; sy = (Math.random() - 0.5) * 0.05; nextS = 0.4 + Math.random() * 1.6; }
      const k = ease(8, dt || 0.016);
      yaw = mix(yaw, I.sx * 0.62 + sx, k); pitch = mix(pitch, -(I.sy * 0.42 + sy), k);
      const near = 1 - Math.min(1, Math.hypot(I.sx * out.aspect, I.sy));
      pup = mix(pup, 0.17 + near * 0.13 + 0.015 * Math.sin(t * 1.3) + I.hold * 0.16, ease(3, dt || 0.016));
      const tall = out.aspect < 1.2, dist = (tall ? mix(8.6, 5.2, clamp((out.aspect - 0.45) / 0.75, 0, 1)) : 4.35) - I.hold * 1.5;
      const eye: V3 = [I.sx * 0.28 + Math.sin(t * 0.11) * 0.12, I.sy * 0.16 + 0.05, dist + 0.9];
      const fov = 0.68 + I.hold * 0.22, vp = mul(persp(fov, out.aspect, 0.05, 40), lookAt(eye, [0, 0.03, 0.6], I.hold * 0.12 * Math.sin(t * 0.9)));
      const th = Math.tan(fov / 2), ray = norm([I.sx * th * out.aspect - eye[0] / eye[2], I.sy * th - eye[1] / eye[2], -1]);
      const u: Uniforms = { uT: t, uOpen: open, uPup: pup, uHold: I.hold, uEye: facing(yaw, pitch), dt: d, uBurst: I.released > 0.25 ? I.released : 0, uGather: gather, uE: eye, uRay: ray, uVel: [I.vx * out.aspect * 0.5, I.vy * 0.5], uVP: vp, uS: out.h / 96, uFocus: dist - 0.45, uN: S };
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      if (d) { B.bind(); sim.use({ ...u, tP: A.texs[0], tV: A.texs[1] }); tri(); [A, B] = [B, A]; }
      out.bind(); gl.clearColor(0.0012, 0.0014, 0.002, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      additive(true);
      draw.use({ ...u, tP: A.texs[0], tV: A.texs[1], uGain: (small ? 0.5 : 0.3) * (1 - 0.35 * I.hold) }); points(S * S);
      additive(false);
      return { bloom: 0.34 + I.hold * 0.1, ca: 0.015 + I.hold * 0.05, expo: 1.2 };
    },
  };
};
