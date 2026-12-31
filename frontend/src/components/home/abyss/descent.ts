// Descent: an endless throat of black slabs with an eclipse at the bottom. You never arrive. Scroll to fall faster (or
// climb), press to let go. The rings repeat, so the fall has no end and nothing is ever loaded.
import { TRI, clamp, ease, lookAt, mix, mul, persp, wander, type SceneMaker, type Uniforms, type V3 } from "./stage";

export const descent: SceneMaker = ({ gl, program, tri, cube, lines, additive, small }) => {
  const RINGS = small ? 34 : 42, PER = 26, SP = 1.9, L = 64;

  const THROAT = `
uniform float uZ,uT,uHold;uniform vec2 uB;uniform mat4 uVP;uniform vec3 uE;
const float SP=${SP.toFixed(2)},FAR=${L.toFixed(1)};const int PER=${PER};
vec2 bend(float z){float k=z/FAR;return uB*k*k;}
`;
  const FOG = `
vec3 glow(vec3 rd,vec3 l){float c=clamp(dot(rd,l),0.,1.);return vec3(.010,.014,.020)+vec3(.10,.135,.17)*pow(c,10.)+vec3(.42,.50,.58)*pow(c,90.)+vec3(1.1,1.2,1.3)*pow(c,700.);}
`;
  const sky = program(TRI, `${FOG}in vec2 uv;out vec4 o;uniform vec3 uX,uY,uD;uniform vec2 uTan,uLp;uniform float uT,uHold;uniform vec3 uE;
void main(){vec3 rd=normalize(uD+uX*(uv.x*2.-1.)*uTan.x+uY*(uv.y*2.-1.)*uTan.y);
 vec3 lp=vec3(uLp,-${L.toFixed(1)});vec3 l=normalize(lp-uE);vec3 c=glow(rd,l);
 float tt=(lp.z-uE.z)/min(rd.z,-1e-3);vec2 q=(uE.xy+rd.xy*tt-lp.xy);float r=length(q),a=atan(q.y,q.x);
 float R0=4.3;float x=r-R0;
 float ray=pow(vn(vec3(cos(a)*3.2,sin(a)*3.2,uT*.12)),2.)*1.7+pow(vn(vec3(cos(a)*11.,sin(a)*11.,uT*.2+4.)),3.)*1.3;
 float cor=exp(-max(x,0.)*.62)*(.35+ray)+exp(-max(x,0.)*3.5)*2.4;
 vec3 s=vec3(.86,.94,1.)*cor*(1.5+uHold*2.2)+vec3(1.,.97,.92)*9.*exp(-x*x*34.);
 s*=smoothstep(-.32,.06,x);c=mix(c*.0,c,smoothstep(-.3,.1,x))+s;
 o=vec4(c,1);}`);
  const slabs = program(`${THROAT}
layout(location=0) in vec3 a;layout(location=1) in vec3 b;out vec3 w,n,lc,sz;flat out vec4 rd;flat out float rn;
void main(){
 int i=gl_InstanceID/PER,j=gl_InstanceID%PER;float k=floor(uZ/SP)+float(i)-1.;float z=-(k*SP-uZ);
 vec4 r=h42(vec2(mod(k,997.),float(j)*3.7+1.));float h=h11(mod(k,997.)*1.7+.3);float s=mod(k,2.)<1.?1.:-1.;
 float th=(float(j)+.5)/float(PER)*TAU+k*.06+s*uT*(.025+.07*h)*(1.+uHold*2.);
 // slabs slide in hard steps, like a lock being picked
 float t=uT*(.16+.1*r.x)+r.y*17.;float f=floor(t),e=smoothstep(0.,.16,fract(t));e=e*e*(3.-2.*e);
 float p=mix(h21(vec2(f,r.z*91.)),h21(vec2(f+1.,r.z*91.)),e);
 float gap=h<.16?5.:0.;
 float R=9.4+gap-5.4*pow(p,4.)*(1.-.75*uHold)-1.6*r.w*r.w+uHold*1.2;
 float len=7.+8.*r.x,wd=TAU*9.4/float(PER)*(.5+.48*r.z),d=SP*(.62+.3*r.w+3.2*step(.74,h11(r.w*57.+r.x)));
 vec3 er=vec3(cos(th),sin(th),0),et=vec3(-er.y,er.x,0);
 vec3 q=er*(R+(a.x+.5)*len)+et*a.y*wd+vec3(0,0,z+a.z*d);q.xy+=bend(z);
 w=q;n=er*b.x+et*b.y+vec3(0,0,b.z);lc=a;sz=vec3(len,wd,d);rd=r;rn=k;gl_Position=uVP*vec4(q,1);}`,
  `${FOG}in vec3 w,n,lc,sz;flat in vec4 rd;flat in float rn;out vec4 o;uniform vec3 uE;uniform vec2 uLp;uniform float uT,uHold,uZ;
void main(){
 vec3 N=normalize(n),v=uE-w;float d=length(v);v/=d;vec3 lp=vec3(uLp,-${L.toFixed(1)});vec3 l=normalize(lp-w);
 vec3 m=lc*sz;vec3 q=vec3(m.xy,m.z)+rd.xyz*50.;
 // stone: pitted, streaked, grooved
 float g1=fbm(q*1.6),g2=vn(q*9.);
 vec3 bump=vec3(vn(q*7.+1.)-.5,vn(q*7.+31.)-.5,vn(q*7.+77.)-.5)*.30+vec3(vn(q*24.+1.)-.5,vn(q*24.+31.)-.5,vn(q*24.+77.)-.5)*.14;
 vec3 e=(.5-abs(lc))*sz;vec3 an=abs(N);
 vec3 lnAbs=vec3(abs(lc.x)>.4999?9.:e.x,abs(lc.y)>.4999?9.:e.y,abs(lc.z)>.4999?9.:e.z);
 float edge=min(lnAbs.x,min(lnAbs.y,lnAbs.z));
 float bev=smoothstep(.055,.0,edge);
 vec3 b=normalize(N+bump*.8);
 b=normalize(mix(b,normalize(N+l*.9),bev*.6));
 float groove=smoothstep(.035,.0,abs(fract(m.x*.55+rd.x*3.)-.5)-.012)*step(.35,rd.y);
 float rough=mix(.16,.5,smoothstep(.35,.7,g1));
 vec3 hv=normalize(l+v);float nh=clamp(dot(b,hv),0.,1.),nl=max(dot(b,l),0.),nv=clamp(dot(b,v),.02,1.);
 float a2=rough*rough;a2*=a2;float D=a2/(PI*sq(nh*nh*(a2-1.)+1.));
 float F=.05+.95*pow(1.-clamp(dot(hv,v),0.,1.),5.);
 float ld=length(lp-w);float att=420./(60.+ld*ld*.42);
 vec3 li=vec3(.80,.91,1.)*att*(1.+uHold*1.2);
 vec3 c=vec3(.016,.018,.021)*(.4+g1)*nl*li*1.4+li*min(D,14.)*F*nl/(4.*nv+.12)*1.5;
 // faint cold skylight from behind you, so near slabs have a body
 vec3 up=normalize(vec3(.25,.6,1.));c+=vec3(.0085,.010,.0135)*(.15+3.2*g1*g1*g1)*max(dot(b,up)*.8+.2,0.)*smoothstep(30.,3.,d);
 c+=vec3(.10,.12,.15)*pow(1.-nv,4.)*.35*smoothstep(30.,4.,d);
 c+=vec3(.20,.24,.28)*bev*(.04+nl)*smoothstep(38.,4.,d)*.5*(.3+g2);
 float face=step(.5,N.z);
 vec2 e2=m.xy*vec2(1.6,2.3)+rd.zw*9.;vec2 id2=floor(e2),f2=fract(e2);float hh=h21(id2+floor(rd.x*99.));
 float line=smoothstep(.05,.0,min(min(f2.x,1.-f2.x)*(hh<.6?1.:9.),min(f2.y,1.-f2.y)*(hh>.3?1.:9.)));
 c*=mix(1.,mix(.30,.95,hh*hh)*(1.-.75*line),face);
 c*=1.-groove*.85;
 // a few lit slits: something lives in there
 if(face>.5&&rd.z>.62){vec2 s=m.xy/vec2(.20,.13);vec2 id=floor(s),f=abs(fract(s)-.5);float on=step(.90,h21(id+rn*5.+rd.y*51.));c+=vec3(.95,.92,.84)*on*step(f.x,.28)*step(f.y,.14)*step(abs(m.y),sz.y*.38)*step(abs(m.x),sz.x*.46)*.9;}
 if(rd.w>.72&&lc.x<-.4999){vec2 s=vec2(m.y,m.z)/vec2(.16,.11);vec2 id=floor(s),f=abs(fract(s)-.5);float on=step(.80,h21(id+rn*3.+rd.x*77.));
  c+=vec3(.95,.93,.86)*on*step(f.x,.30)*step(f.y,.13)*step(abs(m.y),sz.y*.40)*step(abs(m.z),sz.z*.36)*(1.1+.9*step(.93,h21(id+floor(uT*2.)+rn)));}
 float fg=1.-exp(-pow(d*.030,1.55));
 c=mix(c,glow(-v,normalize(lp-uE))*vec3(.72,.78,.86),fg);
 c*=smoothstep(.2,2.2,d);
 o=vec4(c,1);}`);
  const motes = program(`${THROAT}uniform float uLen,uSpd;uniform vec2 res;out float k;
void main(){float i=float(gl_VertexID/2),e=float(gl_VertexID&1);vec4 r=h42(vec2(i,7.)),q=h42(vec2(i,19.));
 float R=.7+8.*sqrt(r.x);float a=r.y*TAU+uT*.05*(q.x-.5);float z=-mod(r.z*70.-uZ*(.75+.5*q.y),70.)+2.;
 float ln=.04+uLen*(.5+q.z);z-=e*ln;vec3 p=vec3(cos(a)*R,sin(a)*R,z);p.xy+=bend(min(z,0.))+.12*sin(uT*.4*q.xy+q.zw*30.);
 gl_Position=uVP*vec4(p,1);float d=distance(p,uE);k=(.10+.8*q.w*q.w*q.w)*smoothstep(64.,20.,d)*smoothstep(.3,2.5,d)*(e>.5?.15:1.)*(1.+uSpd*.02);gl_PointSize=clamp(res.y/160./d*3.,1.,9.);}`,
  `in float k;out vec4 o;void main(){o=vec4(vec3(.70,.82,.95)*k*.55,1);}`);

  const box = cube();
  let z = 400, speed = 5, bx = 0, by = 0, roll = 0, kick = 0;
  return {
    samples: 4, programs: [sky, slabs, motes],
    frame(dt, t, I, out) {
      kick = clamp(kick + I.wheel * dt * 0.9, -70, 90); kick *= Math.exp(-1.1 * dt);
      const want = 4.5 + I.hold * I.hold * 62 + kick; speed = mix(speed, want, ease(2.2, dt)); z += speed * dt;
      if (z < 60) z += 997 * SP;
      const s = Math.abs(speed);
      bx = mix(bx, wander(t * 0.23, 0.4) * 9 + I.sx * 5, ease(1.1, dt || 0.016)); by = mix(by, wander(t * 0.19, 2.7) * 7 + I.sy * 4, ease(1.1, dt || 0.016));
      roll += dt * (0.025 + s * 0.0045);
      const sh = clamp(s - 18, 0, 60) * 0.00045, e: V3 = [I.sx * 1.7 + Math.sin(t * 57) * sh, I.sy * 1.3 + Math.cos(t * 49) * sh, 0];
      const look: V3 = [bx * 0.42 + I.sx * 5, by * 0.42 + I.sy * 3.5, -34];
      const fov = (out.aspect < 1 ? 1.35 : 1.12) + clamp(s / 70, 0, 1) * 0.5, V = lookAt(e, look, roll), vp = mul(persp(fov, out.aspect, 0.1, 140), V);
      const th = Math.tan(fov / 2), lp = [bx, by];
      const c = [0, 1].map((r) => vp[r] * bx + vp[4 + r] * by - vp[8 + r] * L + vp[12 + r]), cw = vp[3] * bx + vp[7] * by - vp[11] * L + vp[15];
      const u: Uniforms = { uZ: z, uT: t, uHold: I.hold, uB: [bx, by], uVP: vp, uE: e, uLp: lp, uTan: [th * out.aspect, th], uX: [V[0], V[4], V[8]], uY: [V[1], V[5], V[9]], uD: [-V[2], -V[6], -V[10]], uLen: s * 0.028, uSpd: s, res: [out.w, out.h] };
      out.bind(); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.depthMask(false); sky.use(u); tri(); gl.depthMask(true);
      gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); slabs.use(u); box(RINGS * PER); gl.disable(gl.CULL_FACE);
      additive(true); motes.use(u); lines((small ? 2600 : 6500) * 2); additive(false);
      return { bloom: 0.34, ca: 0.006 + clamp(s / 70, 0, 1) * 0.02, expo: 1.15, rays: 1.35 - I.hold * 0.45, rayAt: [c[0] / cw * 0.5 + 0.5, c[1] / cw * 0.5 + 0.5], rayLen: 0.85 };
    },
  };
};
