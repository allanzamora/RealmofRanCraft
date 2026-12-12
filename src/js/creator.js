/* creator.js - WORLD BOSS "THE CREATOR" (robot-pet / AI themed raid boss).
   Event: Sun, Wed, Thu, Fri 8:00-8:30 PM PH time (server/pvp_server.js keeps the clock). Max 50 players per map - the server opens a new map (instance) when one is full.
   Every map has its own Creator (HP 10,000,000,000 - Def 3000 - Damage 90,000) shared by all players of that map: I send the damage I deal, the server keeps the HP and tells everybody.
   Phases: 90% 2 Bad Santa, 70% 5 Bad Santa, 50% 2 Dark Swordman, 30% 4 Dark Swordman, 10% 2 The Game Master (summons drop nothing, give no EXP).
   Kill it in 30 minutes: everybody who hit it gets 2 White Angel Fragments; time runs out: 1 fragment. One entry per player per event day. */
var CRE_HIT_CAP = 10000000;      // max damage one hit can do to The Creator
var CRE = { on: false, endAt: 0, hp: 1e10, max: 1e10, inst: 0, n: 0, top: [], pend: 0, mine: 0, sendT: 0, dead: false, over: false, blocked: false, leaveAt: 0, asked: false, prev: 'starter', boss: null, hpShown: -1 };
var CRE_MIN_LVL = 50, CRE_SPAWN_Z = 46;
E('creator', 'The Creator', 150, 'b', 1, W('staff', 0x35e0ff, true), { skin: 0xb8c2cc, shirt: 0x56606c, pants: 0x56606c, hair: null, bald: true, eye: 0x35e0ff, eyeGlow: true }, { boss: true });
(function () {
  var T = ENEMY_TYPES.creator;
  T.hp = 1e10; T.atk = 90000; T.def = 3000; T.speed = 0; T.aggro = 90; T.range = 13; T.cd = 2.4; T.xp = 0; T.gold = [0, 0]; T.cre = true; T.creator = true;
  T.skills = ['slam', 'gifts', 'nova']; T.skMul = 0.5; T.skillNames = { slam: 'Overclock Slam!', gifts: 'Drone Strike!', nova: 'System Shock!' }; T.novaColor = 0x35e0ff;
})();

