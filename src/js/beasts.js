/* beasts.js - NON-HUMANOID mob bodies (slime, spider, wolf, bat, scorpion, ghost, snake, golem, crab, mushroom).
   A mob uses one by having T.beast = { k:'wolf', c1:0x..., c2:0x..., eye:0x..., glow:0|1 } (set in the Mobs Editor).
   attachBeast(c, T.beast) hides the humanoid body and builds the model; animBeast() is called from animateChar. */
var BEAST_KINDS = [['slime', 'Slime'], ['spider', 'Spider'], ['wolf', 'Wolf'], ['bat', 'Bat'], ['scorpion', 'Scorpion'], ['ghost', 'Ghost'], ['snake', 'Snake'], ['golem', 'Rock Golem'], ['crab', 'Crab'], ['mushroom', 'Mushroom'], ['car', 'Car']];
var BEAST_DEF = {
  slime: { c1: 0x4ad06a, c2: 0x9af0a8, eye: 0x111111, glow: 0 }, spider: { c1: 0x2a2a30, c2: 0xb01030, eye: 0xff2222, glow: 1 }, wolf: { c1: 0x77777f, c2: 0xcfcfd8, eye: 0xffcc00, glow: 1 },
  bat: { c1: 0x4a2a5a, c2: 0x8a4aa8, eye: 0xff3355, glow: 1 }, scorpion: { c1: 0xb87a2a, c2: 0x7a4a10, eye: 0xff3300, glow: 1 }, ghost: { c1: 0xcfe8ff, c2: 0x8ac0ff, eye: 0x113355, glow: 1 },
  snake: { c1: 0x3a9a3a, c2: 0xd8d060, eye: 0xffee00, glow: 1 }, golem: { c1: 0x7a766e, c2: 0xffaa33, eye: 0xffaa33, glow: 1 }, crab: { c1: 0xd8503a, c2: 0xf0906a, eye: 0x111111, glow: 0 },
  mushroom: { c1: 0xc04a4a, c2: 0xf4ecd8, eye: 0x111111, glow: 0 }, car: { c1: 0xe0b020, c2: 0x9ad0e8, eye: 0xfff2a0, glow: 1 }
};
function bMat(col, glow, inten, op) {
  var m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.65, metalness: 0.1, emissive: glow ? col : 0x000000, emissiveIntensity: glow ? (inten || 0.6) : 1 });
  m.userData = { em: glow ? col : 0, emi: glow ? (inten || 0.6) : 1 };
  if (op != null) { m.transparent = true; m.opacity = op; m.depthWrite = false; }
  return m;
}
function bMesh(par, geo, mat, x, y, z, o) {
  var m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); o = o || {};
  if (o.s) m.scale.set(o.s[0], o.s[1], o.s[2]); if (o.r) m.rotation.set(o.r[0], o.r[1], o.r[2]); m.castShadow = true; par.add(m); return m;
}
function bGroup(par, x, y, z) { var g = new THREE.Group(); g.position.set(x || 0, y || 0, z || 0); par.add(g); return g; }
function bBox(w, h, d) { return new THREE.BoxGeometry(w, h, d); }
function bBall(r) { return new THREE.SphereGeometry(r, 12, 9); }
function bCyl(rt, rb, h) { return new THREE.CylinderGeometry(rt, rb, h, 8); }
function bCone(r, h) { return new THREE.ConeGeometry(r, h, 8); }
function bEyes(par, mat, x, y, z, r, sp) { [-1, 1].forEach(function (s) { bMesh(par, bBall(r), mat, s * sp + x, y, z); }); }

