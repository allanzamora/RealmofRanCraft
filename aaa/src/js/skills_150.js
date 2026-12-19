/* skills_150.js - 7 more Lv 150 skills (same stats as Genesis Supernova), each with its own look:
   tsunami (Tsunami Wrath) thammer (Thunder God Hammer) erupt (Titan Eruption) wolves (Spirit Wolf Pack) twister (Emerald Tornado) bmoon (Crimson Blood Moon) prism (Crystal Prism Barrage) */
[['tsunami', 'Tsunami Wrath', '🌊', ['#7fe8ff', '#06285a'], 'A towering wall of water sweeps across the target area three times, crashing with foam.'],
 ['thammer', 'Thunder God Hammer', '🔨', ['#fff27a', '#1a2a8a'], 'A giant lightning hammer falls from the sky; bolts race out along the ground.'],
 ['erupt', 'Titan Eruption', '🌋', ['#ff9a3a', '#3a0a00'], 'The ground cracks open and rings of lava rock pillars erupt outward.'],
 ['wolves', 'Spirit Wolf Pack', '🐺', ['#c8f4ff', '#14305a'], 'Six spirit wolves circle you, then lunge at the target area and howl.'],
 ['twister', 'Emerald Tornado', '🌪', ['#9fffd0', '#06402a'], 'A glowing green tornado spirals across the target area, shredding everything.'],
 ['bmoon', 'Crimson Blood Moon', '🌙', ['#ff6a7a', '#3a0010'], 'A blood moon rises, a pentagram burns on the ground and crimson spikes pierce enemies.'],
 ['prism', 'Crystal Prism Barrage', '💎', ['#5fffe0', '#40106a'], 'Crystal spires grow and fire crossing prism lasers, then a final beam.']].forEach(function (d) {
  var sk = { id: d[0], name: d[1], icon: d[2], emoji: d[2], kind: d[0], mp: 300, cd: 53, lvl: 150, price: 3500000, radius: 14, mult: 20, range: 18, noAI: true, ic: d[3], desc: d[4] };
  sk.icon = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><defs><radialGradient id="g" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="' + d[3][0] + '"/><stop offset="1" stop-color="' + d[3][1] + '"/></radialGradient></defs><rect x="4" y="4" width="88" height="88" rx="18" fill="url(#g)" stroke="#fff" stroke-opacity=".6" stroke-width="3"/><text x="48" y="62" font-size="46" text-anchor="middle">' + d[2] + '</text></svg>');
  SKILLS[d[0]] = sk; SKILL_ORDER.push(d[0]); ATTACK_KINDS[d[0]] = 1;
});
function bbeam(x1, y1, z1, x2, y2, z2, w, col, op) {      // a glowing beam between two points
  var dx = x2 - x1, dy = y2 - y1, dz = z2 - z1, len = Math.max(0.01, Math.sqrt(dx * dx + dy * dy + dz * dz)), g = new THREE.Group(), m = bmesh(new THREE.BoxGeometry(w, w, 1), col, op);
  m.scale.z = len; m.rotation.x = -Math.atan2(dy, Math.hypot(dx, dz)); g.add(m); g.rotation.y = Math.atan2(dx, dz); g.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2); return g;
}
function poseUp(dur) { bigPose(dur, [KF(0, {}), KF(0.2, { aR: -3.1, eR: -0.2, aL: -3.1, eL: -0.2, armRZ: 0.3, armLZ: -0.3, lean: -0.3, headX: -0.6, bodyY: 0.2 }), KF(0.7, { aR: -3.1, eR: -0.2, aL: -3.1, eL: -0.2, armRZ: 0.3, armLZ: -0.3, lean: -0.3, headX: -0.6, bodyY: 0.2 }), KF(0.82, { aR: -1.1, eR: -0.1, aL: -1.1, eL: -0.1, lean: 0.5, lunge: 0.3 }), KF(1, {})]); }
function fadeIn(k, a, b) { return k < a ? k / a : (k > 1 - b ? Math.max(0.01, (1 - k) / b) : 1); }

