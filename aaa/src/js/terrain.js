/* terrain.js - Map Editor terrain: hills, mountains, lakes, ocean, sky presets.
   MAP_EDITS[id].terr = { h: [[x, z, radius, height, kind]], sea: 0|1, sky: 'key', snow: 0|1 }   kind: 0 hill, 1 mountain, 2 lake (height = depth)
   terrY(x, z) is the ground height. Walking, mobs, props and effects all follow it (it feeds floorHeightAt in mapedit.js). */
var TERR = { on: false, h: [], sea: false, water: false, sky: null, snow: false, snowY: 99, sc: [0, 0], sr: 0, pt: [9.5, 9.5], R: 200, wl: -0.55, swim: -2.0 };      // swim = feet height when floating in deep water (neck at the surface)
var SKYD = null, SKYT = { t: 0, aur: [], stars: null };
function terrSS(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
function terrSetup(m, ed) {
  var t = (ed && ed.terr) || null, hs = (t && t.h) || [];
  TERR.h = hs.filter(function (q) { return q && q.length >= 5 && q[2] > 0.5; });
  TERR.sea = !!(t && t.sea != null ? t.sea : m.sea); TERR.sky = (t && t.sky != null) ? t.sky : (m.sky || null); if (TERR.sky === 'theme' || TERR.sky === '') TERR.sky = null;
  TERR.snow = !!(t && t.snow); TERR.R = m.R; TERR.sr = m.safeR || 0; TERR.sc = (ed && ed.safeC) ? [ed.safeC[0], ed.safeC[1]] : [0, 0]; TERR.pt = m.portalAt || [9.5, 9.5];
  var lake = TERR.h.some(function (q) { return q[4] === 2; }); TERR.water = TERR.sea || lake; TERR.on = !!(TERR.h.length || TERR.sea);
  var mx = 0; TERR.h.forEach(function (q) { if (q[4] === 1 && q[3] > mx) mx = q[3]; }); TERR.snowY = mx * 0.62;
  if (m.arena || m.moba || m.gw) { TERR.on = false; TERR.h = []; TERR.sea = false; TERR.water = false; }
}
function terrRaw(x, z) {
  var y = 0, hs = TERR.h;
  for (var i = 0; i < hs.length; i++) {
    var q = hs[i], dx = x - q[0], dz = z - q[1], r = q[2], d2 = dx * dx + dz * dz;
    if (d2 >= r * r) continue;
    var t = Math.sqrt(d2) / r, k = q[4];
    if (k === 1) { var tt = Math.max(0, (t - 0.12) / 0.88), f = Math.pow(1 - tt, 1.7); y += q[3] * f * (1 + 0.16 * (Math.sin(x * 0.33 + z * 0.19) + Math.sin(z * 0.27 - x * 0.15)) * terrSS(0.12, 0.55, t)); }   // mountain: flat summit (12% of the radius) you can walk on
    else if (k === 2) { var u = 1 - t * t; y -= q[3] * u * u; }
    else y += q[3] * terrSS(1, 0.42, t);   // hill: flat top (42% of the radius), smooth slope down
  }
  return y;
}
function terrMask(x, z) {
  var m = 1, d;
  if (TERR.sr > 0) { d = Math.hypot(x - TERR.sc[0], z - TERR.sc[1]); m *= terrSS(TERR.sr + 1, TERR.sr + 15, d); }
  d = Math.hypot(x - TERR.pt[0], z - TERR.pt[1]); m *= terrSS(5, 13, d);
  return m;
}
function terrVis(x, z) {          // the surface that is drawn (lake beds and the sea floor go deep)
  var y = terrRaw(x, z) * terrMask(x, z);
  if (TERR.sea) { var s = terrSS(TERR.R - 20, TERR.R + 8, Math.hypot(x, z)); y = y * (1 - s) - 6 * s; }
  return y;
}
function terrY(x, z) {            // the surface you walk on: wading depth is limited, so you never sink out of sight
  if (!TERR.on) return 0;
  var y = terrVis(x, z); return y < TERR.swim ? TERR.swim : y;
}
/* ---- ground circles (auras, skill rings) hug the hills: each vertex of a flat ring is lifted/lowered to the terrain height under it ---- */
function groundFit(m, lift) {
  var pa = m.geometry && m.geometry.attributes && m.geometry.attributes.position; if (!pa) return;
  var b = m.userData.gcB, i, n = pa.count;
  if (!b) { b = m.userData.gcB = new Float32Array(n * 2); for (i = 0; i < n; i++) { b[i * 2] = pa.getX(i); b[i * 2 + 1] = pa.getY(i); } m.frustumCulled = false; }
  m.updateMatrixWorld(true);
  var e = m.matrixWorld.elements, ky = e[9]; if (Math.abs(ky) < 1e-4) return;
  for (i = 0; i < n; i++) {
    var lx = b[i * 2], ly = b[i * 2 + 1], wx = e[0] * lx + e[4] * ly + e[12], wz = e[2] * lx + e[6] * ly + e[14], wy0 = e[1] * lx + e[5] * ly + e[13];
    pa.setZ(i, (terrY(wx, wz) + lift - wy0) / ky);
  }
  pa.needsUpdate = true;
}
function groundList(root) {          // flat rings / discs close to the ground inside root
  var out = []; root.updateMatrixWorld(true);
  root.traverse(function (o) {
    if (!o.isMesh || !o.geometry || (o.geometry.type !== 'RingGeometry' && o.geometry.type !== 'CircleGeometry')) return;
    var e = o.matrixWorld.elements, len = Math.hypot(e[8], e[9], e[10]) || 1;
    if (Math.abs(e[9]) / len < 0.9) return;
    if (e[13] - terrY(e[12], e[14]) > 1.3) return;
    out.push(o);
  });
  return out;
}
function groundFitAll(list, lift) { for (var i = 0; i < list.length; i++) groundFit(list[i], lift); }
function terrBuild(m, g) {
  if (!TERR.on) return;
  var R = m.R, x0, x1, z0, z1;
  if (TERR.sea) { x0 = z0 = -R - 44; x1 = z1 = R + 44; }
  else {
    x0 = z0 = 1e9; x1 = z1 = -1e9;
    TERR.h.forEach(function (q) { x0 = Math.min(x0, q[0] - q[2] - 2); x1 = Math.max(x1, q[0] + q[2] + 2); z0 = Math.min(z0, q[1] - q[2] - 2); z1 = Math.max(z1, q[1] + q[2] + 2); });
  }
  x0 = Math.max(x0, -R - 44); x1 = Math.min(x1, R + 44); z0 = Math.max(z0, -R - 44); z1 = Math.min(z1, R + 44); if (x1 - x0 < 4 || z1 - z0 < 4) return;
  var cell = Math.max(1.6, Math.max(x1 - x0, z1 - z0) / 220), nx = Math.max(2, Math.ceil((x1 - x0) / cell)), nz = Math.max(2, Math.ceil((z1 - z0) / cell)), n = (nx + 1) * (nz + 1);
  var gh = String((m.theme && m.theme.ground) || '#668866'), gr = [parseInt(gh.slice(1, 3), 16) / 255 || 0.4, parseInt(gh.slice(3, 5), 16) / 255 || 0.5, parseInt(gh.slice(5, 7), 16) / 255 || 0.4];
  function mulTo(tg) { return [Math.min(2.4, tg[0] / Math.max(0.08, gr[0])), Math.min(2.4, tg[1] / Math.max(0.08, gr[1])), Math.min(2.4, tg[2] / Math.max(0.08, gr[2]))]; }
  var RK = { rk: mulTo([0.5, 0.48, 0.46]), sn: mulTo([0.96, 0.98, 1.0]) };
  var pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), col = new Float32Array(n * 3), idx = new Uint32Array(nx * nz * 6), size = R * 2 + 600, i = 0, j, k = 0;
  for (j = 0; j <= nz; j++) for (i = 0; i <= nx; i++) {
    var x = x0 + (x1 - x0) * i / nx, z = z0 + (z1 - z0) * j / nz, y = terrVis(x, z), p = (j * (nx + 1) + i);
    pos[p * 3] = x; pos[p * 3 + 1] = y; pos[p * 3 + 2] = z; uv[p * 2] = x / size + 0.5; uv[p * 2 + 1] = 0.5 - z / size;
    var r = 1, gc = 1, b = 1;
    if (TERR.snow && y > TERR.snowY) { var s1 = terrSS(TERR.snowY, TERR.snowY + 3, y); r += (RK.sn[0] - 1) * s1; gc += (RK.sn[1] - 1) * s1; b += (RK.sn[2] - 1) * s1; }
    else if (y > 2.5) { var rk = terrSS(2.5, 13, y); r += (RK.rk[0] - 1) * rk; gc += (RK.rk[1] - 1) * rk; b += (RK.rk[2] - 1) * rk; }
    if (y < 0.25) { var wt = terrSS(0.25, -5, y); r *= 1 - wt * 0.7; gc *= 1 - wt * 0.62; b *= 1 - wt * 0.45; }
    col[p * 3] = Math.min(2.4, r); col[p * 3 + 1] = Math.min(2.4, gc); col[p * 3 + 2] = Math.min(2.4, b);
  }
  for (j = 0, k = 0; j < nz; j++) for (i = 0; i < nx; i++) {
    var a = j * (nx + 1) + i, b2 = a + 1, c = a + nx + 1, d = c + 1;
    idx[k++] = a; idx[k++] = c; idx[k++] = b2; idx[k++] = b2; idx[k++] = c; idx[k++] = d;
  }
  var geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setIndex(new THREE.BufferAttribute(idx, 1)); geo.computeVertexNormals();
  var mat = new THREE.MeshStandardMaterial({ map: groundTexture(m), roughness: 1, vertexColors: true }), mesh = new THREE.Mesh(geo, mat); mesh.receiveShadow = true; mesh.frustumCulled = false; g.add(mesh);
}
function terrWater(m, g) {
  if (!TERR.water) return;
  var size = m.R * 2 + 600, cv = document.createElement('canvas'); cv.width = cv.height = 128; var c = cv.getContext('2d');
  c.fillStyle = '#2f86d6'; c.fillRect(0, 0, 128, 128);
  for (var i = 0; i < 90; i++) { c.fillStyle = 'rgba(255,255,255,' + (0.05 + Math.random() * 0.12) + ')'; var x = Math.random() * 128, y = Math.random() * 128; c.fillRect(x, y, 6 + Math.random() * 16, 1.5); c.fillRect((x + 128) % 128, y, 4, 1); }
  for (var j = 0; j < 40; j++) { c.fillStyle = 'rgba(10,50,120,' + (0.06 + Math.random() * 0.1) + ')'; c.fillRect(Math.random() * 128, Math.random() * 128, 5 + Math.random() * 12, 2); }
  var tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(size / 14, size / 14);
  var mat = new THREE.MeshStandardMaterial({ map: tex, color: 0xffffff, transparent: true, opacity: 0.82, roughness: 0.22, metalness: 0.15 });
  var w = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat); w.rotation.x = -Math.PI / 2; w.position.y = TERR.wl; w.renderOrder = 1; g.add(w);
  SKYT.water = w; SKYT.wtex = tex;
}
/* ------------------------------ sky presets ------------------------------ */
var SKY_PRESETS = {
  day:    { n: '☀ Clear day',       top: 0x2f7fe0, hor: 0xbfe0ff, sun: [0.55, 0.55, 0xfff4c8, 9], hemi: [0xdfefff, 0x5a7a4a, 0.85], sunL: 0xfff2d0, cloud: 0xffffff },
  cloudy: { n: '☁ Overcast',        top: 0x8a98aa, hor: 0xcfd6de, hemi: [0xe4e8ee, 0x6a727c, 0.8], sunL: 0xdfe4ea, cloud: 0xe8ecf0 },
  sunset: { n: '🌇 Sunset',         top: 0x3a3f8f, mid: 0xd9617a, hor: 0xffb060, sun: [0.12, 0.15, 0xffd27a, 12], hemi: [0xffc8a0, 0x4a3a50, 0.75], sunL: 0xffa860, cloud: 0xffb890 },
  dawn:   { n: '🌅 Dawn',           top: 0x6a8fd8, mid: 0xf0a8c0, hor: 0xffe0b0, sun: [0.1, 0.1, 0xfff0c0, 10], hemi: [0xffe6d0, 0x5a5a6a, 0.8], sunL: 0xffd8b0, cloud: 0xffd8d0 },
  night:  { n: '🌙 Starry night',   top: 0x050818, hor: 0x1a2250, moon: [0.4, 0.5, 0xeef2ff, 7], stars: 1, hemi: [0x7a82d0, 0x181c3a, 0.55], sunL: 0x8a94ff, cloud: 0x3a4272 },
  aurora: { n: '🌌 Aurora night',   top: 0x030a18, hor: 0x123a4a, moon: [0.75, 0.35, 0xe8f4ff, 5], stars: 1, aurora: 1, hemi: [0x70c8c0, 0x102a30, 0.6], sunL: 0x70e0c0, cloud: 0x2a5a66 },
  storm:  { n: '⛈ Storm',           top: 0x1a1f26, hor: 0x58626e, hemi: [0x9aa4b0, 0x2a3036, 0.55], sunL: 0x8a929c, cloud: 0x3a4048 }
};
function terrSky(m, g) {
  var P0 = TERR.sky && SKY_PRESETS[TERR.sky]; SKYD = null; SKYT.aur = []; SKYT.stars = null; if (!P0) return;
  function rgb(h) { return [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255]; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  var seg = 24, rings = 14, R = 110, n = (seg + 1) * (rings + 1), pos = new Float32Array(n * 3), col = new Float32Array(n * 3), idx = [], top = rgb(P0.top), hor = rgb(P0.hor), mid = rgb(P0.mid != null ? P0.mid : P0.hor), i, j;
  for (j = 0; j <= rings; j++) { var el = (j / rings) * (Math.PI / 2 + 0.25) - 0.25, y = Math.sin(el), rr = Math.cos(el);        // from just below the horizon up to the zenith
    var t = Math.max(0, y), cc; if (t < 0.38) cc = mix(hor, mid, t / 0.38); else cc = mix(mid, top, Math.pow((t - 0.38) / 0.62, 0.8));
    for (i = 0; i <= seg; i++) { var a = i / seg * Math.PI * 2, p = j * (seg + 1) + i; pos[p * 3] = Math.cos(a) * rr * R; pos[p * 3 + 1] = y * R; pos[p * 3 + 2] = Math.sin(a) * rr * R; col[p * 3] = cc[0]; col[p * 3 + 1] = cc[1]; col[p * 3 + 2] = cc[2]; } }
  for (j = 0; j < rings; j++) for (i = 0; i < seg; i++) { var a0 = j * (seg + 1) + i, b0 = a0 + 1, c0 = a0 + seg + 1, d0 = c0 + 1; idx.push(a0, b0, c0, b0, d0, c0); }
  var geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setIndex(idx);
  var dome = new THREE.Group(), body = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false, depthWrite: false })); body.renderOrder = -10; body.frustumCulled = false; dome.add(body);
  function orb(def, glow) {
    var dx = Math.cos(def[0] * 3.14) * 0.9, dy = Math.max(0.05, def[1]), dz = Math.sin(def[0] * 3.14) * 0.9, dl = Math.sqrt(dx * dx + dy * dy + dz * dz) / (R * 0.92), d = { x: dx / dl, y: dy / dl, z: dz / dl };
    var o = new THREE.Mesh(new THREE.SphereGeometry(def[3], 14, 10), new THREE.MeshBasicMaterial({ color: def[2], fog: false, depthWrite: false })); o.position.set(d.x, d.y, d.z); o.renderOrder = -9; o.frustumCulled = false; dome.add(o);
    var h = new THREE.Mesh(new THREE.SphereGeometry(def[3] * 2.1, 14, 10), new THREE.MeshBasicMaterial({ color: def[2], fog: false, transparent: true, opacity: glow, depthWrite: false })); h.position.set(d.x, d.y, d.z); h.renderOrder = -9; h.frustumCulled = false; dome.add(h);
  }
  if (P0.sun) orb(P0.sun, 0.22); if (P0.moon) orb(P0.moon, 0.14);
  if (P0.stars) {
    var N = 420, sp = new Float32Array(N * 3);
    for (i = 0; i < N; i++) { var az = Math.random() * 6.2832, el2 = Math.asin(0.08 + Math.random() * 0.92), r2 = R * 0.96; sp[i * 3] = Math.cos(az) * Math.cos(el2) * r2; sp[i * 3 + 1] = Math.sin(el2) * r2; sp[i * 3 + 2] = Math.sin(az) * Math.cos(el2) * r2; }
    var sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    var st = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.7, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.9, depthWrite: false })); st.renderOrder = -9; st.frustumCulled = false; dome.add(st); SKYT.stars = st;
  }
  if (P0.aurora) {
    [[0x34ffb0, 0.5], [0x6a7aff, 0.38], [0x36ffe0, 0.3]].forEach(function (ad, q) {
      var W = 120, H = 26, sx = 28, rib = new THREE.PlaneGeometry(W, H, sx, 1), ps = rib.attributes && rib.attributes.position;
      if (ps) for (var v = 0; v < ps.count; v++) { var vx = ps.getX(v), vy = ps.getY(v); ps.setXYZ(v, vx, vy + 30 + q * 7 + Math.sin(vx * 0.12 + q) * 6, -70 - Math.cos(vx / W * 2) * 20); }
      var rm = new THREE.Mesh(rib, new THREE.MeshBasicMaterial({ color: ad[0], transparent: true, opacity: ad[1], side: THREE.DoubleSide, fog: false, depthWrite: false, blending: THREE.AdditiveBlending })); rm.renderOrder = -8; rm.frustumCulled = false; rm.rotation.y = q * 0.6 - 0.5; dome.add(rm); SKYT.aur.push({ m: rm, base: ad[1], ph: q * 1.7 });
    });
  }
  dome.frustumCulled = false; g.add(dome); SKYD = dome;
  scene.background = new THREE.Color(P0.hor); if (scene.fog) scene.fog.color.setHex(P0.hor);
  hemi.color.setHex(P0.hemi[0]); hemi.groundColor.setHex(P0.hemi[1]); hemi.intensity = P0.hemi[2]; sun.color.setHex(P0.sunL);
  try { clouds.forEach(function (cg) { cg.children.forEach(function (s) { if (s.material && s.material.color) s.material.color.setHex(P0.cloud); }); }); } catch (e) {}
}
function terrEnv(m, g) {            // called at the end of buildEnvironment
  SKYD = null; SKYT.water = null; SKYT.wtex = null;
  try {
    if (TERR.on) {
      var base = g.children.filter(function (o) { return o.geometry && o.geometry.type === 'PlaneGeometry' && o.material && o.material.map; })[0];
      if (base) base.position.y = TERR.sea ? -6.05 : -0.06;
      terrBuild(m, g);
    }
    terrWater(m, g); terrSky(m, g);
  } catch (e) { try { console.error('terrain', e); } catch (x) {} }
}
function terrTick(dt) {
  if (SKYD) SKYD.position.set(camera.position.x, camera.position.y, camera.position.z);
  SKYT.t += dt;
  if (SKYT.wtex && SKYT.wtex.offset) { SKYT.wtex.offset.x = SKYT.t * 0.012; SKYT.wtex.offset.y = Math.sin(SKYT.t * 0.2) * 0.02 + SKYT.t * 0.006; }
  if (SKYT.water) SKYT.water.position.y = TERR.wl + Math.sin(SKYT.t * 0.9) * 0.05;
  if (SKYT.aur.length) SKYT.aur.forEach(function (a) { a.m.material.opacity = a.base * (0.55 + 0.45 * Math.sin(SKYT.t * 0.6 + a.ph)); a.m.position.y = Math.sin(SKYT.t * 0.35 + a.ph) * 2.5; });
  if (SKYT.stars) SKYT.stars.material.opacity = 0.75 + 0.2 * Math.sin(SKYT.t * 1.7);
}
