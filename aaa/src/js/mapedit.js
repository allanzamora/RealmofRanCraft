/* mapedit.js - applies Map Editor data (MAP_EDITS) when a map loads: size, safe zone, portal, props, walls, mob spawns.
   The editor itself is the separate file three_bundle_map_editor.html (src/js/mapeditor_ui.js). */
var CUR_EDIT = null, ME_MATS = null;
var BL = { on: false, B: 2, cols: {} };   // Minecraft-style blocks: 2x2x2 cubes on a grid, cols['i,j'] = [layer k, ...]
var BL_TYPES = [['Grass', 0x5aa83c], ['Dirt', 0x8a5a3a], ['Stone', 0x8a8a90], ['Planks', 0xb88a4a], ['Brick', 0xa0443a], ['Sand', 0xdcc88a], ['Log', 0x6a4a28], ['Leaves', 0x3e8a3a], ['Snow', 0xeef2f8], ['Glass', 0x9fd8e8, 'clear'], ['Ground', 0x7a6a50], ['Cobble', 0x6e6e72], ['Gravel', 0x8c8a86], ['Ice', 0xa8d8f0, 'clear'], ['Water', 0x2f6fe0, 'water']];   // 3rd item: 'clear' = see-through but solid, 'water' = see-through and walk-through
var FL = { on: false, floors: [], stairs: [], vy: 0, lift: false };   // vertical movement: floors = [x1,z1,x2,z2,topY], stairs = {x,z,s,rot,y0}
var FL_STEP = 1.0;
var SAFE_C = [0, 0];      // centre of the safe zone (Map Editor can move it)
function mapEditSkipScatter() { return !!(CUR_EDIT && CUR_EDIT.decor); }
function mapEditBegin(m) {
  if (m._R0 === undefined) { m._R0 = m.R; m._S0 = m.safeR; m._P0 = m.portalAt || null; }
  var ed = MAP_EDITS[m.id] || null; CUR_EDIT = ed;
  SAFE_C = (ed && ed.safeC) ? [ed.safeC[0], ed.safeC[1]] : [0, 0]; BL.on = false; BL.cols = {}; if (typeof ME_ANIMS !== 'undefined') ME_ANIMS.length = 0; FL.floors = []; FL.stairs = []; FL.on = !!(ed && ((ed.floors && ed.floors.length) || (ed.blocks && ed.blocks.length) || (ed.decor || []).some(function (d) { return d[0] === 'stairs' || d[0] === 'rstairs' || d[0] === 'cylinder' || d[0] === 'cube'; }))); FL.vy = 0; try { P.pos.y = 0; } catch (e) {}
  if (m.gw) GW_SAFE = ((ed && ed.gwSafe) || GW_SAFE_DEF).map(function (z) { return z.slice(); });
  m.R = (ed && ed.R) || m._R0; m.safeR = (ed && ed.safeR != null) ? ed.safeR : m._S0; m.portalAt = (ed && ed.portal) || m._P0;
  if (typeof terrSetup === 'function') { terrSetup(m, ed); if (TERR.on) FL.on = true; }
}
function meMats() {
  if (!ME_MATS) ME_MATS = {
    trunk: new THREE.MeshStandardMaterial({ color: 0x6a4524, roughness: 1 }), leaf: new THREE.MeshStandardMaterial({ color: 0x2f7f3a, roughness: 1, flatShading: true }),
    rock: new THREE.MeshStandardMaterial({ color: 0x8a8d92, roughness: 1, flatShading: true }), pillar: new THREE.MeshStandardMaterial({ color: 0xb9b2a0, roughness: 1 }),
    crate: new THREE.MeshStandardMaterial({ color: 0x9a6a38, roughness: 1 }), bush: new THREE.MeshStandardMaterial({ color: 0x3f9a4a, roughness: 1, flatShading: true }), floor: new THREE.MeshStandardMaterial({ color: 0x7a6e5c, roughness: 0.95 }), wall: new THREE.MeshStandardMaterial({ color: 0x7a7468, roughness: 0.95, flatShading: true })
  };
  return ME_MATS;
}
var ME_MC = {};
function mc(c) { return ME_MC[c] || (ME_MC[c] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, flatShading: true })); }
function meDecorMesh(kind, r, d) {
  if (kind === 'rstairs') kind = 'stairs';
  var M = meMats(), g = new THREE.Group(), s = Math.max(0.3, r);
  function add(geo, mat, y) { var o = new THREE.Mesh(geo, mat); o.position.y = y; o.castShadow = true; o.receiveShadow = true; g.add(o); return o; }
  if (ME_PREFAB[kind]) { ME_PREFAB[kind](s, g, d); return g; }
  if (kind === 'rock') { var k = add(new THREE.DodecahedronGeometry(s * 1.15, 0), M.rock, s * 0.45); k.scale.y = 0.8; }
  else if (kind === 'pillar') add(new THREE.CylinderGeometry(s * 0.8, s, s * 4.5, 10), M.pillar, s * 2.25);
  else if (kind === 'crate') add(new THREE.BoxGeometry(s * 1.7, s * 1.7, s * 1.7), M.crate, s * 0.85);
  else if (kind === 'bush') add(new THREE.SphereGeometry(s * 1.1, 8, 6), M.bush, s * 0.7);
  else if (kind === 'cactus') { add(new THREE.CylinderGeometry(s * 0.35, s * 0.4, s * 3.2, 8), mc(0x3c9a4a), s * 1.6); var a1 = add(new THREE.CylinderGeometry(s * 0.2, s * 0.2, s * 1.1, 6), mc(0x3c9a4a), s * 1.9); a1.position.x = s * 0.6; var a2 = add(new THREE.CylinderGeometry(s * 0.2, s * 0.2, s * 0.9, 6), mc(0x3c9a4a), s * 1.5); a2.position.x = -s * 0.6; }
  else if (kind === 'stump') { add(new THREE.CylinderGeometry(s * 0.8, s * 0.95, s * 1.1, 9), mc(0x7a5230), s * 0.55); add(new THREE.CylinderGeometry(s * 0.7, s * 0.7, s * 0.05, 9), mc(0xc9a06a), s * 1.1); }
  else if (kind === 'mushroom') { add(new THREE.CylinderGeometry(s * 0.3, s * 0.35, s * 1.2, 7), mc(0xe8e0cc), s * 0.6); add(new THREE.SphereGeometry(s * 0.95, 9, 6, 0, 6.283, 0, 1.6), mc(0xd94a4a), s * 1.2); }
  else if (kind === 'barrel') { add(new THREE.CylinderGeometry(s * 0.8, s * 0.8, s * 1.6, 10), mc(0x8a5a2e), s * 0.8); add(new THREE.CylinderGeometry(s * 0.84, s * 0.84, s * 0.12, 10), mc(0x3a3a40), s * 0.4); add(new THREE.CylinderGeometry(s * 0.84, s * 0.84, s * 0.12, 10), mc(0x3a3a40), s * 1.2); }
  else if (kind === 'lamp') { add(new THREE.CylinderGeometry(s * 0.18, s * 0.25, s * 6, 6), mc(0x2a2d33), s * 3); add(new THREE.SphereGeometry(s * 0.7, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd36a }), s * 6.2); }
  else if (kind === 'crystal') { var c1 = add(new THREE.OctahedronGeometry(s * 0.9, 0), new THREE.MeshStandardMaterial({ color: 0x6ad8ff, emissive: 0x1a6a9a, roughness: 0.3, flatShading: true }), s * 1.4); c1.scale.y = 1.9; var c2 = add(new THREE.OctahedronGeometry(s * 0.5, 0), new THREE.MeshStandardMaterial({ color: 0x9a7aff, emissive: 0x3a1a7a, roughness: 0.3, flatShading: true }), s * 0.6); c2.position.x = s * 0.9; c2.scale.y = 1.7; }
  else if (kind === 'tomb') { add(new THREE.BoxGeometry(s * 1.2, s * 1.8, s * 0.4), mc(0x8a8f98), s * 0.9); add(new THREE.BoxGeometry(s * 1.7, s * 0.3, s * 2.2), mc(0x5a5f68), s * 0.15); }
  else if (kind === 'statue') { add(new THREE.BoxGeometry(s * 1.6, s * 0.8, s * 1.6), mc(0x8a8478), s * 0.4); add(new THREE.CylinderGeometry(s * 0.35, s * 0.5, s * 2.2, 8), mc(0xb0aa9a), s * 1.9); add(new THREE.SphereGeometry(s * 0.5, 8, 6), mc(0xb0aa9a), s * 3.3); }
  else if (kind === 'well') { add(new THREE.CylinderGeometry(s * 0.95, s * 1.0, s * 1.0, 12), mc(0x8a8478), s * 0.5); add(new THREE.CylinderGeometry(s * 0.7, s * 0.7, s * 0.06, 12), mc(0x2a5a9a), s * 0.95); var p1 = add(new THREE.BoxGeometry(s * 0.15, s * 2, s * 0.15), mc(0x6a4524), s * 1.8); p1.position.x = s * 0.85; var p2 = add(new THREE.BoxGeometry(s * 0.15, s * 2, s * 0.15), mc(0x6a4524), s * 1.8); p2.position.x = -s * 0.85; add(new THREE.BoxGeometry(s * 2, s * 0.15, s * 0.3), mc(0x6a4524), s * 2.8); }
  else if (kind === 'tent') { var t1 = add(new THREE.ConeGeometry(s * 1.3, s * 1.8, 4), mc(0xd8c090), s * 0.9); t1.rotation.y = Math.PI / 4; }
  else if (kind === 'torch') { add(new THREE.CylinderGeometry(s * 0.12, s * 0.16, s * 3, 5), mc(0x5a3a20), s * 1.5); add(new THREE.ConeGeometry(s * 0.35, s * 0.9, 6), new THREE.MeshBasicMaterial({ color: 0xff8a3a }), s * 3.4); }
  else if (kind === 'hay') { var h1 = add(new THREE.CylinderGeometry(s * 0.8, s * 0.8, s * 1.4, 10), mc(0xd8b84a), s * 0.8); h1.rotation.z = Math.PI / 2; h1.position.y = s * 0.8; }
  else if (kind === 'cylinder') add(new THREE.CylinderGeometry(s, s, s * 2, 20), mc(0x9aa0aa), s);
  else if (kind === 'cube') add(new THREE.BoxGeometry(s * 2, s * 2, s * 2), mc(0x9aa0aa), s);
  else if (kind === 'stairs') {   // s = half width, rise R and length L (defaults: legacy stairs R = 2.4s, L = 3s)
    var sR = (d && d[6]) || 2.4 * s, sL = (d && d[7]) || 3 * s, sN = Math.max(6, Math.round(sR / 0.6));
    for (var si = 0; si < sN; si++) { var st = add(new THREE.BoxGeometry(sL / sN, sR * (si + 1) / sN, s * 2), mc(si % 2 ? 0xc9b99a : 0xb5a583), sR * (si + 1) / sN / 2); st.position.x = -sL / 2 + (si + 0.5) * sL / sN; }
  }
  else if (kind === 'flower') { add(new THREE.CylinderGeometry(s * 0.05, s * 0.05, s * 1.2, 4), mc(0x3f9a4a), s * 0.6); add(new THREE.SphereGeometry(s * 0.4, 7, 5), mc(0xff7ab8), s * 1.3); }
  else { var k2 = s / 0.55; add(new THREE.CylinderGeometry(0.18 * k2, 0.28 * k2, 1.7 * k2, 6), M.trunk, 0.85 * k2); add(new THREE.ConeGeometry(1.35 * k2, 2.3 * k2, 7), M.leaf, 2.35 * k2); add(new THREE.ConeGeometry(1.0 * k2, 1.9 * k2, 7), M.leaf, 3.4 * k2); }
  return g;
}
function floorHeightAt(x, z, y) {
  var best = TERR.on ? terrY(x, z) : 0, i;
  for (i = 0; i < FL.floors.length; i++) { var f = FL.floors[i]; if (x >= f[0] && x <= f[2] && z >= f[1] && z <= f[3] && f[4] <= y + FL_STEP && f[4] > best) best = f[4]; }
  for (i = 0; i < FL.stairs.length; i++) {
    var st = FL.stairs[i], dx = x - st.x, dz = z - st.z, cs = Math.cos(st.rot), sn = Math.sin(st.rot), u = dx * cs - dz * sn, v = dx * sn + dz * cs;
    if (Math.abs(u) <= st.L / 2 && Math.abs(v) <= st.s) { var h = st.y0 + st.R * (u + st.L / 2) / st.L; if (h <= y + FL_STEP && h > best) best = h; }
  }
  if (BL.on) { var col = BL.cols[Math.floor(x / BL.B) + ',' + Math.floor(z / BL.B)]; if (col) for (i = 0; i < col.length; i++) { var t = (col[i] + 1) * BL.B; if (t <= y + BL.B + 0.1 && t > best && blColFree(col, t)) best = t; } }   // blocks: auto-step up one block (only onto a surface with head room)
  return best;
}
function blColFree(col, h) {      // is a 1.8-high body standing at height h clear of every block in this column?
  for (var n = 0; n < col.length; n++) { var bot = col[n] * BL.B, top = bot + BL.B; if (bot < h + 1.8 && top > h + 0.05) return false; }
  return true;
}
function blEnterable(col, y) {
  if (blColFree(col, y)) return true;
  for (var n = 0; n < col.length; n++) { var t = (col[n] + 1) * BL.B; if (t >= y - 0.01 && t <= y + BL.B + 0.1 && blColFree(col, t)) return true; }
  return false;
}
function blockPush(pos, rad) {     // solid blocks push people out sideways (a 1-block step is climbable, 2+ blocks is a wall)
  var B = BL.B, y = pos.y || 0, ci = Math.floor(pos.x / B), cj = Math.floor(pos.z / B);
  for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) {
    var col = BL.cols[(ci + a) + ',' + (cj + b)]; if (!col || blEnterable(col, y)) continue;
    var x0 = (ci + a) * B, z0 = (cj + b) * B, cx = Math.max(x0, Math.min(x0 + B, pos.x)), cz = Math.max(z0, Math.min(z0 + B, pos.z)), dx = pos.x - cx, dz = pos.z - cz, d2 = dx * dx + dz * dz;
    if (d2 >= rad * rad) continue;
    if (d2 > 1e-8) { var dd = Math.sqrt(d2); pos.x = cx + dx / dd * rad; pos.z = cz + dz / dd * rad; }
    else { var l = pos.x - x0, r = x0 + B - pos.x, u = pos.z - z0, w = z0 + B - pos.z, m = Math.min(l, r, u, w); if (m === l) pos.x = x0 - rad; else if (m === r) pos.x = x0 + B + rad; else if (m === u) pos.z = z0 - rad; else pos.z = z0 + B + rad; }
  }
}
function fxBase(x, z) { return FL.on ? floorHeightAt(x, z, (P.pos.y || 0) + 1.0) : 0; }      // height of the surface an effect at (x,z) should sit on
function floorUpdate(pos, dt) {
  if (!FL.on) { if (FL.lift) { pos.y = 0; FL.lift = false; } return; }
  var y = pos.y || 0, best = floorHeightAt(pos.x, pos.z, y); FL.lift = true;
  if (best >= y) { pos.y = Math.min(best, y + 26 * dt); pos.fvy = 0; }
  else { pos.fvy = (pos.fvy || 0) - 28 * dt; pos.y = Math.max(best, y + pos.fvy * dt); if (pos.y <= best) pos.fvy = 0; }
}
/* path helper for mobs: if the goal (tx,tz,ty) is on another floor, returns the next stairs point to walk to (else null = walk straight) */
function floorWaypoint(pos, tx, tz, ty) {
  var dy = ty - pos.y; if (Math.abs(dy) < 1.2) return null;
  var best = null, bd = 1e9;
  FL.stairs.forEach(function (st) {
    var top = st.y0 + st.R, from = dy > 0 ? st.y0 : top, to = dy > 0 ? top : st.y0;
    if (Math.abs(from - pos.y) > 1.3 || (dy > 0 ? to > ty + 1.3 : to < ty - 1.3)) return;
    var d = Math.hypot(st.x - pos.x, st.z - pos.z); if (d < bd) { bd = d; best = st; }
  });
  if (!best) return null;
  var st = best, cs = Math.cos(st.rot), sn = Math.sin(st.rot), dx = pos.x - st.x, dz = pos.z - st.z, u = dx * cs - dz * sn, v = dx * sn + dz * cs, hl = st.L / 2;
  function W(uu) { return [st.x + uu * cs, st.z - uu * sn]; }
  var lo = W(-hl - 0.8), hi = W(hl + 1.2), inside = Math.abs(u) <= hl + 0.2 && Math.abs(v) <= st.s + 0.4;
  if (dy > 0) return inside ? hi : (Math.hypot(pos.x - lo[0], pos.z - lo[1]) < 1.0 ? hi : lo);
  return inside ? W(-hl - 1.2) : (Math.hypot(pos.x - hi[0], pos.z - hi[1]) < 1.0 ? W(-hl - 1.2) : hi);
}
function meSafeVisual(m, ed) {      // move (or, on an emptied map, redraw) the plaza circle + edge ring of the safe zone
  if (!(m.safeR > 0) || !(ed.nb || ed.safeC)) return;
  var found = [];
  worldGroup.children.forEach(function (o) {
    var gm = o.geometry, gp = gm && gm.parameters; if (!gp || !/^(Circle|Ring)/.test(gm.type || '')) return;
    var rad = gp.outerRadius || gp.radius; if (Math.abs(o.position.x) < 0.01 && Math.abs(o.position.z) < 0.01 && Math.abs(rad - m.safeR) < 0.8) found.push(o);
  });
  if (!found.length && typeof buildCamp === 'function') { var n0 = worldGroup.children.length; buildCamp(worldGroup, m); found = worldGroup.children.slice(n0); }
  found.forEach(function (o) { o.position.x += SAFE_C[0]; o.position.z += SAFE_C[1]; });
}
function mapEditBuild(m) {
  var ed = CUR_EDIT; if (!ed) return;
  var mgN0 = worldGroup.children.length;
  try { meSafeVisual(m, ed); } catch (e) {}
  var pt = OBS_TAG, pf = OBS_FY; OBS_TAG = 'ed';
  try {
    var meHid = function (fl) { return !!(typeof ME !== 'undefined' && ME.on && ((fl | 0) & 1)); };      // items hidden in the Map Editor are not built while editing
    (ed.floors || []).forEach(function (f) {
      if (meHid(f[5])) return;
      var x1 = Math.min(f[0], f[2]), x2 = Math.max(f[0], f[2]), z1 = Math.min(f[1], f[3]), z2 = Math.max(f[1], f[3]), h = f[4] || 0; if (x2 - x1 < 0.5 || z2 - z1 < 0.5) return;
      FL.floors.push([x1, z1, x2, z2, h]);
      var b = new THREE.Mesh(new THREE.BoxGeometry(x2 - x1, 0.5, z2 - z1), meMats().floor); b.position.set((x1 + x2) / 2, h - 0.25, (z1 + z2) / 2); b.castShadow = true; b.receiveShadow = true; worldGroup.add(b);
    });
    (ed.decor || []).forEach(function (d) {
      if (meHid(d[11])) return;
      var y0 = (d[5] || 0) + (TERR.on ? terrY(d[1], d[2]) : 0); OBS_FY = y0;
      var g = meDecorMesh(d[0], d[3], d); g.position.set(d[1], y0, d[2]);
      var isSt = d[0] === 'stairs' || d[0] === 'rstairs', sq = d[0] === 'cube' || isSt || ME_SQ[d[0]], ry = sq ? (d[4] || 0) : (d[1] * 7.3 + d[2] * 3.1) % 6.28; g.rotation.y = ry; var sw = isSt ? 1 : (d[9] || 1), shh = isSt ? 1 : (d[10] || 1); if (sw !== 1 || shh !== 1) g.scale.set(sw, shh, sw); worldGroup.add(g);   // Map Editor: width / height multipliers
      if (g.userData && g.userData.an) g.userData.an.forEach(function (fn) { ME_ANIMS.push({ f: fn, x: d[1], z: d[2], ph: (d[1] * 0.37 + d[2] * 0.21) % 6 }); });
      var cs = Math.cos(ry), sn = Math.sin(ry);
      function at(u, v, r) { addObstacle(d[1] + u * cs + v * sn, d[2] - u * sn + v * cs, r); }
      if (d[0] === 'cylinder' || d[0] === 'cube') {     // the top of a cylinder / cube is a walkable platform (so you can stand on it after climbing stairs / a floor next to it)
        var sB = Math.max(0.3, d[3]), topY = y0 + 2 * sB * shh, hx = sB * sw * (d[0] === 'cylinder' ? 0.9 : 1 / (Math.abs(cs) + Math.abs(sn)));
        FL.floors.push([d[1] - hx, d[2] - hx, d[1] + hx, d[2] + hx, +topY.toFixed(2)]);
      }
      if (d[0] === 'cube') { var cw = d[3] * sw; for (var u = -cw; u <= cw + 0.01; u += Math.min(1.5, cw)) for (var v = -cw; v <= cw + 0.01; v += Math.min(1.5, cw)) at(u, v, 1.0); }
      else if (isSt) {   // walkable ramp; side rails + the tall end block people at ground level (the low end is the entrance)
        var s = d[3], R = d[6] || 2.4 * s, L = d[7] || 3 * s; FL.stairs.push({ x: d[1], z: d[2], s: s, R: R, L: L, rot: ry, y0: y0 });
        for (var u2 = -L / 2; u2 <= L / 2 + 0.01; u2 += 1.5) { at(u2, s + 0.6, 0.6); at(u2, -s - 0.6, 0.6); }
        for (var v2 = -s; v2 <= s + 0.01; v2 += 1.2) at(L / 2 + 0.6, v2, 0.6);
        if (d[0] === 'rstairs' || d[8]) {   // invisible side rails at every height of the ramp so nobody falls off the sides
          for (var u3 = -L / 2; u3 <= L / 2 + 0.01; u3 += 0.8) { OBS_FY = y0 + R * (u3 + L / 2) / L; at(u3, s + 0.55, 0.6); at(u3, -s - 0.55, 0.6); }
          OBS_FY = y0;
        }
      }
      else if (ME_FOOT[d[0]]) ME_FOOT[d[0]](d[3] * sw, at);
      else addObstacle(d[1], d[2], d[3] * sw * (d[0] === 'tree' ? 1 : 1.1));
    });
    (ed.walls || []).forEach(function (w) {
      if (meHid(w[8])) return;
      var dx = w[2] - w[0], dz = w[3] - w[1], L = Math.hypot(dx, dz), y0 = w[4] || 0, wh = w[6] || 5, wt = w[7] || 1.2; if (L < 0.5) return;
      if (TERR.on) { var ty0 = Math.min(terrY(w[0], w[1]), terrY(w[2], w[3]), terrY((w[0] + w[2]) / 2, (w[1] + w[3]) / 2)), ty1 = Math.max(terrY(w[0], w[1]), terrY(w[2], w[3]), terrY((w[0] + w[2]) / 2, (w[1] + w[3]) / 2)); y0 += ty0; wh += ty1 - ty0; }
      OBS_FY = y0;
      if (!w[5]) { var b = new THREE.Mesh(new THREE.BoxGeometry(L, wh, wt), meMats().wall); b.position.set((w[0] + w[2]) / 2, y0 + wh / 2, (w[1] + w[3]) / 2); b.rotation.y = -Math.atan2(dz, dx); b.castShadow = true; b.receiveShadow = true; worldGroup.add(b); }   // w[5] = invisible wall: collision only
      for (var t = 0; t <= L + 0.01; t += 1.5) addObstacle(w[0] + dx * t / L, w[1] + dz * t / L, 1.0);
    });
    BL.cols = {}; BL.on = false;
    if (ed.blocks && ed.blocks.length) {            // Minecraft-style blocks: one InstancedMesh per block type
      var B = BL.B = ed.bs || 2, per = {}, tmp = new THREE.Color();
      ed.blocks.forEach(function (k) { (per[k[3]] = per[k[3]] || []).push(k); if ((BL_TYPES[k[3]] || [])[2] === 'water') return; var key = k[0] + ',' + k[1]; (BL.cols[key] = BL.cols[key] || []).push(k[2]); });
      Object.keys(per).forEach(function (ty) {
        var arr = per[ty], bt = BL_TYPES[ty] || BL_TYPES[2], glass = !!bt[2], water = bt[2] === 'water';
        var im = new THREE.InstancedMesh(new THREE.BoxGeometry(B, B, B), new THREE.MeshStandardMaterial({ color: bt[1], roughness: 0.95, flatShading: true, transparent: glass, opacity: water ? 0.6 : glass ? 0.45 : 1, depthWrite: !glass }), arr.length);
        arr.forEach(function (k, n) {
          im.setMatrixAt(n, new THREE.Matrix4().makeTranslation((k[0] + 0.5) * B, (k[2] + 0.5) * B, (k[1] + 0.5) * B));
          if (im.setColorAt) { var v = 0.84 + ((k[0] * 7 + k[1] * 13 + k[2] * 5) % 9) / 9 * 0.16; tmp.setRGB(v, v, v); im.setColorAt(n, tmp); }
        });
        im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
        im.frustumCulled = false; im.castShadow = arr.length < 1500; im.receiveShadow = true; worldGroup.add(im);
      });
      BL.on = Object.keys(BL.cols).length > 0;
    }
    if (FL.floors.length || FL.stairs.length || BL.on) FL.on = true;
  } finally { OBS_TAG = pt; OBS_FY = pf; }
  try { meMergeStatic(mgN0); } catch (e) { console.warn('map merge skipped', e); }
}

