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

/* =====================================================================================================
   10 MORE Lv 150 skills: 8 SWORDSMAN style + 2 ASSASSIN style (same stats as Genesis Supernova, each with its own animation + effects)
   swordsman: iaido (Iaido Flash Cut)  phoenix (Phoenix Blade Dance)  crescent (Moonlight Crescent Waves)  sworddom (Spirit Sword Domain)
              frostsov (Frost Sovereign Slam)  shogun (Shogun Star Cut)  mdive (Meteor Sword Dive)  excal (Excalibur Light Wave)
   assassin:  sdance (Shadow Dance)  venom (Venom Fang Barrage)
   ===================================================================================================== */
[['iaido', 'Iaido Flash Cut', '⚡', ['#ffffff', '#3a4a6a'], 'SWORDSMAN: sheathe, vanish in a flash, and the whole area is cut by a dozen invisible slashes at once.'],
 ['phoenix', 'Phoenix Blade Dance', '🔥', ['#ffd04a', '#8a1a00'], 'SWORDSMAN: spin in a ring of flame with burning wings, then hurl big fireballs that end in one huge explosion.'],
 ['crescent', 'Moonlight Crescent Waves', '🌙', ['#d8ecff', '#1a2a6a'], 'SWORDSMAN: eight giant black slices (straight half-crescents) spin through the air one after another and cut everything in the path.'],
 ['sworddom', 'Spirit Sword Domain', '🗡', ['#7fffe8', '#06304a'], 'SWORDSMAN: ghost swords fall in a circle, link with light and collapse onto the centre.'],
 ['frostsov', 'Frost Sovereign Slam', '🧊', ['#bff4ff', '#102a6a'], 'SWORDSMAN: a giant ice sword rises from below, ice spreads over the whole circle and freezes + slows every enemy inside.'],
 ['shogun', 'Shogun Star Cut', '⭐', ['#ffe08a', '#7a0a1a'], 'SWORDSMAN: five long cuts draw a burning star in the air that falls and detonates.'],
 ['mdive', 'Meteor Sword Dive', '☄', ['#ff8a3a', '#3a0a00'], 'SWORDSMAN: leap with a flaming greatsword and dive onto the target; lava cracks spread from the crater.'],
 ['excal', 'Excalibur Light Wave', '✨', ['#fff4a8', '#8a6a00'], 'SWORDSMAN: a giant guardian rises behind you, hurls its sword into the target and a huge white explosion follows.'],
 ['sdance', 'Shadow Dance', '🥷', ['#d89aff', '#1a0030'], 'ASSASSIN: dash in, shadow clones surround the target and stab in turn, then an X cut finishes.'],
 ['venom', 'Venom Fang Barrage', '☠', ['#9aff5a', '#0a3a10'], 'ASSASSIN: poison daggers rain in waves, a toxic cloud blooms and bursts.']].forEach(function (d) {
  var sk = { id: d[0], name: d[1], icon: d[2], emoji: d[2], kind: d[0], mp: 300, cd: 53, lvl: 150, price: 3500000, radius: 14, mult: 20, range: 18, noAI: true, ic: d[3], desc: d[4] };
  sk.icon = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><defs><radialGradient id="g" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="' + d[3][0] + '"/><stop offset="1" stop-color="' + d[3][1] + '"/></radialGradient></defs><rect x="3" y="3" width="90" height="90" rx="20" fill="url(#g)" stroke="#fff" stroke-opacity=".55" stroke-width="3"/><text x="48" y="64" font-size="46" text-anchor="middle">' + d[2] + '</text></svg>');
  sk.scroll = 'scr_' + d[0]; sk.price = 0;       // learned with a scroll only (see SCROLL_SK in items.js)
  SKILLS[d[0]] = sk; SKILL_ORDER.push(d[0]); ATTACK_KINDS[d[0]] = 1;
});
/* icons for skill 49-58 (the 10 scroll skills): src/skill49.png ... skill58.png. The drawn icon stays until the png loads. */
SKILL_ORDER.forEach(function (id, i) {
  if (i < 48) return; var p = 'src/skill' + (i + 1) + '.png';
  if (typeof ICON_DATA !== 'undefined' && ICON_DATA[p]) { SKILLS[id].icon = ICON_DATA[p]; return; }
  try { var im = new Image(); im.onload = function () { SKILLS[id].icon = p; if (typeof refreshSkillButtons === 'function') try { refreshSkillButtons(); } catch (e) {} }; im.src = p; } catch (e) {}
});
function lineBeam(x1, y1, z1, x2, y2, z2, w, col, life, hold) {      // a beam that stays, then fades
  var b = bbeam(x1, y1, z1, x2, y2, z2, w, col, 0.95); gfx(b, life, function (k) { fade(b, k < (hold || 0.3) ? 1 : Math.max(0, 1 - (k - (hold || 0.3)) / (1 - (hold || 0.3)))); }); return b;
}
function swordMesh(len, bladeCol, guardCol, op) {      // a simple big sword pointing UP (+y), pivot at the grip
  var g = new THREE.Group(), bl = bmesh(new THREE.BoxGeometry(len * 0.12, len, len * 0.03), bladeCol, op), tip = bmesh(new THREE.ConeGeometry(len * 0.085, len * 0.2, 4), bladeCol, op), gd = bmesh(new THREE.BoxGeometry(len * 0.38, len * 0.05, len * 0.07), guardCol, op), hl = bmesh(new THREE.CylinderGeometry(len * 0.025, len * 0.025, len * 0.22, 6), guardCol, op);
  bl.position.y = len * 0.5; tip.position.y = len * 1.1; tip.rotation.y = Math.PI / 4; gd.position.y = 0; hl.position.y = -len * 0.13; [bl, tip, gd, hl].forEach(function (m) { g.add(m); }); return g;
}

