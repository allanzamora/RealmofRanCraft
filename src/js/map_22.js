/* map_22.js - CANDY TOWN (Lv 250+): a sweet town of cupcake & gingerbread houses, lollipop trees, gumdrop hills, ice-cream-cone trees and a chocolate wall.
   Mobs (non-humanoid, new bodies from beasts2.js): Lollipop Snail, Cupcake Brute, Sprinkle Donut. Fixed EXP + gold only, no item drops, no boss. */
(function () {
  function bmob(key, name, lvl, beast, scale) {
    E(key, name, lvl, 'b', scale, W('dagger', 0x888888), {}, { hpMul: 3 });
    var T = ENEMY_TYPES[key]; T.xp = 30000; T.fixedXp = true; T.goldOnly = true; T.gold = [10000, 20000]; T.aggro = 14; T.beast = beast; T.rareDrop = 0.02; T.pieceDrop = 0.01;
  }
  bmob('cd_snail', 'Lollipop Snail', 250, { k: 'snail', c1: 0xffc0d8, c2: 0xff4a8a, eye: 0x222222, glow: 0 }, 1.7);
  bmob('cd_cake', 'Cupcake Brute', 251, { k: 'cupcake', c1: 0xff7ab8, c2: 0xe8c898, eye: 0x222222, glow: 0 }, 1.6);
  bmob('cd_donut', 'Sprinkle Donut', 252, { k: 'donut', c1: 0xe0a050, c2: 0xff5aa0, eye: 0x222222, glow: 0 }, 1.6);

  var CANDY = [0xff4a8a, 0xffd23a, 0x4ad0ff, 0x7aff6a, 0xb06aff, 0xff8a3a, 0xff6a6a];
  function candyColor() { return new THREE.Color(CANDY[Math.floor(Math.random() * CANDY.length)]); }
  function rot(geo, x, y) { geo.rotateX(x); geo.translate(0, y, 0); return geo; }
  function sc(g, m, clear, parts, n, o) { scatter(g, parts, n, Object.assign({ rMin: m.safeR + 6, rMax: m.R + 8, sMin: 0.8, sMax: 1.5, obs: 0.8, gap: 1.4, clear: clear }, o)); }
  function mk(c, ex) { return stdMat(c, ex); }

  function house(g, x, z, kind, ry) {              // hand-built town building; collision circle(s) around it
    var gr = new THREE.Group(), icing = mk(0xfff4f8), pink = mk(0xff7ab8), brown = mk(0x8a5a30), cream = mk(0xf0d8a8), choc = mk(0x5a3220), mint = mk(0x8affd0), red = mk(0xe02040);
    function add(geo, mat, px, py, pz) { var o = new THREE.Mesh(geo, mat); o.position.set(px, py, pz); o.castShadow = true; gr.add(o); return o; }
    if (kind === 0) {   // gingerbread house with icing roof + gumdrop buttons
      add(new THREE.BoxGeometry(7, 4.6, 6), mk(0xb8743a), 0, 2.3, 0); var roof = add(new THREE.ConeGeometry(6, 3.6, 4), icing, 0, 6.4, 0); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.9);
      add(new THREE.BoxGeometry(1.6, 2.8, 0.3), choc, 0, 1.4, 3.05); add(new THREE.BoxGeometry(1.3, 1.3, 0.3), mint, -2.2, 3, 3.05); add(new THREE.BoxGeometry(1.3, 1.3, 0.3), mint, 2.2, 3, 3.05);
      for (var i = 0; i < 7; i++) add(new THREE.SphereGeometry(0.4, 6, 5), mk(CANDY[i % 7]), -3 + i, 4.7, 3.1);
      add(new THREE.CylinderGeometry(0.45, 0.45, 2, 6), red, 2.4, 8, -1);
    } else if (kind === 1) {   // cupcake house
      add(new THREE.CylinderGeometry(4.4, 3.2, 4.4, 14), cream, 0, 2.2, 0); for (var k = 0; k < 10; k++) { var a = k / 10 * 6.283; add(new THREE.BoxGeometry(0.22, 4.2, 0.22), mk(0xc09060), Math.cos(a) * 3.8, 2.2, Math.sin(a) * 3.8); }
      add(new THREE.SphereGeometry(4.8, 12, 8), pink, 0, 5, 0).scale.y = 0.62; add(new THREE.SphereGeometry(3.3, 12, 8), mk(0xffa0cc), 0, 7.2, 0).scale.y = 0.65; add(new THREE.SphereGeometry(1.8, 10, 8), pink, 0, 9, 0).scale.y = 0.7; add(new THREE.SphereGeometry(0.9, 8, 6), red, 0, 10.4, 0);
      add(new THREE.BoxGeometry(1.5, 2.6, 0.3), choc, 0, 1.3, 4.1);
    } else if (kind === 2) {   // ice-cream shop: waffle cone roof
      add(new THREE.BoxGeometry(8, 4, 6), mk(0xffe8f0), 0, 2, 0); add(new THREE.BoxGeometry(8.4, 0.8, 6.4), mk(0x4ad0ff), 0, 4.2, 0); var cone = add(new THREE.ConeGeometry(2.6, 5, 10), mk(0xd8a050), 0, 7.3, 0); cone.rotation.x = Math.PI; add(new THREE.SphereGeometry(3, 12, 8), mk(0xff9ac8), 0, 10.4, 0); add(new THREE.SphereGeometry(0.7, 8, 6), red, 0, 13.2, 0);
      add(new THREE.BoxGeometry(5, 0.4, 1.8), mk(0xff4a8a), 0, 3.2, 3.8); add(new THREE.BoxGeometry(1.6, 2.6, 0.3), choc, 0, 1.3, 3.05);
    } else {   // chocolate tower with candy stripes
      add(new THREE.BoxGeometry(5.5, 11, 5.5), choc, 0, 5.5, 0); for (var q = 0; q < 4; q++) add(new THREE.BoxGeometry(5.7, 0.8, 5.7), q % 2 ? icing : pink, 0, 1.8 + q * 2.8, 0); add(new THREE.ConeGeometry(4.2, 4, 6), mint, 0, 13, 0); add(new THREE.SphereGeometry(0.6, 6, 5), mk(0xffd23a), 0, 15.3, 0);
    }
    gr.position.set(x, 0, z); gr.rotation.y = ry; g.add(gr);
    addObstacle(x, z, kind === 3 ? 3.4 : 4.6); if (kind !== 3) { addObstacle(x + Math.sin(ry) * 2, z + Math.cos(ry) * 2, 3.2); }
  }

  MAPS.push({ id: 'candytown', name: 'Candy Town', min: 230, R: 200, safeR: 16, tier: 9, hub: false, weather: null, noBoss: true, noEdge: true, noWall: true, enemies: ['cd_snail', 'cd_cake', 'cd_donut'],
    theme: { sky: 0xffc8e8, fog: [55, 230], hemi: [0xfff0fa, 0xffa8d0, 0.95], sun: 0xfff0e0, ground: '#ffb8d8', speck: ['#ff90c0', '#fff0f8', '#ffd8ec', '#c8f0ff', '#fff2a0'], mount: 0x7a4a30, cloud: 0xffe8f6 },
    build: function (g, m) {
      var BLD = [], clear = function (x, z) { if (Math.hypot(x, z) < m.safeR + 4) return true; for (var q = 0; q < BLD.length; q++) if (Math.hypot(BLD[q][0] - x, BLD[q][1] - z) < 8) return true; return false; }, R = m.R;
      /* chocolate boundary wall with white icing on top + gumdrop studs */
      var wall = new THREE.Mesh(new THREE.CylinderGeometry(R + 1, R + 1, 11, 72, 1, true), new THREE.MeshStandardMaterial({ color: 0x5a3220, side: THREE.DoubleSide, roughness: 0.9 })); wall.position.y = 5.5; g.add(wall);
      var ic = new THREE.Mesh(new THREE.TorusGeometry(R + 1, 1.3, 6, 72), mk(0xfff4f8)); ic.rotation.x = Math.PI / 2; ic.position.y = 11; g.add(ic);
      for (var i = 0; i < 48; i++) { var a = i / 48 * Math.PI * 2, gd = new THREE.Mesh(new THREE.SphereGeometry(1.7, 8, 6, 0, 6.283, 0, 1.6), mk(CANDY[i % 7])); gd.position.set(Math.cos(a) * (R + 1), 11.6, Math.sin(a) * (R + 1)); g.add(gd); }
      for (var j = 0; j < 24; j++) { var a2 = j / 24 * Math.PI * 2 + 0.07, pole = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 20, 8), mk(j % 2 ? 0xff4a6a : 0xfff4f8)); pole.position.set(Math.cos(a2) * (R + 3), 10, Math.sin(a2) * (R + 3)); g.add(pole); var hk = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.7, 6, 10, Math.PI), mk(0xff4a6a)); hk.position.set(Math.cos(a2) * (R + 3), 20, Math.sin(a2) * (R + 3)); hk.rotation.y = -a2 + Math.PI / 2; g.add(hk); }
      /* the town: a ring of buildings with a street between them, leaving the safe zone + portal free */
      for (var b = 0; b < 16; b++) { var ba = b / 16 * Math.PI * 2 + 0.2, br = 40 + (b % 2) * 14, bx = Math.cos(ba) * br, bz = Math.sin(ba) * br; house(g, bx, bz, b % 4, Math.atan2(-bx, -bz)); BLD.push([bx, bz]); }
      for (var c = 0; c < 10; c++) { var ca = c / 10 * Math.PI * 2 + 0.5, cr = 78 + (c % 3) * 12, cx = Math.cos(ca) * cr, cz = Math.sin(ca) * cr; house(g, cx, cz, (c + 1) % 4, Math.atan2(-cx, -cz)); BLD.push([cx, cz]); }
      /* scattered candy nature */
      sc(g, m, clear, [{ geo: geoUp(new THREE.CylinderGeometry(0.16, 0.16, 5, 6), 2.5), mat: mk(0xfff4f8) }, { geo: rot(new THREE.CylinderGeometry(1.7, 1.7, 0.4, 16), Math.PI / 2, 5.6), mat: mk(0xffffff), tint: true }], 70, { sMin: 0.9, sMax: 1.6, obs: 0.4, color: candyColor });                       // lollipop trees
      sc(g, m, clear, [{ geo: rot(new THREE.ConeGeometry(0.9, 2.6, 8), Math.PI, 1.3), mat: mk(0xd8a050) }, { geo: geoUp(new THREE.SphereGeometry(1.3, 9, 7), 3.2), mat: mk(0xffffff), tint: true }], 60, { sMin: 0.9, sMax: 1.5, obs: 0.7, color: candyColor });   // ice-cream-cone trees
      sc(g, m, clear, [{ geo: new THREE.SphereGeometry(1.8, 10, 7, 0, 6.283, 0, Math.PI / 2), mat: mk(0xffffff), tint: true }], 110, { sMin: 0.6, sMax: 2.2, obs: 1.2, color: candyColor });                                                                                               // gumdrops
      sc(g, m, clear, [{ geo: geoUp(new THREE.CylinderGeometry(0.25, 0.25, 4.4, 6), 2.2), mat: mk(0xfff4f8) }, { geo: geoUp(new THREE.TorusGeometry(0.8, 0.25, 6, 10, Math.PI), 4.4), mat: mk(0xff4a6a) }], 50, { sMin: 0.9, sMax: 1.8, obs: 0.4 });                                   // candy canes
      sc(g, m, clear, [{ geo: geoUp(new THREE.SphereGeometry(1.3, 8, 6), 1.2), mat: mk(0xffffff), tint: true }, { geo: new THREE.SphereGeometry(0.9, 8, 6).translate(1.1, 1.8, 0.2), mat: mk(0xffffff), tint: true }], 60, { sMin: 0.8, sMax: 1.6, obs: 1.0, color: function () { return new THREE.Color(Math.random() < 0.5 ? 0xffb0d8 : 0xb8e4ff); } });   // cotton candy bushes
      addRocks(g, m, 60, 0x5a3220);
    } });
})();
