/* beasts2.js - 9 more NON-HUMANOID mob bodies (used by the Lv160 / Lv210 / Lv250 maps).
   Sky Island: manta (Cloud Manta), roc (Thunder Roc), jelly (Aurora Jelly)
   Grand Tower: mimic (Gilded Mimic), gearbug (Brass Gearbug), chandelier (Haunted Chandelier)
   Candy Town: snail (Lollipop Snail), cupcake (Cupcake Brute), donut (Sprinkle Donut)
   They plug into the same system as beasts.js: BEAST_KINDS / BEAST_DEF / BEAST_BUILD, and animBeast() is wrapped for the new kinds. */
BEAST_KINDS.push(['manta', 'Cloud Manta'], ['roc', 'Thunder Roc'], ['jelly', 'Sky Jelly'], ['mimic', 'Mimic Chest'], ['gearbug', 'Gear Beetle'], ['chandelier', 'Chandelier'], ['snail', 'Lollipop Snail'], ['cupcake', 'Cupcake'], ['donut', 'Donut']);
Object.assign(BEAST_DEF, {
  manta: { c1: 0x7fb8e8, c2: 0xe8f6ff, eye: 0xffffff, glow: 1 }, roc: { c1: 0x5a6a8a, c2: 0xffe14a, eye: 0xffe14a, glow: 1 }, jelly: { c1: 0xb48aff, c2: 0x7affd8, eye: 0xffffff, glow: 1 },
  mimic: { c1: 0x7a4a2a, c2: 0xffcf40, eye: 0xff3030, glow: 1 }, gearbug: { c1: 0xb08a3a, c2: 0x6a6a72, eye: 0x5affc8, glow: 1 }, chandelier: { c1: 0x3a3a48, c2: 0xffd070, eye: 0x8affff, glow: 1 },
  snail: { c1: 0xffc0d8, c2: 0xff4a8a, eye: 0x222222, glow: 0 }, cupcake: { c1: 0xff7ab8, c2: 0xe8c898, eye: 0x222222, glow: 0 }, donut: { c1: 0xe0a050, c2: 0xff5aa0, eye: 0x222222, glow: 0 }
});
function bTorus(r, t) { return new THREE.TorusGeometry(r, t, 8, 18); }
function bHalf(r) { return new THREE.SphereGeometry(r, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2); }

