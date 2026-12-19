/* mapedit_anim.js - ANIMATED Map Editor decorations (flames, water, wind, magic, creatures...). Each prefab registers g.userData.an = [fn(t)] which meAnimUpdate runs every frame (only near the player). Walk-through ambient kinds have an empty collider. */
var ME_ANIMS = [], ME_ANIM_KINDS = ['bonfire', 'crystalfloat', 'fireflies', 'butterflies', 'swaytree', 'flag', 'magicring', 'smoke', 'lavapool', 'pond', 'lanterns', 'snowfall', 'sparkles', 'gear', 'wisp', 'flowerbed', 'floatrock', 'tesla', 'runecircle', 'bats', 'beacon', 'spinmill', 'waterfall', 'jetfountain', 'cloudpuff', 'balloon'];
function meAnimUpdate(dt) {
  if (!ME_ANIMS.length) return; var t = performance.now() / 1000, px = P.pos.x, pz = P.pos.z;
  for (var i = 0; i < ME_ANIMS.length; i++) { var a = ME_ANIMS[i], dx = a.x - px, dz = a.z - pz; if (dx * dx + dz * dz > 8100) continue; try { a.f(t + a.ph); } catch (e) {} }
}
(function () {
  var NONE = function () {};
  function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o == null ? 1 : o, depthWrite: o == null }); }
  function bx(g, w, h, d, x, y, z, mat) { var o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; }
  function cy(g, rt, rb, h, x, y, z, mat, seg) { var o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 10), mat); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; }
  function cn(g, r, h, x, y, z, mat, seg) { var o = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg || 7), mat); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; }
  function sp(g, r, x, y, z, mat) { var o = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), mat); o.position.set(x, y, z); g.add(o); return o; }
  function A(g, f) { (g.userData.an = g.userData.an || []).push(f); }
  function fr(x) { return x - Math.floor(x); }
  function ring(g, r0, r1, y, mat) { var o = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 32), mat); o.rotation.x = -Math.PI / 2; o.position.y = y; g.add(o); return o; }

  ME_PREFAB.bonfire = function (s, g) {
    for (var i = 0; i < 7; i++) { var l = cy(g, s * 0.12, s * 0.12, s * 1.1, Math.cos(i * 0.9) * s * 0.5, s * 0.15, Math.sin(i * 0.9) * s * 0.5, mc(0x5a3a1e), 6); l.rotation.z = Math.PI / 2; l.rotation.y = -i * 0.9; }
    var f1 = cn(g, s * 0.55, s * 1.5, 0, s * 0.8, 0, gl(0xff6a1a), 7), f2 = cn(g, s * 0.34, s * 1.1, 0, s * 0.8, 0, gl(0xffc23a), 7), f3 = cn(g, s * 0.16, s * 0.8, 0, s * 0.8, 0, gl(0xfff2a0), 6), em = [];
    for (var k = 0; k < 6; k++) em.push(sp(g, s * 0.06, 0, 0, 0, gl(0xffb040)));
    A(g, function (t) { f1.scale.set(1 + 0.12 * Math.sin(t * 11), 1 + 0.22 * Math.sin(t * 13), 1 + 0.12 * Math.cos(t * 9)); f2.scale.y = 1 + 0.25 * Math.sin(t * 15 + 1); f3.scale.y = 1 + 0.3 * Math.sin(t * 17 + 2); f1.rotation.y = t * 3;
      em.forEach(function (e, i) { var u = fr(t * 0.7 + i / 6); e.position.set(Math.sin(t * 2 + i * 2) * s * 0.4 * u, s * (0.9 + u * 2.6), Math.cos(t * 2 + i) * s * 0.4 * u); e.scale.setScalar(1 - u); }); });
  };
  ME_FOOT.bonfire = function (s, at) { at(0, 0, s * 0.7); };
  ME_PREFAB.crystalfloat = function (s, g) {
    var c = new THREE.Mesh(new THREE.OctahedronGeometry(s * 0.8, 0), new THREE.MeshStandardMaterial({ color: 0x6ad8ff, emissive: 0x2a98ff, emissiveIntensity: 0.9, roughness: 0.2 })); c.scale.y = 1.5; g.add(c);
    var sh = []; for (var i = 0; i < 4; i++) sh.push(new THREE.Mesh(new THREE.OctahedronGeometry(s * 0.18, 0), gl(0xbff0ff))), g.add(sh[i]);
    cy(g, s * 0.5, s * 0.7, s * 0.3, 0, s * 0.15, 0, mc(0x555a66), 8);
    A(g, function (t) { c.position.y = s * 2.2 + Math.sin(t * 1.6) * s * 0.3; c.rotation.y = t * 0.9; var p = 1 + 0.08 * Math.sin(t * 3); c.scale.set(p, 1.5 * p, p); sh.forEach(function (e, i) { var a = t * 1.4 + i * 1.571; e.position.set(Math.cos(a) * s * 1.3, s * 2.2 + Math.sin(t * 2 + i) * s * 0.4, Math.sin(a) * s * 1.3); e.rotation.y = t * 2; }); });
  };
  ME_FOOT.crystalfloat = function (s, at) { at(0, 0, s * 0.6); };
  ME_PREFAB.fireflies = function (s, g) { var f = []; for (var i = 0; i < 12; i++) f.push(sp(g, s * 0.07, 0, 1, 0, gl(0xf4ff6a)));
    A(g, function (t) { f.forEach(function (e, i) { var a = t * (0.4 + (i % 4) * 0.15) + i * 2.1; e.position.set(Math.cos(a) * s * (1 + (i % 3) * 0.7), s * (0.6 + 0.5 * Math.sin(t * 0.9 + i) + (i % 3) * 0.4), Math.sin(a * 1.3) * s * (1 + (i % 3) * 0.7)); e.scale.setScalar(0.5 + 0.5 * (Math.sin(t * 5 + i * 3) * 0.5 + 0.5)); }); }); };
  ME_FOOT.fireflies = NONE;
  ME_PREFAB.butterflies = function (s, g) { var bs = []; for (var i = 0; i < 6; i++) { var b = new THREE.Group(), col = [0xff7ab8, 0xffd23a, 0x7ad8ff][i % 3], w1 = new THREE.Mesh(new THREE.PlaneGeometry(s * 0.35, s * 0.3), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })), w2 = new THREE.Mesh(w1.geometry, w1.material); w1.position.x = s * 0.18; w2.position.x = -s * 0.18; b.add(w1); b.add(w2); g.add(b); bs.push({ b: b, w1: w1, w2: w2 }); }
    A(g, function (t) { bs.forEach(function (o, i) { var a = t * 0.5 + i * 1.05, r = s * (1.2 + (i % 3) * 0.6); o.b.position.set(Math.cos(a) * r, s * (1.1 + 0.4 * Math.sin(t + i)), Math.sin(a * 1.2) * r); o.b.rotation.y = -a; var fl = Math.sin(t * 16 + i) * 0.9; o.w1.rotation.z = fl; o.w2.rotation.z = -fl; o.w1.rotation.x = o.w2.rotation.x = -1.4; }); }); };
  ME_FOOT.butterflies = NONE;
  ME_PREFAB.swaytree = function (s, g) { cy(g, s * 0.3, s * 0.45, s * 3, 0, s * 1.5, 0, mc(0x6a4524), 7); var top = new THREE.Group(); top.position.y = s * 2.6; g.add(top);
    [[1.8, 2.4, 0.9], [1.4, 2.0, 2.4], [1.0, 1.6, 3.6]].forEach(function (c, i) { cn(top, s * c[0] * 0.8, s * c[1], 0, s * (c[2] - 2.6), 0, mc(i % 2 ? 0x3aa050 : 0x2f9045), 8); });
    A(g, function (t) { top.rotation.z = Math.sin(t * 1.3) * 0.05; top.rotation.x = Math.cos(t * 1.1) * 0.04; }); };
  ME_FOOT.swaytree = function (s, at) { at(0, 0, s * 0.55); };
  ME_PREFAB.flag = function (s, g) { cy(g, s * 0.06, s * 0.08, s * 5, 0, s * 2.5, 0, mc(0xb8b8c0), 6); sp(g, s * 0.13, 0, s * 5.05, 0, mc(0xffd23a)); var seg = [], cm = new THREE.MeshStandardMaterial({ color: 0xc0392b, side: THREE.DoubleSide }); for (var i = 0; i < 7; i++) { var p = new THREE.Mesh(new THREE.PlaneGeometry(s * 0.34, s * 1.1), cm); p.position.set(s * (0.2 + i * 0.32), s * 4.3, 0); p.rotation.z = Math.PI / 2; g.add(p); seg.push(p); }
    A(g, function (t) { seg.forEach(function (p, i) { p.position.z = Math.sin(t * 4.5 - i * 0.8) * s * 0.07 * (i + 1) * 0.5; p.position.y = s * 4.3 - Math.sin(t * 3 - i) * s * 0.03 * i; p.rotation.y = Math.sin(t * 4.5 - i * 0.8) * 0.4; }); }); };
  ME_FOOT.flag = function (s, at) { at(0, 0, s * 0.2); };
  ME_PREFAB.magicring = function (s, g) { var m1 = new THREE.Mesh(new THREE.TorusGeometry(s * 1.2, s * 0.07, 8, 32), gl(0x9a6aff)), m2 = new THREE.Mesh(new THREE.TorusGeometry(s * 0.85, s * 0.05, 8, 28), gl(0x6ad8ff)), gem = new THREE.Mesh(new THREE.OctahedronGeometry(s * 0.25, 0), gl(0xffffff)); g.add(m1); g.add(m2); g.add(gem); ring(g, 0, s * 1.2, 0.04, gl(0x6a3aff, 0.25));
    A(g, function (t) { m1.position.y = s * 1.6; m2.position.y = s * 1.6; m1.rotation.set(t * 0.8, t * 0.5, 0); m2.rotation.set(-t * 1.1, 0, t * 0.7); gem.position.y = s * 1.6 + Math.sin(t * 2) * s * 0.15; gem.rotation.y = t * 3; }); };
  ME_FOOT.magicring = NONE;
  ME_PREFAB.smoke = function (s, g) { cy(g, s * 0.5, s * 0.7, s * 0.4, 0, s * 0.2, 0, mc(0x4a4a50), 8); var p = [], m = []; for (var i = 0; i < 8; i++) { var mt = gl(0xb8b8c0, 0.5); m.push(mt); p.push(sp(g, s * 0.4, 0, 0, 0, mt)); }
    A(g, function (t) { p.forEach(function (e, i) { var u = fr(t * 0.25 + i / 8); e.position.set(Math.sin(t * 0.8 + i) * s * 0.4 * u + u * s * 0.5, s * 0.5 + u * s * 5, Math.cos(t * 0.6 + i) * s * 0.3 * u); e.scale.setScalar(0.5 + u * 1.8); m[i].opacity = 0.55 * (1 - u); }); }); };
  ME_FOOT.smoke = function (s, at) { at(0, 0, s * 0.6); };
  ME_PREFAB.lavapool = function (s, g) { var lv = new THREE.Mesh(new THREE.CylinderGeometry(s * 1.6, s * 1.6, 0.12, 24), gl(0xff5a1a)); lv.position.y = 0.08; g.add(lv); var rim = new THREE.Mesh(new THREE.TorusGeometry(s * 1.65, s * 0.22, 6, 24), mc(0x2a1a1a)); rim.rotation.x = Math.PI / 2; rim.position.y = 0.12; g.add(rim); var b = []; for (var i = 0; i < 6; i++) b.push(sp(g, s * 0.25, 0, 0.1, 0, gl(0xffc23a)));
    A(g, function (t) { lv.material.color.setRGB(1, 0.3 + 0.12 * Math.sin(t * 3), 0.08); b.forEach(function (e, i) { var u = fr(t * 0.5 + i * 0.37), a = i * 1.7; e.position.set(Math.cos(a) * s * 0.9 * (0.4 + (i % 3) * 0.3), 0.1 + Math.sin(u * Math.PI) * s * 0.35, Math.sin(a) * s * 0.9 * (0.4 + (i % 3) * 0.3)); e.scale.setScalar(Math.sin(u * Math.PI) + 0.05); }); }); };
  ME_FOOT.lavapool = function (s, at) { at(0, 0, s * 1.7); };
  ME_PREFAB.pond = function (s, g) { var w = new THREE.Mesh(new THREE.CylinderGeometry(s * 1.8, s * 1.8, 0.1, 28), new THREE.MeshStandardMaterial({ color: 0x3a98d8, roughness: 0.2, transparent: true, opacity: 0.85 })); w.position.y = 0.07; g.add(w); var rm = new THREE.Mesh(new THREE.TorusGeometry(s * 1.85, s * 0.2, 6, 24), mc(0x7a7a70)); rm.rotation.x = Math.PI / 2; rm.position.y = 0.1; g.add(rm); var rs = [], ms = [];
    for (var i = 0; i < 3; i++) { var mt = gl(0xffffff, 0.5); ms.push(mt); rs.push(ring(g, 0.9, 1, 0.14, mt)); } for (var k = 0; k < 4; k++) { var lp = new THREE.Mesh(new THREE.CylinderGeometry(s * 0.25, s * 0.25, 0.03, 8), mc(0x3a9a4a)); lp.position.set(Math.cos(k * 1.6) * s * 1.1, 0.14, Math.sin(k * 1.6) * s * 1.1); g.add(lp); }
    A(g, function (t) { rs.forEach(function (r, i) { var u = fr(t * 0.3 + i / 3); r.scale.setScalar(s * (0.2 + u * 1.5)); ms[i].opacity = 0.55 * (1 - u); }); }); };
  ME_FOOT.pond = NONE;
  ME_PREFAB.lanterns = function (s, g) { var L = [], cols = [0xff9a3a, 0xffc23a, 0xff6a3a]; for (var i = 0; i < 6; i++) { var o = bx(g, s * 0.4, s * 0.55, s * 0.4, 0, 0, 0, gl(cols[i % 3])); L.push(o); }
    A(g, function (t) { L.forEach(function (o, i) { var u = fr(t * 0.05 + i / 6); o.position.set(Math.sin(t * 0.5 + i * 2) * s * 1.2 + (i - 2.5) * s * 0.5, s * 0.5 + u * s * 9, Math.cos(t * 0.4 + i) * s * 1.2); o.rotation.y = t * 0.3 + i; o.scale.setScalar(u > 0.9 ? (1 - u) * 10 : Math.min(1, u * 10)); }); }); };
  ME_FOOT.lanterns = NONE;
  ME_PREFAB.snowfall = function (s, g) { var f = []; for (var i = 0; i < 36; i++) f.push(sp(g, s * 0.05, 0, 0, 0, gl(0xffffff))); var H = s * 6;
    A(g, function (t) { f.forEach(function (e, i) { var u = fr(t * (0.12 + (i % 5) * 0.02) + i * 0.137); e.position.set(Math.cos(i * 2.4) * s * 2.2 + Math.sin(t + i) * s * 0.3, H * (1 - u), Math.sin(i * 1.9) * s * 2.2 + Math.cos(t * 0.8 + i) * s * 0.3); }); }); };
  ME_FOOT.snowfall = NONE;
  ME_PREFAB.sparkles = function (s, g) { var f = [], cols = [0xff7ab8, 0xffd23a, 0x7ad8ff, 0xb08aff]; for (var i = 0; i < 16; i++) f.push(sp(g, s * 0.06, 0, 0, 0, gl(cols[i % 4])));
    A(g, function (t) { f.forEach(function (e, i) { var u = fr(t * 0.3 + i / 16), a = t * 1.6 + i * 0.9; e.position.set(Math.cos(a) * s * (0.3 + u), u * s * 3.2, Math.sin(a) * s * (0.3 + u)); e.scale.setScalar(Math.sin(u * Math.PI) * 1.2 + 0.05); }); }); };
  ME_FOOT.sparkles = NONE;
  ME_PREFAB.gear = function (s, g) { bx(g, s * 0.3, s * 2.4, s * 0.3, 0, s * 1.2, 0, mc(0x4a4d55)); var gr = new THREE.Group(); gr.position.y = s * 2.2; g.add(gr); var body = new THREE.Mesh(new THREE.CylinderGeometry(s * 0.9, s * 0.9, s * 0.35, 16), mc(0x8a8f98)); body.rotation.x = Math.PI / 2; gr.add(body); for (var i = 0; i < 10; i++) { var tth = bx(gr, s * 0.35, s * 0.35, s * 0.35, Math.cos(i * 0.628) * s * 1.05, Math.sin(i * 0.628) * s * 1.05, 0, mc(0x8a8f98)); tth.rotation.z = i * 0.628; }
    A(g, function (t) { gr.rotation.z = t * 0.9; }); };
  ME_FOOT.gear = function (s, at) { at(0, 0, s * 0.4); };
  ME_PREFAB.wisp = function (s, g) { var h = sp(g, s * 0.35, 0, 0, 0, gl(0x9ad8ff)), tr = []; for (var i = 0; i < 4; i++) tr.push(sp(g, s * (0.28 - i * 0.05), 0, 0, 0, gl(0x7ac0ff, 0.5 - i * 0.1)));
    A(g, function (t) { var a = t * 1.1; function pos(tt) { return [Math.cos(tt * 1.1) * s * 1.6, s * (1.6 + Math.sin(tt * 1.7) * 0.5), Math.sin(tt * 1.1 * 1.3) * s * 1.6]; } var p = pos(t); h.position.set(p[0], p[1], p[2]); h.scale.setScalar(1 + 0.15 * Math.sin(t * 6)); tr.forEach(function (e, i) { var q = pos(t - (i + 1) * 0.18); e.position.set(q[0], q[1], q[2]); }); }); };
  ME_FOOT.wisp = NONE;
  ME_PREFAB.flowerbed = function (s, g) { var f = [], cols = [0xff7ab8, 0xffd23a, 0xff5a5a, 0xb08aff, 0xffffff]; for (var i = 0; i < 14; i++) { var h = new THREE.Group(), a = i * 2.4, r = s * (0.3 + 0.9 * ((i * 37) % 10) / 10); h.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); cy(h, s * 0.03, s * 0.04, s * 0.9, 0, s * 0.45, 0, mc(0x3f9a4a), 4); sp(h, s * 0.17, 0, s * 0.95, 0, mc(cols[i % 5])); g.add(h); f.push(h); }
    A(g, function (t) { f.forEach(function (h, i) { h.rotation.z = Math.sin(t * 1.8 + i * 0.7) * 0.18; h.rotation.x = Math.cos(t * 1.5 + i) * 0.12; }); }); };
  ME_FOOT.flowerbed = NONE;
  ME_PREFAB.floatrock = function (s, g) { var r = new THREE.Group(); g.add(r); var k = new THREE.Mesh(new THREE.DodecahedronGeometry(s * 1.0, 0), mc(0x7a7468)); k.scale.y = 0.7; r.add(k); var c = new THREE.Mesh(new THREE.OctahedronGeometry(s * 0.35, 0), gl(0x6ad8ff)); c.position.y = s * 0.9; r.add(c); cn(r, s * 0.7, s * 1.2, 0, -s * 0.8, 0, mc(0x5a554c), 6).rotation.x = Math.PI;
    A(g, function (t) { r.position.y = s * 2.5 + Math.sin(t * 1.2) * s * 0.35; r.rotation.y = t * 0.3; c.rotation.y = t * 2; }); };
  ME_FOOT.floatrock = function (s, at) { at(0, 0, s * 0.8); };
  ME_PREFAB.tesla = function (s, g) { cy(g, s * 0.3, s * 0.6, s * 3, 0, s * 1.5, 0, mc(0x4a4d55), 8); var orb = sp(g, s * 0.5, 0, s * 3.4, 0, gl(0x9ad8ff)), arcs = []; for (var i = 0; i < 5; i++) { var a = bx(g, s * 0.05, s * 1.6, s * 0.05, 0, s * 3.4, 0, gl(0xe8f8ff)); a.visible = false; arcs.push(a); }
    A(g, function (t) { orb.scale.setScalar(1 + 0.2 * Math.sin(t * 20)); orb.material.color.setRGB(0.5 + 0.5 * Math.random(), 0.85, 1); arcs.forEach(function (a, i) { var on = Math.sin(t * 13 + i * 5) > 0.2 && Math.random() > 0.3; a.visible = on; if (on) { var an = Math.random() * 6.28; a.position.set(Math.cos(an) * s * 0.6, s * 3.4 + (Math.random() - 0.5) * s, Math.sin(an) * s * 0.6); a.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3); } }); }); };
  ME_FOOT.tesla = function (s, at) { at(0, 0, s * 0.65); };
  ME_PREFAB.runecircle = function (s, g) { var m1 = gl(0xb08aff, 0.6), o = ring(g, s * 1.6, s * 1.75, 0.05, m1), i2 = ring(g, s * 1.0, s * 1.08, 0.06, gl(0x6ad8ff, 0.6)), gl2 = new THREE.Group(); gl2.position.y = 0.07; g.add(gl2); for (var i = 0; i < 8; i++) { var r = bx(gl2, s * 0.22, 0.03, s * 0.5, Math.cos(i * 0.785) * s * 1.35, 0, Math.sin(i * 0.785) * s * 1.35, gl(0xd8c0ff)); r.rotation.y = -i * 0.785; }
    A(g, function (t) { gl2.rotation.y = t * 0.5; i2.rotation.z = t * 0.9; m1.opacity = 0.45 + 0.25 * Math.sin(t * 2.5); }); };
  ME_FOOT.runecircle = NONE;
  ME_PREFAB.bats = function (s, g) { var bs = []; for (var i = 0; i < 5; i++) { var b = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: 0x1a1a22, side: THREE.DoubleSide }), w1 = new THREE.Mesh(new THREE.PlaneGeometry(s * 0.5, s * 0.25), m), w2 = new THREE.Mesh(w1.geometry, m); w1.position.x = s * 0.25; w2.position.x = -s * 0.25; b.add(w1); b.add(w2); sp(b, s * 0.1, 0, 0, 0, m); g.add(b); bs.push({ b: b, w1: w1, w2: w2 }); }
    A(g, function (t) { bs.forEach(function (o, i) { var a = t * 0.9 + i * 1.26, r = s * (1.4 + (i % 2) * 0.9); o.b.position.set(Math.cos(a) * r, s * (3 + Math.sin(t * 1.3 + i) * 0.6), Math.sin(a * 1.1) * r); o.b.rotation.y = -a; var f = Math.sin(t * 14 + i * 2) * 0.7; o.w1.rotation.z = f; o.w2.rotation.z = -f; }); }); };
  ME_FOOT.bats = NONE;
  ME_PREFAB.beacon = function (s, g) { cy(g, s * 0.8, s * 1.0, s * 0.5, 0, s * 0.25, 0, mc(0x555a66), 8); var m = gl(0x9ae8ff, 0.35), b = cy(g, s * 0.4, s * 0.4, s * 14, 0, s * 7.5, 0, m, 12), m2 = gl(0xffffff, 0.5), b2 = cy(g, s * 0.15, s * 0.15, s * 14, 0, s * 7.5, 0, m2, 8); b.castShadow = b2.castShadow = false;
    A(g, function (t) { m.opacity = 0.28 + 0.12 * Math.sin(t * 3); b.scale.x = b.scale.z = 1 + 0.15 * Math.sin(t * 4); b2.rotation.y = t * 2; }); };
  ME_FOOT.beacon = function (s, at) { at(0, 0, s * 0.9); };
  ME_PREFAB.spinmill = function (s, g) { cy(g, s * 0.7, s * 1.1, s * 3.4, 0, s * 1.7, 0, mc(0xd8c8a8), 10); cn(g, s * 0.95, s * 1, 0, s * 3.9, 0, mc(0x8a4a2a), 10); var hub = new THREE.Group(); hub.position.set(0, s * 3.2, s * 0.85); g.add(hub); for (var i = 0; i < 4; i++) { var bl = bx(hub, s * 0.4, s * 2.6, s * 0.06, 0, 0, 0, mc(0xe8e0d0)); bl.position.set(Math.sin(i * 1.571) * s * 1.3, Math.cos(i * 1.571) * s * 1.3, 0); bl.rotation.z = -i * 1.571; }
    A(g, function (t) { hub.rotation.z = -t * 0.8; }); };
  ME_FOOT.spinmill = function (s, at) { at(0, 0, s * 1.15); };
  ME_PREFAB.waterfall = function (s, g) { var rk = mc(0x7a7468); bx(g, s * 3.2, s * 5, s * 1.4, 0, s * 2.5, -s * 0.6, rk); bx(g, s * 0.5, s * 5.3, s * 1.6, -s * 1.75, s * 2.65, -s * 0.6, rk); bx(g, s * 0.5, s * 5.3, s * 1.6, s * 1.75, s * 2.65, -s * 0.6, rk); var pool = cy(g, s * 1.7, s * 1.7, 0.1, 0, 0.07, s * 1.1, new THREE.MeshStandardMaterial({ color: 0x3a98d8, transparent: true, opacity: 0.85 }), 20), sh = [], ms = [];
    for (var i = 0; i < 7; i++) { var mt = gl(0xcfeeff, 0.65); ms.push(mt); sh.push(bx(g, s * 2.6, s * 0.7, s * 0.1, 0, 0, s * 0.2, mt)); } var rp = []; for (var k = 0; k < 2; k++) { var mm = gl(0xffffff, 0.5); rp.push([ring(g, 0.9, 1, 0.14, mm), mm]); rp[k][0].position.z = s * 0.9; }
    A(g, function (t) { sh.forEach(function (o, i) { var u = fr(t * 0.6 + i / 7); o.position.y = s * 4.9 - u * s * 4.6; o.scale.y = 0.6 + u * 0.8; ms[i].opacity = 0.7 - u * 0.25; }); rp.forEach(function (r, i) { var u = fr(t * 0.5 + i * 0.5); r[0].scale.setScalar(s * (0.3 + u * 1.2)); r[1].opacity = 0.5 * (1 - u); }); }); };
  ME_FOOT.waterfall = function (s, at) { for (var u = -s * 1.6; u <= s * 1.6; u += s * 0.8) at(u, -s * 0.6, s * 0.8); };
  ME_PREFAB.jetfountain = function (s, g) { cy(g, s * 1.7, s * 1.8, s * 0.55, 0, s * 0.27, 0, mc(0x9a9a9a), 18); var w = cy(g, s * 1.45, s * 1.45, s * 0.1, 0, s * 0.56, 0, new THREE.MeshStandardMaterial({ color: 0x4aa8e8, transparent: true, opacity: 0.85, roughness: 0.2 }), 18); cy(g, s * 0.2, s * 0.3, s * 1.2, 0, s * 1.1, 0, mc(0xb0b0b0), 8); var dr = []; for (var i = 0; i < 24; i++) dr.push(sp(g, s * 0.07, 0, 0, 0, gl(0xbfe8ff)));
    A(g, function (t) { dr.forEach(function (e, i) { var arm = i % 8, u = fr(t * 0.9 + (i / 24)), a = arm * 0.785, rr = Math.sin(u * Math.PI) * 0, hgt = Math.sin(u * Math.PI), sp0 = (i < 8 ? 0.0 : i < 16 ? 0.7 : 1.2) * s; e.position.set(Math.cos(a) * u * sp0 * 1.1, s * 1.7 + hgt * s * (i < 8 ? 2.2 : 1.3), Math.sin(a) * u * sp0 * 1.1); }); }); };
  ME_FOOT.jetfountain = function (s, at) { at(0, 0, s * 1.85); };
  ME_PREFAB.cloudpuff = function (s, g) { var c = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: 0.92 }); [[0, 0, 0, 1], [0.9, -0.1, 0.2, 0.75], [-0.9, -0.1, -0.1, 0.8], [0.3, 0.3, -0.5, 0.7]].forEach(function (q) { var p = sp(c, s * q[3], q[0] * s, q[1] * s, q[2] * s, m); p.scale.y = 0.7; }); g.add(c);
    A(g, function (t) { c.position.set(Math.sin(t * 0.15) * s * 3, s * 5 + Math.sin(t * 0.4) * s * 0.4, Math.cos(t * 0.12) * s); }); };
  ME_FOOT.cloudpuff = NONE;
  ME_PREFAB.balloon = function (s, g) { var cols = [0xff5a5a, 0xffd23a, 0x5ab0ff], bs = []; for (var i = 0; i < 3; i++) { var b = new THREE.Group(); var e = sp(b, s * 0.55, 0, s * 3.2, 0, mc(cols[i])); e.scale.y = 1.2; cy(b, s * 0.01, s * 0.01, s * 3, 0, s * 1.5, 0, mc(0xdddddd), 3); g.add(b); bs.push(b); b.position.x = (i - 1) * s * 0.7; }
    cy(g, s * 0.2, s * 0.25, s * 0.3, 0, s * 0.15, 0, mc(0x6a4a28), 8);
    A(g, function (t) { bs.forEach(function (b, i) { b.rotation.z = Math.sin(t * 1.1 + i * 2) * 0.12; b.rotation.x = Math.cos(t * 0.9 + i) * 0.1; b.position.y = Math.sin(t * 1.5 + i) * s * 0.15; }); }); };
  ME_FOOT.balloon = function (s, at) { at(0, 0, s * 0.3); };
})();
