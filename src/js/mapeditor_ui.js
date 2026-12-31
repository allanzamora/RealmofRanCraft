/* mapeditor_ui.js - Map Editor (only in three_bundle_map_editor.html): import map_XX.js, view layout, edit, resize, Save = copy-paste code */
/* ======================= editor UI ======================= */
var ME = { floorH: 8, level: 0, layer: 0, stack: 1, btype: 2, hollow: false, files: [], on: false, id: null, tool: 'pan', cx: 0, cz: 0, zoom: 2, base: null, size: 0, mob: null, wallA: null, drag: null, pts: {}, pinch: 0, msg: '', root: null };
var ME_KIND = { tree: [0.55, '#2f9f45'], rock: [0.85, '#9aa0aa'], pillar: [0.9, '#d8d2b8'], crate: [0.9, '#b87a40'], bush: [0.5, '#4fc060'],
  cactus: [0.5, '#3c9a4a'], stump: [0.5, '#7a5230'], mushroom: [0.5, '#d94a4a'], barrel: [0.55, '#8a5a2e'], lamp: [0.35, '#ffd36a'], crystal: [0.7, '#6ad8ff'], tomb: [0.6, '#8a8f98'],
  statue: [0.8, '#b0aa9a'], well: [1.1, '#8a8478'], tent: [1.6, '#d8c090'], torch: [0.3, '#ff8a3a'], hay: [0.9, '#d8b84a'], flower: [0.35, '#ff7ab8'], cube: [1.5, '#9aa0aa'], bonfire: [1.1, '#ff8a2a'], crystalfloat: [1.2, '#6ad8ff'], fireflies: [1.5, '#f4ff6a'], butterflies: [1.5, '#ff7ab8'], swaytree: [0.8, '#3aa050'], flag: [1, '#c0392b'], magicring: [1.5, '#9a6aff'], smoke: [1, '#b8b8c0'], lavapool: [1.6, '#ff5a1a'], pond: [1.8, '#3a98d8'], lanterns: [1.2, '#ff9a3a'], snowfall: [1.5, '#ffffff'], sparkles: [1.2, '#ffd23a'], gear: [1, '#8a8f98'], wisp: [1.2, '#9ad8ff'], flowerbed: [1.3, '#ff7ab8'], floatrock: [1.3, '#7a7468'], tesla: [1, '#9ad8ff'], runecircle: [1.7, '#b08aff'], bats: [1.5, '#3a3a4a'], beacon: [1, '#9ae8ff'], spinmill: [2.5, '#d8c8a8'], waterfall: [2.2, '#cfeeff'], jetfountain: [2, '#4aa8e8'], cloudpuff: [1.5, '#ffffff'], balloon: [1, '#ff5a5a'],  house: [3, '#d8c8a8'], hut: [1.6, '#c8a850'], tower: [2, '#8a8f98'], castlewall: [2.5, '#9a9488'], wall2: [2, '#8a8f98'], ruins: [3, '#8a8478'], gate: [3, '#9a9488'], temple: [4, '#d8d2b8'], pyramid: [4, '#d8b86a'], obelisk: [1.2, '#2a2f3a'], windmill: [2.5, '#d8c8a8'], fountain: [2.2, '#4aa8e8'], fence: [2, '#8a6a3e'], bridge: [3, '#9a7040'], stall: [1.6, '#c0392b'], wagon: [1.6, '#8a5a2e'], signpost: [1, '#b88a50'], throne: [1.3, '#7a1f1f'], campfire: [1, '#ff8a2a'], palm: [0.6, '#3c9a4a'], pine: [0.6, '#226a3e'], deadtree: [0.6, '#4a3a30'], snowman: [1, '#f4f8ff'], igloo: [2.5, '#e8f2ff'], giftbox: [1.1, '#c0392b'], candycane: [0.8, '#e02a3a'], goldpile: [1.1, '#ffc82a'], bones: [0.9, '#e8e2d0'], lavarock: [1.2, '#ff5a1a'], anvil: [0.9, '#3a3d44'], ruinpillar: [1.3, '#b8b29a'], cross: [0.9, '#a8a8b0'], haybale: [1, '#d8b84a'], statue2: [1.2, '#b0aa9a'],  cylinder: [1.5, '#9aa0aa'], stairs: [1.5, '#c9b99a'], rstairs: [1.5, '#a9c9d8'] };