/* ---------- 1. Iaido Flash Cut ---------- */
SKILL_EXEC.iaido = function (sk) {
  var a = aimPoint(sk.range, 7), R = sk.radius;
  bigPose(1.4, [KF(0, {}), KF(0.3, { aR: 0.3, eR: -0.2, aL: 0.5, eL: -0.3, tw: -0.5, lean: 0.3, lunge: -0.2, bodyY: -0.25 }), KF(0.42, { aR: -1.6, eR: -0.1, aL: -0.2, eL: -0.3, armRZ: 1.2, tw: 1.0, lean: 0.4, lunge: 0.8 }), KF(1, {})]);
  groundRing(P.pos.x, P.pos.z, 2.6, 0xffffff, 0.5, 2); burst({ x: P.pos.x, y: 1, z: P.pos.z }, 0xffffff, 12, 3, 3);
  schedule(0.4, function () {
    if (P.dead) return; if (a.t) startDashTo(a.t, 2.5); sfx('skill');
    var fl = bmesh(new THREE.CircleGeometry(R * 1.1, 40), 0xffffff, 0.9); fl.rotation.x = -Math.PI / 2; fl.position.set(a.x, 0.15, a.z); gfx(fl, 0.25, function (k) { fl.material.opacity = 0.9 * (1 - k); });
    ringFx(a.x, a.z, R, 0xffffff, 0.45);
    for (var i = 0; i < 12; i++) (function (i) {
      schedule(0.05 + i * 0.06, function () {
        if (P.dead) return; var an = rand(0, TAU), L = R * rand(0.9, 1.4), c = i % 3 === 0 ? 0xbfe8ff : 0xffffff, y = rand(0.8, 3.5), tilt = rand(-0.6, 0.6);
        lineBeam(a.x - Math.cos(an) * L, y - tilt * L * 0.3, a.z - Math.sin(an) * L, a.x + Math.cos(an) * L, y + tilt * L * 0.3, a.z + Math.sin(an) * L, 0.16, c, 0.5, 0.25);
        burst({ x: a.x, y: y, z: a.z }, c, 5, 6, 2); hitCircle(a.x, a.z, R, sk.mult * 0.045, { color: c });
      });
    })(i);
    schedule(0.9, function () {          // the sword returns to the sheath: all cuts "land" together
      if (P.dead) return; sfx('quake'); pillarFx(a.x, a.z, 0xffffff); ringFx(a.x, a.z, R * 1.2, 0xbfe8ff, 0.5); burst({ x: a.x, y: 2, z: a.z }, 0xffffff, 40, 10, 9);
      lineBeam(a.x, 0, a.z, a.x, 16, a.z, 0.5, 0xffffff, 0.6, 0.2); hitCircle(a.x, a.z, R * 1.1, sk.mult * 0.46, { stun: 1.2, color: 0xffffff });
    });
  });
};

/* ---------- 2. Phoenix Blade Dance: spin in flame, wings, then hurl big fireballs that explode on the target ---------- */
SKILL_EXEC.phoenix = function (sk) {
  var a = aimPoint(sk.range, 10), R = sk.radius, DUR = 2.1;
  bigPose(DUR, [KF(0, {}), KF(0.15, { aR: -1.2, eR: -0.1, aL: -0.2, eL: -0.3, armRZ: 1.2, tw: -0.8, lean: 0.2 }), KF(0.45, { aR: -1.3, eR: -0.1, aL: -0.4, eL: -0.3, armRZ: 1.3, tw: 0.9, lean: 0.35, yaw: 12.5 }), KF(0.6, { aR: -3.0, eR: -0.2, aL: -3.0, eL: -0.2, armRZ: 0.3, armLZ: -0.3, lean: -0.3 }), KF(0.7, { aR: -0.4, eR: -0.1, aL: -0.4, eL: -0.1, lean: 0.5, lunge: 0.4 }), KF(0.85, { aR: -0.4, eR: -0.1, lean: 0.5, lunge: 0.4 }), KF(1, {})]);
  groundRing(P.pos.x, P.pos.z, 5, 0xff8a1a, 1.6, 2.4); groundRing(a.x, a.z, R, 0xffd04a, 2.4, -0.8); groundRing(a.x, a.z, R * 0.6, 0xff3a1a, 2.2, 1.0);
  var wings = new THREE.Group(), wl = new THREE.Group(), wr = new THREE.Group();
  for (var i = 0; i < 6; i++) { var f1 = bmesh(new THREE.ConeGeometry(0.45, 4.5 - i * 0.35, 4), i % 2 ? 0xffd04a : 0xff6a1a, 0.8), f2 = bmesh(new THREE.ConeGeometry(0.45, 4.5 - i * 0.35, 4), i % 2 ? 0xffd04a : 0xff6a1a, 0.8);
    f1.position.set(-1 - i * 0.7, 1.5 + i * 0.15, 0); f1.rotation.z = Math.PI / 2 + 0.2 + i * 0.12; wl.add(f1); f2.position.set(1 + i * 0.7, 1.5 + i * 0.15, 0); f2.rotation.z = -Math.PI / 2 - 0.2 - i * 0.12; wr.add(f2); }
  wings.add(wl); wings.add(wr); gfx(wings, 1.9, function (k) {
    wings.position.set(P.pos.x, 1.0, P.pos.z); wings.rotation.y = P.c.g.rotation.y; var s = Math.min(1, k * 5), fl = Math.sin(k * 26) * 0.25; wl.rotation.z = -fl; wr.rotation.z = fl; wings.scale.set(s, s, s); fade(wings, k > 0.8 ? (1 - k) / 0.2 : 1);
    if (Math.random() < 0.7) burst({ x: P.pos.x + rand(-2, 2), y: 1 + rand(0, 3), z: P.pos.z + rand(-2, 2) }, Math.random() < 0.5 ? 0xff8a1a : 0xffd04a, 1, 2, 3);
  });
  for (var s = 0; s < 3; s++) (function (s) { schedule(0.25 + s * 0.28, function () { if (P.dead) return; sfx('skill'); slashFx(P.pos.x, P.pos.z, s * 2.1, 0xff8a1a, 6, 4); ringFx(P.pos.x, P.pos.z, 6, 0xffd04a, 0.35); hitCircle(P.pos.x, P.pos.z, 6, sk.mult * 0.07, { color: 0xff8a1a }); }); })(s);
  var NF = 7;
  for (var f = 0; f < NF; f++) (function (f) {          // big fireballs (3x the old size) thrown one after another
    schedule(1.05 + f * 0.13, function () {
      if (P.dead) return; sfx('skill'); var sx = P.pos.x + rand(-1, 1), sz = P.pos.z + rand(-1, 1), tx = a.x + rand(-R, R) * 0.45, tz = a.z + rand(-R, R) * 0.45, FLY = 0.55, ball = new THREE.Group();
      var core = bmesh(new THREE.SphereGeometry(1.5, 12, 10), 0xffe08a, 0.95), mid = bmesh(new THREE.SphereGeometry(2.3, 12, 10), 0xff8a1a, 0.6), out = bmesh(new THREE.SphereGeometry(3.1, 12, 10), 0xff3a1a, 0.3), tail = bmesh(new THREE.ConeGeometry(2.0, 6, 8), 0xff5a1a, 0.5);
      tail.rotation.x = -Math.PI / 2; tail.position.z = -3.6; [core, mid, out, tail].forEach(function (m) { ball.add(m); }); ball.rotation.y = Math.atan2(tx - sx, tz - sz);
      gfx(ball, FLY, function (k) { var px = lerp(sx, tx, k), pz = lerp(sz, tz, k), py = 2.2 + Math.sin(k * Math.PI) * 4.5 * (1 - k * 0.3); ball.position.set(px, py, pz); var pu = 1 + 0.1 * Math.sin(k * 60); mid.scale.setScalar(pu); out.scale.setScalar(2 - pu); burst({ x: px, y: py, z: pz }, Math.random() < 0.5 ? 0xff8a1a : 0xffd04a, 2, 3, 2); });
      schedule(FLY, function () { if (P.dead) return; sfx('quake'); ringFx(tx, tz, 7, 0xff8a1a, 0.5); ringFx(tx, tz, 4, 0xffe08a, 0.4); burst({ x: tx, y: 2, z: tz }, 0xff8a1a, 26, 9, 8); burst({ x: tx, y: 2.5, z: tz }, 0xffe08a, 12, 6, 7); hitCircle(tx, tz, 7, sk.mult * 0.06, { color: 0xff8a1a }); });
    });
  })(f);
  schedule(1.05 + NF * 0.13 + 0.7, function () {          // the BIG explosion
    if (P.dead) return; sfx('quake'); pillarFx(a.x, a.z, 0xff8a1a); pillarFx(a.x, a.z, 0xffe08a); ringFx(a.x, a.z, R * 1.3, 0xffd04a, 0.7); ringFx(a.x, a.z, R, 0xff6a1a, 0.6); ringFx(a.x, a.z, R * 0.6, 0xffffff, 0.5);
    var ex = new THREE.Group(), e1 = bmesh(new THREE.SphereGeometry(1, 16, 12), 0xffe08a, 0.85), e2 = bmesh(new THREE.SphereGeometry(1, 16, 12), 0xff6a1a, 0.55), e3 = bmesh(new THREE.SphereGeometry(1, 16, 12), 0xff2a0a, 0.3); [e1, e2, e3].forEach(function (m) { ex.add(m); }); ex.position.set(a.x, 3, a.z);
    gfx(ex, 1.0, function (k) { var u = 1 - Math.pow(1 - Math.min(1, k * 1.6), 3); e1.scale.setScalar(R * 0.45 * u); e2.scale.setScalar(R * 0.75 * u); e3.scale.setScalar(R * 1.05 * u); fade(ex, k > 0.5 ? (1 - k) / 0.5 : 1); });
    burst({ x: a.x, y: 2, z: a.z }, 0xffd04a, 60, 14, 12); burst({ x: a.x, y: 2, z: a.z }, 0xff3a1a, 40, 10, 9); hitCircle(a.x, a.z, R * 1.2, sk.mult * 0.31, { stun: 1.6, color: 0xff6a1a });
  });
};

