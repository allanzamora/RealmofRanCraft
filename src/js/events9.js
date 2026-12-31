/* events9.js - the two 9:00-9:30 PM (PH time) events. The server keeps the clock, the scores and the kill counts (server/pvp_server.js, "9 PM EVENTS").
   GUILD DEFENCE (Sat / Mon / Wed / Fri): three waves of Slayers + The Game Master (boss) invade every Guild Hall at 9:00, 9:10 and 9:20. Mobs use the shared-mob system, so every guild mate in the
   hall sees the same mobs at the same spot with the same HP. Only EXP + gold drop. Everything cleared: 4 White Angel Fragments + 1000 guild EXP, otherwise 2 + 200 (only players who took part).
   SCHOOL WAR (Sun / Tue / Thu): the Guild War arena with 6 flags, school against school. Kill = 100 points, each flag held at the end = 2000 points. Winner school 5 White Angel Fragments, others 2. */
var EV = { e: '', on: false, endAt: 0, asked: false };
var GD_W = [[['sl_dark', 10], ['sl_white', 10], ['sl_dragon', 10]], [['sl_dark', 15], ['sl_white', 15], ['sl_dragon', 15]], [['sl_dark', 20], ['sl_white', 20], ['sl_dragon', 20], ['gamemaster', 2]]];
var GD_GOLD = { sl_dark: 20000, sl_white: 20000, sl_dragon: 20000, gamemaster: 300000 }, GD_NAMES = { sl_dark: 'Dark Angel Slayer', sl_white: 'White Angel Slayer', sl_dragon: 'Dark Dragon Slayer', gamemaster: 'The Game Master' };
var GD = { wave: 0, dead: {}, q: [], spawned: {}, d: 0, tot: 0, cl: false, over: false, pend: null, nudgeT: 0, boardT: 0, leaveAt: 0 };
var SW = { sc: [0, 0, 0], fl: [], endAt: 0, n: 0, near: -1, over: false, res: null, leaveAt: 0, myPts: 0 }, SW_FLAGS = [[31, 18], [0, 36], [-31, 18], [-31, -18], [0, -36], [31, -18]], SW_R = 6, SW_IDS = ['og', 'as', 'ef'], SWV = null;
function evLeft() { return EV.on ? Math.max(0, (EV.endAt - performance.now()) / 1000) : 0; }
function gdActive() { return EV.e === 'gd' && EV.on && !GD.over; }
function gdReset() { GD.spawned = {}; GD.q = []; }

