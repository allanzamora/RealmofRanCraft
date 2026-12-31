/* enemy_ai.js - per-map enemy spawning (radial level bands), enemy AI, bots + chat */
/* ---- shared mobs: every player in a map room sees the same mobs (same spawn layout; a kill is shown to everyone) ---- */
var SIDN = {}, SPAWNING = false, SEEDMAP = '';
function MOBQ() { return 1; }   // Low / Medium / High graphics all spawn the same number of mobs (only visuals differ)
function seedRng(str) { var hh = 1779033703 ^ str.length, i; for (i = 0; i < str.length; i++) { hh = Math.imul(hh ^ str.charCodeAt(i), 3432918353); hh = hh << 13 | hh >>> 19; } var a = hh >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function spawnEnemies(m) { SIDN = {}; SEEDMAP = String(m.real ? rwRoom() : m.id); SPAWNING = true; var rm = Math.random; Math.random = seedRng(SEEDMAP); try { spawnEnemies0(m); } finally { Math.random = rm; SPAWNING = false; }
  if (TERR.on) enemies.forEach(function (e) { if (!e.spawn.y && !e.world) { var ty = terrY(e.spawn.x, e.spawn.z); e.spawn.y = ty; e.pos.y = ty; } }); }
/* ---- shared mob state: whoever aggroes a mob first is its OWNER (runs the AI); everyone else sees a ghost that copies the owner's position/HP,
   and their hits are sent to the owner (event 'md'). The owner gets the kill rewards; players who hit it get their own reward when the kill arrives (mobContribReward). ---- */
function mobNet() { return PVP.on && !PVP.hidden && PVP.ws && PVP.ws.readyState === 1 && PVP.ver >= 3; }
var SIDC = { m: '', n: -1, k: {} };
function mobBySid(sid) {
  if (SIDC.m !== (curMap && curMap.id) || SIDC.n !== enemies.length || SIDC.f !== enemies[0]) { SIDC.k = {}; enemies.forEach(function (e) { if (e.sid) SIDC.k[e.sid] = e; }); SIDC.m = curMap && curMap.id; SIDC.n = enemies.length; SIDC.f = enemies[0]; }
  return SIDC.k[sid] || null;
}
var msT = 0;
function mobSyncTick(dt) {
  msT += dt; if (msT < 0.2) return; msT = 0;
  if (!mobNet()) return;
  var a = [], i, e;
  for (i = 0; i < enemies.length; i++) {
    e = enemies[i]; if (!e.sid || e.edge || (e.world && !e.slayer) || e.moba || e.rOwn) continue;
    if (e.state === 'chase' || e.state === 'attack') { if (a.length < 50) a.push([e.sid, +e.pos.x.toFixed(2), +e.pos.z.toFixed(2), +e.c.g.rotation.y.toFixed(2), Math.round(e.hp), e.state === 'attack' ? 2 : 1, +e.pos.y.toFixed(2)]); e.snt = true; }
    else if (e.snt) { e.snt = false; if (e.state !== 'dead') pvpSend({ t: 'mr', s: e.sid, x: +e.pos.x.toFixed(2), z: +e.pos.z.toFixed(2) }); }
  }
  if (a.length) pvpSend({ t: 'ms', a: a });
}
function mobSyncIn(m) {
  var now = performance.now(), i;
  if (m.t === 'ms') (m.a || []).forEach(function (r) {
    var e = mobBySid(r[0]); if (!e || e.state === 'dead') return;
    if (!e.rOwn && (e.state === 'chase' || e.state === 'attack') && PVP.id < m.f) return;      // both aggroed it at once: the lower player id keeps it
    e.rOwn = m.f; e.rUntil = now + 900; e.rx = r[1]; e.rz = r[2]; e.rrot = r[3]; e.rhp = r[4]; e.rst = r[5]; e.rY = r[6] || 0; e.snt = false;
    if (e.state === 'idle' || e.state === 'return') e.state = 'chase';
  });
  else if (m.t === 'mr') { var e2 = mobBySid(m.s); if (e2 && e2.rOwn === m.f && e2.state !== 'dead') { e2.rOwn = 0; e2.pos.x = m.x; e2.pos.z = m.z; e2.state = 'return'; } }
  else if (m.t === 'mh') {          // a mob owned by another player is attacking ME (I was the nearest): take the hit
    var e4 = mobBySid(m.s); if (!e4 || e4.state === 'dead' || e4.rOwn !== m.f) return;
    if (Math.hypot(e4.pos.x - P.pos.x, e4.pos.z - P.pos.z) > e4.T.range + 6 || performance.now() - (e4.mhT || 0) < Math.max(250, (e4.T.cd || 1.5) * 500)) return;
    e4.mhT = performance.now(); damagePlayer(e4);
  }
  else if (m.t === 'md') {          // another player hit a mob that I own
    var e3 = mobBySid(m.s); if (!e3 || e3.state === 'dead' || e3.rOwn) return;
    e3.hp -= m.d; e3.c.flash = 0.12; e3.c.hitT = 0.2; e3.c.tag.draw(Math.max(0, e3.hp / e3.maxHp));
    if (distP(e3.pos) < 42) spawnText(String(Math.round(m.d)), e3.pos, 'fl dmg', 2.1 * e3.T.scale);
    (e3.contrib || (e3.contrib = {}))[m.f] = gameTime;
    if (e3.state === 'idle' || e3.state === 'return') e3.state = 'chase';
    if (e3.hp <= 0) { e3.remoteKill = !(e3.myHitT && gameTime - e3.myHitT < 25); killEnemy(e3, null); }
  }
}
function mobContribList(e) { var o = []; if (e.contrib) for (var k in e.contrib) if (gameTime - e.contrib[k] < 25) o.push(k | 0); return o; }
function mobContribReward(e) {      // I hit a mob that someone else owned and it died: I get my own EXP, gold and drops
  if (e.gdef) { gdPayKill(e); return; }
  if (typeof inParty === 'function' && inParty()) return;        // party members already get the owner's shared EXP + loot
  achCount(e);
  var xp = xpFor(e.T); if (xp > 0) { xp = Math.round(xp * (1 + (costumeSum('exp') + gearSum('exp') + vipExpPct()) / 100)); spawnText('+' + xp + ' XP', P.pos, 'xp', 2.4); gainXp(xp); }
  dropGold(e.pos, randInt(e.T.gold[0], e.T.gold[1])); rollDrops(e).forEach(function (id) { dropItem(e.pos, id); });
  if (e.T.boss) log(e.T.name + ' has fallen! (you helped)', '#ff9a3a');
}
function mobGhost(e, dt, d) {         // a mob owned by another player: copy their position / HP / state instead of running my own AI
  var now = performance.now();
  if (now > e.rUntil) { e.rOwn = 0; if (e.state === 'chase' || e.state === 'attack') e.state = 'return'; return false; }
  var c = e.c, pos = e.pos, k = Math.min(1, dt * 10), ox = pos.x, oz = pos.z;
  pos.x += (e.rx - pos.x) * k; pos.z += (e.rz - pos.z) * k; pos.y += (e.rY - pos.y) * k;
  var spd = Math.hypot(pos.x - ox, pos.z - oz) / Math.max(dt, 1e-3);
  var da = ((e.rrot - c.g.rotation.y + Math.PI * 3) % TAU) - Math.PI; c.g.rotation.y += da * k;
  e.state = e.rst === 2 ? 'attack' : 'chase';
  e.gAt = (e.gAt || 0) - dt; if (e.rst === 2 && !c.anim && e.gAt <= 0) { startAnim(c, 'attack', 0.9); e.gAt = e.T.cd || 1.5; }
  if (e.hp !== e.rhp) { e.hp = e.rhp; c.tag.draw(Math.max(0, e.hp / e.maxHp)); }
  var vis = d < GQ().vis; c.g.visible = vis; c.tag.spr.visible = d < 26 || P.target === e;
  if (vis && mobLod(e, d, vis)) animateChar(c, dt * (e.T.animSpd || 1), spd);
  return true;
}
/* ---------- mob LOD: a normal mob far from you is drawn as ONE tinted box and its rig is not animated (saves draw calls + CPU) ---------- */
var MOB_LOD = false;       // off: the box stand-ins looked wrong when they swapped
var MOB_LOD_MAT = {}, MOB_LOD_GEO = null;
function mobLodSet(e, tier) {
  if ((e.lodT | 0) === tier) return; var c = e.c; e.lodT = tier;
  if (tier === 1) {
    if (!MOB_LOD_GEO) MOB_LOD_GEO = new THREE.BoxGeometry(0.7, 1.7, 0.5);
    var lk = e.T.look || {}, col = lk.shirt != null ? lk.shirt : (lk.skin != null ? lk.skin : 0x888888), key = String(col);
    if (!MOB_LOD_MAT[key]) MOB_LOD_MAT[key] = new THREE.MeshLambertMaterial({ color: col });
    if (!c.lodP) { c.lodP = new THREE.Mesh(MOB_LOD_GEO, MOB_LOD_MAT[key]); c.lodP.position.y = 0.85; c.lodP.userData.lodProxy = true; c.g.add(c.lodP); }
    c.lodHid = []; c.g.children.forEach(function (ch) { if (ch === c.lodP || ch === (c.tag && c.tag.spr) || !ch.visible) return; ch.visible = false; c.lodHid.push(ch); });
    c.lodP.visible = true;
  } else {
    (c.lodHid || []).forEach(function (ch) { ch.visible = true; }); c.lodHid = null; if (c.lodP) c.lodP.visible = false;
  }
}
function mobLod(e, d, vis) {        // returns true when the full rig should animate
  var want = (MOB_LOD && vis && S.gfx !== 'low' && !e.T.boss && !(e.T.range > 12) && !e.world && !e.slayer && !e.T.slayer && e.state !== 'dead' && P.target !== e && d > (e.lodT === 1 ? 60 : 72)) ? 1 : 0;
  mobLodSet(e, want); return want === 0;
}
function mobSyncKill(e) {
  if (e.slayer && e.slN) { if (PVP.on && PVP.ws && PVP.ws.readyState === 1 && curMap) pvpSend({ t: 'slk', map: curMap.id, n: e.slN, c: mobContribList(e) }); return; }
  if (!e.sid || e.edge || e.world || e.moba || !PVP.on || PVP.hidden || !PVP.ws || PVP.ws.readyState !== 1 || !(PVP.ver >= 3)) return;
  var rt = Math.round((RESPAWN_TIME[0] + RESPAWN_TIME[1]) / 2 * (e.T.boss ? 6 : 1)); if (e.gdef) rt = 900; e.fixedResp = rt; pvpSend({ t: 'mk', s: e.sid, rt: rt, c: mobContribList(e) });
}
function mobSyncApply(sid, secs, late, m_c) {
  for (var i = 0; i < enemies.length; i++) {
    var e = enemies[i]; if (e.sid !== sid || e.state === 'dead') continue;
    if (!late && m_c && m_c.indexOf(PVP.id) >= 0 && e.myHitT && gameTime - e.myHitT < 25) mobContribReward(e);
    e.rOwn = 0; e.state = 'dead'; e.hp = 0; e.target = null; if (P.target === e) P.target = null;
    if (late) { e.deadT = BODY_T + 0.1; e.c.g.visible = false; e.c.tag.spr.visible = false; e.respawnT = secs; }
    else { e.deadT = 0; e.fixedResp = secs; startDeath(e.c, e.pos); e.c.tag.spr.visible = false; }
    return;
  }
}
function spawnEnemies0(m) {
  if (m.arena || m.starter || m.gw) return;
  if (m.campus) return;
  if (m.ghall) { if (typeof ghDummies === 'function') ghDummies(m); return; }
  if (CUR_EDIT && CUR_EDIT.spawns) {          // Map Editor: exact mob positions
    CUR_EDIT.spawns.forEach(function (s) { if (!ENEMY_TYPES[s[0]]) return; var e = makeEnemy(s[0], 5, 5, !!ENEMY_TYPES[s[0]].boss); e.pos.set(s[1], s[3] || 0, s[2]); e.spawn.set(s[1], s[3] || 0, s[2]); e.wx = s[1]; e.wz = s[2]; e.ed = 1; });
    return;
  }
  if (m.noMobs) return;
  if (m.dcap) return;                                      // Dungeon Raid spawns its own boss per floor
  if (m.cre) { creSpawnBoss(m); return; }                  // World Boss: just The Creator
  if (m.oneBoss) { var ob = makeEnemy(m.enemies[0], 20, 20, true); ob.c.g.rotation.y = 0; return; }      // Dragon Realm: just the one boss
  if (m.prison) {               // Prison: 4 cell rooms (one per quadrant), 7-8 mobs each, none near the central yard
    var quads = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
    m.perRoom.forEach(function (n, qi) {
      for (var k = 0; k < n; k++) {
        var pe = makeEnemy(m.enemies[0], 5, 5), x, z, t = 0;
        do { x = quads[qi][0] * rand(5, 26); z = quads[qi][1] * rand(5, 26); } while (Math.hypot(x, z) < 14 && ++t < 30);
        pe.pos.set(x, 0, z); pe.spawn.set(x, 0, z); pe.wx = x; pe.wz = z; pe.c.g.rotation.y = rand(0, TAU);
      }
    });
    return;
  }
  if (m.bossRoom) {              // Boss Room: every boss spread on rings around the centre
    var list = []; m.bossList.forEach(function (b) { for (var n0 = 0; n0 < b[1]; n0++) list.push(b[0]); });
    list.forEach(function (key, i) {
      var be = makeEnemy(key, 60, 60, true), ang = i / list.length * TAU + 0.4, rr = (i % 2 ? 62 : 100);
      be.pos.set(Math.cos(ang) * rr, 0, Math.sin(ang) * rr); be.spawn.copy(be.pos); be.wx = be.pos.x; be.wz = be.pos.z; be.c.g.rotation.y = rand(0, TAU);
    });
    return;
  }
  if (m.bossR) {
    makeEnemy(m.enemies[0], m.bossR, m.bossR, true);
    if (m.mobs) m.mobs.forEach(function (key) {              // mobs surround the boss area (never on the dais)
      for (var q = 0; q < 20; q++) {
        var me = makeEnemy(key, m.safeR + 8, m.R - 8);
        for (var tr = 0; tr < 14 && Math.hypot(me.pos.x, me.pos.z + m.bossR) < 32; tr++) {
          var aa = Math.random() * TAU, rr = rand(m.safeR + 8, m.R - 8); me.pos.set(Math.cos(aa) * rr, 0, Math.sin(aa) * rr); me.spawn.copy(me.pos); me.wx = me.pos.x; me.wz = me.pos.z;
        }
      }
    });
    return;
  }
  var regular = m.noBoss ? m.enemies.slice() : m.enemies.slice(0, m.enemies.length - 1), bossKey = m.noBoss ? null : m.enemies[m.enemies.length - 1];
  var r0 = m.safeR + 2, r1 = m.R - 3, n = regular.length, step = (r1 - r0) / n;
  regular.forEach(function (key, i) {           // main bands (area-weighted so big outer bands do not look empty)
    var lo = r0 + i * step, hi = lo + step, cnt = Math.round(ENEMIES_PER_TYPE * MOBQ() * (0.7 + 0.6 * (i + 0.5) / n));
    for (var k = 0; k < cnt; k++) makeEnemy(key, lo, hi);
  });
  for (var q = 0; q < 2; q++) {                 // extra mobs: centre (weakest types) and edge (strongest types)
    for (var k2 = 0, c9 = Math.max(2, Math.round(9 * MOBQ())); k2 < c9; k2++) makeEnemy(regular[q], m.safeR + 2, m.safeR + 16);
    for (var k3 = 0, c9b = Math.max(2, Math.round(9 * MOBQ())); k3 < c9b; k3++) makeEnemy(regular[n - 1 - q], m.R - 14, m.R - 3);
  }
  if (bossKey) makeEnemy(bossKey, r1 - 4, r1 - 4, true);
  var mid0 = Math.max(r0, m.R * 0.35), mid1 = m.R * 0.65;      // extra mobs in the middle of the map (all types mixed)
  regular.forEach(function (key) { for (var q = 0, c6 = Math.max(2, Math.round(6 * MOBQ())); q < c6; q++) makeEnemy(key, mid0, mid1); });
  var top = mapTopLvl(m);
  if (!m.noEdge) EDGE_TYPES.forEach(function (k, i) {          // edge elites: levels capped to this map's top level; dormant until the player reaches the edge
    var ek = edgeType(k, Math.max(1, top - (2 - i) * 2));
    for (var q2 = 0, ce = Math.max(3, Math.round(EDGE_PER_TYPE * MOBQ())); q2 < ce; q2++) { var ee = makeEnemy(ek, m.R - 20, m.R - 3); ee.edge = true; edgeSleep(ee, rand(1, 4)); }
  });
}
function edgeSleep(e, delay) { e.state = 'dead'; e.deadT = 3; e.c.g.visible = false; e.c.tag.spr.visible = false; e.respawnT = delay; e.target = null; }
var edgeWas = false;
function makeEnemy(key, rLo, rHi, boss) {          // while a map spawns, each mob gets its own seeded position (same on every device)
  if (!SPAWNING) return makeEnemy0(key, rLo, rHi, boss);
  SIDN[key] = (SIDN[key] || 0) + 1; var sid = key + '#' + SIDN[key], outer = Math.random, e;
  Math.random = seedRng(SEEDMAP + sid);
  try { e = makeEnemy0(key, rLo, rHi, boss); } finally { Math.random = outer; }
  e.sid = sid; return e;
}
function makeEnemy0(key, rLo, rHi, boss) {
  var T = ENEMY_TYPES[key];
  var c = newChar(Object.assign({ scale: T.scale }, T.look), T.name, T.lvl, T.boss ? '#ff8a3a' : '#ff9a9a', true, T.weapon);
  if (T.croc) attachCroc(c);
  if (T.box) attachBox(c);
  if (T.dragon) attachDragon(c);
  if (T.creator) attachCreator(c);
  if (T.beast) attachBeast(c, T.beast);
  if (T.parts && typeof mobApplyParts === 'function') mobApplyParts(c, T);      // shapes made in the Mobs Editor
  if (T.eq) { pvpDress(Object.assign({ scale: T.scale }, T.look), T.eq, T.cw, function () { applyEquipVisuals(c); c.shOn = null; }); c.sheath = false; }      // slayers wear real player gear
  var a = boss ? Math.PI * 1.5 : Math.random() * TAU, r = rLo + Math.random() * (rHi - rLo);
  var x = Math.cos(a) * r, z = Math.sin(a) * r;
  c.g.position.set(x, 0, z); c.g.rotation.y = rand(0, TAU);
  var e = { type: key, T: T, c: c, pos: c.g.position, spawn: new THREE.Vector3(x, 0, z), hp: T.hp, maxHp: T.hp, state: 'idle',
    wanderT: rand(0.5, 3), wx: x, wz: z, atkCd: rand(0, 1), hitDone: true, deadT: 0, respawnT: 0, stun: 0, slow: 0 };
  enemies.push(e); return e;
}

var noXpT = 0;
function refreshNoXpTags(dt) {                       // name turns white once a mob/boss gives no EXP to your level
  noXpT -= dt; if (noXpT > 0) return; noXpT = 1;
  for (var i = 0; i < enemies.length; i++) { var e = enemies[i]; if (e.moba || !e.c || !e.T) continue; var w = xpFor(e.T) <= 0; if (!!e.c.tagWhite !== w) { e.c.tagWhite = w; e.c.tag.draw(); } }
}
function updateEnemies(dt) {
  refreshNoXpTags(dt);
  var inSafe = inSafeZone();
  var edgeOn = !!(curMap && !curMap.starter && !curMap.arena && !curMap.bossR && !curMap.boss && !curMap.prison && !curMap.noEdge && Math.hypot(P.pos.x, P.pos.z) > curMap.R - EDGE_ACTIVE);
  if (edgeOn !== edgeWas) { edgeWas = edgeOn; if (edgeOn) { var tl = mapTopLvl(curMap); log('You reached the edge of the world... Edge Elites (Lv ' + Math.max(1, tl - 4) + '-' + tl + ') awaken!', '#d08aff'); sfx('level'); } }
  for (var i = 0; i < enemies.length; i++) {
    var e = enemies[i], T = e.T, c = e.c, pos = e.pos;
    if (e.moba) continue;
    var dMe = Math.hypot(P.pos.x - pos.x, P.pos.z - pos.z), spd = 0;
    /* nearest player is the target (me or a remote co-player), so the mob hits whoever is closest - like a server mob */
    var tx = P.pos.x, tz = P.pos.z, ty = P.pos.y, tdead = P.dead, tsafe = inSafe, tpeer = null;
    if (e.sid && PEERS.length && !PVP.fight && !e.rOwn && e.state !== 'dead' && mobNet()) {
      var bd = (!P.dead && !inSafe) ? dMe : 1e9, bp = null;
      for (var pi = 0; pi < PEERS.length; pi++) { var pr = PEERS[pi]; if (!(pr.hp > 0) || aiInSafe(pr) || Math.abs((pr.pos.y || 0) - pos.y) > 3) continue; var pd = Math.hypot(pr.pos.x - pos.x, pr.pos.z - pos.z); if (pd < bd - 0.5) { bd = pd; bp = pr; } }
      if (bp) { tpeer = bp; tx = bp.pos.x; tz = bp.pos.z; ty = bp.pos.y || 0; tdead = false; tsafe = false; }
    }
    var tpet = false;
    if (e.gdef && e.state !== 'dead' && typeof gpPetPos === 'function') { var pp = gpPetPos(); if (pp) { tpet = true; tpeer = null; tx = pp.x; tz = pp.z; ty = pp.y || 0; tdead = false; tsafe = false; } }      // Guild Defence: the invaders and the boss go for the Guild Pet first
    var dxp = tx - pos.x, dzp = tz - pos.z, d = Math.hypot(dxp, dzp);
    var tfl = Math.abs(ty - pos.y) <= 3;

    if (e.state === 'dead') {
      e.deadT += dt;
      if (e.lodT) mobLodSet(e, 0);
      if (c.g.visible) { c.mv = 0; animateChar(c, dt * (T.animSpd || 1), 0); }
      if ((e.world || e.cre || e.dcap || e.gdef) && e.deadT > BODY_T + 0.1) continue;   // world boss never respawns (removed by updateWorldBoss)
      if (e.deadT > BODY_T && c.g.visible) { c.g.visible = false; e.respawnT = (e.fixedResp != null) ? Math.max(0, e.fixedResp - BODY_T) : rand(RESPAWN_TIME[0], RESPAWN_TIME[1]) * (T.boss ? 6 : 1); e.fixedResp = null; }
      if (!c.g.visible) {
        e.respawnT -= dt;
        if (e.respawnT <= 0 && (!e.edge || edgeOn) && (e.sid && PVP.on && !PVP.hidden || Math.hypot(P.pos.x - e.spawn.x, P.pos.z - e.spawn.z) > 14)) {
          e.hp = e.maxHp; e.state = 'idle'; pos.copy(e.spawn); c.anim = null; c.g.visible = true; c.tag.spr.visible = true; c.tag.draw(1);
          c.rig.body.rotation.x = 0; c.rig.body.position.y = 0; e.stun = 0; e.slow = 0;
        }
      }
      continue;
    }
    if (e.edge && !edgeOn && (e.state === 'idle' || e.state === 'return')) { edgeSleep(e, rand(1, 3)); continue; }   // player left the edge: elites vanish

    if (e.rOwn && mobGhost(e, dt, dMe)) continue;
    var vis = dMe < GQ().vis;
    c.g.visible = vis;
    c.tag.spr.visible = dMe < 26 || P.target === e;
    if (!vis && e.state === 'idle') continue;      // far-away idle enemies sleep (saves CPU)
    e.atkCd -= dt;
    var stunned = e.stun > 0; if (stunned) e.stun -= dt;
    var sm = e.slow > 0 ? 0.5 : 1; if (e.slow > 0) e.slow -= dt;

    var distSpawn = Math.hypot(pos.x - e.spawn.x, pos.z - e.spawn.z);
    if (stunned) { /* frozen */ }
    else switch (e.state) {
      case 'idle':
        if (e.aiT > 0 && e.aiBy) { e.aiT -= dt; faceTo(c, e.aiBy.pos.x, e.aiBy.pos.z, dt, 10); break; }
        e.wanderT -= dt;
        if (e.wanderT <= 0 && !e.slayer) { var a = Math.random() * TAU, r = rand(1, 5); e.wx = e.spawn.x + Math.cos(a) * r; e.wz = e.spawn.z + Math.sin(a) * r; e.wanderT = rand(2.5, 6); }
        var wd = Math.hypot(e.wx - pos.x, e.wz - pos.z);
        if (wd > 0.5) { var k = T.speed * 0.35 * dt / wd; pos.x += (e.wx - pos.x) * k; pos.z += (e.wz - pos.z) * k; faceTo(c, e.wx, e.wz, dt, 6); spd = T.speed * 0.35; }
        if (!tsafe && !tdead && d < T.aggro && tfl) e.state = 'chase';
        break;
      case 'chase':
        if (tsafe || tdead || distSpawn > (e.gdef ? 1e9 : (T.leash || T.aggro * 2.6)) || !tfl) { e.state = 'return'; break; }      // lost him: he went to another floor
        var wp = FL.on ? floorWaypoint(pos, tx, tz, ty) : null;      // target on another floor: walk to the stairs first
        if (!wp && d <= T.range * 0.95) { e.state = 'attack'; break; }
        if (wp) { var wd2 = Math.max(0.001, Math.hypot(wp[0] - pos.x, wp[1] - pos.z)), k2 = T.speed * sm * dt / wd2; pos.x += (wp[0] - pos.x) * k2; pos.z += (wp[1] - pos.z) * k2; spd = T.speed * sm; faceTo(c, wp[0], wp[1], dt, 10); break; }
        var kk = T.speed * sm * dt / Math.max(d, 0.001); pos.x += dxp * kk; pos.z += dzp * kk; spd = T.speed * sm;
        faceTo(c, tx, tz, dt, 10);
        break;
      case 'attack':
        if (tsafe || tdead || !tfl) { e.state = 'return'; break; }
        faceTo(c, tx, tz, dt, 12);
        if (!c.anim && e.atkCd <= 0 && d <= T.range * 1.1) { startAnim(c, 'attack', 0.9); e.atkCd = T.cd / sm; e.hitDone = false; }
        if (!c.anim && d > T.range * 1.5) e.state = 'chase';
        break;
      case 'return':
        var rd = Math.hypot(e.spawn.x - pos.x, e.spawn.z - pos.z);
        if (rd < 1 && Math.abs(pos.y - e.spawn.y) < 1.2) { e.state = 'idle'; e.hp = e.maxHp; c.tag.draw(1); break; }
        var rwp = FL.on ? floorWaypoint(pos, e.spawn.x, e.spawn.z, e.spawn.y) : null, rtx = rwp ? rwp[0] : e.spawn.x, rtz = rwp ? rwp[1] : e.spawn.z, rrd = Math.max(0.001, Math.hypot(rtx - pos.x, rtz - pos.z)), rk = T.speed * 1.6 * dt / rrd; pos.x += (rtx - pos.x) * rk; pos.z += (rtz - pos.z) * rk; spd = T.speed * 1.6;
        faceTo(c, e.spawn.x, e.spawn.z, dt, 10);
        e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.1 * dt);
        break;
    }

    if (FL.on) floorUpdate(pos, dt);      // height follows floors/stairs/blocks even when the mob is out of view
    if (T.skills && !stunned && (e.state === 'chase' || e.state === 'attack')) bossSkills(e, dt, d);
    if (c.anim && c.anim.type === 'attack' && !e.hitDone && c.anim.t >= c.anim.dur * 0.48) {
      e.hitDone = true;
      if (tpet) { if (!stunned && Math.hypot(tx - pos.x, tz - pos.z) <= T.range + 0.7) gpHurt(e); }
      else if (tpeer) { if (!stunned && Math.hypot(tx - pos.x, tz - pos.z) <= T.range + 0.7 && mobNet()) pvpSend({ t: 'mh', to: tpeer.pid, s: e.sid }); }     // my co-player is the nearest: he takes the hit on his own device
      else if (!P.dead && !stunned && Math.hypot(P.pos.x - pos.x, P.pos.z - pos.z) <= T.range + 0.7 && Math.abs(P.pos.y - pos.y) < 2.5) {
        if (T.throwKind) throwFx(T.throwKind, pos, function () { if (!P.dead && e.state !== 'dead') damagePlayer(e); });   // ranged: card / camera flies to you
        else damagePlayer(e);
      }
    }
    if (vis) {
      for (var j = i + 1; j < enemies.length; j++) {
        var o = enemies[j]; if (o.state === 'dead') continue;
        var sx = pos.x - o.pos.x, sz = pos.z - o.pos.z;
        if (sx > 3 || sx < -3 || sz > 3 || sz < -3) continue;
        var sd = sx * sx + sz * sz, minD = 0.9 * (T.scale + o.T.scale) * 0.6;
        if (sd < minD * minD && sd > 1e-6) { var sdd = Math.sqrt(sd), push = (minD - sdd) * 0.5 / sdd; pos.x += sx * push; pos.z += sz * push; o.pos.x -= sx * push; o.pos.z -= sz * push; }
      }
      resolveObstacles(pos, 0.4 * T.scale);
      if (mobLod(e, dMe, vis)) animateChar(c, dt * (T.animSpd || 1), spd);
    }
  }
  mobSyncTick(dt);
}