/* ---------- 3. Moonlight Crescent Waves: 8 big BLACK crescents, rotating, flying one after another ---------- */
SKILL_EXEC.crescent = function (sk) {
  var a = aimPoint(sk.range, 14), R = sk.radius, dx = a.x - P.pos.x, dz = a.z - P.pos.z, dl = Math.max(0.01, Math.hypot(dx, dz)), ux = dx / dl, uz = dz / dl, yaw = Math.atan2(ux, uz), sx = P.pos.x, sz = P.pos.z, NW = 8, STEP = 0.17;
  bigPose(1.9, [KF(0, {}), KF(0.15, { aR: -1.7, eR: -0.1, aL: -0.2, eL: -0.3, armRZ: 0.9, tw: -0.9, lean: -0.1 }), KF(0.28, { aR: -0.5, eR: -0.1, aL: -0.2, eL: -0.3, armRZ: 1.2, tw: 0.9, lean: 0.3, lunge: 0.4 }), KF(0.45, { aR: -1.7, eR: -0.1, armRZ: 0.9, tw: -0.9, lean: -0.1 }), KF(0.6, { aR: -0.5, eR: -0.1, tw: 0.9, lean: 0.3, lunge: 0.4 }), KF(0.8, { aR: -1.7, tw: -0.9 }), KF(0.9, { aR: -0.5, tw: 0.9, lean: 0.3, lunge: 0.4 }), KF(1, {})]);
  var moon = bmesh(new THREE.CircleGeometry(R * 0.4, 32), 0x14141c, 0.45); moon.rotation.x = -Math.PI / 2; moon.position.set(a.x, 0.12, a.z); gfx(moon, 2.2, function (k) { moon.material.opacity = 0.45 * Math.sin(k * Math.PI); }); groundRing(a.x, a.z, R * 0.45, 0x6a4aff, 2.2, 0.6); groundRing(sx, sz, 4, 0x14141c, 1.2, 1.5);
  for (var w = 0; w < NW; w++) (function (w) {
    schedule(0.2 + w * STEP, function () {
      if (P.dead) return; sfx('skill'); var sc = (1.0 + w * 0.12) * 2, arc = 1.25, yawW = yaw + (w - (NW - 1) / 2) * 0.07;
      var outer = new THREE.Group(), g = new THREE.Group(), m0 = bmesh(new THREE.RingGeometry(5.6 * sc, 8.6 * sc, 48, 1, Math.PI / 2 - arc / 2, arc), 0x05050a, 0.96), m1 = bmesh(new THREE.RingGeometry(8.6 * sc, 9.6 * sc, 48, 1, Math.PI / 2 - arc / 2, arc), 0x6a4aff, 0.7), m2 = bmesh(new THREE.RingGeometry(4.6 * sc, 5.6 * sc, 48, 1, Math.PI / 2 - arc / 2, arc), 0x3a2a7a, 0.5);
      [m0, m1, m2].forEach(function (m) { m.rotation.x = Math.PI / 2; g.add(m); }); outer.add(g); outer.rotation.y = yawW; var roll0 = (w % 2 ? 1 : -1) * (0.5 + w * 0.2), hit = {}, spin = (w % 2 ? 1 : -1) * 5;
      gfx(outer, 0.8, function (k) { var px = lerp(sx, a.x, k), pz = lerp(sz, a.z, k); outer.position.set(px, 5.5 + (w % 3) * 0.8, pz); g.rotation.z = roll0 + spin * k; g.scale.setScalar(0.5 + 0.5 * Math.min(1, k * 3)); fade(outer, k > 0.7 ? (1 - k) / 0.3 : 1);
        if (Math.random() < 0.6) burst({ x: px, y: 2.6, z: pz }, 0x3a2a7a, 1, 2, 2); var seg = Math.floor(k * 4); if (!hit[seg]) { hit[seg] = 1; hitCircle(px, pz, R * 0.75, sk.mult * 0.0125, { color: 0x6a4aff }); } });
    });
  })(w);
  schedule(0.2 + NW * STEP + 0.55, function () { if (P.dead) return; sfx('quake'); ringFx(a.x, a.z, R, 0x6a4aff, 0.6); ringFx(a.x, a.z, R * 0.6, 0x05050a, 0.5); pillarFx(a.x, a.z, 0x6a4aff); burst({ x: a.x, y: 2, z: a.z }, 0x3a2a7a, 40, 9, 9); burst({ x: a.x, y: 2, z: a.z }, 0x05050a, 30, 7, 7); hitCircle(a.x, a.z, R, sk.mult * 0.6, { stun: 1.2, color: 0x6a4aff }); });
};