/* ---------- the model: a giant Mini Robot (silver body, dark plates, cyan visor, antenna, jet, orbiting drones) ---------- */
function attachCreator(c) {
  var g = new THREE.Group(), sil = stdMat(0xb8c2cc, { roughness: 0.35, metalness: 0.7 }), dk = stdMat(0x56606c, { roughness: 0.5, metalness: 0.6 }), dk2 = stdMat(0x2a3038, { roughness: 0.6, metalness: 0.5 }),
    cy = new THREE.MeshBasicMaterial({ color: 0x35e0ff }), glow = new THREE.MeshBasicMaterial({ color: 0x35e0ff, transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide }), red = new THREE.MeshBasicMaterial({ color: 0xff3a5a });
  function bx(w, h, d, mat, x, y, z, par) { var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; (par || g).add(m); return m; }
  var body = new THREE.Group(); body.position.y = 6.4; g.add(body);
  bx(4.6, 4.2, 4.2, sil, 0, 0, 0, body); bx(5.2, 0.9, 4.8, dk, 0, 0.1, 0, body); bx(4.0, 0.5, 3.8, dk2, 0, -2.3, 0, body); bx(3.6, 0.5, 3.4, dk2, 0, 2.3, 0, body);
  var visor = bx(3.4, 1.5, 0.3, cy, 0, 0.9, 2.2, body); bx(3.8, 1.9, 0.2, dk2, 0, 0.9, 2.1, body);
  var eyeL = bx(0.5, 0.5, 0.15, red, -0.9, 0.9, 2.4, body), eyeR = bx(0.5, 0.5, 0.15, red, 0.9, 0.9, 2.4, body);
  var core = bx(1.4, 1.4, 0.3, cy, 0, -1.0, 2.15, body); bx(1.9, 1.9, 0.15, dk2, 0, -1.0, 2.08, body);
  bx(0.35, 2.6, 0.35, dk, 0, 3.7, 0, body); var ball = bx(0.95, 0.95, 0.95, cy, 0, 5.2, 0, body), ballGlow = new THREE.Mesh(new THREE.SphereGeometry(1.5, 10, 8), glow); ballGlow.position.set(0, 5.2, 0); body.add(ballGlow);
  [-1, 1].forEach(function (s) { bx(0.9, 0.9, 3.0, dk, s * 2.7, 1.2, -0.4, body); bx(0.5, 2.0, 0.5, dk, s * 1.6, 3.4, -1.2, body); });         // back antennas / vents
  var arms = []; [-1, 1].forEach(function (s) {
    var a = new THREE.Group(); a.position.set(s * 3.5, 0.6, 0); body.add(a);
    bx(1.1, 3.4, 1.1, dk, 0, -1.7, 0, a); bx(1.9, 1.9, 1.9, sil, 0, -3.8, 0, a); bx(1.0, 1.0, 0.4, cy, 0, -3.8, 1.0, a); arms.push({ g: a, s: s });
  });
  var jet = new THREE.Mesh(new THREE.ConeGeometry(1.7, 2.8, 12), glow); jet.rotation.x = Math.PI; jet.position.set(0, -4.5, 0); body.add(jet);
  var jet2 = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.0, 10), cy); jet2.rotation.x = Math.PI; jet2.position.set(0, -4.0, 0); body.add(jet2);
  var ring = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.14, 6, 40), cy); ring.rotation.x = Math.PI / 2; ring.position.y = 0.1; body.add(ring);
  var drones = []; for (var i = 0; i < 4; i++) { var d = new THREE.Group(); bx(1.1, 1.1, 1.1, sil, 0, 0, 0, d); bx(1.2, 0.3, 0.3, dk, 0, 0, 0, d); bx(0.5, 0.2, 0.1, cy, 0, 0.1, 0.56, d); g.add(d); drones.push(d); }
  var shadow = new THREE.Mesh(new THREE.CircleGeometry(4.6, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.06; g.add(shadow);
  c.g.add(g); c.creator = { g: g, body: body, arms: arms, ring: ring, drones: drones, core: core, jet: jet, jet2: jet2, visor: visor, ball: ballGlow, eyes: [eyeL, eyeR] };
  c.rig.body.visible = false; c.tag.spr.position.y = 12.6;
  g.traverse(function (o) { if (o.material && o.material.emissive) c.mats.push(o.material); });
}
function animCreator(c, dt, spd) {
  var m = c.creator, t = performance.now() / 1000, k = 0, dead = !!(c.anim && c.anim.type === 'death');
  if (c.anim && c.anim.type === 'attack') k = Math.sin(Math.min(1, c.anim.t / c.anim.dur) * Math.PI);
  m.body.position.y = 6.4 + Math.sin(t * 1.4) * 0.35 - k * 0.6;
  m.body.rotation.x = k * 0.25;
  m.arms.forEach(function (a) { a.g.rotation.x = -k * 1.7 + Math.sin(t * 1.7 + a.s) * 0.08; a.g.rotation.z = a.s * (0.08 + k * 0.5); });
  m.ring.rotation.z += dt * 0.9; m.ring.scale.setScalar(1 + k * 0.25);
  m.drones.forEach(function (d, i) { var a = t * 0.9 + i * Math.PI / 2, r = 7.2 + k; d.position.set(Math.cos(a) * r, 6.8 + Math.sin(t * 2 + i) * 0.9, Math.sin(a) * r); d.rotation.y = -a; });
  var pulse = 0.8 + 0.25 * Math.sin(t * 8) + k * 0.5; m.core.scale.set(pulse, pulse, 1); m.ball.scale.setScalar(0.9 + 0.2 * Math.sin(t * 5)); m.jet.scale.set(1, 0.85 + 0.2 * Math.sin(t * 20), 1); m.jet2.scale.set(1, 0.8 + 0.3 * Math.sin(t * 27 + 1), 1);
  if (dead) { var d0 = Math.min(1, c.anim.t / c.anim.dur); m.g.position.y = -d0 * 3.6; m.g.rotation.z = d0 * 0.5; m.jet.visible = false; m.jet2.visible = false; m.visor.visible = Math.random() < 0.5 * (1 - d0); m.drones.forEach(function (d) { d.position.y = Math.max(0.5, d.position.y - d0 * 6); }); }
  else { m.g.position.y = 0; m.g.rotation.z = 0; m.jet.visible = true; m.jet2.visible = true; m.visor.visible = true; }
}

/* ---------- the map: a dark cyber arena (visual only - no obstacles) ---------- */
var CRE_PYL = [];
MAPS.push({ id: 'crboss', name: 'The Creator\'s Core', min: CRE_MIN_LVL, cre: true, boss: true, noNPC: true, noCamp: true, noAI: true, hub: false, R: 60, safeR: 0, tier: 9, portalAt: [0, 56], enemies: ['creator'],
  theme: { sky: 0x050d18, fog: [40, 160], hemi: [0x7fd8ff, 0x0a1622, 0.9], sun: 0x6fd0ff, ground: '#0b1a26', speck: ['#12303f', '#0a2230', '#18465a'], mount: 0x08141e, cloud: 0x16304a },
  build: function (g, m) {
    CRE_PYL.length = 0;
    var cm = new THREE.MeshBasicMaterial({ color: 0x35e0ff, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false });
    [[m.R - 4.5, m.R - 1.2], [30, 30.5], [14, 14.5], [46, 46.4]].forEach(function (r) { var ring = new THREE.Mesh(new THREE.RingGeometry(r[0], r[1], 72), cm); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05; g.add(ring); });
    for (var i = 0; i < 12; i++) {                       // data pylons around the edge
      var a = i / 12 * TAU, p = new THREE.Group(), base = new THREE.Mesh(new THREE.BoxGeometry(1.6, 3.4, 1.6), new THREE.MeshStandardMaterial({ color: 0x2a3038, roughness: 0.5, metalness: 0.6 })), tip = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), new THREE.MeshBasicMaterial({ color: 0x35e0ff }));
      base.position.y = 1.7; tip.position.y = 3.9; p.add(base); p.add(tip); p.position.set(Math.cos(a) * (m.R - 3), 0, Math.sin(a) * (m.R - 3)); g.add(p); CRE_PYL.push({ g: tip, ph: i * 0.9 });
    }
  },
  tick: function (dt) { var t = performance.now() / 1000; for (var i = 0; i < CRE_PYL.length; i++) { var s = 0.8 + 0.5 * Math.abs(Math.sin(t * 2 + CRE_PYL[i].ph)); CRE_PYL[i].g.scale.set(s, s, s); } } });

