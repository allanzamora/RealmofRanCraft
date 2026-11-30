/* map_18.js - Dragon Realm (Lv 150, needs a Dragon Key): one huge circle (same size as the Prison rooms), no obstacles, a few fire effects, ONE boss: the Red Dragon.
   Red Dragon: Lv 150, 40,000,000 HP, 6,000 ATK. Drops the Dragon Helmet. */
E('reddragon', 'Red Dragon', 150, 'b', 1, null, { skin: 0xb01a12, shirt: 0xb01a12, pants: 0x5a0c0a, hair: null, bald: true, boots: 0x5a0c0a, eye: 0xffd23a }, { boss: true });
(function (T) {
  T.dragon = true; T.hp = 40000000; T.atk = 6000; T.cd = 2.0; T.speed = 3.4; T.aggro = 40; T.range = 5.5;
  T.xp = 800000; T.gold = [600000, 900000];
  T.skills = ['slam', 'leap', 'nova']; T.skillNames = { slam: 'Tail Smash!', leap: 'Dive Bomb!', nova: 'Inferno Roar!' }; T.novaColor = 0xff6a1a;
  T.singleDrop = ['dragon_helmet', 'dragon_armor', 'dragon_gloves', 'dragon_pants', 'dragon_wings', 'dragon_sword'];   // exactly 1 random Dragon Set piece per kill
})(ENEMY_TYPES.reddragon);

