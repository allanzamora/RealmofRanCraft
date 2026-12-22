/* skills_big.js - 7 high-level skills (Lv 90 - 150), each with its own visual effects and character animation.
   infern (Inferno Dragon) bliz (Blizzard Cataclysm) bhole (Black Hole) tblades (Thousand Blades) jbeam (Judgement Beam) dslash (Dimension Slash) nova (Genesis Supernova) */
var BK_N = ['aR', 'eR', 'aL', 'eL', 'armRZ', 'armLZ', 'tw', 'lean', 'headX', 'yaw', 'lunge', 'bodyY'], BK_D = [-0.2, -0.9, -0.2, -0.25, 0, 0, 0, 0, 0, 0, 0, 0];
function KF(t, o) { var a = [t]; BK_N.forEach(function (n, i) { a.push(o[n] !== undefined ? o[n] : BK_D[i]); }); return a; }
function bigPose(dur, keys) { startAnim(P.c, 'cast', dur); if (P.c.anim) P.c.anim.keys = keys; }
function bmat(c, op) { return new THREE.MeshBasicMaterial({ color: c, transparent: op != null, opacity: op == null ? 1 : op, depthWrite: false, side: THREE.DoubleSide }); }
function bmesh(geo, c, op) { var m = new THREE.Mesh(geo, bmat(c, op)); if (op != null) m.userData.op0 = op; return m; }
function hexMix(a, b, t) { var r = Math.round(lerp((a >> 16) & 255, (b >> 16) & 255, t)), g = Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, t)), bl = Math.round(lerp(a & 255, b & 255, t)); return (r << 16) | (g << 8) | bl; }
function hslHex(h) { h = ((h % 1) + 1) % 1; var f = function (n) { var k = (n + h * 12) % 12; return Math.round(255 * (0.5 - 0.5 * Math.max(-1, Math.min(k - 3, Math.min(9 - k, 1))))); }; return (f(0) << 16) | (f(8) << 8) | f(4); }
function fade(g, op) { g.traverse(function (o) { if (o.isMesh && o.material && o.material.transparent) o.material.opacity = Math.min(o.userData.op0 || 1, op) ; }); }