/* ---------- 4. Spirit Sword Domain ---------- */
SKILL_EXEC.sworddom = function (sk) {
  var a = aimPoint(sk.range, 10), R = sk.radius, N = 16, RR = R * 0.85, pts = [];
  poseUp(1.9); groundRing(a.x, a.z, R, 0x7fffe8, 2.6, 0.5); groundRing(a.x, a.z, R * 0.6, 0xffffff, 2.4, -0.7);
  for (var i = 0; i < N; i++) (function (i) {
    var an = i / N * TAU, px = a.x + Math.cos(an) * RR, pz = a.z + Math.sin(an) * RR; pts.push([px, pz]);
    schedule(0.1 + i * 0.05, function () {
      if (P.dead) return; var s = swordMesh(4, 0x9ffff0, 0xffffff, 0.85); s.rotation.z = Math.PI; s.position.set(px, 28, pz); s.rotation.y = an;
      gfx(s, 2.1, function (k) { var tt = k * 2.1; if (tt < 0.3) s.position.y = lerp(28, 3.6, tt * tt / 0.09); else { s.position.y = 3.6; s.children[0].material.opacity = 0.6 + 0.3 * Math.sin(tt * 12 + i); } fade(s, k > 0.85 ? (1 - k) / 0.15 : 1); });
      schedule(0.3, function () { burst({ x: px, y: 0.5, z: pz }, 0x9ffff0, 6, 4, 3); });
    });
  })(i);
  schedule(1.0, function () {          // light links the swords into a polygon, then every sword fires a beam to the centre
    if (P.dead) return; sfx('skill'); for (var i = 0; i < N; i++) { var p = pts[i], q = pts[(i + 1) % N]; lineBeam(p[0], 2.6, p[1], q[0], 2.6, q[1], 0.2, 0x7fffe8, 0.9, 0.7); }
    ringFx(a.x, a.z, RR, 0x7fffe8, 0.5); hitCircle(a.x, a.z, R, sk.mult * 0.15, { stun: 0.6, color: 0x7fffe8 });
  });
  schedule(1.5, function () {
    if (P.dead) return; sfx('skill'); for (var i = 0; i < N; i++) lineBeam(pts[i][0], 2.6, pts[i][1], a.x, 0.6, a.z, 0.3, i % 2 ? 0xffffff : 0x7fffe8, 0.5, 0.3); ringFx(a.x, a.z, R * 0.5, 0xffffff, 0.4); hitCircle(a.x, a.z, R, sk.mult * 0.25, { color: 0x7fffe8 });
  });
  schedule(2.0, function () { if (P.dead) return; sfx('quake'); pillarFx(a.x, a.z, 0x7fffe8); ringFx(a.x, a.z, R * 1.15, 0x7fffe8, 0.6); ringFx(a.x, a.z, R * 0.7, 0xffffff, 0.5); burst({ x: a.x, y: 2, z: a.z }, 0x9ffff0, 50, 11, 10); hitCircle(a.x, a.z, R * 1.1, sk.mult * 0.6, { stun: 1.5, color: 0x7fffe8 }); });
};

/* ---------- 5. Frost Sovereign Slam: a giant ice sword rises from below, ice spreads over the whole circle and freezes + slows everyone inside ---------- */
SKILL_EXEC.frostsov = function (sk) {
  var a = aimPoint(sk.range, 12), R = sk.radius, ICE = 0xbff4ff, DEEP = 0x4aa8ff;
  bigPose(1.8, [KF(0, {}), KF(0.25, { aR: -3.0, eR: -0.2, aL: -3.0, eL: -0.2, armRZ: 0.3, armLZ: -0.3, lean: -0.3, headX: -0.4, bodyY: 0.15 }), KF(0.45, { aR: -0.4, eR: -0.1, aL: -0.4, eL: -0.1, lean: 0.5, lunge: 0.5 }), KF(1, {})]);
  groundRing(a.x, a.z, R, DEEP, 3.0, -0.4); groundRing(a.x, a.z, R * 0.5, 0xffffff, 2.6, 0.8); ringFx(a.x, a.z, R * 0.3, ICE, 0.5);
  var sw = swordMesh(18, ICE, DEEP, 0.85), core = bmesh(new THREE.BoxGeometry(1.2, 18, 0.5), 0xffffff, 0.5); core.position.y = 9; sw.add(core); sw.position.set(a.x, -20, a.z); sw.rotation.y = P.c.g.rotation.y;
  gfx(sw, 2.6, function (k) { var tt = k * 2.6, y;
    if (tt < 0.5) y = -20; else if (tt < 0.95) { var u = (tt - 0.5) / 0.45; y = lerp(-20, 0.5, 1 - Math.pow(1 - u, 3)); } else if (tt < 2.0) y = 0.5 + Math.sin(tt * 40) * 0.04; else y = lerp(0.5, -6, (tt - 2.0) / 0.6);
    sw.position.y = y; core.material.opacity = 0.35 + 0.2 * Math.sin(tt * 18); fade(sw, tt > 2.2 ? Math.max(0, 1 - (tt - 2.2) / 0.4) : 0.85); });
  schedule(0.5, function () { if (P.dead) return; sfx('quake'); ringFx(a.x, a.z, 4, ICE, 0.5); burst({ x: a.x, y: 0.5, z: a.z }, ICE, 24, 8, 8); });
  schedule(0.95, function () {          // the sword is up: the ice spreads outward over the circle
    if (P.dead) return; sfx('skill'); var fl = bmesh(new THREE.CircleGeometry(R, 48), 0xcfefff, 0.5), fl2 = bmesh(new THREE.RingGeometry(R * 0.96, R * 1.04, 48), 0xffffff, 0.9); fl.rotation.x = -Math.PI / 2; fl2.rotation.x = -Math.PI / 2; var gI = new THREE.Group(); gI.add(fl); gI.add(fl2); gI.position.set(a.x, 0.13, a.z);
    gfx(gI, 2.0, function (k) { var u = Math.min(1, k * 2.8); gI.scale.setScalar(Math.max(0.02, u)); fl.material.opacity = 0.5 * (k > 0.75 ? (1 - k) / 0.25 : 1); fl2.material.opacity = 0.9 * (k > 0.6 ? Math.max(0, (1 - k) / 0.4) : 1); });
    for (var c = 0; c < 8; c++) { var an = c / 8 * TAU; lineBeam(a.x, 0.2, a.z, a.x + Math.cos(an) * R, 0.2, a.z + Math.sin(an) * R, 0.35, 0xffffff, 1.3, 0.5); }          // ice cracks racing out
    for (var q = 0; q < 46; q++) (function (q) {          // crystals grow, nearest first
      var rr = Math.sqrt(Math.random()) * R * 0.95, an = rand(0, TAU), px = a.x + Math.cos(an) * rr, pz = a.z + Math.sin(an) * rr, hgt = rand(1.2, 4.2), cr = bmesh(new THREE.ConeGeometry(rand(0.35, 0.8), hgt, 5), Math.random() < 0.3 ? 0xffffff : ICE, 0.8), delay = (rr / R) * 0.7;
      cr.position.set(px, -hgt, pz); cr.rotation.z = rand(-0.25, 0.25); cr.rotation.x = rand(-0.25, 0.25);
      gfx(cr, 1.7, function (k) { var tt = k * 1.7 - delay; cr.position.y = tt < 0 ? -hgt : hgt * 0.5 * Math.min(1, tt * 7) - 0.1; fade(cr, k > 0.75 ? (1 - k) / 0.25 : 0.8); });
    })(q);
    ringFx(a.x, a.z, R, ICE, 0.7); ringFx(a.x, a.z, R * 0.6, 0xffffff, 0.5); burst({ x: a.x, y: 1, z: a.z }, ICE, 40, 12, 6);
    hitCircle(a.x, a.z, R, sk.mult * 0.2, { stun: 2.2, slow: 6, color: ICE });
    eachEnemy(function (e) {          // an ice block around every enemy caught in the circle
      if (Math.hypot(e.pos.x - a.x, e.pos.z - a.z) > R + 0.5 * e.T.scale) return; var sc = Math.max(1.2, e.T.scale * 1.6), blk = bmesh(new THREE.BoxGeometry(sc * 1.4, sc * 2.2, sc * 1.4), ICE, 0.45);
      gfx(blk, 2.2, function (k) { blk.position.set(e.pos.x, sc * 1.1, e.pos.z); blk.scale.setScalar(Math.min(1, k * 8) + 0.01); fade(blk, k > 0.75 ? (1 - k) / 0.25 * 0.45 : 0.45); });
    });
  });
  for (var t = 0; t < 3; t++) (function (t) { schedule(1.5 + t * 0.35, function () { if (P.dead) return; sfx('skill'); ringFx(a.x, a.z, R * (0.5 + t * 0.25), ICE, 0.4); burst({ x: a.x + rand(-R, R) * 0.5, y: 1, z: a.z + rand(-R, R) * 0.5 }, 0xffffff, 10, 6, 5); hitCircle(a.x, a.z, R, sk.mult * 0.12, { stun: 0.8, slow: 6, color: ICE }); }); })(t);
  schedule(2.55, function () { if (P.dead) return; sfx('quake'); pillarFx(a.x, a.z, ICE); ringFx(a.x, a.z, R * 1.2, ICE, 0.6); ringFx(a.x, a.z, R * 0.7, 0xffffff, 0.5); burst({ x: a.x, y: 3, z: a.z }, 0xffffff, 50, 11, 11); burst({ x: a.x, y: 3, z: a.z }, ICE, 30, 8, 9); hitCircle(a.x, a.z, R * 1.1, sk.mult * 0.44, { stun: 1.5, slow: 6, color: ICE }); });
};