var BEAST_BUILD = {
  slime: function (b, M, A, E) {
    b.body = bMesh(b.g, bBall(0.85), bMat(M.c1, M.glow, 0.35, 0.86), 0, 0.66, 0, { s: [1, 0.78, 1] });
    bMesh(b.g, bBall(0.3), bMat(M.c2, 1, 0.8), 0, 0.7, 0.05); bMesh(b.g, bBall(0.12), bMat(M.c2, 1, 0.8), -0.35, 0.45, 0.3); bMesh(b.g, bBall(0.09), bMat(M.c2, 1, 0.8), 0.4, 0.9, -0.2);
    bEyes(b.g, E, 0, 0.82, 0.72, 0.12, 0.28); b.tagY = 1.9;
  },
  spider: function (b, M, A, E) {
    b.abd = bMesh(b.g, bBall(0.5), bMat(M.c1, 0), 0, 0.78, -0.52, { s: [1, 0.9, 1.3] }); bMesh(b.g, bBall(0.3), bMat(M.c2, 1, 0.7), 0, 1.18, -0.5, { s: [0.5, 0.14, 0.8] });
    b.head = bGroup(b.g, 0, 0.72, 0.36); bMesh(b.head, bBall(0.32), bMat(M.c1, 0), 0, 0, 0);
    [-0.14, 0.14].forEach(function (x) { bMesh(b.head, bBall(0.07), E, x, 0.1, 0.27); bMesh(b.head, bBall(0.05), E, x * 1.9, 0.04, 0.24); bMesh(b.head, bCone(0.05, 0.3), A, x, -0.2, 0.26, { r: [Math.PI, 0, 0] }); });
    b.legs = []; var zs = [0.4, 0.14, -0.12, -0.38];
    for (var i = 0; i < 8; i++) { var sx = i % 2 ? 1 : -1, z = zs[i >> 1]; var lg = bGroup(b.g, sx * 0.25, 0.74, z); bMesh(lg, bCyl(0.045, 0.03, 1.2), bMat(M.c1, 0), sx * 0.48, -0.36, 0, { r: [0, 0, sx * 0.93] }); b.legs.push(lg); }
    b.tagY = 1.9;
  },
  wolf: function (b, M, A, E) {
    var c1 = bMat(M.c1, 0), c2 = bMat(M.c2, 0);
    b.body = bMesh(b.g, bBox(0.7, 0.62, 1.3), c1, 0, 0.9, 0); bMesh(b.g, bBox(0.62, 0.46, 0.5), c2, 0, 0.8, 0.5);
    b.head = bGroup(b.g, 0, 1.2, 0.85); bMesh(b.head, bBox(0.46, 0.4, 0.5), c1, 0, 0, 0); bMesh(b.head, bBox(0.28, 0.22, 0.4), c2, 0, -0.07, 0.4); bMesh(b.head, bBox(0.1, 0.08, 0.06), bMat(0x111111, 0), 0, 0.02, 0.62);
    b.jaw = bGroup(b.head, 0, -0.17, 0.2); bMesh(b.jaw, bBox(0.24, 0.07, 0.36), c2, 0, 0, 0.18);
    [-1, 1].forEach(function (s) { bMesh(b.head, bCone(0.09, 0.3), c1, s * 0.15, 0.32, -0.1); bMesh(b.head, bBall(0.05), E, s * 0.14, 0.07, 0.26); });
    b.legs = []; [[-1, 0.5], [1, 0.5], [-1, -0.5], [1, -0.5]].forEach(function (p) { var lg = bGroup(b.g, p[0] * 0.25, 0.62, p[1]); bMesh(lg, bBox(0.18, 0.62, 0.2), c1, 0, -0.31, 0); b.legs.push(lg); });
    b.tail = bGroup(b.g, 0, 1.05, -0.65); bMesh(b.tail, bBox(0.15, 0.15, 0.7), c2, 0, 0.12, -0.3, { r: [0.6, 0, 0] }); b.tagY = 2.0;
  },
  bat: function (b, M, A, E) {
    var c1 = bMat(M.c1, 0), c2 = bMat(M.c2, 0, 1, 0.92);
    b.body = bMesh(b.g, bBall(0.36), c1, 0, 1.5, 0, { s: [1, 1.15, 0.9] }); b.head = bGroup(b.g, 0, 1.93, 0.12); bMesh(b.head, bBall(0.25), c1, 0, 0, 0);
    [-1, 1].forEach(function (s) { bMesh(b.head, bCone(0.08, 0.28), c1, s * 0.14, 0.27, 0); bMesh(b.head, bBall(0.05), E, s * 0.1, 0.04, 0.2); bMesh(b.head, bCone(0.03, 0.14), bMat(0xf4f4f4, 0), s * 0.06, -0.17, 0.18, { r: [Math.PI, 0, 0] }); });
    b.wings = []; [-1, 1].forEach(function (s) { var wg = bGroup(b.g, s * 0.3, 1.55, 0); bMesh(wg, bBox(1.15, 0.04, 0.65), c2, s * 0.6, 0, -0.1); bMesh(wg, bBox(1.2, 0.06, 0.06), c1, s * 0.6, 0.03, 0.2); bMesh(wg, bBox(0.05, 0.05, 0.7), c1, s * 1.1, 0.03, -0.1); wg.sx = s; b.wings.push(wg); });
    b.tagY = 2.7;
  },
  scorpion: function (b, M, A, E) {
    var c1 = bMat(M.c1, 0), c2 = bMat(M.c2, 0);
    bMesh(b.g, bBox(0.9, 0.36, 1.2), c1, 0, 0.5, 0.05); bMesh(b.g, bBox(0.6, 0.2, 0.5), c2, 0, 0.72, 0.1); bEyes(b.g, E, 0, 0.72, 0.65, 0.07, 0.18);
    b.tail = bGroup(b.g, 0, 0.45, -0.55);
    for (var i = 0; i < 5; i++) { var y = 0.1 + 0.3 * i, z = -0.2 + (i < 3 ? -0.14 * i : -0.42 + 0.3 * (i - 2)); bMesh(b.tail, bBall(0.17 - i * 0.01), c1, 0, y, z); }
    bMesh(b.tail, bCone(0.09, 0.34), A, 0, 1.2, 0.15, { r: [Math.PI * 0.8, 0, 0] });
    b.claws = []; [-1, 1].forEach(function (s) { var cg = bGroup(b.g, s * 0.5, 0.5, 0.6); bMesh(cg, bBox(0.14, 0.14, 0.55), c1, s * 0.12, 0, 0.25, { r: [0, s * 0.25, 0] }); var up = bMesh(cg, bBox(0.12, 0.1, 0.34), c2, s * 0.2, 0.06, 0.62); var lo = bMesh(cg, bBox(0.12, 0.1, 0.34), c2, s * 0.2, -0.06, 0.62); cg.up = up; cg.lo = lo; b.claws.push(cg); });
    b.legs = []; [-1, 1].forEach(function (s) { [0.35, 0, -0.35].forEach(function (z) { var lg = bGroup(b.g, s * 0.42, 0.42, z); bMesh(lg, bBox(0.5, 0.07, 0.07), c2, s * 0.25, -0.12, 0, { r: [0, 0, -s * 0.6] }); b.legs.push(lg); }); });
    b.tagY = 2.0;
  },
  ghost: function (b, M, A, E) {
    var m1 = bMat(M.c1, 1, 0.45, 0.7), m2 = bMat(M.c2, 1, 0.5, 0.6), dk = bMat(0x0a1020, 0);
    b.body = bGroup(b.g, 0, 0.5, 0); bMesh(b.body, bBall(0.55), m1, 0, 0.9, 0); bMesh(b.body, bCyl(0.55, 0.28, 0.9), m1, 0, 0.45, 0);
    [[-0.3, 0.05, 0.1], [0, 0, 0.3], [0.3, 0.05, 0.1], [0, 0.02, -0.3]].forEach(function (p) { bMesh(b.body, bBall(0.17), m2, p[0], p[1], p[2]); });
    b.arms = []; [-1, 1].forEach(function (s) { var ag = bGroup(b.body, s * 0.5, 0.85, 0.1); bMesh(ag, bCyl(0.09, 0.05, 0.6), m2, s * 0.1, -0.25, 0.1, { r: [0.3, 0, s * 0.4] }); ag.sx = s; b.arms.push(ag); });
    bMesh(b.body, bBall(0.12), dk, -0.2, 0.95, 0.46, { s: [1, 1.5, 0.5] }); bMesh(b.body, bBall(0.12), dk, 0.2, 0.95, 0.46, { s: [1, 1.5, 0.5] }); bMesh(b.body, bBall(0.1), dk, 0, 0.62, 0.5, { s: [1, 1.4, 0.5] });
    b.tagY = 2.6;
  },
  snake: function (b, M, A, E) {
    b.segs = []; var N = 10;
    for (var i = 0; i < N; i++) {
      var r = i === 0 ? 0.3 : 0.27 - i * 0.017, sg = bGroup(b.g, 0, 0, 0); bMesh(sg, bBall(r), bMat(i % 2 ? M.c1 : M.c2, 0), 0, r, 0, i === 0 ? { s: [1, 0.85, 1.2] } : null); sg.z0 = 0.55 - i * 0.34; sg.y0 = i < 3 ? 0.78 - i * 0.2 : 0; sg.position.z = sg.z0; b.segs.push(sg);
    }
    var hd = b.segs[0]; b.head = hd; bEyes(hd, E, 0, 0.45, 0.2, 0.06, 0.15); b.tongue = bMesh(hd, bBox(0.04, 0.02, 0.3), bMat(0xdd2222, 0), 0, 0.2, 0.5); b.tagY = 2.0;
  },
  golem: function (b, M, A, E) {
    var c1 = bMat(M.c1, 0), core = bMat(M.c2, 1, 0.9);
    b.body = bMesh(b.g, bBox(1.15, 1.2, 0.85), c1, 0, 1.55, 0); bMesh(b.g, bBox(0.36, 0.36, 0.1), core, 0, 1.65, 0.45); bMesh(b.g, bBox(0.6, 0.5, 0.55), c1, 0, 2.4, 0.05); bEyes(b.g, E, 0, 2.45, 0.34, 0.07, 0.15);
    [-1, 1].forEach(function (s) { bMesh(b.g, bBall(0.4), c1, s * 0.78, 2.1, 0); bMesh(b.g, bBox(0.2, 0.2, 0.2), core, s * 0.4, 2.05, -0.4); });
    b.arms = []; [-1, 1].forEach(function (s) { var ag = bGroup(b.g, s * 0.8, 2.0, 0); bMesh(ag, bBox(0.42, 1.2, 0.42), c1, 0, -0.55, 0); bMesh(ag, bBox(0.55, 0.5, 0.55), c1, 0, -1.25, 0); b.arms.push(ag); });
    b.legs = []; [-1, 1].forEach(function (s) { var lg = bGroup(b.g, s * 0.36, 0.95, 0); bMesh(lg, bBox(0.46, 0.95, 0.5), c1, 0, -0.45, 0); b.legs.push(lg); });
    b.tagY = 3.6;
  },
  crab: function (b, M, A, E) {
    var c1 = bMat(M.c1, 0), c2 = bMat(M.c2, 0);
    b.body = bMesh(b.g, bBall(0.58), c1, 0, 0.5, 0, { s: [1.3, 0.55, 1] }); bMesh(b.g, bBall(0.4), c2, 0, 0.62, 0.05, { s: [1.2, 0.3, 0.9] });
    [-1, 1].forEach(function (s) { bMesh(b.g, bCyl(0.03, 0.03, 0.3), c2, s * 0.25, 0.8, 0.45); bMesh(b.g, bBall(0.09), E, s * 0.25, 0.98, 0.45); });
    b.claws = []; [-1, 1].forEach(function (s) { var cg = bGroup(b.g, s * 0.75, 0.5, 0.45); bMesh(cg, bCyl(0.09, 0.09, 0.5), c1, s * 0.15, 0, 0.12, { r: [Math.PI / 2, 0, s * 0.4] }); var up = bMesh(cg, bBox(0.14, 0.1, 0.42), c2, s * 0.2, 0.07, 0.5), lo = bMesh(cg, bBox(0.14, 0.1, 0.42), c2, s * 0.2, -0.07, 0.5); cg.up = up; cg.lo = lo; b.claws.push(cg); });
    b.legs = []; [-1, 1].forEach(function (s) { [0.25, 0, -0.25].forEach(function (z) { var lg = bGroup(b.g, s * 0.62, 0.38, z); bMesh(lg, bBox(0.5, 0.06, 0.06), c1, s * 0.25, -0.1, 0, { r: [0, 0, -s * 0.55] }); b.legs.push(lg); }); });
    b.tagY = 1.7;
  },
  mushroom: function (b, M, A, E) {
    b.body = bGroup(b.g, 0, 0, 0); bMesh(b.body, bCyl(0.3, 0.4, 0.85), bMat(M.c2, 0), 0, 0.42, 0);
    b.cap = bGroup(b.body, 0, 0.8, 0); var cm = bMat(M.c1, M.glow, 0.3); cm.side = THREE.DoubleSide; bMesh(b.cap, new THREE.SphereGeometry(0.85, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), cm, 0, 0, 0);
    [[0.3, 0.55, 0.3], [-0.4, 0.45, 0.15], [0.05, 0.8, -0.2], [-0.15, 0.5, 0.55], [0.5, 0.3, -0.3]].forEach(function (p) { bMesh(b.cap, bBall(0.13), bMat(M.c2, 0), p[0], p[1], p[2], { s: [1, 0.5, 1] }); });
    bEyes(b.body, E, 0, 0.55, 0.33, 0.07, 0.12); b.legs = []; [-1, 1].forEach(function (s) { var lg = bGroup(b.body, s * 0.18, 0.1, 0); bMesh(lg, bBox(0.18, 0.12, 0.3), bMat(M.c2, 0), 0, -0.04, 0.06); b.legs.push(lg); });
    b.tagY = 2.0;
  }
};