/* ---------- bots + world chat ---------- */
var chatLines = ['anyone farming Orcs?', 'LFG Demon Lord!', 'selling Iron Sword cheap', 'Power Slash is so good', 'watch out for Dark Knights',
  'level 10 at last!', 'the boss dropped Dragon Blade!!', 'Shadow Step is worth every gold', 'new here, where is the portal?', 'wings finally dropped!', 'good luck everyone'];
var chatT = 6;
function updateBots(dt) {
  bots.forEach(function (b) {
    var c = b.c, pos = b.pos, spd = 0; b.wait -= dt;
    var dx = b.tx - pos.x, dz = b.tz - pos.z, d = Math.hypot(dx, dz);
    if (d > 0.4 && b.wait <= 0) { var k = 2.4 * dt / d; pos.x += dx * k; pos.z += dz * k; spd = 2.4; faceTo(c, b.tx, b.tz, dt, 8); }
    else if (d <= 0.4 && b.wait <= 0) { var a = Math.random() * TAU, r = rand(4, (curMap ? curMap.safeR : 16) - 3); b.tx = SAFE_C[0] + Math.cos(a) * r; b.tz = SAFE_C[1] + Math.sin(a) * r; b.wait = rand(2, 7); }
    resolveObstacles(pos, 0.4);
    var dd = Math.hypot(pos.x - P.pos.x, pos.z - P.pos.z);
    c.g.visible = dd < 70; c.tag.spr.visible = dd < 28;
    if (c.g.visible) animateChar(c, dt, spd);
  });
  chatT -= dt;
  if (chatT <= 0 && bots.length) { chatT = rand(10, 24); var b2 = bots[randInt(0, bots.length - 1)]; log('[World] ' + b2.name + ': ' + chatLines[randInt(0, chatLines.length - 1)], '#9be3ff'); }
}