/* ---------- Tsunami Wrath ---------- */
SKILL_EXEC.tsunami = function (sk) {
  var a = aimPoint(sk.range, 10), R = sk.radius, dx = a.x - P.pos.x, dz = a.z - P.pos.z, dl = Math.max(0.01, Math.hypot(dx, dz)), ux = dx / dl, uz = dz / dl;
  bigPose(1.6, [KF(0, {}), KF(0.25, { aR: -0.6, eR: -0.2, aL: -0.6, eL: -0.2, armRZ: 1.4, armLZ: -1.4, tw: -0.9, lean: 0.1 }), KF(0.7, { aR: -1.3, eR: -0.1, aL: -1.3, eL: -0.1, armRZ: 0.2, armLZ: -0.2, tw: 0.9, lean: 0.4, lunge: 0.4 }), KF(1, {})]);
  groundRing(a.x, a.z, R, 0x3ab8ff, 3.0, 0.6); groundRing(a.x, a.z, R * 0.55, 0xbff4ff, 2.8, -0.8);
  for (var w = 0; w < 3; w++) (function (w) {
    schedule(0.35 + w * 0.8, function () {
      if (P.dead) return; var g = new THREE.Group(), LIFE = 1.0, sx = a.x - ux * R * 1.2, sz = a.z - uz * R * 1.2, ex = a.x + ux * R * 1.2, ez = a.z + uz * R * 1.2, tint = [0x2a9cff, 0x4ad0ff, 0x8aeaff][w];
      var body = bmesh(new THREE.BoxGeometry(R * 2, 5, 2.2), tint, 0.62); body.position.y = 2.5; g.add(body);
      var top = bmesh(new THREE.BoxGeometry(R * 2, 1.2, 3.2), 0xffffff, 0.8); top.position.set(0, 5.2, 0.6); g.add(top);
      for (var i = 0; i < 12; i++) { var fo = bmesh(new THREE.ConeGeometry(0.8, 1.8, 5), 0xffffff, 0.85); fo.position.set(-R + (i + 0.5) * R / 6, 6.2, 1); fo.rotation.x = 0.6; g.add(fo); }
      g.rotation.y = Math.atan2(ux, uz); g.position.set(sx, 0, sz);
      gfx(g, LIFE, function (k) { var u = k; g.position.set(lerp(sx, ex, u), 0, lerp(sz, ez, u)); g.scale.set(1, 0.4 + 0.9 * Math.sin(Math.min(1, u * 1.3) * Math.PI * 0.6 + 0.3) , 1); top.position.y = 5.2 + Math.sin(u * 20) * 0.3; if (Math.random() < 0.8) burst({ x: g.position.x, y: 3, z: g.position.z }, Math.random() < 0.5 ? 0xffffff : 0x8aeaff, 2, 3, 3); });
      sfx('skill'); schedule(0.45, function () { if (P.dead) return; ringFx(a.x, a.z, R, 0x4ad0ff, 0.5); ringFx(a.x, a.z, R * 0.6, 0xffffff, 0.4); burst({ x: a.x, y: 2, z: a.z }, 0xffffff, 26, 8, 8); hitCircle(a.x, a.z, R, sk.mult * (w === 2 ? 0.4 : 0.3), { stun: w === 2 ? 1.0 : 0.4, color: 0x4ad0ff }); sfx('quake'); });
    });
  })(w);
};

