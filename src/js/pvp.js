/* pvp.js - ONLINE PvP ARENA client. Talks to server/pvp_server.js over a WebSocket.
   Other real players appear as remote fighters (entries in `ais` flagged remote:true). Damage is computed by the attacker and applied by the victim. */
var PVP_SERVER_URL = 'wss://testgg-jh7k.onrender.com';          // <-- put your deployed server here, e.g. 'wss://my-pvp.onrender.com'  (players can also type it in Settings)
var PVP_DMG_MUL = 0.5;            // PvP damage scale (tune: lower = longer fights)
var PEERS = [];   // other real players in this map (in `ais` too, but only in the Online PvP Arena where they can be fought)
var PVP = { ws: null, on: false, fight: false, chk: 0, room: '', ws2: 0, id: 0, status: 'off', ping: 0, n: 0, top: [], tries: 0, sendT: 0, eqKey: '', pingT: 0, eqT: 0, hudT: 0, lastX: 0, lastZ: 0, spd: 0, retry: null };
var SERVERS = [
  { id: 'asia', name: 'Singapore (Southeast Asia)', url: 'wss://test-asia.onrender.com' },
  { id: 'us', name: 'Oregon (US West)', url: 'wss://testgg-jh7k.onrender.com' },
  { id: 'eu', name: 'Frankfurt (EU Central)', url: 'wss://test-v3-bif4.onrender.com' },
  { id: 'oh', name: 'Ohio (US East)', url: 'wss://testg-v4.onrender.com' },
  { id: 'va', name: 'Virginia (US East)', url: 'wss://testg-v5.onrender.com' }
];
function pvpSrv() {
  var s = S.srv; if (s === 'render') s = 'us';
  if (s && (s === 'custom' || SERVERS.some(function (x) { return x.id === s; }))) return s;
  if (S.pvpUrl && !SERVERS.some(function (x) { return x.url === S.pvpUrl || x.url + '/' === S.pvpUrl; })) return 'custom';
  return 'asia';
}
function pvpUrl() {
  var s = pvpSrv(); if (s === 'custom') return String(S.pvpUrl || '').trim();
  return SERVERS.filter(function (x) { return x.id === s; })[0].url;
}
function pvpSrvName() { var s = pvpSrv(); return s === 'custom' ? 'Custom' : SERVERS.filter(function (x) { return x.id === s; })[0].name; }
function pvpReconnect() {
  if (PVP.on || (curMap && pvpWanted(curMap))) { PVP.tries = 0; PVP.on = true; PVP.status = ''; PVP.ver = 0; if (PVP.ws) { try { PVP.ws.onclose = null; PVP.ws.close(); } catch (e) {} PVP.ws = null; } pvpClearPeers(); PVP.room = PVP.hidden ? 'x_' + curMap.id : curMap.id; PVP.fight = !!(curMap.online || curMap.arena) && !PVP.hidden; pvpConnect(); }
}
function pvpPing(url, cb) {
  var done = false, t0 = performance.now(), w;
  function fin(v) { if (done) return; done = true; try { w.close(); } catch (e) {} cb(v); }
  try { w = new WebSocket(url); } catch (e) { cb(-1); return; }
  w.onopen = function () { t0 = performance.now(); try { w.send(JSON.stringify({ t: 'p', ts: 1 })); } catch (e) {} };
  w.onmessage = function () { fin(Math.round(performance.now() - t0)); }; w.onerror = function () { fin(-1); };
  setTimeout(function () { fin(-1); }, 9000);
}
function pvpPeers() { return PEERS; }
function pvpPeer(id) { for (var i = 0; i < PEERS.length; i++) if (PEERS[i].pid === id) return PEERS[i]; return null; }
function pvpSend(o) { if (PVP.ws && PVP.ws.readyState === 1) { try { PVP.ws.send(JSON.stringify(o)); } catch (e) {} } }
function pvpEq() {                                              // my gear as BASE item ids (instance ids only exist on my own device)
  var o = {}; EQ_SLOTS.forEach(function (sl) { var id = P.equip[sl], it = id && ITEMS[id]; if (it) o[sl] = it.base || id; }); return o;
}
function pvpUp() { var o = {}; EQ_SLOTS.forEach(function (sl) { var id = P.equip[sl]; if (id && upgLvl(id) > 0) o[sl] = upgLvl(id); }); return o; }
function pvpCw() { return Object.assign({}, P.costumeWorn || {}, { _mt: (P.mounted && P.mountSel) ? P.mountSel : '', _pt: P.pet || '', _pe: (P.pet && P.pets[P.pet] && P.pets[P.pet].evo) ? 1 : 0, _up: pvpUp(), _em: P.emoNow || '', _dn: P.dance || '', _rk: rankIdx() + 1, _sc: P.school || '', _rb: P.reb | 0, _vp: (typeof vipInfo === 'function' && vipInfo()) ? vipInfo().lv : 0, _df: Math.round(defVal()), _gd: (typeof GUILD !== 'undefined' && GUILD.g) ? GUILD.g.name : '' }); }   // mount + pet + upgrade levels ride inside cw (no server change needed)
/* run fn() with the global P dressed as another player (look / gear / costumes / upgrade levels), then restore */
function pvpDress(L, eq, cw, fn) {
  if (lowFx()) { eq = { weapon: 'weapon0' }; cw = {}; }      // Low graphics: other players are drawn un-equipped (no gear models, costumes or wings) to save lag
  var sv = [P.look, P.equip, P.costumeWorn, P.upg], up = {}, e2 = eq || {}, w2 = Object.assign({}, cw || {}); delete w2._up; delete w2._em; delete w2._dn; delete w2._rk; delete w2._rb; delete w2._vp; delete w2._pe; delete w2._df; delete w2._gd; delete w2._sc;
  for (var sl in e2) if (cw && cw._up && cw._up[sl]) up[e2[sl]] = cw._up[sl] | 0;
  P.look = L; P.equip = e2; P.costumeWorn = w2; P.upg = up;
  try { fn(); } catch (e) {} finally { P.look = sv[0]; P.equip = sv[1]; P.costumeWorn = sv[2]; P.upg = sv[3]; }
}   // mount + pet ride inside cw (no server change needed)
function pvpMe() { return { uid: socUid(), name: P.name, lvl: P.lvl, look: P.look, eq: pvpEq(), cw: pvpCw(), mh: maxHp(), sc: P.school || '' }; }
/* proves to the server which account this is (Firebase login token) - the server only trusts a verified account id for the Market Place */
function pvpAuthTok() { try { if (typeof CLOUD !== 'undefined' && CLOUD.user && CLOUD.user.getIdToken) CLOUD.user.getIdToken().then(function (tok) { pvpSend({ t: 'auth', tok: tok }); }, function () {}); } catch (e) {} }
function pvpEqKey() { try { return JSON.stringify([pvpEq(), pvpCw(), P.look, P.lvl]); } catch (e) { return ''; } }

