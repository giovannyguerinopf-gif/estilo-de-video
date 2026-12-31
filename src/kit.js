import * as T from 'three';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
export { T };
export const PI = Math.PI;
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const h3 = (x, y, z) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
export function noise(x, y, z = 0) { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = t => t * t * (3 - 2 * t), a = f(x - X), b = f(y - Y), c = f(z - Z); const L = (i, j) => lerp(h3(X, Y + i, Z + j), h3(X + 1, Y + i, Z + j), a); return lerp(lerp(L(0, 0), L(1, 0), b), lerp(L(0, 1), L(1, 1), b), c); }
export const fbm = (x, y, z = 0, o = 4) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * noise(x, y, z); x *= 2.03; y *= 2.03; z *= 2.03; a *= .5; } return s; };

// ---------- geometria
export function loft(fn, nu, nv, closed = true) {
  const p = [], uv = [], ix = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { p.push(...fn(i / nu, j / nv)); uv.push(i / nu, 1 - j / nv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; ix.push(a, c, b, b, c, d); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
  if (closed) { const n = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu, v = new T.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } }
  return g;
}
export const sup = (x, y, z, n) => Math.pow(Math.abs(x) ** n + Math.abs(y) ** n + Math.abs(z) ** n, -1 / n);
export function superE(rx, ry, rz, n = 4, mod = null, nu = 48, nv = 32) {
  return loft((u, v) => { const a = (u - .5) * 2 * PI, f = v * PI; let x = Math.sin(f) * Math.sin(a), y = Math.cos(f), z = Math.sin(f) * Math.cos(a); const s = sup(x, y, z, n); const q = [x * s * rx, y * s * ry, z * s * rz]; return mod ? mod(...q, x, y, z) : q; }, nu, nv);
}
export function sweep(pts, rf, nu = 24, nv = 48, flat = 1) {
  const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), F = c.computeFrenetFrames(nv, false), P = c.getSpacedPoints(nv);
  return loft((u, v) => { const j = Math.round(v * nv), a = -u * 2 * PI, r = rf(v, a), N = F.normals[j], B = F.binormals[j], ca = Math.cos(a) * r, sa = Math.sin(a) * r * flat; return [P[j].x + N.x * ca + B.x * sa, P[j].y + N.y * ca + B.y * sa, P[j].z + N.z * ca + B.z * sa]; }, nu, nv);
}
export const lock = (a, b, c, r) => sweep([a, b, c], v => r * Math.pow(1 - v, .7) * (.65 + .5 * Math.sin(Math.min(1, v * 3) * PI / 2)) + .002, 10, 14, .55);
export function mesh(g, m, p = [0, 0, 0], r = [0, 0, 0], parent = null, sh = true) { const o = new T.Mesh(g, m); o.position.set(...p); o.rotation.set(...r); o.castShadow = o.receiveShadow = sh; parent && parent.add(o); return o; }
export const grp = (p = [0, 0, 0], parent = null, r = [0, 0, 0]) => { const g = new T.Group(); g.position.set(...p); g.rotation.set(...r); parent && parent.add(g); return g; };

// ---------- texturas feitas em código
function normalFrom(S, h, k) {
  const H = new Float32Array(S * S), D = new Uint8Array(S * S * 4); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) H[y * S + x] = h(x / S, y / S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const g = (a, b) => H[((b + S) % S) * S + (a + S) % S], dx = (g(x - 1, y) - g(x + 1, y)) * k, dy = (g(x, y - 1) - g(x, y + 1)) * k, l = Math.hypot(dx, dy, 1), i = (y * S + x) * 4; D[i] = (dx / l * .5 + .5) * 255; D[i + 1] = (dy / l * .5 + .5) * 255; D[i + 2] = (1 / l * .5 + .5) * 255; D[i + 3] = 255; }
  const t = new T.DataTexture(D, S, S); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}