/* ---------------- School War map: the Guild War arena without the middle flag, plus 6 flags ---------------- */
(function () {
  var g = MAPS.filter(function (x) { return x.id === 'guildwar'; })[0]; if (!g) return;
  MAPS.push(Object.assign({}, g, { id: 'schoolwar', name: 'School War Arena', sw: true,
    build: function (g2, m) {
      g.build(g2, Object.assign({}, m, { sv: true }));          // same layout; sv:true leaves out the single centre flag
      var M = function (geo, mat, x, y, z) { var o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); g2.add(o); return o; }; SWV = { fl: [], t: 0 };
      SW_FLAGS.forEach(function (f, i) {
        M(new THREE.CylinderGeometry(6.2, 6.8, 0.5, 24), stdMat(0x8a8068), f[0], 0.25, f[1]);
        var ring = M(new THREE.RingGeometry(SW_R - 0.5, SW_R, 40), new THREE.MeshBasicMaterial({ color: 0xffd54f, side: THREE.DoubleSide, transparent: true, opacity: 0.85 }), f[0], 0.12, f[1]); ring.rotation.x = -Math.PI / 2;
        var prog = M(new THREE.CircleGeometry(SW_R - 0.6, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, side: THREE.DoubleSide }), f[0], 0.11, f[1]); prog.rotation.x = -Math.PI / 2; prog.scale.set(0.001, 0.001, 1);
        M(new THREE.CylinderGeometry(0.22, 0.28, 9, 8), stdMat(0xd8d0c0), f[0], 4.7, f[1]); M(new THREE.SphereGeometry(0.5, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe066 }), f[0], 9.4, f[1]);
        var cloth = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.1), new THREE.MeshBasicMaterial({ color: 0xcccccc, side: THREE.DoubleSide })); cloth.position.set(f[0] + 1.8, 7.7, f[1]); g2.add(cloth);
        var cv = document.createElement('canvas'); cv.width = 64; cv.height = 64; var cx = cv.getContext('2d'); cx.font = 'bold 46px sans-serif'; cx.textAlign = 'center'; cx.fillStyle = '#fff'; cx.strokeStyle = '#000'; cx.lineWidth = 6; cx.strokeText(String(i + 1), 32, 48); cx.fillText(String(i + 1), 32, 48);
        var num = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, side: THREE.DoubleSide })); num.position.set(f[0], 11.4, f[1]); g2.add(num);
        addObstacle(f[0], f[1], 0.5); SWV.fl.push({ cloth: cloth, ring: ring, prog: prog, num: num, p: 0 });
      });
    },
    tick: function (dt) {
      if (!SWV) return; SWV.t += dt;
      SWV.fl.forEach(function (v, i) {
        var f = SW.fl[i] || ['', '', 0, ''], own = f[0], col = own && SCHOOLS[own] ? SCHOOLS[own].hex : 0xcccccc;
        v.cloth.material.color.setHex(col); v.cloth.rotation.y = Math.sin(SWV.t * 2.2 + i) * 0.3; v.cloth.scale.x = 1 + Math.sin(SWV.t * 4 + i) * 0.06;
        v.num.rotation.y = Math.atan2(camera.position.x - v.num.position.x, camera.position.z - v.num.position.z);
        var tp = f[1] ? f[2] : 0; v.p += (tp - v.p) * Math.min(1, dt * 6); var pp = Math.max(0.001, v.p); v.prog.scale.set(pp, pp, 1);
        v.prog.material.color.setHex(f[1] && SCHOOLS[f[1]] ? SCHOOLS[f[1]].hex : 0xffffff); v.ring.material.color.setHex(own && SCHOOLS[own] ? SCHOOLS[own].hex : 0xffd54f); v.ring.material.opacity = 0.6 + Math.sin(SWV.t * 3 + i) * 0.25;
      });
    } }));
})();

/* ---------------- shared helpers ---------------- */
function evTitleKind(k) { return k === 'gd' ? 'GUILD DEFENCE' : 'SCHOOL WAR'; }
function gdJoin() { closeGwPop(); if (curMap && curMap.ghall) return; travelTo('guildhall'); }
function swJoin() { closeGwPop(); if (curMap && curMap.sw) return; travelTo('schoolwar'); }
function swGate() {
  if (!P.school) { log('Enroll in a school at the School Registrar (Starter Point) first.', '#ff9a9a'); return false; }
  if (!(EV.e === 'sw' && EV.on)) { log('School War is not running. It starts every Sunday, Tuesday and Thursday at 9:00 PM (PH time) and lasts 30 minutes.', '#ff9a9a'); return false; }
  if (curMap && !curMap.gw) GW.prev = curMap.id; return true;
}
function swEnter() { SW.over = false; SW.res = null; SW.leaveAt = 0; SW.near = -1; SW.myPts = 0; log('⚔ SCHOOL WAR! Capture the 6 flags and defeat the other schools. Your school: ' + schoolLabel(P.school) + '. Safe zones are at the top and bottom.', '#ffd27a'); }