function meLv(a) { return a || 0; }
function meDim(y) { return Math.abs(meLv(y) - ME.level) < 0.05 ? 1 : 0.28; }
var ME_ICON = { bonfire: '🔥', crystalfloat: '💎', fireflies: '✨', butterflies: '🦋', swaytree: '🌳', flag: '🚩', magicring: '🔮', smoke: '💨', lavapool: '🌋', pond: '💧', lanterns: '🏮', snowfall: '❄', sparkles: '🎇', gear: '⚙', wisp: '👻', flowerbed: '🌷', floatrock: '🪨', tesla: '⚡', runecircle: '🔯', bats: '🦇', beacon: '🔦', spinmill: '🌬', waterfall: '🌊', jetfountain: '⛲', cloudpuff: '☁', balloon: '🎈', house: '🏠', hut: '🛖', tower: '🗼', castlewall: '🏰', wall2: '🧱', ruins: '🏚', gate: '⛩', temple: '🏛', pyramid: '🔺', obelisk: '🗿', windmill: '🌬', fountain: '⛲', fence: '🚧', bridge: '🌉', stall: '🏪', wagon: '🛒', signpost: '🪧', throne: '👑', campfire: '🏕', palm: '🌴', pine: '🌲', deadtree: '🥀', snowman: '⛄', igloo: '🧊', giftbox: '🎁', candycane: '🍭', goldpile: '💰', bones: '💀', lavarock: '🌋', anvil: '⚒', ruinpillar: '🏺', cross: '✝', haybale: '🌾', statue2: '🗽', rstairs: '🪜', cylinder: '🥫', tree: '🌲', rock: '🪨', pillar: '🏛', crate: '📦', bush: '🌿', cactus: '🌵', stump: '🪵', mushroom: '🍄', barrel: '🛢', lamp: '💡', crystal: '💎', tomb: '🪦', statue: '🗿', well: '⛲', tent: '⛺', torch: '🔥', hay: '🌾', flower: '🌸', btree: '🌳', iwall: '👻', fheight: '📏', pick: '🎯', bplace: '🧱', bfill: '🏗', bbreak: '⛏', stairs2: '🪜', stairs3: '🪜', floor: '🟫', cube: '🧊', stairs: '🪜', wall: '🧱', mob: '👾', portal: '🌀' };
Object.assign(ME_KIND, { xmastree: [2, '#1f7a3a'], icetree: [1.4, '#cdeeff'], wreath: [1, '#1f7a3a'], sleigh: [1.6, '#d8242f'], reindeer: [1.2, '#9a6a3a'], gingerhouse: [2, '#a8642e'], lollipop: [1, '#ff4a8a'], giftpile: [1.2, '#d8242f'], xmaslamp: [0.8, '#ffffff'], snowpile: [1.2, '#f8fbff'], nutcracker: [1, '#d8242f'], candyfence: [1.2, '#ff4a4a'], xmasarch: [2, '#d8242f'], holly: [0.9, '#1f6a30'], bellpost: [1, '#ffd23a'], snowglobe: [1.4, '#bfe8ff'] });
Object.assign(ME_ICON, { xmastree: '🎄', icetree: '❄', wreath: '🎀', sleigh: '🛷', reindeer: '🦌', gingerhouse: '🍪', lollipop: '🍭', giftpile: '🎁', xmaslamp: '🏮', snowpile: '☃', nutcracker: '💂', candyfence: '🍬', xmasarch: '🎅', holly: '🌿', bellpost: '🔔', snowglobe: '🔮' });
var ME_UNDO = [];
function meUndoPush() { try { ME_UNDO.push(JSON.stringify(MAP_EDITS)); if (ME_UNDO.length > 80) ME_UNDO.shift(); } catch (e) {} }
function meUndo() {
  ME.wallA = null; if (!ME_UNDO.length) { ME.msg = 'Nothing to undo.'; meDraw(); return; }
  var s = JSON.parse(ME_UNDO.pop()); for (var k in MAP_EDITS) delete MAP_EDITS[k]; for (var k2 in s) MAP_EDITS[k2] = s[k2];
  meSaveWip(); meReload(ME.id, true); ME.msg = 'Undone (' + ME_UNDO.length + ' more).'; meDraw();
}
function meEdit(create) { var id = ME.id; if (!MAP_EDITS[id] && create) MAP_EDITS[id] = {}; return MAP_EDITS[id] || null; }
function meSaveWip() { try { localStorage.setItem('moviex_mapedit_wip', JSON.stringify(MAP_EDITS)); localStorage.setItem('moviex_custom_wip', JSON.stringify(CUSTOM_DEFS)); } catch (e) {} }
function meLoadWip() { try { var cw = JSON.parse(localStorage.getItem('moviex_custom_wip') || 'null'); if (cw) cw.forEach(function (d) { defCustomMap(d); }); } catch (e) {} try { var w = JSON.parse(localStorage.getItem('moviex_mapedit_wip') || 'null'); if (w) for (var k in w) MAP_EDITS[k] = w[k]; } catch (e) {} }
function meSnap() {
  var m = mapById(ME.id), ed = meEdit(false);
  ME.base = {
    R: m.R, safeR: m.safeR, gwSafe: m.gw ? GW_SAFE.map(function (z) { return z.slice(); }) : null, portal: m.portalAt || (m.arena ? [0, 0] : [9.5, 9.5]),
    obs: obstacles.map(function (o) { return { x: o.x, z: o.z, r: o.r, tag: o.tag }; }),
    mobs: enemies.filter(function (e) { return !e.edge && !e.world && !e.moba; }).map(function (e) { return { key: e.type, x: e.spawn.x, z: e.spawn.z, boss: !!e.T.boss, ed: !!e.ed }; }),
    npcs: npcs.map(function (n) { return { name: n.name, x: n.pos.x, z: n.pos.z }; }), frozenDecor: !!(ed && ed.decor), frozenMobs: !!(ed && ed.spawns)
  };
}
function meFreezeDecor() {
  var ed = meEdit(true); if (ed.decor) return;
  ed.decor = ME.base.obs.filter(function (o) { return o.tag === 'sc' || o.tag === 'rk'; }).map(function (o) { return [o.tag === 'rk' ? 'rock' : 'tree', +o.x.toFixed(1), +o.z.toFixed(1), +o.r.toFixed(2)]; });
  ME.base.frozenDecor = true; ME.msg = 'Props frozen (' + ed.decor.length + ' trees/rocks now editable).'; meSaveWip();
}
function meFreezeMobs() {
  var ed = meEdit(true); if (ed.spawns) return;
  ed.spawns = ME.base.mobs.map(function (b) { return [b.key, +b.x.toFixed(1), +b.z.toFixed(1)]; });
  ME.base.frozenMobs = true; ME.msg = 'Mob spawns frozen (' + ed.spawns.length + ' now editable).'; meSaveWip();
}
function meFreezeBuild() {
  var ed = meEdit(true); if (ed.nb) return;
  var src = ME.base.obs.filter(function (o) { return o.tag === 'bd'; }), used = new Array(src.length), walls = [], decor = [];
  function runs(axis) {                      // axis 'x': circles sharing the same z in a row (wall along X); 'z': same x (wall along Z)
    var key = axis === 'x' ? 'z' : 'x', mv = axis === 'x' ? 'x' : 'z', groups = {};
    src.forEach(function (o, i) { if (used[i] || o.r > 1.05) return; var k = o[key].toFixed(1); (groups[k] = groups[k] || []).push(i); });
    Object.keys(groups).forEach(function (k) {
      var ids = groups[k].sort(function (a, b) { return src[a][mv] - src[b][mv]; }), cur = [];
      function flush() { if (cur.length >= 3) { var a = src[cur[0]], b = src[cur[cur.length - 1]]; walls.push([+a.x.toFixed(1), +a.z.toFixed(1), +b.x.toFixed(1), +b.z.toFixed(1)]); cur.forEach(function (i) { used[i] = 1; }); } cur = []; }
      ids.forEach(function (i) { if (cur.length && src[i][mv] - src[cur[cur.length - 1]][mv] > 1.7) flush(); cur.push(i); }); flush();
    });
  }
  runs('x'); runs('z');
  src.forEach(function (o, i) { if (!used[i]) decor.push([o.r >= 1.2 ? 'crate' : 'pillar', +o.x.toFixed(1), +o.z.toFixed(1), +Math.max(0.3, o.r / 1.1).toFixed(2)]); });
  ed.nb = true; ed.walls = (ed.walls || []).concat(walls); ed.decor = (ed.decor || []).concat(decor);
  ME.msg = 'Unlocked the map\'s built-in walls/objects: ' + walls.length + ' walls + ' + decor.length + ' objects are now editable (original 3D decorations removed).'; meSaveWip();
}
function meUnlockAll() { var had0 = meEdit(false) && meEdit(false).nb; if (!had0 && ME.tool === 'pan') meUndoPush(); var had = !!(meEdit(false) && meEdit(false).nb); meFreezeDecor(); meFreezeMobs(); meFreezeBuild(); if (!had) { var m = ME.msg; meReload(ME.id, true); ME.msg = m; } meDraw(); }
function meReload(id, keepView) {
  ME.id = id; var m = mapById(id); mapEditBegin(m);
  try { loadMap(id, true); } catch (e) { ME.msg = 'Map error: ' + e.message; }
  meSnap(); if (!keepView) { ME.msg = ''; ME.cx = 0; ME.cz = 0; ME.zoom = Math.max(0.1, Math.min(4, (Math.min(ME.cv.width, ME.cv.height) / 2) / (m.R + 15))); }
  meUI(); meDraw();
}
function meColor(key) { var keys = Object.keys(ENEMY_TYPES), i = Math.max(0, keys.indexOf(key)); return 'hsl(' + ((i * 47) % 360) + ',85%,60%)'; }
/* ---- 3D view: the game's own camera orbits the map; taps / drags hit the ground plane, so every tool works in 3D too ---- */
var ME3 = { on: false, yaw: 0.6, pitch: 0.95, dist: 0, t: null, btn: null };
function me3Basis() {
  var cp = Math.cos(ME3.pitch), tx = ME.cx, ty = 1.5, tz = ME.cz, lx = tx, ly = ty + 0.2, lz = tz;
  var px = tx + Math.sin(ME3.yaw) * cp * ME3.dist, py = Math.max(0.6, ty + Math.sin(ME3.pitch) * ME3.dist), pz = tz + Math.cos(ME3.yaw) * cp * ME3.dist;
  var fx = lx - px, fy = ly - py, fz = lz - pz, fl = Math.hypot(fx, fy, fz) || 1; fx /= fl; fy /= fl; fz /= fl;
  var rx = -fz, rz = fx, rl = Math.hypot(rx, rz) || 1; rx /= rl; rz /= rl;
  var ux = -rz * fy, uy = rz * fx - rx * fz, uz = rx * fy;      // up = right x forward
  var fov = (camera.fov || 58) * Math.PI / 360;
  return { px: px, py: py, pz: pz, fx: fx, fy: fy, fz: fz, rx: rx, rz: rz, ux: ux, uy: uy, uz: uz, th: Math.tan(fov), asp: window.innerWidth / window.innerHeight };
}
function me3Ray(sx, sy) {      // canvas pixel -> point on the ground plane (height ME.level)
  var b = me3Basis(), rc = ME.cv.getBoundingClientRect(), cx = rc.left + sx * rc.width / ME.cv.width, cy = rc.top + sy * rc.height / ME.cv.height;
  var nx = cx / window.innerWidth * 2 - 1, ny = 1 - cy / window.innerHeight * 2, a = nx * b.th * b.asp, u = ny * b.th;
  var dx = b.fx + b.rx * a + b.ux * u, dy = b.fy + 0 * a + b.uy * u, dz = b.fz + b.rz * a + b.uz * u, lvl = ME.level || 0;
  if (dy > -1e-4) { return [ME.cx, ME.cz]; }
  var t = (lvl - b.py) / dy, R = ((meEdit(false) && meEdit(false).R) || (ME.base && ME.base.R) || 200) + 40;
  var x = b.px + dx * t, z = b.pz + dz * t, r = Math.hypot(x, z); if (r > R) { x *= R / r; z *= R / r; }
  return [x, z];
}
function me3Proj(x, y, z) {
  var b = me3Basis(), vx = x - b.px, vy = y - b.py, vz = z - b.pz, d = vx * b.fx + vy * b.fy + vz * b.fz; if (d < 0.2) return [-9999, -9999];
  var nx = (vx * b.rx + vz * b.rz) / (d * b.th * b.asp), ny = (vx * b.ux + vy * b.uy + vz * b.uz) / (d * b.th);
  var cx = (nx + 1) / 2 * window.innerWidth, cy = (1 - ny) / 2 * window.innerHeight, rc = ME.cv.getBoundingClientRect();
  return [(cx - rc.left) * ME.cv.width / rc.width, (cy - rc.top) * ME.cv.height / rc.height];
}
function me3Tick() {
  if (!ME3.on || !ME.on) return;
  try {
    P.pos.set(ME.cx, 0, ME.cz); P.pos.y = 0; P.c.g.visible = false; cam.yaw = ME3.yaw; cam.pitch = ME3.pitch; cam.dist = ME3.dist;
    var b = me3Basis(); camera.position.set(b.px, b.py, b.pz); camera.lookAt(ME.cx, 1.7, ME.cz);
    if (scene.fog) { scene.fog.near = 3000; scene.fog.far = 6000; }
    if (camera.far < 1500) { camera.far = 1500; if (camera.updateProjectionMatrix) camera.updateProjectionMatrix(); }
    ME.zoom = Math.max(0.02, ME.cv.height / (2 * b.th * ME3.dist));
  } catch (e) {}
  meDraw();
}
function me3Draw() {
  var cv = ME.cv, g = cv.getContext('2d'), ed = meEdit(false), b = ME.base; g.clearRect(0, 0, cv.width, cv.height);
  function mark(x, z, col, txt, sq) { var p = me3Proj(x, 0.5, z); if (p[0] < -50 || p[1] < -50 || p[0] > cv.width + 50 || p[1] > cv.height + 50) return; g.fillStyle = col; g.strokeStyle = '#000'; g.lineWidth = 1; if (sq) g.fillRect(p[0] - 5, p[1] - 5, 10, 10); else { g.beginPath(); g.arc(p[0], p[1], 6, 0, 6.2832); g.fill(); g.stroke(); } if (txt) { g.fillStyle = '#fff'; g.font = '11px sans-serif'; g.fillText(txt, p[0] + 9, p[1] + 4); } }
  if (b) {
    var pp = (ed && ed.portal) || b.portal; if (!(ed && ed.noPortal)) mark(pp[0], pp[1], '#c070ff', 'portal');
    var sc = (ed && ed.safeC) || [0, 0]; if (((ed && ed.safeR != null) ? ed.safeR : b.safeR) > 0) mark(sc[0], sc[1], '#46d878', 'safe zone');
    if (b.gwSafe) ((ed && ed.gwSafe) || b.gwSafe).forEach(function (z, zi) { mark(z[0], z[1], zi ? '#6aa0ff' : '#ff7a6a', (zi ? 'bottom' : 'top') + ' safe zone'); });
    b.npcs.forEach(function (n) { mark(n.x, n.z, '#4fb4ff', n.name, true); });
  }
  if (typeof meListDraw === 'function') meListDraw(g);
  if (ME.info) ME.info.textContent = (ME.msg ? ME.msg + '   ' : '') + '3D view · Pan tool: drag = orbit, pinch = zoom, 2 fingers = move view · other tools: tap / drag on the ground';
}
function me3Toggle(on) {
  if (on === undefined) on = !ME3.on; if (on === ME3.on || !ME.root) return; ME3.on = on;
  if (on) {
    if (!ME3.dist) ME3.dist = Math.min(500, ((meEdit(false) && meEdit(false).R) || mapById(ME.id).R) * 1.5 + 20);
    ME.root.style.background = 'transparent'; ME.cv.style.background = 'transparent'; ME3.t = setInterval(me3Tick, 33); me3Tick();
  } else {
    clearInterval(ME3.t); ME3.t = null; ME.root.style.background = '#0b0d14'; ME.cv.style.background = ''; try { P.c.g.visible = true; } catch (e) {} meReload(ME.id, true);
  }
  if (ME3.btn) { ME3.btn.style.background = on ? '#b8860b' : '#222a44'; ME3.btn.textContent = on ? '🗺 2D view' : '🧊 3D view'; }
}
function meS(x, z) { if (ME3.on) return me3Proj(x, ME.level || 0, z); return [(x - ME.cx) * ME.zoom + ME.cv.width / 2, (z - ME.cz) * ME.zoom + ME.cv.height / 2]; }
function meW(sx, sy) { if (ME3.on) return me3Ray(sx, sy); return [(sx - ME.cv.width / 2) / ME.zoom + ME.cx, (sy - ME.cv.height / 2) / ME.zoom + ME.cz]; }
function meDraw() {
  if (!ME.on || !ME.base) return;
  if (ME3.on) { me3Draw(); return; }
  var cv = ME.cv, g = cv.getContext('2d'), b = ME.base, ed = meEdit(false), R = (ed && ed.R) || b.R, SR = (ed && ed.safeR != null) ? ed.safeR : b.safeR, pt, i;
  g.fillStyle = '#10131c'; g.fillRect(0, 0, cv.width, cv.height);
  var step = ME.zoom > 3 ? 10 : ME.zoom > 1 ? 20 : 50; g.strokeStyle = 'rgba(255,255,255,.06)'; g.lineWidth = 1;
  var a = meW(0, 0), z0 = meW(cv.width, cv.height);
  for (var gx = Math.floor(a[0] / step) * step; gx < z0[0]; gx += step) { pt = meS(gx, 0); g.beginPath(); g.moveTo(pt[0], 0); g.lineTo(pt[0], cv.height); g.stroke(); }
  for (var gz = Math.floor(a[1] / step) * step; gz < z0[1]; gz += step) { pt = meS(0, gz); g.beginPath(); g.moveTo(0, pt[1]); g.lineTo(cv.width, pt[1]); g.stroke(); }
  pt = meS(0, 0); g.fillStyle = '#1b2236'; g.beginPath(); g.arc(pt[0], pt[1], R * ME.zoom, 0, 6.2832); g.fill(); g.strokeStyle = '#5aa0ff'; g.lineWidth = 2; g.stroke();
  var sc = (ed && ed.safeC) || [0, 0], sp = meS(sc[0], sc[1]);
  g.fillStyle = 'rgba(80,220,120,.15)'; g.beginPath(); g.arc(sp[0], sp[1], SR * ME.zoom, 0, 6.2832); g.fill(); g.strokeStyle = '#46d878'; g.lineWidth = 1.5; g.stroke();
  if (b.gwSafe) {                                   // Guild War: two safe zones (top / bottom), draggable with the Move tool, size set below
    var gz = (ed && ed.gwSafe) || b.gwSafe; gz.forEach(function (z, zi) { var zp = meS(z[0], z[1]); g.fillStyle = zi ? 'rgba(80,130,230,.25)' : 'rgba(220,90,80,.25)'; g.beginPath(); g.arc(zp[0], zp[1], z[2] * ME.zoom, 0, 6.2832); g.fill(); g.strokeStyle = zi ? '#6aa0ff' : '#ff7a6a'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#fff'; g.font = '10px sans-serif'; g.fillText((zi ? 'bottom' : 'top') + ' safe zone r' + z[2], zp[0] - 30, zp[1] + 3); });
    var fp = meS(0, 0); g.fillStyle = '#ffd54f'; g.fillText('🚩 flag', fp[0] - 12, fp[1] - 6);
  }
  if (SR > 0) { g.strokeStyle = '#46d878'; g.lineWidth = 2; g.beginPath(); g.moveTo(sp[0] - 9, sp[1]); g.lineTo(sp[0] + 9, sp[1]); g.moveTo(sp[0], sp[1] - 9); g.lineTo(sp[0], sp[1] + 9); g.stroke(); g.fillStyle = '#9fffb8'; g.font = '10px sans-serif'; g.fillText('safe zone', sp[0] + 11, sp[1] - 4); }
  function dot(x, z, r, col, ring) { var p = meS(x, z); g.fillStyle = col; g.beginPath(); g.arc(p[0], p[1], Math.max(1.5, r * ME.zoom), 0, 6.2832); g.fill(); if (ring) { g.strokeStyle = ring; g.lineWidth = 1.5; g.stroke(); } }
  if (typeof meTerrDraw === 'function') meTerrDraw(g, ed);
  b.obs.forEach(function (o) { if (o.tag === 'ed' || (o.tag === 'bd' && ed && ed.nb)) return; if ((o.tag === 'sc' || o.tag === 'rk') && b.frozenDecor) return; dot(o.x, o.z, o.r, o.tag ? '#5f7a66' : '#7d8493'); });
  var bs = (ed && ed.bs) || (ed && ed.blocks && ed.blocks.length ? 2 : 1);
  if (/^b(place|fill|break|tree)$/.test(ME.tool) && ME.zoom * bs >= 8) { g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1; for (var bx = Math.floor(a[0] / bs) * bs; bx < z0[0]; bx += bs) { pt = meS(bx, 0); g.beginPath(); g.moveTo(pt[0], 0); g.lineTo(pt[0], cv.height); g.stroke(); } for (var bz = Math.floor(a[1] / bs) * bs; bz < z0[1]; bz += bs) { pt = meS(0, bz); g.beginPath(); g.moveTo(0, pt[1]); g.lineTo(cv.width, pt[1]); g.stroke(); } }
  if (ed && ed.blocks && ed.blocks.length) {
    var tp = {}, cs = bs * ME.zoom; ed.blocks.forEach(function (k) { var kk = k[0] + ',' + k[1], o = tp[kk]; if (!o || k[2] > o[2]) tp[kk] = k; });
    Object.keys(tp).forEach(function (kk) { var k = tp[kk], p = meS(k[0] * bs, k[1] * bs); if (p[0] < -cs || p[1] < -cs || p[0] > cv.width || p[1] > cv.height) return;
      g.fillStyle = '#' + ('000000' + (BL_TYPES[k[3]] || BL_TYPES[2])[1].toString(16)).slice(-6); g.fillRect(p[0], p[1], cs + 0.6, cs + 0.6);
      g.fillStyle = 'rgba(255,255,255,' + Math.min(0.5, k[2] * 0.07) + ')'; g.fillRect(p[0], p[1], cs + 0.6, cs + 0.6);
      if (cs >= 16) { g.fillStyle = '#000'; g.font = '10px sans-serif'; g.fillText(String(k[2] + 1), p[0] + 3, p[1] + 11); } });
  }
  if (ed && ed.floors) ed.floors.forEach(function (f) { if ((f[5] | 0) & 1) return; var p1 = meS(Math.min(f[0], f[2]), Math.min(f[1], f[3])), p2 = meS(Math.max(f[0], f[2]), Math.max(f[1], f[3])); g.globalAlpha = meDim(f[4]) * 0.9; g.fillStyle = 'rgba(150,120,80,.45)'; g.fillRect(p1[0], p1[1], p2[0] - p1[0], p2[1] - p1[1]); g.strokeStyle = '#d9b36a'; g.lineWidth = 2; g.strokeRect(p1[0], p1[1], p2[0] - p1[0], p2[1] - p1[1]); g.fillStyle = '#ffe9a8'; g.font = '11px sans-serif'; g.fillText('floor y=' + f[4], p1[0] + 4, p1[1] + 13); g.globalAlpha = 1; [[f[0], f[1]], [f[2], f[3]], [f[0], f[3]], [f[2], f[1]]].forEach(function (c) { var q = meS(c[0], c[1]); g.fillStyle = '#ffd54f'; g.beginPath(); g.arc(q[0], q[1], 4, 0, 6.2832); g.fill(); }); });
  if (ed && ed.decor) ed.decor.forEach(function (d) {
    if ((d[11] | 0) & 1) return;
    g.globalAlpha = meDim(d[5]);
    if (d[0] === 'cube' || d[0] === 'stairs' || d[0] === 'rstairs' || d[0] === 'roadtile' || d[0] === 'roadtile2') {
      var p = meS(d[1], d[2]), a = d[4] || 0, sx = d[3] * ME.zoom, st = d[0] === 'stairs' || d[0] === 'rstairs', hw = sx, hl = st ? ((d[7] || 3 * d[3]) / 2) * ME.zoom : sx; g.save(); g.translate(p[0], p[1]); g.rotate(-a); g.fillStyle = ME_KIND[d[0]][1]; g.fillRect(-hl, -hw, 2 * hl, 2 * hw); g.strokeStyle = '#ffffff88'; g.lineWidth = 1.5; g.strokeRect(-hl, -hw, 2 * hl, 2 * hw);
      if (st) { var nst = Math.max(6, Math.round((d[6] || 2.4 * d[3]) / 0.6)); g.strokeStyle = '#7a6a4a'; g.lineWidth = 1; for (var q = 1; q < nst; q++) { g.beginPath(); g.moveTo(-hl + q * 2 * hl / nst, -hw); g.lineTo(-hl + q * 2 * hl / nst, hw); g.stroke(); } g.fillStyle = '#5a4a2a'; g.beginPath(); g.moveTo(hl * 0.9, 0); g.lineTo(hl * 0.9 - Math.max(8, hw * 0.6), -Math.max(5, hw * 0.35)); g.lineTo(hl * 0.9 - Math.max(8, hw * 0.6), Math.max(5, hw * 0.35)); g.fill(); g.fillStyle = '#ffe9a8'; g.font = '10px sans-serif'; g.fillText('up y+' + (d[6] || +(2.4 * d[3]).toFixed(1)), -hl + 3, 11); }
      g.restore();
    } else dot(d[1], d[2], d[3], (ME_KIND[d[0]] || [0, '#ccc'])[1], '#ffffff55'); g.globalAlpha = 1; });
  if (ed && ed.walls) ed.walls.forEach(function (w) { if ((w[8] | 0) & 1) return; g.globalAlpha = meDim(w[4]); var p1 = meS(w[0], w[1]), p2 = meS(w[2], w[3]); g.strokeStyle = w[5] ? '#b28cff' : '#d0c8b0'; if (w[5]) g.setLineDash([8, 6]); g.lineWidth = Math.max(2, 1.2 * ME.zoom); g.lineCap = 'round'; g.beginPath(); g.moveTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.stroke(); g.setLineDash([]); g.fillStyle = '#ffd54f'; [p1, p2].forEach(function (q) { g.beginPath(); g.arc(q[0], q[1], 4, 0, 6.2832); g.fill(); }); g.globalAlpha = 1; });
  if (ME.wallA) dot(ME.wallA[0], ME.wallA[1], 0.8, '#ffffff');
  var mobs = (ed && ed.spawns) ? ed.spawns.map(function (s) { return { key: s[0], x: s[1], z: s[2], y: s[3], boss: !!(ENEMY_TYPES[s[0]] && ENEMY_TYPES[s[0]].boss), ed: 1 }; }) : b.mobs;
  mobs.forEach(function (s) { dot(s.x, s.z, s.boss ? 3 : 1.6, meColor(s.key), s.boss ? '#fff' : (s.ed ? '#000' : null)); });
  b.npcs.forEach(function (n) { var p = meS(n.x, n.z); g.fillStyle = '#4fb4ff'; g.fillRect(p[0] - 4, p[1] - 4, 8, 8); if (ME.zoom >= 1.2) { g.fillStyle = '#bfe3ff'; g.font = '10px sans-serif'; g.fillText(n.name, p[0] + 6, p[1] + 3); } });
  var pp = (ed && ed.portal) || b.portal, p3 = meS(pp[0], pp[1]); if (!(ed && ed.noPortal)) { g.fillStyle = '#c070ff'; g.beginPath(); g.moveTo(p3[0], p3[1] - 9); g.lineTo(p3[0] + 7, p3[1]); g.lineTo(p3[0], p3[1] + 9); g.lineTo(p3[0] - 7, p3[1]); g.closePath(); g.fill(); }
  var c = meS(ME.pt ? ME.pt[0] : 0, ME.pt ? ME.pt[1] : 0);
  if (typeof meListDraw === 'function') meListDraw(g);
  if (ME.info) ME.info.textContent = (ME.msg ? ME.msg + '   ' : '') + 'R ' + R + '  safe ' + SR + '  props ' + (ed && ed.decor ? ed.decor.length : b.obs.filter(function (o) { return o.tag === 'sc' || o.tag === 'rk'; }).length) + '  walls ' + ((ed && ed.walls) ? ed.walls.length : 0) + '  floors ' + ((ed && ed.floors) ? ed.floors.length : 0) + '  height ' + ME.level + '  mobs ' + mobs.length + '  npcs ' + b.npcs.length + '   ' + (ME.pt ? 'x ' + ME.pt[0].toFixed(1) + ' z ' + ME.pt[1].toFixed(1) : '');
}
function meNearest(x, z) {
  var ed = meEdit(false), best = null, tol = 16 / ME.zoom + 0.8;
  function consider(kind, idx, d) { if (d < tol && (!best || d < best.d)) best = { kind: kind, idx: idx, d: d }; }
  if (ed) {
    (ed.decor || []).forEach(function (o, i) { if ((o[11] | 0) & 1) return; consider('decor', i, Math.max(0, Math.hypot(o[1] - x, o[2] - z) - o[3])); });
    (ed.floors || []).forEach(function (f, i) {
      if ((f[5] | 0) & 1) return;
      var cs = [[f[0], f[1], 0, 1], [f[2], f[3], 2, 3], [f[0], f[3], 0, 3], [f[2], f[1], 2, 1]], hit = false;
      cs.forEach(function (c) { var d = Math.hypot(c[0] - x, c[1] - z); if (d < tol && (!best || d - 0.6 < best.d)) { best = { kind: 'floor', idx: i, d: d - 0.6, cx: c[2], cz: c[3] }; hit = true; } });
      if (!hit && x >= Math.min(f[0], f[2]) && x <= Math.max(f[0], f[2]) && z >= Math.min(f[1], f[3]) && z <= Math.max(f[1], f[3])) consider('floor', i, tol * 0.95);
    });
    (ed.spawns || []).forEach(function (o, i) { consider('spawn', i, Math.hypot(o[1] - x, o[2] - z)); });
    (ed.walls || []).forEach(function (w, i) { if ((w[8] | 0) & 1) return; var dx = w[2] - w[0], dz = w[3] - w[1], L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - w[0]) * dx + (z - w[1]) * dz) / L2)); var d0 = Math.hypot(w[0] - x, w[1] - z), d1 = Math.hypot(w[2] - x, w[3] - z);
      if (Math.min(d0, d1) < tol) { var bb = { kind: 'wall', idx: i, d: Math.min(d0, d1) - 0.5, end: d0 <= d1 ? 0 : 1 }; if (!best || bb.d < best.d) best = bb; } else consider('wall', i, Math.hypot(w[0] + dx * t - x, w[1] + dz * t - z)); });
  }
  return best;
}
function meBCols(ed) { var c = {}; (ed.blocks || []).forEach(function (k) { var key = k[0] + ',' + k[1]; (c[key] = c[key] || []).push(k[2]); }); return c; }
function meBlockTap(x, z) {
  var t = ME.tool, ed0 = meEdit(false), bs = (ed0 && ed0.bs) || (ed0 && ed0.blocks && ed0.blocks.length ? 2 : 1), i = Math.floor(x / bs), j = Math.floor(z / bs), n;
  if (t === 'bfill') { if (!ME.wallA) { ME.wallA = [i, j]; ME.msg = 'Tap the opposite corner to fill.'; meDraw(); return; } }
  meUndoPush(); var ed = meEdit(true); ed.blocks = ed.blocks || []; ed.bs = bs; var cols = meBCols(ed), key = i + ',' + j;
  if (t === 'bplace') {
    var ks = cols[key] || [], k = ME.layer; if (ks.indexOf(k) >= 0) k = Math.max.apply(null, ks) + 1;
    for (n = 0; n < ME.stack; n++) if (ks.indexOf(k + n) < 0) ed.blocks.push([i, j, k + n, ME.btype]);
    ME.msg = 'Placed ' + ME.stack + ' block(s) at layer ' + k + ' (tap the same cell again to stack on top).';
  } else if (t === 'btree') {
    var tk = cols[key] || [], base = tk.length ? Math.max.apply(null, tk) + 1 : ME.layer, ci0 = i, cj0 = j, nb = 0;
    function put(a, b, k, ty) { var kk2 = cols[a + ',' + b] || []; if (kk2.indexOf(k) < 0) { ed.blocks.push([a, b, k, ty]); (cols[a + ',' + b] = kk2).push(k); nb++; } }
    for (n = 0; n < 5; n++) put(ci0, cj0, base + n, 6);
    for (var ly = 3; ly <= 6; ly++) { var rr = ly <= 4 ? 2 : (ly === 5 ? 1 : 0); for (var da = -rr; da <= rr; da++) for (var db = -rr; db <= rr; db++) { if (ly <= 4 && Math.abs(da) === 2 && Math.abs(db) === 2) continue; if (ly === 6 && (da && db)) continue; put(ci0 + da, cj0 + db, base + ly, 7); } }
    ME.msg = 'Planted a tree (' + nb + ' blocks).';
  } else if (t === 'bbreak') {
    var ks2 = cols[key] || [], top = ks2.length ? Math.max.apply(null, ks2) : -1, hit = -1;
    ed.blocks.forEach(function (b, q) { if (b[0] === i && b[1] === j && b[2] === top) hit = q; });
    if (hit >= 0) { ed.blocks.splice(hit, 1); ME.msg = 'Broke the top block of that column.'; } else ME.msg = 'No block there.';
  } else {
    var a = ME.wallA, i1 = Math.min(a[0], i), i2 = Math.max(a[0], i), j1 = Math.min(a[1], j), j2 = Math.max(a[1], j), add = 0; ME.wallA = null;
    for (var ci = i1; ci <= i2 && add < 30000; ci++) for (var cj = j1; cj <= j2 && add < 30000; cj++) {
      if (ME.hollow && ci !== i1 && ci !== i2 && cj !== j1 && cj !== j2) continue;
      var kk = cols[ci + ',' + cj] || [];
      for (n = 0; n < ME.stack; n++) if (kk.indexOf(ME.layer + n) < 0) { ed.blocks.push([ci, cj, ME.layer + n, ME.btype]); add++; }
    }
    ME.msg = 'Filled ' + add + ' blocks' + (add >= 30000 ? ' (limit reached)' : '') + (ME.hollow ? ' (walls only)' : '') + '.';
  }
  meSaveWip(); meDraw();
}
function meTap(x, z) {
  var t = ME.tool, ed;
  ME.lastTap = [x, z];
  if (typeof melArrowTap === 'function' && melArrowTap(x, z)) return;
  if (t === 'pan') { if (typeof MEL !== 'undefined' && MEL.open) melTapSelect(x, z); return; }
  if (/^t(hill|mount|lake|erase)$/.test(t)) { meTerrTap(x, z); return; }
  if (t === 'bplace' || t === 'bfill' || t === 'bbreak' || t === 'btree') { meBlockTap(x, z); return; }
  if (t === 'rotate') { var hr = meNearest(x, z); if (hr && hr.kind === 'decor' && meHitLocked(hr)) ME.msg = '🔒 Locked item - unlock it in the Obstacles list.'; else if (hr && hr.kind === 'decor') { meUndoPush(); var dd = meEdit(true).decor[hr.idx]; dd[4] = +(((dd[4] || 0) + Math.PI / 2) % (2 * Math.PI)).toFixed(3); ME.msg = 'Rotated 90° (' + dd[0] + ').'; meSaveWip(); } else ME.msg = 'Tap a prop to rotate it.'; meDraw(); return; }
  if (ME_KIND[t]) { if (/^roadtile/.test(t)) { var ts = 2 * (ME.size || ME_KIND[t][0]); x = Math.round(x / ts) * ts; z = Math.round(z / ts) * ts; ME.msg = 'Road tile snapped to the tile grid - tap the next square to continue the road.'; } meUndoPush(); meFreezeDecor(); ed = meEdit(true); var nd = [t, +x.toFixed(1), +z.toFixed(1), +(ME.size || ME_KIND[t][0]).toFixed(2)]; if (ME.level) { nd.push(0, ME.level); } ed.decor.push(nd); }
  else if (t === 'wall') { if (!ME.wallA) { ME.wallA = [x, z]; ME.msg = 'Tap the wall end point.'; } else { meUndoPush(); ed = meEdit(true); ed.walls = ed.walls || []; var nw = [+ME.wallA[0].toFixed(1), +ME.wallA[1].toFixed(1), +x.toFixed(1), +z.toFixed(1)]; if (ME.level) nw.push(ME.level); ed.walls.push(nw); ME.wallA = null; ME.msg = ''; } }
  else if (t === 'stairs2') {      // auto stairs: tap near a floor edge - the stairs snap to that edge, reach exactly up to that floor's height and start from whatever surface is below
    var fl = (meEdit(false) && meEdit(false).floors) || [], s = 3, bestE = null;
    fl.forEach(function (f) {
      var x1 = Math.min(f[0], f[2]), x2 = Math.max(f[0], f[2]), z1 = Math.min(f[1], f[3]), z2 = Math.max(f[1], f[3]);
      var cx = Math.max(x1 + s, Math.min(x2 - s, x)), cz = Math.max(z1 + s, Math.min(z2 - s, z));
      [[x1, cz, 0, 1, 0], [x2, cz, Math.PI, -1, 0], [cx, z1, -Math.PI / 2, 0, 1], [cx, z2, Math.PI / 2, 0, -1]].forEach(function (e) {
        var d = Math.hypot(e[0] - x, e[1] - z); if (!bestE || d < bestE.d) bestE = { d: d, f: f, x: e[0], z: e[1], r: e[2], nx: e[3], nz: e[4] };
      });
    });
    meUndoPush(); meFreezeDecor(); var ed2 = meEdit(true), nd2;
    if (bestE && bestE.d < 40) {
      var H = bestE.f[4], base = 0, SL = 6, SR = H;
      for (var it = 0; it < 2; it++) {     // the surface under the low end (another floor, or the ground)
        SR = Math.max(1, H - base); SL = Math.max(6, SR / 0.7);
        var sx = bestE.x - bestE.nx * SL, sz = bestE.z - bestE.nz * SL; base = 0;
        fl.forEach(function (f) { if (f !== bestE.f && f[4] < H - 0.4 && sx >= Math.min(f[0], f[2]) && sx <= Math.max(f[0], f[2]) && sz >= Math.min(f[1], f[3]) && sz <= Math.max(f[1], f[3]) && f[4] > base) base = f[4]; });
      }
      SR = Math.max(1, H - base); SL = Math.max(6, SR / 0.7);
      nd2 = ['rstairs', +(bestE.x - bestE.nx * SL / 2).toFixed(1), +(bestE.z - bestE.nz * SL / 2).toFixed(1), s, +(bestE.r < 0 ? bestE.r + 2 * Math.PI : bestE.r).toFixed(3), +base.toFixed(2), +SR.toFixed(2), +SL.toFixed(1)];
      ME.msg = 'Stairs placed against the floor at y=' + H + ' (rise ' + nd2[6] + ', ' + nd2[7] + ' long, starts at y=' + nd2[5] + ').';
    } else { nd2 = ['rstairs', +x.toFixed(1), +z.toFixed(1), s, 0, ME.level || 0, 6, 9]; ME.msg = 'No floor nearby - placed a loose stairs (rise 6). Add a floor first, then tap near its edge.'; }
    ed2.decor.push(nd2);
  }
  else if (t === 'fheight' || t === 'pick') {
    var fl2 = (meEdit(false) && meEdit(false).floors) || [], hit2 = -1, hh = -1;
    fl2.forEach(function (f, q) { if (x >= Math.min(f[0], f[2]) && x <= Math.max(f[0], f[2]) && z >= Math.min(f[1], f[3]) && z <= Math.max(f[1], f[3]) && f[4] > hh) { hh = f[4]; hit2 = q; } });
    if (t === 'pick') { ME.level = hit2 >= 0 ? hh : 0; if (ME.hi) ME.hi.value = ME.level; ME.msg = hit2 >= 0 ? 'Height set to ' + hh + ' (that floor). New objects stand on it.' : 'Height set to 0 (ground).'; }
    else if (hit2 < 0) ME.msg = 'Tap inside a floor to change its height.';
    else { meUndoPush(); meEdit(true).floors[hit2][4] = ME.floorH; ME.msg = 'Floor height set to ' + ME.floorH + '. (Stairs already placed keep their old rise - delete and re-place them.)'; }
  }
  else if (t === 'iwall') { if (!ME.wallA) { ME.wallA = [x, z]; ME.msg = 'Tap the invisible wall end point.'; } else { meUndoPush(); ed = meEdit(true); ed.walls = ed.walls || []; ed.walls.push([+ME.wallA[0].toFixed(1), +ME.wallA[1].toFixed(1), +x.toFixed(1), +z.toFixed(1), ME.level || 0, 1]); ME.wallA = null; ME.msg = 'Invisible wall added (blocks movement, not visible).'; } }
  else if (t === 'floor') { if (!ME.wallA) { ME.wallA = [x, z]; ME.msg = 'Tap the opposite corner of the floor.'; } else { meUndoPush(); ed = meEdit(true); ed.floors = ed.floors || []; var fh = ME.floorH; ed.floors.push([+Math.min(ME.wallA[0], x).toFixed(1), +Math.min(ME.wallA[1], z).toFixed(1), +Math.max(ME.wallA[0], x).toFixed(1), +Math.max(ME.wallA[1], z).toFixed(1), fh]); ME.wallA = null; ME.msg = 'Floor added at height ' + fh + '. Use Pick height on it to build on top.'; } }
  else if (t === 'mob') { if (!ME.mob) { ME.msg = 'Pick a mob type first.'; } else { meUndoPush(); meFreezeMobs(); ed = meEdit(true); var ns = [ME.mob, +x.toFixed(1), +z.toFixed(1)]; if (ME.level) ns.push(ME.level); ed.spawns.push(ns); } }
  else if (t === 'portal') { meUndoPush(); ed = meEdit(true); ed.portal = [+x.toFixed(1), +z.toFixed(1)]; delete ed.noPortal; }
  else if (t === 'erase') {
    var hp0 = meNearestMisc(x, z), ed0 = meEdit(false);
    if (hp0 && hp0.kind === 'portal' && !(ed0 && ed0.noPortal) && !(meNearest(x, z))) { meUndoPush(); meEdit(true).noPortal = true; meSaveWip(); meReload(ME.id, true); ME.msg = 'Portal removed from this map. (Use 🌀 Restore portal to bring it back.)'; return; }
    meUndoPush(); meUnlockAll(); var h = meNearest(x, z); ed = meEdit(true);
    if (h && meHitLocked(h)) ME.msg = '🔒 Locked item - unlock it in the Obstacles list.';
    else if (h) { meSplice(h.kind === 'decor' ? 'd' : h.kind === 'spawn' ? 's' : h.kind === 'floor' ? 'f' : 'w', h.idx); } else ME.msg = 'Nothing editable here.';
  }
  meSaveWip(); meDraw();
}
function meHitLocked(h) { var ed = meEdit(false); if (!ed || !h) return false; var a = h.kind === 'decor' ? ed.decor : h.kind === 'wall' ? ed.walls : h.kind === 'floor' ? ed.floors : null; return !!(a && a[h.idx] && (meFlagsOf(h.kind === 'decor' ? 'd' : h.kind === 'wall' ? 'w' : 'f', a[h.idx]) & 2)); }
function meNearestMisc(x, z) {      // portal, safe-zone centre and NPCs (they exist in every map, so they need no unlocking)
  var ed = meEdit(false), tol = 18 / ME.zoom + 0.8, best = null;
  function c(kind, name, d) { if (d < tol && (!best || d < best.d)) best = { kind: kind, name: name, d: d }; }
  var pp = (ed && ed.portal) || ME.base.portal; if (!(ed && ed.noPortal)) c('portal', null, Math.hypot(pp[0] - x, pp[1] - z) - 1);
  var sc = (ed && ed.safeC) || [0, 0], SR = (ed && ed.safeR != null) ? ed.safeR : ME.base.safeR; if (SR > 0) c('safe', null, Math.hypot(sc[0] - x, sc[1] - z) - 1);
  if (ME.base.gwSafe) { var gz = (ed && ed.gwSafe) || ME.base.gwSafe; gz.forEach(function (q, zi) { c('gws' + zi, null, Math.hypot(q[0] - x, q[1] - z) - 1); }); }
  ME.base.npcs.forEach(function (n) { c('npc', n.name, Math.hypot(n.x - x, n.z - z) - 0.5); });
  return best;
}
function meDragStart(x, z) { if (ME.tool !== 'move') return false; var hm = meNearestMisc(x, z); if (hm) { meUndoPush(); meEdit(true); ME.drag = hm; return true; } meUndoPush(); meUnlockAll(); var h = meNearest(x, z); if (!h) return false; if (meHitLocked(h)) { ME.msg = '🔒 Locked item - unlock it in the Obstacles list to move it.'; ME_UNDO.pop(); meDraw(); return false; } ME.drag = h; return true; }
function meDragMove(x, z) {
  var h = ME.drag, ed = meEdit(false); if (!h || !ed) return;
  if (h.kind === 'portal') { ed.portal = [+x.toFixed(1), +z.toFixed(1)]; h.moved = 1; }
  else if (/^gws[01]$/.test(h.kind)) { if (!ed.gwSafe) ed.gwSafe = ME.base.gwSafe.map(function (z) { return z.slice(); }); var zi2 = +h.kind.slice(3); ed.gwSafe[zi2][0] = +x.toFixed(1); ed.gwSafe[zi2][1] = +z.toFixed(1); h.moved = 1; }
  else if (h.kind === 'safe') { ed.safeC = [+x.toFixed(1), +z.toFixed(1)]; h.moved = 1; }
  else if (h.kind === 'npc') { ed.npcs = ed.npcs || {}; ed.npcs[h.name] = [+x.toFixed(1), +z.toFixed(1)]; ME.base.npcs.forEach(function (n) { if (n.name === h.name) { n.x = x; n.z = z; } }); h.moved = 1; }
  else if (h.kind === 'decor') { ed.decor[h.idx][1] = +x.toFixed(1); ed.decor[h.idx][2] = +z.toFixed(1); }
  else if (h.kind === 'spawn') { ed.spawns[h.idx][1] = +x.toFixed(1); ed.spawns[h.idx][2] = +z.toFixed(1); }
  else if (h.kind === 'floor') {
    var f = ed.floors[h.idx];
    if (h.cx != null) { f[h.cx] = +x.toFixed(1); f[h.cz] = +z.toFixed(1); }
    else { if (h.lx == null) { h.lx = x; h.lz = z; } var ddx = +(x - h.lx).toFixed(1), ddz = +(z - h.lz).toFixed(1); f[0] += ddx; f[2] += ddx; f[1] += ddz; f[3] += ddz; f[0] = +f[0].toFixed(1); f[2] = +f[2].toFixed(1); f[1] = +f[1].toFixed(1); f[3] = +f[3].toFixed(1); h.lx += ddx; h.lz += ddz; }
  }
  else if (h.end != null) { var we = ed.walls[h.idx]; we[h.end * 2] = +x.toFixed(1); we[h.end * 2 + 1] = +z.toFixed(1); }
  else { var w = ed.walls[h.idx], dx = w[2] - w[0], dz = w[3] - w[1], mx = (w[0] + w[2]) / 2, mz = (w[1] + w[3]) / 2; w[0] = +(x - dx / 2).toFixed(1); w[1] = +(z - dz / 2).toFixed(1); w[2] = +(x + dx / 2).toFixed(1); w[3] = +(z + dz / 2).toFixed(1); }
  meDraw();
}
function meResize(R, SR, scaleObjs) {
  var m = mapById(ME.id), old = (meEdit(false) && meEdit(false).R) || m._R0 || m.R; R = Math.max(40, Math.min(1200, R | 0)); SR = Math.max(0, Math.min(R - 10, +SR || 0));
  meUndoPush(); var ed = meEdit(true), k = R / old;
  if (scaleObjs && k !== 1) {
    meUnlockAll(); ed = meEdit(true);
    ed.decor.forEach(function (d) { d[1] = +(d[1] * k).toFixed(1); d[2] = +(d[2] * k).toFixed(1); });
    ed.spawns.forEach(function (d) { d[1] = +(d[1] * k).toFixed(1); d[2] = +(d[2] * k).toFixed(1); });
    (ed.walls || []).forEach(function (w) { for (var i = 0; i < 4; i++) w[i] = +(w[i] * k).toFixed(1); });
    (ed.floors || []).forEach(function (w) { for (var i = 0; i < 4; i++) w[i] = +(w[i] * k).toFixed(1); });
    if (ed.portal) ed.portal = [+(ed.portal[0] * k).toFixed(1), +(ed.portal[1] * k).toFixed(1)];
    if (ed.safeC) ed.safeC = [+(ed.safeC[0] * k).toFixed(1), +(ed.safeC[1] * k).toFixed(1)];
    if (ed.terr && ed.terr.h) ed.terr.h.forEach(function (q) { q[0] = +(q[0] * k).toFixed(1); q[1] = +(q[1] * k).toFixed(1); q[2] = +(q[2] * k).toFixed(1); });
    if (ed.npcs) for (var nn in ed.npcs) ed.npcs[nn] = [+(ed.npcs[nn][0] * k).toFixed(1), +(ed.npcs[nn][1] * k).toFixed(1)];
  }
  ed.R = R; ed.safeR = SR; meSaveWip(); meReload(ME.id, true); ME.msg = 'Resized to R ' + R + (scaleObjs ? ' (objects scaled x' + k.toFixed(2) + ')' : '') + '.'; meDraw();
}

