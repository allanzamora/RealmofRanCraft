/* world.js - shared world building: obstacles, textures, scatter, portal, camp, environment, weather */
/* =====================================================================
   WORLD: every map is built on demand (terrain, props, camp/village, portal, weather)
   ===================================================================== */
var obstacles = [], bigObs = [], obGrid = {};
var OB_CELL = 12, OBS_TAG = null, OBS_FY = 0;   // OBS_TAG: 'sc' = scatter() prop, 'rk' = addRocks() rock, 'ed' = placed by the Map Editor data. OBS_FY = height of the floor an obstacle stands on
function addObstacle(x, z, r) {
  var o = { x: x, z: z, r: r, tag: OBS_TAG, fy: OBS_FY + ((TERR.on && OBS_TAG !== 'ed') ? terrY(x, z) : 0) };
  obstacles.push(o);
  if (r > 5) { bigObs.push(o); return; }
  var k = Math.floor(x / OB_CELL) + ',' + Math.floor(z / OB_CELL);
  if (!obGrid[k]) obGrid[k] = [];
  obGrid[k].push(o);
}
function pushOut(pos, o, rad) {
  if (o.fy !== (pos.y || 0) && Math.abs((pos.y || 0) - o.fy) > 1.2) return;   // different floor level
  var dx = pos.x - o.x, dz = pos.z - o.z, min = o.r + rad, d2 = dx * dx + dz * dz;
  if (d2 < min * min && d2 > 1e-6) { var d = Math.sqrt(d2), push = (min - d) / d; pos.x += dx * push; pos.z += dz * push; }
}
function resolveObstacles(pos, rad) {
  var cx = Math.floor(pos.x / OB_CELL), cz = Math.floor(pos.z / OB_CELL), i;
  for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) {
    var cell = obGrid[(cx + a) + ',' + (cz + b)];
    if (cell) for (i = 0; i < cell.length; i++) pushOut(pos, cell[i], rad);
  }
  for (i = 0; i < bigObs.length; i++) pushOut(pos, bigObs[i], rad);
  if (typeof BL !== 'undefined' && BL.on) blockPush(pos, rad);
  var r = Math.hypot(pos.x, pos.z);
  if (r > WORLD_R) { pos.x *= WORLD_R / r; pos.z *= WORLD_R / r; }
}


var texCache = {};
function groundTexture(m) {
  var theme = m.id;
  if (texCache[theme]) return texCache[theme];
  var T = m.theme, c = document.createElement('canvas'); c.width = c.height = 256;
  var x = c.getContext('2d');
  x.fillStyle = T.ground; x.fillRect(0, 0, 256, 256);
  for (var i = 0; i < 2400; i++) {
    x.fillStyle = T.speck[i % T.speck.length]; x.globalAlpha = 0.3 + Math.random() * 0.3;
    x.fillRect(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 3, 2 + Math.random() * 3);
  }
  x.globalAlpha = 1;
  if (theme === 'city') { x.strokeStyle = 'rgba(255,255,255,.07)'; x.lineWidth = 2; x.strokeRect(0, 0, 256, 256); x.strokeRect(128, 0, 0, 256); x.strokeRect(0, 128, 256, 0); }
  if (theme === 'demon') {
    x.strokeStyle = 'rgba(255,90,20,.55)'; x.lineWidth = 2;
    for (var k = 0; k < 7; k++) { x.beginPath(); var px = Math.random() * 256, py = Math.random() * 256; x.moveTo(px, py); for (var j = 0; j < 5; j++) { px += rand(-40, 40); py += rand(-40, 40); x.lineTo(px, py); } x.stroke(); }
  }
  var t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(110, 110);
  texCache[theme] = t; return t;
}
function windowTexture() {
  if (texCache.win) return texCache.win;
  var c = document.createElement('canvas'); c.width = 64; c.height = 128;
  var x = c.getContext('2d'); x.fillStyle = '#1a2030'; x.fillRect(0, 0, 64, 128);
  var cols = ['#ffe9a0', '#7af0ff', '#ff7ad8', '#ffffff', '#2a3448'];
  for (var yy = 4; yy < 124; yy += 12) for (var xx = 4; xx < 60; xx += 12) { x.fillStyle = cols[randInt(0, 4)]; x.fillRect(xx, yy, 7, 7); }
  var t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; texCache.win = t; return t;
}

var worldGroup = new THREE.Group(); scene.add(worldGroup);
var portals = [], clouds = [], weather = null, curMap = null;