/* ---------- Lv 90 Inferno Dragon: a fire dragon dives from the sky onto the target and explodes ---------- */
SKILL_EXEC.infern = function (sk) {
  var a = aimPoint(sk.range, 10), R = sk.radius, f = facingVec();
  bigPose(1.7, [KF(0, {}), KF(0.2, { aR: -3, eR: -0.3, aL: -3, eL: -0.3, armRZ: 0.4, armLZ: -0.4, lean: -0.25, headX: -0.5, bodyY: 0.12 }), KF(0.55, { aR: -3, eR: -0.3, aL: -3, eL: -0.3, armRZ: 0.4, armLZ: -0.4, lean: -0.25, headX: -0.5, bodyY: 0.12 }), KF(0.7, { aR: -1.3, eR: -0.1, aL: -1.3, eL: -0.1, lean: 0.4, headX: 0.3, lunge: 0.5 }), KF(1, {})]);
  groundRing(a.x, a.z, R, 0xff5a1a, 1.7, 0.6); groundRing(a.x, a.z, R * 0.6, 0xffd54f, 1.5, -0.9); ringFx(P.pos.x, P.pos.z, 3.4, 0xff7a2a, 0.6);
  var N = 16, segs = [], g = new THREE.Group(), sx = P.pos.x - f.x * 5, sz = P.pos.z - f.z * 5, sy = 17, TI = 1.1, LIFE = 2.0, dx = a.x - sx, dz = a.z - sz, dl = Math.max(1, Math.hypot(dx, dz)), px = -dz / dl, pz = dx / dl;
  for (var i = 0; i < N; i++) {
    var sg = bmesh(new THREE.SphereGeometry(i === 0 ? 1.15 : Math.max(0.35, 1.0 - i * 0.04), 10, 8), hexMix(0xffe066, 0xff2a0a, i / (N - 1)));
    sg.add(bmesh(new THREE.SphereGeometry(i === 0 ? 1.7 : Math.max(0.5, 1.5 - i * 0.05), 8, 6), 0xff6a1a, 0.28)); g.add(sg); segs.push(sg);
  }
  var head = segs[0]; [-0.5, 0.5].forEach(function (s) { var hn = bmesh(new THREE.ConeGeometry(0.22, 1.1, 5), 0xfff2c0); hn.position.set(s, 0.9, 0.2); hn.rotation.z = -s * 0.5; head.add(hn); var ey = bmesh(new THREE.BoxGeometry(0.22, 0.14, 0.1), 0x300000); ey.position.set(s * 0.6, 0.25, 0.95); head.add(ey); });
  var wings = []; [-1, 1].forEach(function (s) { var w = new THREE.Group(), wm = bmesh(new THREE.BoxGeometry(4, 0.08, 1.8), 0xff3a10, 0.85); wm.position.x = s * 2; w.add(wm); w.position.set(0, 0.5, 0); segs[3].add(w); wings.push({ g: w, s: s }); });
  function pos(u, o) { var x = lerp(sx, a.x, u), z = lerp(sz, a.z, u), w = Math.sin(u * 11) * 2.2 * (1 - Math.min(u, 1)), y = u <= 1 ? lerp(sy, 1.0, u * u) + Math.sin(u * 9) * 0.8 * (1 - u) : 1.0 + (u - 1) * 34; o.x = x + px * w; o.y = y; o.z = z + pz * w; }
  var o1 = {}, o2 = {};
  gfx(g, LIFE, function (k) {
    var tt = k * LIFE, u = tt / TI; pos(u, o1);
    for (var i = 0; i < N; i++) { var ui = u - i * 0.032; segs[i].visible = ui >= 0; if (ui < 0) continue; pos(ui, o2); segs[i].position.set(o2.x, o2.y, o2.z); }
    pos(u + 0.03, o2); head.rotation.y = Math.atan2(o2.x - o1.x, o2.z - o1.z); head.rotation.x = Math.atan2(o1.y - o2.y, 2.5) * 0.5;
    wings.forEach(function (w) { w.g.rotation.z = w.s * (0.4 + 0.55 * Math.sin(tt * 14)); });
    if (u > 0 && u < 1.4 && Math.random() < 0.7) burst({ x: o1.x, y: o1.y, z: o1.z }, Math.random() < 0.5 ? 0xff7a2a : 0xffd54f, 2, 2, 2);
  });
  schedule(TI, function () {
    ringFx(a.x, a.z, R, 0xff5a1a, 0.6); ringFx(a.x, a.z, R * 0.65, 0xffd54f, 0.5); ringFx(a.x, a.z, R * 0.35, 0xffffff, 0.4); pillarFx(a.x, a.z, 0xff5a1a); pillarFx(a.x, a.z, 0xffd54f); burst({ x: a.x, y: 1.5, z: a.z }, 0xff7a2a, 40, 9, 10); sfx('quake');
    hitCircle(a.x, a.z, R, sk.mult * 0.6, { stun: 0.8, color: 0xff5a1a });
    var fw = new THREE.Group(); for (var j = 0; j < 14; j++) { var an = j / 14 * TAU, c = bmesh(new THREE.ConeGeometry(0.7, 2.6, 5), j % 2 ? 0xff7a2a : 0xffd54f, 0.8); c.position.set(Math.cos(an) * R * 0.85, 1.3, Math.sin(an) * R * 0.85); fw.add(c); }
    fw.position.set(a.x, 0, a.z); gfx(fw, 1.3, function (k) { var s = k < 0.2 ? k / 0.2 : 1 - (k - 0.2) / 0.8; fw.scale.set(1, Math.max(0.01, s * 1.3), 1); fw.rotation.y += 0.04; });
  });
  schedule(TI + 0.5, function () { if (P.dead) return; ringFx(a.x, a.z, R * 1.1, 0xff3a1a, 0.5); burst({ x: a.x, y: 1, z: a.z }, 0xff3a1a, 24, 8, 8); sfx('quake'); hitCircle(a.x, a.z, R * 1.1, sk.mult * 0.4, { color: 0xff3a1a }); });
};