/* ---- New map / edit info / delete (custom maps are saved in custom_maps.js) ---- */
function meCustomIds() { return CUSTOM_DEFS.map(function (d) { return d.id; }); }
function meCustomFile() {
  var s = "/* custom_maps.js - maps created with 'New map' in the Map Editor (generated: use Save code in the editor and paste over this whole file) */\n";
  CUSTOM_DEFS.forEach(function (d) { s += 'defCustomMap(' + JSON.stringify(d) + ');\n'; });
  return s + meFooter(meCustomIds());
}
function meNewMapDialog(editId) {
  var cur = editId ? CUSTOM_DEFS.filter(function (d) { return d.id === editId; })[0] : null; if (editId && !cur) return;
  var d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:230;background:rgba(5,7,14,.96);color:#fff;font:13px sans-serif;overflow:auto;padding:12px;box-sizing:border-box';
  function mk(tag, css, text, parent) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; (parent || d).appendChild(e); return e; }
  var ic = 'width:100%;padding:8px;margin:2px 0 8px;background:#222a44;color:#fff;border:1px solid #556;border-radius:7px;box-sizing:border-box;font-size:14px';
  mk('div', 'font-size:17px;font-weight:800;margin-bottom:8px', cur ? 'Edit map info: ' + cur.id : '🆕 Create a new map');
  mk('div', null, 'Map name'); var nm = mk('input', ic, null); nm.value = cur ? cur.name : ''; nm.placeholder = 'e.g. Crystal Cave';
  mk('div', null, 'Level needed to enter'); var lv = mk('input', ic, null); lv.type = 'number'; lv.value = cur ? cur.min : 1;
  var sz = null, sf = null;
  if (!cur) { mk('div', null, 'Map size (radius R, 40 - 1200)'); sz = mk('input', ic, null); sz.type = 'number'; sz.value = 200; mk('div', null, 'Safe zone radius'); sf = mk('input', ic, null); sf.type = 'number'; sf.value = 24; }
  else mk('div', 'color:#9fd8ff;margin-bottom:8px', 'Size and safe zone: use "Apply resize" in the editor.');
  mk('div', null, 'Look'); var th = mk('select', ic, null); Object.keys(CUSTOM_THEMES).forEach(function (k) { var o = document.createElement('option'); o.value = k; o.textContent = CUSTOM_THEMES[k].n; th.appendChild(o); }); th.value = cur ? cur.theme || 'grass' : 'grass';
  mk('div', null, 'Trees and rocks'); var pr = mk('select', ic, null); [['0', 'None (empty map - build it yourself)'], ['1', 'Few'], ['2', 'Normal'], ['3', 'Many']].forEach(function (a) { var o = document.createElement('option'); o.value = a[0]; o.textContent = a[1]; pr.appendChild(o); }); pr.value = cur && cur.props != null ? cur.props : 2;
  mk('div', null, 'Monsters: copy the regular monster list from'); var mb = mk('select', ic, null);
  var o0 = document.createElement('option'); o0.value = ''; o0.textContent = 'No monsters (place them yourself with the mob tool)'; mb.appendChild(o0);
  MAPS.forEach(function (m) { if (m.custom || m.arena || m.gw || m.starter || !m.enemies) return; var o = document.createElement('option'); o.value = m.id; o.textContent = m.name + ' (Lv ' + (ENEMY_TYPES[m.enemies[0]] ? ENEMY_TYPES[m.enemies[0]].lvl : '?') + '+)'; mb.appendChild(o); });
  if (cur) { var o1 = document.createElement('option'); o1.value = '_keep'; o1.textContent = 'Keep the current monsters'; mb.insertBefore(o1, mb.firstChild); mb.value = cur.noMobs ? '' : '_keep'; } else mb.value = 'plains';
  var wl = mk('label', 'display:block;margin:4px 0 10px', null), wb = mk('input', null, null, wl); wb.type = 'checkbox'; wb.checked = !(cur && cur.wb === false); wl.appendChild(document.createTextNode(' Allow the World Boss to appear here'));
  var msg = mk('div', 'color:#ff9a9a;min-height:16px;margin-bottom:6px');
  var row = mk('div', 'display:flex;gap:8px');
  var ok = mk('button', 'flex:1;padding:12px;border-radius:9px;border:0;background:#1f7a3a;color:#fff;font-weight:800;font-size:15px', cur ? 'Save info' : 'Create map', row);
  var cn = mk('button', 'padding:12px 18px;border-radius:9px;border:0;background:#8a1a2a;color:#fff;font-weight:800;font-size:15px', 'Cancel', row); cn.addEventListener('click', function () { d.remove(); });
  ok.addEventListener('click', function () {
    var name = nm.value.trim(); if (!name) { msg.textContent = 'Type a map name.'; return; }
    var en = cur ? cur.enemies : [], noMobs = false;
    if (mb.value === '_keep') { en = cur.enemies; noMobs = !!cur.noMobs; }
    else if (mb.value) { var sm = mapById(mb.value); en = (sm.enemies || []).filter(function (k) { return ENEMY_TYPES[k] && !ENEMY_TYPES[k].boss; }); }
    else { en = ['goblin']; noMobs = true; }
    var def = cur ? Object.assign({}, cur) : { id: customId(name, function (i) { return MAPS.some(function (m) { return m.id === i; }); }), R: Math.max(40, Math.min(1200, (+sz.value) | 0 || 200)), safeR: Math.max(0, +sf.value || 24) };
    def.name = name; def.min = Math.max(1, (+lv.value) | 0 || 1); def.theme = th.value; def.props = +pr.value; def.enemies = en; def.noMobs = noMobs; def.wb = wb.checked ? undefined : false; if (def.wb === undefined) delete def.wb;
    if (!cur) def.safeR = Math.min(def.safeR, def.R - 10);
    meUndoPush();
    var m = defCustomMap(def); if (!m) { msg.textContent = 'Could not create the map.'; return; }
    if (!cur) { m._R0 = m.R; m._S0 = m.safeR; }
    meSaveWip(); d.remove(); meUI(); ME.sel.value = def.id; meReload(def.id); ME.msg = (cur ? 'Updated ' : 'Created ') + name + ' (id ' + def.id + '). Build it, then 💾 Save code -> paste the custom_maps.js block over src/js/custom_maps.js.'; meDraw();
  });
  document.body.appendChild(d);
}
function meDeleteCustom() {
  var id = ME.id, d = CUSTOM_DEFS.filter(function (q) { return q.id === id; })[0]; if (!d) { ME.msg = 'Only maps you created with New map can be deleted.'; meDraw(); return; }
  if (!ME.delArm) { ME.delArm = true; ME.delBtn.textContent = '⚠ Tap again to DELETE'; setTimeout(function () { ME.delArm = false; if (ME.delBtn) ME.delBtn.textContent = '🗑 Delete this map'; }, 4000); return; }
  ME.delArm = false; ME.delBtn.textContent = '🗑 Delete this map'; meUndoPush();
  for (var i = MAPS.length - 1; i >= 0; i--) if (MAPS[i].id === id) MAPS.splice(i, 1);
  for (var j = CUSTOM_DEFS.length - 1; j >= 0; j--) if (CUSTOM_DEFS[j].id === id) CUSTOM_DEFS.splice(j, 1);
  delete MAP_EDITS[id]; meSaveWip(); meUI(); ME.sel.value = 'plains'; meReload('plains'); ME.msg = 'Deleted map ' + d.name + '. Save code to make it permanent.'; meDraw();
}
var ME_MARK0 = '/* >>> MAP EDITOR EDITS (generated by three_bundle_map_editor.html - re-import this file in the editor to change them) >>> */', ME_MARK1 = '/* <<< MAP EDITOR EDITS <<< */';
function meStrip(t) { var a = t.indexOf(ME_MARK0), b = t.indexOf(ME_MARK1); if (a < 0 || b < a) return t; return (t.slice(0, a).replace(/\s+$/, '') + '\n' + t.slice(b + ME_MARK1.length).replace(/^\s+/, '')).replace(/\s+$/, '') + '\n'; }
function meFooter(ids) {
  var l = ids.filter(function (k) { return MAP_EDITS[k] && Object.keys(MAP_EDITS[k]).length; }); if (!l.length) return '';
  var s = '\n' + ME_MARK0 + '\nvar MAP_EDITS = (typeof MAP_EDITS !== \'undefined\' && MAP_EDITS) || {};\n';
  var co = {}; l.forEach(function (k) { s += 'MAP_EDITS[' + JSON.stringify(k) + '] = ' + JSON.stringify(MAP_EDITS[k]) + ';\n'; if (typeof coUsedIn === 'function') Object.assign(co, coUsedIn(MAP_EDITS[k].decor)); });
  if (Object.keys(co).length) s += '(typeof coDefine === \'function\' ? coDefine : function (o) { (window.CO_PEND = window.CO_PEND || []).push(o); })(' + JSON.stringify(co) + ');   // your own Object-maker objects used on these maps\n';
  return s + ME_MARK1 + '\n';
}
function meSaveDialog() {
  var d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:220;background:#0b0d14;color:#fff;font:12px sans-serif;display:flex;flex-direction:column;overflow:auto;padding:8px;box-sizing:border-box';
  function mk(tag, css, text, parent) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; (parent || d).appendChild(e); return e; }
  var bc = 'padding:8px 12px;margin:3px;border-radius:8px;border:1px solid #556;background:#222a44;color:#fff;font-weight:700;font-size:13px';
  var top = mk('div', 'display:flex;align-items:center;margin-bottom:6px'); mk('div', 'flex:1;font-size:15px;font-weight:800', 'Save: copy the code and paste it into the map file', top);
  var x = mk('button', bc + ';background:#8a1a2a', '✕ Close', top); x.addEventListener('click', function () { d.remove(); });
  function block(title, code, fname, note) {
    mk('div', 'margin-top:10px;font-weight:800;color:#ffd54f', title, d); if (note) mk('div', 'color:#9fd8ff;margin:2px 0', note, d);
    var row = mk('div', 'display:flex;flex-wrap:wrap', d), ta = mk('textarea', 'width:100%;height:130px;background:#0a0d18;color:#9fe3a0;font-size:10px;box-sizing:border-box', null, d); ta.value = code; ta.readOnly = true;
    var cp = mk('button', bc + ';background:#1f7a3a', 'Copy code', row);
    cp.addEventListener('click', function () { ta.focus(); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} if (!ok && navigator.clipboard) { navigator.clipboard.writeText(code).then(function () { cp.textContent = 'Copied ✔'; }); } else cp.textContent = ok ? 'Copied ✔' : 'Select all + copy'; });
    var dl = mk('button', bc, 'Download ' + fname, row); dl.addEventListener('click', function () { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([code], { type: 'text/javascript' })); a.download = fname; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 500); });
  }
  var used = {};
  meCustomIds().forEach(function (k) { used[k] = 1; });
  if (CUSTOM_DEFS.length) block('custom_maps.js  (your new maps: ' + meCustomIds().join(', ') + ')', meCustomFile(), 'custom_maps.js', 'Select all of this code and paste it over the whole contents of src/js/custom_maps.js (this file holds ALL your new maps + their edits).');
  ME.files.forEach(function (f) {
    f.ids.forEach(function (k) { used[k] = 1; });
    var foot = meFooter(f.ids);
    block(f.name + (foot ? '  (with your edits)' : '  (no edits)'), f.text + foot, f.name, 'Select all of this code and paste it over the whole contents of ' + f.name + '.');
  });
  var other = Object.keys(MAP_EDITS).filter(function (k) { return !used[k] && MAP_EDITS[k] && Object.keys(MAP_EDITS[k]).length; });
  if (other.length) block('Maps that were not imported from a file: ' + other.join(', '), meFooter(other), 'map_edits_snippet.js', 'No source file was imported for these maps. Paste this at the END of the map file that defines them (or import that file first, then Save).');
  if (!ME.files.length && !other.length) mk('div', 'margin-top:14px', 'Nothing to save yet: import a map file (Import map .js) and edit it.', d);
  document.body.appendChild(d);
}
function meImport(files) {
  var done = 0, msgs = [];
  Array.prototype.forEach.call(files, function (f) {
    var rd = new FileReader();
    rd.onload = function () {
      var n0 = MAPS.length, text = String(rd.result);
      try { (0, eval)(text); } catch (e) { msgs.push(f.name + ': ' + e.message); }
      for (var i = n0; i < MAPS.length; i++) {
        var nm = MAPS[i]; for (var j = 0; j < n0; j++) if (MAPS[j] && MAPS[j].id === nm.id) { MAPS.splice(j, 1); i--; n0--; break; }
      }
      MAPS.forEach(function (m) { if (!m.arena && !m.safe2x) { m.safeR *= 2; m.safe2x = true; } });
      var added = MAPS.slice(n0).map(function (m) { return m.id; }); msgs.push(f.name + ': ' + (added.length ? 'loaded ' + added.join(', ') : 'executed (no new map)'));
      ME.files = ME.files.filter(function (q) { return q.name !== f.name; }); ME.files.push({ name: f.name, text: meStrip(text), ids: added });
      added.forEach(function (id) { var mm = mapById(id); delete mm._R0; delete mm._S0; delete mm._P0; });
      if (++done === files.length) { ME.msg = msgs.join(' | '); meUI(); var last = MAPS[MAPS.length - 1]; if (last) { ME.sel.value = last.id; meReload(last.id); } }
    };
    rd.readAsText(f);
  });
}
function meUI() {
  if (!ME.root) return;
  if (typeof meTerrSync === 'function') meTerrSync();
  var sel = ME.sel; if (sel) { var cur = sel.value || ME.id; sel.innerHTML = ''; MAPS.forEach(function (m) { var o = document.createElement('option'); o.value = m.id; o.textContent = m.name + ' (' + m.id + ')'; sel.appendChild(o); }); sel.value = ME.id || cur; }
  var ms = ME.mobSel; if (ms) { var cv = ms.value; ms.innerHTML = ''; var m0 = mapById(ME.id), keys = (m0.enemies || []).concat((m0.mobs || [])).filter(function (k, i, a) { return ENEMY_TYPES[k] && a.indexOf(k) === i; }); Object.keys(ENEMY_TYPES).forEach(function (k) { if (keys.indexOf(k) < 0) keys.push(k); });
    keys.forEach(function (k) { var o = document.createElement('option'); o.value = k; o.textContent = ENEMY_TYPES[k].name + ' Lv' + ENEMY_TYPES[k].lvl; o.style.color = meColor(k); ms.appendChild(o); }); ms.value = cv && ENEMY_TYPES[cv] ? cv : keys[0]; ME.mob = ms.value; }
  var ed = meEdit(false), m = mapById(ME.id); if (ME.portalBtn) ME.portalBtn.textContent = (ed && ed.noPortal) ? '🌀 Restore portal' : '🌀 Remove portal';
  if (ME.gwRow) { ME.gwRow.style.display = m.gw ? 'flex' : 'none'; var gzz = (ed && ed.gwSafe) || (ME.base && ME.base.gwSafe); if (m.gw && gzz) { ME.gwT.value = gzz[0][2]; ME.gwB.value = gzz[1][2]; } }
  if (ME.rIn) { ME.rIn.value = (ed && ed.R) || m.R; ME.sIn.value = (ed && ed.safeR != null) ? ed.safeR : m.safeR; }
  Array.prototype.forEach.call(ME.root.querySelectorAll('[data-tool]'), function (b) { b.style.outline = b.dataset.tool === ME.tool ? '2px solid #ffd54f' : 'none'; });
  if (ME.place) ME.place.value = (ME_KIND[ME.tool] || ['stairs2', 'floor', 'fheight', 'pick', 'wall', 'iwall', 'mob', 'portal', 'bplace', 'bfill', 'bbreak', 'btree'].indexOf(ME.tool) >= 0) ? ME.tool : '';
  if (ME.brow) { ME.brow.style.display = /^b(place|fill|break|tree)$/.test(ME.tool) ? 'flex' : 'none'; if (ME.layerLab) ME.layerLab.textContent = 'Layer ' + ME.layer; }
}
function meMinimize(on) {      // hide every control row so the whole map is visible (a floating button brings them back)
  if (!ME.rows) return; ME.mini = on;
  ME.rows.forEach(function (r) { if (on) { r.dataset.d = r.style.display; r.style.display = 'none'; } else r.style.display = r.dataset.d || ''; });
  ME.minBtn.style.display = on ? 'block' : 'none'; if (!on) meUI();
  setTimeout(function () { if (ME.fit) ME.fit(); }, 30);
}
function openMapEditor() {
  if (ME.on) return; meLoadWip(); ME.on = true; ME.prevUi = ui.open; ui.open = 'editor';
  var r = document.createElement('div'); ME.root = r; r.id = 'mapedit';
  r.style.cssText = 'position:fixed;inset:0;z-index:200;background:#0b0d14;color:#fff;font:12px sans-serif;display:flex;flex-direction:column;touch-action:none';
  function mk(tag, css, text, parent) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; (parent || r).appendChild(e); return e; }
  var bcss = 'padding:6px 9px;margin:2px;border-radius:7px;border:1px solid #556;background:#222a44;color:#fff;font-size:12px;font-weight:700';
  function B(label, fn, parent, tool) { var b = mk('button', bcss, label, parent); b.addEventListener('click', fn); if (tool) { b.dataset.tool = tool; } return b; }
  var top = mk('div', 'padding:4px;background:#161b2e;display:flex;flex-wrap:wrap;align-items:center');
  ME.sel = mk('select', 'max-width:46vw;padding:5px;background:#222a44;color:#fff;border:1px solid #556;border-radius:6px', null, top); ME.sel.addEventListener('change', function () { meReload(ME.sel.value); });
  B('Reload', function () { meReload(ME.id, true); }, top);
  var imp = mk('input', 'display:none', null, top); imp.type = 'file'; imp.accept = '.js,text/javascript'; imp.multiple = true; imp.addEventListener('change', function () { if (imp.files.length) meImport(imp.files); imp.value = ''; });
  B('Import map .js', function () { imp.click(); }, top);
  B('🆕 New map', function () { meNewMapDialog(); }, top).style.background = '#7a3a9a';
  ME.editInfoBtn = B('✎ Map info', function () { if (!CUSTOM_DEFS.some(function (q) { return q.id === ME.id; })) { ME.msg = 'Map info can be edited only for maps you created with New map.'; meDraw(); return; } meNewMapDialog(ME.id); }, top);
  B('💾 Save code', function () { meSaveDialog(); }, top).style.background = '#1f7a3a';
  B('↶ Undo', function () { meUndo(); }, top);
  B('▶ Preview', function () { mePreview(); }, top).style.background = '#2a4a9a';
  MEL.btn = B('📋 Obstacles', function () { melToggle(); }, top);
  ME3.btn = B('🧊 3D view', function () { me3Toggle(); }, top);
  B('⤒ Minimize', function () { meMinimize(true); }, top);
  ME.place = mk('select', 'max-width:44vw;padding:6px;margin:2px;background:#222a44;color:#fff;border:1px solid #556;border-radius:7px;font-size:13px;font-weight:700', null, top);
  var og = document.createElement('option'); og.value = ''; og.textContent = '➕ Place object…'; ME.place.appendChild(og);
  [['✨ Animated', ['bonfire', 'crystalfloat', 'fireflies', 'butterflies', 'swaytree', 'flag', 'magicring', 'smoke', 'lavapool', 'pond', 'lanterns', 'snowfall', 'sparkles', 'gear', 'wisp', 'flowerbed', 'floatrock', 'tesla', 'runecircle', 'bats', 'beacon', 'spinmill', 'waterfall', 'jetfountain', 'cloudpuff', 'balloon']], ['Nature', ['tree', 'bush', 'flower', 'mushroom', 'cactus', 'stump', 'rock']], ['Floors / stairs', ['floor', 'fheight', 'pick', 'stairs2', 'stairs', 'rstairs']], ['Road tiles', ['roadtile', 'roadtile2']], ['Structures', ['wall', 'iwall', 'cube', 'cylinder', 'pillar', 'crate', 'barrel', 'hay', 'tent', 'well', 'statue', 'tomb']], ['Buildings', ['house', 'hut', 'tower', 'castlewall', 'wall2', 'ruins', 'gate', 'temple', 'pyramid', 'windmill', 'igloo', 'bridge', 'fence', 'stall', 'wagon', 'fountain', 'throne']], ['Themed props', ['obelisk', 'ruinpillar', 'statue2', 'signpost', 'anvil', 'campfire', 'cross', 'bones', 'goldpile', 'lavarock', 'giftbox', 'candycane', 'snowman', 'haybale', 'palm', 'pine', 'deadtree']], ['🎄 Christmas', ['xmastree', 'icetree', 'giftpile', 'sleigh', 'reindeer', 'gingerhouse', 'xmasarch', 'xmaslamp', 'lollipop', 'candyfence', 'nutcracker', 'wreath', 'holly', 'bellpost', 'snowglobe', 'snowpile', 'snowman', 'candycane', 'giftbox', 'pine', 'snowfall', 'lanterns']], ['Lights / magic', ['lamp', 'torch', 'crystal']], ['Blocks (Minecraft)', ['bplace', 'bfill', 'btree', 'bbreak']], ['Game', ['mob', 'portal']]].forEach(function (grp) {
    var g = document.createElement('optgroup'); g.label = grp[0]; grp[1].forEach(function (k) { var o = document.createElement('option'); o.value = k; o.textContent = ME_ICON[k] + ' ' + (k === 'stairs2' ? 'Stairs to floor (auto, side rails)' : k === 'rstairs' ? 'Stairs + invisible side rails' : k === 'floor' ? 'Floor (2 taps)' : k === 'fheight' ? 'Set floor height' : k === 'pick' ? 'Pick height' : k === 'roadtile' ? 'Road tile - cobblestone' : k === 'roadtile2' ? 'Road tile - brick' : k === 'iwall' ? 'Invisible wall' : k === 'btree' ? 'Plant tree (blocks)' : k === 'bplace' ? 'Place block' : k === 'bfill' ? 'Fill area / walls' : k === 'bbreak' ? 'Break block' : k === 'bonfire' ? 'Bonfire (flames)' : k === 'crystalfloat' ? 'Floating crystal' : k === 'fireflies' ? 'Fireflies' : k === 'butterflies' ? 'Butterflies' : k === 'swaytree' ? 'Swaying tree' : k === 'flag' ? 'Waving flag' : k === 'magicring' ? 'Magic ring' : k === 'smoke' ? 'Rising smoke' : k === 'lavapool' ? 'Bubbling lava pool' : k === 'pond' ? 'Pond (ripples)' : k === 'lanterns' ? 'Sky lanterns' : k === 'snowfall' ? 'Snowfall' : k === 'sparkles' ? 'Rising sparkles' : k === 'gear' ? 'Spinning gear' : k === 'wisp' ? 'Wisp spirit' : k === 'flowerbed' ? 'Swaying flowers' : k === 'floatrock' ? 'Floating rock' : k === 'tesla' ? 'Tesla coil' : k === 'runecircle' ? 'Rune circle' : k === 'bats' ? 'Flying bats' : k === 'beacon' ? 'Light beacon' : k === 'spinmill' ? 'Spinning windmill' : k === 'waterfall' ? 'Waterfall' : k === 'jetfountain' ? 'Water-jet fountain' : k === 'cloudpuff' ? 'Drifting cloud' : k === 'balloon' ? 'Balloons' :  k === 'castlewall' ? 'Castle wall' : k === 'wall2' ? 'Stone wall' : k === 'ruinpillar' ? 'Broken pillar' : k === 'statue2' ? 'Hero statue' : k === 'deadtree' ? 'Dead tree' : k === 'giftbox' ? 'Gift box' : k === 'candycane' ? 'Candy cane' : k === 'goldpile' ? 'Gold pile' : k === 'lavarock' ? 'Lava rock' : k === 'haybale' ? 'Hay bale' : k === 'signpost' ? 'Signpost' : k.charAt(0).toUpperCase() + k.slice(1)); g.appendChild(o); }); ME.place.appendChild(g);
  });
  ME.place.addEventListener('change', function () { if (ME.place.value) { ME.tool = ME.place.value; ME.wallA = null; ME.msg = ''; meUI(); meDraw(); } });
  var tools = mk('div', 'padding:2px 4px;background:#12162a;display:flex;flex-wrap:wrap;align-items:center');
  [['pan', '✋ Pan'], ['move', '↔ Move'], ['rotate', '⟳ Rotate'], ['erase', '🗑 Erase']].forEach(function (t) {
    B(t[1], function () { ME.tool = t[0]; ME.wallA = null; ME.msg = ''; meUI(); meDraw(); }, tools, t[0]);
  });
  ME.mobSel = mk('select', 'max-width:40vw;padding:5px;background:#222a44;color:#fff;border:1px solid #556;border-radius:6px', null, tools); ME.mobSel.addEventListener('change', function () { ME.mob = ME.mobSel.value; ME.tool = 'mob'; meUI(); });
  mk('span', 'margin-left:6px;font-weight:700;color:#ffd54f', 'Height', tools); var hi = mk('input', 'width:52px;padding:4px;background:#222a44;color:#fff;border:1px solid #556;border-radius:6px', null, tools); hi.type = 'number'; hi.step = '0.1'; hi.value = '0'; hi.title = '0 = ground. Objects, walls and floors you place use this height. Tip: use Pick height and tap a floor to copy its height.'; hi.addEventListener('input', function () { ME.level = Math.max(0, +hi.value || 0); meDraw(); });
  ME.hi = hi; B('Ground', function () { ME.level = 0; hi.value = 0; meDraw(); }, tools);
  mk('span', 'margin-left:6px;font-weight:700;color:#d9b36a', 'Floor H', tools); var fh = mk('input', 'width:52px;padding:4px;background:#222a44;color:#fff;border:1px solid #556;border-radius:6px', null, tools); fh.type = 'number'; fh.step = '0.5'; fh.value = ME.floorH; fh.title = 'Height of NEW floors (Floor tool) and the value used by Set floor height'; fh.addEventListener('input', function () { ME.floorH = Math.max(0.5, +fh.value || 8); });
  mk('span', 'margin-left:6px', 'Size', tools); var sz = mk('input', 'width:46px;padding:4px;background:#222a44;color:#fff;border:1px solid #556;border-radius:6px', null, tools); sz.type = 'number'; sz.step = '0.1'; sz.placeholder = 'auto'; sz.addEventListener('input', function () { ME.size = +sz.value || 0; });
  ME.brow = mk('div', 'padding:2px 4px;background:#1a2036;display:none;flex-wrap:wrap;align-items:center');
  mk('span', 'font-weight:700;color:#9fe3a0;margin-right:4px', 'Block', ME.brow);
  var bs = mk('select', 'padding:5px;background:#222a44;color:#fff;border:1px solid #556;border-radius:6px', null, ME.brow);
  BL_TYPES.forEach(function (bt, q) { var o = document.createElement('option'); o.value = q; o.textContent = bt[0]; bs.appendChild(o); }); bs.value = ME.btype; bs.addEventListener('change', function () { ME.btype = +bs.value; });
  B('−', function () { ME.layer = Math.max(0, ME.layer - 1); meUI(); }, ME.brow); ME.layerLab = mk('span', 'min-width:52px;text-align:center;font-weight:700', 'Layer ' + ME.layer, ME.brow); B('+', function () { ME.layer++; meUI(); }, ME.brow);
  mk('span', 'margin-left:6px', 'Stack', ME.brow); var sk = mk('input', 'width:44px;padding:4px;background:#222a44;color:#fff;border:1px solid #556;border-radius:6px', null, ME.brow); sk.type = 'number'; sk.min = 1; sk.value = ME.stack; sk.addEventListener('input', function () { ME.stack = Math.max(1, Math.min(40, Math.round(+sk.value) || 1)); });
  var hl = mk('label', 'margin-left:6px', null, ME.brow), hcb = mk('input', null, null, hl); hcb.type = 'checkbox'; hl.appendChild(document.createTextNode(' walls only (fill)')); hcb.addEventListener('change', function () { ME.hollow = hcb.checked; });
  mk('span', 'margin-left:6px;color:#9fd8e8;font-size:11px', 'Block = 2x2x2. 1 block is auto-climbed; make walls 2+ high.', ME.brow);
  var rs = mk('div', 'padding:2px 4px;background:#12162a;display:flex;flex-wrap:wrap;align-items:center');
  mk('span', null, 'Map radius R', rs); ME.rIn = mk('input', 'width:62px;margin:0 6px 0 4px;padding:4px;background:#222a44;color:#fff;border:1px solid #556;border-radius:6px', null, rs); ME.rIn.type = 'number';
  mk('span', null, 'Safe zone', rs); ME.sIn = mk('input', 'width:54px;margin:0 6px 0 4px;padding:4px;background:#222a44;color:#fff;border:1px solid #556;border-radius:6px', null, rs); ME.sIn.type = 'number';
  var lab = mk('label', 'margin-right:6px', null, rs), cb = mk('input', null, null, lab); cb.type = 'checkbox'; cb.checked = true; lab.appendChild(document.createTextNode(' scale objects'));
  B('Apply resize', function () { meResize(+ME.rIn.value, +ME.sIn.value, cb.checked); }, rs);
  if (typeof meTerrainUI === 'function') meTerrainUI(r, mk, B);
  ME.gwRow = mk('div', 'padding:2px 4px;background:#12162a;display:none;flex-wrap:wrap;align-items:center;width:100%');
  mk('span', null, 'Guild War safe zones - top r', ME.gwRow); ME.gwT = mk('input', 'width:50px;margin:0 6px 0 4px;padding:4px;background:#222a44;color:#fff;border:1px solid #556;border-radius:6px', null, ME.gwRow); ME.gwT.type = 'number';
  mk('span', null, 'bottom r', ME.gwRow); ME.gwB = mk('input', 'width:50px;margin:0 6px 0 4px;padding:4px;background:#222a44;color:#fff;border:1px solid #556;border-radius:6px', null, ME.gwRow); ME.gwB.type = 'number';
  B('Apply size', function () { var m2 = mapById(ME.id); if (!ME.base || !ME.base.gwSafe) return; meUndoPush(); var ed2 = meEdit(true); if (!ed2.gwSafe) ed2.gwSafe = ME.base.gwSafe.map(function (z) { return z.slice(); }); ed2.gwSafe[0][2] = Math.max(4, Math.min(60, +ME.gwT.value || 15)); ed2.gwSafe[1][2] = Math.max(4, Math.min(60, +ME.gwB.value || 15)); meSaveWip(); meReload(ME.id, true); ME.msg = 'Safe zones resized. Move them with the Move tool (drag the circle centre).'; meDraw(); }, ME.gwRow);
  rs.appendChild(ME.gwRow);
  ME.portalBtn = B('🌀 Remove portal', function () { var e0 = meEdit(false); meUndoPush(); var e1 = meEdit(true); if (e0 && e0.noPortal) { delete e1.noPortal; ME.msg = 'Portal restored.'; } else { e1.noPortal = true; ME.msg = 'Portal removed from this map.'; } meSaveWip(); meReload(ME.id, true); meUI(); }, rs);
  B('🔓 Unlock everything', function () { meUnlockAll(); }, rs);
  ME.delBtn = B('🗑 Delete this map', function () { meDeleteCustom(); }, rs);
  B('+', function () { if (ME3.on) ME3.dist = Math.max(6, ME3.dist / 1.5); else { ME.zoom = Math.min(200, ME.zoom * 2); meDraw(); } }, rs); B('−', function () { if (ME3.on) ME3.dist = Math.min(900, ME3.dist * 1.5); else { ME.zoom = Math.max(0.04, ME.zoom / 2); meDraw(); } }, rs);
  var eb = B('🧹 Empty the Map', function () {
    if (!ME.emptyArm) { ME.emptyArm = true; eb.textContent = '⚠ Tap again to EMPTY'; eb.style.background = '#8a1a2a'; setTimeout(function () { ME.emptyArm = false; eb.textContent = '🧹 Empty the Map'; eb.style.background = ''; }, 4000); return; }
    ME.emptyArm = false; eb.textContent = '🧹 Empty the Map'; eb.style.background = '';
    meUndoPush(); var e2 = meEdit(true); e2.nb = true; e2.decor = []; e2.walls = []; e2.floors = []; e2.blocks = []; e2.spawns = []; delete e2.groups; delete e2.bs;
    meSaveWip(); meReload(ME.id, true); ME.msg = 'Map emptied: all props, buildings, walls, floors, blocks and mobs removed. Portal, safe zone and NPCs kept (move them with Move). Undo brings it back.'; meDraw();
  }, rs);
  var ob = B('🌲 Remove all obstacles', function () {
    if (!ME.obArm) { ME.obArm = true; ob.textContent = '⚠ Tap again to REMOVE'; ob.style.background = '#8a1a2a'; setTimeout(function () { ME.obArm = false; ob.textContent = '🌲 Remove all obstacles'; ob.style.background = ''; }, 4000); return; }
    ME.obArm = false; ob.textContent = '🌲 Remove all obstacles'; ob.style.background = '';
    meUndoPush(); var e3 = meEdit(true); e3.nb = true; e3.decor = []; e3.walls = []; e3.floors = []; e3.blocks = []; delete e3.bs; delete e3.groups;
    meSaveWip(); meReload(ME.id, true); ME.msg = 'All obstacles removed (trees, rocks, buildings, walls, floors, blocks). Safe zone, mobs, portal and NPCs kept. Undo brings it back.'; meDraw();
  }, rs);
  B('Clear edits of this map', function () { meUndoPush(); delete MAP_EDITS[ME.id]; meSaveWip(); meReload(ME.id, true); }, rs);
  ME.info = mk('div', 'padding:3px 6px;background:#0f1322;color:#9fd8ff;font-size:11px;min-height:15px');
  ME.rows = [top, tools, ME.brow, rs, ME.info]; ME.minBtn = mk('button', 'position:absolute;top:6px;left:8px;z-index:40;display:none;padding:8px 12px;border-radius:9px;border:1px solid #889;background:rgba(30,40,80,.92);color:#fff;font-weight:800;font-size:13px', '⤓ Controls');
  ME.minBtn.addEventListener('click', function () { meMinimize(false); });
  var cv = mk('canvas', 'flex:1;width:100%;min-height:0;touch-action:none'); ME.cv = cv;
  document.body.appendChild(r);
  function fit() { var rc = cv.getBoundingClientRect(); cv.width = Math.max(100, Math.round(rc.width)); cv.height = Math.max(100, Math.round(rc.height)); meDraw(); }
  ME.fit = fit; window.addEventListener('resize', fit); setTimeout(fit, 50);
  function pos(e) { var rc = cv.getBoundingClientRect(); return [(e.clientX - rc.left) * cv.width / rc.width, (e.clientY - rc.top) * cv.height / rc.height]; }
  var pts = {}, last = null, moved = 0, start = null;
  cv.addEventListener('pointerdown', function (e) { cv.setPointerCapture(e.pointerId); pts[e.pointerId] = pos(e); var ids = Object.keys(pts); if (ids.length === 2) { ME.pinch = Math.hypot(pts[ids[0]][0] - pts[ids[1]][0], pts[ids[0]][1] - pts[ids[1]][1]); ME.drag = null; } else { start = pos(e); last = start; moved = 0; var w = meW(start[0], start[1]); meDragStart(w[0], w[1]); } });
  cv.addEventListener('pointermove', function (e) {
    var p = pos(e), w = meW(p[0], p[1]); ME.pt = w; if (!pts[e.pointerId]) { meDraw(); return; } pts[e.pointerId] = p; var ids = Object.keys(pts);
    if (ids.length === 2) {
      var d = Math.hypot(pts[ids[0]][0] - pts[ids[1]][0], pts[ids[0]][1] - pts[ids[1]][1]), mid = [(pts[ids[0]][0] + pts[ids[1]][0]) / 2, (pts[ids[0]][1] + pts[ids[1]][1]) / 2];
      if (ME3.on) {
        if (ME.pinch > 0) ME3.dist = Math.max(6, Math.min(900, ME3.dist * ME.pinch / d));
        if (ME.pmid) { var mdx = mid[0] - ME.pmid[0], mdy = mid[1] - ME.pmid[1], zz = ME.zoom || 1; ME.cx += (-mdx * Math.cos(ME3.yaw) + mdy * -Math.sin(ME3.yaw)) / zz; ME.cz += (mdx * Math.sin(ME3.yaw) + mdy * -Math.cos(ME3.yaw)) / zz; }
        ME.pmid = mid; ME.pinch = d; return;
      }
      if (ME.pinch > 0) ME.zoom = Math.max(0.04, Math.min(200, ME.zoom * d / ME.pinch)); ME.pinch = d; meDraw(); return;
    }
    moved += Math.hypot(p[0] - last[0], p[1] - last[1]);
    if (ME.drag) meDragMove(w[0], w[1]);
    else if (ME3.on && ME.tool === 'pan') { ME3.yaw -= (p[0] - last[0]) * 0.008; ME3.pitch = Math.max(0.15, Math.min(1.5, ME3.pitch + (p[1] - last[1]) * 0.006)); }
    else if (ME.tool === 'pan' || moved > 10 && ['move'].indexOf(ME.tool) < 0 && false) { ME.cx -= (p[0] - last[0]) / ME.zoom; ME.cz -= (p[1] - last[1]) / ME.zoom; meDraw(); }
    last = p;
  });
  function up(e) { var had = !!pts[e.pointerId], n = Object.keys(pts).length; delete pts[e.pointerId]; ME.pmid = null; if (n === 1 && had && !ME.drag && moved < 10 && start) { var w = meW(start[0], start[1]); meTap(w[0], w[1]); } if (n === 1) { var dk = ME.drag; ME.drag = null; if (dk && dk.moved && /^(portal|safe|npc)$/.test(dk.kind)) { meSaveWip(); meReload(ME.id, true); ME.msg = (dk.kind === 'npc' ? dk.name : dk.kind === 'safe' ? 'Safe zone' : 'Portal') + ' moved.'; meDraw(); } } if (Object.keys(pts).length < 2) ME.pinch = 0; }
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', function (e) { e.preventDefault(); if (ME3.on) { ME3.dist = Math.max(6, Math.min(900, ME3.dist * (e.deltaY < 0 ? 0.8 : 1.25))); return; } ME.zoom = Math.max(0.04, Math.min(200, ME.zoom * (e.deltaY < 0 ? 1.4 : 1 / 1.4))); meDraw(); }, { passive: false });
  ME.id = curMap.id; meReload(ME.id);
}
function mePreview() {
  if (!ME.on || ME.prev) return; if (ME3.on) me3Toggle(false); ME.prev = true; var id = ME.id, pt = ME.lastTap, m = mapById(id), ed = meEdit(false);
  meReload(id, true); ME.root.style.display = 'none'; ui.open = null;
  try { welcomeOn = false; document.body.classList.remove('wm'); cam.dist = 9.5; cam.pitch = 0.42; P.named = true; P.dest = null; } catch (e) {}      // the game world only runs once the 'welcome' state is off
  var sp = pt && Math.hypot(pt[0], pt[1]) < ((ed && ed.R) || m.R) - 2 ? pt : [P.pos.x, P.pos.z];
  try { P.pos.set(sp[0], FL.on ? floorHeightAt(sp[0], sp[1], ME.level + 0.01) : 0, sp[1]); camera.position.set(sp[0], 4, sp[1] + 9); } catch (e) {}
  var old = { name: P.name, lvl: P.lvl }, dl = Math.max(60, m.min || 1);      // dummy test account: its own name/level, never saved, cannot die
  try { P.name = 'Dummy Tester'; P.lvl = dl; P.dead = false; P.hp = maxHp(); P.mp = maxMp(); if (P.c && P.c.tag && P.c.tag.draw) P.c.tag.draw(1); } catch (e) {}
  var iv = setInterval(function () { try { if (P.dead) { P.dead = false; P.c.anim = null; } P.hp = maxHp(); P.mp = maxMp(); } catch (e) {} }, 300);
  var bar = document.createElement('div'); bar.style.cssText = 'position:fixed;top:6px;left:50%;transform:translateX(-50%);z-index:300;display:flex;gap:6px;align-items:center;font:12px sans-serif;color:#fff';
  var note = document.createElement('span'); note.textContent = 'Dummy Tester Lv' + dl + ' - test account, cannot die, nothing is saved'; note.style.cssText = 'background:#000a;padding:4px 8px;border-radius:6px';
  var bk = document.createElement('button'); bk.textContent = '← Back to editor'; bk.style.cssText = 'padding:8px 12px;border-radius:8px;border:1px solid #889;background:#1f7a3a;color:#fff;font-weight:800;font-size:13px';
  bar.appendChild(bk); bar.appendChild(note); document.body.appendChild(bar);
  bk.addEventListener('click', function () { clearInterval(iv); try { P.name = old.name; P.lvl = old.lvl; P.hp = maxHp(); } catch (e) {} bar.remove(); ME.prev = false; try { welcomeOn = true; document.body.classList.add('wm'); } catch (e) {} ME.root.style.display = 'flex'; ui.open = 'editor'; meReload(id, true); if (ME.fit) ME.fit(); });
}
function closeMapEditor() {
  if (!ME.on) return; if (ME3.on) me3Toggle(false); ME.on = false; if (typeof MEL !== "undefined") MEL.open = false; window.removeEventListener('resize', ME.fit); if (ME.root) ME.root.remove(); ME.root = null; ui.open = ME.prevUi || null; meSaveWip();
}