function pvpWanted(m) { return !!(m && !m.key && !m.moba && !m.solo); }          // every map except dungeons (and the scripted 5v5) shows other real players
function pvpMapEnter(m) {                                       // called by loadMap() after the map is built
  if (!P.named || /^hero$/i.test(P.name || '')) { PVP.on = false; return; }   // welcome / logged-out screen: no name yet -> never connect to the game server
  PVP.hidden = !pvpWanted(m);                                    // dungeons / 5v5: stay connected (party + guild) but see nobody
  if (PVP.hidden) { PVP.fight = false; PVP.room = 'x_' + m.id; pvpClearPeers(); if (!pvpUrl()) { PVP.on = false; return; } PVP.on = true; if (PVP.ws && PVP.ws.readyState === 1) { pvpSend(Object.assign({ t: 'map', b: BUILD_NO, map: PVP.room }, pvpMe())); } else if (!PVP.ws) { PVP.tries = 0; pvpConnect(); } return; }
  PVP.fight = !!(m.online || m.arena || m.gw); PVP.room = m.real ? rwRoom() : m.id; PVP.top = []; PVP.n = 0;
  if (m.gw) { gwSpawn(); GW.over = false; GW.cap = null; GW.own = ''; if (m.sw) swEnter(); else if (m.sv) log('☠ SURVIVAL REALM! Everyone is your enemy - kill 20 players before time runs out. Safe zones are at the top and bottom. No drops, no penalty.', '#ff9a7a'); else log('⚔ GUILD WAR! Capture the flag in the middle and hold it until time runs out. Safe zones are at the top and bottom. No drops, no penalty.', '#ffd27a'); }
  if (m.online) {
    var a = rand(0, TAU), r = rand(14, 44); P.pos.set(Math.cos(a) * r, 0, Math.sin(a) * r); P.invuln = 3;
    log('ONLINE PvP ARENA: fight real players! Free PK, no drops, no penalty.', '#7fd0ff');
    if (!pvpUrl()) { PVP.on = false; PVP.status = 'nourl'; openPanel('Game server', renderPvpServer); return; }
  }
  if (!pvpUrl()) { PVP.on = false; return; }
  PVP.on = true;
  if (PVP.ws && PVP.ws.readyState === 1) { pvpSend(Object.assign({ t: 'map', b: BUILD_NO, map: m.real ? rwRoom() : m.id }, pvpMe())); PVP.eqKey = pvpEqKey(); }
  else if (!PVP.ws) { PVP.tries = 0; pvpConnect(); }
}
function pvpLeave() {
  PVP.on = false; PVP.fight = false; PVP.room = ''; clearTimeout(PVP.retry); PVP.status = 'off';
  if (PVP.ws) { try { PVP.ws.onclose = null; PVP.ws.close(); } catch (e) {} PVP.ws = null; }
  pvpClearPeers();
  var h = $('pvp-hud'); if (h) h.style.display = 'none';
}
function pvpConnect() {
  if (!PVP.on) return;
  var url = pvpUrl(); if (!url) { PVP.status = 'nourl'; return; }
  clearTimeout(PVP.retry); PVP.status = 'connecting';
  var ws; try { ws = new WebSocket(url); } catch (e) { PVP.status = 'error'; pvpRetry(); return; }
  PVP.ws = ws;
  ws.onopen = function () { PVP.status = 'online'; PVP.tries = 0; pvpSend(Object.assign({ t: 'join', b: BUILD_NO, map: PVP.room }, pvpMe())); PVP.eqKey = pvpEqKey(); pvpAuthTok(); };
  ws.onmessage = function (e) { var m; try { m = JSON.parse(e.data); } catch (x) { return; } pvpOnMsg(m); };
  ws.onclose = function () { if (PVP.ws === ws) { PVP.ws = null; PVP.status = 'off'; pvpClearPeers(); if (PVP.on) { log('PvP server disconnected - reconnecting...', '#ff9a9a'); pvpRetry(); } } };
  ws.onerror = function () { PVP.status = 'error'; };
}
function pvpRetry() { if (!PVP.on) return; PVP.tries++; if (PVP.tries > 10) { PVP.status = 'failed'; log('Cannot reach the PvP server. Check the address in Settings, then re-enter the arena.', '#ff9a9a'); return; } clearTimeout(PVP.retry); PVP.retry = setTimeout(pvpConnect, Math.min(15000, 2000 * PVP.tries)); }
function pvpDropPet(a) { if (a.petObj) { scene.remove(a.petObj); try { disposeTree(a.petObj); } catch (e) {} a.petObj = null; a.pt = ''; } }
function pvpClearPeers() { while (PEERS.length) pvpRemovePeer(PEERS[0].pid, true); if (P.target && P.target.remote) P.target = null; }

/* ----- remote players ----- */
function pvpAddPeer(p) {
  if (!p || pvpPeer(p.id)) return;
  var L = Object.assign({ scale: 1, hairStyles: true, gear: true, pads: true, padColor: 0x8a97a6, skin: 0xf0c8a0, boots: 0x3a2a1a }, P.look, p.look || {});   // full player rig so costumes / wings / helmets / hair styles can be shown
  var c = newChar(L, p.name, p.lvl, (curMap && (curMap.online || curMap.arena || (curMap.gw && !gwAlly(p)))) ? '#ff9a7a' : '#9fe3ff', true, { kind: 'sword', color: 0x9b7653 });
  pvpDress(L, p.eq, p.cw, function () { applyEquipVisuals(c); c.shOn = null; });   // dress the model with the other player's look / gear
  c.sheath = true; c.pvpLook = L;
  c.g.position.set(p.x || 0, 0, p.z || 0); c.g.rotation.y = p.ry || 0;
  var a = { isAI: true, remote: true, pid: p.id, name: p.name, lvl: p.lvl, c: c, pos: c.g.position, state: 'alive', hostile: (curMap && (curMap.online || curMap.arena || (curMap.gw && !gwAlly(p)))) ? 1e9 : 0, hp: p.hp || 1, maxHp: p.mh || 1, mp: 0, maxMp: 0, atk: 0, def: 0, shield: 0, cd: {}, deadT: 0, tx: p.x || 0, tz: p.z || 0, tr: p.ry || 0, spd: 0,
    T: { name: p.name, lvl: p.lvl, scale: 1, boss: false, def: 0, atk: 0, xp: 0, gold: [0, 0] } };
  a.lk = p.look; a.eqb = p.eq; a.cwx = p.cw; a.lowD = lowFx();
  c.tag.draw(Math.max(0, a.hp / a.maxHp)); PEERS.push(a); ais.push(a); pvpExtras(a, p.cw || {});
}
function pvpRemovePeer(id) { var a = pvpPeer(id); if (!a) return; emoClear(a); pvpDropPet(a); scene.remove(a.c.g); if (a.c.tag && a.c.tag.spr) scene.remove(a.c.tag.spr); PEERS.splice(PEERS.indexOf(a), 1); var ix = ais.indexOf(a); if (ix >= 0) ais.splice(ix, 1); if (P.target === a) P.target = null; }
function pvpReskin(a, m) {
  a.lk = m.look; a.eqb = m.eq; a.cwx = m.cw; a.lowD = lowFx();
  var L = Object.assign({ scale: 1, hairStyles: true, gear: true, pads: true }, P.look, m.look || {});
  pvpDress(L, m.eq, m.cw, function () { applyEquipVisuals(a.c); a.c.shOn = null; });
  a.lvl = m.lvl || a.lvl; a.c.lvl = a.lvl; a.T.lvl = a.lvl; a.c.tag.draw(Math.max(0, a.hp / a.maxHp)); pvpExtras(a, m.cw || {});
}

