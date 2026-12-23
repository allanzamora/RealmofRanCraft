/* real_map.js - "Real World" map: roads, buildings, parks and water come from OpenStreetMap (© OpenStreetMap contributors, ODbL).
   Pick a place (preset / search / GPS) in World Map -> Real World -> 📍 Location. 1 game unit = 1 metre. Cars patrol the streets as mobs.
   If the OSM servers cannot be reached a made-up street grid is used so the map still works. */
var RW = { loc: { n: 'Rizal Park, Manila', lat: 14.5826, lon: 120.9787 }, tok: 0, roads: [], busy: false, msg: '' };
try { var _rl = JSON.parse(localStorage.getItem('rw_loc') || 'null'); if (_rl && isFinite(_rl.lat) && isFinite(_rl.lon)) RW.loc = _rl; } catch (e) {}
var RW_PRESETS = [
  ['Rizal Park, Manila', 14.5826, 120.9787], ['Bonifacio Global City, Taguig', 14.5505, 121.0450], ['Makati Ayala Avenue', 14.5547, 121.0244], ['Cebu IT Park', 10.3277, 123.9058],
  ['Davao City Hall', 7.0644, 125.6089], ['Shibuya Crossing, Tokyo', 35.6595, 139.7005], ['Times Square, New York', 40.7580, -73.9855], ['Champs-Élysées, Paris', 48.8698, 2.3078],
  ['Piccadilly Circus, London', 51.5100, -0.1347], ['Marina Bay, Singapore', 1.2838, 103.8591], ['Sydney Opera House', -33.8568, 151.2153]
];
var RW_R = 460;
function rwSaveLoc() { try { localStorage.setItem('rw_loc', JSON.stringify(RW.loc)); } catch (e) {} }

(function () {
  var E3 = function (key, name, lvl, role, scale, col, cabin, speed) {
    E(key, name, lvl, role, scale, W('dagger', 0x888888), {}, { hpMul: 3 });
    var T = ENEMY_TYPES[key]; T.beast = { k: 'car', c1: col, c2: cabin, eye: 0xfff2a0, glow: 1 }; T.speed = speed; T.aggro = 16; T.rw = true; T.goldOnly = false; T.pieceDrop = 0.005; T.scrollDrop = 0.10;      // car mobs: 10% random Skill Scroll
  };
  E3('rw_taxi', 'Rogue Taxi', 140, 'f', 1.15, 0xf0c020, 0x9ad0e8, 5.6);
  E3('rw_sedan', 'Runaway Sedan', 145, 'm', 1.2, 0xc83a3a, 0xa8c8e0, 5.0);
  E3('rw_truck', 'Road Hog Truck', 150, 'b', 1.7, 0x3a6a9a, 0xb0c4d8, 4.2);
  function P3(key, name, lvl, role, scale, weapon, look, beast) {       // non-car street mobs
    E(key, name, lvl, role, scale, weapon, look || {}, { hpMul: 3 });
    var T = ENEMY_TYPES[key]; if (beast) T.beast = beast; T.aggro = 16; T.rw = true; T.goldOnly = false; T.pieceDrop = 0.005;      // 0.5% Costume Piece
  }
  P3('rw_thug', 'Street Brawler', 125, 'b', 1.25, W('axe', 0x555560), { skin: 0xc89a78, shirt: 0x3a3a46, pants: 0x1e2230, hair: 0x1a1a1a, cape: null, eye: 0xff6a3a, eyeGlow: true });
  P3('rw_stray', 'Alley Stray', 130, 'f', 1.5, W('dagger', 0x888888), null, { k: 'wolf', c1: 0x6a5a48, c2: 0xd8c8a8, eye: 0xffcc44, glow: 1 });
  P3('rw_gargoyle', 'Skyline Gargoyle', 135, 'm', 1.6, W('dagger', 0x888888), null, { k: 'golem', c1: 0x6a7480, c2: 0xb8c4d0, eye: 0x66e0ff, glow: 1 });
  MAPS.push({ id: 'realworld', name: 'Real World (OpenStreetMap)', min: 100, R: RW_R, safeR: 14, tier: 9, hub: false, real: true, noBoss: true, noEdge: true, enemies: ['rw_thug', 'rw_taxi', 'rw_stray', 'rw_sedan', 'rw_gargoyle', 'rw_truck'], weather: null,
    theme: { sky: 0x9cc8ee, fog: [70, 260], hemi: [0xffffff, 0x7a8470, 0.95], sun: 0xfff2d8, ground: '#8c9484', speck: ['#848c7c', '#96a08c', '#7c8474'], mount: 0x7a8a9a, cloud: 0xffffff },
    build: function (g, m) { rwStart(g, m); } });
})();