/* ---------- Lv 100 Blizzard Cataclysm: ice spikes erupt in rings and giant shards rain down ---------- */
SKILL_EXEC.bliz = function (sk) {
  var a = aimPoint(sk.range, 10), R = sk.radius;
  bigPose(1.7, [KF(0, {}), KF(0.25, { aR: -1.2, eR: -0.1, aL: -1.2, eL: -0.1, armRZ: 1.6, armLZ: -1.6, lean: -0.15, headX: -0.3 }), KF(0.55, { aR: -3.1, eR: -0.2, aL: -3.1, eL: -0.2, armRZ: 0.3, armLZ: -0.3, lean: -0.3, headX: -0.5, bodyY: 0.2 }), KF(0.75, { aR: -0.6, eR: -0.1, aL: -0.6, eL: -0.1, lean: 0.5, lunge: 0.5, headX: 0.4 }), KF(1, {})]);
  groundRing(a.x, a.z, R, 0x9fe8ff, 3.0, 0.5); groundRing(a.x, a.z, R * 0.6, 0xffffff, 2.8, -0.8);
  var fl = new THREE.Group(); for (var i = 0; i < 3; i++) { var sp = bmesh(new THREE.BoxGeometry(R * 2, 0.05, 0.4), 0xbfeaff, 0.7); sp.rotation.y = i * Math.PI / 3; fl.add(sp); }
  fl.position.set(a.x, 0.12, a.z); gfx(fl, 3.2, function (k, dt) { fl.rotation.y += dt * 0.6; var s = Math.min(1, k * 10); fl.scale.set(s, 1, s); fl.children.forEach(function (c) { c.material.opacity = 0.7 * (1 - k * k); }); });
  function spike(x, z, hgt) {
    var g = new THREE.Group(), c = bmesh(new THREE.ConeGeometry(0.55, hgt, 5), Math.random() < 0.5 ? 0xbff2ff : 0x7fd6ff, 0.88); c.position.y = hgt / 2; c.rotation.set(rand(-0.2, 0.2), 0, rand(-0.2, 0.2)); g.add(c); g.position.set(x, 0, z);
    gfx(g, 1.7, function (k) { var up = k < 0.12 ? k / 0.12 : (k > 0.75 ? 1 - (k - 0.75) / 0.25 : 1); g.scale.set(1, Math.max(0.01, up), 1); });
  }
  [[0.35, 14], [0.65, 24], [0.95, 34]].forEach(function (rr, ri) { for (var j = 0; j < rr[1]; j++) (function (j) { schedule(0.25 + ri * 0.25 + j * 0.01, function () { var an = j / rr[1] * TAU + ri * 0.3; spike(a.x + Math.cos(an) * R * rr[0], a.z + Math.sin(an) * R * rr[0], rand(2.2, 4.6) * (1.25 - rr[0] * 0.3)); }); })(j); });
  for (var s = 0; s < 22; s++) (function (s) {
    schedule(0.5 + s * 0.08, function () {
      var an = rand(0, TAU), rr = Math.sqrt(Math.random()) * R * 0.95, x = a.x + Math.cos(an) * rr, z = a.z + Math.sin(an) * rr;
      var g = new THREE.Group(), c = bmesh(new THREE.ConeGeometry(0.7, 3.2, 5), 0xdff8ff, 0.92); c.rotation.x = Math.PI; g.add(c); g.position.set(x, 24, z);
      gfx(g, 0.34, function (k) { g.position.y = lerp(24, 1.6, k * k); if (k >= 0.99) { ringFx(x, z, 2.3, 0xcff4ff, 0.35); burst({ x: x, y: 0.6, z: z }, 0xdff8ff, 6, 4, 5); } });
    });
  })(s);
  [0.55, 1.05, 1.55, 2.05].forEach(function (t, i) { schedule(t, function () { if (P.dead) return; sfx('quake'); ringFx(a.x, a.z, R, 0x9fe8ff, 0.5); hitCircle(a.x, a.z, R, sk.mult / 4, { slow: 3, stun: i === 0 ? 0.8 : 0.3, color: 0x9fe8ff }); }); });
};