/* ---------- 6. Shogun Star Cut ---------- */
SKILL_EXEC.shogun = function (sk) {
  var a = aimPoint(sk.range, 10), R = sk.radius, H = 9, order = [0, 2, 4, 1, 3], star = [];
  for (var i = 0; i < 5; i++) { var an = -Math.PI / 2 + i / 5 * TAU; star.push([a.x + Math.cos(an) * R * 0.8, a.z + Math.sin(an) * R * 0.8]); }
  bigPose(1.8, [KF(0, {}), KF(0.15, { aR: -1.5, eR: -0.1, armRZ: 1.0, tw: -0.9, lean: 0.2 }), KF(0.3, { aR: -0.3, eR: -0.1, tw: 0.9, lean: 0.4, lunge: 0.3 }), KF(0.45, { aR: -1.5, tw: -0.9 }), KF(0.6, { aR: -0.3, tw: 0.9, lean: 0.4 }), KF(0.8, { aR: -2.6, eR: -0.2, aL: -2.6, armRZ: 0.3, lean: -0.2 }), KF(1, {})]);
  groundRing(a.x, a.z, R, 0xff3a4a, 2.4, 0.6); groundRing(a.x, a.z, R * 0.8, 0xffe08a, 2.2, -0.9);
  for (var s = 0; s < 5; s++) (function (s) {
    schedule(0.2 + s * 0.22, function () {
      if (P.dead) return; var p = star[order[s]], q = star[order[(s + 1) % 5]]; sfx('skill'); lineBeam(p[0], H, p[1], q[0], H, q[1], 0.42, 0xffe08a, 1.6, 0.8); lineBeam(p[0], H, p[1], q[0], H, q[1], 0.9, 0xff3a4a, 1.6, 0.6).children[0].userData.op0 = 0.4;
      burst({ x: (p[0] + q[0]) / 2, y: H, z: (p[1] + q[1]) / 2 }, 0xffe08a, 12, 6, 3); hitCircle(a.x, a.z, R, sk.mult * 0.1, { color: 0xffe08a });
    });
  })(s);
  schedule(1.45, function () {      // the star drops flat onto the ground
    if (P.dead) return; sfx('skill'); for (var i = 0; i < 5; i++) { var p = star[order[i]], q = star[order[(i + 1) % 5]]; lineBeam(p[0], 0.3, p[1], q[0], 0.3, q[1], 0.5, 0xff5a3a, 0.9, 0.7); } ringFx(a.x, a.z, R * 0.8, 0xffe08a, 0.5);
    hitCircle(a.x, a.z, R, sk.mult * 0.15, { color: 0xff5a3a });
  });
  schedule(2.0, function () { if (P.dead) return; sfx('quake'); pillarFx(a.x, a.z, 0xffe08a); ringFx(a.x, a.z, R * 1.2, 0xff3a4a, 0.6); ringFx(a.x, a.z, R * 0.7, 0xffe08a, 0.5); burst({ x: a.x, y: 2, z: a.z }, 0xffe08a, 50, 12, 10); for (var i = 0; i < 5; i++) lineBeam(star[i][0], 0.3, star[i][1], a.x, 0.3, a.z, 0.6, 0xffffff, 0.5, 0.3); hitCircle(a.x, a.z, R * 1.15, sk.mult * 0.35, { stun: 1.6, color: 0xff3a4a }); });
};