/* ---------- data ---------- */
function rwProj(lat, lon) { var la = RW.loc.lat * Math.PI / 180; return [(lon - RW.loc.lon) * 111320 * Math.cos(la), -(lat - RW.loc.lat) * 110540]; }
function rwFetch(url, opt, ms) {          // resolves with parsed JSON; rejects with a readable reason (HTTP code / what the server said)
  return new Promise(function (res, rej) {
    var ac = typeof AbortController !== 'undefined' ? new AbortController() : null, tm = setTimeout(function () { if (ac) ac.abort(); rej(new Error('timeout')); }, ms || 20000);
    fetch(url, Object.assign({ signal: ac && ac.signal }, opt || {})).then(function (r) { return r.text().then(function (t) { return [r, t]; }); }).then(function (a) {
      clearTimeout(tm); var r = a[0], t = a[1];
      try { res(JSON.parse(t)); } catch (e) { var m = t.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 90); rej(new Error('HTTP ' + r.status + ' ' + (m || 'non-JSON reply'))); }
    }, function (e) { clearTimeout(tm); rej(new Error((e && e.message) || 'network error')); });
  });
}
var RW_EP = ['https://overpass.openstreetmap.fr/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter'];
function rwQuery(kind) {
  var l = RW.loc, at = function (r) { return '(around:' + r + ',' + l.lat + ',' + l.lon + ')'; };
  if (kind === 'b') return '[out:json][timeout:40];way["building"]' + at(RW_R + 20) + ';out geom 9000;';
  return '[out:json][timeout:30];(way["highway"]' + at(RW_R + 40) + ';way["natural"="water"]' + at(RW_R + 40) + ';way["leisure"~"park|garden|pitch"]' + at(RW_R + 40) + ';node["natural"="tree"]' + at(RW_R) + ';node["highway"="traffic_signals"]' + at(RW_R) + ';);out geom 6000;';
}
function rwOverpass(kind, cb) {          // kind 'r' = roads/parks/water/trees (small), 'b' = buildings (big). cb(data | null, error text)
  var l = RW.loc, key = 'rwd4:' + kind + l.lat.toFixed(4) + ',' + l.lon.toFixed(4), q = rwQuery(kind), i = 0, err = '';
  try { var c = localStorage.getItem(key); if (c) { cb(JSON.parse(c)); return; } } catch (e) {}
  (function next() {
    if (i >= RW_EP.length) { cb(null, err); return; }
    var ep = RW_EP[i++], host = ep.split('/')[2];
    rwFetch(ep, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }, 45000).then(function (j) {
      if (!j || !j.elements) { err += host + ': ' + ((j && j.remark) || 'empty reply').toString().slice(0, 80) + '; '; next(); return; }
      var out = rwSlim(j.elements); try { localStorage.setItem(key, JSON.stringify(out)); } catch (e) {} cb(out);
    }, function (e) { err += host + ': ' + e.message + '; '; next(); });
  })();
}
function rwSlim(els) {       // keep only what is needed, already projected to game metres
  var o = { roads: [], bld: [], park: [], water: [], trees: [], tl: [] };
  els.forEach(function (e) {
    var t = e.tags || {};
    if (e.type === 'node') { if (e.lat != null) { var p = rwProj(e.lat, e.lon), pp = [+p[0].toFixed(1), +p[1].toFixed(1)]; if (t.highway === 'traffic_signals') o.tl.push(pp); else o.trees.push(pp); } return; }
    if (!e.geometry || e.geometry.length < 2) return;
    var pts = e.geometry.map(function (n) { var p = rwProj(n.lat, n.lon); return [+p[0].toFixed(1), +p[1].toFixed(1)]; });
    if (t.highway) { if (t.highway === 'steps' || t.highway === 'proposed' || t.highway === 'construction') return; o.roads.push({ h: t.highway, p: pts, nm: t.name || t['name:en'] || '' }); }
    else if (t.building) { var hh = parseFloat(t.height) || (parseFloat(t['building:levels']) || 0) * 3.2 || 0; o.bld.push({ h: Math.min(70, hh), p: pts, nm: t.name || t['name:en'] || '' }); }
    else if (t.natural === 'water') o.water.push(pts);
    else if (t.leisure) o.park.push(pts);
  });
  return o;
}
function rwFake() {          // offline fallback: simple street grid with blocks
  var o = { roads: [], bld: [], park: [], water: [], trees: [], tl: [], fake: true }, i, j, S = 64;
  for (i = -5; i <= 5; i++) { o.roads.push({ h: Math.abs(i) % 2 ? 'residential' : 'secondary', p: [[i * S, -340], [i * S, 340]], nm: 'Sample Street ' + (i + 6) }); o.roads.push({ h: Math.abs(i) % 2 ? 'residential' : 'secondary', p: [[-340, i * S], [340, i * S]], nm: 'Sample Avenue ' + (i + 6) }); }
  for (i = -4; i <= 4; i += 2) for (j = -4; j <= 4; j += 2) o.tl.push([i * S, j * S]);
  for (i = -5; i < 5; i++) for (j = -5; j < 5; j++) {
    var x0 = i * S + 8, x1 = (i + 1) * S - 8, z0 = j * S + 8, z1 = (j + 1) * S - 8;
    if ((i + j) % 4 === 0) { o.park.push([[x0, z0], [x1, z0], [x1, z1], [x0, z1], [x0, z0]]); for (var t = 0; t < 5; t++) o.trees.push([rand(x0 + 4, x1 - 4), rand(z0 + 4, z1 - 4)]); continue; }
    var mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
    [[x0, z0, mx - 2, mz - 2], [mx + 2, z0, x1, mz - 2], [x0, mz + 2, mx - 2, z1], [mx + 2, mz + 2, x1, z1]].forEach(function (b) { o.bld.push({ h: 5 + Math.random() * 16, p: [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]], [b[0], b[1]]] }); });
  }
  return o;
}