/* ---- Merge static map objects (trees, buildings, walls, floors...) into a few big meshes per 50x50 area + material: far fewer draw calls. Animated items and the Map Editor itself are left alone. ---- */
var MAP_MERGE = true;
function meMergeStatic(n0) {
  if (!MAP_MERGE || (typeof ME !== 'undefined' && ME.on) || S.gfx === 'low') return;
  var kids = worldGroup.children.slice(n0), meshes = [], keep = [];
  kids.forEach(function (c) {
    if (c.isInstancedMesh || (c.userData && c.userData.an)) { keep.push(c); return; }
    var ok = true, list = [];
    c.traverse(function (o) { if (o.isMesh) { if (o.isInstancedMesh || !o.geometry || !o.geometry.attributes || !o.geometry.attributes.position || !o.material || Array.isArray(o.material) || o.userData.an) ok = false; else list.push(o); } else if (o.userData && o.userData.an && o !== c) ok = false; });
    if (ok && list.length) { meshes = meshes.concat(list); c._mg = true; } else keep.push(c);
  });
  if (meshes.length < 8) return;
  worldGroup.updateMatrixWorld(true);
  var CELL = 50, buckets = {}, nm = new THREE.Matrix3();
  meshes.forEach(function (o) {
    var g = o.geometry, pos = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv, idx = g.index, mw = o.matrixWorld;
    if (pos.count > 3000) return;
    var key = Math.floor(mw.elements[12] / CELL) + ',' + Math.floor(mw.elements[14] / CELL) + ',' + o.material.uuid + (o.castShadow ? 's' : 'n'), bk = buckets[key];
    if (!bk) bk = buckets[key] = { mat: o.material, sh: o.castShadow, rs: o.receiveShadow, P: [], N: [], U: [], I: [], n: 0, hasUV: !!uv, objs: [] };
    if (!!uv !== bk.hasUV) return;
    nm.getNormalMatrix(mw);
    var v = new THREE.Vector3(), i;
    for (i = 0; i < pos.count; i++) { v.set(pos.getX(i), pos.getY(i), pos.getZ(i)).applyMatrix4(mw); bk.P.push(v.x, v.y, v.z);
      if (nor) { v.set(nor.getX(i), nor.getY(i), nor.getZ(i)).applyMatrix3(nm).normalize(); bk.N.push(v.x, v.y, v.z); } else bk.N.push(0, 1, 0);
      if (uv) bk.U.push(uv.getX(i), uv.getY(i)); }
    if (idx) for (i = 0; i < idx.count; i++) bk.I.push(idx.getX(i) + bk.n); else for (i = 0; i < pos.count; i++) bk.I.push(i + bk.n);
    bk.n += pos.count; bk.objs.push(o);
  });
  var made = [];
  Object.keys(buckets).forEach(function (k) {
    var bk = buckets[k]; if (bk.objs.length < 2) return;
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(bk.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(bk.N, 3));
    if (bk.hasUV) g.setAttribute('uv', new THREE.Float32BufferAttribute(bk.U, 2));
    g.setIndex(bk.n > 65000 ? new THREE.Uint32BufferAttribute(bk.I, 1) : new THREE.Uint16BufferAttribute(bk.I, 1));
    g.computeBoundingSphere();
    var bad = !g.boundingSphere || !isFinite(g.boundingSphere.radius); if (bad) return;
    var me = new THREE.Mesh(g, bk.mat); me.castShadow = bk.sh; me.receiveShadow = bk.rs; me.userData.mapMerged = true; made.push({ me: me, bk: bk });
  });
  if (!made.length) return;
  made.forEach(function (m) {   // drop the originals that were merged, add the merged meshes
    m.bk.objs.forEach(function (o) { o.visible = false; if (o.parent) o.parent.remove(o); try { o.geometry.dispose(); } catch (e) {} });
    worldGroup.add(m.me);
  });
  kids.forEach(function (c) { if (c._mg && !c.children.length && !c.isMesh && c.parent) c.parent.remove(c); });
}