/* ---------- 7. Meteor Sword Dive ---------- */
SKILL_EXEC.mdive = function (sk) {
  var a = aimPoint(sk.range, 12), R = sk.radius, sx = P.pos.x, sz = P.pos.z;
  bigPose(1.7, [KF(0, {}), KF(0.15, { aR: 0.2, eR: -0.2, tw: -0.4, lean: 0.2, bodyY: -0.3 }), KF(0.4, { aR: -3.0, eR: -0.2, aL: -3.0, eL: -0.2, armRZ: 0.3, armLZ: -0.3, lean: -0.3, bodyY: 0.5 }), KF(0.6, { aR: -0.3, eR: -0.1, aL: -0.3, eL: -0.1, lean: 0.7, lunge: 0.6, headX: 0.4 }), KF(1, {})]);
  groundRing(sx, sz, 3.5, 0xff8a3a, 0.8, 2); groundRing(a.x, a.z, R, 0xff4a1a, 1.8, -0.7); burst({ x: sx, y: 1, z: sz }, 0xff8a3a, 20, 6, 8);
  var fs = swordMesh(12, 0xffa04a, 0xffe08a, 0.9), flame = bmesh(new THREE.ConeGeometry(1.8, 8, 6), 0xff4a1a, 0.55); flame.position.y = 6; fs.add(flame); fs.rotation.x = Math.PI; var FALL = 0.5, HOLD = 0.7;
  gfx(fs, HOLD + FALL + 0.5, function (k) { var tt = k * (HOLD + FALL + 0.5), y, x = a.x, z = a.z;
    if (tt < HOLD) { y = lerp(10, 36, tt / HOLD); x = lerp(sx, a.x, 0.1); z = lerp(sz, a.z, 0.1); } else if (tt < HOLD + FALL) { var u = (tt - HOLD) / FALL; y = lerp(36, 1.5, u * u); x = lerp(lerp(sx, a.x, 0.1), a.x, u); z = lerp(lerp(sz, a.z, 0.1), a.z, u); burst({ x: x, y: y, z: z }, 0xff8a3a, 3, 3, 2); } else { y = 1.5; fade(fs, Math.max(0, 1 - (tt - HOLD - FALL) / 0.5)); }
    fs.position.set(x, y, z); flame.scale.y = 0.8 + 0.3 * Math.sin(tt * 40); });
  schedule(HOLD + FALL, function () {
    if (P.dead) return; sfx('quake'); pillarFx(a.x, a.z, 0xff8a3a); ringFx(a.x, a.z, R, 0xff4a1a, 0.6); ringFx(a.x, a.z, R * 0.6, 0xffe08a, 0.5); burst({ x: a.x, y: 2, z: a.z }, 0xff8a3a, 50, 12, 11);
    var cr = new THREE.Group(); for (var i = 0; i < 12; i++) { var an = i / 12 * TAU + rand(-0.1, 0.1), L = R * rand(0.7, 1.1), cb = bbeam(0, 0.12, 0, Math.cos(an) * L, 0.12, Math.sin(an) * L, 0.5, i % 2 ? 0xff4a1a : 0xffa03a, 0.9); cr.add(cb); }
    cr.position.set(a.x, 0, a.z); gfx(cr, 1.6, function (k) { cr.scale.setScalar(Math.min(1, k * 6) + 0.001); fade(cr, k > 0.5 ? (1 - k) / 0.5 : 1); if (Math.random() < 0.6) burst({ x: a.x + rand(-R, R) * 0.8, y: 0.5, z: a.z + rand(-R, R) * 0.8 }, 0xff6a1a, 1, 3, 5); });
    hitCircle(a.x, a.z, R, sk.mult * 0.5, { stun: 1.6, color: 0xff6a1a });
    schedule(0.5, function () { if (P.dead) return; ringFx(a.x, a.z, R * 1.2, 0xff6a1a, 0.5); hitCircle(a.x, a.z, R * 1.1, sk.mult * 0.25, { color: 0xff6a1a }); });
    schedule(1.0, function () { if (P.dead) return; ringFx(a.x, a.z, R * 1.3, 0xffa03a, 0.5); burst({ x: a.x, y: 2, z: a.z }, 0xffa03a, 24, 9, 8); hitCircle(a.x, a.z, R * 1.2, sk.mult * 0.25, { color: 0xffa03a }); });
  });
};

/* ---------- 8. Excalibur Light Wave: a giant guardian (upper half only) rises behind you, throws its sword into the target and a huge white explosion follows ---------- */
SKILL_EXEC.excal = function (sk) {
  var a = aimPoint(sk.range, 14), R = sk.radius, dx = a.x - P.pos.x, dz = a.z - P.pos.z, dl = Math.max(0.01, Math.hypot(dx, dz)), ux = dx / dl, uz = dz / dl, yaw = Math.atan2(ux, uz), gx = P.pos.x - ux * 6, gz = P.pos.z - uz * 6, GOLD = 0xfff4a8, W = 0xffffff;
  bigPose(1.9, [KF(0, {}), KF(0.25, { aR: -3.0, eR: -0.2, aL: -3.0, eL: -0.2, armRZ: 0.3, armLZ: -0.3, lean: -0.3, bodyY: 0.2 }), KF(0.55, { aR: -3.0, eR: -0.2, aL: -3.0, eL: -0.2, armRZ: 0.3, armLZ: -0.3, lean: -0.3, bodyY: 0.2 }), KF(0.7, { aR: -0.4, eR: -0.1, aL: -0.4, eL: -0.1, lean: 0.5, lunge: 0.5 }), KF(1, {})]);
  groundRing(P.pos.x, P.pos.z, 4.5, GOLD, 1.8, 1.3); groundRing(gx, gz, 7, W, 2.4, -0.8); groundRing(a.x, a.z, R, GOLD, 2.6, 0.5);
  var G = new THREE.Group(), body = new THREE.Group(), gm = function (geo, c, op, x, y, z, par) { var m = bmesh(geo, c, op); m.position.set(x, y, z); (par || body).add(m); return m; };
  gm(new THREE.BoxGeometry(5, 5.5, 2.8), 0xdfe8ff, 0.7, 0, 3.2, 0); gm(new THREE.BoxGeometry(5.4, 1.2, 3), GOLD, 0.8, 0, 6.2, 0); gm(new THREE.BoxGeometry(2.2, 2.2, 2.2), 0xeaf0ff, 0.8, 0, 8.0, 0.1);      // chest, shoulder bar, head
  gm(new THREE.BoxGeometry(2.6, 0.5, 2.6), GOLD, 0.85, 0, 8.9, 0.1); gm(new THREE.ConeGeometry(0.5, 2.4, 4), 0xff5a5a, 0.8, 0, 10.4, -0.4); gm(new THREE.BoxGeometry(1.5, 0.25, 0.2), W, 1, 0, 8.1, 1.25);      // helm rim, plume, glowing visor
  gm(new THREE.BoxGeometry(1.5, 1.5, 0.3), W, 0.9, 0, 4.4, 1.5); gm(new THREE.BoxGeometry(2.2, 0.3, 0.3), GOLD, 0.9, 0, 4.4, 1.5);          // chest emblem
  gm(new THREE.BoxGeometry(1.8, 1.8, 1.8), 0xdfe8ff, 0.75, -3.4, 6.3, 0); gm(new THREE.BoxGeometry(1.8, 1.8, 1.8), 0xdfe8ff, 0.75, 3.4, 6.3, 0);          // pauldrons
  var armL = new THREE.Group(), armR = new THREE.Group(); armL.position.set(-3.4, 6.0, 0); armR.position.set(3.4, 6.0, 0); gm(new THREE.BoxGeometry(1.3, 5, 1.3), 0xdfe8ff, 0.7, 0, -2.3, 0, armL); gm(new THREE.BoxGeometry(1.7, 1.7, 1.7), GOLD, 0.85, 0, -5.2, 0, armL); gm(new THREE.BoxGeometry(1.3, 5, 1.3), 0xdfe8ff, 0.7, 0, -2.3, 0, armR); gm(new THREE.BoxGeometry(1.7, 1.7, 1.7), GOLD, 0.85, 0, -5.2, 0, armR); body.add(armL); body.add(armR);
  var held = swordMesh(12, GOLD, W, 0.9); held.position.set(0, -5.2, 0); held.rotation.x = Math.PI; held.scale.setScalar(1); armR.add(held);      // sword is held with the tip pointing up (arm raised)
  var mist = bmesh(new THREE.CircleGeometry(5.5, 32), W, 0.35); mist.rotation.x = -Math.PI / 2; mist.position.y = 0.2; G.add(mist); G.add(body); G.position.set(gx, 0, gz); G.rotation.y = yaw; var thrown = false, TH = 1.15, LIFE = 2.0;
  gfx(G, LIFE, function (k) {
    var tt = k * LIFE, rise = Math.min(1, tt / 0.7); body.position.y = lerp(-6.5, -0.6, 1 - Math.pow(1 - rise, 3)); body.scale.setScalar(1.15); mist.material.opacity = 0.35 * (0.6 + 0.4 * Math.sin(tt * 10));
    armL.rotation.x = lerp(0, -0.6, rise); if (tt < TH) armR.rotation.x = lerp(0, Math.PI - 0.25, rise); else armR.rotation.x = lerp(Math.PI - 0.25, 0.3, Math.min(1, (tt - TH) / 0.18));
    if (!thrown && tt >= TH) { thrown = true; held.visible = false; }
    if (tt < 0.9 && Math.random() < 0.7) burst({ x: gx + rand(-3, 3), y: rand(0.5, 7), z: gz + rand(-2, 2) }, GOLD, 1, 2, 3);
    fade(G, tt > 1.7 ? Math.max(0, 1 - (tt - 1.7) / 0.3) : 1);
  });
  schedule(TH, function () {          // THROW: the sword flies from the guardian's hand to the centre of the circle
    if (P.dead) return; sfx('skill'); var rx = Math.cos(yaw), rz = -Math.sin(yaw), hx = gx + rx * 3.4 + ux * 1.5, hz = gz + rz * 3.4 + uz * 1.5, hy = 10, FLY = 0.5, sw = swordMesh(12, GOLD, W, 0.95), tail = bmesh(new THREE.ConeGeometry(1.2, 9, 6), W, 0.5); tail.position.y = 8; sw.add(tail);
    sw.rotation.set(Math.PI, yaw, 0); sw.scale.setScalar(1.2);
    gfx(sw, FLY + 0.35, function (k) { var tt = k * (FLY + 0.35), u = Math.min(1, tt / FLY); sw.position.set(lerp(hx, a.x, u), lerp(hy, 2.4, u * u) + Math.sin(u * Math.PI) * 4, lerp(hz, a.z, u)); if (u < 1) { burst({ x: sw.position.x, y: sw.position.y, z: sw.position.z }, GOLD, 3, 3, 2); sw.rotation.x = Math.PI - 0.5 * (1 - u); } else { sw.position.y = 2.4; fade(sw, Math.max(0, 1 - (tt - FLY) / 0.35)); } });
    schedule(FLY, function () { if (P.dead) return; sfx('quake'); ringFx(a.x, a.z, R * 0.4, W, 0.4); burst({ x: a.x, y: 1.5, z: a.z }, W, 24, 9, 8); hitCircle(a.x, a.z, R * 0.6, sk.mult * 0.2, { stun: 0.8, color: W }); lineBeam(a.x, 0, a.z, a.x, 22, a.z, 0.9, W, 0.5, 0.3); });
    schedule(FLY + 0.35, function () {          // the BIG white explosion
      if (P.dead) return; sfx('quake'); pillarFx(a.x, a.z, W); pillarFx(a.x, a.z, GOLD); ringFx(a.x, a.z, R * 1.3, W, 0.7); ringFx(a.x, a.z, R, GOLD, 0.6); ringFx(a.x, a.z, R * 0.6, W, 0.5);
      var ex = new THREE.Group(), e1 = bmesh(new THREE.SphereGeometry(1, 18, 14), W, 0.95), e2 = bmesh(new THREE.SphereGeometry(1, 18, 14), 0xfff8d0, 0.55), e3 = bmesh(new THREE.SphereGeometry(1, 18, 14), GOLD, 0.3), fl = bmesh(new THREE.CircleGeometry(R * 1.4, 40), W, 0.8); fl.rotation.x = -Math.PI / 2; fl.position.y = -2.8; [e1, e2, e3, fl].forEach(function (m) { ex.add(m); }); ex.position.set(a.x, 3, a.z);
      gfx(ex, 1.1, function (k) { var u = 1 - Math.pow(1 - Math.min(1, k * 1.7), 3); e1.scale.setScalar(R * 0.55 * u); e2.scale.setScalar(R * 0.85 * u); e3.scale.setScalar(R * 1.15 * u); fade(ex, k > 0.45 ? (1 - k) / 0.55 : 1); });
      burst({ x: a.x, y: 2, z: a.z }, W, 70, 15, 13); burst({ x: a.x, y: 2, z: a.z }, GOLD, 40, 10, 9); hitCircle(a.x, a.z, R * 1.2, sk.mult * 0.5, { stun: 1.6, color: W });
      schedule(0.35, function () { if (P.dead) return; ringFx(a.x, a.z, R * 1.5, W, 0.6); burst({ x: a.x, y: 2, z: a.z }, W, 30, 12, 8); hitCircle(a.x, a.z, R * 1.4, sk.mult * 0.3, { color: W }); });
    });
  });
};