/* ---- Red Dragon model: horned head, open jaw with a fire glow, big wings, spiked tail, four legs ---- */
function attachDragon(c) {
  var g = new THREE.Group(), red = stdMat(0xb01a12, { roughness: 0.55, emissive: 0x2a0402 }), dark = stdMat(0x5a0c0a, { roughness: 0.7 }), belly = stdMat(0xe6a24a, { roughness: 0.8 }),
    horn = stdMat(0xf0e2b8, { roughness: 0.5 }), wingM = stdMat(0x8a0f0c, { roughness: 0.8, side: THREE.DoubleSide, emissive: 0x2a0000 }), fire = new THREE.MeshBasicMaterial({ color: 0xff7a1a }), eyeM = new THREE.MeshBasicMaterial({ color: 0xffe14a });
  function bx(w, h, d, mat, x, y, z, par) { var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; (par || g).add(m); return m; }
  function cn(r, h, mat, x, y, z, rx, par) { var m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5), mat); m.position.set(x, y, z); m.rotation.x = rx || 0; m.castShadow = true; (par || g).add(m); return m; }
  var body = new THREE.Group(); body.position.y = 3.4; g.add(body);
  bx(3.4, 2.8, 6.2, red, 0, 0, 0, body); bx(2.6, 0.9, 5.4, belly, 0, -1.1, 0.1, body);
  for (var i = 0; i < 5; i++) cn(0.3, 1.1, dark, 0, 1.6, -2.4 + i * 1.2, 0, body);                       // back spikes
  var neck = new THREE.Group(); neck.position.set(0, 0.7, 3.0); body.add(neck); bx(1.6, 1.6, 2.4, red, 0, 0.6, 0.7, neck).rotation.x = -0.5;
  var head = new THREE.Group(); head.position.set(0, 1.7, 2.0); neck.add(head);
  bx(2.0, 1.5, 2.2, red, 0, 0, 0.5, head); bx(1.5, 0.9, 1.8, red, 0, -0.1, 1.9, head); bx(0.9, 0.35, 0.2, dark, 0, 0.25, 2.8, head);
  var jaw = new THREE.Group(); jaw.position.set(0, -0.55, 0.9); head.add(jaw); bx(1.4, 0.4, 2.1, dark, 0, 0, 0.9, jaw); var tongue = bx(1.0, 0.18, 1.4, fire, 0, 0.25, 0.9, jaw);
  [-0.55, 0.55].forEach(function (s) { bx(0.12, 0.3, 0.12, horn, s, -0.35, 2.4, head); bx(0.12, 0.3, 0.12, horn, s * 0.9, 0.38, 2.4, head); var hr = cn(0.2, 1.6, horn, s * 0.8, 1.0, -0.4, -0.7, head); hr.rotation.z = -s * 0.4; var e = bx(0.34, 0.2, 0.12, eyeM, s * 0.75, 0.45, 1.5, head); });
  var mouthGlow = bx(1.0, 0.5, 0.6, fire, 0, -0.35, 2.2, head);
  var wings = []; [-1, 1].forEach(function (s) {
    var w = new THREE.Group(); w.position.set(s * 1.5, 1.0, 0.4); body.add(w);
    bx(0.4, 0.4, 5.0, dark, s * 2.4, 0.1, 0, w).rotation.y = 0; var mem = bx(5.0, 0.08, 4.0, wingM, s * 2.6, 0, 0.3, w); mem.rotation.z = 0;
    for (var f = 0; f < 3; f++) bx(0.14, 0.14, 4.2, dark, s * (1.0 + f * 1.5), 0.05, 0.3, w);
    wings.push({ g: w, s: s });
  });
  var tail = [], tp = body; for (var t = 0; t < 7; t++) { var seg = new THREE.Group(); seg.position.set(0, t ? 0 : 0.1, t ? -1.7 : -3.1); tp.add(seg); var k = 1 - t * 0.12; bx(1.7 * k, 1.5 * k, 2.0, t % 2 ? dark : red, 0, 0, -0.9, seg); if (t < 6) cn(0.25 * k, 0.9, dark, 0, 0.95 * k, -0.9, 0, seg); tail.push(seg); tp = seg; }
  cn(0.7, 2.0, dark, 0, 0, -2.2, -Math.PI / 2, tail[6]);
  var legs = []; [[-1.5, 2.0], [1.5, 2.0], [-1.5, -2.0], [1.5, -2.0]].forEach(function (p) { var l = new THREE.Group(); l.position.set(p[0], 3.4 - 0.6, p[1]); g.add(l); bx(0.9, 2.2, 1.1, red, 0, -1.1, 0, l); bx(1.1, 0.4, 1.6, dark, 0, -2.3, 0.3, l); legs.push(l); });
  g.position.y = 0; c.g.add(g); c.dragon = { g: g, body: body, neck: neck, head: head, jaw: jaw, wings: wings, tail: tail, legs: legs, mouth: mouthGlow, tongue: tongue }; c.rig.body.visible = false; c.tag.spr.position.y = 9.2;
  g.traverse(function (o) { if (o.material && o.material.emissive) c.mats.push(o.material); });
}
function animDragon(c, dt, spd) {
  var m = c.dragon, t = performance.now() / 1000, mv = Math.min(1, (spd || 0) / 4), k = 0, atk = !!(c.anim && c.anim.type === 'attack');
  if (atk) k = Math.sin(Math.min(1, c.anim.t / c.anim.dur) * Math.PI);
  m.body.position.y = 3.4 + Math.sin(t * 1.6) * 0.18 + Math.abs(Math.sin(c.phase * 0.8)) * 0.25 * mv;
  m.wings.forEach(function (w) { w.g.rotation.z = w.s * (0.25 + 0.35 * Math.sin(t * 2.2) + k * 0.5); w.g.rotation.y = w.s * -0.15 * k; });
  m.tail.forEach(function (s, i) { s.rotation.y = Math.sin(t * 1.5 - i * 0.55) * (0.16 + mv * 0.1) + (atk ? k * 0.4 : 0); });
  m.legs.forEach(function (l, i) { l.rotation.x = Math.sin(c.phase * 0.9 + (i % 2 ? 0 : Math.PI) + (i > 1 ? Math.PI : 0)) * 0.45 * mv; });
  m.neck.rotation.x = -0.2 + Math.sin(t * 1.2) * 0.05 + k * 0.5; m.head.rotation.x = 0.15 + k * 0.35;
  m.jaw.rotation.x = 0.12 + Math.sin(t * 2.4) * 0.04 + k * 0.7;
  var pulse = 0.75 + 0.25 * Math.sin(t * 9) + k * 0.4; m.mouth.scale.set(1, pulse, 1 + k); m.tongue.scale.y = pulse;
  if (c.anim && c.anim.type === 'death') { var d = Math.min(1, c.anim.t / c.anim.dur); m.g.rotation.z = d * 1.35; m.g.position.y = -d * 0.8; m.wings.forEach(function (w) { w.g.rotation.z = w.s * 0.05; }); } else { m.g.rotation.z = 0; m.g.position.y = 0; }
}