/* ---------------- Guild Defence ---------------- */
function gdSpawnWave(w) {                       // queue the mobs of wave w (the same sid + the same seeded spot on every device)
  (GD_W[w - 1] || []).forEach(function (a) { for (var i = 1; i <= a[1]; i++) { var sid = 'gd' + w + '_' + a[0] + '#' + i; if (!GD.spawned[sid] && !GD.dead[sid]) { GD.spawned[sid] = 1; GD.q.push([sid, a[0], w]); } } });
}
function gdMake(sid, key) {
  var outer = Math.random, e; Math.random = seedRng('gdef' + sid);
  try { var big = ENEMY_TYPES[key].scale > 2; e = makeEnemy0(key, big ? 70 : 84, big ? 100 : 120, false); } finally { Math.random = outer; }
  e.sid = sid; e.gdef = 1; e.c.g.rotation.y = Math.PI * 0.5; return e;
}
function gdTick(dt) {
  if (!(curMap && curMap.ghall)) return;
  if (GD.pend) { var pm = GD.pend; GD.pend = null; GD.wave = Math.max(GD.wave, pm.n | 0); (pm.dead || []).forEach(function (s) { GD.dead[s] = 1; }); GD.d = (pm.dead || []).length; GD.tot = pm.tot | 0; if (pm.cl) GD.cl = true; }
  if (!gdActive()) return;
  for (var w = 1; w <= GD.wave; w++) gdSpawnWave(w);
  var n = 0; while (GD.q.length && n < 5) { var q = GD.q.shift(); if (!mobBySid(q[0]) && !GD.dead[q[0]]) { gdMake(q[0], q[1]); n++; } }
  GD.nudgeT -= dt; if (GD.nudgeT > 0) return; GD.nudgeT = 0.5;
  var meOk = !P.dead && !inSafeZone();       // the invaders hunt the players (the Statue of Freedom in the middle is the only safe place)
  for (var i = 0; i < enemies.length; i++) {
    var e = enemies[i]; if (!e.gdef || e.state === 'dead' || e.rOwn || !(e.state === 'idle' || e.state === 'return')) continue;
    if (meOk && Math.hypot(P.pos.x - e.pos.x, P.pos.z - e.pos.z) < 95) { e.state = 'chase'; continue; }
    for (var pi = 0; pi < PEERS.length; pi++) { var pr = PEERS[pi]; if (pr.hp > 0 && !aiInSafe(pr) && Math.hypot(pr.pos.x - e.pos.x, pr.pos.z - e.pos.z) < 95) { e.state = 'chase'; break; } }
  }
}
function gdPayKill(e) {                          // EXP + gold only (no item drops, no quest / achievement credit)
  if (e.remoteKill) { e.remoteKill = false; return; }
  var xp = xpFor(e.T);
  if (xp > 0) { xp = Math.round(xp * (1 + (costumeSum('exp') + gearSum('exp') + vipExpPct()) / 100)); spawnText('+' + xp + ' XP', P.pos, 'xp', 2.4); gainXp(xp); }
  dropGold(e.pos, GD_GOLD[e.type] || 20000);
}
function gdRemoveAll() { for (var i = enemies.length - 1; i >= 0; i--) { var e = enemies[i]; if (e.gdef) { if (P.target === e) P.target = null; try { disposeChar(e.c); } catch (x) {} enemies.splice(i, 1); } } GD.q = []; }
function evBoard(txt) { var e = $('cre-hud'); if (e && e.dataset.t !== txt) { e.dataset.t = txt; e.innerHTML = txt; } }
function gdUpdate(dt) {
  gdTick(dt);
  if (GD.leaveAt && performance.now() >= GD.leaveAt) { GD.leaveAt = 0; closeGwPop(); }
  GD.boardT -= dt; if (GD.boardT > 0) return; GD.boardT = 0.25;
  if (!(EV.e === 'gd' && (EV.on || GD.over))) { evBoard(''); return; }
  var cnt = { sl_dark: 0, sl_white: 0, sl_dragon: 0, gamemaster: 0 }, boss = null, left = 0, i;
  for (i = 0; i < enemies.length; i++) { var e = enemies[i]; if (!e.gdef || e.state === 'dead') continue; cnt[e.type]++; left++; if (e.type === 'gamemaster' && (!boss || e.hp < boss.hp)) boss = e; }
  var evEnd = EV.endAt, nextW = GD.wave < 3 ? Math.max(0, Math.ceil((evEnd - 30 * 60000 + GD.wave * 600000 - performance.now()) / 1000)) : 0;
  var txt = '🛡 GUILD DEFENCE  ' + (GD.over ? 'ENDED' : gwFmt(evLeft())) + '<br>Wave <b>' + GD.wave + ' / 3</b>' + (GD.wave < 3 && EV.on ? ' · next in ' + gwFmt(nextW) : '') + '<br>Cleared <b>' + GD.d + ' / ' + GD.tot + '</b>' + (GD.cl ? ' ✔' : '') + '<br>Alive here: <b>' + left + '</b>';
  GD_ORDER.forEach(function (k) { if (cnt[k] > 0 || GD.wave > 0) txt += '<br>' + GD_NAMES[k] + ': <b>' + cnt[k] + '</b>'; });
  if (boss) txt += '<br><span class="gw-cap">Boss HP ' + Math.max(0, Math.round(boss.hp / boss.maxHp * 100)) + '%</span>';
  txt += '<br><span class="gw-cap">Only the Statue area is safe</span>';
  evBoard(txt);
}
var GD_ORDER = ['sl_dark', 'sl_white', 'sl_dragon', 'gamemaster'];