/* ---------- Sky Island ---------- */
BEAST_BUILD.manta = function (b, M, A, E) {
  var c1 = bMat(M.c1, 0), c2 = bMat(M.c2, 0);
  b.body = bGroup(b.g, 0, 1.6, 0); bMesh(b.body, bBall(0.55), c1, 0, 0, 0, { s: [1, 0.38, 1.35] }); bMesh(b.body, bBall(0.4), c2, 0, -0.1, 0.05, { s: [1, 0.3, 1.2] });
  bEyes(b.body, E, 0, 0.08, 0.6, 0.07, 0.3); [-1, 1].forEach(function (s) { bMesh(b.body, bBox(0.14, 0.08, 0.4), c1, s * 0.2, -0.05, 0.85, { r: [0.3, 0, 0] }); });
  b.wings = []; [-1, 1].forEach(function (s) {
    var wg = bGroup(b.body, s * 0.4, 0, 0); bMesh(wg, bBox(1.5, 0.07, 1.1), c1, s * 0.75, 0, -0.05); bMesh(wg, bBox(0.8, 0.06, 0.6), c2, s * 1.6, -0.02, -0.25, { r: [0, s * 0.5, 0] }); bMesh(wg, bBox(1.2, 0.03, 0.5), c2, s * 0.7, 0.05, 0.1); wg.sx = s; b.wings.push(wg);
  });
  b.tail = bGroup(b.body, 0, 0, -0.75); bMesh(b.tail, bBox(0.06, 0.06, 1.6), c1, 0, 0, -0.8); bMesh(b.tail, bCone(0.08, 0.35), A, 0, 0, -1.75, { r: [-Math.PI / 2, 0, 0] });
  b.tagY = 3.2;
};
BEAST_BUILD.roc = function (b, M, A, E) {
  var c1 = bMat(M.c1, 0), c2 = bMat(M.c2, M.glow, 0.5), beak = bMat(0xe8b030, 0);
  b.body = bMesh(b.g, bBall(0.7), c1, 0, 1.5, -0.05, { s: [0.9, 0.95, 1.35] }); bMesh(b.g, bBall(0.5), c2, 0, 1.3, 0.35, { s: [0.9, 1, 0.8] });
  b.head = bGroup(b.g, 0, 2.35, 0.75); bMesh(b.head, bBox(0.12, 0.8, 0.12), c1, 0, -0.45, -0.15, { r: [-0.4, 0, 0] }); bMesh(b.head, bBall(0.3), c1, 0, 0, 0);
  bMesh(b.head, bCone(0.14, 0.55), beak, 0, -0.05, 0.42, { r: [Math.PI / 2, 0, 0] }); bEyes(b.head, E, 0, 0.08, 0.22, 0.06, 0.18);
  [-0.12, 0, 0.12].forEach(function (x, i) { bMesh(b.head, bCone(0.07, 0.4 + i % 2 * 0.15), c2, x, 0.32, -0.12, { r: [-0.5, 0, x * 2] }); });
  b.wings = []; [-1, 1].forEach(function (s) {
    var wg = bGroup(b.g, s * 0.6, 1.8, -0.1); bMesh(wg, bBox(1.5, 0.1, 0.95), c1, s * 0.8, 0, 0); bMesh(wg, bBox(1.1, 0.08, 0.75), c2, s * 2.0, -0.05, -0.1); wg.sx = s; b.wings.push(wg);
  });
  b.tail = bGroup(b.g, 0, 1.45, -0.95); [-0.3, -0.15, 0, 0.15, 0.3].forEach(function (a) { bMesh(b.tail, bBox(0.13, 0.05, 0.9), a === 0 ? c2 : c1, a * 1.2, 0, -0.45, { r: [0.15, a, 0] }); });
  b.legs = []; [-1, 1].forEach(function (s) { var lg = bGroup(b.g, s * 0.28, 1.0, 0.05); bMesh(lg, bBox(0.11, 0.85, 0.11), beak, 0, -0.42, 0); [-0.1, 0, 0.1].forEach(function (x) { bMesh(lg, bCone(0.045, 0.3), beak, x, -0.9, 0.12, { r: [Math.PI / 2, 0, 0] }); }); b.legs.push(lg); });
  b.tagY = 3.3;
};
BEAST_BUILD.jelly = function (b, M, A, E) {
  var bell = bMat(M.c1, 1, 0.45, 0.62), core = bMat(M.c2, 1, 0.9, 0.85), tent = bMat(M.c2, 1, 0.5, 0.55);
  b.body = bGroup(b.g, 0, 1.9, 0); b.bell = bMesh(b.body, bHalf(0.95), bell, 0, 0, 0); b.bell.material.side = THREE.DoubleSide; bMesh(b.body, bBall(0.35), core, 0, 0.25, 0);
  bEyes(b.body, E, 0, 0.3, 0.7, 0.08, 0.28); bMesh(b.body, bTorus(0.92, 0.07), bMat(M.c2, 1, 0.8, 0.8), 0, 0, 0, { r: [Math.PI / 2, 0, 0] });
  b.tents = []; for (var i = 0; i < 8; i++) { var a = i / 8 * Math.PI * 2, tg = bGroup(b.body, Math.cos(a) * 0.6, 0, Math.sin(a) * 0.6); bMesh(tg, bCyl(0.05, 0.02, 1.7), tent, 0, -0.85, 0); bMesh(tg, bBall(0.07), core, 0, -1.7, 0); tg.ph = i * 0.8; b.tents.push(tg); }
  for (var j = 0; j < 3; j++) { var ma = j * 2.1, mg = bGroup(b.body, Math.cos(ma) * 0.25, 0, Math.sin(ma) * 0.25); bMesh(mg, bCyl(0.1, 0.03, 1.3), core, 0, -0.6, 0); mg.ph = j + 4; b.tents.push(mg); }
  b.tagY = 3.4;
};