function clearWorld() {
  scene.remove(worldGroup);
  worldGroup.traverse(function (o) {
    if (o.geometry) o.geometry.dispose();
    if (o.material) { var ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach(function (m) { m.dispose(); }); }
  });
  worldGroup = new THREE.Group(); scene.add(worldGroup);
  obstacles.length = 0; bigObs.length = 0; obGrid = {};
  portals.length = 0; clouds = []; weather = null; propLods.length = 0; plX = 1e9;
}

/* scatter instanced props. parts: [{geo, mat, tint}]  o: {rMin, rMax, sMin, sMax, obs, gap, color(i), scaleFn(s), clear(x,z), shadow, y} */
var _dm = new THREE.Object3D();
function scatter(g, parts, n, o) {
  if ((o.obs || o.obsFn) && typeof mapEditSkipScatter === 'function' && mapEditSkipScatter()) return 0;      // Map Editor: this map's props come from MAP_EDITS
  var prevTag = OBS_TAG; if (!prevTag || prevTag === 'bd') OBS_TAG = 'sc';
  try { return scatter0(g, parts, n, o); } finally { OBS_TAG = prevTag; }
}
function scatter0(g, parts, n, o) {
  n = Math.max(1, Math.round(n * AREA * GQ().prop)); var gridG = {}, GC = 8;
  if (S.gfx === 'low') {                                    // Low graphics: every prop becomes one semi-transparent box (1 draw call per prop group)
    var bb = null; try { parts.forEach(function (p) { p.geo.computeBoundingBox(); var b = p.geo.boundingBox; if (!bb) bb = { x0: b.min.x, x1: b.max.x, y0: b.min.y, y1: b.max.y, z0: b.min.z, z1: b.max.z }; else { bb.x0 = Math.min(bb.x0, b.min.x); bb.x1 = Math.max(bb.x1, b.max.x); bb.y0 = Math.min(bb.y0, b.min.y); bb.y1 = Math.max(bb.y1, b.max.y); bb.z0 = Math.min(bb.z0, b.min.z); bb.z1 = Math.max(bb.z1, b.max.z); } }); } catch (e) { bb = null; }
    if (!bb) bb = { x0: -0.5, x1: 0.5, y0: 0, y1: 1, z0: -0.5, z1: 0.5 };
    var bg = geoUp(new THREE.BoxGeometry(bb.x1 - bb.x0, bb.y1 - bb.y0, bb.z1 - bb.z0), (bb.y0 + bb.y1) / 2);
    var bc = parts[0].mat && parts[0].mat.color ? parts[0].mat.color.getHex() : 0x888888;
    parts = [{ geo: bg, mat: new THREE.MeshBasicMaterial({ color: bc, transparent: true, opacity: 0.38, depthWrite: false }) }]; o = Object.assign({}, o, { shadow: false, color: null });
  }
  var ims = parts.map(function (p) {
    var im = new THREE.InstancedMesh(p.geo, p.mat, n);
    im.frustumCulled = false; im.castShadow = o.shadow !== false; im.receiveShadow = !!o.receive;
    return im;
  });
  var placed = 0, tries = 0, pts = [], col = new THREE.Color();
  while (placed < n && tries < n * 40) {
    tries++;
    var a = Math.random() * TAU, r = o.rMin + (o.rMax - o.rMin) * Math.sqrt(Math.random());
    var x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (o.clear && o.clear(x, z)) continue;
    var s = rand(o.sMin, o.sMax), sc = o.scaleFn ? o.scaleFn(s) : [s, s, s];
    var rad = o.obsFn ? o.obsFn(sc) : (o.obs || 0) * s;
    if (o.gap) {
      var bad = false, gx = Math.floor(x / GC), gz = Math.floor(z / GC), reach = Math.ceil((rad + o.gap + 4) / GC);
      for (var ix = gx - reach; ix <= gx + reach && !bad; ix++) for (var iz = gz - reach; iz <= gz + reach && !bad; iz++) {
        var cell = gridG[ix + ',' + iz]; if (!cell) continue;
        for (var q = 0; q < cell.length; q++) { var pq = cell[q]; if (Math.hypot(pq.x - x, pq.z - z) < pq.r + rad + o.gap) { bad = true; break; } }
      }
      if (bad) continue;
      var key = gx + ',' + gz; (gridG[key] = gridG[key] || []).push({ x: x, z: z, r: rad });
    }
    _dm.position.set(x, (o.y || 0) + (TERR.on ? terrY(x, z) : 0), z); _dm.scale.set(sc[0], sc[1], sc[2]); _dm.rotation.set(0, Math.random() * TAU, 0); _dm.updateMatrix();
    if (o.color) col.copy(o.color(placed));
    for (var k = 0; k < ims.length; k++) { ims[k].setMatrixAt(placed, _dm.matrix); if (parts[k].tint && o.color) ims[k].setColorAt(placed, col); }
    if (rad > 0) addObstacle(x, z, rad);
    placed++;
  }
  ims.forEach(function (im) { im.count = placed; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; g.add(im); });
  propLodAdd(g, ims, parts, placed, o);
  return placed;
}
/* ---------- distance LOD for scattered props ----------
   near (< R1): the full model, mid (R1..R2): ONE cheap box per prop, far (> R2, past the fog): not drawn at all.
   Every prop keeps its matrix in a store; the visible sets are rebuilt only when the player moved a few units. */