/* ---------------- School War ---------------- */
function swHeld(i) { var n = 0; SW.fl.forEach(function (f) { if (f[0] === SW_IDS[i]) n++; }); return n; }
function swUpdate(dt) {
  var g0 = document.getElementById('gw-hud'); if (g0) g0.style.display = 'none';
  var best = SW_IDS.map(function (id, i) { return { id: id, pts: (SW.sc[i] | 0) + swHeld(i) * 2000, fl: swHeld(i) }; }).sort(function (a, b) { return b.pts - a.pts; });
  var txt = '⚔ SCHOOL WAR  ' + (SW.over ? 'ENDED' : gwFmt(evLeft()));
  best.forEach(function (b, i) { var me = b.id === P.school; txt += '<br>' + (i + 1) + '. ' + (me ? '<b>' : '') + SCHOOLS[b.id].tag + ' ' + SCHOOLS[b.id].name + (me ? '</b>' : '') + ' <b>' + b.pts + '</b> (🚩' + b.fl + ')'; });
  txt += '<br><span class="gw-cap">Flags: ' + SW.fl.map(function (f, i) { return (i + 1) + (f[0] ? ':' + f[0].toUpperCase() : ':-'); }).join(' ') + '</span>';
  txt += '<br><span class="gw-cap">Kill +100 · flag held at the end +2000</span>';
  if (SW.leaveAt) txt += '<br><span class="gw-cap">Returning in ' + Math.max(0, Math.ceil((SW.leaveAt - performance.now()) / 1000)) + ' s</span>';
  evBoard(txt);
  if (SW.leaveAt && performance.now() >= SW.leaveAt) { SW.leaveAt = 0; closeGwPop(); if (curMap && curMap.sw) gwLeaveMap(); }
}
function swFlagInteract() {
  SW.near = -1; if (!(curMap && curMap.sw) || !EV.on || SW.over || P.dead) return null;
  var bi = -1, bd = SW_R; SW_FLAGS.forEach(function (f, i) { var d = Math.hypot(P.pos.x - f[0], P.pos.z - f[1]); if (d < bd) { bd = d; bi = i; } });
  if (bi < 0) return null; SW.near = bi;
  var f = SW.fl[bi] || ['', '', 0, ''], label = 'CAPTURE FLAG ' + (bi + 1);
  if (f[1] === P.school) label = 'CAPTURING... ' + Math.round(f[2] * 100) + '%'; else if (f[1]) label = 'FLAG BEING CAPTURED'; else if (f[0] === P.school) label = 'YOUR SCHOOL HOLDS FLAG ' + (bi + 1);
  return { name: 'Flag ' + (bi + 1), kind: 'flag', label: label, pos: { x: SW_FLAGS[bi][0], z: SW_FLAGS[bi][1] } };
}
function swMapDraw(c, T, k, big) {
  GW_SAFE.forEach(function (z, i) { var p = T(z[0], z[1]); c.fillStyle = i === 0 ? 'rgba(220,90,80,.55)' : 'rgba(80,130,230,.55)'; c.beginPath(); c.arc(p.x, p.y, z[2] * k, 0, TAU); c.fill(); });
  SW_FLAGS.forEach(function (fp, i) {
    var f = SW.fl[i] || ['', '', 0, ''], p = T(fp[0], fp[1]), s = big ? 8 : 5; c.fillStyle = f[0] && SCHOOLS[f[0]] ? SCHOOLS[f[0]].col : '#ffd54f'; c.strokeStyle = '#fff'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(p.x - s * 0.3, p.y + s); c.lineTo(p.x - s * 0.3, p.y - s); c.lineTo(p.x + s, p.y - s * 0.4); c.lineTo(p.x - s * 0.3, p.y + s * 0.2); c.closePath(); c.fill(); c.stroke();
  });
}