/* ---------- Lv 110 Black Hole: a dark singularity pulls enemies in, then collapses ---------- */
SKILL_EXEC.bhole = function (sk) {
  var a = aimPoint(sk.range, 10), R = sk.radius, g = new THREE.Group(), LIFE = 3.7, CL = 3.2;
  bigPose(3.2, [KF(0, {}), KF(0.15, { aR: -1.5, eR: -0.1, aL: 0.5, eL: -0.3, armRZ: 0.3, tw: -0.5, lean: 0.2, lunge: 0.3 }), KF(0.8, { aR: -1.6, eR: -0.1, aL: 0.6, eL: -0.3, armRZ: 0.3, tw: -0.6, lean: 0.25, lunge: 0.4, headX: 0.2 }), KF(0.92, { aR: -2.2, eR: -0.1, aL: -2.2, eL: -0.1, lean: 0.3, lunge: 0.5 }), KF(1, {})]);
  groundRing(a.x, a.z, R, 0x7a2aff, 3.4, 0.8); groundRing(a.x, a.z, R * 0.6, 0xc77aff, 3.2, -1.1); groundRing(a.x, a.z, R * 0.3, 0x000000, 3.0, 0);
  var core = bmesh(new THREE.SphereGeometry(1, 16, 12), 0x020006), halo = bmesh(new THREE.SphereGeometry(1.3, 14, 10), 0x7a2aff, 0.35); g.add(core); g.add(halo);
  var disks = [0, 1, 2].map(function (i) { var d = bmesh(new THREE.TorusGeometry(1.8 + i * 0.5, 0.1, 6, 40), i === 1 ? 0xffffff : 0xc77aff, 0.85); d.rotation.set(0.6 + i * 0.5, i * 1.1, 0); g.add(d); return d; });
  var pts = []; for (var i = 0; i < 26; i++) { var p = bmesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), i % 2 ? 0xe0b0ff : 0x7a2aff, 0.9); g.add(p); pts.push({ m: p, ph: i / 26, an: rand(0, TAU), y: rand(-1, 1) }); }
  g.position.set(a.x, 4.5, a.z);
  gfx(g, LIFE, function (k, dt) {
    var tt = k * LIFE, s = tt < 0.7 ? lerp(0.2, 2.4, tt / 0.7) : (tt > CL ? Math.max(0.01, 2.4 * (1 - (tt - CL) / (LIFE - CL))) : 2.4 + 0.12 * Math.sin(tt * 12));
    core.scale.setScalar(s); halo.scale.setScalar(s * (1 + 0.1 * Math.sin(tt * 18))); disks.forEach(function (d, i) { d.scale.setScalar(s * 0.6); d.rotation.z += dt * (3 + i * 2); d.rotation.y += dt * (1 + i * 0.5); });
    pts.forEach(function (p) { var q = ((tt * 0.55 + p.ph) % 1), r = R * (1 - q) * 0.9 + 0.8; p.an += dt * (2 + 5 / r); p.m.position.set(Math.cos(p.an) * r, p.y * q * 2 - (1 - q) * 3.2, Math.sin(p.an) * r); p.m.scale.setScalar(Math.max(0.1, q)); p.m.visible = tt < CL; });
  });
  for (var t = 0; t < 5; t++) (function (t) {
    schedule(0.8 + t * 0.45, function () {
      if (P.dead) return; sfx('zap'); ringFx(a.x, a.z, R, 0x9b5aff, 0.45);
      eachEnemy(function (e) { if (!e.remote && Math.hypot(e.pos.x - a.x, e.pos.z - a.z) <= R + 3) { e.pos.x += (a.x - e.pos.x) * 0.35; e.pos.z += (a.z - e.pos.z) * 0.35; } });
      hitCircle(a.x, a.z, R, sk.mult * 0.12, { stun: 0.6, color: 0x9b5aff });
    });
  })(t);
  schedule(CL, function () {
    if (P.dead) return; ringFx(a.x, a.z, R * 1.3, 0xffffff, 0.5); ringFx(a.x, a.z, R, 0x9b5aff, 0.7); ringFx(a.x, a.z, R * 0.5, 0x000000, 0.6); pillarFx(a.x, a.z, 0x7a2aff); burst({ x: a.x, y: 4, z: a.z }, 0xc77aff, 50, 11, 9); sfx('quake');
    for (var j = 0; j < 5; j++) lightningFx(a.x + rand(-R, R) * 0.6, a.z + rand(-R, R) * 0.6, 0xc77aff);
    hitCircle(a.x, a.z, R * 1.2, sk.mult * 0.4, { stun: 1.3, color: 0xc77aff });
  });
};