/* ---- the map: a plain dark-red circle, a glowing lava ring near the wall and a few flickering flames (visual only - no obstacles) ---- */
var DRAGON_FLAMES = [], DRAGON_EXIT = -1, DRAGON_PREV = 'starter';
function dragonRealmClear() {            // boss died: the dungeon closes - after a short countdown everyone is sent back to the previous map and the pass ends
  if (DRAGON_EXIT >= 0) return; DRAGON_EXIT = 30; log('The Red Dragon has fallen! The Dragon Realm is closing in 30 seconds - grab your loot!', '#ff9a3a');
}
function dragonRealmLeave() {
  DRAGON_EXIT = -1;
  for (var i = pickups.length - 1; i >= 0; i--) {         // anything still on the ground goes straight to you
    var p = pickups[i];
    if (p.type === 'gold') { P.gold += p.amount; } else { var gid = giveDrop(p.id), gi = ITEMS[gid]; if (gi) log((gi.rare ? '★ RARE DROP! ' : 'Looted ') + gi.name, gi.rare ? '#ff7aff' : '#ffe066'); }
  }
  clearPickups(); P.inv.dragon_pass = 0; saveGame();
  var back = (DRAGON_PREV && DRAGON_PREV !== 'dragon' && canEnterMap(mapById(DRAGON_PREV))) ? DRAGON_PREV : 'starter';
  log('The Dragon Realm closed. You need a new Dragon Key to enter again.', '#ffd54f'); travelTo(back);
}
MAPS.push({ id: 'dragon', name: 'Dragon Realm', min: 150, key: true, keyItem: 'dragon_key', passItem: 'dragon_pass', keyHint: 'Dark Swordman drops them (6%)', R: 46, safeR: 0, tier: 9, hub: false, boss: true, oneBoss: true, noNPC: true, noCamp: true, noAI: true, weather: 'ember',
  enemies: ['reddragon'],
  theme: { sky: 0x1a0504, fog: [30, 130], hemi: [0xff9a7a, 0x2a0a06, 0.8], sun: 0xff7a3a, ground: '#2a0c08', speck: ['#3a1208', '#220806', '#5a1c0a'], mount: 0x2a0a06, cloud: 0x4a1408 },
  build: function (g, m) {
    DRAGON_FLAMES.length = 0;
    var lava = new THREE.Mesh(new THREE.RingGeometry(m.R - 4.5, m.R - 1.2, 72), new THREE.MeshBasicMaterial({ color: 0xff4a12, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }));
    lava.rotation.x = -Math.PI / 2; lava.position.y = 0.05; g.add(lava);
    var scorch = new THREE.Mesh(new THREE.RingGeometry(14, 15, 64), new THREE.MeshBasicMaterial({ color: 0xff7a2a, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false }));
    scorch.rotation.x = -Math.PI / 2; scorch.position.y = 0.05; g.add(scorch);
    var fm = [new THREE.MeshBasicMaterial({ color: 0xff5a14, transparent: true, opacity: 0.85 }), new THREE.MeshBasicMaterial({ color: 0xffc23a, transparent: true, opacity: 0.9 })];
    for (var i = 0; i < 10; i++) {     // small flames along the edge: pure decoration, you walk through them
      var a = i / 10 * TAU + 0.2, f = new THREE.Group(), c1 = new THREE.Mesh(new THREE.ConeGeometry(0.7, 2.2, 6), fm[0]), c2 = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.5, 6), fm[1]);
      c1.position.y = 1.1; c2.position.y = 0.8; f.add(c1); f.add(c2); f.position.set(Math.cos(a) * (m.R - 3), 0, Math.sin(a) * (m.R - 3)); g.add(f); DRAGON_FLAMES.push({ g: f, ph: i * 1.3 });
    }
  },
  tick: function (dt) {
    if (DRAGON_EXIT >= 0) { var o = Math.ceil(DRAGON_EXIT); DRAGON_EXIT -= dt; var n = Math.ceil(DRAGON_EXIT); if (n !== o && (n === 20 || n === 10 || n <= 5) && n > 0) log('Dragon Realm closes in ' + n + 's', '#ffb36a'); if (DRAGON_EXIT <= 0) { dragonRealmLeave(); return; } }
    var t = performance.now() / 1000; for (var i = 0; i < DRAGON_FLAMES.length; i++) { var f = DRAGON_FLAMES[i]; f.g.scale.set(1 + 0.12 * Math.sin(t * 7 + f.ph), 0.85 + 0.3 * Math.sin(t * 9 + f.ph * 2), 1 + 0.12 * Math.cos(t * 6 + f.ph)); } } });