var PROP_BOXES = false;      // box stand-ins looked like props "cropping" when they swapped: off. Props now only vanish at the fog edge, where fog already hides them.
var propLods = [], plX = 1e9, plZ = 1e9, plT = 0;
function propLodAdd(g, ims, parts, n, o) {
  if (n < 6 || !ims.length || !ims[0].instanceMatrix) return;
  var st = { ims: ims, n: n, mats: [], cols: [], px: new Float32Array(n), pz: new Float32Array(n), proxy: null, pcol: null };
  ims.forEach(function (im, k) { st.mats[k] = im.instanceMatrix.array.slice(0, n * 16); st.cols[k] = im.instanceColor ? im.instanceColor.array.slice(0, n * 3) : null; });
  for (var i = 0; i < n; i++) { st.px[i] = st.mats[0][i * 16 + 12]; st.pz[i] = st.mats[0][i * 16 + 14]; }
  if (PROP_BOXES && S.gfx !== 'low') {                     // box stand-in for the mid distance: the part with the biggest box (leaves, not trunk) gives the shape and colour
    var best = -1, bi = 0, bb = null;
    try { parts.forEach(function (p, k) { p.geo.computeBoundingBox(); var b = p.geo.boundingBox, v = (b.max.x - b.min.x) * (b.max.y - b.min.y) * (b.max.z - b.min.z); if (v > best) { best = v; bi = k; bb = b; } }); } catch (e) { bb = null; }
    if (bb && best > 0) {
      var bgeo = new THREE.BoxGeometry(bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z); bgeo.translate((bb.max.x + bb.min.x) / 2, (bb.max.y + bb.min.y) / 2, (bb.max.z + bb.min.z) / 2);
      var pm = parts[bi].mat, bm = new THREE.MeshLambertMaterial({ color: pm && pm.color ? pm.color.getHex() : 0x777777 });
      var px = new THREE.InstancedMesh(bgeo, bm, n); px.frustumCulled = false; px.castShadow = false; px.receiveShadow = false; px.count = 0; g.add(px);
      st.proxy = px; st.pcol = st.cols[bi] || null; if (st.pcol) { px.setColorAt(0, new THREE.Color(1, 1, 1)); }
    }
  }
  propLods.push(st);
}
function propLodRefresh() {
  var FF = scene.fog ? scene.fog.far : camera.far, R2 = Math.min(camera.far, FF), R1 = R2, q1 = R1 * R1, q2 = R2 * R2, x = P.pos.x, z = P.pos.z;
  propLods.forEach(function (st) {
    var nn = 0, pn = 0, n = st.n, K = st.ims.length, i, k, dx, dz, d;
    for (i = 0; i < n; i++) {
      dx = st.px[i] - x; dz = st.pz[i] - z; d = dx * dx + dz * dz;
      if (d < q1) { for (k = 0; k < K; k++) { st.ims[k].instanceMatrix.array.set(st.mats[k].subarray(i * 16, i * 16 + 16), nn * 16); if (st.cols[k] && st.ims[k].instanceColor) st.ims[k].instanceColor.array.set(st.cols[k].subarray(i * 3, i * 3 + 3), nn * 3); } nn++; }
      else if (d < q2 && st.proxy) { st.proxy.instanceMatrix.array.set(st.mats[0].subarray(i * 16, i * 16 + 16), pn * 16); if (st.pcol && st.proxy.instanceColor) st.proxy.instanceColor.array.set(st.pcol.subarray(i * 3, i * 3 + 3), pn * 3); pn++; }
    }
    for (k = 0; k < K; k++) { var im = st.ims[k]; im.count = nn; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }
    if (st.proxy) { st.proxy.count = pn; st.proxy.instanceMatrix.needsUpdate = true; if (st.proxy.instanceColor) st.proxy.instanceColor.needsUpdate = true; }
  });
}
function updatePropLod(dt) {
  if (!propLods.length) return; plT += dt;
  if (plT < 1 && (plT < 0.15 || (Math.abs(P.pos.x - plX) < 2 && Math.abs(P.pos.z - plZ) < 2))) return;
  plT = 0; plX = P.pos.x; plZ = P.pos.z; propLodRefresh();
}
function stdMat(c, ex) { var p = { color: c, roughness: 1 }; if (ex) for (var k in ex) p[k] = ex[k]; return new THREE.MeshStandardMaterial(p); }
function geoUp(geo, y) { geo.translate(0, y, 0); return geo; }
function hsl(h, s, l) { return new THREE.Color().setHSL(h, s, l); }