/* ---------- geometry ---------- */
var RW_W = { motorway: 11, trunk: 10, primary: 9, secondary: 8, tertiary: 7, residential: 5.6, unclassified: 5.6, living_street: 4.6, service: 3.6, track: 3, footway: 1.8, path: 1.6, pedestrian: 4, cycleway: 2, corridor: 1.5 };
function rwPush(arr, a, b, c) { arr.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); }
function rwMesh(g, pos, col, y, extra) {
  if (!pos.length) return null; var geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); geo.computeVertexNormals();
  var m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial(Object.assign({ color: col, roughness: 1, side: THREE.DoubleSide }, extra || {}))); m.position.y = y || 0; m.receiveShadow = true; g.add(m); return m;
}
var RW_WT = null;
function rwWinTex() {          // one window cell (3.2 m x 3.2 m): wall colour comes from the vertex colour, so the cell is white with a glass pane
  if (RW_WT) return RW_WT; var cv = document.createElement('canvas'); cv.width = cv.height = 64; var x = cv.getContext('2d');
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, 64, 64);
  x.fillStyle = '#6d6d72'; x.fillRect(11, 9, 42, 36);                       // frame
  var gr = x.createLinearGradient(0, 11, 0, 43); gr.addColorStop(0, '#9fd2f2'); gr.addColorStop(0.55, '#3f6a96'); gr.addColorStop(1, '#27425f'); x.fillStyle = gr; x.fillRect(13, 11, 38, 32);
  x.fillStyle = '#6d6d72'; x.fillRect(31, 11, 2, 32); x.fillRect(13, 26, 38, 2);        // mullions
  x.fillStyle = 'rgba(255,255,255,0.35)'; x.beginPath(); x.moveTo(15, 11); x.lineTo(27, 11); x.lineTo(17, 26); x.lineTo(15, 26); x.fill();      // glass shine
  x.fillStyle = '#c9c9ce'; x.fillRect(9, 45, 46, 3);                         // sill
  RW_WT = new THREE.CanvasTexture(cv); RW_WT.wrapS = RW_WT.wrapT = THREE.RepeatWrapping; RW_WT.anisotropy = 4; return RW_WT;
}
function rwNameTex(txt, big) {      // text on a transparent canvas, returns {t: texture, a: aspect}
  var cv = document.createElement('canvas'), x = cv.getContext('2d'), fs = 56; x.font = 'bold ' + fs + 'px sans-serif'; var w = Math.min(1000, Math.ceil(x.measureText(txt).width) + 24); cv.width = w; cv.height = 84;
  x = cv.getContext('2d'); x.font = 'bold ' + fs + 'px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  if (big) { x.fillStyle = 'rgba(10,14,26,0.62)'; var r = 20; x.beginPath(); x.moveTo(r, 4); x.lineTo(w - r, 4); x.quadraticCurveTo(w - 2, 4, w - 2, r); x.lineTo(w - 2, 84 - r); x.quadraticCurveTo(w - 2, 80, w - r, 80); x.lineTo(r, 80); x.quadraticCurveTo(2, 80, 2, 84 - r); x.lineTo(2, r); x.quadraticCurveTo(2, 4, r, 4); x.fill(); x.fillStyle = '#ffffff'; }
  else { x.lineWidth = 9; x.strokeStyle = 'rgba(20,22,30,0.9)'; x.strokeText(txt, w / 2, 44, w - 14); x.fillStyle = '#ffffff'; }
  x.fillText(txt, w / 2, 44, w - 14); var t = new THREE.CanvasTexture(cv); t.minFilter = THREE.LinearFilter; return { t: t, a: w / 84 };
}
function rwRoadLabels(g, D) {      // real street names written on the road surface
  var items = [], seen = {}, W = { motorway: 6, trunk: 6, primary: 5, secondary: 4, tertiary: 3, residential: 2, unclassified: 2, living_street: 1, pedestrian: 1 };
  D.roads.forEach(function (r) {
    if (!r.nm || !W[r.h]) return; var p = r.p, acc = 0, next = 14;
    for (var j = 0; j + 1 < p.length; j++) {
      var a = p[j], b = p[j + 1], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (L < 1) continue;
      while (next <= acc + L) { var t = (next - acc) / L, x = a[0] + dx * t, z = a[1] + dz * t; next += 170; if (Math.hypot(x, z) > RW_R - 30 || Math.hypot(x, z) < 34 || L < 16) continue; items.push({ nm: r.nm, x: x, z: z, dx: dx / L, dz: dz / L, w: W[r.h], k: r.nm + Math.round(x / 90) + ',' + Math.round(z / 90) }); }
      acc += L; if (next < acc) next = acc + 14;
    }
  });
  items.sort(function (a, b) { return b.w - a.w || Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z); });
  var cache = {}, n = 0;
  items.forEach(function (it) {
    if (n >= 90 || seen[it.k]) return; seen[it.k] = 1; n++;
    var tx = cache[it.nm] || (cache[it.nm] = rwNameTex(it.nm, false)), hgt = it.w >= 4 ? 2.6 : 2.0, dx = it.dx, dz = it.dz; if (dx < 0) { dx = -dx; dz = -dz; }
    var len = Math.min(hgt * tx.a, 46), pm = new THREE.Mesh(new THREE.PlaneGeometry(len, len / tx.a), new THREE.MeshBasicMaterial({ map: tx.t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }));
    pm.rotation.x = -Math.PI / 2; var gp = new THREE.Group(); gp.add(pm); gp.position.set(it.x, 0.13, it.z); gp.rotation.y = -Math.atan2(dz, dx); g.add(gp);
  });
}
function rwPlaceLabels(g, list) {   // named buildings / places: floating name above the roof
  list.sort(function (a, b) { return Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z); });
  list.slice(0, 34).forEach(function (it) {
    var tx = rwNameTex(it.nm.slice(0, 28), true), sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx.t, transparent: true, depthWrite: false }));
    sp.scale.set(2.3 * tx.a, 2.3, 1); sp.position.set(it.x, it.h + 3.2, it.z); g.add(sp);
  });
}
function rwTrafficLights(g, D, segs) {
  var pts = [], seen = {}, i;
  (D.tl || []).forEach(function (t) { pts.push(t); });
  if (!D.fake) {       // also junctions of bigger roads (3+ different roads share a point)
    var jn = {}, major = { motorway: 1, trunk: 1, primary: 1, secondary: 1, tertiary: 1 };
    D.roads.forEach(function (r, ri) { if (!major[r.h]) return; r.p.forEach(function (q) { var k = Math.round(q[0] / 3) + ',' + Math.round(q[1] / 3); (jn[k] = jn[k] || { x: q[0], z: q[1], w: {} }).w[ri] = 1; }); });
    Object.keys(jn).forEach(function (k) { var o = jn[k]; if (Object.keys(o.w).length >= 3) pts.push([o.x, o.z]); });
  }
  var good = [];
  pts.sort(function (a, b) { return Math.hypot(a[0], a[1]) - Math.hypot(b[0], b[1]); });
  pts.forEach(function (q) { var d = Math.hypot(q[0], q[1]); if (d < 34 || d > RW_R - 14 || good.length >= 70) return; var k = Math.round(q[0] / 10) + ',' + Math.round(q[1] / 10); if (seen[k]) return; seen[k] = 1; good.push(q); });
  if (!good.length) return;
  var stat = { p: [], n: [] }, lamp = [[], [], []][0] && [{ p: [], n: [] }, { p: [], n: [] }, { p: [], n: [] }], I4 = new THREE.Matrix4(), Y = new THREE.Matrix4(), T = new THREE.Matrix4();
  function put(list, geo, m4) { geo.applyMatrix4(m4); var g2 = geo.index ? geo.toNonIndexed() : geo, pa = g2.attributes.position, na = g2.attributes.normal; for (var q = 0; q < pa.count; q++) { list.p.push(pa.getX(q), pa.getY(q), pa.getZ(q)); list.n.push(na.getX(q), na.getY(q), na.getZ(q)); } geo.dispose(); }
  var groups = [[], [], []];           // 3 timing groups share lamp meshes -> only 9 lamp draw calls
  var lampP = [0, 1, 2].map(function () { return [{ p: [], n: [] }, { p: [], n: [] }, { p: [], n: [] }]; });
  good.forEach(function (q, gi) {
    var best = null, bd = 1e9; segs.forEach(function (sg) { var t = Math.max(0, Math.min(1, ((q[0] - sg[0]) * sg[2] + (q[1] - sg[1]) * sg[3]) / (sg[4] * sg[4]))), px = sg[0] + sg[2] * t, pz = sg[1] + sg[3] * t, d = Math.hypot(q[0] - px, q[1] - pz); if (d < bd) { bd = d; best = sg; } });
    var dx = best ? best[2] / best[4] : 1, dz = best ? best[3] / best[4] : 0, hw = best ? best[5] : 3, nx = -dz, nz = dx, side = (gi % 2 ? 1 : -1), px = q[0] + nx * side * (hw + 1.1), pz = q[1] + nz * side * (hw + 1.1), yaw = Math.atan2(dx, dz);
    Y.makeRotationY(yaw); var gph = gi % 3;
    T.makeTranslation(px, 2.6, pz); put(stat, new THREE.CylinderGeometry(0.1, 0.13, 5.2, 6), T);
    T.makeTranslation(px - nx * side * 0.9, 5.15, pz - nz * side * 0.9); put(stat, new THREE.BoxGeometry(1.9, 0.12, 0.12).applyMatrix4(new THREE.Matrix4().makeRotationY(Math.atan2(nz * side, -nx * side))), T);
    var hx = px - nx * side * 1.8, hz = pz - nz * side * 1.8;       // signal head hangs over the road, faces along the road
    T.makeTranslation(hx, 4.7, hz); put(stat, new THREE.BoxGeometry(0.46, 1.25, 0.34).applyMatrix4(Y), T);
    for (var L = 0; L < 3; L++) for (var f = -1; f <= 1; f += 2) {
      var off = new THREE.Matrix4().makeTranslation(0, 0, f * 0.19), lm = new THREE.SphereGeometry(0.13, 6, 5).applyMatrix4(off).applyMatrix4(Y);
      T.makeTranslation(hx, 5.08 - L * 0.38, hz); put(lampP[gph][L], lm, T);
    }
    addObstacle(px, pz, 0.35); groups[gph].push(gi);
  });
  var sm = rwMesh(g, stat.p, 0x2e3238, 0); if (sm) { sm.geometry.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(stat.n), 3)); sm.castShadow = true; }
  var cols = [0xff2a2a, 0xffc02a, 0x2aff55], dim = [0x3a0c0c, 0x3a2c0a, 0x0c3a16], mats = [];
  for (var gp = 0; gp < 3; gp++) { mats[gp] = []; for (var L = 0; L < 3; L++) { var lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(lampP[gp][L].p), 3)); var mt = new THREE.MeshBasicMaterial({ color: dim[L], fog: true }); if (lampP[gp][L].p.length) g.add(new THREE.Mesh(lg, mt)); mats[gp][L] = mt; } }
  if (RW.tlT) clearInterval(RW.tlT); var tk = 0;
  function tick() { if (!curMap || curMap.id !== 'realworld') { clearInterval(RW.tlT); return; } tk++; for (var gp = 0; gp < 3; gp++) { var ph = (tk + gp * 4) % 12, st = ph < 5 ? 2 : (ph < 6 ? 1 : 0); for (var L = 0; L < 3; L++) mats[gp][L].color.setHex(L === st ? cols[L] : dim[L]); } }
  tick(); RW.tlT = setInterval(tick, 1000);
}
function rwBuild(g, m, D, tok) {
  var asph = [], walk = [], roadNodes = [], segs = [], i, j;
  D.roads.forEach(function (r) {
    var w = RW_W[r.h] || 4.5, hw = w / 2, arr = (r.h === 'footway' || r.h === 'path' || r.h === 'cycleway' || r.h === 'pedestrian' || r.h === 'corridor' || r.h === 'track') ? walk : asph, p = r.p;
    for (j = 0; j + 1 < p.length; j++) {
      var a = p[j], b = p[j + 1]; var dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (L < 0.2) continue;
      var tt = Math.max(0, Math.min(1, -(a[0] * dx + a[1] * dz) / (L * L))); if (Math.hypot(a[0] + dx * tt, a[1] + dz * tt) > RW_R - 3) continue;       // segment is outside the map
      var nx = -dz / L * hw, nz = dx / L * hw; var nx = -dz / L * hw, nz = dx / L * hw;
      var A = [a[0] + nx, 0, a[1] + nz], B = [a[0] - nx, 0, a[1] - nz], C = [b[0] - nx, 0, b[1] - nz], Dd = [b[0] + nx, 0, b[1] + nz];
      rwPush(arr, A, B, C); rwPush(arr, A, C, Dd); if (arr === asph) segs.push([a[0], a[1], dx, dz, L, hw]);
      if (arr === asph) { for (var rt = 0; rt < L; rt += 22) if (Math.hypot(a[0] + dx / L * rt, a[1] + dz / L * rt) < RW_R) roadNodes.push([a[0] + dx / L * rt, a[1] + dz / L * rt, dx / L, dz / L]); }
      var cap = 7, k, px = a[0], pz = a[1];            // round joint so corners have no gaps
      for (k = 0; k < cap; k++) { var a0 = k / cap * TAU, a1 = (k + 1) / cap * TAU; rwPush(arr, [px, 0, pz], [px + Math.cos(a0) * hw, 0, pz + Math.sin(a0) * hw], [px + Math.cos(a1) * hw, 0, pz + Math.sin(a1) * hw]); }
    }
  });
  try { rwRoadLabels(g, D); } catch (e) {}
  try { rwTrafficLights(g, D, segs); } catch (e) { log('Traffic lights error: ' + e.message, '#ffd54f'); }
  rwMesh(g, asph, 0x383b41, 0.07); rwMesh(g, walk, 0xa39a88, 0.1);
  /* parks + water: flat shapes */
  function flat(list, col, y) {
    var pos = []; list.forEach(function (pts) { try { var sh = new THREE.Shape(pts.map(function (p) { return new THREE.Vector2(p[0], -p[1]); })), gm = new THREE.ShapeGeometry(sh), pa = gm.attributes.position, ix = gm.index; for (var q = 0; q < (ix ? ix.count : pa.count); q++) { var v = ix ? ix.getX(q) : q; pos.push(pa.getX(v), 0, -pa.getY(v)); } gm.dispose(); } catch (e) {} });
    var mm = rwMesh(g, pos, col, y); return mm;
  }
  flat(D.park, 0x6c9a58, 0.03); var wm = flat(D.water, 0x4a86c8, 0.05); if (wm) wm.material.roughness = 0.35;
  /* buildings: extruded footprints merged into one mesh (vertex colours) */
  var bp = [], bc = [], bu = [], places = [], pal = [0xd8d2c4, 0xc7b8a2, 0xb9bfc7, 0xe2cfc0, 0xa9b4bd, 0xd9c9a8, 0xc4a99a, 0xe8e4da], obsN = 0, ob0 = OBS_TAG; OBS_TAG = 'bd';
  D.bld.forEach(function (b) {
    var p = b.p; if (p.length < 4) return; var cx = 0, cz = 0, n = p.length - 1; for (j = 0; j < n; j++) { cx += p[j][0]; cz += p[j][1]; } cx /= n; cz /= n;
    if (Math.hypot(cx, cz) > RW_R - 10 || Math.hypot(cx, cz) < m.safeR + 8) return;
    var h = b.h || (D.fake ? 0 : (5 + Math.random() * 9)); if (D.fake) h = b.h; h = Math.max(3.5, Math.min(70, h));
    try {
      var sh = new THREE.Shape(p.slice(0, n).map(function (q) { return new THREE.Vector2(q[0], -q[1]); })), gm = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false }), pa = gm.attributes.position, ix = gm.index, cnt = ix ? ix.count : pa.count;
      var c = new THREE.Color(pal[(Math.abs(Math.round(cx * 7 + cz * 13))) % pal.length]), roof = c.clone().multiplyScalar(0.78);
      var ua = gm.attributes.uv;
      for (var q = 0; q < cnt; q += 3) {
        var v0 = ix ? ix.getX(q) : q, v1 = ix ? ix.getX(q + 1) : q + 1, v2 = ix ? ix.getX(q + 2) : q + 2, zz0 = pa.getZ(v0), cap = Math.abs(zz0 - pa.getZ(v1)) < 1e-4 && Math.abs(zz0 - pa.getZ(v2)) < 1e-4;
        [v0, v1, v2].forEach(function (v) { var X = pa.getX(v), Y = pa.getY(v), Z = pa.getZ(v); bp.push(X, Z, -Y); var cc = (cap && Z > h - 0.01) ? roof : c; bc.push(cc.r, cc.g, cc.b); if (cap || !ua) bu.push(0.04, 0.04); else bu.push(ua.getX(v) / 3.2, Z / 3.2); });
      }
      gm.dispose();
    } catch (e) { return; }
    if (b.nm && h >= 6) places.push({ nm: b.nm, x: cx, z: cz, h: h });
    if (obsN < 16000) {       // collision: circles along the walls
      var big = false;
      for (j = 0; j < n; j++) { var a = p[j], bq = p[j + 1], L = Math.hypot(bq[0] - a[0], bq[1] - a[1]), st = Math.max(1, Math.ceil(L / 2.4)); for (var s = 0; s < st; s++) { var t = s / st; addObstacle(a[0] + (bq[0] - a[0]) * t, a[1] + (bq[1] - a[1]) * t, 1.5); obsN++; } big = big || L > 0; }
      var span = 0; for (j = 0; j < n; j++) span = Math.max(span, Math.hypot(p[j][0] - cx, p[j][1] - cz));
      if (span < 9) { addObstacle(cx, cz, span * 0.8); obsN++; } else if (span < 22) { for (var ii = -1; ii <= 1; ii++) for (var jj = -1; jj <= 1; jj++) { var qx = cx + ii * span * 0.4, qz = cz + jj * span * 0.4; if (inPoly(qx, qz, p)) { addObstacle(qx, qz, span * 0.35); obsN++; } } }
    }
  });
  OBS_TAG = ob0;
  if (bp.length) {
    var geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(bp), 3)); geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(bc), 3)); geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(bu), 2)); geo.computeVertexNormals();
    var bm = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, map: rwWinTex(), roughness: 0.75, metalness: 0.05, flatShading: true })); bm.castShadow = true; bm.receiveShadow = true; g.add(bm);
  }
  if (places.length) rwPlaceLabels(g, places);
  /* trees */
  var tr = D.trees.filter(function (t) { return Math.hypot(t[0], t[1]) > m.safeR + 6 && Math.hypot(t[0], t[1]) < RW_R - 8; }).slice(0, 220);
  if (tr.length) {
    var trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.2, 0.28, 2.2, 6).translate(0, 1.1, 0), stdMat(0x5a3f26), tr.length), crown = new THREE.InstancedMesh(new THREE.SphereGeometry(1.7, 7, 6).translate(0, 3.5, 0), stdMat(0x3f7a3a), tr.length), o = new THREE.Object3D();
    tr.forEach(function (t, k) { var s = 0.8 + Math.random() * 0.6; o.position.set(t[0], 0, t[1]); o.scale.set(s, s, s); o.updateMatrix(); trunk.setMatrixAt(k, o.matrix); crown.setMatrixAt(k, o.matrix); addObstacle(t[0], t[1], 0.5); });
    trunk.castShadow = crown.castShadow = true; g.add(trunk); g.add(crown);
  }
  RW.roads = roadNodes.filter(function (n) { var d = Math.hypot(n[0], n[1]); return d > m.safeR + 12 && d < RW_R - 12; });
}
function inPoly(x, z, p) { var c = false, n = p.length; for (var i = 0, j = n - 1; i < n; j = i++) { if (((p[i][1] > z) !== (p[j][1] > z)) && (x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0])) c = !c; } return c; }
function rwRoom() {          // one server room per ~1 km square of the real world, so players in Davao never see players in Tokyo
  var f = function (v) { return (v < 0 ? 'n' : 'p') + Math.abs(Math.round(v * 100)); };
  return 'rw' + f(RW.loc.lat) + f(RW.loc.lon);
}
function rwPlaceCars() {
  var rs = RW.roads; if (!rs.length) return; var rg = seedRng(rwRoom() + 'cars');      // same car spots for everyone in the same place
  enemies.forEach(function (e) {
    if (!e.T || !e.T.rw) return; var n = rs[Math.floor(rg() * rs.length)];
    e.pos.set(n[0], 0, n[1]); e.spawn.set(n[0], 0, n[1]); e.wx = n[0]; e.wz = n[1]; e.c.g.rotation.y = Math.atan2(n[2], n[3]);
  });
}