/* ---------- boss + summons ---------- */
function creSpawnBoss(m) {
  var e = makeEnemy('creator', 0, 0, true); delete e.sid;                    // not synced like normal mobs: the server keeps its HP
  e.pos.set(0, 0, 0); e.spawn.set(0, 0, 0); e.wx = 0; e.wz = 0; e.creB = true; e.cre = 1; e.c.g.rotation.y = 0; e.hp = e.maxHp = ENEMY_TYPES.creator.hp;
  CRE.boss = e; CRE.hpShown = -1;
}
var CRE_PHASES = { '90': ['santa', 2, 'Bad Santa'], '70': ['santa', 5, 'Bad Santa'], '50': ['darksword', 2, 'Dark Swordman'], '30': ['darksword', 4, 'Dark Swordman'], '10': ['gamemaster', 2, 'The Game Master'] };
function creSummon(k) {
  var sp = CRE_PHASES[k]; if (!sp || !(curMap && curMap.cre) || !CRE.boss || CRE.boss.state === 'dead') return;
  showBanner('THE CREATOR', 'Summons ' + sp[1] + ' ' + sp[2] + '!'); log('🤖 The Creator is at ' + k + '% HP and summons ' + sp[1] + ' ' + sp[2] + '! (they drop nothing)', '#7fe8ff'); sfx('quake');
  for (var i = 0; i < sp[1]; i++) {
    var e = makeEnemy(sp[0], 10, 17, false); e.cre = 2; e.noDrop = true; e.spawn.copy(e.pos); e.wx = e.pos.x; e.wz = e.pos.z; e.state = 'chase'; e.c.g.visible = true;
    ringFx(e.pos.x, e.pos.z, 3, 0x35e0ff, 0.8); pillarFx(e.pos.x, e.pos.z, 0x35e0ff);
  }
}

