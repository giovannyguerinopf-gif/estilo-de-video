import { T, PI, loft, superE, sweep, lock, mesh, grp, M, canvasTex, sup, sm, lerp, noise, rng } from './kit.js';
const SKIN = '#a8683f', COAT = '#e59a12', TEAL = '#0f6f73', CREAM = '#efe3c8', HAIR = '#1c1210';
let mats;
function mk() {
  const coatMap = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = COAT; g.fillRect(0, 0, w, h); const r = rng(4); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < .5 ? '90,45,0' : '255,215,120'},${r() * .05})`; g.beginPath(); g.ellipse(r() * w, r() * h, 10 + r() * 60, 6 + r() * 30, r() * 3, 0, 7); g.fill(); } for (const y of [.33, .80]) { g.fillStyle = '#5d6a14'; g.fillRect(0, y * h - 8, w, 74); g.fillStyle = '#d9dde0'; g.fillRect(0, y * h, w, 58); g.fillStyle = 'rgba(120,130,140,.35)'; for (let x = 0; x < w; x += 9) for (let k = 0; k < 6; k++) g.fillRect(x + (k % 2) * 4, y * h + 3 + k * 9, 4, 5); } });
  return mats = {
    skin: M(SKIN, { phys: true, roughness: .52, n: 'grit', rep: [3, 3], ns: .09, sheen: .5, sheenColor: '#ff8a5a', sheenRoughness: .5, clearcoat: .12, clearcoatRoughness: .5 }),
    coat: M('#fff', { map: coatMap, phys: true, roughness: .42, clearcoat: .55, clearcoatRoughness: .28, n: 'cloth', rep: [3, 3], ns: .45, side: T.DoubleSide }),
    sleeve: M(COAT, { phys: true, roughness: .42, clearcoat: .55, clearcoatRoughness: .28, n: 'cloth', rep: [1.6, 1.6], ns: .5 }), lining: M(TEAL, { n: 'cloth', rep: [3, 3], ns: .5, side: T.BackSide, roughness: .7 }),
    refl: M('#d9dde0', { roughness: .3, metalness: .35, emissive: '#8a949c', emissiveIntensity: .25 }), knit: M(CREAM, { n: 'knit', rep: [7, 6], ns: 1.1, roughness: .95 }), beanie: M(TEAL, { n: 'knit', rep: [11, 5], ns: 1.2, roughness: .95 }), cuff: M('#0c5b60', { n: 'rib', rep: [26, 1], ns: 1.4, roughness: .95 }), pom: M('#f0b13a', { roughness: 1 }),
    hair: M(HAIR, { roughness: .42, n: 'wood', rep: [2, 1], ns: .5 }), pants: M('#2a2f3d', { n: 'cloth', rep: [2, 2], ns: .9, roughness: .9 }), boot: M('#5a3119', { n: 'grit', rep: [2, 2], ns: .3, roughness: .5 }), sole: M('#e9dcc0', { n: 'grit', rep: [2, 2], ns: .4 }), gold: M('#ffbe3a', { metalness: 1, roughness: .24, emissive: '#7a4a00', emissiveIntensity: .45 }), cord: M('#c22f24', { roughness: .7 }), wood: M('#b0703a', { n: 'wood', rep: [2, 1], ns: .8, roughness: .55 }), red: M('#c8161c', { phys: true, roughness: .35, clearcoat: .6 }), white: M('#f6f3ec', { roughness: .4 }),
  };
}
function face(o) {
  return canvasTex(1024, 1024, (g, w, h) => {
    const X = x => w / 2 + x * w, Y = y => h / 2 - y * h, lid = o.lid ?? .46;
    for (const s of [-1, 1]) {
      const cx = X(s * .215), cy = Y(-.035), rx = 104, ry = 86; g.save(); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.clip(); g.fillStyle = '#fbf7ef'; g.fillRect(cx - 120, cy - 120, 240, 240);
      const ix = cx + (o.look?.[0] ?? 0) * 34, iy = cy + 6 - (o.look?.[1] ?? 0) * 22; const q = g.createRadialGradient(ix, iy + 14, 4, ix, iy, 60); q.addColorStop(0, '#ffcf5a'); q.addColorStop(.6, '#d6830f'); q.addColorStop(1, '#6d3606'); g.fillStyle = q; g.beginPath(); g.arc(ix, iy, 59, 0, 7); g.fill(); g.fillStyle = '#170a04'; g.beginPath(); g.arc(ix, iy, 27, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ix + 21, iy + 2, 11, 0, 7); g.fill();
      g.fillStyle = 'rgba(40,15,5,.35)'; g.fillRect(cx - 120, cy - ry + ry * 2 * lid, 240, 15); g.fillStyle = '#935631'; g.fillRect(cx - 120, cy - 120, 240, 120 - ry + ry * 2 * lid); g.restore();
      g.strokeStyle = '#1d0f0a'; g.lineCap = 'round'; g.lineWidth = 13; const ly = cy - ry + ry * 2 * lid, k = rx * Math.sqrt(Math.max(.05, 1 - ((ly - cy) / ry) ** 2)); g.beginPath(); g.moveTo(cx - k - 5, ly); g.lineTo(cx + k + 5, ly); g.stroke(); g.lineWidth = 5; g.strokeStyle = 'rgba(60,25,12,.55)'; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, .15 * PI, .85 * PI); g.stroke();
      g.fillStyle = HAIR; g.save(); g.translate(cx, cy - 128); g.rotate(s * (o.brow ?? -.05)); g.beginPath(); g.moveTo(-s * 92, 14); g.quadraticCurveTo(0, -34, s * 112, -6); g.quadraticCurveTo(s * 30, 14, -s * 92, 46); g.closePath(); g.fill(); g.restore();
    }
    if (o.mo > 0) { g.fillStyle = '#3a0f0c'; g.beginPath(); g.ellipse(X(.01), Y(-.27), 62 - 14 * o.mo, 6 + 34 * o.mo, 0, 0, 7); g.fill(); g.fillStyle = '#f7efe2'; g.fillRect(X(.01) - 34, Y(-.27) - 5 - 26 * o.mo, 68, 5 + 9 * o.mo); return; }
    g.strokeStyle = '#4a1f10'; g.lineWidth = 11; g.beginPath(); g.moveTo(X(-.10), Y(-.268)); g.quadraticCurveTo(X(.03), Y(-.29), X(.125), Y(-.245)); g.stroke(); g.fillStyle = 'rgba(70,28,14,.28)'; g.beginPath(); g.ellipse(X(0), Y(-.335), 44, 8, 0, 0, 7); g.fill();
  });
}
export function paddle() {
  const m = mats ?? mk(), g = grp(); mesh(new T.CylinderGeometry(.062, .075, 1.35, 20), m.wood, [0, .28, 0], [0, 0, 0], g); mesh(superE(.09, .07, .09, 3), m.red, [0, -.42, 0], [0, 0, 0], g);
  const s = new T.Shape(); for (let i = 0; i < 8; i++) { const a = PI / 8 + i * PI / 4, r = .72; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); const G = new T.ExtrudeGeometry(s, { depth: .07, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 4 }); G.translate(0, 0, -.035); mesh(G, m.white, [0, 1.42, 0], [0, 0, 0], g);
  const t = canvasTex(1024, 1024, (c, w) => { c.clearRect(0, 0, w, w); c.beginPath(); for (let i = 0; i < 8; i++) { const a = PI / 8 + i * PI / 4; c[i ? 'lineTo' : 'moveTo'](w / 2 + Math.cos(a) * 465, w / 2 + Math.sin(a) * 465); } c.closePath(); c.fillStyle = '#c4141b'; c.fill(); c.fillStyle = '#fff'; c.font = '700 330px "Arial Narrow",Arial,Helvetica,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.save(); c.translate(w / 2, w / 2 + 16); c.scale(.86, 1.12); c.fillText('STOP', 0, 0); c.restore(); });
  const fm = new T.MeshPhysicalMaterial({ map: t, transparent: true, roughness: .35, clearcoat: .5, emissive: '#c4141b', emissiveIntensity: .06 }); for (const k of [1, -1]) mesh(new T.PlaneGeometry(1.44, 1.44), fm, [0, 1.42, k * .064], [0, k > 0 ? 0 : PI, 0], g, false); return g;
}
export function otis(o = {}) {
  const m = mats ?? mk(), g = grp(), W = [...(o.wind ?? [0, 0])], st = { t: 0 }, hips = grp([0, 1.98 + (o.y ?? 0), 0], g, [o.lean ?? 0, 0, o.tilt ?? 0]);
  const chest = grp([0, 0, 0], hips, [0, o.twist ?? 0, 0]);
  mesh(superE(.80, .93, .47, 5), m.knit, [0, .86, 0], [0, 0, 0], chest);
  mesh(superE(.70, .30, .46, 5), m.pants, [0, .02, 0], [0, 0, 0], hips);
  // casaco: uma peça só, do ombro até abaixo do joelho, aberta na frente
  const coat = (off) => loft((u, v) => { const gap = .34 + .10 * v + .22 * sm(.55, 1, v), a = gap + u * (2 * PI - 2 * gap), top = sm(0, .13, v), y = lerp(1.90, -1.22, v) - (1 - top) * .0, fl = sm(.5, 1, v); let rx = lerp(.50, .915, Math.sqrt(top)) * (1 - .05 * Math.sin(v * PI)) + .24 * fl, rz = lerp(.36, .56, Math.sqrt(top)) + .30 * fl; const s = Math.pow(Math.abs(Math.sin(a) / rx) ** 4.2 + Math.abs(Math.cos(a) / rz) ** 4.2, -1 / 4.2) + off; const w = fl * (.055 * Math.sin(a * 6 + 1 + st.t * 2.6) + .03 * Math.sin(a * 11 + v * 4 - st.t * 3.7)); const f2 = fl * fl; return [Math.sin(a) * (s + w) + W[0] * f2 * (1 + .25 * Math.sin(a * 3 + v * 5 - st.t * 7)), y + Math.abs(W[0]) * f2 * .32 + (W[1] < 0 ? -W[1] * .3 * f2 : 0) + .03 * Math.sin(a * 5) * fl + (Math.abs(W[0]) + Math.abs(W[1])) * .06 * f2 * Math.sin(a * 3 + v * 4 - st.t * 11), Math.cos(a) * (s + w) + W[1] * f2 * (1 + .2 * Math.sin(a * 4 + v * 5 - st.t * 9))]; }, 110, 60, false);
  const c1 = mesh(coat(0), m.coat, [0, 0, 0], [0, 0, 0], chest), c2 = mesh(coat(-.022), m.lining, [0, 0, 0], [0, 0, 0], chest, false);
  let cg = coat(.006).attributes.position; const edge = (i) => { const P = []; for (let j = 4; j <= 60; j += 4) { const k = j * 111 + i; P.push([cg.getX(k), cg.getY(k), cg.getZ(k)]); } return P; };
  const eg = [0, 110].map(i => mesh(sweep(edge(i), () => .032, 10, 60), m.sleeve, [0, 0, 0], [0, 0, 0], chest)), bt = [];
  for (let i = 0; i < 4; i++) { const k = (12 + i * 8) * 111 + 5; bt.push([k, mesh(new T.CylinderGeometry(.062, .062, .04, 20), m.gold, [cg.getX(k), cg.getY(k), cg.getZ(k) + .01], [PI / 2, 0, 0], chest)]); }
  const vento = (wx, wz, t) => { W[0] = wx; W[1] = wz; st.t = t; const sw = (o, q) => { o.geometry.dispose(); o.geometry = q; }; sw(c1, coat(0)); sw(c2, coat(-.022)); cg = coat(.006).attributes.position; [0, 110].forEach((i, j) => sw(eg[j], sweep(edge(i), () => .032, 10, 60))); for (const [k, b] of bt) b.position.set(cg.getX(k), cg.getY(k), cg.getZ(k) + .01); };
  // gola
  mesh(loft((u, v) => { const a = .42 + u * (2 * PI - .84), r = lerp(.45, .70, sm(0, 1, v)), y = 1.95 + .19 * Math.sin(v * PI * .62) - .27 * v * v; return [Math.sin(a) * r * 1.05, y + .05 * Math.cos(a) * -1, Math.cos(a) * r * .86]; }, 70, 14, false), m.sleeve, [0, 0, 0], [0, 0, 0], chest).material = Object.assign(m.sleeve.clone(), { side: T.DoubleSide });
  mesh(sweep(Array.from({ length: 25 }, (_, i) => { const a = PI + i / 24 * 2 * PI; return [Math.sin(a) * .40, 1.90, Math.cos(a) * .36]; }), () => .135, 14, 48), M(CREAM, { n: 'knit', rep: [2, 9], ns: 1.1, roughness: .95 }), [0, 0, 0], [0, 0, 0], chest);
  // cabeça
  const H = grp([0, 1.98, 0], chest, [o.head?.[0] ?? 0, o.head?.[1] ?? 0, o.head?.[2] ?? 0]), h0 = grp([0, .60, 0], H), rx = .60, ry = .60, rz = .56, n = 4.6;
  mesh(superE(rx, ry, rz, n, (x, y, z) => [x * (1 - .05 * Math.max(0, -y)), y, z * (1 - .04 * Math.max(0, -y))], 64, 48), m.skin, [0, 0, 0], [0, 0, 0], h0);
  const fm0 = new T.MeshStandardMaterial({ map: face(o), transparent: true, roughness: .45 }), fc = {}, rosto = (q = {}) => { const e = { lid: Math.round((q.lid ?? .48) * 25) / 25, look: (q.look ?? [0, 0]).map(x => Math.round(x * 12) / 12), brow: Math.round((q.brow ?? -.05) * 20) / 20, mo: Math.round((q.mo ?? 0) * 5) / 5 }, k = JSON.stringify(e); fm0.map = fc[k] ??= face(e); };
  mesh(loft((u, v) => { const x = (u - .5) * 1.02, y = (.5 - v) * 1.0 - .02; return [x, y, rz * Math.pow(Math.max(.02, 1 - Math.abs(x / rx) ** n - Math.abs(y / ry) ** n), 1 / n) * (1 - .04 * Math.max(0, -y)) + .006]; }, 40, 40, false), fm0, [0, 0, 0], [0, 0, 0], h0, false);
  for (const s of [-1, 1]) mesh(superE(.07, .13, .10, 2.6), m.skin, [s * .61, -.02, -.02], [0, 0, 0], h0);
  // gorro
  const cap = (k) => loft((u, v) => { const a = (u - .5) * 2 * PI, f = v * PI * .5, y = Math.cos(f), q = Math.sin(f), s = sup(Math.sin(a), 0, Math.cos(a), 3.6); return [Math.sin(a) * s * q ** .62 * (rx + k), .20 + y * .60 + .04 * Math.sin(a * 2 + 1) * y, Math.cos(a) * s * q ** .62 * (rz + k) - .07 * y]; }, 72, 30);
  mesh(cap(.055), m.beanie, [0, .02, 0], [-.06, 0, 0], h0);
  mesh(loft((u, v) => { const a = (u - .5) * 2 * PI, b = v * 2 * PI, s = sup(Math.sin(a), 0, Math.cos(a), 3.8), rr = .055 * Math.sign(Math.cos(b)) * Math.abs(Math.cos(b)) ** .6, yy = .135 * Math.sign(Math.sin(b)) * Math.abs(Math.sin(b)) ** .6; return [Math.sin(a) * s * (rx + .075 + rr), .30 - yy, Math.cos(a) * s * (rz + .075 + rr)]; }, 96, 20), m.cuff, [0, .0, 0], [-.06, 0, 0], h0);
  mesh(superE(.2, .19, .2, 2, (x, y, z, a, b, c) => { const k = 1 + .30 * (noise(a * 13 + 9, b * 13 + 9, c * 13 + 9) - .5); return [x * k, y * k, z * k]; }, 72, 56), m.pom, [0, .90, -.08], [0, 0, 0], h0);
  // cabelo: mechas saindo por baixo do gorro
  const r = rng(11); for (let i = 0; i < 40; i++) { const a = -PI + (i + .5) / 40 * 2 * PI, front = Math.cos(a) > .55, s = sup(Math.sin(a), 0, Math.cos(a), 4), x = Math.sin(a) * s * (rx + .012), z = Math.cos(a) * s * (rz + .012), L = front ? .06 + .07 * r() : .30 + .30 * r(), sw = (r() - .5) * .22; mesh(lock([x * .98, .24, z * .98], [x * 1.05 + sw * .4, .24 - L * .55, z * 1.05], [x * 1.09 + sw, .24 - L, z * 1.10 + (front ? .02 : -.03)], .075 + r() * .03), m.hair, [0, 0, 0], [0, 0, 0], h0); }
  // apito na boca + cordão
  const boca = grp([0, 0, 0], h0), peito = grp([.30, 1.02, .635], chest); let api;
  { const w = api = grp([.09, -.275, rz + .02], boca, [.10, .16, 0]); w.scale.setScalar(.86); mesh(superE(.055, .042, .13, 4), m.gold, [0, 0, .07], [0, 0, 0], w); mesh(new T.CylinderGeometry(.115, .115, .13, 32), m.gold, [0, -.035, .235], [0, 0, PI / 2], w); mesh(superE(.045, .016, .045, 4), M('#1a1208'), [0, .066, .175], [.2, 0, 0], w); mesh(new T.TorusGeometry(.034, .011, 10, 20), m.gold, [0, -.04, .372], [0, PI / 2, 0], w);
    mesh(sweep([[.10, -.335, rz + .355], [.15, -.60, rz + .33], [.22, -1.02, rz + .20], [.33, -1.12, rz + .12], [.43, -.96, rz + .07], [.47, -.74, .44], [.44, -.50, .22]], () => .015, 8, 50), m.cord, [0, 0, 0], [0, 0, 0], boca);
    mesh(new T.CylinderGeometry(.10, .10, .12, 32), m.gold, [0, 0, 0], [0, 0, PI / 2], peito); mesh(superE(.05, .12, .04, 4), m.gold, [0, .12, .04], [.2, 0, 0], peito); for (const x of [-.10, .16]) mesh(sweep([[0, .2, .04], [x * .5, .45, .02], [x, .80, -.12]], () => .014, 8, 20), m.cord, [0, 0, 0], [0, 0, 0], peito); peito.visible = false; }
  // braços
  const arm = (s, a = [0, 0, s * .10], e = -.25, tw = 0) => {
    const S = grp([s * 1.0, 1.60, 0], chest, a); mesh(superE(.315, .27, .335, 3.2), m.sleeve, [s * -.03, -.04, 0], [0, 0, 0], S); mesh(superE(.30, .52, .32, 4), m.sleeve, [0, -.40, 0], [0, 0, 0], S); const E = grp([0, -.82, 0], S, [e, 0, tw]); mesh(superE(.285, .30, .30, 3), m.sleeve, [0, .0, 0], [0, 0, 0], E); mesh(superE(.285, .44, .30, 4, (x, y, z) => [x * (1 - .14 * y), y, z * (1 - .14 * y)]), m.sleeve, [0, -.33, 0], [0, 0, 0], E);
    mesh(superE(.325, .075, .34, 5.5), m.refl, [0, -.44, 0], [0, 0, 0], E); mesh(superE(.335, .085, .345, 4), m.cuff, [0, -.73, 0], [0, 0, 0], E);
    const Hn = grp([0, -.93, 0], E); mesh(superE(.19, .19, .125, 3.4), m.skin, [0, 0, -.02], [0, 0, 0], Hn); for (let i = 0; i < 4; i++) { mesh(superE(.046, .085, .055, 3), m.skin, [-.135 + i * .09, -.17, .05], [-.7, 0, 0], Hn); mesh(superE(.046, .075, .052, 3), m.skin, [-.135 + i * .09, -.155, .135], [-2.1, 0, 0], Hn); } mesh(superE(.052, .11, .055, 3), m.skin, [-s * .19, -.04, .10], [-1.0, 0, s * .4], Hn); return { S, E, Hn };
  };
  const P0 = o, R = arm(-1, o.armR, o.elbowR, o.twR), L = arm(1, o.armL, o.elbowL, o.twL);
  if (o.paddle !== false) { const p = paddle(); p.scale.setScalar(o.pscale ?? .86); p.rotation.order = 'YXZ'; p.rotation.set(PI / 2 + (o.prot ?? 0), o.lean2 ?? 0, 0); p.position.set(0, -.10, .05); R.Hn.add(p); g.userData.paddle = p; }
  const Ls = [];
  // pernas
  const leg = (s, a = 0, k = 0) => { const S = grp([s * .39, .02, 0], hips, [a, 0, 0]); mesh(superE(.33, .56, .36, 4), m.pants, [0, -.42, 0], [0, 0, 0], S); const K = grp([0, -.92, 0], S, [k, 0, 0]); Ls.push([S, K]); mesh(superE(.315, .50, .345, 4), m.pants, [0, -.30, 0], [0, 0, 0], K); mesh(superE(.345, .30, .385, 4), m.boot, [0, -.68, .01], [0, 0, 0], K); mesh(superE(.35, .20, .50, 3.6), m.boot, [0, -.86, .14], [0, 0, 0], K); mesh(superE(.375, .075, .54, 5), m.sole, [0, -1.005, .14], [0, 0, 0], K); };
  leg(-1, ...(o.legR ?? [])); leg(1, ...(o.legL ?? [])); const pose = (q = {}) => { const v = k => q[k] ?? P0[k]; R.S.rotation.set(...(v('armR') ?? [0, 0, -.1])); R.E.rotation.set(v('elbowR') ?? -.25, 0, v('twR') ?? 0); L.S.rotation.set(...(v('armL') ?? [0, 0, .1])); L.E.rotation.set(v('elbowL') ?? -.25, 0, v('twL') ?? 0); H.rotation.set(...(v('head') ?? [0, 0, 0])); hips.rotation.set(v('lean') ?? 0, 0, v('tilt') ?? 0); hips.position.y = 1.98 + (v('y') ?? 0); chest.rotation.y = v('twist') ?? 0; if (g.userData.paddle) g.userData.paddle.rotation.set(PI / 2 + (v('prot') ?? 0), v('lean2') ?? 0, 0); [v('legR'), v('legL')].forEach((l, i) => { if (l) { Ls[i][0].rotation.x = l[0]; Ls[i][1].rotation.x = l[1]; } }); };
  Object.assign(g.userData, { head: H, pose, vento, rosto, apito: x => { boca.visible = x === 'boca'; peito.visible = x === 'peito'; }, api }); return g;
}