/* ----- other players' mount + pet ----- */
function pkTagRed(a) {       // Free PK time: other players' names turn red (back to white when it ends)
  var r = false; try { r = !!(pkFree() && pkMap()); } catch (e) {}
  if (r !== !!a.c.pkRed) { a.c.pkRed = r; try { a.c.tag.draw(); } catch (e) {} }
}
function pvpExtras(a, cw) {
  a.def = +(cw && cw._df) || 0;      // victim's defence, so my damage number matches what they take
  var gd = (cw && cw._gd) || ''; if (gd !== (a.c.guildTxt || '')) { a.c.guildTxt = gd; try { a.c.tag.draw(); } catch (e) {} }
  var foe = !!(curMap && curMap.gw && typeof gwAlly === 'function' && !gwAlly({ cw: cw })); if (foe !== !!a.c.gwFoe) { a.c.gwFoe = foe; try { a.c.tag.draw(); } catch (e) {} }
  setTagSchool(a.c, (cw && SCHOOLS[cw._sc]) ? cw._sc : '');
  pkTagRed(a);
  emoPeer(a, cw); rankTagPeer(a.c, cw); a.c.dance = (cw && cw._dn) || '';
  var mt = (!lowFx() && cw._mt && MOUNTS[cw._mt]) ? cw._mt : '', pt = (!lowFx() && cw._pt && PETS[cw._pt]) ? cw._pt : '', c = a.c;
  if (mt !== (a.mt || '')) {
    if (a.mount && (!mt || a.mt !== mt)) { c.g.remove(a.mount.g); a.mount = null; }
    if (mt && !a.mount) { try { a.mount = makeMountById(mt); c.g.add(a.mount.g); } catch (e) { a.mount = null; } }
    a.mt = mt; c.forceSheath = !!mt;
    if (!mt) c.rig.body.position.y = 0;
    if (c.tag && c.tag.spr) tagSetLift(c, mt ? 0.15 + mountHover(mt) : 0);
  }
  var pe = (pt && cw._pe) ? 1 : 0;       // evolved pet: x2 size + glow, the same as the owner sees it
  if (pt !== (a.pt || '') || pe !== (a.pe || 0)) {
    pvpDropPet(a);
    if (pt) { try { a.petObj = buildPetModel(pt); a.petObj.userData.base = a.petObj.scale.x; a.petObj.position.set(a.pos.x - 1.5, 0, a.pos.z + 1.5); scene.add(a.petObj); } catch (e) { a.petObj = null; } }
    a.pt = pt; a.pe = pe;
  }
}
function pvpMountAnim(a, dt) {     // same riding pose as updateMount() but for a remote rider
  var m = a.mount; if (!m) return;
  if (!a.mt) { m.g.visible = false; return; }
  var c = a.c, r = c.rig, t = performance.now() / 1000, mv = c.mv, ph = c.phase * 0.9, hov = mountHover(a.mt) ? mountHover(a.mt) + Math.sin(t * 2.4) * 0.1 : 0;
  m.g.visible = true;
  mountRiderPose(r, m, hov);
  for (var i = 0; i < m.tail.length; i++) m.tail[i].rotation.y = Math.sin(t * (2.2 + mv * 5) - i * 0.7) * (0.12 + 0.2 * mv);
  for (var k = 0; k < m.legs.length; k++) m.legs[k].rotation.x = Math.sin(ph + (k === 0 || k === 3 ? 0 : Math.PI)) * 0.6 * Math.min(1, mv);
  mountAnim(m, a.mt, t, mv, ph, hov);
}
function pvpPetAnim(a, dt) {       // pet follows its owner (simplified updatePets)
  var o = a.petObj; if (!o) return;
  var r = a.c.g.rotation.y, fx = Math.sin(r), fz = Math.cos(r), id = a.pt, side = (id === 'chicken' || id === 'dog') ? -1 : 1;
  var tx = a.pos.x - fx * 1.7 + Math.cos(r) * 1.1 * side, tz = a.pos.z - fz * 1.7 - Math.sin(r) * 1.1 * side, dx = tx - o.position.x, dz = tz - o.position.z, d = Math.hypot(dx, dz);
  if (d > 22) { o.position.x = tx; o.position.z = tz; d = 0; dx = dz = 0; }
  if (d > 0.05) { var st = Math.min(d, (4 + d * 3) * dt); o.position.x += dx / d * st; o.position.z += dz / d * st; o.rotation.y = Math.atan2(dx, dz); }
  var evS = (o.userData.base || o.scale.x) * (a.pe ? 2 : 1); o.userData.cur = evS; o.scale.setScalar(evS); if (a.pe) petEvoVisual(o, true, dt);
  var mov = d > 0.6, t = performance.now() / 1000;
  if (id === 'chicken') o.position.y = mov ? Math.abs(Math.sin(t * 14)) * 0.08 : 0;
  else if (id === 'dog') o.position.y = mov ? Math.abs(Math.sin(t * 12)) * 0.06 : 0;
  else if (id === 'bird') o.position.y = 1.7 + Math.sin(t * 2.2) * 0.12;
  else if (id === 'fairy') o.position.y = 1.9 + Math.sin(t * 2.6) * 0.15;
  else { o.position.y = 1.6 + Math.sin(t * 2.4) * 0.14; o.rotation.z = Math.sin(t * 1.7) * 0.08; }
  o.visible = a.c.g.visible && a.state !== 'dead';
}
/* ----- admin messages from the server: reload everyone, maintenance, drop rollback ----- */
function adminMsg(m) {
  if (m.t === 'noname') { PVP.on = false; clearTimeout(PVP.retry); return; }
  if (m.t === 'ban') { banScreen(m.msg); return; }
  if (m.t === 'reload') {
    log('The game was updated - reloading...', '#ffd24a');
    try { saveGame(); } catch (e) {}
    var go = function () { location.reload(); };
    setTimeout(function () { try { if (typeof cloudPush === 'function' && typeof CLOUD !== 'undefined' && CLOUD.dirty) cloudPush(true).then(go, go); else go(); } catch (e) { go(); } }, 1500 + Math.random() * 5000);
  } else if (m.t === 'maint') {
    PVP.on = false; clearTimeout(PVP.retry); try { saveGame(); } catch (e) {}
    if (document.getElementById('maint-ov')) return;
    var o = document.createElement('div'); o.id = 'maint-ov'; o.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:99999;background:rgba(8,10,20,.96);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;font:16px sans-serif';
    var t = document.createElement('div'); t.style.cssText = 'font-size:22px;font-weight:bold;color:#ffd24a;margin-bottom:12px'; t.textContent = 'Under Maintenance'; o.appendChild(t);
    var d = document.createElement('div'); d.style.cssText = 'max-width:320px;margin-bottom:18px'; d.textContent = String(m.msg || 'Please come back soon.'); o.appendChild(d);
    var b = document.createElement('button'); b.textContent = 'Reload'; b.style.cssText = 'padding:10px 26px;font-size:16px;border-radius:8px;border:0;background:#ffd24a;color:#222'; b.onclick = function () { location.reload(); }; o.appendChild(b);
    document.body.appendChild(o);
  } else if (m.t === 'adj') {                  // admin adjustment: add / remove gold, diamonds, items (negative = remove)
    var akey = 'adj_done', adone = []; try { adone = JSON.parse(localStorage.getItem(akey) || '[]'); } catch (e) {}
    if (adone.indexOf(m.k) < 0) {
      var rg = 0, rd = 0, rn = 0, gm = 0, dm = 0, g0 = m.g | 0, d0 = m.d | 0;
      if (g0) { var nowG = P.gold, newG = Math.max(0, nowG + g0); rg = newG - nowG; if (g0 < 0) gm = Math.max(0, -g0 + rg); P.gold = newG; }
      if (d0) { var nowD = P.diamonds, newD = Math.max(0, nowD + d0); rd = newD - nowD; if (d0 < 0) dm = Math.max(0, -d0 + rd); P.diamonds = newD; }
      var aid = String(m.it || ''), an = m.n | 0, ait = ITEMS[aid];
      var acd = COSTUME_DEFS[aid];
      if (aid && acd) {                      // costumes (shop costumes and Item Editor costumes such as cos_ed_wings_002_5200)
        if (an > 0) { if (P.costumes.indexOf(aid) < 0) { P.costumes.push(aid); rn = 1; } }
        else if (an < 0) { var ci = P.costumes.indexOf(aid); if (ci >= 0) { P.costumes.splice(ci, 1); for (var cs in P.costumeWorn) if (P.costumeWorn[cs] === aid) delete P.costumeWorn[cs]; rn = -1; try { applyEquipVisuals(); } catch (e) {} } }
      }
      else if (aid && !ait && /^box_[A-Za-z0-9_\-]{1,40}$/.test(aid) && typeof boxEnsure === 'function') {      // Firebase box whose contents have not loaded yet: still hand over the box
        boxEnsure(aid); ait = ITEMS[aid]; var hv = P.inv[aid] | 0;
        if (an > 0) { P.inv[aid] = hv + an; rn = an; } else if (an < 0) { var tk3 = Math.min(hv, -an); P.inv[aid] = hv - tk3; if (P.inv[aid] <= 0) delete P.inv[aid]; rn = -tk3; }
      }
      else if (aid && an > 0 && ait) { try { giveItem(aid, an); rn = an; } catch (e) {} }
      else if (aid && an < 0 && ait) {
        var left2 = -an, took2 = 0;
        if (ait.type === 'potion' || ait.type === 'material') { var have2 = P.inv[aid] | 0, tk2 = Math.min(have2, left2); if (tk2 > 0) { P.inv[aid] = have2 - tk2; if (P.inv[aid] <= 0) delete P.inv[aid]; } took2 = tk2; }
        else {
          var inst2 = P.owned.filter(function (x) { return x === aid || (ITEMS[x] && ITEMS[x].base === aid); });
          inst2.sort(function (a, b) { var ea = EQ_SLOTS.some(function (sl) { return P.equip[sl] === a; }) ? 1 : 0, eb = EQ_SLOTS.some(function (sl) { return P.equip[sl] === b; }) ? 1 : 0; return ea - eb; });
          inst2.forEach(function (x) {
            if (took2 >= left2) return;
            EQ_SLOTS.forEach(function (sl) { if (P.equip[sl] === x) P.equip[sl] = (sl === 'weapon') ? 'weapon0' : null; });
            if (typeof removeInstance === 'function' && ITEMS[x] && ITEMS[x].base) removeInstance(x); else { var i2 = P.owned.indexOf(x); if (i2 >= 0) P.owned.splice(i2, 1); }
            took2++;
          });
          try { applyEquipVisuals(); } catch (e) {}
        }
        rn = -took2;
      }
      adone.push(m.k); try { localStorage.setItem(akey, JSON.stringify(adone.slice(-60))); } catch (e) {}
      log('Admin correction: ' + [g0 ? (rg >= 0 ? '+' : '') + rg + ' gold' : '', d0 ? (rd >= 0 ? '+' : '') + rd + ' diamonds' : '', rn ? (rn > 0 ? '+' : '') + rn + ' x ' + (ait ? ait.name : acd ? acd.name : aid) : ''].filter(Boolean).join(', '), '#ff9a9a');
      try { updateHud(); saveGame(); if (typeof cloudPush === 'function' && typeof CLOUD !== 'undefined') { CLOUD.dirty = true; cloudPush(true); } } catch (e) {}
      try { var mt = [g0 ? (rg >= 0 ? '+' : '') + rg.toLocaleString('en-US') + ' Gold' : '', d0 ? (rd >= 0 ? '+' : '') + rd.toLocaleString('en-US') + ' Diamonds' : '', rn ? (rn > 0 ? '+' : '') + rn + ' x ' + (ait ? ait.name : acd ? acd.name : aid) : ''].filter(Boolean).join(', '); if (mt) mailAdd((g0 < 0 || d0 < 0 || rn < 0) ? 'Admin correction' : 'Gift from the Admin', mt + (g0 > 0 || d0 > 0 || rn > 0 ? '  - already added to your account. Enjoy!' : ''), 'adj' + m.k); } catch (e) {}
      pvpSend({ t: 'adjok', k: m.k, g: rg, d: rd, n: rn, gm: gm, dm: dm });
    } else pvpSend({ t: 'adjok', k: m.k, g: 0, d: 0, n: 0 });
  } else if (m.t === 'mail') {                 // server mailbox notice (e.g. item sold while you were offline)
    try { mailAdd(String(m.ti || 'Message'), String(m.m || ''), String(m.k || '')); } catch (e) {}
  } else if (m.t === 'rv') {
    var key = 'rv_done', done = []; try { done = JSON.parse(localStorage.getItem(key) || '[]'); } catch (e) {}
    if (done.indexOf(m.k) < 0) {
      var id = String(m.it || ''), left = Math.max(0, m.n | 0), took = 0, it = ITEMS[id];
      if (it && (it.type === 'potion' || it.type === 'material')) { var have = P.inv[id] | 0, tk = Math.min(have, left); if (tk > 0) { P.inv[id] = have - tk; if (P.inv[id] <= 0) delete P.inv[id]; } took = tk; }
      else {
        var inst = P.owned.filter(function (x) { return x === id || (ITEMS[x] && ITEMS[x].base === id); });
        inst.sort(function (a, b) { var ea = EQ_SLOTS.some(function (sl) { return P.equip[sl] === a; }) ? 1 : 0, eb = EQ_SLOTS.some(function (sl) { return P.equip[sl] === b; }) ? 1 : 0; return ea - eb; });
        inst.forEach(function (x) {
          if (took >= left) return;
          EQ_SLOTS.forEach(function (sl) { if (P.equip[sl] === x) P.equip[sl] = (sl === 'weapon') ? 'weapon0' : null; });
          if (typeof removeInstance === 'function' && ITEMS[x] && ITEMS[x].base) removeInstance(x); else { var i = P.owned.indexOf(x); if (i >= 0) P.owned.splice(i, 1); }
          took++;
        });
        try { applyEquipVisuals(); } catch (e) {}
      }
      done.push(m.k); try { localStorage.setItem(key, JSON.stringify(done.slice(-60))); } catch (e) {}
      if (took > 0) { log('Admin correction: removed ' + took + ' x ' + (it ? it.name : id) + ' (bug drops).', '#ff9a9a'); try { saveGame(); if (typeof cloudPush === 'function' && typeof CLOUD !== 'undefined') { CLOUD.dirty = true; cloudPush(true); } } catch (e) {} }
    }
    pvpSend({ t: 'rvok', k: m.k });
  }
}
function pvpOnMsg(m) {
  if (typeof gwOnMsg === 'function' && m.t && m.t.indexOf('gw') === 0 && gwOnMsg(m)) return;
  if (typeof svOnMsg === 'function' && m.t && m.t.indexOf('sv') === 0 && svOnMsg(m)) return;
  if (m.t === 'gpb' || m.t === 'gpf' || m.t === 'gps' || m.t === 'gpd' || m.t === 'gph' || m.t === 'gpc') { try { gpOnMsg(m); } catch (e) {} return; }
  if (m.t === 'rdm') { try { rdmOnMsg(m); } catch (e) {} return; }
  if (m.t === 'bxo') { try { boxOnMsg(m); } catch (e) {} return; }
  if (typeof evOnMsg === 'function' && m.t && m.t.indexOf('ev') === 0 && evOnMsg(m)) return;
  if (typeof creOnMsg === 'function' && m.t && m.t.indexOf('cr') === 0 && creOnMsg(m)) return;
  if (typeof dcOnMsg === 'function' && m.t && m.t.indexOf('dc') === 0 && dcOnMsg(m)) return;
  if (typeof socialOnMsg === 'function' && socialOnMsg(m)) return;
  if (typeof lootOnMsg === 'function' && lootOnMsg(m)) return;
  if (typeof tradeOnMsg === 'function' && m.t && (m.t === 'tq' || m.t === 'ta' || m.t === 'tn' || m.t === 'to' || m.t === 'tl' || m.t === 'tc' || m.t === 'tx' || m.t === 'trb') && tradeOnMsg(m)) return;
  if (typeof viewOnMsg === 'function' && (m.t === 'vq' || m.t === 'vr') && viewOnMsg(m)) return;
  if (typeof duelOnMsg === 'function' && m.t && m.t.length === 2 && m.t.charAt(0) === 'd' && duelOnMsg(m)) return;
  if (typeof marketOnMsg === 'function' && m.t && m.t.indexOf('mx') === 0 && marketOnMsg(m)) return;
  if (m.t === 'reload' || m.t === 'maint' || m.t === 'rv' || m.t === 'adj' || m.t === 'mail' || m.t === 'ban' || m.t === 'noname') { adminMsg(m); return; }
  if (m.t === 'w') {                                            // welcome: my id + spawn + players already inside
    if (!m.v || m.v < 2) { if (!(curMap && curMap.online)) { log('Your server is the old version, so other players cannot be shown here. Update server/pvp_server.js to enable multiplayer in every map.', '#ffb86b'); pvpLeave(); PVP.status = 'oldsrv'; return; } }
    PVP.id = m.id; PVP.top = m.top || []; pvpClearPeers(); PVP.ver = m.v | 0; PVP.wAt = performance.now();
    if (PVP.hidden) return;
    if (curMap && curMap.online) { P.pos.set(m.x, 0, m.z); P.invuln = 3; }
    (m.dead || []).forEach(function (d) { mobSyncApply(d[0], d[1], true); });
    lootClear(); (m.loot || []).forEach(lootAdd);
    (m.players || []).forEach(pvpAddPeer); if (curMap && curMap.online) log('Connected to the PvP server. Players in arena: ' + ((m.players || []).length + 1), '#7fd0ff');
  } else if (m.t === 'j') { pvpAddPeer(m.p); if (PVP.fight) log(m.p.name + ' (Lv' + m.p.lvl + ') entered the arena.', '#9fd8ff'); }
  else if (m.t === 'l') { var lp = pvpPeer(m.id); if (lp && PVP.fight) log(lp.name + ' left the arena.', '#9fd8ff'); pvpRemovePeer(m.id); }
  else if (m.t === 's') {
    var a = pvpPeer(m.id); if (!a) return;
    a.tx = m.x; a.tz = m.z; a.tr = m.r; a.ty = m.y || 0; a.hp = m.hp; a.maxHp = m.mh; a.spd = m.m || 0;
    if (a.state === 'dead' && m.hp > 0 && a.deadT > 1.2) { a.state = 'alive'; a.c.anim = null; a.c.g.visible = true; a.c.rig.body.rotation.x = 0; a.c.rig.body.position.y = 0; a.pos.set(m.x, 0, m.z); a.c.tag.spr.visible = true; }
    if (a.state !== 'dead') a.c.tag.draw(Math.max(0, a.hp / a.maxHp));
  } else if (m.t === 'a') {
    var b = pvpPeer(m.id); if (!b || b.state === 'dead') return;
    if (Math.abs((b.ty || 0) - (P.pos.y || 0)) > 4) return;      // another floor: no animation / effects here
    if (m.sk) { pvpSkillFx(b, m.sk, m.x, m.z); return; }       // a skill cast: its own animation + effects
    if (m.k && m.k !== 'death') startAnim(b.c, m.k, m.d || 0.5);
  } else if (m.t === 'e') { var q = pvpPeer(m.id); if (q) pvpReskin(q, m); }
  else if (m.t === 'h') pvpTakeHit(m);
  else if (m.t === 'k') {
    var v = pvpPeer(m.victim); if (v) { v.state = 'dead'; v.deadT = 0; v.hp = 0; startDeath(v.c, v.pos); v.c.tag.spr.visible = false; if (P.target === v) P.target = null; }
    if (m.killer === PVP.id) { log('You defeated ' + m.vn + '!', '#ffb84a'); sfx('level'); if (pkMap() && v && v.pkStart && !pkFree()) { pkAdd(0.4); log('PK Penalty +0.4% (now ' + P.pkp.toFixed(1) + '%).', '#ff9a6a'); spawnText('PK Penalty +0.4%', P.pos, 'fl hurt', 3); } }
    else if (m.victim === PVP.id) log('You were defeated by ' + (m.kn || 'someone') + '.', '#ff7a7a');
    else log(m.kn + ' defeated ' + m.vn, '#c9b8ff');
    [m.killer, m.victim].forEach(function (id) { var q = pvpPeer(id); if (q) q.pkStart = 0; if (q && q.hostile < 1e8) { q.hostile = 0; if (P.target === q) P.target = null; } });   // after a death PK mode ends: nobody can attack again until PK is pressed
    if (m.victim === PVP.id) pvpPeers().forEach(function (q) { if (q.hostile < 1e8) q.hostile = 0; });
    PVP.top = m.top || PVP.top;
  } else if (m.t === 'ms' || m.t === 'mr' || m.t === 'md' || m.t === 'mh') { mobSyncIn(m);
  } else if (m.t === 'sl' || m.t === 'slx') { slayerNet(m);
  } else if (m.t === 'mk') { mobSyncApply(m.s, m.rt, false, m.c);
  } else if (m.t === 'top') { PVP.top = m.top || []; PVP.n = m.n || PVP.n; }
  else if (m.t === 'p') { PVP.ping = Math.round(performance.now() - m.ts); PVP.n = m.n || PVP.n; }
  else if (m.t === 'full') { log('The PvP arena is full (40 players). Try again later.', '#ff9a9a'); PVP.on = false; }
}
/* ----- combat ----- */
function pvpHit(e, base, o) {                                   // called from hurtEnemy() when the target is a remote player
  if (e.state === 'dead' || !PVP.ws || PVP.ws.readyState !== 1) return 0;
  if (duelBlocks(e.pid)) return 0;                               // in a duel: only hit your opponent; right after a duel: no more hits
  if (curMap && curMap.ghall && !(DUEL.on && e.pid === DUEL.opp)) return 0;   // Guild Hall: duels only, no PK
  if (!(e.hostile > 0)) return 0;                                // normal maps: press PK on the player first
  if ((inSafeZone() && !(o && o.pet)) || aiInSafe(e)) return 0;                     // no PK inside a safe zone (the Guild Pet may strike from my base)
  if (e.hostile < 1e8) e.hostile = 60;
  var crit = (o && o.pet) ? Math.random() < o.cc : Math.random() < critChance(), mult = (o && o.execute && e.hp < e.maxHp * 0.35) ? o.execute : 1;
  var d = Math.max(1, Math.round(base * mult * rand(0.9, 1.1) * (crit ? ((o && o.pet) ? o.cm : critMul()) : 1)));
  pvpSend({ t: 'h', to: e.pid, d: d, c: crit ? 1 : 0 });
  var shown = Math.max(1, Math.round(d * PVP_DMG_MUL - (e.def || 0) * 0.5));   // same formula the victim uses in pvpTakeHit
  e.c.flash = 0.12; e.c.hitT = 0.2; P.lastCombat = gameTime;
  spawnText(String(shown), e.pos, crit ? 'fl crit' : 'fl dmg', 2.1); burst({ x: e.pos.x, y: 1.1, z: e.pos.z }, (o && o.color) || (crit ? 0xffa726 : 0xff5a4a), crit ? 10 : 6, 3, 4); sfx(crit ? 'crit' : 'hit');
  return shown;
}
function pvpTakeHit(m) {
  if (duelBlocks(m.from)) return;                                // duelists can't be PK'd by others, and late hits after a duel never hurt
  if (curMap && curMap.ghall && !(DUEL.on && m.from === DUEL.opp)) return;      // Guild Hall: duels only, no PK
  var atk = pvpPeer(m.from); if (atk && atk.hostile < 1e8) { atk.hostile = 60; atk.hitMeAt = gameTime; }      // whoever hits me is PK-flagged for me, so I can hit back and defend myself
  if (P.dead || P.invuln > 0 || !PVP.on || inSafeZone()) return;
  if (evaDodge()) { spawnText('Miss', P.pos, 'fl info', 2.5); return; }
  var dmg = Math.max(1, Math.round(m.d * PVP_DMG_MUL - defVal() * 0.5));
  dmg = absorbDmg(dmg);
  if (P.shield > 0) { var ab = Math.min(P.shield, dmg); P.shield -= ab; dmg -= ab; spawnText('Block ' + ab, P.pos, 'fl info', 2.5); }
  P.c.flash = 0.12; P.c.hitT = 0.2; P.lastCombat = gameTime; sfx('hurt');
  if (dmg <= 0) return;
  P.hp -= dmg; spawnText('-' + dmg, P.pos, m.c ? 'fl crit' : 'fl hurt', 2.2);
  var vg = $('vignette'); vg.style.opacity = '1'; setTimeout(function () { vg.style.opacity = '0'; }, 160);
  if (P.hp <= 0 && duelHit(m)) return;
  if (P.hp <= 0) { P.hp = 0; pvpSend({ t: 'k', by: m.from }); playerDie(m.n || 'a player'); }
}
/* ----- other players' skills: visual-only copy of the AI skill effects (no damage; damage is sent as 'h' hits) ----- */
function pvpSkill(id, x, z) { if (PVP.on) PVP.skT = performance.now(); if (PVP.on) pvpSend({ t: 'a', k: 'cast', d: 0.6, sk: id, x: +x.toFixed(1), z: +z.toFixed(1) }); }
/* Full-effect replay: run the REAL skill code with the global P swapped for a ghost of the caster. Damage / logs / network are stubbed, and delayed effects keep the ghost. */
var PVP_GH = { on: false };
function pvpGhEnter(b, tx, tz) {
  var s = { P: P, hurtEnemy: hurtEnemy, eachEnemy: eachEnemy, autoTarget: autoTarget, skillTarget: skillTarget, snapFaceTo: snapFaceTo, log: log, schedule: schedule, pvpAnim: pvpAnim, fl: fxList, nest: PVP_GH.on };
  var G = b.ghost; if (!G) { G = b.ghost = Object.create(s.P); }
  G.pos = b.pos; G.c = b.c; G.dead = false; G.buffs = []; G.shield = 0; G.hot = null; G.target = null; G.hp = Math.max(1, b.hp || 1); G.mp = 9999; G.skcd = {}; G.cd = { skillRefund: false }; G.equip = b.eq || s.P.equip;
  var fake = { pos: { x: tx, z: tz }, state: 'alive', hp: 1, maxHp: 1, c: { g: { rotation: { y: 0 } }, rig: {} }, T: { scale: 1, lvl: 1, name: '' }, remote: true };
  P = G; PVP_GH.on = true;
  hurtEnemy = function () { return 0; }; eachEnemy = function () {}; autoTarget = function () { return fake; }; skillTarget = function () { return fake; }; snapFaceTo = function () {}; log = function () {}; pvpAnim = function () {};
  schedule = function (d, fn) { s.schedule(d, function () { var s2 = pvpGhEnter(b, tx, tz); try { fn(); } finally { pvpGhLeave(s2); } }); };
  s.fl.push = function (o) { if (o && o.update) { var u = o.update; o.update = function () { var s3 = pvpGhEnter(b, tx, tz); try { return u.apply(this, arguments); } finally { pvpGhLeave(s3); } }; } return Array.prototype.push.call(s.fl, o); };
  return s;
}
function pvpGhLeave(s) {
  delete s.fl.push; P = s.P; hurtEnemy = s.hurtEnemy; eachEnemy = s.eachEnemy; autoTarget = s.autoTarget; skillTarget = s.skillTarget; snapFaceTo = s.snapFaceTo; log = s.log; schedule = s.schedule; pvpAnim = s.pvpAnim; PVP_GH.on = s.nest;
}
function pvpSkillFx(b, id, tx, tz) {
  var sk = SKILLS[id]; if (!sk || b.state === 'dead') return;
  if (Math.abs((b.pos.y || 0) - (P.pos.y || 0)) > 4) return;      // cast on another floor: do not show it here
  if (!isFinite(tx) || !isFinite(tz) || (!tx && !tz)) { var f0 = b.c.g.rotation.y; tx = b.pos.x + Math.sin(f0) * 6; tz = b.pos.z + Math.cos(f0) * 6; }
  if (SKILL_EXEC[sk.kind] && !PVP_GH.on) {
    if (distP(b.pos) > 90) return;
    var gs = pvpGhEnter(b, tx, tz);
    try { b.c.g.rotation.y = Math.atan2(tx - b.pos.x, tz - b.pos.z); SKILL_EXEC[sk.kind](sk); return; } catch (e) { /* fall back to the simple effects below */ } finally { pvpGhLeave(gs); }
  }
  var near = distP(b.pos) < 70, px = b.pos.x, pz = b.pos.z;
  if (!isFinite(tx) || !isFinite(tz) || (!tx && !tz)) { var f = b.c.g.rotation.y; tx = px + Math.sin(f) * 6; tz = pz + Math.cos(f) * 6; }
  var col = sk.color || 0xff9a3a;
  if (near) sfx(sk.kind === 'heal' || sk.kind === 'hot' ? 'heal' : 'skill');
  switch (sk.kind) {
    case 'cone': startAnim(b.c, 'attack', 0.55); if (near) slashFx(px, pz, b.c.g.rotation.y, col, sk.range || 3, sk.cone || 1.6); break;
    case 'aoe': startAnim(b.c, 'spin', 0.7); if (near) { ringFx(px, pz, sk.radius, col, 0.5); schedule(0.3, function () { ringFx(px, pz, sk.radius, col, 0.35); }); if (sk.radius > 8) pillarFx(px, pz, col); } break;
    case 'bolt': startAnim(b.c, 'cast', 0.6); if (near) { orbFx(px, pz, tx, tz, col, 0.22); schedule(0.22, function () { ringFx(tx, tz, 2, col, 0.3); }); } break;
    case 'chain': startAnim(b.c, 'cast', 0.6); if (near) orbFx(px, pz, tx, tz, 0xdff3ff, 0.12); break;
    case 'meteor':
      startAnim(b.c, 'cast', 0.8);
      if (near) { ringFx(tx, tz, sk.radius, 0xff5a1a, sk.delay); schedule(sk.delay, function () { ringFx(tx, tz, sk.radius, 0xffa040, 0.5); pillarFx(tx, tz, 0xff6a1a); burst({ x: tx, y: 1, z: tz }, 0xff8a2a, 22, 6, 7); }); } break;
    case 'step': startAnim(b.c, 'attack', 0.5); if (near) { burst({ x: px, y: 1, z: pz }, 0x6a3aff, 12, 3, 4); slashFx(px, pz, b.c.g.rotation.y, 0xaa77ff, 3, 2); } break;
    case 'storm': startAnim(b.c, 'cast', 0.9); if (near) { ringFx(px, pz, sk.radius, col, 0.8); for (var i = 0; i < 5; i++) (function (i) { schedule(0.3 + i * 0.25, function () { var a2 = rand(0, TAU), r = rand(1, sk.radius); lightningFx(px + Math.cos(a2) * r, pz + Math.sin(a2) * r, col); }); })(i); } break;
    case 'anvil': startAnim(b.c, 'cast', 0.9); if (near) { ringFx(tx, tz, sk.radius, 0x9aa3ad, 0.9); for (var q = 0; q < 4; q++) (function (q) { schedule(0.3 + q * 0.2, function () { var x = tx + rand(-3, 3), z = tz + rand(-3, 3); ringFx(x, z, 2.5, 0xcfd5dc, 0.35); burst({ x: x, y: 0.5, z: z }, 0xb0b6bf, 8, 4, 3); }); })(q); } break;
    case 'starfall': startAnim(b.c, 'cast', 0.9); if (near) { ringFx(tx, tz, sk.radius, 0xffe066, 1.2); for (var j = 0; j < 6; j++) (function (j) { schedule(0.2 + j * 0.15, function () { lightningFx(tx + rand(-4, 4), tz + rand(-4, 4), 0xffe066); }); })(j); } break;
    case 'hsword': startAnim(b.c, 'cast', 0.9); if (near) { ringFx(tx, tz, sk.radius, 0xfff2a0, 0.9); schedule(0.9, function () { ringFx(tx, tz, sk.radius, 0xffffff, 0.5); pillarFx(tx, tz, 0xfff2a0); burst({ x: tx, y: 1, z: tz }, 0xfff2a0, 22, 7, 7); }); } break;
    case 'angel': startAnim(b.c, 'cast', 0.9); if (near) { ringFx(tx, tz, 3, 0xffffff, 0.8); ringFx(tx, tz, 6, 0xfff2a0, 1.0); schedule(1.0, function () { pillarFx(tx, tz, 0xffffff); ringFx(tx, tz, sk.radius, 0xfff2a0, 0.6); burst({ x: tx, y: 2, z: tz }, 0xfff2a0, 24, 7, 8); }); } break;
    case 'icecrack': startAnim(b.c, 'cast', 0.9); if (near) for (var w = 1; w <= 5; w++) (function (w) { schedule(0.1 + w * 0.07, function () { var x = px + (tx - px) * w / 5, z = pz + (tz - pz) * w / 5; ringFx(x, z, 1.4, 0x9fe8ff, 0.3); burst({ x: x, y: 0.4, z: z }, 0xcff4ff, 8, 2, 4); }); })(w); break;
    case 'laser': startAnim(b.c, 'cast', 0.9); if (near) { var dx = tx - px, dz = tz - pz, dl = Math.max(0.5, Math.hypot(dx, dz)); orbFx(px, pz, px + dx / dl * (sk.range || 14), pz + dz / dl * (sk.range || 14), 0xff2a2a, 0.5, true); } break;
    case 'skelly': case 'ewave': startAnim(b.c, 'cast', 1.0); if (near) { ringFx(tx, tz, sk.radius, sk.kind === 'ewave' ? 0x6ab7ff : 0xe8e4d4, 0.9); schedule(0.9, function () { pillarFx(tx, tz, sk.kind === 'ewave' ? 0x6ab7ff : 0xe8e4d4); burst({ x: tx, y: 1.5, z: tz }, sk.kind === 'ewave' ? 0x8fd0ff : 0xe8e4d4, 24, 7, 8); }); } break;
    case 'heal': case 'hot': startAnim(b.c, 'cast', 0.8); if (near) { ringFx(px, pz, 3, 0x6dff8f, 0.7); pillarFx(px, pz, 0x6dff8f); } break;
    case 'shield': startAnim(b.c, 'cast', 0.7); if (near) { ringFx(px, pz, 2.6, 0x9bd0ff, 0.6); pillarFx(px, pz, 0x9bd0ff); } break;
    default: startAnim(b.c, 'cast', 0.7); if (near) { ringFx(px, pz, 2.6, 0xffb04a, 0.6); pillarFx(px, pz, 0xffb04a); }   // buffs
  }
}
function pvpAnim(type, dur) { if (!PVP.on || type === 'death' || performance.now() - (PVP.skT || 0) < 200) return; pvpSend({ t: 'a', k: type, d: dur }); }
function pvpRespawn() {
  if (curMap && curMap.gw) { gwSpawn(); pvpSend({ t: 's', x: P.pos.x, z: P.pos.z, r: P.c.g.rotation.y, hp: P.hp, mh: maxHp(), m: 0 }); return; }
  var a = rand(0, TAU), r = rand(14, 48); P.pos.set(Math.cos(a) * r, 0, Math.sin(a) * r); P.invuln = 3; P.dest = null;
  pvpSend({ t: 's', x: P.pos.x, z: P.pos.z, r: P.c.g.rotation.y, hp: P.hp, mh: maxHp(), m: 0 });
}
/* ----- per-frame ----- */
function updatePvp(dt) {
  if (!PVP.on) { PVP.chk -= dt; if (PVP.chk <= 0) { PVP.chk = 3; if (P.named && !PVP.ws && curMap && pvpUrl() && PVP.status !== 'failed' && PVP.status !== 'oldsrv' && PVP.status !== 'nourl') pvpMapEnter(curMap); } return; }
  var peers = pvpPeers();
  for (var i = 0; i < peers.length; i++) {
    var a = peers[i], c = a.c, pos = a.pos;
    if (a.state === 'dead') { if (a.petObj) a.petObj.visible = false; if (a.mount) a.mount.g.visible = false; a.deadT += dt; c.mv = 0; animateChar(c, dt, 0); if (a.deadT > BODY_T) c.g.visible = false; continue; }
    var ox = pos.x, oz = pos.z, k = 1 - Math.exp(-14 * dt);
    pos.x += (a.tx - pos.x) * k; pos.z += (a.tz - pos.z) * k; pos.y += ((a.ty || 0) - pos.y) * k;
    var dr = a.tr - c.g.rotation.y; while (dr > Math.PI) dr -= TAU; while (dr < -Math.PI) dr += TAU; c.g.rotation.y += dr * k;
    if (a.hostile > 0 && a.hostile < 1e8) { a.hostile -= dt; if (a.hostile <= 0) { a.hostile = 0; a.pkStart = 0; if (P.target === a) P.target = null; } }   // PK mode times out like for AI players
    var spd = dt > 0 ? Math.min(14, Math.hypot(pos.x - ox, pos.z - oz) / dt) : 0, dP = distP(pos);
    if (a.lowD !== lowFx()) pvpReskin(a, { look: a.lk, eq: a.eqb, cw: a.cwx, lvl: a.lvl });      // graphics setting changed: dress / undress this player now
    var low = lowFx(), offFl = Math.abs((a.ty || 0) - (P.pos.y || 0)) > 4; a.offFl = offFl; c.g.visible = !offFl && dP < (low ? 60 : 95); c.tag.spr.visible = !offFl && dP < 45;   // players on another floor are hidden
    var crowd = peers.length >= 4, want = !crowd && !low;      // crowded room: other players cast no shadows (the shadow pass redraws every part of every player) and far ones animate less often
    if (c.shOn !== want) { c.shOn = want; c.g.traverse(function (o) { if (!o.geometry) return; if (o.userData.cs0 === undefined) o.userData.cs0 = o.castShadow; o.castShadow = want ? o.userData.cs0 : false; }); }
    if (c.g.visible) {
      if (!low && crowd && dP > 22) { a.af = (a.af || 0) + dt; if (a.af >= (peers.length >= 7 ? 0.08 : 0.05)) { animateChar(c, a.af, spd); a.af = 0; } }
      else if (low) { a.af = (a.af || 0) + dt; if (a.af >= 0.07) { animateChar(c, a.af, spd); a.af = 0; } }      // Low graphics: other players animate at ~14 fps, no costume / mount effects
      else { animateChar(c, dt, spd); pvpMountAnim(a, dt); try { updateCostumeFx(dt, c); } catch (e) {} }   // costume + aura effects of other players
    }   // costume + aura effects of other players
    pvpPetAnim(a, dt);
    if (a.offFl) { if (a.petObj) a.petObj.visible = false; if (a.mount && a.mount.g) a.mount.g.visible = false; }
  }
  PVP.sendT -= dt; PVP.pingT -= dt;
  var dx = P.pos.x - PVP.lastX, dz = P.pos.z - PVP.lastZ; PVP.spd = dt > 0 ? Math.hypot(dx, dz) / dt : 0; PVP.lastX = P.pos.x; PVP.lastZ = P.pos.z;
  if (PVP.ws && PVP.ws.readyState === 1) {
    if (PVP.sendT <= 0 && PVP.hidden) PVP.sendT = 1;       // hidden maps: only a slow heartbeat so the party list keeps your HP
    if (PVP.sendT <= 0) { PVP.sendT = PVP.fight ? 0.1 : 0.15; pvpSend({ t: 's', y: +(P.pos.y || 0).toFixed(1), x: +P.pos.x.toFixed(2), z: +P.pos.z.toFixed(2), r: +P.c.g.rotation.y.toFixed(2), hp: Math.max(0, Math.round(P.hp)), mh: maxHp(), m: +Math.min(30, PVP.spd).toFixed(1) }); }
    if (PVP.pingT <= 0) { PVP.pingT = 5; pvpSend({ t: 'p', ts: performance.now() }); }
    PVP.eqT -= dt; if (PVP.eqT <= 0) { PVP.eqT = 0.5; var k2 = pvpEqKey(); if (k2 !== PVP.eqKey) { PVP.eqKey = k2; pvpSend({ t: 'e', lvl: P.lvl, look: P.look, eq: pvpEq(), cw: pvpCw() }); } }
  }
  PVP.hudT -= dt; if (PVP.hudT <= 0) { PVP.hudT = 0.5; pvpHud(); }
}
function pvpHud() {
  var h = $('pvp-hud'); if (!h) return; h.style.display = 'none'; return;   // the "ONLINE PvP - players - ms" notice was removed (ping is shown by the FPS counter)
  if (!PVP.on || !PVP.fight) return;
  var st = { online: '🟢 ' + (PVP.n || pvpPeers().length + 1) + ' players · ' + PVP.ping + ' ms', connecting: '🟡 connecting...', nourl: '🔴 no server set (Settings)', error: '🔴 connection error', off: '🟡 reconnecting...', failed: '🔴 server unreachable' }[PVP.status] || PVP.status;
  h.innerHTML = '<b>ONLINE PvP</b> ' + st;
}
/* ----- server address popup / settings ----- */
function renderPvpServer(body) {
  h('div', 'ds', 'Choose which game server to play on. Players on different servers cannot see each other, and party / guild / market are per server. Singapore is the default.', body);
  SERVERS.forEach(function (s) {
    var r = h('div', 'item', null, body), nm = h('div', 'nm', null, r), on = pvpSrv() === s.id;
    h('div', null, s.name + (on ? '  ✔ selected' : ''), nm); var ds = h('div', 'ds', on ? 'Connected server' : 'Tap Ping to test', nm);
    btn(r, 'Ping', function () { ds.textContent = 'testing...'; pvpPing(s.url, function (ms) { ds.textContent = (ms < 0 ? 'no answer (asleep / offline)' : ms + ' ms'); }); });
    btn(r, on ? 'Reconnect' : 'Use', function () { S.srv = s.id; saveSettings(); pvpReconnect(); closePanel(); log('Server: ' + pvpSrvName(), '#9fe3ff'); }, { cls: 'good' });
  });
  h('div', 'sec', 'Custom server address', body);
  var inp = h('input', null, null, body); inp.type = 'text'; inp.value = S.pvpUrl || ''; inp.placeholder = 'wss://your-server...'; inp.autocapitalize = 'off'; inp.autocomplete = 'off'; inp.name = 'srvaddr';
  inp.style.cssText = 'width:100%;padding:8px;border-radius:8px;border:1px solid #888;background:#111a33;color:#fff;font-size:14px;box-sizing:border-box;margin:6px 0';
  btn(body, 'Use custom address', function () {
    var v = inp.value.trim(); if (!v) return; if (!/^wss?:\/\//i.test(v)) v = 'wss://' + v.replace(/^https?:\/\//i, '');
    S.pvpUrl = v; S.srv = 'custom'; saveSettings(); pvpReconnect(); closePanel();
  });
}

/* ---------- Top 5 most kills (left side) in the PvP maps: Online PvP Arena = server scoreboard, Blood Arena = local scoreboard ---------- */
var ARENA_SB = {};
function arenaReset() { ARENA_SB = {}; var b = $('arena-board'); if (b) b.style.display = 'none'; }
function arenaScore(killer, victim) {
  if (!curMap || !curMap.arena || curMap.online) return;
  if (killer) { var k = ARENA_SB[killer] || (ARENA_SB[killer] = { k: 0, d: 0 }); k.k++; }
  if (victim) { var v = ARENA_SB[victim] || (ARENA_SB[victim] = { k: 0, d: 0 }); v.d++; }
}
function arenaBoard() {
  var b = $('arena-board'); if (!b) return;
  if (!curMap || !curMap.arena) { b.style.display = 'none'; return; }
  var rows;
  if (curMap.online) rows = (PVP.on && PVP.top || []).map(function (r) { return { n: r[0], k: r[1] | 0, d: r[2] | 0 }; });
  else rows = Object.keys(ARENA_SB).map(function (n) { return { n: n, k: ARENA_SB[n].k, d: ARENA_SB[n].d }; }).filter(function (r) { return r.k > 0; }).sort(function (a, c) { return c.k - a.k || a.d - c.d; }).slice(0, 5);
  var medals = ['🥇', '🥈', '🥉', '4', '5'], html = '<b>🏆 TOP 5 KILLS</b>';
  if (!rows.length) html += '<div class="ab-empty">No kills yet</div>';
  rows.slice(0, 5).forEach(function (r, i) {
    html += '<div class="ab-row' + (r.n === P.name ? ' me' : '') + '"><span class="ab-n">' + medals[i] + '</span><span class="ab-nm">' + String(r.n).replace(/[<>&]/g, '') + '</span><span class="ab-k">' + r.k + '</span></div>';
  });
  if (b._h !== html) { b._h = html; b.innerHTML = html; }
  b.style.display = 'block';
}
setInterval(arenaBoard, 500);