/* ---------- Grand Tower ---------- */
BEAST_BUILD.mimic = function (b, M, A, E) {
  var wood = bMat(M.c1, 0), gold = bMat(M.c2, M.glow, 0.35), mouth = bMat(0x701018, 0), tooth = bMat(0xf4f4ea, 0);
  b.body = bGroup(b.g, 0, 0.45, 0); bMesh(b.body, bBox(1.5, 0.8, 1.1), wood, 0, 0.4, 0); bMesh(b.body, bBox(1.56, 0.12, 1.16), gold, 0, 0.78, 0); bMesh(b.body, bBox(0.12, 0.84, 1.16), gold, -0.5, 0.4, 0); bMesh(b.body, bBox(0.12, 0.84, 1.16), gold, 0.5, 0.4, 0);
  bMesh(b.body, bBox(1.3, 0.05, 0.9), mouth, 0, 0.78, 0);
  b.tongue = bMesh(b.body, bBox(0.4, 0.06, 0.8), bMat(0xd83a58, 0), 0, 0.82, 0.15);
  b.lid = bGroup(b.body, 0, 0.84, -0.55); bMesh(b.lid, bBox(1.5, 0.22, 1.1), wood, 0, 0.1, 0.55); bMesh(b.lid, bBall(0.55), wood, 0, 0.12, 0.55, { s: [1.35, 0.5, 1] }); bMesh(b.lid, bBox(0.14, 0.3, 1.16), gold, -0.5, 0.15, 0.55); bMesh(b.lid, bBox(0.14, 0.3, 1.16), gold, 0.5, 0.15, 0.55);
  bMesh(b.lid, bBall(0.12), gold, 0, 0.1, 1.12); bEyes(b.lid, E, 0, 0.4, 0.75, 0.1, 0.3);
  [-1, 1].forEach(function (s) { for (var i = 0; i < 4; i++) { bMesh(b.body, bCone(0.06, 0.2), tooth, -0.45 + i * 0.3, 0.9, s * 0.5 + 0.05 * s, { r: [0, 0, 0] }); bMesh(b.lid, bCone(0.06, 0.2), tooth, -0.45 + i * 0.3, -0.12, 0.55 + s * 0.5, { r: [Math.PI, 0, 0] }); } });
  b.legs = []; [[-1, 0.35], [1, 0.35], [-1, -0.35], [1, -0.35]].forEach(function (p) { var lg = bGroup(b.g, p[0] * 0.55, 0.45, p[1]); bMesh(lg, bBox(0.22, 0.45, 0.22), gold, 0, -0.22, 0); b.legs.push(lg); });
  b.tagY = 2.0;
};
BEAST_BUILD.gearbug = function (b, M, A, E) {
  var shell = bMat(M.c1, 0), steel = bMat(M.c2, 0), glow = bMat(M.eye, 1, 0.9);
  b.body = bMesh(b.g, bBall(0.75), shell, 0, 0.75, -0.1, { s: [1, 0.7, 1.35] }); bMesh(b.g, bBox(0.06, 0.4, 1.6), steel, 0, 1.15, -0.1);
  b.cogs = []; [[-0.38, 0.55, 0.9], [0.38, -0.5, 0.65]].forEach(function (c) {
    var cg = bGroup(b.g, c[0] * 0.2, 1.12 + c[0] * 0.0, c[1]); var disc = bMesh(cg, bCyl(c[2] * 0.55, c[2] * 0.55, 0.12), steel, 0, 0, 0); bMesh(cg, bCyl(c[2] * 0.15, c[2] * 0.15, 0.2), glow, 0, 0, 0);
    for (var i = 0; i < 8; i++) { var a = i / 8 * Math.PI * 2; bMesh(cg, bBox(0.14, 0.12, 0.16), steel, Math.cos(a) * c[2] * 0.62, 0, Math.sin(a) * c[2] * 0.62, { r: [0, -a, 0] }); }
    cg.dir = c[0] > 0 ? 1 : -1; b.cogs.push(cg);
  });
  b.head = bGroup(b.g, 0, 0.65, 0.85); bMesh(b.head, bBall(0.36), shell, 0, 0, 0, { s: [1, 0.85, 1] }); bEyes(b.head, E, 0, 0.08, 0.28, 0.07, 0.17);
  b.jaws = []; [-1, 1].forEach(function (s) { var jg = bGroup(b.head, s * 0.1, -0.12, 0.3); bMesh(jg, bCone(0.06, 0.4), steel, s * 0.05, 0, 0.12, { r: [Math.PI / 2, 0, s * 0.5] }); jg.sx = s; b.jaws.push(jg); bMesh(b.head, bCyl(0.015, 0.015, 0.7), steel, s * 0.12, 0.25, 0.3, { r: [0.9, 0, s * 0.3] }); });
  b.legs = []; [-1, 1].forEach(function (s) { [0.5, 0, -0.55].forEach(function (z) { var lg = bGroup(b.g, s * 0.6, 0.55, z); bMesh(lg, bBox(0.65, 0.07, 0.09), steel, s * 0.3, -0.12, 0, { r: [0, 0, -s * 0.5] }); bMesh(lg, bBox(0.07, 0.4, 0.09), steel, s * 0.62, -0.38, 0); b.legs.push(lg); }); });
  b.tagY = 2.0;
};
BEAST_BUILD.chandelier = function (b, M, A, E) {
  var iron = bMat(M.c1, 0), gold = bMat(M.c2, 1, 0.55), flame = bMat(0xffe27a, 1, 1), crys = bMat(M.eye, 1, 0.8, 0.75);
  b.body = bGroup(b.g, 0, 2.3, 0); bMesh(b.body, bCyl(0.04, 0.04, 2.2), iron, 0, 1.2, 0);
  bMesh(b.body, bBall(0.42), gold, 0, 0, 0); bEyes(b.body, E, 0, 0.04, 0.36, 0.08, 0.17); bMesh(b.body, bBox(0.3, 0.07, 0.04), bMat(0x201010, 0), 0, -0.14, 0.4);
  bMesh(b.body, bTorus(1.05, 0.06), iron, 0, -0.15, 0, { r: [Math.PI / 2, 0, 0] }); bMesh(b.body, bTorus(0.55, 0.05), iron, 0, 0.05, 0, { r: [Math.PI / 2, 0, 0] });
  b.arms = []; for (var i = 0; i < 6; i++) {
    var a = i / 6 * Math.PI * 2, ag = bGroup(b.body, Math.cos(a) * 1.05, -0.15, Math.sin(a) * 1.05); bMesh(ag, bCyl(0.07, 0.07, 0.3), gold, 0, 0.15, 0); b.arms.push(bMesh(ag, bCone(0.08, 0.26), flame, 0, 0.42, 0)); bMesh(ag, bCone(0.05, 0.3), crys, 0, -0.25, 0, { r: [Math.PI, 0, 0] }); ag.ph = i;
  }
  for (var j = 0; j < 5; j++) { var a2 = j / 5 * Math.PI * 2 + 0.3; bMesh(b.body, bCone(0.06, 0.4), crys, Math.cos(a2) * 0.5, -0.4, Math.sin(a2) * 0.5, { r: [Math.PI, 0, 0] }); }
  b.tagY = 3.0;
};