function sameFloorP(y) { return Math.abs((y || 0) - (P.pos.y || 0)) <= 3; }      // mobs / bosses only notice and hit a player standing on THEIR floor
/* ---------- boss skills (Bad Santa): Candy Slam / Gift Bombs / Frost Nova ---------- */
function bossSkills(e, dt, d) {
  e.skT = (e.skT === undefined ? 4 : e.skT) - dt;
  if (e.skT > 0 || d > 30 || P.dead || e.c.anim || !sameFloorP(e.pos.y)) return;
  var T = e.T, pick = T.skills[randInt(0, T.skills.length - 1)], bx = e.pos.x, bz = e.pos.z, SN = T.skillNames || { slam: 'Candy Slam!', gifts: 'Gift Bombs!', nova: 'Frost Nova!' };
  e.skT = rand(4, 7); startAnim(e.c, 'attack', 0.9);
  function hitIf(x, z, r, mul) { if (!P.dead && sameFloorP(e.pos.y) && Math.hypot(P.pos.x - x, P.pos.z - z) <= r) damagePlayer(e, mul * (T.skMul || 1)); }
  if (pick === 'sjbeam') {        // Slayer: Judgement Beam - a pillar of holy light on your spot, 6 pulses
    var jx = P.pos.x, jz = P.pos.z, JR = 9;
    e.skT = rand(4, 6); faceTo(e.c, jx, jz, 1, 100); spawnText(SN.sjbeam, e.pos, 'fl info', 9);
    ringFx(jx, jz, JR, 0xfff2a0, 0.8); ringFx(jx, jz, JR * 0.55, 0xffffff, 0.8);
    schedule(0.8, function () {
      pillarFx(jx, jz, 0xffffff);
      for (var j = 0; j < 6; j++) schedule(j * 0.34, function () { if (e.state === 'dead') return; ringFx(jx, jz, JR, 0xfff2a0, 0.5); burst(new THREE.Vector3(jx, 1.5, jz), 0xfff2a0, 12, 6, 6); sfx('quake'); hitIf(jx, jz, JR, 0.35); });
    });
  } else if (pick === 'sdslash') {   // Slayer: Dimension Slash - a wide cut in front of the mob
    var dx = P.pos.x - bx, dz = P.pos.z - bz, dl = Math.max(0.01, Math.hypot(dx, dz)), ux = dx / dl, uz = dz / dl, cx = bx + ux * 8, cz = bz + uz * 8;
    e.skT = rand(4, 6); faceTo(e.c, P.pos.x, P.pos.z, 1, 100); spawnText(SN.sdslash, e.pos, 'fl info', 9);
    ringFx(cx, cz, 9, 0xb06aff, 0.9);
    schedule(0.9, function () {
      if (e.state === 'dead') return; slashFx(bx + ux * 3, bz + uz * 3, Math.atan2(ux, uz), 0xd9a8ff, 14, 2.4); ringFx(cx, cz, 9, 0xffffff, 0.4); burst(new THREE.Vector3(cx, 1.2, cz), 0xb06aff, 30, 9, 6); sfx('quake');
      hitIf(cx, cz, 9, 2.2);
    });
  } else if (pick === 'snova') {     // Slayer: Genesis Supernova - huge blast around the mob
    e.skT = rand(5, 8); e.stun = 1.7; spawnText(SN.snova, e.pos, 'fl info', 9);
    ringFx(bx, bz, 14, 0xff7a2a, 1.6); ringFx(bx, bz, 7, 0xffffff, 1.6);
    schedule(1.6, function () { if (e.state === 'dead') return; ringFx(bx, bz, 14, 0xffffff, 0.6); ringFx(bx, bz, 18, 0xff7a2a, 0.9); pillarFx(bx, bz, 0xff7a2a); burst(new THREE.Vector3(bx, 1, bz), 0xff9a3a, 50, 10, 8); sfx('quake'); hitIf(bx, bz, 14, 3); });
  } else if (pick === 'leap') {          // Dark Swordman: jumps high into the air and crashes down on where you stood
    var tx = P.pos.x, tz = P.pos.z, sx0 = e.pos.x, sz0 = e.pos.z, by0 = e.pos.y || 0, LT = 1.2, RAD = 10, holder = new THREE.Object3D();
    e.skT = rand(3.5, 5.5); e.stun = LT + 0.1; faceTo(e.c, tx, tz, 1, 100);
    spawnText(SN.leap, e.pos, 'fl info', 9); ringFx(tx, tz, RAD, 0xff2222, LT); ringFx(tx, tz, RAD * 0.5, 0xffaa00, LT);
    fxList.push({ t: 0, dur: LT, obj: holder, shared: true, update: function (k) {
      if (e.state === 'dead') return;
      e.pos.x = lerp(sx0, tx, k); e.pos.z = lerp(sz0, tz, k); e.pos.y = by0 + Math.sin(k * Math.PI) * 14;
      if (k >= 1) e.pos.y = by0;
    } });
    schedule(LT, function () {
      if (e.state === 'dead') return; e.pos.y = by0; startAnim(e.c, 'attack', 0.6);
      ringFx(tx, tz, RAD, 0xffffff, 0.5); ringFx(tx, tz, RAD * 1.4, 0xff2222, 0.8); pillarFx(tx, tz, 0xff2222); burst(new THREE.Vector3(tx, 0.6, tz), 0xff4a2a, 40, 9, 6); sfx('quake');
      hitIf(tx, tz, RAD, 1.5);
    });
  } else if (pick === 'slam') {
    spawnText(SN.slam, e.pos, 'fl info', 9); ringFx(bx, bz, 11, 0xff3030, 1.0);
    schedule(1.0, function () { if (e.state === 'dead') return; ringFx(bx, bz, 11, 0xffffff, 0.4); burst(new THREE.Vector3(bx, 0.5, bz), 0xff3030, 24, 6, 3); hitIf(bx, bz, 11, 2.2); });
  } else if (pick === 'gifts') {
    spawnText(SN.gifts, e.pos, 'fl info', 9);
    for (var i = 0; i < 4; i++) (function (i) {
      var gx = P.pos.x + (i ? rand(-7, 7) : 0), gz = P.pos.z + (i ? rand(-7, 7) : 0);
      ringFx(gx, gz, 4, 0xffd54f, 1.2 + i * 0.25);
      schedule(1.2 + i * 0.25, function () { if (e.state === 'dead') return; pillarFx(gx, gz, 0xff8a1a); burst(new THREE.Vector3(gx, 0.5, gz), 0xffd54f, 18, 5, 4); hitIf(gx, gz, 4, 1.6); });
    })(i);
  } else {
    spawnText(SN.nova, e.pos, 'fl info', 9); ringFx(bx, bz, 18, T.novaColor || 0x8ad8ff, 1.4);
    schedule(1.4, function () { if (e.state === 'dead') return; ringFx(bx, bz, 18, 0xffffff, 0.5); burst(new THREE.Vector3(bx, 0.5, bz), T.novaColor || 0x8ad8ff, 30, 8, 3); hitIf(bx, bz, 18, 1.5); });
  }
}