/* ---------- Lv 120 Thousand Blades: swords orbit the hero, then rain down on the target ---------- */
SKILL_EXEC.tblades = function (sk) {
  var a = aimPoint(sk.range, 10), R = sk.radius, N = 30, root = new THREE.Group(), LIFE = 3.8, sw = [];
  bigPose(2.0, [KF(0, {}), KF(0.3, { aR: -2.9, eR: -0.2, aL: -2.9, eL: -0.2, armRZ: 0.8, armLZ: -0.8, lean: -0.25, headX: -0.5, bodyY: 0.18 }), KF(0.65, { aR: -2.9, eR: -0.2, aL: -2.9, eL: -0.2, armRZ: 0.8, armLZ: -0.8, lean: -0.25, headX: -0.5, bodyY: 0.18 }), KF(0.8, { aR: -1.0, eR: -0.1, aL: -1.0, eL: -0.1, lean: 0.4, lunge: 0.4, headX: 0.3 }), KF(1, {})]);
  groundRing(P.pos.x, P.pos.z, 4, 0x6ab7ff, 1.4, 1.0); groundRing(a.x, a.z, R, 0xe8f4ff, 3.0, 0.5);
  for (var i = 0; i < N; i++) {
    var g = new THREE.Group(), bl = bmesh(new THREE.BoxGeometry(0.22, 2.2, 0.06), 0xf2f8ff), ed = bmesh(new THREE.BoxGeometry(0.4, 2.3, 0.04), 0x6ab7ff, 0.45), tp = bmesh(new THREE.ConeGeometry(0.15, 0.6, 4), 0xf2f8ff), gd = bmesh(new THREE.BoxGeometry(0.8, 0.12, 0.14), 0xffd54f), hl = bmesh(new THREE.BoxGeometry(0.12, 0.6, 0.12), 0x8a5a2a);
    tp.position.y = -1.4; tp.rotation.x = Math.PI; gd.position.y = 1.15; hl.position.y = 1.5; [bl, ed, tp, gd, hl].forEach(function (m) { g.add(m); }); g.scale.setScalar(0.8); root.add(g);
    var an = rand(0, TAU), rr = Math.sqrt(Math.random()) * R * 0.92;
    sw.push({ g: g, tier: i % 3, base: i / N * TAU, launch: 1.3 + i * 0.05, tx: a.x + Math.cos(an) * rr, tz: a.z + Math.sin(an) * rr, fx: 0, fy: 0, fz: 0, fired: false, landed: false });
  }
  gfx(root, LIFE, function (k) {
    var tt = k * LIFE;
    sw.forEach(function (s) {
      var g = s.g;
      if (tt < s.launch) { var an = s.base + tt * (2.2 + tt), rr = 2.6 + s.tier * 0.55, y = Math.min(1, tt / 0.6) * (2.0 + s.tier * 0.9) + Math.sin(tt * 6 + s.base) * 0.12; g.position.set(P.pos.x + Math.cos(an) * rr, (P.pos.y || 0) + y, P.pos.z + Math.sin(an) * rr); g.rotation.set(0, -an, 0); s.fx = g.position.x; s.fy = g.position.y; s.fz = g.position.z; }
      else {
        var u = Math.min(1, (tt - s.launch) / 0.3); g.position.set(lerp(s.fx, s.tx, u), lerp(s.fy, 1.1, u * u), lerp(s.fz, s.tz, u)); g.rotation.set(0, g.rotation.y, 0);
        if (u >= 1 && !s.landed) { s.landed = true; ringFx(s.tx, s.tz, 1.6, 0xbfe3ff, 0.3); burst({ x: s.tx, y: 0.5, z: s.tz }, 0xe8f4ff, 4, 3, 4); }
        if (tt > 3.1) g.position.y -= (tt - 3.1) * 3.5;
      }
    });
  });
  [1.75, 2.05, 2.35, 2.75].forEach(function (t, i) { schedule(t, function () { if (P.dead) return; sfx('quake'); ringFx(a.x, a.z, R, 0xbfe3ff, 0.4); hitCircle(a.x, a.z, R, sk.mult / 4, { stun: i === 0 ? 0.7 : 0.3, color: 0xbfe3ff }); }); });
};