/* ---------- gate, arrive, leave ---------- */
function creLeft() { return CRE.on ? Math.max(0, (CRE.endAt - performance.now()) / 1000) : 0; }
function creGate() {
  if (!CRE.on) { log('The World Boss is not open. It opens every Sun, Wed, Thu and Fri at 8:00 PM (PH time) for 30 minutes.', '#ff9a9a'); return false; }
  if (CRE.blocked) { log('You already took part in today\'s World Boss. One entry per player.', '#ff9a9a'); return false; }
  if (curMap && !curMap.cre) CRE.prev = curMap.id; return true;
}
function creJoin() { closeGwPop(); if (curMap && curMap.cre) return; travelTo('crboss'); }
function creArrive() {
  CRE.mine = 0; CRE.pend = 0; CRE.dead = false; CRE.over = false; CRE.leaveAt = 0; CRE.top = []; CRE.n = 0; CRE.inst = 0; CRE.hp = CRE.max;
  P.pos.set(0, 0, CRE_SPAWN_Z); P.c.g.rotation.y = Math.PI; P.invuln = 3;
  log('🤖 WORLD BOSS! Defeat The Creator together with up to 50 players in 30 minutes. Everyone who hits it is rewarded.', '#7fe8ff');
}
function creStartLeave() { if (!CRE.leaveAt) CRE.leaveAt = performance.now() + 20000; }
function creLeave() { if (!curMap || !curMap.cre) return; var to = (CRE.prev && CRE.prev !== 'crboss') ? CRE.prev : 'starter'; mapLoading(mapById(to).name, function () { loadMap(to); }); }
function creBig(n) { n = Math.max(0, n); return n >= 1e9 ? (n / 1e9).toFixed(2) + 'B' : n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'K' : String(Math.round(n)); }

/* ---------- per frame: HUD, damage reports, HP of my boss copy ---------- */
function creUpdate(dt) {
  var e = $('cre-hud'), g0 = document.getElementById('gw-hud'); if (g0) g0.style.display = 'none';      // the status box lives in the left tab group (Quest | Party | World Boss) so it no longer covers the boss
  var pct = CRE.max > 0 ? Math.max(0, CRE.hp - CRE.pend) / CRE.max * 100 : 0;
  var txt = '🤖 THE CREATOR  ' + (CRE.over ? 'ENDED' : gwFmt(creLeft())) + '<br>HP <b>' + creBig(Math.max(0, CRE.hp - CRE.pend)) + ' / ' + creBig(CRE.max) + '</b> (' + pct.toFixed(1) + '%)<br>Map ' + (CRE.inst || '?') + ' · ' + CRE.n + ' players<br>My damage: <b>' + creBig(CRE.mine) + '</b>';
  if (CRE.top && CRE.top.length) txt += '<br><span class="gw-cap">' + CRE.top.map(function (t, i) { return (i + 1) + '. ' + t[0] + ' ' + creBig(t[1]); }).join('<br>') + '</span>';
  if (CRE.leaveAt) txt += '<br><span class="gw-cap">Returning in ' + Math.max(0, Math.ceil((CRE.leaveAt - performance.now()) / 1000)) + ' s</span>';
  if (e.dataset.t !== txt) { e.dataset.t = txt; e.innerHTML = txt; }
  var b = CRE.boss;
  if (b && b.state !== 'dead' && !CRE.dead) { var shown = Math.max(1, CRE.hp - CRE.pend); if (Math.abs(shown - CRE.hpShown) > 1) { CRE.hpShown = shown; b.hp = shown; b.c.tag.draw(Math.max(0, shown / b.maxHp)); } else b.hp = shown; }
  CRE.sendT -= dt;
  if (CRE.sendT <= 0) { CRE.sendT = 0.25; if (CRE.pend > 0 && !CRE.over && !CRE.dead) { var d = Math.round(CRE.pend); CRE.hp = Math.max(0, CRE.hp - d); CRE.mine += d; CRE.pend = 0; pvpSend({ t: 'crd', d: d }); } }
  if (CRE.leaveAt && performance.now() >= CRE.leaveAt) { CRE.leaveAt = 0; closeGwPop(); creLeave(); }
}
function creBossDown(top) {
  if (CRE.dead) return; CRE.dead = true; CRE.pend = 0; if (top) CRE.top = top;
  if (CRE.boss && CRE.boss.state !== 'dead') { CRE.boss.hp = 0; killEnemy(CRE.boss); }
  enemies.forEach(function (e) { if (e.cre === 2 && e.state !== 'dead') { e.hp = 0; killEnemy(e); } });
  if (curMap && curMap.cre) { creStartLeave(); gwPopup('THE CREATOR HAS FALLEN!', ['Your map defeated The Creator!', CRE.mine > 0 ? 'Reward: 2 White Angel Fragments (you hit it for ' + creBig(CRE.mine) + ').' : 'You did not damage the boss, so there is no reward.', 'You will be sent back in 20 seconds.'], null, 'go'); }
}

