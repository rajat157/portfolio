// The dark home's stage: a small WebGL2 layer (no three.js), pointer input, the glow and grain finishing, and an
// adaptive resolution that trades pixels for frames. A scene (watcher.ts, descent.ts) draws one HDR frame into it.
// Everything is created by createStage() and released by its destroy(), so client navigation leaves nothing running.

export type V3 = [number, number, number];
export type Uniforms = Record<string, number | number[] | WebGLTexture>;
export type Program = { done(): boolean; use(values: Uniforms): Program; free(): void };
export type Target = { w: number; h: number; tex: WebGLTexture; texs: WebGLTexture[]; bind(): Target; free(): void };
export type Input = {
  /** where the pointer is, -1..1, y up */ x: number; y: number;
  /** the same, eased; wanders by itself while nobody moves */ sx: number; sy: number;
  vx: number; vy: number;
  down: boolean;
  /** 0..1, eases in while pressed */ hold: number;
  /** the hold it was let go at, for one frame */ released: number;
  wheel: number; idle: number; touched: boolean;
};
export type Frame = { bind(): void; w: number; h: number; aspect: number };
/** How the finished frame is graded. */
export type Look = { bloom?: number; ca?: number; expo?: number; rays?: number; rayAt?: [number, number]; rayLen?: number };
export type Scene = { samples: number; programs: Program[]; frame(dt: number, t: number, input: Input, out: Frame): Look };
export type SceneMaker = (stage: Kit) => Scene;

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/** frame-rate independent easing factor */
export const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);
/** a smooth 1-D wander in -1..1 */
export const wander = (t: number, s: number) => Math.sin(t * 0.73 + s) * 0.5 + Math.sin(t * 0.41 + s * 2.3) * 0.35 + Math.sin(t * 1.13 + s * 4.1) * 0.15;

// matrices are column-major, as WebGL takes them
const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: number[], b: number[]): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norm = (a: V3): V3 => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
export function persp(fovy: number, aspect: number, n: number, f: number): number[] {
  const t = 1 / Math.tan(fovy / 2);
  return [t / aspect, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0];
}
export function mul(a: number[], b: number[]): number[] {
  const o = new Array<number>(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
}
export function lookAt(e: V3, c: V3, roll = 0): number[] {
  const z = norm([e[0] - c[0], e[1] - c[1], e[2] - c[2]]);
  const x = norm(cross([Math.sin(roll), Math.cos(roll), 0], z));
  const y = cross(z, x);
  return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1];
}
/** yaw then pitch, as a mat3 */
export function facing(yaw: number, pitch: number): number[] {
  const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
  return [cy, 0, -sy, sy * sp, cp, cy * sp, sy * cp, -sp, cy * cp];
}