/* ---------- Thunder God Hammer ---------- */
SKILL_EXEC.thammer = function (sk) {
  var a = aimPoint(sk.range, 10), R = sk.radius;
  poseUp(2.0); groundRing(a.x, a.z, R, 0xfff27a, 2.4, 1.0); groundRing(P.pos.x, P.pos.z, 4, 0x6a8aff, 1.6, -1.4);
  for (var i = 0; i < 5; i++) (function (i) { schedule(i * 0.18, function () { lightningFx(P.pos.x + rand(-3, 3), P.pos.z + rand(-3, 3), 0xfff27a); }); })(i);
  var h = new THREE.Group(), handle = bmesh(new THREE.CylinderGeometry(0.35, 0.35, 9, 8), 0x8a6a3a), head = bmesh(new THREE.BoxGeometry(4.6, 3, 3), 0x2a3a7a), cap1 = bmesh(new THREE.BoxGeometry(1, 3.4, 3.4), 0xfff27a), cap2 = bmesh(new THREE.BoxGeometry(1, 3.4, 3.4), 0xfff27a), aura = bmesh(new THREE.BoxGeometry(5.6, 4, 4), 0x9fb8ff, 0.35);
  head.position.y = 4.5; cap1.position.set(-2.4, 4.5, 0); cap2.position.set(2.4, 4.5, 0); aura.position.y = 4.5; handle.position.y = 0; [handle, head, cap1, cap2, aura].forEach(function (m) { h.add(m); });
  var HOLD = 0.9, FALL = 0.35; h.position.set(a.x, 30, a.z);
  gfx(h, HOLD + FALL + 0.5, function (k, dt) {
    var tt = k * (HOLD + FALL + 0.5); h.rotation.y += dt * 3; aura.material.opacity = 0.3 + 0.25 * Math.sin(tt * 30);
    if (tt < HOLD) h.position.y = lerp(30, 24, tt / HOLD); else if (tt < HOLD + FALL) { var u = (tt - HOLD) / FALL; h.position.y = lerp(24, 1.5, u * u); } else { h.position.y = 1.5; fade(h, Math.max(0, 1 - (tt - HOLD - FALL) / 0.5)); }
  });
  schedule(HOLD + FALL, function () {
    if (P.dead) return; sfx('quake'); ringFx(a.x, a.z, R, 0xfff27a, 0.6); ringFx(a.x, a.z, R * 0.6, 0xffffff, 0.45); pillarFx(a.x, a.z, 0xfff27a); burst({ x: a.x, y: 2, z: a.z }, 0xfff27a, 40, 11, 10);
    var bolts = new THREE.Group(); for (var j = 0; j < 8; j++) { var an = j / 8 * TAU, bl = bbeam(0, 0.3, 0, Math.cos(an) * R, 0.3, Math.sin(an) * R, 0.35, j % 2 ? 0xffffff : 0xfff27a, 0.95); bolts.add(bl); }
    bolts.position.set(a.x, 0, a.z); gfx(bolts, 0.6, function (k) { bolts.scale.setScalar(Math.max(0.05, Math.min(1, k * 4))); fade(bolts, 1 - k); });
    for (var q = 0; q < 8; q++) lightningFx(a.x + Math.cos(q / 8 * TAU) * R * 0.7, a.z + Math.sin(q / 8 * TAU) * R * 0.7, 0xfff27a);
    hitCircle(a.x, a.z, R, sk.mult * 0.5, { stun: 1.5, color: 0xfff27a });
    schedule(0.3, function () { if (P.dead) return; ringFx(a.x, a.z, R, 0x9fb8ff, 0.5); hitCircle(a.x, a.z, R, sk.mult * 0.3, { color: 0x9fb8ff }); sfx('skill'); });
    schedule(0.6, function () { if (P.dead) return; ringFx(a.x, a.z, R * 1.1, 0xffffff, 0.5); hitCircle(a.x, a.z, R, sk.mult * 0.2, { color: 0xffffff }); });
  });
};