/* ===================== CUSTOM MAPS (created with "New map" in the Map Editor) =====================
   The editor writes src/js/custom_maps.js: one defCustomMap({...}) line per map + that map's MAP_EDITS. */
var CUSTOM_DEFS = [];
var CUSTOM_THEMES = {
  grass:   { n: 'Grassland', t: { sky: 0x9cc7f0, fog: [60, 200], hemi: [0xdfefff, 0x4a6b3a, 0.78], sun: 0xfff2d0, ground: '#3d8f3d', speck: ['#2a7a2a', '#58b058', '#4aa040'], mount: 0x6f7f95, cloud: 0xffffff }, tree: [0.27, 0.55, 0.24], rock: 0x8a8d92 },
  forest:  { n: 'Dark Forest', t: { sky: 0x5a7a6a, fog: [40, 150], hemi: [0xbfd8c8, 0x1a3a22, 0.62], sun: 0xd8f0d0, ground: '#1f5a2c', speck: ['#174a22', '#2a6a36', '#1c5228'], mount: 0x3a5a48, cloud: 0xc8d8cc }, tree: [0.35, 0.5, 0.16], rock: 0x5a6a60 },
  desert:  { n: 'Desert', t: { sky: 0xf0cf94, fog: [60, 210], hemi: [0xfff0d0, 0x8a6a3a, 0.85], sun: 0xffe0a0, ground: '#d8b46a', speck: ['#c89e56', '#e6c47e', '#bf9650'], mount: 0xa8825a, cloud: 0xfff4dc }, tree: [0.14, 0.45, 0.3], rock: 0xb08a5a },
  snow:    { n: 'Snowfield', t: { sky: 0xcfe2f4, fog: [50, 180], hemi: [0xeef6ff, 0x9ab0c8, 0.9], sun: 0xffffff, ground: '#e8f0f8', speck: ['#d4e2f0', '#f6faff', '#c4d6e8'], mount: 0xaec4dc, cloud: 0xffffff }, tree: [0.5, 0.35, 0.5], rock: 0xa8b4c4 },
  volcano: { n: 'Volcano', t: { sky: 0x6a2a1a, fog: [40, 160], hemi: [0xffb080, 0x4a1408, 0.7], sun: 0xff9a60, ground: '#3a1a14', speck: ['#2a100c', '#5a2a1c', '#4a2014'], mount: 0x4a2418, cloud: 0x8a4a3a }, tree: [0.03, 0.4, 0.12], rock: 0x3a2a28 },
  night:   { n: 'Night / Purple', t: { sky: 0x1a1a3a, fog: [40, 160], hemi: [0x8a8ad8, 0x20204a, 0.6], sun: 0x9a9aff, ground: '#2a2250', speck: ['#201a40', '#3a306a', '#2c2458'], mount: 0x302a5a, cloud: 0x5a5a9a }, tree: [0.72, 0.45, 0.2], rock: 0x4a4a6a },
  swamp:   { n: 'Swamp', t: { sky: 0x7a8a60, fog: [30, 130], hemi: [0xc8d8a0, 0x2a3a1a, 0.62], sun: 0xe0e8b0, ground: '#4a5a2a', speck: ['#3a4a20', '#5a6a34', '#46562a'], mount: 0x4a5a38, cloud: 0xb8c898 }, tree: [0.2, 0.4, 0.14], rock: 0x5a5a48 },
  ocean:   { n: 'Ocean / Beach', sea: 1, sky: 'day', t: { sky: 0x8cc8f0, fog: [70, 230], hemi: [0xe6f4ff, 0x6a8aa8, 0.9], sun: 0xfff4d8, ground: '#e3cd96', speck: ['#d4bb82', '#efdcaa', '#cbb27a'], mount: 0x8aa8c0, cloud: 0xffffff }, tree: [0.24, 0.5, 0.3], rock: 0x9a9a92 },
  ice:     { n: 'Ice Cave', t: { sky: 0x8ac0e8, fog: [40, 160], hemi: [0xd8f0ff, 0x4a7aa8, 0.85], sun: 0xe8f8ff, ground: '#9ac8e8', speck: ['#84b8de', '#b4dcf6', '#78acd4'], mount: 0x6a9ac4, cloud: 0xe8f6ff }, tree: [0.55, 0.5, 0.6], rock: 0x8ab4d4 }
};
var CUSTOM_DENS = { 0: 0, 1: 0.35, 2: 1, 3: 1.8 };      // props: none / light / normal / dense
function customId(name, taken) {
  var b = String(name || 'map').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 16); if (!/^[a-z]/.test(b)) b = 'map_' + b; if (b.length < 2) b = 'newmap';
  var id = b, n = 2; while (taken(id)) { id = b.slice(0, 16) + '_' + n; n++; } return id;
}
function defCustomMap(d) {
  if (!d || !/^[a-z][a-z0-9_]{1,19}$/.test(d.id || '')) return null;
  var th = CUSTOM_THEMES[d.theme] || CUSTOM_THEMES.grass, dens = CUSTOM_DENS[d.props == null ? 2 : d.props] || 0;
  var en = (d.enemies || []).filter(function (k) { return ENEMY_TYPES[k] && !ENEMY_TYPES[k].boss; }); if (!en.length) en = ['goblin'];
  var top = Math.max.apply(null, en.map(function (k) { return ENEMY_TYPES[k].lvl; }));
  var R = Math.max(40, Math.min(1200, d.R | 0 || 200)), m = {
    id: d.id, name: String(d.name || d.id).slice(0, 28), min: Math.max(1, d.min | 0 || 1), R: R, safeR: Math.max(0, Math.min(R - 10, +d.safeR || 24)), safe2x: true, tier: Math.max(1, Math.min(9, Math.ceil(top / 17))),
    hub: false, weather: null, noBoss: true, noEdge: true, enemies: en, noMobs: !!d.noMobs, noWB: d.wb === false, custom: true, theme: th.t, sea: !!th.sea, sky: th.sky || null,
    build: function (g, mm) {
      if (!dens) return;
      var clear = function (x, z) { return Math.hypot(x, z) < mm.safeR + 4; }, nT = Math.round(mm.R * mm.R / 480 * dens), nR = Math.round(mm.R * mm.R / 1400 * dens);
      var trunk = geoUp(new THREE.CylinderGeometry(0.18, 0.28, 1.7, 6), 0.85), f1 = geoUp(new THREE.ConeGeometry(1.35, 2.3, 7), 2.35), f2 = geoUp(new THREE.ConeGeometry(1.0, 1.9, 7), 3.4), fm = stdMat(0xffffff), tc = th.tree;
      scatter(g, [{ geo: trunk, mat: stdMat(0x6a4524) }, { geo: f1, mat: fm, tint: true }, { geo: f2, mat: fm, tint: true }], nT,
        { rMin: mm.safeR + 4, rMax: mm.R + 10, sMin: 0.8, sMax: 1.7, obs: 0.55, gap: 1.4, clear: clear, color: function () { return hsl(tc[0] + Math.random() * 0.05, tc[1], tc[2] + Math.random() * 0.1); } });
      addRocks(g, mm, nR, th.rock);
    } };
  var keep = {}; ['id', 'name', 'min', 'R', 'safeR', 'theme', 'props', 'enemies', 'noMobs', 'wb'].forEach(function (k) { if (d[k] !== undefined) keep[k] = d[k]; });
  for (var i = MAPS.length - 1; i >= 0; i--) if (MAPS[i].id === d.id) MAPS.splice(i, 1);
  for (var j = CUSTOM_DEFS.length - 1; j >= 0; j--) if (CUSTOM_DEFS[j].id === d.id) CUSTOM_DEFS.splice(j, 1);
  delete texCache[d.id]; MAPS.push(m); CUSTOM_DEFS.push(keep); return m;
}