/* ---------- World boss manager: Dark Swordman shows up at random times in a random normal map ---------- */
var WB = { map: null, t: 240, life: 0, e: null };   // first appearance ~4 minutes after launch
var wbAlertT = null;
function bossAlert(sub) {
  var el = $('boss-alert'); if (!el) return; $('ba-sub').textContent = sub; el.className = 'show'; clearTimeout(wbAlertT);
  wbAlertT = setTimeout(function () { el.className = ''; }, 7000);
}
function wbMaps() { return MAPS.filter(function (m) { return !m.noWB && !m.arena && !m.gw && !m.ghall && !m.campus && !m.boss && !m.bossR && !m.prison && !m.starter && !m.key; }); }
function wbSpawn(m) {
  var e = makeEnemy('lostsanta', m.safeR + 30, m.R - 30); e.world = true; WB.e = e;      // no chat / log announcement for the Lost Santa
  ringFx(e.pos.x, e.pos.z, 8, 0x7affc8, 1.2); pillarFx(e.pos.x, e.pos.z, 0xff4a4a);
}
function worldBossOnMap(m) { if (WB.map === m.id && !(WB.e && WB.e.state !== 'dead')) wbSpawn(m); }
function wbRemove() { if (WB.e) { var i = enemies.indexOf(WB.e); if (i >= 0) { disposeChar(WB.e.c); enemies.splice(i, 1); } WB.e = null; } }
var WB_SLOTS = [13, 15, 17, 19, 22, 0, 2, 5], WB_LIFE = 1500, WB_ACC = 0, WB_LAST = '', PKF_LAST = null;   // Dark Swordman appears at these PH hours (1pm 3pm 5pm 7pm 10pm 12am 2am 5am), stays up to 25 min
function PKF_LAST_KEY() { return String(new Date().getUTCHours()); }
var PKF_SLOTS = [12, 15, 17, 20, 0];                                                                       // Free PK time (PH): 12pm 3pm 5pm 8pm 12am, 30 minutes each, no PK penalty
function pkFree() { var n = phNow(); return PKF_SLOTS.some(function (h) { var d = (n.min - h * 60 + 1440) % 1440; return d < 30; }); }
function wbSlot() {          // the Dark Swordman slot that is running right now: {key, el(sec since start)} or null
  var n = phNow(), r = null;
  WB_SLOTS.forEach(function (h) { var d = (n.min - h * 60 + 1440) % 1440; if (d < WB_LIFE / 60) r = { key: n.day + '-' + h + (h > n.h ? 'p' : ''), el: d * 60 + 30 }; });
  return r;
}
function wbPick(key) { var ms = wbMaps(), h = 7; for (var i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0; return ms.length ? ms[h % ms.length] : null; }
function updateWorldBoss(dt) {
  if (WB.e && enemies.indexOf(WB.e) < 0) WB.e = null;   // map changed: the old model was cleared
  WB_ACC += dt;
  if (WB_ACC >= 1) {
    WB_ACC = 0; phSync();
    var f = pkFree();
    if (PKF_LAST !== f) { if (f) sysChat('pkf' + PKF_LAST_KEY(), 'Free PK start.'); else if (PKF_LAST !== null) log('Free PK time is over. PK Penalty is back.', '#9fd8ff'); PKF_LAST = f; }
    try { PEERS.forEach(pkTagRed); } catch (e) {}
    if (!WB.map) {
      var sl = wbSlot();
      if (sl && sl.key !== WB_LAST) {
        var m = wbPick(sl.key); WB_LAST = sl.key;
        if (m) { WB.map = m.id; WB.life = Math.max(60, WB_LIFE - sl.el); if (curMap && curMap.id === m.id) wbSpawn(m); }
      }
    }
  }
  if (!WB.map) return;
  WB.life -= dt;
  if (WB.e && WB.e.state !== 'dead' && WB.e.T.regen) WB.e.hp = Math.min(WB.e.maxHp, WB.e.hp + WB.e.T.regen * dt);      // Lost Santa: +10,000 HP per second
  if (WB.e && WB.e.state === 'dead' && WB.e.deadT > BODY_T + 0.1) { wbRemove(); WB.map = null; return; }
  if (WB.life <= 0 && !(WB.e && WB.e.state !== 'dead' && WB.e.state !== 'idle')) { wbRemove(); WB.map = null; }
}

/* ---------- Slayers: one player-like Lv 150 mob per normal map (random type per map).
   Online: the GAME SERVER decides where it stands and when it comes back (1 hour after a kill), so every player sees the same slayer at the same spot at the same time.
   Offline / no server: local fallback (random spot, 1 hour timer saved in the account). ---------- */
var SLAYERS = ['sl_dragon', 'sl_dark', 'sl_white'], SLAYER_WAIT = 3600000, slE = null, slT = 0, SL = { got: false, t: 0 };
function slayerMaps() { return MAPS.filter(function (m) { return !m.noWB && !m.arena && !m.gw && !m.ghall && !m.campus && !m.boss && !m.bossR && !m.prison && !m.starter && !m.key && !m.dcap && !m.moba && !m.solo && !m.online && m.R > 40; }); }
function slayerKey(m) { var h = 0, s = String(m.id) + 'slayer'; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return SLAYERS[h % SLAYERS.length]; }
function slayerRange(m) { var s = m.safeR || 0; return [s + 20, Math.max(s + 30, m.R - 25)]; }
function slLocal() { try { return !pvpUrl(); } catch (x) { return true; } }
function slayerSpawn(m, n, x, z) {
  var k = slayerKey(m), rg = slayerRange(m), e = makeEnemy(k, rg[0], rg[1]); e.world = true; e.slayer = k; slE = e;
  if (n != null) {          // server decided: exact spot + shared id (so the normal shared-mob sync keeps HP / position equal for everyone)
    var y = (typeof TERR !== 'undefined' && TERR.on && typeof terrY === 'function') ? terrY(x, z) : 0;
    e.pos.set(x, y, z); e.spawn.set(x, y, z); e.wx = x; e.wz = z; e.sid = 'sly#' + n; e.slN = n;
  }
  ringFx(e.pos.x, e.pos.z, 6, 0xffd54f, 1.0);
}
function slayerRemove() { if (slE) { var i = enemies.indexOf(slE); if (i >= 0) { disposeChar(slE.c); enemies.splice(i, 1); } slE = null; } }
function slayerAsk() { if (!curMap || slayerMaps().indexOf(curMap) < 0 || !PVP.on || PVP.hidden || !PVP.ws || PVP.ws.readyState !== 1) return; var rg = slayerRange(curMap); pvpSend({ t: 'slq', map: curMap.id, r0: rg[0], r1: rg[1] }); }
function slayerOnMap(m) {
  slE = null; SL.got = false; SL.t = 0; SL.age = 0;
  if (!m || slayerMaps().indexOf(m) < 0) return;
  if (slLocal()) { if (!P.slk) P.slk = {}; var t = P.slk[m.id]; if (t && Date.now() - t < SLAYER_WAIT && Date.now() >= t) return; slayerSpawn(m); }
}
function slayerNet(m) {       // 'sl' = current state from the server, 'slx' = somebody killed it
  if (!curMap || m.map !== curMap.id) return;
  SL.got = true;
  if (m.t === 'sl') {
    if (m.a === 1) {
      if (!slE || slE.slN !== m.n) { slayerRemove(); slayerSpawn(curMap, m.n, +m.x || 0, +m.z || 0); }
      if (m.h != null && slE && !slE.rOwn && slE.state !== 'dead' && m.h < slE.hp) { slE.hp = Math.max(1, Math.min(slE.maxHp, m.h)); slE.c.tag.draw(slE.hp / slE.maxHp); if (m.lx != null) { slE.pos.x = m.lx; slE.pos.z = m.lz; } }      // a fight is running: show its real HP / spot at once
    }
    else if (slE && slE.slN === m.n && slE.state !== 'dead') mobSyncApply(slE.sid, 0, true, null);
  } else if (m.t === 'slx') { if (slE && slE.slN === m.n) mobSyncApply(slE.sid, 0, false, m.c); }
}
function slayerKilled(e) {
  if (e.slN) { return; }          // online: reported to the server by mobSyncKill
  if (!P.slk) P.slk = {}; if (curMap) P.slk[curMap.id] = Date.now(); log(e.T.name + ' was slain! It returns in 1 hour.', '#ffd54f'); saveGame();
}
function slayerTick(dt) {
  slT += dt; if (slT < 2) return; slT = 0;
  if (!curMap || slayerMaps().indexOf(curMap) < 0) return;
  if (slE && enemies.indexOf(slE) < 0) slE = null;
  if (slE && slE.state === 'dead' && slE.deadT > BODY_T + 0.2) slayerRemove();
  if (slLocal()) { if (!slE) { var t = P.slk && P.slk[curMap.id]; if (!t || Date.now() - t >= SLAYER_WAIT) slayerSpawn(curMap); } return; }
  SL.t += 2; SL.age = (SL.age || 0) + 2;
  if (!SL.got && SL.t >= 2) { SL.t = 0; slayerAsk(); }
  if (!SL.got && SL.age >= 10 && !slE) {      // the server did not answer (old server version / offline): local fallback, replaced as soon as the server speaks
    if (!P.slk) P.slk = {}; var t2 = P.slk[curMap.id]; if (!t2 || Date.now() - t2 >= SLAYER_WAIT) slayerSpawn(curMap);
  }
}