function addRocks(g, m, n, color) {
  var pt = OBS_TAG; OBS_TAG = 'rk'; try { addRocks0(g, m, n, color); } finally { OBS_TAG = pt; }
}
function addRocks0(g, m, n, color) {
  scatter(g, [{ geo: new THREE.DodecahedronGeometry(1, 0), mat: stdMat(color, { flatShading: true }) }], n,
    { rMin: m.safeR + 6, rMax: m.R + 5, sMin: 0.5, sMax: 1.7, obs: 0.85, y: 0.4, scaleFn: function (s) { return [s, s * 0.8, s]; } });
}
function addMountains(g, m, color) {
  var mm = stdMat(color, { flatShading: true });
  for (var i = 0; i < 14; i++) {
    var ang = (i / 14) * TAU + Math.random() * 0.2, rad = m.R + 50 + Math.random() * 40, hh = 40 + Math.random() * 55;
    var mt = new THREE.Mesh(new THREE.ConeGeometry(26 + Math.random() * 22, hh, 6), mm);
    mt.position.set(Math.cos(ang) * rad, hh / 2 - 2, Math.sin(ang) * rad); g.add(mt);
  }
}

function addBoundaryWall(g, m, color) {   // Christmas edge wall: candy-stripe snow wall, green garland with glowing lights, little Christmas trees on top
  if (m.arena || m.moba || m.noWall || (TERR.on && TERR.sea)) return;
  var R = m.R + 1, hh = 13, SEG = 72;
  var geo = new THREE.CylinderGeometry(R, R, hh, SEG, 1, true), mat = new THREE.MeshStandardMaterial({ color: 0xe6eefb, side: THREE.DoubleSide, roughness: 0.95 });   // snowy white wall (no red stripes)
  var wall = new THREE.Mesh(geo, mat); wall.position.y = hh / 2; g.add(wall);
  var snow = new THREE.Mesh(new THREE.TorusGeometry(R, 1.1, 6, SEG), new THREE.MeshStandardMaterial({ color: 0xf8fbff, roughness: 1 })); snow.rotation.x = Math.PI / 2; snow.position.y = hh; g.add(snow);       // snow cap
  var gar = new THREE.Mesh(new THREE.TorusGeometry(R - 0.2, 0.55, 6, SEG), new THREE.MeshStandardMaterial({ color: 0x1f7a3a, roughness: 1 })); gar.rotation.x = Math.PI / 2; gar.position.y = hh - 1.4; g.add(gar);   // green garland
  var band = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.05, R - 0.05, 1.6, SEG, 1, true), new THREE.MeshStandardMaterial({ color: 0xf2f6ff, side: THREE.DoubleSide, roughness: 1 })); band.position.y = 0.8; g.add(band);   // snowy base
  try {                                                      // greeting written around the wall
    var cv = document.createElement('canvas'); cv.width = 2048; cv.height = 160; var cx = cv.getContext('2d');
    cx.clearRect(0, 0, 2048, 160); cx.font = 'bold 84px Georgia, serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.lineWidth = 10; cx.strokeStyle = 'rgba(255,255,255,0.95)'; cx.strokeText('Merry Christmas & Happy New Year from Realm of RanCraft', 1024, 84);
    cx.fillStyle = '#b3141d'; cx.fillText('Merry Christmas & Happy New Year from Realm of RanCraft', 1024, 84);
    var tex = new THREE.CanvasTexture(cv); tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(-1, 1);          // ONE greeting only (mirrored so it reads correctly from inside)
    var arc = Math.min(TAU * 0.95, 150 / R), tb = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.08, R - 0.08, 7.5, SEG, 1, true, Math.PI - arc / 2, arc), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.BackSide, depthWrite: false }));
    tb.position.y = hh * 0.52; g.add(tb);
  } catch (e) {}
  var NB = 120, bp = new Float32Array(NB * 3), bc = new Float32Array(NB * 3), L = [[1, 0.2, 0.2], [1, 0.85, 0.3], [0.3, 0.65, 1], [0.4, 1, 0.5], [1, 0.5, 0.85]];
  for (var i = 0; i < NB; i++) { var a2 = i / NB * TAU, rr = R - 0.9; bp[i * 3] = Math.cos(a2) * rr; bp[i * 3 + 1] = hh - 1.4 + Math.sin(i * 1.7) * 0.5; bp[i * 3 + 2] = Math.sin(a2) * rr; var cc = L[i % 5]; bc[i * 3] = cc[0]; bc[i * 3 + 1] = cc[1]; bc[i * 3 + 2] = cc[2]; }
  try {
    var bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(bp, 3)); bg.setAttribute('color', new THREE.BufferAttribute(bc, 3));
    var lights = new THREE.Points(bg, new THREE.PointsMaterial({ size: 1.1, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false })); lights.frustumCulled = false; g.add(lights);   // glowing bulbs (one draw call)
  } catch (e) {}
  var tm = new THREE.MeshStandardMaterial({ color: 0x1f7a3a, flatShading: true, roughness: 1 }), sm = new THREE.MeshStandardMaterial({ color: 0xffd23a, emissive: 0xffd23a, emissiveIntensity: 0.9 });
  for (var j = 0; j < 36; j++) { var a = j / 36 * TAU, tr = new THREE.Mesh(new THREE.ConeGeometry(1.6, 4.2, 7), tm); tr.position.set(Math.cos(a) * R, hh + 2.6, Math.sin(a) * R); g.add(tr); var star = new THREE.Mesh(new THREE.SphereGeometry(0.28, 5, 4), sm); star.position.set(Math.cos(a) * R, hh + 4.9, Math.sin(a) * R); g.add(star); }   // Christmas trees on the wall
}
function makePortal(g, x, z) {
  var pg = new THREE.Group(); pg.position.set(x, 0, z);
  var stone = stdMat(0x555a66), glow = new THREE.MeshBasicMaterial({ color: 0x66ccff });
  var base = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.3, 0.3, 20), stone); base.position.y = 0.15; base.receiveShadow = true; pg.add(base);
  var ring = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.13, 8, 30), glow); ring.position.y = 1.9; pg.add(ring);
  var disc = new THREE.Mesh(new THREE.CircleGeometry(1.4, 24), new THREE.MeshBasicMaterial({ color: 0x88e0ff, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false }));
  disc.position.y = 1.9; pg.add(disc);
  [-1.6, 1.6].forEach(function (px) { var p = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 2.4, 8), stone); p.position.set(px, 1.2, 0); p.castShadow = true; pg.add(p); });
  g.add(pg); addObstacle(x, z, 2.3);
  var obj = { x: x, z: z, ring: ring, disc: disc };
  portals.push(obj); return obj;
}