/* ---------- Titan Eruption ---------- */
SKILL_EXEC.erupt = function (sk) {
  var a = aimPoint(sk.range, 10), R = sk.radius;
  bigPose(1.6, [KF(0, {}), KF(0.25, { aR: -1.0, eR: -0.2, aL: -1.0, eL: -0.2, lean: 0.55, headX: 0.3, bodyY: -0.2 }), KF(0.55, { aR: -1.0, eR: -0.2, aL: -1.0, eL: -0.2, lean: 0.55, bodyY: -0.25 }), KF(0.7, { aR: -3.0, eR: -0.1, aL: -3.0, eL: -0.1, lean: -0.3, bodyY: 0.2 }), KF(1, {})]);
  groundRing(a.x, a.z, R, 0xff6a1a, 3.2, 0.5);
  var disc = bmesh(new THREE.CircleGeometry(1, 28), 0xff4a0a, 0.55); disc.rotation.x = -Math.PI / 2; disc.position.set(a.x, 0.1, a.z);
  var cracks = new THREE.Group(); for (var i = 0; i < 10; i++) { var an = i / 10 * TAU + rand(-0.15, 0.15), cb = bbeam(0, 0.12, 0, Math.cos(an) * R, 0.12, Math.sin(an) * R, 0.4, i % 2 ? 0xffb03a : 0xff5a1a, 0.95); cracks.add(cb); } cracks.position.set(a.x, 0, a.z); cracks.add(disc); disc.position.set(0, 0.1, 0);
  gfx(cracks, 2.6, function (k) { var s = Math.min(1, k * 7); cracks.scale.set(s, 1, s); disc.scale.setScalar(R * 0.8 * s); fade(cracks, Math.min(1, (1 - k) * 2.5)); });
  [0.28, 0.55, 0.8, 1.0].forEach(function (rf, ri) {
    schedule(0.5 + ri * 0.4, function () {
      if (P.dead) return; var g = new THREE.Group(), n = 6 + ri * 3;
      for (var i = 0; i < n; i++) { var an = i / n * TAU + ri * 0.4, p = new THREE.Group(), rock = bmesh(new THREE.ConeGeometry(1.1 + (i % 2) * 0.5, 5 + (i % 3) * 1.5, 5), 0x5a3a22), tip = bmesh(new THREE.ConeGeometry(0.6, 2.2, 5), 0xff7a1a); tip.position.y = 3.2; rock.position.y = 2.6; p.add(rock); p.add(tip); p.position.set(Math.cos(an) * R * rf, 0, Math.sin(an) * R * rf); p.rotation.z = rand(-0.2, 0.2); g.add(p); }
      g.position.set(a.x, 0, a.z); gfx(g, 1.2, function (k) { var s = k < 0.2 ? k / 0.2 : Math.max(0.01, 1 - (k - 0.55) / 0.45 * (k > 0.55 ? 1 : 0)); g.scale.set(1, Math.max(0.01, s), 1); });
      sfx('quake'); ringFx(a.x, a.z, R * rf, 0xff6a1a, 0.5); burst({ x: a.x, y: 2, z: a.z }, 0xff7a1a, 26, 9 * rf + 3, 9); burst({ x: a.x, y: 1, z: a.z }, 0x6a4a2a, 18, 8, 6);
      hitCircle(a.x, a.z, R * rf + 2.5, sk.mult * 0.22, { stun: 0.5, color: 0xff6a1a });
    });
  });
  schedule(2.2, function () { if (P.dead) return; pillarFx(a.x, a.z, 0xff6a1a); pillarFx(a.x, a.z, 0xffd54f); ringFx(a.x, a.z, R * 1.2, 0xffd54f, 0.6); burst({ x: a.x, y: 3, z: a.z }, 0xffd54f, 40, 12, 12); sfx('quake'); hitCircle(a.x, a.z, R, sk.mult * 0.12, { stun: 1.0, color: 0xffd54f }); });
};