/* ---------- start / attribution ---------- */
function rwOcean(g) {         // sandy shore + ocean all around the island (replaces the edge wall)
  var sand = new THREE.Mesh(new THREE.RingGeometry(RW_R - 14, RW_R + 8, 72), stdMat(0xdcc88f)); sand.material.polygonOffset = true; sand.material.polygonOffsetFactor = -2; sand.material.polygonOffsetUnits = -2; sand.rotation.x = -Math.PI / 2; sand.position.y = 0.16; sand.receiveShadow = true; g.add(sand);
  var sea = new THREE.Mesh(new THREE.RingGeometry(RW_R + 3, RW_R + 1400, 72), new THREE.MeshStandardMaterial({ color: 0x1f6fb8, roughness: 0.25, metalness: 0.15, transparent: true, opacity: 0.94 })); sea.material.polygonOffset = true; sea.material.polygonOffsetFactor = -3; sea.material.polygonOffsetUnits = -3; sea.rotation.x = -Math.PI / 2; sea.position.y = 0.22; g.add(sea);
  var foam = new THREE.Mesh(new THREE.RingGeometry(RW_R + 2, RW_R + 6, 72), new THREE.MeshBasicMaterial({ color: 0xe8f6ff, transparent: true, opacity: 0.55, side: THREE.DoubleSide })); foam.rotation.x = -Math.PI / 2; foam.position.y = 0.26; g.add(foam);
}
function rwStart(g, m) {
  var tok = ++RW.tok, mine = g; RW.roads = []; rwOcean(g);
  var att = document.getElementById('rwAtt'); if (!att) { att = document.createElement('div'); att.id = 'rwAtt'; att.style.cssText = 'position:fixed;right:4px;bottom:2px;z-index:30;font:10px sans-serif;color:#fff;text-shadow:0 0 3px #000;pointer-events:none;opacity:.85'; document.body.appendChild(att); }
  att.textContent = '© OpenStreetMap contributors · ' + RW.loc.n; att.style.display = 'block';
  RW.msg = 'Loading real map of ' + RW.loc.n + ' ...'; log(RW.msg, '#9fe3ff');
  var gotR = false;
  function fakeIt(why) {
    try { rwBuild(mine, m, rwFake(), tok); } catch (e) {} rwPlaceCars();
    log('Could not load OpenStreetMap (' + String(why).slice(0, 320) + ') - showing a sample city grid instead. Tap 📍 Location to try again.', '#ffd54f');
  }
  rwOverpass('r', function (D, err) {
    if (tok !== RW.tok || curMap !== m || worldGroup !== mine) return;
    if (!D || (!D.roads.length && !D.park.length && !D.water.length)) { fakeIt(D ? 'no roads found here' : err || 'no reply'); return; }
    try { rwBuild(mine, m, D, tok); } catch (e) { fakeIt('build error: ' + e.message); return; }
    gotR = true; rwPlaceCars();
    log('Streets ready: ' + RW.loc.n + ' (OpenStreetMap). Loading buildings...', '#9fe3ff');
    rwOverpass('b', function (B, err2) {
      if (tok !== RW.tok || curMap !== m || worldGroup !== mine) return;
      if (!B) { log('Buildings could not load (' + err2 + ') - streets only.', '#ffd54f'); return; }
      try { var keep = RW.roads; rwBuild(mine, m, B, tok); RW.roads = keep; log('Real map ready! Watch out for the cars!', '#9fe3ff'); } catch (e) { log('Buildings error: ' + e.message, '#ffd54f'); }
    });
  });
}