const tn = (x, y, f, z = 0) => { const a = noise(x * f, y * f, z), b = noise((x - 1) * f, y * f, z), c = noise(x * f, (y - 1) * f, z), d = noise((x - 1) * f, (y - 1) * f, z); return lerp(lerp(a, b, x), lerp(c, d, x), y); };
const N = {
  knit: () => normalFrom(256, (u, v) => { const x = (u * 4) % 1, y = v * 4, s = x < .5 ? 1 : -1, cx = x < .5 ? .25 : .75, q = ((y + s * (x - cx) * 1.3) % 1 + 1) % 1; const dx = (x - cx) / .27, dy = (q - .5) / .56; return Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy)) + .06 * noise(u * 90, v * 90); }, 9),
  rib: () => normalFrom(128, (u, v) => Math.abs(Math.sin(u * PI * 4)) ** .6 + .1 * Math.sin(v * PI * 32), 5),
  cloth: () => normalFrom(256, (u, v) => .5 * Math.sin(u * PI * 128) * Math.sin(v * PI * 128) + 2 * tn(u, v, 6) + tn(u, v, 14, 3), 1.4),
  grit: () => normalFrom(256, (u, v) => tn(u, v, 20) + .8 * tn(u, v, 48, 2) + .6 * tn(u, v, 110, 5), 3.2),
  plank: () => normalFrom(256, (u, v) => { const y = (v * 8) % 1; return Math.min(1, y * 9) * (1 - .35 * y) + .1 * noise(u * 8, v * 190); }, 5),
  tile: () => normalFrom(256, (u, v) => { const r = Math.floor(v * 8), x = (u * 8 + (r % 2) * .5) % 1, y = (v * 8) % 1; return (1 - y) * .9 * Math.min(1, Math.min(x, 1 - x) * 12) + .1 * noise(u * 60, v * 60); }, 7),
  wood: () => normalFrom(256, (u, v) => fbm(u * 26 + 2 * noise(u * 3, v * 2), v * 2.2, 1, 4), 5),
}, NC = {};
export function M(color, o = {}) {
  const { n, rep = [1, 1], ns = 1, phys, ...r } = o; const m = new (phys ? T.MeshPhysicalMaterial : T.MeshStandardMaterial)({ color, roughness: .75, ...r });
  if (n) { const b = NC[n] ??= N[n](), t = b.clone(); t.repeat.set(...rep); t.needsUpdate = true; m.normalMap = t; m.normalScale.set(ns, ns); } return m;
}
export function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
export const softDot = () => canvasTex(128, 128, (g) => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.4, 'rgba(255,255,255,.45)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });
export function inst(g, m, list, sh = true) { const I = new T.InstancedMesh(g, m, list.length), o = new T.Object3D(), c = new T.Color(); list.forEach((e, i) => { o.position.set(...e.p); if (e.q) o.quaternion.copy(e.q); else o.rotation.set(...(e.r || [0, 0, 0])); const s = e.s ?? 1; Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s); o.updateMatrix(); I.setMatrixAt(i, o.matrix); if (e.c) I.setColorAt(i, c.set(e.c)); }); I.castShadow = I.receiveShadow = sh; I.frustumCulled = false; return I; }

// ---------- céu
export function sky(o) {
  const c = x => new T.Color(x), m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: c(o.top) }, mid: { value: c(o.mid) }, hor: { value: c(o.hor) }, sunC: { value: c(o.sunC).multiplyScalar(o.sunI ?? 6) }, sun: { value: new T.Vector3(...o.sun).normalize() }, cl: { value: c(o.cloudLit) }, cd: { value: c(o.cloudDark) }, amt: { value: o.clouds ?? .5 }, vort: { value: o.vortex ? new T.Vector4(...new T.Vector3(...o.vortex).normalize().toArray(), 1) : new T.Vector4(0, 1, 0, 0) }, stars: { value: o.stars ?? 0 }, tm: { value: 0 }, al: { value: 1 } }, transparent: !!o.fade,
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}',
    fragmentShader: `varying vec3 d;uniform vec3 top,mid,hor,sunC,sun,cl,cd;uniform float amt,stars,tm,al;uniform vec4 vort;
    float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
    float F(vec3 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
    void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,mid,smoothstep(0.,.28,y));c=mix(c,top,smoothstep(.2,.85,y));
    float sd=max(dot(v,sun),0.);c+=sunC*(.05*pow(sd,6.)+.16*pow(sd,40.)+1.5*smoothstep(.9985,.9992,sd));
    if(stars>0.){vec3 q=v*190.;float s=h(floor(q));c+=stars*step(.9972,s)*smoothstep(.5,.1,length(fract(q)-.5))*vec3(.9,.95,1.2)*3.*smoothstep(.05,.4,y);}
    vec3 p=vec3(v.xz/(v.y+.22)*1.15+vec2(tm*.03,tm*.012),tm*.02);float glow=0.;
    if(vort.w>0.){vec3 a=normalize(cross(vort.xyz,vec3(0,1,.01))),b=cross(a,vort.xyz);vec2 q=vec2(dot(v,a),dot(v,b));float r=length(q),t=atan(q.y,q.x)+2.6/(r+.16)+tm*.55;p=vec3(cos(t),sin(t),0.)*(.6+r*3.2)+vec3(0.,0.,r*2.-tm*.35);glow=exp(-r*9.);}
    float f=F(p*vec3(1.3,2.,1.)+vec3(3.,1.,2.)),g=F(p*vec3(1.3,2.,1.)+vec3(3.,1.,2.)+vec3(sun.x,sun.z,.3)*.22);float a=smoothstep(1.-amt*.75-.12,1.-amt*.75+.2,f)*smoothstep(-.02,.12,v.y);
    vec3 k=mix(cd,cl,clamp((f-g)*4.+.42,0.,1.));k+=sunC*.10*pow(sd,8.);c=mix(c,k,a*.94);c+=cl*glow*5.;gl_FragColor=vec4(c,al);}` });
  const s = new T.Mesh(new T.SphereGeometry(900, 48, 32), m); s.frustumCulled = false; s.renderOrder = -10; return s;
}

