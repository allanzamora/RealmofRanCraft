/* dcap.js - DUNGEON RAID: a daily solo boss tower. One run per day (PH time), floors 1-600, one random boss per floor (no mobs), 10 minutes per floor.
   Floor N boss = floor 1 stats x N: 90,000 HP, 33 Def, 300 Damage at floor 1. Fail (time up / death) or leave = the run ends, the server pays the cleared floors, a reward popup opens and you go back to the previous map.
   The server (pvp_server.js, "DUNGEON RAID") keeps the one-run-per-day rule, the floor counter and rolls the rewards. */
var DC_MAX = 600, DC_SECS = 600;
var DC = { on: false, go: false, leaving: false, floor: 1, left: DC_SECS, phase: 'idle', t: 0, boss: null, prev: 'starter', lastKey: '', status: null, askedWs: null, askT: 0, hudT: 0, failT: 0, failN: 0, msg: '' };
var DC_TIERS = [   // [from, to, goldMin, goldMax, [items - several = one random pick per floor], nMin, nMax]
  [1, 30, 18000, 20000, ['burr_stone', 'luxury_stone', 'feather'], 5, 10],
  [31, 60, 20000, 30000, ['burr_stone', 'luxury_stone', 'feather'], 10, 15],
  [61, 90, 30000, 40000, ['burr_stone', 'luxury_stone', 'feather'], 15, 20],
  [91, 120, 40000, 50000, ['burr_stone', 'luxury_stone', 'feather'], 20, 25],
  [121, 150, 60000, 70000, ['burr_stone', 'luxury_stone', 'feather'], 25, 30],
  [151, 180, 70000, 75000, ['burr_stone', 'luxury_stone', 'feather'], 25, 30],
  [181, 210, 75000, 80000, ['godzilla_fragment'], 5, 10],
  [211, 240, 80000, 85000, ['godzilla_fragment'], 10, 15],
  [241, 270, 85000, 90000, ['godzilla_fragment'], 15, 20],
  [271, 300, 90000, 95000, ['godzilla_fragment'], 20, 25],
  [301, 330, 95000, 100000, ['godzilla_fragment'], 25, 30],
  [331, 360, 100000, 105000, ['godzilla_fragment'], 30, 35],
  [361, 390, 105000, 110000, ['godzilla_fragment'], 35, 40],
  [391, 420, 110000, 115000, ['godzilla_fragment'], 40, 45],
  [421, 450, 110000, 115000, ['godzilla_fragment'], 40, 45],
  [451, 480, 115000, 120000, ['godzilla_fragment'], 45, 50],
  [481, 510, 120000, 125000, ['godzilla_fragment'], 50, 55],
  [511, 540, 125000, 130000, ['godzilla_fragment'], 60, 60],
  [541, 570, 130000, 135000, ['godzilla_fragment'], 60, 60],
  [571, 600, 140000, 150000, ['white_angel_fragment'], 1, 1]];
function dcStat(f) { return { hp: 90000 * f, def: 33 * f, atk: 300 * f }; }
function dcPool() { return Object.keys(ENEMY_TYPES).filter(function (k) { var T = ENEMY_TYPES[k]; return T.boss && !T.creator && !T.cre; }); }
function dcFmt(n) { return Math.round(n).toLocaleString('en-US'); }

/* ---- the map: a plain dark arena ---- */
MAPS.push({ id: 'dcap', name: 'Dungeon Raid', min: 1, dcap: true, solo: true, boss: true, noNPC: true, noCamp: true, noAI: true, hub: false, R: 46, safeR: 0, tier: 9, portalAt: [0, 44], enemies: ['demon'],
  theme: { sky: 0x0c0a16, fog: [30, 120], hemi: [0xb8a8ff, 0x14101e, 0.85], sun: 0xa890ff, ground: '#16121f', speck: ['#221a33', '#18122a', '#2e2244'], mount: 0x120e1c, cloud: 0x2a2040 },
  build: function (g, m) {
    var rm = new THREE.MeshBasicMaterial({ color: 0xa890ff, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false });
    [[m.R - 4, m.R - 1.4], [20, 20.4], [34, 34.3]].forEach(function (r) { var ring = new THREE.Mesh(new THREE.RingGeometry(r[0], r[1], 72), rm); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05; g.add(ring); });
  } });