/* ---------- Lv 130 Judgement Beam: a pillar of holy light from the sky, pulsing 6 times ---------- */
SKILL_EXEC.jbeam = function (sk) {
  var a = aimPoint(sk.range, 10), R = sk.radius;
  bigPose(3.0, [KF(0, {}), KF(0.2, { aR: -3.1, eR: -0.2, aL: -3.1, eL: -0.2, armRZ: 0.2, armLZ: -0.2, lean: -0.3, headX: -0.6, bodyY: 0.25 }), KF(0.82, { aR: -3.1, eR: -0.2, aL: -3.1, eL: -0.2, armRZ: 0.2, armLZ: -0.2, lean: -0.3, headX: -0.6, bodyY: 0.25 }), KF(0.92, { aR: -1.0, eR: -0.1, aL: -1.0, eL: -0.1, lean: 0.45, lunge: 0.3, headX: 0.4 }), KF(1, {})]);
  groundRing(a.x, a.z, R, 0xfff2a0, 3.4, 0.4); groundRing(a.x, a.z, R * 0.55, 0xffffff, 3.2, -0.7); ringFx(a.x, a.z, 3, 0xffffff, 0.7);
  schedule(0.6, function () {
    var g = new THREE.Group(), LIFE = 2.5, outer = bmesh(new THREE.CylinderGeometry(2.8, 2.8, 70, 24, 1, true), 0xfff2a0, 0.35), inner = bmesh(new THREE.CylinderGeometry(1.2, 1.2, 70, 20, 1, true), 0xffffff, 0.85);
    outer.position.y = 35; inner.position.y = 35; g.add(outer); g.add(inner);
    var halos = [0, 1, 2, 3, 4].map(function (i) { var t = bmesh(new THREE.TorusGeometry(3.4, 0.14, 6, 40), i % 2 ? 0xffffff : 0xffd54f, 0.9); t.rotation.x = Math.PI / 2; g.add(t); return { m: t, ph: i / 5 }; });
    var cr = new THREE.Group(); for (var i = 0; i < 2; i++) { var b = bmesh(new THREE.BoxGeometry(R * 2.2, 0.05, 0.5), 0xfff2a0, 0.7); b.rotation.y = i * Math.PI / 2; cr.add(b); } cr.position.y = 0.14; g.add(cr);
    g.position.set(a.x, 0, a.z);
    gfx(g, LIFE, function (k, dt) {
      var tt = k * LIFE, s = tt < 0.25 ? tt / 0.25 : (tt > LIFE - 0.35 ? Math.max(0.01, (LIFE - tt) / 0.35) : 1 + 0.12 * Math.sin(tt * 22));
      outer.scale.set(s, 1, s); inner.scale.set(s * 0.9, 1, s * 0.9); cr.rotation.y += dt * 1.4; cr.scale.set(Math.min(1, tt * 4), 1, Math.min(1, tt * 4));
      halos.forEach(function (h2) { var q = (tt * 0.9 + h2.ph) % 1; h2.m.position.y = 24 * (1 - q) + 0.3; h2.m.scale.setScalar(Math.max(0.01, s)); });
    });
    for (var j = 0; j < 6; j++) (function (j) {
      schedule(0.3 + j * 0.34, function () {
        if (P.dead) return; sfx('quake'); ringFx(a.x, a.z, R, 0xfff2a0, 0.5); ringFx(a.x, a.z, R * 0.5, 0xffffff, 0.4); burst({ x: a.x, y: 1.5, z: a.z }, 0xfff2a0, 18, 6, 9);
        hitCircle(a.x, a.z, R, sk.mult / 6, { stun: j === 0 ? 0.8 : 0.35, color: 0xfff2a0 });
      });
    })(j);
    schedule(2.4, function () { ringFx(a.x, a.z, R * 1.3, 0xffffff, 0.6); pillarFx(a.x, a.z, 0xffffff); burst({ x: a.x, y: 2, z: a.z }, 0xfff2a0, 36, 9, 10); });
  });
};