const COMMON = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
#define PI 3.14159265359
#define TAU 6.28318530718
float sq(float x){return x*x;}
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec4 h42(vec2 p){vec4 q=fract(vec4(p.xyxy)*vec4(.1031,.1030,.0973,.1099));q+=dot(q,q.wzxy+33.33);return fract((q.xxyz+q.yzzw)*q.zywx);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
`;
/** a full-screen triangle */
export const TRI = COMMON + `out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0,1);}`;


export type Kit = {
  gl: WebGL2RenderingContext;
  /** fewer particles and pixels: phones and small windows */ small: boolean;
  program(vs: string, fs: string): Program;
  target(w: number, h: number, opts?: { n?: number; float?: boolean; linear?: boolean }): Target;
  tri(): void;
  points(n: number): void;
  lines(n: number): void;
  /** a unit cube with normals, drawn as n instances */ cube(): (n: number) => void;
  additive(on: boolean): void;
};
export type Stage = { input: Input; destroy(): void };

/** Returns null where WebGL 2 or a float render target is missing. `still` draws one settled frame and stops moving. */
export function createStage(canvas: HTMLCanvasElement, make: SceneMaker, opts: { still: boolean; onReady(): void; onPress(down: boolean): void; onFrame(input: Input): void; onError(error: unknown): void }): Stage | null {
  const ctx = canvas.getContext("webgl2", { antialias: false, alpha: false, depth: false, powerPreference: "high-performance" });
  if (!ctx) return null;
  const gl = ctx;
  const full = !!gl.getExtension("EXT_color_buffer_float");
  if (!full && !gl.getExtension("EXT_color_buffer_half_float")) return null;
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  const small = Math.min(innerWidth, innerHeight) < 620 || matchMedia("(pointer: coarse)").matches;
  const listeners = new AbortController();
  const { signal } = listeners;

  function program(vs: string, fs: string): Program {
    const p = gl.createProgram();
    const shaders = [vs, fs].map((src, i) => {
      const s = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER)!;
      gl.shaderSource(s, src.startsWith("#version") ? src : COMMON + src);
      gl.compileShader(s);
      gl.attachShader(p, s);
      return s;
    });
    gl.linkProgram(p);
    let uniforms: Record<string, { loc: WebGLUniformLocation | null; type: number }> | null = null;
    const self: Program = {
      done: () => !parallel || gl.getProgramParameter(p, parallel.COMPLETION_STATUS_KHR),
      free: () => gl.deleteProgram(p),
      use(values) {
        if (!uniforms) {
          if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(shaders.map((s) => gl.getShaderInfoLog(s)).join("\n") + gl.getProgramInfoLog(p));
          uniforms = {};
          for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) ?? 0; i < n; i++) {
            const a = gl.getActiveUniform(p, i);
            if (a) uniforms[a.name.replace("[0]", "")] = { loc: gl.getUniformLocation(p, a.name), type: a.type };
          }
        }
        gl.useProgram(p);
        let unit = 0;
        for (const k in values) {
          const u = uniforms[k];
          if (!u) continue; // scenes share one set of values between their programs
          const v = values[k];
          if (typeof v === "number") {
            if (u.type === gl.INT) gl.uniform1i(u.loc, v);
            else gl.uniform1f(u.loc, v);
          } else if (Array.isArray(v)) {
            if (u.type === gl.FLOAT_VEC2) gl.uniform2fv(u.loc, v);
            else if (u.type === gl.FLOAT_VEC3) gl.uniform3fv(u.loc, v);
            else if (u.type === gl.FLOAT_MAT3) gl.uniformMatrix3fv(u.loc, false, v);
            else if (u.type === gl.FLOAT_MAT4) gl.uniformMatrix4fv(u.loc, false, v);
          } else {
            gl.activeTexture(gl.TEXTURE0 + unit);
            gl.bindTexture(gl.TEXTURE_2D, v);
            gl.uniform1i(u.loc, unit++);
          }
        }
        return self;
      },
    };
    return self;
  }

  function target(w: number, h: number, { n = 1, float = false, linear = true } = {}): Target {
    const texs: WebGLTexture[] = [];
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    for (let i = 0; i < n; i++) {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texStorage2D(gl.TEXTURE_2D, 1, float && full ? gl.RGBA32F : gl.RGBA16F, w, h);
      const f = linear ? gl.LINEAR : gl.NEAREST;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0);
      texs.push(t);
    }
    gl.drawBuffers(texs.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const self: Target = {
      w, h, texs, tex: texs[0],
      bind() {
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.viewport(0, 0, w, h);
        return self;
      },
      free() {
        texs.forEach((t) => gl.deleteTexture(t));
        gl.deleteFramebuffer(fbo);
      },
    };
    return self;
  }

  // the frame a scene draws into: multisampled HDR with depth, resolved into a texture
  const maxSamples: number = gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES)?.[0] ?? 0;
  function frameTarget(w: number, h: number, want: number) {
    const out = target(w, h);
    const fbo = gl.createFramebuffer();
    const buffers = ([[gl.RGBA16F, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]] as const).map(([format, slot]) => {
      const r = gl.createRenderbuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.bindRenderbuffer(gl.RENDERBUFFER, r);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, Math.min(want, maxSamples), format, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, slot, gl.RENDERBUFFER, r);
      return r;
    });
    return {
      tex: out.tex,
      bind() {
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.viewport(0, 0, w, h);
      },
      resolve() {
        out.bind();
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fbo);
        gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
      },
      free() {
        out.free();
        buffers.forEach((r) => gl.deleteRenderbuffer(r));
        gl.deleteFramebuffer(fbo);
      },
    };
  }

  // scenes place their vertices from gl_VertexID, so most draws need no attributes
  const empty = gl.createVertexArray();
  const draw = (mode: number, n: number) => {
    gl.bindVertexArray(empty);
    gl.drawArrays(mode, 0, n);
  };
  const tri = () => draw(gl.TRIANGLES, 3);

  function cube() {
    const at: number[] = [], normal: number[] = [], index: number[] = [];
    for (let ax = 0; ax < 3; ax++) {
      for (const s of [-0.5, 0.5]) {
        const b = at.length / 3;
        for (const [u, v] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]) {
          const q = [0, 0, 0], n = [0, 0, 0];
          q[ax] = s;
          q[(ax + 1) % 3] = u;
          q[(ax + 2) % 3] = v;
          n[ax] = s * 2;
          at.push(...q);
          normal.push(...n);
        }
        index.push(...(s > 0 ? [b, b + 1, b + 2, b, b + 2, b + 3] : [b, b + 2, b + 1, b, b + 3, b + 2]));
      }
    }
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    [at, normal].forEach((data, i) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 0, 0);
    });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return (n: number) => {
      gl.bindVertexArray(vao);
      gl.drawElementsInstanced(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0, n);
    };
  }

  // --- input: a swipe scrolls, a finger (or button) that stays put holds ---
  const I: Input = { x: 0, y: 0, sx: 0, sy: 0, vx: 0, vy: 0, down: false, hold: 0, released: 0, wheel: 0, idle: 99, touched: false };
  let finger: { id: number; y: number; far: number; timer: number } | null = null;
  const place = (e: PointerEvent) => {
    I.x = (e.clientX / innerWidth) * 2 - 1;
    I.y = 1 - (e.clientY / innerHeight) * 2;
    I.idle = 0;
    I.touched = true;
  };
  const press = () => {
    I.down = true;
    opts.onPress(true);
  };
  const lift = () => {
    if (finger) clearTimeout(finger.timer);
    finger = null;
    if (!I.down) return;
    I.down = false;
    I.released = Math.max(I.released, I.hold);
    opts.onPress(false);
  };
  addEventListener("pointermove", (e) => {
    place(e);
    if (!finger || e.pointerId !== finger.id) return;
    const dy = finger.y - e.clientY;
    finger.y = e.clientY;
    finger.far += Math.abs(dy);
    if (I.down) return;
    I.wheel = clamp(I.wheel + dy * 3.2, -400, 400);
    if (finger.far > 14) clearTimeout(finger.timer);
  }, { signal });
  canvas.addEventListener("pointerdown", (e) => {
    place(e);
    if (e.pointerType === "touch") finger = { id: e.pointerId, y: e.clientY, far: 0, timer: window.setTimeout(press, 170) };
    else if (e.button === 0) press();
  }, { signal });
  for (const type of ["pointerup", "pointercancel", "blur"]) addEventListener(type, lift, { signal });
  canvas.addEventListener("wheel", (e) => {
    if (e.ctrlKey) return; // a pinch is the browser's zoom
    e.preventDefault();
    I.wheel += clamp(e.deltaY, -160, 160);
    I.idle = 0;
  }, { passive: false, signal });
  canvas.addEventListener("contextmenu", (e) => e.preventDefault(), { signal });
  // keys, only while nothing on the page has the focus: space holds, the arrows scroll
  addEventListener("keydown", (e) => {
    if (e.target !== document.body || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === " ") {
      e.preventDefault();
      if (!e.repeat) press();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      I.wheel = clamp(I.wheel + (e.key === "ArrowDown" ? 120 : -120), -400, 400);
    }
  }, { signal });
  addEventListener("keyup", (e) => {
    if (e.key === " ") lift();
  }, { signal });

  // --- finishing: glow, light shafts, grain, tone ---
  const pDown = program(TRI, `in vec2 uv;out vec4 o;uniform sampler2D t;uniform vec2 px;uniform float first;