/* ---- boss + floors ---- */
function dcRemoveBoss() { var e = DC.boss; if (!e) return; DC.boss = null; var i = enemies.indexOf(e); if (i >= 0) { try { disposeChar(e.c); } catch (x) {} enemies.splice(i, 1); } }
function dcSpawn() {
  dcRemoveBoss();
  var keys = dcPool(), key; do { key = keys[Math.floor(Math.random() * keys.length)]; } while (keys.length > 1 && key === DC.lastKey); DC.lastKey = key;
  var e = makeEnemy(key, 0, 0, true); delete e.sid; var s = dcStat(DC.floor), base = ENEMY_TYPES[key];
  e.T = Object.assign({}, base, { hp: s.hp, def: s.def, atk: s.atk, xp: 0, gold: [0, 0], aggro: 300, name: base.name, lvl: base.lvl });
  e.hp = e.maxHp = s.hp; e.dcap = 1; e.pos.set(0, 0, 0); e.spawn.set(0, 0, 0); e.wx = 0; e.wz = 0; e.c.g.rotation.y = 0; e.state = 'chase';
  DC.boss = e; DC.left = DC_SECS; DC.phase = 'fight';
  showBanner('FLOOR ' + DC.floor, base.name + ' · ' + dcFmt(s.hp) + ' HP · 10:00');
  log('Floor ' + DC.floor + ': ' + base.name + ' (HP ' + dcFmt(s.hp) + ', Def ' + dcFmt(s.def) + ', Damage ' + dcFmt(s.atk) + ')', '#c9b8ff');
}
function dcHud() {
  var e = document.getElementById('dc-hud');
  if (!e) { e = document.createElement('div'); e.id = 'dc-hud'; document.body.appendChild(e); e.addEventListener('click', function (ev) { if (ev.target && ev.target.id === 'dc-exit') dcAskExit(); }); }
  return e;
}
function dcAskExit() { if (!DC.on || DC.phase === 'over') return; if (confirm('Leave Dungeon Raid? The run ends and you cannot enter again until tomorrow. Floors you cleared are paid.')) dcFail('You left the dungeon.'); }
function dcArrive() {
  DC.on = true; DC.go = false; DC.leaving = false; DC.floor = 1; DC.phase = 'intro'; DC.t = 4; DC.boss = null; DC.lastKey = ''; DC.failN = 0;
  P.pos.set(0, 0, 26); P.c.g.rotation.y = Math.PI; P.invuln = 4; P.dest = null; P.dead = false; P.hp = maxHp(); P.mp = maxMp();
  dcHud().style.display = 'block'; showBanner('DUNGEON RAID', 'Floor 1 starts in 4 seconds...');
  log('Dungeon Raid: one boss per floor, 10 minutes each. If you fail or leave, you cannot enter again until tomorrow.', '#c9b8ff');
}
function dcKilled(e) {                                  // called from killEnemy
  if (DC.phase !== 'fight') return;
  DC.phase = 'between'; DC.t = 3.2; pvpSend({ t: 'dck', f: DC.floor });
  if (DC.floor >= DC_MAX) { showBanner('DUNGEON CLEARED!', 'All 600 floors done!'); DC.t = 2; } else { showBanner('FLOOR ' + DC.floor + ' CLEARED', 'Next floor in 3 seconds - HP/MP restored'); }
  sfx('level');
}
function dcFail(msg) {
  if (!DC.on || DC.phase === 'over') return;
  DC.phase = 'over'; DC.msg = msg; DC.failT = 0; DC.failN = 0; dcRemoveBoss();
  if (P.dead) { P.dead = false; P.c.anim = null; try { P.c.rig.body.rotation.x = 0; P.c.rig.body.position.y = 0; } catch (x) {} $('death').style.display = 'none'; }
  P.hp = maxHp(); P.mp = maxMp(); P.invuln = 60; P.dest = null; P.target = null;
  showBanner('RUN OVER', msg); log('Dungeon Raid ended: ' + msg, '#ff9a9a');
  pvpSend({ t: 'dcf' });
}
function dcUpdate(dt) {
  var hud = document.getElementById('dc-hud'); if (!hud || !DC.on) return;
  if (DC.phase === 'intro') { DC.t -= dt; if (DC.t <= 0) dcSpawn(); }
  else if (DC.phase === 'fight') { DC.left -= dt; if (DC.left <= 0) { DC.left = 0; dcFail('Time is up on floor ' + DC.floor + '!'); } if (P.dead) dcFail('You were slain on floor ' + DC.floor + '.'); }
  else if (DC.phase === 'between') { DC.t -= dt; if (DC.t <= 0) { if (DC.floor >= DC_MAX) { dcFail('You cleared all 600 floors!'); } else { DC.floor++; P.hp = maxHp(); P.mp = maxMp(); P.invuln = 2; dcSpawn(); } } }
  else if (DC.phase === 'over') { DC.failT += dt; if (DC.failT > 6 && DC.failN < 3) { DC.failN++; DC.failT = 0; pvpSend({ t: 'dcf' }); } if (DC.failN >= 3 && DC.failT > 6 && !document.getElementById('dc-pop')) { log('Could not reach the server. Your rewards wait for you - log in again to claim them.', '#ffd54f'); dcLeave(); } }
  DC.hudT -= dt; if (DC.hudT > 0) return; DC.hudT = 0.2;
  var b = DC.boss, m = Math.floor(DC.left / 60), s = Math.floor(DC.left % 60);
  hud.innerHTML = '<div class="dc-top"><b>Dungeon Raid</b> · Floor <b>' + DC.floor + '</b>/' + DC_MAX + ' · <span class="' + (DC.left < 60 && DC.phase === 'fight' ? 'dc-red' : '') + '">' + (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s + '</span> <button id="dc-exit">Exit</button></div>' +
    (b && b.state !== 'dead' ? '<div class="dc-boss">' + b.T.name + '  ' + dcFmt(Math.max(0, b.hp)) + ' / ' + dcFmt(b.maxHp) + '<div class="dc-bar"><i style="width:' + Math.max(0, b.hp / b.maxHp * 100) + '%"></i></div></div>' : '');
}
function dcLeave() {
  if (!DC.on) return; var back = DC.prev && DC.prev !== 'dcap' && mapById(DC.prev) && canEnterMap(mapById(DC.prev)) ? DC.prev : 'starter';
  DC.leaving = true; DC.on = false; DC.phase = 'idle'; var h = document.getElementById('dc-hud'); if (h) h.style.display = 'none'; dcRemoveBoss(); P.invuln = 3;
  travelTo(back); setTimeout(function () { DC.leaving = false; }, 1500);
}

/* ---- reward popup (server paid) ---- */
function dcPopup(m) {
  if (document.getElementById('dc-pop')) return;
  var ov = document.createElement('div'); ov.id = 'dc-pop'; var card = document.createElement('div'); card.className = 'dc-card'; ov.appendChild(card);
  var ti = document.createElement('div'); ti.className = 'dc-ti'; ti.textContent = 'DUNGEON RAID REWARDS'; card.appendChild(ti);
  var fl = document.createElement('div'); fl.className = 'dc-fl'; fl.textContent = m.floors > 0 ? 'Floors cleared: ' + m.floors : 'No floor cleared - no rewards today.'; card.appendChild(fl);
  var rows = []; if (m.g > 0) rows.push(['💰 Gold', '+' + dcFmt(m.g)]);
  (m.it || []).forEach(function (x) { var it = ITEMS[x[0]]; rows.push([(it ? it.name : x[0]), '+' + dcFmt(x[1])]); });
  rows.forEach(function (r) { var d = document.createElement('div'); d.className = 'dc-row'; d.innerHTML = '<span></span><b></b>'; d.firstChild.textContent = r[0]; d.lastChild.textContent = r[1]; card.appendChild(d); });
  var b = document.createElement('button'); b.className = 'dc-claim'; b.textContent = m.floors > 0 ? 'Claim' : 'OK'; card.appendChild(b);
  var done = false;
  b.addEventListener('click', function () {
    if (done) return; done = true;
    if (m.g > 0) P.gold += m.g; (m.it || []).forEach(function (x) { try { giveItem(x[0], x[1] | 0); } catch (e) {} });
    pvpSend({ t: 'dcc' }); try { updateHud(); saveGame(); if (typeof cloudNow === 'function') cloudNow(); } catch (e) {}
    if (m.floors > 0) log('Dungeon Raid: claimed ' + (m.g > 0 ? dcFmt(m.g) + ' gold' : '') + (m.it || []).map(function (x) { return ', ' + dcFmt(x[1]) + ' ' + (ITEMS[x[0]] ? ITEMS[x[0]].name : x[0]); }).join(''), '#ffd54f');
    if (ov.parentNode) ov.parentNode.removeChild(ov); sfx('coin'); if (DC.on) dcLeave();
  });
  document.body.appendChild(ov); sfx('level');
}

/* ---- messages from the server ---- */
function dcOnMsg(m) {
  if (m.t === 'dci') { if (m.ok === 0) { DC.askedWs = null; DC.askT = 4; DC.status = null; DC.authN = (DC.authN | 0) + 1; if (DC.authN % 2 === 1) { try { pvpAuthTok(); } catch (e) {} } return true; } DC.status = { can: !!m.can, floors: m.floors | 0 }; if (ui.open === 'Dungeon Raid') rerender(); return true; }
  if (m.t === 'dcs') {
    if (!m.ok && /Sign in/.test(m.msg || '') && !DC.retried) { DC.retried = true; try { pvpAuthTok(); } catch (e) {} setTimeout(function () { pvpSend({ t: 'dcs' }); }, 1800); return true; }
    if (!m.ok) { DC.status = { can: false, floors: 0 }; log(m.msg || 'Dungeon Raid is not available.', '#ff9a9a'); showBanner('DUNGEON RAID', m.msg || 'Not available'); if (ui.open === 'Dungeon Raid') rerender(); return true; }
    DC.status = { can: false, floors: 0 }; DC.prev = curMap ? curMap.id : 'starter'; DC.go = true; closePanel(); travelTo('dcap'); return true;
  }
  if (m.t === 'dck') { if (m.ok === 0 && DC.on && DC.phase !== 'over') dcFail('The server did not accept that floor (out of sync).'); return true; }
  if (m.t === 'dcr') { dcPopup(m); return true; }
  if (m.t === 'dcd') return true;
  return false;
}
/* ask the server once per connection: is today's run still available, and is a reward waiting? (this also closes a run that was cut off by a lost connection) */
var dcAskAt = 0;
setInterval(function () {
  if (Date.now() - dcAskAt > 300000 && !DC.on) { dcAskAt = Date.now(); DC.askedWs = null; }      // re-check every 5 min (new day = task shows again)
  if (DC.askT > 0) { DC.askT -= 1; return; }
  if (PVP.ws && PVP.ws.readyState === 1 && DC.askedWs !== PVP.ws && !(DC.on && DC.phase !== 'over')) { DC.askedWs = PVP.ws; pvpSend({ t: 'dcq', in: DC.on ? 1 : 0 }); }
}, 1000);

/* ---- the entry panel (button under the quest tracker, left side) ---- */
function renderDC(body) {
  h('div', 'sec', 'Dungeon Raid · daily task', body);
  h('div', 'ds', 'A solo tower of up to 600 floors. Every floor is ONE random boss (no mobs) with 10 minutes to kill it. Floor 1: 90,000 HP · 33 Def · 300 Damage, every next floor is multiplied (floor 2 = x2, floor 3 = x3 ... floor 600 = x600).', body);
  h('div', 'ds', 'You can enter ONCE per day (resets at midnight PH time). If you fail (time up / killed) or leave, the run is over and the rewards of the floors you cleared are paid in a popup. Nothing drops from the bosses.', body);
  var st = DC.status, r = h('div', 'item', null, body), nm = h('div', 'nm', null, r);
  if (!(PVP.ws && PVP.ws.readyState === 1)) { h('div', null, 'Connecting to the game server...', nm); h('div', 'ds', 'Dungeon Raid needs the game server (it keeps your daily entry and pays the rewards).', nm); }
  else if (!st) h('div', null, 'Checking today...', nm);
  else if (st.can) { h('div', null, 'Ready: floor 1 waits for you.', nm); btn(r, 'Enter', function () { pvpSend({ t: 'dcs' }); }, { cls: 'good' }); }
  else h('div', null, 'You already used today\'s Dungeon Raid. Come back tomorrow (PH time).', nm);
  h('div', 'sec', 'Rewards per cleared floor', body);
  var nameOf = function (id) { return ITEMS[id] ? ITEMS[id].name : id; };
  DC_TIERS.forEach(function (t) { h('div', 'ds', 'Floor ' + t[0] + '-' + t[1] + ': ' + dcFmt(t[2]) + '-' + dcFmt(t[3]) + ' gold, ' + t[4].map(nameOf).join(' + ') + ' (' + (t[5] === t[6] ? t[5] : t[5] + '-' + t[6]) + ')', body); });
}
function openDungeonCapture() {
  if (curMap && curMap.dcap) return;
  DC.status = null; DC.askedWs = null; DC.askT = 0; openPanel('Dungeon Raid', renderDC);
  if (PVP.ws && PVP.ws.readyState === 1) { DC.askedWs = PVP.ws; pvpSend({ t: 'dcq', in: 0 }); }
}
function dcEnterNow() {                                 // tap = go straight in (no popup); the server answers with 'dcs'
  if (curMap && curMap.dcap) return;
  if (!(PVP.ws && PVP.ws.readyState === 1)) { log('Dungeon Raid needs the game server. Connecting... try again in a moment.', '#ff9a9a'); return; }
  DC.retried = false; try { pvpAuthTok(); } catch (e) {}
  setTimeout(function () { pvpSend({ t: 'dcs' }); }, 500);        // give the account check a moment so 'Sign in to the game server' does not show
}
function dcPlaceBtn() {                                 // its own box right under the Quest box (a separate task, not part of the quest list)
  var b = document.getElementById('dc-box'), tr = $('tracker'); if (!b || !tr) return;
  var vis = getComputedStyle(tr).display !== 'none' && !(curMap && curMap.dcap) && !(DC.status && !DC.status.can);      // hidden only when the server says today's run is used (unknown = shown, so it is never invisible)
  if (!vis) { b.style.display = 'none'; return; }
  var r = tr.getBoundingClientRect(); b.style.top = Math.round(r.bottom + 6) + 'px'; b.style.display = 'block';
}
function dcTrackerBtn() {
  if (document.getElementById('dc-box')) { dcPlaceBtn(); return; }
  var b = document.createElement('div'); b.id = 'dc-box'; b.textContent = '⚔ Dungeon Raid · Daily'; document.body.appendChild(b);
  b.addEventListener('click', function (e) { e.stopPropagation(); dcEnterNow(); });
  dcPlaceBtn();
}
(function () { var t0 = refreshMarkers; refreshMarkers = function () { t0.apply(this, arguments); dcTrackerBtn(); }; })();
setInterval(function () { try { dcPlaceBtn(); } catch (e) {} }, 700);
try { dcTrackerBtn(); } catch (e) {}