/* ---------- 9. Shadow Dance (assassin) ---------- */
SKILL_EXEC.sdance = function (sk) {
  var a = aimPoint(sk.range, 7), R = sk.radius, N = 6, clones = [];
  bigPose(1.9, [KF(0, {}), KF(0.15, { aR: 0.3, eR: -0.3, aL: 0.3, eL: -0.3, tw: -0.5, lean: 0.4, lunge: -0.2, bodyY: -0.3 }), KF(0.3, { aR: -1.4, eR: -0.1, aL: -1.4, eL: -0.1, armRZ: 0.8, armLZ: -0.8, tw: 1.0, lean: 0.5, lunge: 0.5 }), KF(0.7, { aR: -1.0, eR: -0.1, aL: -1.0, eL: -0.1, armRZ: 1.3, armLZ: -1.3, tw: -1.0, lean: 0.4, yaw: 6.28 }), KF(1, {})]);
  burst({ x: P.pos.x, y: 1, z: P.pos.z }, 0x2a0a4a, 24, 5, 4); burst({ x: P.pos.x, y: 1, z: P.pos.z }, 0xd89aff, 10, 6, 4); groundRing(a.x, a.z, R, 0xd89aff, 2.2, 1.0); groundRing(a.x, a.z, R * 0.55, 0x1a0030, 2.0, -1.2);
  schedule(0.25, function () { if (P.dead) return; if (a.t) startDashTo(a.t, 2); sfx('skill'); ringFx(a.x, a.z, R * 0.5, 0xd89aff, 0.4); });
  function clone() { var g = new THREE.Group(), body = bmesh(new THREE.BoxGeometry(0.9, 1.5, 0.5), 0x120020, 0.8), head = bmesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), 0x120020, 0.8), blade = bmesh(new THREE.BoxGeometry(0.1, 0.1, 1.6), 0xd89aff, 0.9), eye = bmesh(new THREE.BoxGeometry(0.5, 0.1, 0.1), 0xff4a8a, 0.95); body.position.y = 1.4; head.position.y = 2.5; blade.position.set(0.7, 1.5, 0.9); eye.position.set(0, 2.55, 0.32); [body, head, blade, eye].forEach(function (m) { g.add(m); }); return g; }
  for (var i = 0; i < N; i++) (function (i) {
    var an = i / N * TAU + 0.4, rr = R * 0.75;
    schedule(0.45 + i * 0.2, function () {
      if (P.dead) return; var c = clone(), sx = a.x + Math.cos(an) * rr, sz = a.z + Math.sin(an) * rr; c.position.set(sx, 0, sz); c.rotation.y = Math.atan2(a.x - sx, a.z - sz); burst({ x: sx, y: 1.5, z: sz }, 0x2a0a4a, 10, 3, 3);
      gfx(c, 0.65, function (k) { var u = Math.min(1, k * 2.2), px = lerp(sx, a.x, u * u), pz = lerp(sz, a.z, u * u); c.position.set(px, 0, pz); fade(c, k > 0.7 ? (1 - k) / 0.3 : 0.8); burst({ x: px, y: 1.5, z: pz }, 0x7a2aff, 1, 1, 1); });
      schedule(0.28, function () { if (P.dead) return; sfx('skill'); slashFx(a.x, a.z, an + 1.6, 0xd89aff, 5, 3.2); lineBeam(sx, 1.6, sz, a.x, 1.6, a.z, 0.2, i % 2 ? 0xff4a8a : 0xd89aff, 0.4, 0.2); burst({ x: a.x, y: 1.5, z: a.z }, 0xd89aff, 8, 6, 3); hitCircle(a.x, a.z, R, sk.mult * 0.09, { color: 0xd89aff }); });
    });
  })(i);
  schedule(1.9, function () {          // X cut + dark implosion
    if (P.dead) return; sfx('quake'); [1, -1].forEach(function (sgn) { var g = new THREE.Group(), core = bmesh(new THREE.BoxGeometry(0.5, 0.5, R * 2.4), 0x07000f, 0.95), edge = bmesh(new THREE.BoxGeometry(1.1, 1.1, R * 2.4), 0xd89aff, 0.5); g.add(core); g.add(edge); g.position.set(a.x, 5, a.z); g.rotation.set(sgn * 0.7, sgn * 0.8, 0);
      gfx(g, 0.8, function (k) { var w = k < 0.2 ? k / 0.2 : 1 - (k - 0.2) / 0.8; g.scale.set(Math.max(0.01, w), Math.max(0.01, w), 1); fade(g, 1); }); });
    pillarFx(a.x, a.z, 0xd89aff); ringFx(a.x, a.z, R * 1.2, 0xd89aff, 0.6); ringFx(a.x, a.z, R * 0.7, 0xff4a8a, 0.5); burst({ x: a.x, y: 2, z: a.z }, 0x7a2aff, 44, 10, 9); burst({ x: a.x, y: 2, z: a.z }, 0x07000f, 30, 7, 6); hitCircle(a.x, a.z, R * 1.1, sk.mult * 0.46, { stun: 1.4, color: 0xd89aff });
  });
};