/* ---------- Candy Town ---------- */
BEAST_BUILD.snail = function (b, M, A, E) {
  var skin = bMat(M.c1, 0), pink = bMat(M.c2, 0), white = bMat(0xfff4f8, 0), mint = bMat(0x8affd0, 0);
  b.body = bMesh(b.g, bBall(0.6), skin, 0, 0.42, -0.05, { s: [0.95, 0.7, 2.0] }); b.head = bGroup(b.g, 0, 0.7, 0.95); bMesh(b.head, bBall(0.4), skin, 0, 0, 0, { s: [1, 1.1, 1] });
  b.stalks = []; [-1, 1].forEach(function (s) { var sg = bGroup(b.head, s * 0.18, 0.3, 0.05); bMesh(sg, bCyl(0.04, 0.05, 0.6), skin, 0, 0.3, 0); bMesh(sg, bBall(0.11), bMat(0xffffff, 0), 0, 0.64, 0); bMesh(sg, bBall(0.06), bMat(M.eye, 0), 0, 0.64, 0.08); sg.sx = s; b.stalks.push(sg); });
  b.shell = bGroup(b.g, 0, 1.15, -0.4); [[0.8, pink, 0.2], [0.62, white, 0.24], [0.44, pink, 0.28], [0.26, mint, 0.32]].forEach(function (r) { bMesh(b.shell, bCyl(r[0], r[0], r[2]), r[1], 0, 0, 0, { r: [0, 0, Math.PI / 2] }); });
  bMesh(b.shell, bCyl(0.06, 0.06, 0.9), white, 0, -0.65, 0, { r: [0, 0, 0] });
  b.tagY = 2.3;
};
BEAST_BUILD.cupcake = function (b, M, A, E) {
  var fr = bMat(M.c1, 0), wrap = bMat(M.c2, 0), cake = bMat(0xd8a060, 0), cherry = bMat(0xe02040, 1, 0.5), spr = [bMat(0xffe14a, 0), bMat(0x4ad0ff, 0), bMat(0x6aff7a, 0), bMat(0xffffff, 0)];
  b.body = bGroup(b.g, 0, 0.3, 0); bMesh(b.body, bCyl(0.78, 0.55, 0.9), wrap, 0, 0.45, 0); for (var i = 0; i < 8; i++) { var a = i / 8 * Math.PI * 2; bMesh(b.body, bBox(0.05, 0.86, 0.05), bMat(0xb08850, 0), Math.cos(a) * 0.68, 0.45, Math.sin(a) * 0.68, { r: [0, -a, 0] }); }
  bMesh(b.body, bCyl(0.8, 0.8, 0.22), cake, 0, 0.98, 0); bMesh(b.body, bBall(0.85), fr, 0, 1.15, 0, { s: [1, 0.6, 1] }); bMesh(b.body, bBall(0.62), fr, 0, 1.55, 0, { s: [1, 0.65, 1] }); bMesh(b.body, bBall(0.38), fr, 0, 1.9, 0, { s: [1, 0.7, 1] }); bMesh(b.body, bCone(0.2, 0.3), fr, 0, 2.2, 0);
  bMesh(b.body, bBall(0.17), cherry, 0, 2.4, 0); for (var k = 0; k < 14; k++) { var ka = k * 2.4, kr = 0.55 + (k % 3) * 0.12, ky = 1.2 + (k % 4) * 0.25; bMesh(b.body, bBox(0.14, 0.05, 0.05), spr[k % 4], Math.cos(ka) * kr * (1.6 - ky * 0.5), ky, Math.sin(ka) * kr * (1.6 - ky * 0.5), { r: [0, ka, 0.4] }); }
  bEyes(b.body, bMat(0xffffff, 0), 0, 1.25, 0.78, 0.14, 0.3); bEyes(b.body, E, 0, 1.25, 0.9, 0.07, 0.3); bMesh(b.body, bBox(0.4, 0.1, 0.05), bMat(0x802040, 0), 0, 0.95, 0.76);
  b.arms = []; [-1, 1].forEach(function (s) { var ag = bGroup(b.body, s * 0.85, 1.0, 0); bMesh(ag, bBall(0.2), wrap, s * 0.1, -0.1, 0); bMesh(ag, bCyl(0.09, 0.09, 0.55), cake, s * 0.1, -0.35, 0); ag.sx = s; b.arms.push(ag); });
  b.legs = []; [-1, 1].forEach(function (s) { var lg = bGroup(b.g, s * 0.32, 0.4, 0); bMesh(lg, bBox(0.26, 0.4, 0.3), cake, 0, -0.2, 0.04); b.legs.push(lg); });
  b.tagY = 3.2;
};
BEAST_BUILD.donut = function (b, M, A, E) {
  var dough = bMat(M.c1, 0), glaze = bMat(M.c2, 0), spr = [bMat(0xffe14a, 0), bMat(0x4ad0ff, 0), bMat(0x6aff7a, 0), bMat(0xffffff, 0)];
  b.body = bGroup(b.g, 0, 1.25, 0); b.ring = bGroup(b.body, 0, 0, 0);
  bMesh(b.ring, bTorus(0.75, 0.38), dough, 0, 0, 0); bMesh(b.ring, bTorus(0.75, 0.4), glaze, 0, 0, 0.1, { s: [1, 1, 0.55] });
  for (var i = 0; i < 18; i++) { var a = i * 0.7, r = 0.75 + Math.cos(i * 2.3) * 0.25; bMesh(b.ring, bBox(0.16, 0.05, 0.05), spr[i % 4], Math.cos(a) * r, Math.sin(a) * r, 0.33, { r: [0, 0, a * 2] }); }
  b.face = bGroup(b.body, 0, 0, 0.5); bMesh(b.face, bBall(0.12), bMat(0xffffff, 0), -0.3, 0.1, 0, { s: [1, 1.4, 0.6] }); bMesh(b.face, bBall(0.12), bMat(0xffffff, 0), 0.3, 0.1, 0, { s: [1, 1.4, 0.6] });
  bMesh(b.face, bBall(0.06), E, -0.3, 0.1, 0.07); bMesh(b.face, bBall(0.06), E, 0.3, 0.1, 0.07);
  b.legs = []; [-1, 1].forEach(function (s) { var lg = bGroup(b.g, s * 0.4, 0.5, 0); bMesh(lg, bCyl(0.09, 0.09, 0.5), bMat(0xfff4f8, 0), 0, -0.25, 0); bMesh(lg, bBall(0.17), glaze, 0, -0.5, 0.05); b.legs.push(lg); });
  b.tagY = 2.9;
};

