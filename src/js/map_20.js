/* map_20.js - SKY ISLAND (Lv 160+): a grass island floating in a sea of clouds, with 7 higher floating islets you reach by ramps.
   Mobs (all NON-humanoid, new bodies from beasts2.js): Cloud Manta, Thunder Roc, Aurora Jelly. Fixed EXP + gold only, no item drops, no boss.
   The layout (islets, ramps, trees, ruins, exact mob spots) is MAP_EDITS data, so it can be opened and changed in the Map Editor. */
(function () {
  function bmob(key, name, lvl, beast, scale, xp, gold) {
    E(key, name, lvl, 'b', scale, W('dagger', 0x888888), {}, { hpMul: 3 });
    var T = ENEMY_TYPES[key]; T.xp = xp; T.fixedXp = true; T.goldOnly = true; T.gold = gold; T.aggro = 14; T.beast = beast; T.rareDrop = 0.02; T.pieceDrop = 0.01;
  }
  bmob('sk_manta', 'Cloud Manta', 160, { k: 'manta', c1: 0x7fb8e8, c2: 0xe8f6ff, eye: 0xffffff, glow: 1 }, 1.6, 18000, [6000, 12000]);
  bmob('sk_roc', 'Thunder Roc', 161, { k: 'roc', c1: 0x5a6a8a, c2: 0xffe14a, eye: 0xffe14a, glow: 1 }, 1.5, 18000, [6000, 12000]);
  bmob('sk_jelly', 'Aurora Jelly', 162, { k: 'jelly', c1: 0xb48aff, c2: 0x7affd8, eye: 0xffffff, glow: 1 }, 1.6, 18000, [6000, 12000]);

  var seed = 160; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  var ISLETS = [[72, 14, 13, 6], [-64, 52, 13, 7], [-22, -88, 14, 8], [62, -72, 12, 9], [98, 66, 12, 10], [-98, -32, 12, 11], [16, 104, 14, 12]];   // [cx, cz, half-size, height]
  var floors = [], decor = [], spawns = [], KEYS = ['sk_manta', 'sk_roc', 'sk_jelly'];
  ISLETS.forEach(function (I, n) {
    var cx = I[0], cz = I[1], H = I[2], h = I[3];
    floors.push([cx - H, cz - H, cx + H, cz + H, h, 0]);
    var nx = 0, nz = 0, d = Math.hypot(cx, cz); if (Math.abs(cx) > Math.abs(cz)) nx = cx > 0 ? -1 : 1; else nz = cz > 0 ? -1 : 1;     // the side that faces the map centre
    var L = h * 3.4, s = 2.6, ccx = cx + nx * (H + L / 2 - 0.6), ccz = cz + nz * (H + L / 2 - 0.6), ry = Math.atan2(nz, -nx);
    decor.push(['rstairs', +ccx.toFixed(2), +ccz.toFixed(2), s, +ry.toFixed(4), 0, h, +L.toFixed(2), 1, 1, 1, 0]);
    for (var t = 0; t < 4; t++) decor.push(['tree', +(cx + (rnd() - 0.5) * H * 1.5).toFixed(1), +(cz + (rnd() - 0.5) * H * 1.5).toFixed(1), 0.9 + rnd() * 0.4, 0, h, 0, 0, 0, 1, 1, 0]);
    decor.push([n % 2 ? 'crystalfloat' : 'ruinpillar', cx, cz, n % 2 ? 1.2 : 1, 0, h, 0, 0, 0, 1, 1, 0]);
    for (var k = 0; k < 4; k++) { var a = k * 1.57 + 0.6, r = H * 0.55; spawns.push([KEYS[(n + k) % 3], +(cx + Math.cos(a) * r).toFixed(1), +(cz + Math.sin(a) * r).toFixed(1), h]); }
  });
  /* main island: ruins, trees, flower beds, windmills, balloons */
  for (var i = 0; i < 46; i++) { var a = rnd() * 6.283, r = 32 + rnd() * 108; decor.push(['tree', +(Math.cos(a) * r).toFixed(1), +(Math.sin(a) * r).toFixed(1), 0.9 + rnd() * 0.6, 0, 0, 0, 0, 0, 1, 1, 0]); }
  for (var j = 0; j < 22; j++) { var a2 = rnd() * 6.283, r2 = 30 + rnd() * 112; decor.push([j % 3 ? 'flowerbed' : 'cloudpuff', +(Math.cos(a2) * r2).toFixed(1), +(Math.sin(a2) * r2).toFixed(1), 1 + rnd() * 0.5, 0, 0, 0, 0, 0, 1, 1, 0]); }
  for (var q = 0; q < 12; q++) { var a3 = q / 12 * 6.283 + 0.2, r3 = 46 + (q % 3) * 26; decor.push(['ruinpillar', +(Math.cos(a3) * r3).toFixed(1), +(Math.sin(a3) * r3).toFixed(1), 1 + (q % 2) * 0.3, 0, 0, 0, 0, 0, 1, 1, 0]); }
  [[-44, -24], [42, 36]].forEach(function (p) { decor.push(['windmill', p[0], p[1], 1.2, 0, 0, 0, 0, 0, 1, 1, 0]); });
  [[-30, 30], [28, -34], [8, 60]].forEach(function (p) { decor.push(['balloon', p[0], p[1], 1.4, 0, 0, 0, 0, 0, 1, 1, 0]); });
  decor.push(['temple', -12, -52, 1.3, 0, 0, 0, 0, 0, 1, 1, 0], ['beacon', 0, 36, 1.2, 0, 0, 0, 0, 0, 1, 1, 0]);
  for (var z = 0; z < 26; z++) { var a4 = rnd() * 6.283, r4 = 34 + rnd() * 104; spawns.push([KEYS[z % 3], +(Math.cos(a4) * r4).toFixed(1), +(Math.sin(a4) * r4).toFixed(1), 0]); }
  window.MAP_EDITS = window.MAP_EDITS || {};
  window.MAP_EDITS.skyisle = window.MAP_EDITS.skyisle || { floors: floors, decor: decor, spawns: spawns };

  MAPS.push({ id: 'skyisle', name: 'Sky Island', min: 160, R: 150, safeR: 14, tier: 9, hub: false, weather: null, noBoss: true, noEdge: true, noWall: true, enemies: KEYS,
    theme: { sky: 0x62bdf6, fog: [70, 300], hemi: [0xffffff, 0xa8d8ff, 1.0], sun: 0xfff6d8, ground: '#7ed36a', speck: ['#6cc058', '#92e07c', '#5eb04c', '#f4f08a'], mount: 0xffffff, cloud: 0xffffff },
    build: function (g, m) {
      var cloud = new THREE.MeshStandardMaterial({ color: 0xf6fbff, roughness: 1 }), R = m.R;
      var sea = new THREE.Mesh(new THREE.RingGeometry(R + 0.5, R + 500, 56), cloud); sea.rotation.x = -Math.PI / 2; sea.position.y = 0.04; cloud.polygonOffset = true; cloud.polygonOffsetFactor = -3; cloud.polygonOffsetUnits = -3; g.add(sea);
      for (var i = 0; i < 64; i++) {               // fluffy cloud rim all around the island
        var a = i / 64 * Math.PI * 2, rr = R + 3 + (i % 3) * 5, puff = new THREE.Mesh(new THREE.SphereGeometry(7 + (i * 7 % 6), 8, 6), cloud);
        puff.position.set(Math.cos(a) * rr, 0.5 + (i % 4) * 0.8, Math.sin(a) * rr); puff.scale.y = 0.55; g.add(puff);
      }
      var rock = new THREE.MeshStandardMaterial({ color: 0x8a7a68, flatShading: true, roughness: 1 }), dirt = new THREE.MeshStandardMaterial({ color: 0x6a4a30, roughness: 1 }), grass = new THREE.MeshStandardMaterial({ color: 0x7ed36a, roughness: 1 });
      ISLETS.forEach(function (I) {              // floating islets: grass top over the walkable floor, soil, then a rocky cone hanging underneath
        var cx = I[0], cz = I[1], H = I[2], h = I[3], top = new THREE.Mesh(new THREE.BoxGeometry(H * 2 + 0.5, 0.5, H * 2 + 0.5), grass); top.position.set(cx, h - 0.22, cz); top.receiveShadow = true; g.add(top);
        var soil = new THREE.Mesh(new THREE.BoxGeometry(H * 2 + 0.5, 1.6, H * 2 + 0.5), dirt); soil.position.set(cx, h - 1.3, cz); g.add(soil);
        var hc = Math.max(4, h * 0.85), cone = new THREE.Mesh(new THREE.ConeGeometry(H * 1.45, hc, 6), rock); cone.rotation.x = Math.PI; cone.position.set(cx, h - 2.1 - hc / 2, cz); g.add(cone);
      });
      for (var f = 0; f < 12; f++) {             // far-away floating islets for the view
        var fa = f / 12 * Math.PI * 2 + 0.3, fr = R + 70 + (f * 37 % 90), fy = 10 + (f * 13 % 40), fg = new THREE.Group(), s = 10 + (f * 5 % 9);
        var ft = new THREE.Mesh(new THREE.CylinderGeometry(s, s * 0.9, 2, 9), grass); fg.add(ft); var fc = new THREE.Mesh(new THREE.ConeGeometry(s * 0.9, s * 1.1, 7), rock); fc.rotation.x = Math.PI; fc.position.y = -1 - s * 0.55; fg.add(fc);
        var tr = new THREE.Mesh(new THREE.ConeGeometry(2.6, 6, 6), new THREE.MeshStandardMaterial({ color: 0x3f9a4a, flatShading: true })); tr.position.y = 4; fg.add(tr);
        fg.position.set(Math.cos(fa) * fr, fy, Math.sin(fa) * fr); g.add(fg);
      }
    } });
})();