/* ---------- Spirit Wolf Pack ---------- */
SKILL_EXEC.wolves = function (sk) {
  var a = aimPoint(sk.range, 10), R = sk.radius, N = 6, CIR = 0.9, RUN = 0.55;
  bigPose(2.0, [KF(0, {}), KF(0.2, { aR: -2.6, eR: -0.2, aL: -1.0, eL: -0.3, armRZ: 0.3, lean: -0.3, headX: -0.5 }), KF(0.5, { aR: -2.6, eR: -0.2, aL: -1.0, eL: -0.3, armRZ: 0.3, lean: -0.3, headX: -0.5 }), KF(0.65, { aR: -1.5, eR: -0.1, aL: -0.6, eL: -0.2, lean: 0.4, lunge: 0.4 }), KF(1, {})]);
  groundRing(a.x, a.z, R, 0x8ad8ff, 2.4, 0.7); groundRing(P.pos.x, P.pos.z, 3.2, 0xffffff, 1.0, -1.2);
  function wolf(col) {
    var g = new THREE.Group(), body = bmesh(new THREE.BoxGeometry(0.8, 0.8, 1.9), col, 0.82), head = bmesh(new THREE.BoxGeometry(0.62, 0.6, 0.7), col, 0.9), snout = bmesh(new THREE.BoxGeometry(0.3, 0.26, 0.5), 0xffffff, 0.9), tail = bmesh(new THREE.BoxGeometry(0.22, 0.22, 1.0), col, 0.7), glow = bmesh(new THREE.SphereGeometry(1.6, 8, 6), 0x8ad8ff, 0.18);
    body.position.y = 0.9; head.position.set(0, 1.3, 1.2); snout.position.set(0, 1.2, 1.7); tail.position.set(0, 1.2, -1.4); tail.rotation.x = 0.5; glow.position.y = 1.0;
    [-1, 1].forEach(function (s) { var ear = bmesh(new THREE.ConeGeometry(0.15, 0.4, 4), 0xffffff); ear.position.set(s * 0.22, 1.75, 1.1); g.add(ear); var eye = bmesh(new THREE.BoxGeometry(0.1, 0.1, 0.05), 0xff4a4a); eye.position.set(s * 0.18, 1.4, 1.56); g.add(eye); [-0.55, 0.55].forEach(function (zz) { var lg = bmesh(new THREE.BoxGeometry(0.2, 0.7, 0.2), col, 0.8); lg.position.set(s * 0.28, 0.35, zz); g.add(lg); }); });
    g.add(body); g.add(head); g.add(snout); g.add(tail); g.add(glow); return g;
  }
  for (var i = 0; i < N; i++) (function (i) {
    var w = wolf(i % 2 ? 0xc8f4ff : 0x8ad8ff), an0 = i / N * TAU, tx = a.x + rand(-R * 0.65, R * 0.65), tz = a.z + rand(-R * 0.65, R * 0.65), LIFE = CIR + RUN + 0.4, hit = false, px = P.pos.x, pz = P.pos.z;
    gfx(w, LIFE, function (k, dt) {
      var tt = k * LIFE, x, z, yaw;
      if (tt < CIR) { var an = an0 + tt * 5; x = px + Math.cos(an) * 3.4; z = pz + Math.sin(an) * 3.4; yaw = Math.atan2(-Math.sin(an), Math.cos(an)); w.position.set(x, Math.abs(Math.sin(tt * 16 + i)) * 0.25, z); }
      else if (tt < CIR + RUN) { var u = (tt - CIR) / RUN, sx = px + Math.cos(an0 + CIR * 5) * 3.4, sz = pz + Math.sin(an0 + CIR * 5) * 3.4; x = lerp(sx, tx, u); z = lerp(sz, tz, u); yaw = Math.atan2(tx - sx, tz - sz); w.position.set(x, Math.sin(u * Math.PI) * 2.2, z); }
      else { if (!hit) { hit = true; ringFx(tx, tz, 4, 0xc8f4ff, 0.5); burst({ x: tx, y: 1, z: tz }, 0xc8f4ff, 14, 6, 6); sfx('skill'); hitCircle(tx, tz, 5, sk.mult * 0.1, { stun: 0.3, color: 0x8ad8ff }); } w.position.set(tx, 0, tz); fade(w, Math.max(0, 1 - (tt - CIR - RUN) / 0.4)); return; }
      w.rotation.y = yaw;
    });
  })(i);
  schedule(CIR + RUN + 0.2, function () { if (P.dead) return; ringFx(a.x, a.z, R, 0x8ad8ff, 0.7); ringFx(a.x, a.z, R * 0.6, 0xffffff, 0.5); pillarFx(a.x, a.z, 0xc8f4ff); burst({ x: a.x, y: 2, z: a.z }, 0xc8f4ff, 40, 10, 10); sfx('quake'); hitCircle(a.x, a.z, R, sk.mult * 0.4, { stun: 1.0, color: 0xc8f4ff }); });
};