// ---------- câmera, foco, brilho e acabamento
const Q = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
export class Lente {
  constructor(R, w, h) {
    this.R = R; const o = { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false };
    this.a = new T.WebGLRenderTarget(w, h, { ...o, depthBuffer: true, samples: 4, depthTexture: new T.DepthTexture(w, h, T.FloatType) }); this.b = new T.WebGLRenderTarget(w, h, o); this.c = new T.WebGLRenderTarget(w, h, o); this.d = new T.WebGLRenderTarget(w, h, o); this.h = new T.WebGLRenderTarget(w / 2 | 0, h / 2 | 0, o);
    this.bloom = new UnrealBloomPass(new T.Vector2(w / 2, h / 2), .45, .7, 1.1); this.qs = new T.Scene(); this.qc = new T.Camera(); this.q = new T.Mesh(new T.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.qs.add(this.q);
    const U = { t: { value: null }, z: { value: this.a.depthTexture }, px: { value: new T.Vector2(1 / w, 1 / h) }, P: { value: new T.Matrix4() }, I: { value: new T.Matrix4() }, ao: { value: null }, foco: { value: 6 }, ab: { value: 0 }, expo: { value: 1 }, sunS: { value: new T.Vector3() }, rays: { value: 0 }, tint: { value: new T.Vector3(1, 1, 1) }, shade: { value: new T.Vector3() }, aoR: { value: .5 }, aoK: { value: 1.2 }, seed: { value: 0 }, sat: { value: 1.08 }, asp: { value: h / w }, VI: { value: new T.Matrix4() }, V0: { value: new T.Matrix4() }, mb: { value: 0 }, fl: { value: 0 } }; this.U = U;
    const mk = f => new T.ShaderMaterial({ uniforms: U, vertexShader: Q, fragmentShader: `varying vec2 u;uniform sampler2D t,z,ao;uniform vec2 px;uniform mat4 P,I,VI,V0;uniform float mb,fl;uniform float foco,ab,expo,rays,aoR,aoK,seed,sat,asp;uniform vec3 sunS,tint,shade;float r1(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}vec3 vp(vec2 q){vec4 a=I*vec4(vec3(q,texture2D(z,q).x)*2.-1.,1.);return a.xyz/a.w;}float lz(vec2 q){return P[3][2]/(texture2D(z,q).x*2.-1.+P[2][2]);}` + f, depthTest: false, depthWrite: false });
    this.mAO = mk(`void main(){vec3 p=vp(u);if(texture2D(z,u).x>.99995){gl_FragColor=vec4(1.);return;}vec2 e=px*1.5;vec3 r=vp(u+vec2(e.x,0.))-p,l=p-vp(u-vec2(e.x,0.)),t2=vp(u+vec2(0.,e.y))-p,b=p-vp(u-vec2(0.,e.y));vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t2.z)<abs(b.z)?t2:b));
      float o=0.,a0=r1(gl_FragCoord.xy)*6.283,R=aoR*(1.+.02*-p.z);for(int i=0;i<12;i++){float k=(float(i)+.5)/12.,a=a0+float(i)*2.39996,rr=sqrt(k);vec2 q=u+vec2(cos(a),sin(a))*rr*R*vec2(P[0][0],P[1][1])*.5/max(-p.z,.1);vec3 s=vp(q)-p;float d=length(s);o+=max(0.,dot(n,s)/(d+1e-4)-.12)*smoothstep(R*1.6,R*.4,d);}gl_FragColor=vec4(vec3(pow(clamp(1.-o/12.*2.1,0.,1.),aoK)),1.);}`);
    this.mApply = mk(`void main(){float s=0.,w=0.,d0=lz(u);for(int x=-2;x<=2;x++)for(int y=-2;y<=2;y++){vec2 q=u+vec2(x,y)*px*2.;float k=exp(-abs(lz(q)-d0)*3.)+1e-5;s+=texture2D(ao,q).x*k;w+=k;}float a=s/w;vec3 c=clamp(texture2D(t,u).rgb,vec3(0.),vec3(60.));gl_FragColor=vec4(c*mix(shade+vec3(.12),vec3(1.),a),1.);}`);
    this.mDof = mk(`void main(){vec3 c=min(texture2D(t,u).rgb,vec3(30.));float w=1.,d0=lz(u),c0=clamp(abs(d0-foco)/d0*ab,0.,1.),a0=r1(gl_FragCoord.xy+seed*5.588)*6.283;if(ab>.02)for(int i=0;i<44;i++){float k=sqrt((float(i)+.5)/44.),a=a0+float(i)*2.39996;vec2 q=u+vec2(cos(a)*asp,sin(a))*k*.022;float dq=lz(q),cq=clamp(abs(dq-foco)/dq*ab,0.,1.);if(dq>d0+.3)cq=min(cq,c0*1.5);float m=smoothstep(k-.15,k+.06,cq);c+=min(texture2D(t,q).rgb,vec3(30.))*m;w+=m;}c/=w;
      if(rays>0.){float s=0.;vec2 dv=(sunS.xy-u)/36.,q=u+dv*r1(gl_FragCoord.xy+7.);for(int i=0;i<36;i++){float on=step(.99995,texture2D(z,clamp(q,0.,1.)).x);s+=on*min(dot(texture2D(t,q).rgb,vec3(.33)),4.)*pow(.955,float(i));q+=dv;}c+=tint*rays*s/36.*exp(-1.1*length((sunS.xy-u)*vec2(1.,asp)));}gl_FragColor=vec4(c,1.);}`);
    this.mFim = mk(`vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}void main(){vec2 e=(u-.5);float r2=dot(e,e);vec3 c=vec3(texture2D(t,u+e*r2*.006).r,texture2D(t,u).g,texture2D(t,u-e*r2*.006).b);if(mb>0.){vec4 W=VI*vec4(vec3(u,min(texture2D(z,u).x,.99999))*2.-1.,1.);vec4 q=V0*(W/W.w);vec2 vl=(u-(q.xy/q.w*.5+.5))*mb;float L=length(vl);vl*=min(1.,.09/max(L,1e-5));if(L>.0012){float jt=r1(gl_FragCoord.xy+seed*3.1);vec3 m=vec3(0.);for(int i=0;i<12;i++)m+=texture2D(t,u-vl*((float(i)+jt)/12.-.5)).rgb;c=m/12.;}}c+=fl;c*=expo*tint;c=aces(c*.82);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);c=mix(c,c+shade*.16*(1.-l),1.-smoothstep(0.,.5,l));c*=1.-r2*.85;c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));c+=(r1(gl_FragCoord.xy+seed*17.)-.5)*.018+(fract(sin(dot(gl_FragCoord.xy+seed,vec2(12.9898,78.233)))*43758.5)-.5)*.018;gl_FragColor=vec4(c,1.);}`);
  }
  pass(m, to) { this.q.material = m; this.R.setRenderTarget(to); this.R.render(this.qs, this.qc); }
  render(s, c, o = {}) {
    const U = this.U, R = this.R; R.toneMapping = T.NoToneMapping; R.outputColorSpace = T.LinearSRGBColorSpace; c.updateMatrixWorld();
    R.setRenderTarget(this.a); R.render(s, c); U.P.value.copy(c.projectionMatrix); U.I.value.copy(c.projectionMatrixInverse); U.foco.value = o.foco ?? 6; U.ab.value = o.ab ?? .5; U.expo.value = o.exp ?? 1; U.rays.value = o.rays ?? 0; U.aoR.value = o.aoR ?? .55; U.sat.value = o.sat ?? 1.08; U.tint.value.set(...(o.tint ?? [1, 1, 1])); U.shade.value.set(...(o.shade ?? [.05, .03, .08]));
    if (o.sun) U.sunS.value.set(...o.sun).normalize().multiplyScalar(500).add(c.position).project(c).multiplyScalar(.5).addScalar(.5);
    { const vp = new T.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); U.VI.value.copy(vp).invert(); U.V0.value.copy(o.prev ?? vp); this.vp = vp; U.mb.value = o.prev ? (o.mb ?? .5) : 0; U.fl.value = o.flash ?? 0; U.seed.value = o.seed ?? 0; } this.pass(this.mAO, this.h); U.t.value = this.a.texture; U.ao.value = this.h.texture; this.pass(this.mApply, this.c); U.t.value = this.c.texture; this.pass(this.mDof, this.d);
    this.bloom.strength = o.bloom ?? .4; this.bloom.threshold = o.lim ?? 1.15; this.bloom.render(R, this.b, this.d, 0, false); U.t.value = this.d.texture; this.pass(this.mFim, null);
  }
}