/* ---- Moviex village (plains hub) ---- */
/* ---- camp used in the other maps ---- */
function buildCamp(g, m) {
  var plaza = new THREE.Mesh(new THREE.CircleGeometry(m.safeR, 40), stdMat(0x77736a));
  plaza.material.polygonOffset = true; plaza.material.polygonOffsetFactor = -2; plaza.material.polygonOffsetUnits = -2;       // sits clearly above the grass: no flicker
  plaza.rotation.x = -Math.PI / 2; plaza.position.y = 0.14; plaza.receiveShadow = true; g.add(plaza);
  var edge = new THREE.Mesh(new THREE.RingGeometry(m.safeR - 0.4, m.safeR, 56), new THREE.MeshBasicMaterial({ color: 0x66ccff, transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
  edge.material.polygonOffset = true; edge.material.polygonOffsetFactor = -4; edge.material.polygonOffsetUnits = -4; edge.rotation.x = -Math.PI / 2; edge.position.y = 0.2; g.add(edge);
}

function buildEnvironment(m) {
  var T = m.theme, g = worldGroup;
  scene.background = new THREE.Color(T.sky); scene.fog = new THREE.Fog(T.sky, T.fog[0] * GQ().fog, T.fog[1] * GQ().fog);
  hemi.color.setHex(T.hemi[0]); hemi.groundColor.setHex(T.hemi[1]); hemi.intensity = T.hemi[2]; sun.color.setHex(T.sun);
  var ground = new THREE.Mesh(new THREE.PlaneGeometry(m.R * 2 + 600, m.R * 2 + 600), new THREE.MeshStandardMaterial({ map: groundTexture(m), roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; g.add(ground);
  ground.material.map.repeat.set((m.R * 2 + 600) / 8.2, (m.R * 2 + 600) / 8.2);

  if (m.build && !(CUR_EDIT && CUR_EDIT.nb)) { var bt = OBS_TAG; OBS_TAG = 'bd'; try { m.build(g, m); } finally { OBS_TAG = bt; } }   // 'bd' = the map's own built-in walls/furniture (the Map Editor can unlock these)
  if (!m.hub && !m.noCamp) buildCamp(g, m);
  if (CUR_EDIT && CUR_EDIT.nb) {          // Map Editor 'unlock / empty': the map's own build() was removed, so rebuild the DEFAULT edge wall + safe zone design
    if (m.gw) gwDefaultZones(g);
    else if (m.noCamp && !m.hub && m.safeR > 0) buildCamp(g, m);
  }
  if (!m.real) addBoundaryWall(g, m, T.mount);       // Real World has an ocean instead of a wall
  if (CUR_EDIT && CUR_EDIT.nb && (m.arena || m.moba || m.noWall)) { var wm = { R: m.R }; addBoundaryWall(g, wm, T.mount); }

  // clouds
  var cmat = new THREE.MeshBasicMaterial({ color: T.cloud, transparent: true, opacity: 0.88, fog: false });
  for (var i = 0; i < 14 + Math.round(m.R / 20); i++) {
    var cg = new THREE.Group();
    for (var j = 0; j < 4; j++) { var s = new THREE.Mesh(new THREE.SphereGeometry(5 + Math.random() * 4, 8, 6), cmat); s.position.set(j * 7 - 10 + rand(-2, 2), rand(-1, 2), rand(-3, 3)); s.scale.y = 0.5; cg.add(s); }
    cg.position.set(rand(-m.R - 60, m.R + 60), rand(60, 85), rand(-m.R - 60, m.R + 60)); g.add(cg); clouds.push(cg);
  }

  // weather particles (snow / embers / spores)
  var kind = null;                         // no falling snow on any map
  if (kind && S.gfx !== 'low') {      // Low graphics: nothing falls from the sky
    var N = Math.max(28, Math.round(110 * GQ().wx)), pos = new Float32Array(N * 3);
    for (var p = 0; p < N; p++) { pos[p * 3] = rand(-24, 24); pos[p * 3 + 1] = rand(0, 18); pos[p * 3 + 2] = rand(-24, 24); }
    var geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    var col = kind === 'snow' ? 0xffffff : (kind === 'ember' ? 0xff7a2a : 0xd8ffa0);
    var pts2 = new THREE.Points(geo, new THREE.PointsMaterial({ color: col, size: 0.2, transparent: true, opacity: 0.85, depthWrite: false }));
    pts2.frustumCulled = false; g.add(pts2); weather = { pts: pts2, pos: pos, N: N, kind: kind };
  }
  if (typeof terrEnv === 'function') terrEnv(m, g);
}

var wxSkip = 0;
function updateWeather(dt) {
  updatePropLod(dt);
  if (curMap && curMap.tick) curMap.tick(dt);
  if (typeof terrTick === 'function') terrTick(dt);
  if (!weather) return;
  wxSkip += dt; if (wxSkip < 0.05) return; dt = wxSkip; wxSkip = 0;      // snow moves 20x per second at most (saves CPU on phones)
  var p = weather.pos, px = P.pos.x, pz = P.pos.z;
  for (var i = 0; i < weather.N; i++) {
    var k = i * 3;
    p[k + 1] -= 2.0 * dt; p[k] += Math.sin(p[k + 1] * 0.7 + i) * dt * 0.6;
    if (p[k + 1] < 0) p[k + 1] = 18;
    if (p[k] - px > 24) p[k] -= 48; else if (p[k] - px < -24) p[k] += 48;
    if (p[k + 2] - pz > 24) p[k + 2] -= 48; else if (p[k + 2] - pz < -24) p[k + 2] += 48;
  }
  weather.pts.geometry.attributes.position.needsUpdate = true;
}