/* ---------- Emerald Tornado ---------- */
SKILL_EXEC.twister = function (sk) {
  var a = aimPoint(sk.range, 10), R = sk.radius, LIFE = 3.2;
  bigPose(3.0, [KF(0, {}), KF(0.15, { aR: -2.4, eR: -0.3, aL: -0.4, eL: -0.3, armRZ: 0.6, tw: -0.6, lean: -0.1 }), KF(0.8, { aR: -2.6, eR: -0.3, aL: -0.6, eL: -0.3, armRZ: 0.6, tw: 0.8, lean: 0.1, yaw: 6.28 }), KF(1, {})]);
  groundRing(a.x, a.z, R, 0x6dffb0, 3.4, 0.9); groundRing(a.x, a.z, R * 0.5, 0xffffff, 3.2, -1.2);
  var g = new THREE.Group(), lay = [];
  for (var i = 0; i < 9; i++) { var r = 0.8 + i * 0.55, t = new THREE.Mesh(new THREE.RingGeometry(r * 0.78, r, 20), bmat(i % 2 ? 0x9fffd0 : 0x3adf8a, 0.6)); t.rotation.x = -Math.PI / 2; t.position.y = 0.4 + i * 1.15; g.add(t); lay.push({ m: t, sp: (i % 2 ? 1 : -1) * (3 + i * 0.4), r: r }); }
  var deb = []; for (i = 0; i < 16; i++) { var d = bmesh(new THREE.BoxGeometry(0.35, 0.12, 0.35), i % 2 ? 0xffffff : 0x6dffb0, 0.9); g.add(d); deb.push({ m: d, ph: i / 16, a: i * 1.7 }); }
  var core = bmesh(new THREE.CylinderGeometry(0.4, 1.6, 11, 10, 1, true), 0xcfffe8, 0.35); core.position.y = 5.5; g.add(core);
  gfx(g, LIFE, function (k, dt) {
    var tt = k * LIFE, sc = fadeIn(k, 0.1, 0.12), an = tt * 1.8, rad = R * 0.5 * (1 - 0.4 * k);
    g.position.set(a.x + Math.cos(an) * rad, 0, a.z + Math.sin(an) * rad); g.scale.setScalar(sc * (1 + 0.5 * Math.min(1, tt)));
    lay.forEach(function (l) { l.m.rotation.z += dt * l.sp; }); core.rotation.y += dt * 5;
    deb.forEach(function (d) { var q = (tt * 0.8 + d.ph) % 1, rr = 1 + q * 4; d.m.position.set(Math.cos(d.a + tt * 6) * rr, q * 10, Math.sin(d.a + tt * 6) * rr); d.m.rotation.set(tt * 5, tt * 7, 0); });
    if (Math.random() < 0.5) burst({ x: g.position.x + rand(-2, 2), y: rand(0.3, 6), z: g.position.z + rand(-2, 2) }, 0x9fffd0, 1, 3, 3);
  });
  for (var j = 0; j < 7; j++) (function (j) { schedule(0.5 + j * 0.4, function () { if (P.dead) return; ringFx(a.x, a.z, R, 0x6dffb0, 0.5); burst({ x: a.x, y: 2, z: a.z }, 0x9fffd0, 14, 7, 7); hitCircle(a.x, a.z, R, sk.mult / 7, { stun: j === 6 ? 1.0 : 0.3, color: 0x6dffb0 }); if (j % 2 === 0) sfx('skill'); }); })(j);
  schedule(3.2, function () { ringFx(a.x, a.z, R * 1.2, 0xffffff, 0.6); pillarFx(a.x, a.z, 0x9fffd0); sfx('quake'); });
};