/* ---------- Lv 140 Dimension Slash: dash in, spin, and carve crossing crescents that tear the space open ---------- */
SKILL_EXEC.dslash = function (sk) {
  var a = aimPoint(sk.range, 6), R = sk.radius;
  if (a.t) startDashTo(a.t, 3);
  bigPose(1.5, [KF(0, {}), KF(0.15, { aR: -1.0, eR: -0.1, aL: 0.4, eL: -0.3, armRZ: 0.9, tw: -0.9, lean: 0.2, lunge: 0.4, yaw: 0.0 }), KF(0.8, { aR: -1.3, eR: -0.1, aL: -0.4, eL: -0.3, armRZ: 1.3, tw: 0.9, lean: 0.35, lunge: 0.5, yaw: 6.28 }), KF(1, {})]);
  groundRing(a.x, a.z, R, 0xc77aff, 1.8, 0.8); groundRing(a.x, a.z, R * 0.5, 0x7fe8ff, 1.6, -1.0); ringFx(P.pos.x, P.pos.z, 3, 0xc77aff, 0.5); burst({ x: P.pos.x, y: 1, z: P.pos.z }, 0xc77aff, 14, 4, 4);
  function crescent(yaw, tilt, col, sc) {
    var g = new THREE.Group(), m = bmesh(new THREE.RingGeometry(R * 0.5, R * 0.64, 36, 1, -1.1, 2.2), col, 0.92); m.rotation.z = tilt; g.add(m); g.position.set(a.x, 1.8, a.z); g.rotation.y = yaw;
    gfx(g, 0.55, function (k) { var s = lerp(0.35, sc, 1 - Math.pow(1 - Math.min(1, k * 2.2), 2)); g.scale.setScalar(s); m.material.opacity = 0.92 * (1 - Math.max(0, k - 0.35) / 0.65); });
  }
  for (var i = 0; i < 6; i++) (function (i) {
    schedule(0.3 + i * 0.12, function () {
      if (P.dead) return; var yaw = i * Math.PI / 3 + rand(-0.1, 0.1); crescent(yaw, (i % 2 ? 1 : -1) * 0.7 + rand(-0.2, 0.2), i % 2 ? 0x7fe8ff : 0xc77aff, 1.25);
      sfx('skill'); burst({ x: a.x, y: 1.8, z: a.z }, i % 2 ? 0x7fe8ff : 0xc77aff, 10, 6, 5); hitCircle(a.x, a.z, R, sk.mult / 7, { color: 0xc77aff });
    });
  })(i);
  schedule(1.1, function () {
    if (P.dead) return;
    var g = new THREE.Group(), core = bmesh(new THREE.BoxGeometry(1, 14, 0.12), 0x07000f, 0.95), edge = bmesh(new THREE.BoxGeometry(1.25, 14.5, 0.08), 0xc77aff, 0.6), edge2 = bmesh(new THREE.BoxGeometry(1.5, 15, 0.05), 0x7fe8ff, 0.4);
    [core, edge, edge2].forEach(function (m) { m.position.y = 7; g.add(m); }); g.position.set(a.x, 0, a.z); g.rotation.y = P.c.g.rotation.y + Math.PI / 2;
    gfx(g, 1.2, function (k) { var w = k < 0.25 ? k / 0.25 : 1 - (k - 0.25) / 0.75; g.scale.set(Math.max(0.01, w * R * 0.9), 1, 1); core.material.opacity = 0.95 * Math.min(1, w * 2); });
    ringFx(a.x, a.z, R * 1.2, 0xc77aff, 0.6); ringFx(a.x, a.z, R * 0.7, 0x7fe8ff, 0.5); pillarFx(a.x, a.z, 0xc77aff); burst({ x: a.x, y: 2, z: a.z }, 0xc77aff, 40, 9, 9); sfx('quake');
    hitCircle(a.x, a.z, R * 1.1, sk.mult / 7, { stun: 1.2, color: 0xc77aff });
  });
};