/* ---------- location picker ---------- */
function rwPicker() {
  var d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:500;background:rgba(5,7,14,.96);color:#fff;font:14px sans-serif;overflow:auto;padding:14px;box-sizing:border-box';
  function m2(tag, css, text, par) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; (par || d).appendChild(e); return e; }
  var bc = 'padding:11px 14px;margin:3px 0;border-radius:9px;border:1px solid #556;background:#222a44;color:#fff;font-weight:700;font-size:14px;width:100%;text-align:left';
  m2('div', 'font-size:18px;font-weight:800;margin-bottom:6px', '🌍 Real World - choose a place');
  m2('div', 'color:#9ab;margin-bottom:8px;font-size:12px', 'Roads, buildings, parks and water come from OpenStreetMap (needs internet). Current: ' + RW.loc.n);
  var cur = m2('div', 'color:#ffd54f;min-height:16px;margin-bottom:6px');
  function pickLoc(n, lat, lon) { RW.loc = { n: n, lat: +lat, lon: +lon }; rwSaveLoc(); d.remove(); closePanel(); log('Real World location: ' + n, '#9fe3ff'); travelTo('realworld'); }
  var inp = m2('input', 'width:100%;padding:11px;box-sizing:border-box;border-radius:9px;border:1px solid #556;background:#0b0d14;color:#fff;font-size:14px'); inp.placeholder = 'Search any place (e.g. Intramuros, Manila)';
  var res = m2('div', 'margin:4px 0');
  var sb = m2('button', bc.replace('text-align:left', 'text-align:center') + ';background:#2a4a9a', '🔎 Search'); sb.addEventListener('click', function () {
    var q = inp.value.trim(); if (!q) return; cur.textContent = 'Searching...'; res.innerHTML = '';
    rwFetch('https://nominatim.openstreetmap.org/search?format=json&limit=6&q=' + encodeURIComponent(q), { headers: { 'Accept': 'application/json' } }, 12000).then(function (j) {
      cur.textContent = j.length ? 'Tap a result:' : 'Nothing found.'; j.forEach(function (r) { var b = m2('button', bc, '📍 ' + r.display_name.slice(0, 90), res); b.addEventListener('click', function () { pickLoc(r.display_name.split(',').slice(0, 2).join(','), r.lat, r.lon); }); });
    }, function () { cur.textContent = 'Search failed (no internet?).'; });
  });
  var gb = m2('button', bc.replace('text-align:left', 'text-align:center'), '🛰 Use my GPS location'); gb.addEventListener('click', function () {
    if (!navigator.geolocation) { cur.textContent = 'GPS not available.'; return; } cur.textContent = 'Getting GPS...';
    navigator.geolocation.getCurrentPosition(function (p) { pickLoc('My location', p.coords.latitude, p.coords.longitude); }, function () { cur.textContent = 'GPS denied / unavailable.'; }, { timeout: 12000 });
  });
  m2('div', 'font-weight:700;margin:10px 0 4px;color:#ffd54f', 'Popular places');
  RW_PRESETS.forEach(function (p) { var b = m2('button', bc, '📍 ' + p[0]); b.addEventListener('click', function () { pickLoc(p[0], p[1], p[2]); }); });
  var cl = m2('button', bc.replace('text-align:left', 'text-align:center') + ';background:#8a1a2a;margin-top:12px', 'Close'); cl.addEventListener('click', function () { d.remove(); });
  document.body.appendChild(d);
}