/* ---------- messages from the server ---------- */
function creOnMsg(m) {
  switch (m.t) {
    case 'cri': CRE.on = !!m.on; CRE.endAt = performance.now() + (m.left | 0); if (!CRE.on) CRE.blocked = false; return true;
    case 'crn': {
      var left = (m.left | 0) / 1000;
      if (m.k === '10' || m.k === '5') { gwPopup('WORLD BOSS', ['The Creator arrives in ' + m.k + ' minutes!', 'Every Sun, Wed, Thu, Fri 8:00 PM - 8:30 PM (PH time).', 'Defeat it together: 2 White Angel Fragments. Time runs out: 1 fragment (only if you hit it).'], creJoin); log('🤖 World Boss opens in ' + m.k + ' minutes.', '#7fe8ff'); }
      else { sysChat('cr', 'World Boss is now start click join or Map > Boss > The Creators Core Level 50+ can enter.'); CRE.on = true; CRE.blocked = false; CRE.endAt = performance.now() + left * 1000; if (!(curMap && curMap.cre)) { gwPopup('THE CREATOR HAS ARRIVED!', ['Defeat the World Boss in ' + gwFmt(left) + '.', 'Max 50 players per map - a new map opens when it is full.', 'One entry per player.'], creJoin, 'go'); log('🤖 World Boss is open! Tap JOIN EVENT.', '#7fe8ff'); } }
      return true;
    }
    case 'crs':
      if (!(curMap && curMap.cre)) return true;
      CRE.hp = +m.hp || 0; CRE.max = +m.max || CRE.max; CRE.inst = m.inst | 0; CRE.n = m.n | 0; CRE.top = m.top || CRE.top; CRE.endAt = performance.now() + (m.left | 0); CRE.on = true;
      if (m.dead) creBossDown(m.top); return true;
    case 'crph': creSummon(m.k); return true;
    case 'crk': creBossDown(m.top); return true;
    case 'cre':
      CRE.on = false; CRE.over = true; CRE.blocked = true;
      if (curMap && curMap.cre && !CRE.dead) { creStartLeave(); gwPopup('WORLD BOSS OVER', ['Time is up - The Creator survived.', CRE.mine > 0 ? 'You hit it for ' + creBig(CRE.mine) + '. Reward: 1 White Angel Fragment.' : 'You did not damage the boss, so there is no reward.', 'You will be sent back in 20 seconds.']); }
      return true;
    case 'crno': log('🤖 ' + m.msg, '#ff9a9a'); if (/already took part/.test(m.msg || '')) CRE.blocked = true; if (curMap && curMap.cre) creLeave(); return true;
    case 'crpk': if (!CRE.asked) { CRE.asked = true; setTimeout(function () { CRE.asked = false; }, 3000); pvpSend({ t: 'crcl' }); } return true;
    case 'crr': {
      var w = m.w | 0; if (w <= 0) return true;
      giveItem('white_angel_fragment', w); saveGame();
      successPopup({ title: 'World Boss Reward', name: 'White Angel Fragment x' + w, desc: w >= 2 ? 'Your map defeated The Creator! Added to your bag.' : 'Thanks for fighting The Creator. Added to your bag.', icon: ITEMS.white_angel_fragment.icon, emoji: '🪽', itemId: 'white_angel_fragment' });
      return true;
    }
  }
  return false;
}