/* ---------- Lv 150 Genesis Supernova: a rainbow star is gathered above the hero, then slammed down in a huge blast ---------- */
SKILL_EXEC.nova = function (sk) {
  var a = aimPoint(sk.range, 12), R = sk.radius, CH = 2.4, FLY = 0.6, LIFE = CH + FLY + 0.05, ball = new THREE.Group(), RB = 3.4;
  bigPose(3.1, [KF(0, {}), KF(0.15, { aR: -3.1, eR: -0.2, aL: -3.1, eL: -0.2, armRZ: 0.5, armLZ: -0.5, lean: -0.3, headX: -0.6, bodyY: 0.25 }), KF(0.76, { aR: -3.1, eR: -0.2, aL: -3.1, eL: -0.2, armRZ: 0.2, armLZ: -0.2, lean: -0.35, headX: -0.6, bodyY: 0.3 }), KF(0.86, { aR: -1.4, eR: -0.1, aL: -1.4, eL: -0.1, lean: 0.5, lunge: 0.5, headX: 0.4 }), KF(1, {})]);
  [4.5, 7, 9.5].forEach(function (rr, i) { schedule(i * 0.3, function () { groundRing(P.pos.x, P.pos.z, rr, hslHex(i * 0.3), 1.6, 0.8); }); });
  var core = bmesh(new THREE.SphereGeometry(1, 20, 14), 0xffffff), glow = bmesh(new THREE.SphereGeometry(1.4, 18, 12), 0xff66cc, 0.4); ball.add(core); ball.add(glow);
  var rings = [0, 1, 2].map(function (i) { var t = bmesh(new THREE.TorusGeometry(1.8 + i * 0.5, 0.08, 6, 40), 0xffffff, 0.85); t.rotation.set(i * 1.0, i * 0.7, 0); ball.add(t); return t; });
  var pts = []; for (var i = 0; i < 20; i++) { var p = bmesh(new THREE.BoxGeometry(0.18, 0.18, 0.18), 0xffffff, 0.95); ball.add(p); pts.push({ m: p, an: rand(0, TAU), ph: rand(0, 1), y: rand(-1, 1) }); }
  var sx = 0, sy = 0, sz = 0, flew = false;
  gfx(ball, LIFE, function (k, dt) {
    var tt = k * LIFE, s, hue = tt * 0.8;
    if (tt < CH) { s = lerp(0.3, RB, tt / CH); ball.position.set(P.pos.x, (P.pos.y || 0) + 3.4 + s * 1.2, P.pos.z); sx = ball.position.x; sy = ball.position.y; sz = ball.position.z; }
    else { s = RB * (1 - Math.min(1, (tt - CH) / FLY) * 0.2); var u = Math.min(1, (tt - CH) / FLY); ball.position.set(lerp(sx, a.x, u), lerp(sy, 1.6, u * u), lerp(sz, a.z, u)); if (!flew) { flew = true; sfx('skill'); } }
    core.scale.setScalar(s * 0.8); glow.scale.setScalar(s * (1.2 + 0.08 * Math.sin(tt * 28))); glow.material.color.setHex(hslHex(hue));
    rings.forEach(function (t, i) { t.scale.setScalar(s * 0.6); t.rotation.x += dt * (2 + i); t.rotation.y += dt * (1.5 + i); t.material.color.setHex(hslHex(hue + i * 0.2)); });
    pts.forEach(function (p, i) { p.an += dt * 4; var r = s * (1.6 + 0.6 * Math.sin(tt * 3 + p.ph * 6)); p.m.position.set(Math.cos(p.an) * r, p.y * s, Math.sin(p.an) * r); p.m.material.color.setHex(hslHex(hue + i / 20)); });
  });
  schedule(CH + FLY, function () {
    if (P.dead) return;
    for (var i = 0; i < 6; i++) (function (i) { schedule(i * 0.12, function () { ringFx(a.x, a.z, R * (0.55 + i * 0.09), hslHex(i / 6), 0.8); }); })(i);
    pillarFx(a.x, a.z, 0xffffff); pillarFx(a.x, a.z, 0xffd54f); burst({ x: a.x, y: 2, z: a.z }, 0xffffff, 40, 11, 11); burst({ x: a.x, y: 2, z: a.z }, 0xff66cc, 30, 9, 10); sfx('quake');
    for (var j = 0; j < 6; j++) lightningFx(a.x + rand(-R, R) * 0.6, a.z + rand(-R, R) * 0.6, hslHex(j / 6));
    var dome = bmesh(new THREE.SphereGeometry(1, 20, 14), 0xffffff, 0.5); dome.position.set(a.x, 0, a.z);
    gfx(dome, 0.9, function (k) { var s = lerp(0.5, R, 1 - Math.pow(1 - k, 3)); dome.scale.setScalar(s); dome.material.opacity = 0.5 * (1 - k); dome.material.color.setHex(hslHex(k * 1.5)); });
    [[0, 0.4], [0.35, 0.3], [0.7, 0.3]].forEach(function (w) { schedule(w[0], function () { if (P.dead) return; ringFx(a.x, a.z, R, 0xffd54f, 0.5); hitCircle(a.x, a.z, R, sk.mult * w[1], { stun: 1.0, color: 0xfff2a0 }); }); });
  });
};