/* ---------- Crimson Blood Moon ---------- */
SKILL_EXEC.bmoon = function (sk) {
  var a = aimPoint(sk.range, 10), R = sk.radius, LIFE = 3.0;
  poseUp(3.0); groundRing(a.x, a.z, R, 0xff2a4a, 3.4, 0.5);
  var moon = new THREE.Group(), disc = bmesh(new THREE.SphereGeometry(4, 20, 14), 0xff3a50), halo = bmesh(new THREE.SphereGeometry(5.6, 16, 12), 0xff1a3a, 0.3), cone = bmesh(new THREE.CylinderGeometry(1.5, R * 0.9, 24, 20, 1, true), 0xff2a4a, 0.22);
  cone.position.y = -12; moon.add(disc); moon.add(halo); moon.add(cone); moon.position.set(a.x, 26, a.z);
  gfx(moon, LIFE, function (k, dt) { var sc = fadeIn(k, 0.15, 0.15); moon.scale.setScalar(sc); moon.position.y = 26 - 3 * Math.min(1, k * 2); halo.scale.setScalar(1 + 0.08 * Math.sin(k * LIFE * 12)); cone.material.opacity = 0.14 + 0.1 * Math.sin(k * LIFE * 9); });
  var star = new THREE.Group(), V = []; for (var i = 0; i < 5; i++) { var an = i / 5 * TAU - Math.PI / 2; V.push([Math.cos(an) * R * 0.85, Math.sin(an) * R * 0.85]); }
  for (i = 0; i < 5; i++) { var p = V[i], q = V[(i + 2) % 5]; star.add(bbeam(p[0], 0.2, p[1], q[0], 0.2, q[1], 0.38, 0xff3a50, 0.95)); }
  var cir = bmesh(new THREE.RingGeometry(R * 0.83, R * 0.88, 40), 0xff3a50, 0.9); cir.rotation.x = -Math.PI / 2; cir.position.y = 0.2; star.add(cir);
  star.position.set(a.x, 0, a.z); gfx(star, LIFE - 0.2, function (k, dt) { star.rotation.y += dt * 0.5; var s = Math.min(1, k * 6); star.scale.set(s, 1, s); fade(star, Math.min(1, (1 - k) * 4)); });
  [0, 1, 2, 3].forEach(function (pu) {
    schedule(0.9 + pu * 0.5, function () {
      if (P.dead) return; var g = new THREE.Group(), pts = V.concat([[0, 0]]);
      pts.forEach(function (v, i) { var sp = bmesh(new THREE.ConeGeometry(0.9, 6 + (i === 5 ? 3 : 0), 5), i === 5 ? 0xffffff : 0xb01030); sp.position.set(v[0] * (0.6 + 0.2 * pu) , 3, v[1] * (0.6 + 0.2 * pu)); g.add(sp); });
      g.position.set(a.x, 0, a.z); gfx(g, 0.8, function (k) { g.scale.set(1, Math.max(0.01, k < 0.25 ? k / 0.25 : 1 - (k - 0.25) / 0.75), 1); });
      sfx('quake'); ringFx(a.x, a.z, R, 0xff2a4a, 0.5); ringFx(a.x, a.z, R * 0.5, 0xffffff, 0.4); burst({ x: a.x, y: 2, z: a.z }, 0xff2a4a, 28, 9, 9); hitCircle(a.x, a.z, R, sk.mult * (pu === 3 ? 0.35 : 0.2), { stun: pu === 3 ? 1.2 : 0.4, color: 0xff2a4a });
    });
  });
  schedule(2.9, function () { ringFx(a.x, a.z, R * 1.3, 0xff2a4a, 0.7); pillarFx(a.x, a.z, 0xff2a4a); burst({ x: a.x, y: 2, z: a.z }, 0xff6a7a, 36, 10, 10); });
};