BEAST_BUILD.car = function (b, M, A, E) {       // a car mob: body, glass cabin, 4 spinning wheels, glowing head / tail lights
  var body = bMat(M.c1, 0), glass = bMat(M.c2, 0), dark = bMat(0x1a1a1e, 0), tail = bMat(0xff2222, 1, 0.9);
  bMesh(b.g, bBox(1.7, 0.55, 3.6), body, 0, 0.62, 0); bMesh(b.g, bBox(1.5, 0.5, 1.8), glass, 0, 1.12, -0.2); bMesh(b.g, bBox(1.56, 0.07, 1.9), body, 0, 1.4, -0.2);
  bMesh(b.g, bBox(1.74, 0.16, 0.2), dark, 0, 0.42, 1.78); bMesh(b.g, bBox(1.74, 0.16, 0.2), dark, 0, 0.42, -1.78);
  [-1, 1].forEach(function (s) { bMesh(b.g, bBall(0.17), E, s * 0.58, 0.68, 1.82); bMesh(b.g, bBox(0.34, 0.14, 0.06), tail, s * 0.58, 0.7, -1.82); });
  b.legs = []; [[-1, 1.1], [1, 1.1], [-1, -1.1], [1, -1.1]].forEach(function (w) { var lg = bGroup(b.g, w[0] * 0.9, 0.38, w[1]); bMesh(lg, bCyl(0.38, 0.38, 0.3), dark, 0, 0, 0, { r: [0, 0, Math.PI / 2] }); bMesh(lg, bCyl(0.2, 0.2, 0.32), bMat(0xb8b8c0, 0), 0, 0, 0, { r: [0, 0, Math.PI / 2] }); b.legs.push(lg); });
  b.tagY = 2.3;
};
function attachBeast(c, cfg) {
  cfg = cfg || {}; var k = BEAST_BUILD[cfg.k] ? cfg.k : 'slime', d = BEAST_DEF[k], M = { c1: cfg.c1 != null ? cfg.c1 : d.c1, c2: cfg.c2 != null ? cfg.c2 : d.c2, eye: cfg.eye != null ? cfg.eye : d.eye, glow: cfg.glow != null ? cfg.glow : d.glow };
  var g = new THREE.Group(), b = { k: k, g: g }, A = bMat(0xf4f4f4, 0), E = bMat(M.eye, 1, 0.9);
  BEAST_BUILD[k](b, M, A, E); c.g.add(g); c.beast = b; c.rig.body.visible = false; c.tag.spr.position.y = b.tagY || 2.0;
  g.traverse(function (o) { if (o.material && o.material.emissive) c.mats.push(o.material); });
}
function animBeast(c, dt, spd) {
  var b = c.beast, g = b.g, t = performance.now() / 1000, mv = Math.min(1, (spd || 0) / 5), ph = c.phase, atk = 0, dk = 0, sw = Math.sin(ph), i;
  if (c.anim) { var pr = Math.min(1, c.anim.t / c.anim.dur); if (c.anim.type === 'attack') atk = Math.sin(pr * Math.PI); else if (c.anim.type === 'death') dk = pr; }
  g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.set(1, 1, 1);
  switch (b.k) {
    case 'slime': { var sq = Math.sin(t * 2.6) * 0.05 + mv * Math.abs(sw) * 0.14 - atk * 0.12; b.body.scale.set(1 + sq * 0.7, 0.78 - sq, 1 + sq * 0.7); b.body.position.y = 0.66 * (0.78 - sq) / 0.78; g.position.y = mv * Math.abs(sw) * 0.35; g.position.z = atk * 0.8; if (dk) { b.body.scale.y = 0.78 * (1 - dk * 0.75); b.body.scale.x = b.body.scale.z = 1 + dk * 0.5; b.body.position.y = 0.66 * (1 - dk * 0.75); } break; }
    case 'spider': { for (i = 0; i < 8; i++) { var s2 = Math.sin(ph * 1.4 + (i % 3) * 2.1 + (i % 2) * Math.PI); b.legs[i].rotation.y = s2 * 0.35 * mv + (i % 2 ? 0.1 : -0.1) * (atk ? 3 : 0); b.legs[i].rotation.z = Math.max(0, s2) * 0.25 * mv * (i % 2 ? -1 : 1); } b.abd.scale.y = 0.9 + Math.sin(t * 3) * 0.04 + atk * 0.15; g.position.z = atk * 0.7; b.head.rotation.x = atk * 0.35; if (dk) { g.rotation.z = dk * Math.PI; g.position.y = 0.9 * dk; } break; }
    case 'wolf': { for (i = 0; i < 4; i++) b.legs[i].rotation.x = Math.sin(ph * 1.2 + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.7 * mv; g.position.y = Math.abs(Math.cos(ph * 1.2)) * 0.1 * mv; b.tail.rotation.y = Math.sin(t * 4) * 0.4; b.tail.rotation.x = -mv * 0.3; b.head.position.z = 0.85 + atk * 0.3; b.head.rotation.x = atk * 0.2; b.jaw.rotation.x = atk * 0.7; g.position.z = atk * 0.9; if (dk) { g.rotation.z = dk * 1.45; g.position.y = -dk * 0.1; } break; }
    case 'bat': { var fl = Math.sin(t * (9 + mv * 4)) * 0.7; b.wings.forEach(function (w) { w.rotation.z = w.sx * fl; }); g.position.y = 0.1 + Math.sin(t * 2) * 0.1 - atk * 0.5; g.position.z = atk * 1.0; b.head.rotation.x = atk * 0.4; if (dk) { g.rotation.z = dk * 1.5; g.position.y = -dk * 1.2; b.wings.forEach(function (w) { w.rotation.z = w.sx * 0.3; }); } break; }
    case 'scorpion': { for (i = 0; i < b.legs.length; i++) b.legs[i].rotation.y = Math.sin(ph * 1.6 + i * 1.3) * 0.4 * mv; b.tail.rotation.x = -atk * 1.1 + Math.sin(t * 2) * 0.08; b.claws.forEach(function (cg) { var o = 0.15 + Math.sin(t * 2) * 0.05 + atk * 0.3; cg.up.position.y = 0.06 + o * 0.3; cg.lo.position.y = -0.06 - o * 0.3; cg.rotation.x = -atk * 0.4; }); g.position.z = atk * 0.5; if (dk) { g.rotation.z = dk * 1.45; g.position.y = -dk * 0.1; } break; }
    case 'ghost': { b.body.position.y = 0.5 + 0.15 * Math.sin(t * 2) + (dk ? dk * 1.6 : 0); b.body.rotation.z = Math.sin(t * 1.5) * 0.1; b.arms.forEach(function (a) { a.rotation.x = Math.sin(t * 2.4 + a.sx) * 0.3 - atk * 1.2; }); g.position.z = atk * 0.8; var gs = 1 + atk * 0.2 - dk * 0.5; g.scale.set(gs, gs, gs); g.traverse(function (o) { var mt = o.material; if (mt && mt.transparent) { if (mt.userData.op0 == null) mt.userData.op0 = mt.opacity; mt.opacity = Math.max(0.05, mt.userData.op0 * (1 - dk)); } }); break; }
    case 'snake': { for (i = 0; i < b.segs.length; i++) { var sg = b.segs[i]; sg.position.x = Math.sin(t * 3.2 * (0.6 + mv) - i * 0.75) * (0.12 + 0.2 * mv) * (i / 3 + 0.3); sg.position.y = sg.y0 - (i === 0 ? atk * 0.2 : 0); sg.position.z = sg.z0 + (i < 4 ? atk * 0.9 * (1 - i / 4) : 0); } b.tongue.position.z = 0.5 + Math.max(0, Math.sin(t * 9)) * 0.12; if (dk) { g.rotation.z = dk * 1.4; g.position.y = -dk * 0.1; } break; }
    case 'golem': { for (i = 0; i < 2; i++) { b.legs[i].rotation.x = Math.sin(ph + i * Math.PI) * 0.5 * mv; b.arms[i].rotation.x = -Math.sin(ph + i * Math.PI) * 0.4 * mv - atk * 2.4; } g.position.y = Math.abs(sw) * 0.06 * mv; g.rotation.x = atk * 0.15; if (dk) { g.rotation.x = dk * 1.4; g.position.y = -dk * 0.2; } break; }
    case 'crab': { for (i = 0; i < b.legs.length; i++) b.legs[i].rotation.y = Math.sin(ph * 2 + i * 1.4) * 0.35 * mv; b.claws.forEach(function (cg) { var o = 0.1 + Math.max(0, Math.sin(t * 5)) * 0.15 * mv + atk * 0.3 * (Math.sin(t * 20) > 0 ? 1 : 0.3); cg.up.position.y = 0.07 + o * 0.35; cg.lo.position.y = -0.07 - o * 0.35; cg.rotation.x = -atk * 0.5; }); g.position.z = atk * 0.5; if (dk) { g.rotation.z = dk * Math.PI * 0.9; g.position.y = 0.45 * dk; } break; }
    case 'car': { for (i = 0; i < 4; i++) b.legs[i].rotation.x = ph * 1.8 * (mv > 0.05 ? 1 : 0); g.position.y = Math.sin(t * 9) * 0.015 * (0.4 + mv); g.rotation.z = Math.sin(t * 1.3) * 0.01; g.position.z = atk * 1.2; g.rotation.x = -atk * 0.06; if (dk) { g.rotation.z = dk * 0.9; g.position.y = -dk * 0.15; } break; }
    case 'mushroom': { g.position.y = Math.abs(sw) * 0.3 * mv; b.cap.rotation.z = Math.sin(t * 2) * 0.05 + Math.sin(ph) * 0.1 * mv; b.cap.rotation.x = atk * 0.45; g.position.z = atk * 0.5; for (i = 0; i < 2; i++) b.legs[i].rotation.x = Math.sin(ph + i * Math.PI) * 0.6 * mv; if (dk) { g.rotation.z = dk * 1.45; g.position.y = -dk * 0.1; } break; }
  }
}
