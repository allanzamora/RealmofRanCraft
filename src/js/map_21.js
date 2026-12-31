/* map_21.js - GRAND TOWER (Lv 210+): the inside of a huge building with 3 real floors joined by ramps.
   Floor 1 = Marble Lobby (Gilded Mimic) · Floor 2 = Clockwork Gallery (Brass Gearbug) · Floor 3 = Chandelier Hall (Haunted Chandelier).
   Floors / ramps / walls / mob spots are MAP_EDITS data (open it in the Map Editor); the coloured floors and walls are drawn by build(). */
(function () {
  function bmob(key, name, lvl, beast, scale) {
    E(key, name, lvl, 'b', scale, W('dagger', 0x888888), {}, { hpMul: 3 });
    var T = ENEMY_TYPES[key]; T.xp = 24000; T.fixedXp = true; T.goldOnly = true; T.gold = [8000, 16000]; T.aggro = 14; T.beast = beast; T.rareDrop = 0.02; T.pieceDrop = 0.01;
  }
  bmob('tw_mimic', 'Gilded Mimic', 210, { k: 'mimic', c1: 0x7a4a2a, c2: 0xffcf40, eye: 0xff3030, glow: 1 }, 1.6);
  bmob('tw_gear', 'Brass Gearbug', 211, { k: 'gearbug', c1: 0xb08a3a, c2: 0x6a6a72, eye: 0x5affc8, glow: 1 }, 1.6);
  bmob('tw_chand', 'Haunted Chandelier', 212, { k: 'chandelier', c1: 0x3a3a48, c2: 0xffd070, eye: 0x8affff, glow: 1 }, 1.5);

  var B = 64, H1 = 28, H2 = 56, WH = 88, CEIL = 90, RL = 48;      // building half-size, floor heights, wall height
  var seed = 210; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  var floors = [
    [-64, -40, -4, 64, H1, 0], [-4, -64, 64, 64, H1, 0], [-64, -64, -52, -40, H1, 0], [-52, -64, -4, -58, H1, 0],          // floor 2 (hole at x-52..-4, z-58..-40 for the first ramp)
    [-64, -64, 4, 64, H2, 0], [4, -64, 64, 42, H2, 0], [52, 42, 64, 64, H2, 0], [4, 62, 52, 64, H2, 0]];                     // floor 3 (hole at x4..52, z42..62 for the second ramp)
  var decor = [
    ['rstairs', -28, -50, 3.2, 0, 0, H1, RL, 1, 1, 1, 0],         // ground -> floor 2 (rises toward +x)
    ['rstairs', 28, 52, 3.2, Math.PI, H1, H1, RL, 1, 1, 1, 0]];     // floor 2 -> floor 3 (rises toward -x)
  var walls = [];
  [0, H1, H2].forEach(function (y) {               // outer walls on every floor (collision only: the coloured walls are drawn in build)
    walls.push([-B, -B, B, -B, y, 1, 12, 1.4, 0], [B, -B, B, B, y, 1, 12, 1.4, 0], [B, B, -B, B, y, 1, 12, 1.4, 0], [-B, B, -B, -B, y, 1, 12, 1.4, 0]);
  });
  var HOLE1 = [-52, -58, -4, -40], HOLE2 = [4, 42, 52, 62];
  [[HOLE1, H1], [HOLE2, H2]].forEach(function (p) {   // railings around the stairwell holes
    var h = p[0], y = p[1];
    if (p[1] === H1) { walls.push([h[0], h[3], h[2], h[3], y, 0, 1.3, 0.3, 0], [h[0], h[1], h[0], h[3], y, 0, 1.3, 0.3, 0]); }
    else { walls.push([h[0], h[1], h[2], h[1], y, 0, 1.3, 0.3, 0], [h[2], h[1], h[2], h[3], y, 0, 1.3, 0.3, 0]); }
  });
  /* inner partition walls (with wide doorways) - drawn in build, collision here */
  var PART = {};
  PART[0] = [[-30, -64, -30, -30], [-30, -8, -30, 24], [30, -64, 30, -34], [30, -12, 30, 20], [30, 44, 30, 64]];
  PART[H1] = [[0, -64, 0, -36], [0, -14, 0, 14], [0, 40, 0, 64], [-64, 8, -34, 8]];
  PART[H2] = [[-20, -64, -20, -24], [-20, 0, -20, 30], [20, -40, 20, -6], [20, 18, 20, 36], [-64, 4, -44, 4]];
  Object.keys(PART).forEach(function (y) { PART[y].forEach(function (w) { walls.push([w[0], w[1], w[2], w[3], +y, 1, 12, 1.2, 0]); }); });
  /* furniture / props */
  function D(k, x, z, s, y) { decor.push([k, x, z, s, 0, y, 0, 0, 0, 1, 1, 0]); }
  [[-50, -20], [-50, 20], [50, -50], [50, 50], [-12, -28], [12, 44], [0, -56]].forEach(function (p) { D('pillar', p[0], p[1], 1.1, 0); });
  [[-56, 40], [56, -30], [20, -56]].forEach(function (p) { D('statue', p[0], p[1], 1.2, 0); });
  [[-44, 52], [44, -10], [-12, 30]].forEach(function (p) { D('crate', p[0], p[1], 1.0, 0); });
  [[-56, -10], [-56, 40], [56, -20], [56, 30], [10, -56], [-20, 56]].forEach(function (p) { D('torch', p[0], p[1], 1.2, H1); });
  [[-46, 30], [-10, -28], [48, 20], [8, 30]].forEach(function (p) { D('barrel', p[0], p[1], 1.0, H1); });
  [[-56, -30], [-56, 30], [56, -30], [56, 30], [10, -56], [-10, 56]].forEach(function (p) { D('pillar', p[0], p[1], 1.1, H2); });
  [[-40, -40], [40, -20], [-40, 40]].forEach(function (p) { D('lamp', p[0], p[1], 1.3, H2); });
  /* mobs: 10 per floor, spread over the rooms */
  var spawns = [], spots = {
    0: [[-48, -10], [-48, 30], [-58, -30], [-14, -30], [-12, 0], [-10, 40], [14, -48], [12, 6], [16, 46], [46, -30], [48, 8], [46, 48]],
    1: [[-48, 30], [-48, 52], [-14, -30], [-14, -10], [-12, 28], [14, -48], [16, -8], [14, 30], [40, -40], [46, 0], [46, 28], [30, 34]],
    2: [[-48, -48], [-48, -10], [-48, 30], [-6, -50], [-8, -8], [-6, 40], [10, -50], [12, 4], [40, -50], [46, -8], [46, 20], [-10, 52]] };
  ['tw_mimic', 'tw_gear', 'tw_chand'].forEach(function (key, f) { spots[f].forEach(function (p) { spawns.push([key, p[0], p[1], f * H1]); }); });
  window.MAP_EDITS = window.MAP_EDITS || {};
  window.MAP_EDITS.grandtower = window.MAP_EDITS.grandtower || { floors: floors, decor: decor, walls: walls, spawns: spawns };

  function tex(c1, c2, n, kind) {
    var cv = document.createElement('canvas'); cv.width = cv.height = 128; var x = cv.getContext('2d');
    x.fillStyle = c1; x.fillRect(0, 0, 128, 128);
    if (kind === 'check') { x.fillStyle = c2; x.fillRect(0, 0, 64, 64); x.fillRect(64, 64, 64, 64); }
    else if (kind === 'wood') { x.fillStyle = c2; for (var i = 0; i < 4; i++) { x.fillRect(0, i * 32 + 30, 128, 2); x.fillRect((i % 2) * 64 + 30, i * 32, 2, 32); } }
    else { x.strokeStyle = c2; x.lineWidth = 6; x.strokeRect(10, 10, 108, 108); x.lineWidth = 2; x.strokeRect(26, 26, 76, 76); }
    var t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(n, n); return t;
  }
  function slab(g, x1, z1, x2, z2, y, thick, mat) { var m = new THREE.Mesh(new THREE.BoxGeometry(x2 - x1, thick, z2 - z1), mat); m.position.set((x1 + x2) / 2, y, (z1 + z2) / 2); m.receiveShadow = true; g.add(m); return m; }
  function wallBox(g, x1, z1, x2, z2, y0, h, t, mat) { var dx = x2 - x1, dz = z2 - z1, L = Math.hypot(dx, dz), m = new THREE.Mesh(new THREE.BoxGeometry(L, h, t), mat); m.position.set((x1 + x2) / 2, y0 + h / 2, (z1 + z2) / 2); m.rotation.y = -Math.atan2(dz, dx); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; }

  MAPS.push({ id: 'grandtower', name: 'Grand Tower', min: 210, R: 92, safeR: 10, tier: 9, hub: false, weather: null, noBoss: true, noEdge: true, noWall: true, enemies: ['tw_mimic', 'tw_gear', 'tw_chand'],
    theme: { sky: 0x1c1626, fog: [60, 200], hemi: [0xffeed0, 0x5a4a60, 1.05], sun: 0xffe8c8, ground: '#4a4048', speck: ['#3a3038', '#58505a'], mount: 0x2a2030, cloud: 0x1c1626 },
    build: function (g, m) {
      var cream = new THREE.MeshStandardMaterial({ color: 0xe0cfae, roughness: 1 }), trim = new THREE.MeshStandardMaterial({ color: 0x8a5a3a, roughness: 1 }), inner = new THREE.MeshStandardMaterial({ color: 0xcdbd9c, roughness: 1 }), gold = new THREE.MeshStandardMaterial({ color: 0xe8c040, roughness: 0.5, emissive: 0x6a4a00, emissiveIntensity: 0.5 });
      /* floors */
      slab(g, -B - 1, -B - 1, B + 1, B + 1, 0.03, 0.1, new THREE.MeshStandardMaterial({ map: tex('#f0ece4', '#2a2a30', 16, 'check'), roughness: 0.6 }));
      var wood = new THREE.MeshStandardMaterial({ map: tex('#a8743c', '#6a4220', 8, 'wood'), roughness: 0.9 }), carpet = new THREE.MeshStandardMaterial({ map: tex('#27306a', '#e8c040', 8, 'rug'), roughness: 1 });
      floors.forEach(function (f) { if (f[4] === H1) slab(g, f[0], f[1], f[2], f[3], H1 + 0.04, 0.1, wood); else slab(g, f[0], f[1], f[2], f[3], H2 + 0.04, 0.1, carpet); });
      slab(g, -6, -B, 6, B, 0.07, 0.06, new THREE.MeshStandardMaterial({ color: 0x9a1c28, roughness: 1 }));       // red carpet down the lobby
      /* outer walls + ceiling */
      wallBox(g, -B - 1, -B, B + 1, -B, 0, WH, 2, cream); wallBox(g, -B - 1, B, B + 1, B, 0, WH, 2, cream); wallBox(g, -B, -B, -B, B, 0, WH, 2, cream); wallBox(g, B, -B, B, B, 0, WH, 2, cream);
      [0, H1, H2].forEach(function (y) { wallBox(g, -B, -B + 1.1, B, -B + 1.1, y, 1.2, 0.4, trim); wallBox(g, -B, B - 1.1, B, B - 1.1, y, 1.2, 0.4, trim); wallBox(g, -B + 1.1, -B, -B + 1.1, B, y, 1.2, 0.4, trim); wallBox(g, B - 1.1, -B, B - 1.1, B, y, 1.2, 0.4, trim); });
      var ceil = new THREE.Mesh(new THREE.PlaneGeometry(B * 2 + 4, B * 2 + 4), new THREE.MeshBasicMaterial({ color: 0x1a1420, side: THREE.DoubleSide })); ceil.rotation.x = Math.PI / 2; ceil.position.y = CEIL; g.add(ceil);
      /* partitions (drawn) */
      Object.keys(PART).forEach(function (y) { PART[y].forEach(function (w) { wallBox(g, w[0], w[1], w[2], w[3], +y, 16, 1.2, inner); wallBox(g, w[0], w[1], w[2], w[3], +y + 15.4, 0.7, 1.6, trim); }); });
      /* windows on the outer walls (glowing panes) */
      var pane = new THREE.MeshBasicMaterial({ color: 0xffd890 });
      [0, H1, H2].forEach(function (y) { for (var i = -48; i <= 48; i += 24) { slab(g, i - 2.2, -B + 0.95, i + 2.2, -B + 1.05, y + 6, 5, pane); slab(g, i - 2.2, B - 1.05, i + 2.2, B - 0.95, y + 6, 5, pane); slab(g, -B + 0.95, i - 2.2, -B + 1.05, i + 2.2, y + 6, 5, pane); slab(g, B - 1.05, i - 2.2, B - 0.95, i + 2.2, y + 6, 5, pane); } });
      /* furniture: bookshelves on floor 2, chandeliers + gold columns on floor 3, banners in the lobby */
      var shelf = new THREE.MeshStandardMaterial({ color: 0x5a3a20, roughness: 1 }), bk = [0xc0392b, 0x2e86c1, 0x27ae60, 0xf1c40f, 0x8e44ad].map(function (c) { return new THREE.MeshStandardMaterial({ color: c, roughness: 1 }); });
      for (var s = 0; s < 8; s++) { var sx = -56 + s * 8, sz = B - 3; if (sx > -6 && sx < 6) continue; var sh = new THREE.Mesh(new THREE.BoxGeometry(5, 7, 1.2), shelf); sh.position.set(sx, H1 + 3.5, sz); g.add(sh); for (var r = 0; r < 4; r++) { var bb = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1, 0.5), bk[(s + r) % 5]); bb.position.set(sx, H1 + 1 + r * 1.6, sz - 0.5); g.add(bb); } addObstacle(sx, sz, 2.6); }
      for (var c = 0; c < 6; c++) { var cx = -40 + (c % 3) * 40, cz = -30 + Math.floor(c / 3) * 60, ch = new THREE.Group(); var ring = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.15, 6, 16), gold); ring.rotation.x = Math.PI / 2; ch.add(ring); var chain = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 7, 4), gold); chain.position.y = 3.5; chain.scale.y = 1.6; ch.add(chain);
        for (var k = 0; k < 6; k++) { var fl = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.6, 5), new THREE.MeshBasicMaterial({ color: 0xffe27a })); fl.position.set(Math.cos(k * 1.047) * 2.4, 0.6, Math.sin(k * 1.047) * 2.4); ch.add(fl); }
        ch.position.set(cx, H2 + 16, cz); g.add(ch); }
      for (var bn = -3; bn <= 3; bn += 2) { var ban = new THREE.Mesh(new THREE.BoxGeometry(0.3, 8, 3), new THREE.MeshStandardMaterial({ color: 0x8a1020, roughness: 1 })); ban.position.set(-B + 1.3, 17 - 6 + bn * 0 + 4, bn * 14); g.add(ban); }
    } });
})();