/* ---------- 10. Venom Fang Barrage (assassin) ---------- */
SKILL_EXEC.venom = function (sk) {
  var a = aimPoint(sk.range, 10), R = sk.radius, G = 0x9aff5a, D = 0x2a8a1a;
  bigPose(1.8, [KF(0, {}), KF(0.15, { aR: -1.4, eR: -0.1, aL: -1.4, eL: -0.1, armRZ: 1.0, armLZ: -1.0, tw: -0.5, lean: 0.1 }), KF(0.35, { aR: -0.5, eR: -0.1, aL: -0.5, eL: -0.1, armRZ: 0.5, armLZ: -0.5, tw: 0.5, lean: 0.3, lunge: 0.3 }), KF(0.6, { aR: -1.4, eR: -0.1, aL: -1.4, eL: -0.1, armRZ: 1.0, armLZ: -1.0, tw: -0.5 }), KF(1, {})]);
  groundRing(a.x, a.z, R, G, 2.6, 0.7); groundRing(a.x, a.z, R * 0.6, D, 2.4, -1.0);
  var pool = bmesh(new THREE.CircleGeometry(R, 40), D, 0.4); pool.rotation.x = -Math.PI / 2; pool.position.set(a.x, 0.1, a.z); gfx(pool, 2.8, function (k) { pool.material.opacity = 0.4 * Math.min(1, k * 6) * (k > 0.8 ? (1 - k) / 0.2 : 1); pool.scale.setScalar(1 + 0.03 * Math.sin(k * 40)); });
  for (var w = 0; w < 5; w++) (function (w) {
    schedule(0.25 + w * 0.32, function () {
      if (P.dead) return; sfx('skill'); var n = 9;
      for (var i = 0; i < n; i++) (function (i) {
        var an = rand(0, TAU), rr = Math.sqrt(Math.random()) * R * 0.95, px = a.x + Math.cos(an) * rr, pz = a.z + Math.sin(an) * rr, dg = new THREE.Group(), bl = bmesh(new THREE.ConeGeometry(0.28, 2.4, 4), G, 0.9), gd = bmesh(new THREE.BoxGeometry(0.8, 0.12, 0.2), 0x1a4a10, 0.9);
        bl.rotation.x = Math.PI; bl.position.y = -0.5; dg.add(bl); dg.add(gd); dg.position.set(px, 24, pz); dg.rotation.y = rand(0, TAU); var delay = i * 0.03;
        gfx(dg, 0.6 + delay, function (k) { var tt = k * (0.6 + delay) - delay; if (tt < 0) { dg.visible = false; return; } dg.visible = true; var u = Math.min(1, tt / 0.3); dg.position.y = lerp(24, 0.6, u * u); if (u >= 1) fade(dg, Math.max(0, 1 - (tt - 0.3) / 0.3)); });
        schedule(0.3 + delay, function () { burst({ x: px, y: 0.5, z: pz }, G, 4, 3, 3); if (i % 3 === 0) ringFx(px, pz, 1.8, G, 0.35); });
      })(i);
      schedule(0.32, function () { if (P.dead) return; hitCircle(a.x, a.z, R, sk.mult * 0.1, { slow: 3, color: G }); });
    });
  })(w);
  schedule(1.2, function () {          // toxic cloud blooms
    if (P.dead) return; var cl = new THREE.Group(); for (var i = 0; i < 7; i++) { var puff = bmesh(new THREE.SphereGeometry(2.6, 10, 8), i % 2 ? G : D, 0.4); puff.position.set(rand(-R, R) * 0.45, rand(1, 3), rand(-R, R) * 0.45); cl.add(puff); }
    cl.position.set(a.x, 0, a.z); gfx(cl, 1.4, function (k) { cl.scale.setScalar(0.4 + k * 1.1); cl.rotation.y += 0.03; fade(cl, k > 0.6 ? (1 - k) / 0.4 * 0.4 : 0.4); if (Math.random() < 0.7) burst({ x: a.x + rand(-R, R) * 0.6, y: 1 + rand(0, 3), z: a.z + rand(-R, R) * 0.6 }, G, 1, 1.5, 2); });
    hitCircle(a.x, a.z, R, sk.mult * 0.1, { slow: 4, color: G });
  });
  schedule(2.0, function () { if (P.dead) return; sfx('quake'); pillarFx(a.x, a.z, G); ringFx(a.x, a.z, R * 1.2, G, 0.6); ringFx(a.x, a.z, R * 0.7, 0xffffff, 0.5); burst({ x: a.x, y: 2, z: a.z }, G, 50, 11, 10); burst({ x: a.x, y: 2, z: a.z }, D, 30, 7, 7); hitCircle(a.x, a.z, R * 1.1, sk.mult * 0.4, { stun: 1.2, slow: 4, color: G }); });
};