/* ---------- animation (only for the new kinds; the old ones go to the original animBeast) ---------- */
var BEAST_ANIM2 = {
  manta: function (b, g, c, t, mv, ph, atk, dk, sw) {
    var fl = Math.sin(t * (2.6 + mv * 1.6)) * 0.45; b.wings.forEach(function (w) { w.rotation.z = w.sx * fl; }); b.body.position.y = 1.6 + Math.sin(t * 1.4) * 0.15 - atk * 0.4; g.position.z = atk * 1.1; b.body.rotation.x = atk * 0.35 + mv * 0.1; b.tail.rotation.y = Math.sin(t * 2) * 0.35; b.tail.rotation.x = Math.sin(t * 1.7) * 0.1;
    if (dk) { g.rotation.z = dk * 2.4; g.position.y = -dk * 1.4; }
  },
  roc: function (b, g, c, t, mv, ph, atk, dk, sw) {
    for (var i = 0; i < 2; i++) b.legs[i].rotation.x = Math.sin(ph * 1.2 + i * Math.PI) * 0.6 * mv; var fl = Math.sin(t * (3 + mv * 3)) * (0.18 + mv * 0.25) + atk * 0.6; b.wings.forEach(function (w) { w.rotation.z = w.sx * (fl + 0.1); w.rotation.y = w.sx * -0.25 * (1 - atk); });
    g.position.y = Math.abs(Math.cos(ph * 1.2)) * 0.08 * mv + atk * 0.2; b.head.rotation.x = atk * 0.9 + Math.sin(t * 1.5) * 0.05; b.head.position.z = 0.75 + atk * 0.45; b.tail.rotation.x = Math.sin(t * 2) * 0.05 - mv * 0.1; g.position.z = atk * 0.5;
    if (dk) { g.rotation.z = dk * 1.5; g.position.y = -dk * 0.3; }
  },
  jelly: function (b, g, c, t, mv, ph, atk, dk, sw) {
    var pu = Math.sin(t * 2.4 + mv) * 0.12 - atk * 0.2; b.bell.scale.set(1 - pu * 0.6, 1 + pu, 1 - pu * 0.6); b.body.position.y = 1.9 + Math.sin(t * 1.3) * 0.18 + pu * 0.5; g.position.z = atk * 0.9;
    b.tents.forEach(function (tg) { tg.rotation.x = Math.sin(t * 2.2 + tg.ph) * 0.18; tg.rotation.z = Math.cos(t * 1.9 + tg.ph) * 0.18 - (atk ? 0.3 : 0); });
    if (dk) { g.position.y = -dk * 1.5; g.scale.set(1, 1 - dk * 0.8, 1); }
  },
  mimic: function (b, g, c, t, mv, ph, atk, dk, sw) {
    var open = 0.18 + Math.max(0, Math.sin(t * 3)) * 0.1 * mv + atk * 0.9 + Math.max(0, Math.sin(t * 1.1)) * 0.12; b.lid.rotation.x = -open; b.tongue.position.z = 0.15 + atk * 0.3; b.tongue.rotation.x = -Math.sin(t * 6) * 0.15 * (0.3 + atk);
    g.position.y = Math.abs(sw) * 0.35 * mv; g.position.z = atk * 0.6; for (var i = 0; i < 4; i++) b.legs[i].rotation.x = Math.sin(ph + (i % 2) * Math.PI) * 0.5 * mv;
    if (dk) { b.lid.rotation.x = -1.2 * (1 - dk); g.rotation.z = dk * 1.4; g.position.y = -dk * 0.15; }
  },
  gearbug: function (b, g, c, t, mv, ph, atk, dk, sw) {
    for (var i = 0; i < b.legs.length; i++) b.legs[i].rotation.y = Math.sin(ph * 1.7 + i * 1.5 + (i % 2) * Math.PI) * 0.35 * mv; b.cogs.forEach(function (cg) { cg.rotation.y += 0.04 * cg.dir * (1 + mv * 2 + atk * 4); });
    b.jaws.forEach(function (j) { j.rotation.y = -j.sx * (0.1 + atk * 0.6 + Math.sin(t * 8) * 0.05 * mv); }); b.head.rotation.x = atk * 0.3; g.position.z = atk * 0.7; g.position.y = Math.abs(Math.sin(ph * 1.7)) * 0.04 * mv;
    if (dk) { g.rotation.z = Math.PI * dk; g.position.y = dk * 0.5 * (1 - dk) * 2; }
  },
  chandelier: function (b, g, c, t, mv, ph, atk, dk, sw) {
    b.body.position.y = 2.3 + Math.sin(t * 1.5) * 0.18 - atk * 0.3; b.body.rotation.z = Math.sin(t * 1.2) * 0.07; b.body.rotation.y = t * (0.5 + atk * 4); g.position.z = atk * 1.0;
    b.arms.forEach(function (f, i) { var fl = 1 + Math.sin(t * 9 + i * 1.7) * 0.18; f.scale.set(fl, 1 + Math.sin(t * 11 + i) * 0.3 + atk * 0.5, fl); });
    if (dk) { g.position.y = -dk * 1.6; g.rotation.x = dk * 0.7; }
  },
  snail: function (b, g, c, t, mv, ph, atk, dk, sw) {
    b.body.scale.set(0.95, 0.7 + Math.sin(ph * 1.1) * 0.05 * mv, 2.0 + Math.sin(ph * 1.1) * 0.1 * mv); b.head.position.z = 0.95 + atk * 0.5; b.head.rotation.x = atk * 0.4; b.stalks.forEach(function (s) { s.rotation.x = Math.sin(t * 2 + s.sx) * 0.15 - atk * 0.5; s.rotation.z = s.sx * (0.15 + Math.sin(t * 1.6) * 0.1); });
    b.shell.rotation.x = Math.sin(t * 1.4) * 0.03 + atk * 0.3; g.position.z = atk * 0.7;
    if (dk) { g.scale.set(1, 1 - dk * 0.6, 1); b.shell.rotation.z = dk * 0.8; }
  },
  cupcake: function (b, g, c, t, mv, ph, atk, dk, sw) {
    for (var i = 0; i < 2; i++) { b.legs[i].rotation.x = Math.sin(ph + i * Math.PI) * 0.6 * mv; b.arms[i].rotation.x = -Math.sin(ph + i * Math.PI) * 0.3 * mv - atk * 2.2; } g.position.y = Math.abs(sw) * 0.18 * mv; b.body.rotation.z = Math.sin(ph) * 0.08 * mv + Math.sin(t * 2) * 0.02;
    b.body.scale.y = 1 - atk * 0.1; g.position.z = atk * 0.7; if (dk) { g.rotation.x = -dk * 1.5; g.position.y = -dk * 0.1; g.scale.set(1, 1 - dk * 0.4, 1); }
  },
  donut: function (b, g, c, t, mv, ph, atk, dk, sw) {
    b.ring.rotation.z += 0.03 + mv * 0.05 + atk * 0.35; b.body.position.y = 1.25 + Math.abs(sw) * 0.2 * mv + Math.sin(t * 2) * 0.04; b.body.rotation.x = -mv * 0.12 + atk * 0.35; b.body.rotation.y = Math.sin(ph) * 0.15 * mv;
    for (var i = 0; i < 2; i++) b.legs[i].rotation.x = Math.sin(ph + i * Math.PI) * 0.7 * mv; g.position.z = atk * 0.8;
    if (dk) { g.rotation.z = dk * 1.5; g.position.y = -dk * 0.2; b.ring.rotation.z += 0.2 * (1 - dk); }
  }
};
(function () {
  var orig = animBeast;
  animBeast = function (c, dt, spd) {
    var b = c.beast, fn = BEAST_ANIM2[b.k]; if (!fn) return orig(c, dt, spd);
    var g = b.g, t = performance.now() / 1000, mv = Math.min(1, (spd || 0) / 5), ph = c.phase, atk = 0, dk = 0;
    if (c.anim) { var pr = Math.min(1, c.anim.t / c.anim.dur); if (c.anim.type === 'attack') atk = Math.sin(pr * Math.PI); else if (c.anim.type === 'death') dk = pr; }
    g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.set(1, 1, 1);
    fn(b, g, c, t, mv, ph, atk, dk, Math.sin(ph));
  };
})();