vec3 s(vec2 d){vec3 c=min(texture(t,uv+d*px).rgb,vec3(40.));if(!(c.r+c.g+c.b>=0.))c=vec3(0);if(first>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.35,1.6,l);c/=1.+l*.12;}return c;}
void main(){vec3 c=s(vec2(0))*4.+s(vec2(-1,-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1,1));o=vec4(c/8.,1);}`);
  const pUp = program(TRI, `in vec2 uv;out vec4 o;uniform sampler2D t;uniform vec2 px;uniform float k;
void main(){vec3 c=vec3(0);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){float w=(2.-abs(float(i)))*(2.-abs(float(j)));c+=w*texture(t,uv+vec2(i,j)*px).rgb;}o=vec4(c/16.*k,1);}`);
  const pRays = program(TRI, `in vec2 uv;out vec4 o;uniform sampler2D t;uniform vec2 c;uniform float len;
void main(){vec2 d=(c-uv)*len/36.;vec2 p=uv+d*h21(gl_FragCoord.xy);vec3 s=vec3(0);float w=1.;for(int i=0;i<36;i++){vec3 q=min(texture(t,p).rgb,vec3(12.));s+=q*w;w*=.955;p+=d;}o=vec4(s/36.,1);}`);
  const pFinal = program(TRI, `in vec2 uv;out vec4 o;uniform sampler2D t,b,r;uniform vec2 res;uniform float T,bloom,rays,fade,ca,grain,vig,expo;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 q=uv-.5;float r2=dot(q,q);vec2 d=q*r2*ca;
 vec3 c=vec3(texture(t,uv-d).r,texture(t,uv).g,texture(t,uv+d).b);
 vec3 g=vec3(texture(b,uv-d*2.).r,texture(b,uv).g,texture(b,uv+d*2.).b);
 c+=g*bloom+texture(r,uv).rgb*rays;
 c*=expo*mix(1.,smoothstep(1.05,.18,length(q*vec2(1.05,1.15))),vig);
 float f=clamp(fade,0.,1.);c*=f*f;
 c=pow(aces(c),vec3(1./2.2));
 float n=h21(gl_FragCoord.xy+fract(T)*vec2(311.,173.))+h21(gl_FragCoord.yx+fract(T*1.7)*vec2(91.,57.))-1.;
 c+=n*grain*(.35+.65*(1.-c.g));
 o=vec4(c,1);}`);


  // --- sizes ---
  let rt: ReturnType<typeof frameTarget> | null = null;
  let chain: Target[] = [];
  let ray: Target | null = null;
  let W = 0, H = 0;
  let scale = Math.min(small ? 1.25 : 1.4, devicePixelRatio || 1);
  const freeSizes = () => {
    rt?.free();
    ray?.free();
    chain.forEach((c) => c.free());
    chain = [];
  };
  function size() {
    const w = Math.max(2, Math.round(innerWidth * scale)), h = Math.max(2, Math.round(innerHeight * scale));
    if (w === W && h === H) return;
    W = canvas.width = w;
    H = canvas.height = h;
    freeSizes();
    rt = frameTarget(w, h, scene.samples);
    for (let i = 0, cw = w, ch = h; i < 6; i++) chain.push(target((cw = Math.max(2, cw >> 1)), (ch = Math.max(2, ch >> 1))));
    ray = target(chain[0].w, chain[0].h);
    settled = false;
  }

  function finish(t: number, look: Look, fade: number) {
    if (!rt || !ray) return;
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    rt.resolve();
    let src: { tex: WebGLTexture; w: number; h: number } = { tex: rt.tex, w: W, h: H };
    chain.forEach((c, i) => {
      c.bind();
      pDown.use({ t: src.tex, px: [1 / src.w, 1 / src.h], first: i ? 0 : 1 });
      tri();
      src = c;
    });
    if (look.rays && look.rayAt) {
      ray.bind();
      pRays.use({ t: chain[0].tex, c: look.rayAt, len: look.rayLen ?? 0.9 });
      tri();
    }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    for (let i = chain.length - 1; i > 0; i--) {
      chain[i - 1].bind();
      pUp.use({ t: chain[i].tex, px: [1 / chain[i].w, 1 / chain[i].h], k: 0.85 });
      tri();
    }
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H);
    pFinal.use({ t: rt.tex, b: chain[0].tex, r: ray.tex, T: t % 97, fade, grain: 0.045, vig: 1, bloom: look.bloom ?? 0.3, rays: look.rays ?? 0, ca: look.ca ?? 0.03, expo: look.expo ?? 1 });
    tri();
  }

  const scene = make({
    gl, small, program, target, tri, cube,
    points: (n) => draw(gl.POINTS, n),
    lines: (n) => draw(gl.LINES, n),
    additive(on) {
      if (on) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
      } else gl.disable(gl.BLEND);
      gl.depthMask(!on);
    },
  });
  const programs = [pDown, pUp, pRays, pFinal, ...scene.programs];

  // --- loop ---
  let raf = 0, last = 0, clock = 0, fade = 0, ready = false, settled = false, warm = opts.still ? 150 : 0;
  let ms = 0, frames = 0, cool = 0;
  const born = performance.now();
  function loop(now: number) {
    raf = requestAnimationFrame(loop);
    try {
      tick(now);
    } catch (error) {
      // a shader this GPU refuses: say so once rather than on every frame
      cancelAnimationFrame(raf);
      opts.onError(error);
    }
  }
  function tick(now: number) {
    const gap = now - last;
    last = now;
    if (document.hidden || gl.isContextLost()) return;
    if (!ready) {
      // let the shaders compile off the main thread, in the dark
      if (now - born < 8000 && !programs.every((p) => p.done())) return;
      ready = true;
      if (!opts.still) opts.onReady();
    }
    const real = Math.min(gap / 1000, 0.05), dt = opts.still ? 0 : real;
    clock += dt;
    I.idle += real;
    const alone = !I.touched || (I.idle > 5 && !I.down);
    const k = ease(alone ? 1.6 : 9, real), px = I.sx, py = I.sy;
    I.sx = mix(I.sx, alone ? wander(clock * 0.8, 1.3) * 0.62 : I.x, k);
    I.sy = mix(I.sy, alone ? wander(clock * 0.7, 4.2) * 0.5 : I.y, k);
    I.vx = mix(I.vx, (I.sx - px) / Math.max(real, 1e-3), 0.35);
    I.vy = mix(I.vy, (I.sy - py) / Math.max(real, 1e-3), 0.35);
    I.hold = mix(I.hold, I.down ? 1 : 0, ease(I.down ? 2.4 : 3.2, real));
    if (I.hold < 0.001) I.hold = 0;
    size();
    const out: Frame = { bind: () => rt?.bind(), w: W, h: H, aspect: W / H };
    if (opts.still) {
      if (settled) return;
      I.sx = I.sy = I.vx = I.vy = I.hold = 0;
      // run the scene in, a few steps at a time and into the smallest target, so that a slow GPU isn't held up
      const tiny: Frame = { ...out, bind: () => void chain[5].bind() };
      for (let i = 0; i < 6 && warm > 0; i++, warm--) scene.frame(1 / 30, (clock += 1 / 30), I, tiny);
      if (warm > 0) return;
      settled = true;
      fade = 1;
      opts.onReady();
    }
    const look = scene.frame(dt, clock, I, out);
    I.released = 0;
    I.wheel *= Math.exp(-6 * real);
    fade += (1 - fade) * ease(1.1, real);
    finish(clock, look, fade);
    opts.onFrame(I);
    if (gap < 120) {
      ms += gap;
      frames++;
    }
    if (frames >= 45) {
      const avg = ms / frames;
      ms = frames = 0;
      if (cool > 0) cool--;
      else if (avg > 21 && scale > 0.55) {
        scale = Math.max(0.55, scale * (avg > 32 ? 0.72 : 0.86));
        cool = 1;
      }
    }
  }
  raf = requestAnimationFrame(loop);

  return {
    input: I,
    destroy() {
      cancelAnimationFrame(raf);
      if (finger) clearTimeout(finger.timer);
      listeners.abort();
      freeSizes();
      programs.forEach((p) => p.free());
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