/* ---------- Crystal Prism Barrage ---------- */
SKILL_EXEC.prism = function (sk) {
  var a = aimPoint(sk.range, 10), R = sk.radius, LIFE = 3.0, N = 5, cols = [0x5fffe0, 0xff7ae8, 0xfff27a, 0x7aa8ff, 0xff9a5f];
  bigPose(3.0, [KF(0, {}), KF(0.2, { aR: -1.4, eR: -0.1, aL: -1.4, eL: -0.1, armRZ: 0.9, armLZ: -0.9, lean: 0.1 }), KF(0.8, { aR: -1.4, eR: -0.1, aL: -1.4, eL: -0.1, armRZ: 0.5, armLZ: -0.5, lean: 0.2, lunge: 0.2 }), KF(1, {})]);
  groundRing(a.x, a.z, R, 0x5fffe0, 3.2, 0.7);
  var g = new THREE.Group(), sp = [], beams = new THREE.Group();
  for (var i = 0; i < N; i++) { var an = i / N * TAU, c = new THREE.Group(), m = bmesh(new THREE.OctahedronGeometry(1.2), cols[i], 0.85); m.scale.set(1, 3.2, 1); m.position.y = 3.6; c.add(m); c.position.set(Math.cos(an) * R * 0.8, 0, Math.sin(an) * R * 0.8); g.add(c); sp.push({ c: c, an: an, i: i }); }
  var big = bmesh(new THREE.OctahedronGeometry(2.4), 0xffffff, 0.9); big.scale.set(1, 2.6, 1); big.position.y = 7; g.add(big); g.add(beams); g.position.set(a.x, 0, a.z);
  var CH = 1.0, built = false, fbm = null;      // lighter version: beams are built ONCE (not rebuilt every frame), fewer spires, no glow shells
  gfx(g, LIFE, function (k, dt) {
    var tt = k * LIFE, gr = Math.min(1, tt / 0.6); g.rotation.y += dt * 0.4;
    sp.forEach(function (s) { s.c.scale.set(1, Math.max(0.01, gr), 1); }); big.scale.y = 2.6 * Math.max(0.01, gr); big.rotation.y += dt * 2; big.position.y = 7 + Math.sin(tt * 3) * 0.4;
    if (tt > CH && !built) {
      built = true;
      for (var i = 0; i < N; i++) { var j = (i + 2) % N, p = sp[i].c.position, q = sp[j].c.position; beams.add(bbeam(p.x, 3.6, p.z, q.x, 3.6, q.z, 0.28, cols[i], 0.85)); beams.add(bbeam(p.x, 6.5, p.z, 0, 7, 0, 0.22, cols[(i + 3) % N], 0.7)); }
      fbm = bbeam(0, 7, 0, 0, 40, 0, 1.8, 0xffffff, 0.8); fbm.visible = false; beams.add(fbm);
    }
    beams.visible = tt > CH && tt < LIFE - 0.3;
    if (fbm) { fbm.visible = tt > LIFE - 1.0; var pl = 1 + Math.sin(tt * 40) * 0.2; fbm.scale.set(pl, 1, pl); }
    if (g.children.length && tt > LIFE - 0.3) fade(g, Math.max(0, (LIFE - tt) / 0.3));
  });
  [0, 1, 2, 3].forEach(function (pu) {
    schedule(CH + 0.1 + pu * 0.4, function () { if (P.dead) return; sfx('skill'); ringFx(a.x, a.z, R, cols[pu], 0.5); burst({ x: a.x, y: 3, z: a.z }, cols[pu + 1], 8, 8, 8); hitCircle(a.x, a.z, R, sk.mult * 0.17, { color: cols[pu] }); });
  });
  schedule(LIFE - 1.0, function () { if (P.dead) return; sfx('quake'); ringFx(a.x, a.z, R * 1.2, 0xffffff, 0.6); pillarFx(a.x, a.z, 0xffffff); burst({ x: a.x, y: 3, z: a.z }, 0xffffff, 16, 11, 11); hitCircle(a.x, a.z, R, sk.mult * 0.32, { stun: 1.2, color: 0xffffff }); });
};

/* icons for skill 41 and up (Thunder Storm Special, then the 7 Lv 150 skills): src/skill41.png ... skill48.png, in SKILL_ORDER order. Without the png the drawn icon stays. */
SKILL_ORDER.forEach(function (id, i) { if (i < 40) return; var p = 'src/skill' + (i + 1) + '.png'; if (typeof ICON_DATA === 'undefined') SKILLS[id].icon = p; else if (ICON_DATA[p]) SKILLS[id].icon = ICON_DATA[p]; });