/* ---------------- messages from the server ---------------- */
function evOnMsg(m) {
  switch (m.t) {
    case 'evi': EV.e = m.e || ''; EV.on = !!m.on; EV.endAt = performance.now() + (m.left | 0); if (!EV.on && curMap && !curMap.ghall) { GD.wave = 0; GD.dead = {}; } return true;
    case 'evn': {
      var left = (m.left | 0) / 1000, gd = m.e === 'gd';
      if (m.k === '10' || m.k === '5') {
        if (gd) gwPopup('GUILD DEFENCE', ['Guild Defence starts in ' + m.k + ' minutes!', 'Sat, Mon, Wed & Fri 9:00 PM - 9:30 PM (PH time).', 'Defend your Guild Hall. Clear all 3 waves: 4 White Angel Fragments + 1000 guild EXP. Not cleared: 2 fragments + 200 guild EXP.']);
        else gwPopup('SCHOOL WAR', ['School War starts in ' + m.k + ' minutes!', 'Sun, Tue & Thu 9:00 PM - 9:30 PM (PH time).', 'Your school against the others. Winner school: 5 White Angel Fragments, other schools: 2.']);
        log((gd ? '🛡 Guild Defence' : '⚔ School War') + ' starts in ' + m.k + ' minutes.', '#ffd27a');
      } else {
        EV.e = m.e; EV.on = true; EV.endAt = performance.now() + left * 1000; GD.over = false; GD.cl = false; GD.wave = 0; GD.dead = {}; GD.d = 0; GD.tot = 0; sysChat('ev' + m.e, (gd ? 'Guild Defence' : 'School War') + ' is now start.');
        if (gd) { if (!(curMap && curMap.ghall)) gwPopup('GUILD DEFENCE HAS STARTED!', ['Invaders are attacking the Guild Halls!', 'Enter your Guild Hall and clear all 3 waves (' + gwFmt(left) + ' left).'], gdJoin, 'go'); else gwPopup('GUILD DEFENCE HAS STARTED!', ['Wave 1 is arriving. Defend your Guild Hall!'], null, 'go'); }
        else if (!(curMap && curMap.sw)) gwPopup('SCHOOL WAR HAS STARTED!', ['School against school - ' + gwFmt(left) + ' left.', 'Capture the 6 flags and defeat the other schools!'], swJoin, 'go');
      }
      return true;
    }
    case 'evgs': GD.pend = m; EV.e = 'gd'; EV.on = true; EV.endAt = performance.now() + (m.left | 0); GD.over = false; return true;
    case 'evgw': GD.wave = Math.max(GD.wave, m.n | 0); if (curMap && curMap.ghall) { gwPopup('WAVE ' + m.n + '!', [m.n === 3 ? 'The final wave: more Slayers and 2 The Game Master bosses!' : 'More Slayers are invading the Guild Hall!', 'Only EXP and gold drop here.'], null, 'go'); log('🛡 Guild Defence: wave ' + m.n + ' has arrived!', '#ff9a7a'); sfx('level'); } return true;
    case 'evgp': GD.d = m.d | 0; GD.tot = m.tot | 0; GD.wave = Math.max(GD.wave, m.n | 0); return true;
    case 'evge':
      if (m.cl) { GD.cl = true; if (curMap && curMap.ghall) gwPopup('GUILD DEFENCE CLEARED!', ['Every invader is defeated!', 'Players who took part receive 4 White Angel Fragments + the guild gets 1000 EXP.'], null, 'win'); }
      if (m.end) { GD.over = true; EV.on = false; gdRemoveAll(); if (curMap && curMap.ghall && !GD.cl) gwPopup('GUILD DEFENCE OVER', ['Time is up - the invaders were not all defeated.', 'Players who took part receive 2 White Angel Fragments + the guild gets 200 EXP.']); }
      return true;
    case 'evss': if (curMap && curMap.sw) { SW.sc = m.sc || SW.sc; SW.fl = m.fl || SW.fl; SW.n = m.n | 0; EV.on = true; EV.endAt = performance.now() + (m.left | 0); } return true;
    case 'evsk': SW.myPts += m.p | 0; log('⚔ +' + m.p + ' points for ' + schoolLabel(P.school), '#7dff9a'); sfx('level'); return true;
    case 'evcn': log('🚩 ' + m.msg, '#ff9a9a'); return true;
    case 'evse': {
      SW.over = true; EV.on = false;
      if (curMap && curMap.sw) {
        var win = m.win || [], mine = win.indexOf(P.school) >= 0, lines = SW_IDS.map(function (id, i) { return SCHOOLS[id].tag + ' ' + SCHOOLS[id].name + ': ' + m.sc[i] + ' pts (' + m.nf[i] + ' flags)'; });
        lines.push(!win.length ? 'Nobody scored - everyone gets 2 White Angel Fragments.' : mine ? 'Your school wins! You receive 5 White Angel Fragments.' : 'Winner: ' + win.map(function (w) { return SCHOOLS[w].name; }).join(' & ') + '. Your school receives 2 White Angel Fragments.');
        lines.push('You will be sent back in 20 seconds.'); SW.leaveAt = performance.now() + 20000; gwPopup('SCHOOL WAR OVER', lines, null, mine ? 'win' : '');
      }
      return true;
    }
    case 'evno': log('⚔ ' + m.msg, '#ff9a9a'); if (curMap && curMap.sw) gwLeaveMap(); return true;
    case 'evpk': if (!EV.asked) { EV.asked = true; setTimeout(function () { EV.asked = false; }, 3000); pvpSend({ t: 'evcl' }); } return true;
    case 'evr': {
      var tot = { gd: 0, sw: 0 }, ok = { gd: 0, sw: 0 }; (m.l || []).forEach(function (r) { if (tot[r[0]] != null) { tot[r[0]] += r[1] | 0; if (r[2]) ok[r[0]] = 1; } });
      var any = false; ['gd', 'sw'].forEach(function (k) {
        var w = tot[k]; if (w <= 0) return; any = true; giveItem('white_angel_fragment', w);
        setTimeout(function () { successPopup({ title: k === 'gd' ? 'Guild Defence Reward' : 'School War Reward', name: 'White Angel Fragment x' + w, desc: k === 'gd' ? (ok[k] ? 'Your guild cleared every wave! Added to your bag.' : 'Thanks for defending the Guild Hall. Added to your bag.') : (ok[k] ? 'Your school won the School War! Added to your bag.' : 'Thanks for fighting in the School War. Added to your bag.'), icon: ITEMS.white_angel_fragment.icon, emoji: '🪽', itemId: 'white_angel_fragment' }); }, k === 'gd' ? 0 : 400);
      });
      if (any) saveGame(); return true;
    }
  }
  return false;
}
