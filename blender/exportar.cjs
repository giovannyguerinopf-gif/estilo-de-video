// uso: node blender/exportar.cjs <pasta> "846,900"  -> um .glb por quadro do filme, para o Blender
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), p = require('path');
const [dir, lista] = process.argv.slice(2), raiz = p.join(__dirname, '..'); fs.mkdirSync(dir, { recursive: true });
const Q = lista.split(',').flatMap(x => { const [a, b] = x.split('-').map(Number), o = []; for (let i = a; i <= (b ?? a); i++) o.push(i); return o; }), tp = { '.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2' };
const sv = http.createServer((q, a) => {
  if (q.method === 'POST') { q.pipe(fs.createWriteStream(p.join(dir, p.basename(q.url.split('?')[0])), { flags: q.url.endsWith('?0') ? 'w' : 'a' })).on('finish', () => a.end()); return; }
  const f = p.join(raiz, decodeURIComponent(q.url.split('?')[0])); a.setHeader('content-type', tp[p.extname(f)] ?? 'application/octet-stream'); fs.createReadStream(f).on('error', () => { a.statusCode = 404; a.end(); }).pipe(a);
}).listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), g = await b.newPage({ viewport: { width: 270, height: 480 } });
  g.on('pageerror', e => console.log('ERRO', e.message)); g.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 200)));
  await g.goto(`http://127.0.0.1:${sv.address().port}/filme.html?sh=512`); await g.waitForFunction('window.pronto', null, { timeout: 60000 });
  for (const f of Q) {
    const r = await g.evaluate(async f => {
      await quadro(f); const { S, cam, T } = cena3d(), { GLTFExporter } = await import('three/addons/exporters/GLTFExporter.js'), R = new T.Scene(), luz = []; S.updateMatrixWorld(true); const mats = new Map(); let n = 0, tri = 0;
      const dono = o => { for (let q = o; q; q = q.parent) { if (q.userData.pes) return 'pato'; if (q.userData.olhos) return 'ganso'; if (q.userData.apito) return 'otis'; } return 'mundo'; };
      const idp = new Map();
      S.traverse(o => {
        if (o.isLight) { luz.push({ tipo: o.type, cor: o.color.toArray(), chao: o.groundColor?.toArray(), i: o.intensity, p: o.getWorldPosition(new T.Vector3()).toArray(), alvo: o.target?.getWorldPosition(new T.Vector3()).toArray() }); return; }
        if (!o.isMesh || !o.visible || Array.isArray(o.material)) return; for (let q = o.parent; q; q = q.parent) if (!q.visible) return; const m0 = o.material; if (m0.isShaderMaterial || m0.blending === T.AdditiveBlending) return;
        const d = dono(o); let geo = o.geometry, vc = !!geo.attributes.color; if (o.isInstancedMesh) { if (d === 'pato') return; const G = geo.index ? geo.toNonIndexed() : geo, k = G.attributes.position.count, P = [], U = [], C = [], NN = [], v = new T.Vector3(), M4 = new T.Matrix4(), N3 = new T.Matrix3(), c = new T.Color(1, 1, 1);
          for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M4); if (Math.abs(M4.determinant()) < 1e-10) continue; N3.getNormalMatrix(M4); if (o.instanceColor) o.getColorAt(i, c); for (let j = 0; j < k; j++) { v.fromBufferAttribute(G.attributes.position, j).applyMatrix4(M4); P.push(v.x, v.y, v.z); v.fromBufferAttribute(G.attributes.normal, j).applyMatrix3(N3).normalize(); NN.push(v.x, v.y, v.z); if (G.attributes.uv) U.push(G.attributes.uv.getX(j), G.attributes.uv.getY(j)); C.push(c.r, c.g, c.b); } }
          if (!P.length) return; geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(NN, 3)); if (U.length) geo.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); geo.setAttribute('color', new T.Float32BufferAttribute(C, 3)); vc = true; }
        const key = m0.uuid + vc + d; let m = mats.get(key); if (!m) { m = m0.clone(); m.vertexColors = vc; m.name = `${d}_${mats.size}${vc ? '_cor' : ''}_${m0.color.getHexString()}`; mats.set(key, m); }
        const q = new T.Mesh(geo, m); q.matrixAutoUpdate = false; q.matrix.copy(o.matrixWorld); q.matrix.decompose(q.position, q.quaternion, q.scale); q.name = `${d}_${String(n++).padStart(4, '0')}`; tri += (geo.index?.count ?? geo.attributes.position.count) / 3; R.add(q);
      });
      const buf = await new GLTFExporter().parseAsync(R, { binary: true, onlyVisible: false, maxTextureSize: 1024 }); for (let i = 0; i < buf.byteLength; i += 4e6) await fetch(`/q${f}.glb?${i}`, { method: 'POST', body: buf.slice(i, i + 4e6) });
      const cw = cam.matrixWorld.toArray(); await fetch(`/q${f}.json?0`, { method: 'POST', body: JSON.stringify({ cam: cw, fov: cam.fov, luz, fog: S.fog && { cor: S.fog.color.toArray(), d: S.fog.density, near: S.fog.near, far: S.fog.far } }) }); return [n, tri | 0, buf.byteLength / 1e6 | 0];
    }, f); console.log('quadro', f, 'peças', r[0], 'triângulos', r[1], r[2], 'MB');
  }
  await b.close(); sv.close();
});
