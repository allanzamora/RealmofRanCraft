/* guildhall.js - GUILD HALL: every guild has its own private hall (the server gives each guild its own room, so only members of the same guild can see each other).
   Inside: the Personal Locker Keeper (personal locker: store / take stackable items) and the Guild Quest Master (kill quests, +50 guild EXP each, 5 per day per member).
   Enter from the Guild panel (My Guild > Enter Guild Hall). */
var GH_STATUE_TAG = null, GQ_LIST = [
  { r: 'C', n: 'Hunter I', need: 30, gold: 50000 }, { r: 'C', n: 'Hunter II', need: 60, gold: 50000 }, { r: 'C', n: 'Hunter III', need: 100, gold: 50000 },
  { r: 'B', n: 'Kill Bad Santa', mob: 'santa', mn: 'Bad Santa', need: 5, gold: 100000 }, { r: 'B', n: 'Kill Abyss Sovereign', mob: 'abyss', mn: 'Abyss Sovereign', need: 5, gold: 100000 }, { r: 'B', n: 'Kill Croczilla', mob: 'croczilla', mn: 'Croczilla', need: 5, gold: 100000 },
  { r: 'A', n: 'Kill Dragon Slayer', mob: 'sl_dragon', mn: 'Dark Dragon Slayer', need: 5, gold: 250000 }, { r: 'A', n: 'Kill Dark Angel Slayer', mob: 'sl_dark', mn: 'Dark Angel Slayer', need: 5, gold: 250000 }, { r: 'A', n: 'Kill White Angel Slayer', mob: 'sl_white', mn: 'White Angel Slayer', need: 5, gold: 250000 },
  { r: 'S', n: 'Kill Dark Swordman', mob: 'darksword', mn: 'Dark Swordman', need: 10, gold: 600000 }, { r: 'S', n: 'Kill The Game Master', mob: 'gamemaster', mn: 'The Game Master', need: 3, gold: 600000 }, { r: 'S', n: 'Kill Red Dragon', mob: 'reddragon', mn: 'Red Dragon', need: 1, gold: 600000 }],
  GQ_XP = { C: 20, B: 50, A: 70, S: 100 }, gqTab = 'C', gqWait = 0, GQ_RANKS = { C: '🟢 C Rank', B: '🔵 B Rank', A: '🟣 A Rank', S: '🔴 S Rank' }, LOCKER_TYPES = 80;

MAPS.push({ id: 'guildhall', name: 'Guild Hall', min: 1, R: 132, safeR: 76, safe2x: true, tier: 1, hub: false, hide: true, ghall: true, noMobs: true, noCamp: true, noAI: true, noBoss: true, noEdge: true, noWall: true, weather: null, enemies: [], portalAt: [0, 31],
  theme: { sky: 0x1a1830, fog: [60, 200], hemi: [0xfff0d8, 0x40385a, 1.0], sun: 0xffe8c0, ground: '#5a5068', speck: ['#4a4058', '#6a6078'], mount: 0x2a2440, cloud: 0x1a1830 },
  build: function (g, m) {
    if (typeof gdReset === 'function') gdReset();
    var R = m.R, M = function (geo, mat, x, y, z) { var o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); g.add(o); return o; };
    var floor = M(new THREE.CircleGeometry(R - 1, 96), stdMat(0xd8d0c4), 0, 0.03, 0); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
    var rug = M(new THREE.PlaneGeometry(10, R * 2 - 8), stdMat(0x8a1c2c), 0, 0.05, 0); rug.rotation.x = -Math.PI / 2;
    var ring = M(new THREE.RingGeometry(9, 11, 40), new THREE.MeshBasicMaterial({ color: 0xffd54f, side: THREE.DoubleSide }), 0, 0.07, 0); ring.rotation.x = -Math.PI / 2;
    /* Statue of Freedom (centre): stepped plinth, robed figure with a raised torch and a tablet */
    var stone = stdMat(0xb8b0a0), bronze = stdMat(0x4fae94), gold = new THREE.MeshBasicMaterial({ color: 0xffe066 });
    M(new THREE.CylinderGeometry(5.2, 5.6, 0.8, 16), stone, 0, 0.4, 0); M(new THREE.CylinderGeometry(4.0, 4.6, 1.0, 16), stone, 0, 1.3, 0); M(new THREE.BoxGeometry(5, 4.5, 5), stone, 0, 4.05, 0).castShadow = true; M(new THREE.CylinderGeometry(2.6, 3.0, 0.6, 12), stone, 0, 6.6, 0);
    M(new THREE.ConeGeometry(2.0, 7.2, 14), bronze, 0, 10.5, 0).castShadow = true;                      // robe
    M(new THREE.SphereGeometry(0.95, 14, 10), bronze, 0, 14.6, 0);                                      // head
    for (var sp = 0; sp < 7; sp++) { var sa = -0.9 + sp * 0.3, sr = M(new THREE.ConeGeometry(0.13, 1.3, 5), bronze, Math.sin(sa) * 1.0, 15.7 + Math.cos(sa) * 0.35, 0); sr.rotation.z = -sa; }   // crown rays
    var arm = M(new THREE.CylinderGeometry(0.36, 0.44, 4.4, 8), bronze, 1.7, 14.6, 0); arm.rotation.z = -0.25;   // raised arm
    M(new THREE.CylinderGeometry(0.28, 0.5, 1.2, 8), gold, 2.35, 17.0, 0); M(new THREE.SphereGeometry(0.62, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffa030 }), 2.35, 18.1, 0);   // torch + flame
    M(new THREE.BoxGeometry(0.5, 1.7, 1.2), stdMat(0x3a8a74), -1.5, 11.6, 0.3).rotation.z = 0.15;      // tablet
    M(new THREE.TorusGeometry(2.0, 0.12, 6, 28), gold, 0, 6.95, 0).rotation.x = Math.PI / 2; addObstacle(0, 0, 5.4);
    var sgl = new THREE.PointLight(0xffe0a0, 0.9, 60); sgl.position.set(0, 19, 0); g.add(sgl);
    var tag = null; try { var tc = document.createElement('canvas'); tc.width = 512; tc.height = 96; var tx = tc.getContext('2d'); tx.font = 'bold 54px sans-serif'; tx.textAlign = 'center'; tx.fillStyle = '#ffe066'; tx.strokeStyle = '#3a2a00'; tx.lineWidth = 7; tx.strokeText('Statue of Freedom', 256, 66); tx.fillText('Statue of Freedom', 256, 66);
      var pl = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.7), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(tc), transparent: true, side: THREE.DoubleSide })); pl.position.set(0, 21.5, 0); g.add(pl); GH_STATUE_TAG = pl; } catch (e) {}
    /* training ground ring (outside the safe zone) */
    var tgr = M(new THREE.RingGeometry(75.5, 76.5, 120), new THREE.MeshBasicMaterial({ color: 0xff5a4a, side: THREE.DoubleSide }), 0, 0.08, 0); tgr.rotation.x = -Math.PI / 2;
    var tgf = M(new THREE.RingGeometry(76.5, R - 1, 120), new THREE.MeshBasicMaterial({ color: 0xaa3a30, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }), 0, 0.06, 0); tgf.rotation.x = -Math.PI / 2;
    for (var i = 0; i < 36; i++) {                                 // pillars + torches + banners around the hall
      var a = i / 36 * TAU, px = Math.cos(a) * (R - 5), pz = Math.sin(a) * (R - 5); if (Math.abs(pz - 40) < 5 && Math.abs(px) < 6) continue;
      M(new THREE.CylinderGeometry(1.1, 1.3, 14, 10), stdMat(0xe8e0d0), px, 7, pz).castShadow = true; addObstacle(px, pz, 1.6);
      M(new THREE.SphereGeometry(0.5, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffa030 }), px * 0.93, 4.2, pz * 0.93);
      if (i % 2 === 0) { var bn = M(new THREE.BoxGeometry(2.4, 5, 0.14), new THREE.MeshBasicMaterial({ color: [0xc0392b, 0x2e86c1, 0xf1c40f][i % 3] }), px * 0.92, 9, pz * 0.92); bn.rotation.y = Math.PI / 2 - a; }
    }
    var wall = M(new THREE.CylinderGeometry(R + 1, R + 1, 16, 96, 1, true), new THREE.MeshStandardMaterial({ color: 0x3a3252, side: THREE.DoubleSide, roughness: 1 }), 0, 8, 0);
    var ceil = M(new THREE.CircleGeometry(R + 2, 40), new THREE.MeshBasicMaterial({ color: 0x14122a, side: THREE.DoubleSide }), 0, 40, 0); ceil.rotation.x = Math.PI / 2;
    /* locker row (north) + quest board (east) */
    for (var k = 0; k < 7; k++) { var lx = -18 + k * 6; M(new THREE.BoxGeometry(4, 7, 2.4), stdMat(k % 2 ? 0x6a7a90 : 0x5a6a80), lx, 3.5, -40); M(new THREE.BoxGeometry(0.3, 1.2, 0.2), new THREE.MeshBasicMaterial({ color: 0xffd54f }), lx + 1.2, 3.8, -38.7); addObstacle(lx, -40, 2.4); }
    M(new THREE.BoxGeometry(8, 5, 0.6), stdMat(0x7a5a3a), 36, 3.5, -8).rotation.y = -Math.PI / 2; for (var q = 0; q < 6; q++) M(new THREE.BoxGeometry(1.4, 1.8, 0.1), new THREE.MeshBasicMaterial({ color: 0xfff0c8 }), 35.6, 2.6 + (q % 2) * 2, -8 - 2.6 + q * 1.04).rotation.y = -Math.PI / 2; addObstacle(36, -8, 3);
    /* guild name on the back wall */
    try { var cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; var cx = cv.getContext('2d'); cx.fillStyle = 'rgba(0,0,0,0)'; cx.fillRect(0, 0, 512, 128); cx.font = 'bold 64px sans-serif'; cx.textAlign = 'center'; cx.fillStyle = '#ffd54f'; cx.strokeStyle = '#3a2a00'; cx.lineWidth = 8; var gn = (GUILD.g && GUILD.g.name) || 'Guild Hall'; cx.strokeText(gn, 256, 84); cx.fillText(gn, 256, 84);
      var sg = new THREE.Mesh(new THREE.PlaneGeometry(22, 5.5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, side: THREE.DoubleSide })); sg.position.set(0, 12, -62); g.add(sg); } catch (e) {}
    makeNpc('Personal Locker Keeper', 'ghlocker', -7, -34, { scale: 1.05, skin: 0xe0b894, shirt: 0x4a6a8a, pants: 0x2a3a4a, hair: 0x3a2a1a });
    var gpn = makeNpc('Guild Pet', 'ghpet', 0, -12.5, { scale: 1 }); if (typeof gpAttachNpc === 'function') gpAttachNpc(gpn);          // the guild pet waits at the back edge of the Statue safe zone
    makeNpc('Guild Quest Master', 'ghquest', 31, -8, { scale: 1.05, skin: 0xd8a888, shirt: 0x8a2a2a, pants: 0x3a2a2a, hair: 0x222222 });
    makeNpc('Treasurer Demon Suan', 'ghtreasury', -31, -8, { scale: 1.25, skin: 0x9a1a24, shirt: 0x2a0a18, pants: 0x1a0a10, hair: null, bald: true, horns: true, eye: 0xffdd33, eyeGlow: true, cape: 0x4a0a2a, pads: true, padColor: 0xffd54f });
  } });

/* ---------- Locker: personal storage for potions / materials ---------- */
function lockerOk(id) { return !!ITEMS[id] && (ITEMS[id].type === 'potion' || ITEMS[id].type === 'material') && !/pass/.test(id) && id !== 'bus_card'; }   // timed items (Special Bus Card = expiry time) can not be stored
function lockerMove(id, n, toLocker) {
  P.locker = P.locker || {}; var src = toLocker ? P.inv : P.locker, dst = toLocker ? P.locker : P.inv; n = Math.min(n, src[id] | 0); if (n <= 0) return;
  if (toLocker && !P.locker[id] && Object.keys(P.locker).length >= LOCKER_TYPES) { log('Your locker is full (' + LOCKER_TYPES + ' item types).', '#ff9a9a'); return; }
  src[id] -= n; if (src[id] <= 0) delete src[id]; dst[id] = (dst[id] | 0) + n; saveGame(); try { CLOUD.dirty = true; } catch (e) {} rerender();
}
function lockerGoldMove(n, toLocker) {
  var have = toLocker ? (P.gold | 0) : (P.lockerGold | 0); n = Math.min(Math.floor(+n || 0), have); if (n <= 0) { log('Enter an amount of gold.', '#ff9a9a'); return false; }
  if (toLocker) { P.gold -= n; P.lockerGold = Math.min(1e12, (P.lockerGold | 0) + n); } else { P.lockerGold -= n; P.gold += n; }
  saveGame(); try { CLOUD.dirty = true; } catch (e) {} rerender(); return true;
}
/* tap a locker / bag row -> a small dialog: amount input + Store / Take button (no buttons inside the locker list itself) */
function lkDialog(icon, name, max, verb, onOk) {
  var old = document.getElementById('lk-dlg'); if (old) old.remove();
  var ov = document.createElement('div'); ov.id = 'lk-dlg'; ov.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:175;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.68)';
  var card = document.createElement('div'); card.style.cssText = 'width:min(86vw,300px);box-sizing:border-box;padding:16px;text-align:center;color:#fff;background:#14202c;border:1px solid #5a8ab0;border-radius:8px;box-shadow:0 8px 30px rgba(0,0,0,.8)'; ov.appendChild(card);
  function add(tag, css, txt) { var e = document.createElement(tag); e.style.cssText = css; if (txt != null) e.textContent = txt; card.appendChild(e); return e; }
  add('div', 'font-size:30px', icon); add('div', 'font-weight:bold;margin:2px 0', name); add('div', 'font-size:12px;color:#9fc3dd;margin-bottom:8px', 'Available: ' + max.toLocaleString());
  var inp = add('input', 'width:100%;box-sizing:border-box;padding:9px;font-size:16px;text-align:center;background:#0b121a;color:#fff;border:1px solid #5a8ab0;border-radius:6px'); inp.type = 'number'; inp.min = '1'; inp.max = String(max); inp.value = '1'; inp.inputMode = 'numeric';
  var q = add('div', 'display:flex;gap:6px;margin:8px 0'); [['1', 1], ['Half', Math.max(1, Math.floor(max / 2))], ['MAX', max]].forEach(function (b) { var e = document.createElement('button'); e.textContent = b[0]; e.style.cssText = 'flex:1;padding:7px 0;background:#223548;color:#cfe8ff;border:1px solid #3d5c78;border-radius:6px;font-size:13px'; e.addEventListener('click', function () { inp.value = String(b[1]); }); q.appendChild(e); });
  var row = add('div', 'display:flex;gap:8px;margin-top:4px');
  var ok = document.createElement('button'); ok.textContent = verb; ok.style.cssText = 'flex:1;padding:10px 0;background:#2f8f4e;color:#fff;border:0;border-radius:6px;font-weight:bold;font-size:15px'; row.appendChild(ok);
  var cn = document.createElement('button'); cn.textContent = 'Cancel'; cn.style.cssText = 'flex:1;padding:10px 0;background:#444;color:#fff;border:0;border-radius:6px;font-size:15px'; row.appendChild(cn);
  function close() { ov.remove(); }
  cn.addEventListener('click', function () { sfx('ui'); close(); });
  ok.addEventListener('click', function () { sfx('ui'); var n = Math.floor(+inp.value || 0); if (n < 1) { inp.value = '1'; return; } if (n > max) n = max; if (onOk(n) !== false) close(); });
  document.body.appendChild(ov); setTimeout(function () { try { inp.focus(); inp.select(); } catch (e) {} }, 50);
}
var LK_OPEN = 0;
function openLocker() { LK_OPEN = Date.now(); openPanel('Guild Locker', renderLocker); if (socOnline()) pvpSend({ t: 'glc' }); }
function renderLocker(body) {
  P.locker = P.locker || {}; P.lockerGold = P.lockerGold | 0;
  h('div', 'ds', 'Your personal locker keeps gold, potions and materials safely (up to ' + LOCKER_TYPES + ' item types). Only you can open it. Tap a row to Take (left) or Store (right). Guild treasury shares arrive here as gold.', body);
  var cols = h('div', null, null, body); cols.style.cssText = 'display:flex;flex-direction:row;flex-wrap:nowrap;gap:10px;align-items:flex-start;width:100%';
  var left = h('div', null, null, cols); left.style.cssText = 'flex:1 1 0;width:50%;min-width:0;box-sizing:border-box;max-height:52vh;overflow-y:auto';
  var right = h('div', null, null, cols); right.style.cssText = 'flex:1 1 0;width:50%;min-width:0;box-sizing:border-box;max-height:52vh;overflow-y:auto';
  function row(parent, ico, text, sub, fn) { var r = h('div', 'item', null, parent); r.style.cursor = 'pointer'; h('div', 'ico', ico, r); var nm = h('div', 'nm', null, r); h('div', null, text, nm); if (sub) h('div', 'ds', sub, nm); r.addEventListener('click', function () { if (Date.now() - LK_OPEN < 600) return; sfx('ui'); fn(); }); return r; }   // ignore the tap that opened the panel (it could land on a row)
  var lk = Object.keys(P.locker).filter(function (id) { return ITEMS[id]; });
  h('div', 'rare', '🗄 In locker (' + lk.length + ')', left);
  row(left, '💰', 'Gold: ' + P.lockerGold.toLocaleString(), 'Tap to take', function () { if (P.lockerGold <= 0) { log('No gold in the locker.', '#ff9a9a'); return; } lkDialog('💰', 'Gold in locker', P.lockerGold, 'Take', function (n) { return lockerGoldMove(n, false); }); });
  if (!lk.length) h('div', 'ds', 'No items stored.', left);
  lk.forEach(function (id) { if (id === 'bus_card') { row(left, ITEMS[id].emoji || '📦', ITEMS[id].name, 'Tap to take it back', function () { lockerMove(id, P.locker[id], false); }); return; } row(left, ITEMS[id].emoji || '📦', ITEMS[id].name + '  x' + P.locker[id], null, function () { lkDialog(ITEMS[id].emoji || '📦', ITEMS[id].name, P.locker[id] | 0, 'Take', function (n) { lockerMove(id, n, false); }); }); });
  var bag = Object.keys(P.inv).filter(function (id) { return (P.inv[id] | 0) > 0 && lockerOk(id); });
  h('div', 'rare', '🎒 In your bag (' + bag.length + ')', right);
  row(right, '💰', 'Gold: ' + Math.floor(P.gold).toLocaleString(), 'Tap to store', function () { if (P.gold < 1) { log('You have no gold to store.', '#ff9a9a'); return; } lkDialog('💰', 'Gold in your bag', Math.floor(P.gold), 'Store', function (n) { return lockerGoldMove(n, true); }); });
  if (!bag.length) h('div', 'ds', 'Nothing to store.', right);
  bag.forEach(function (id) { row(right, ITEMS[id].emoji || '📦', ITEMS[id].name + '  x' + P.inv[id], null, function () { lkDialog(ITEMS[id].emoji || '📦', ITEMS[id].name, P.inv[id] | 0, 'Store', function (n) { lockerMove(id, n, true); }); }); });
}

/* ---------- Guild Quest ---------- */
function openGuildQuest() { openPanel('Guild Quest', renderGuildQuest); if (socOnline()) pvpSend({ t: 'gqs' }); }
function gqText(d, need) { return d.mob ? d.n + ' x' + need : d.n + ': defeat ' + need + ' monsters'; }
function gqGold(n) { return n >= 1000 ? (n / 1000) + 'k' : '' + n; }
function gqDay() { return Math.floor((Date.now() + 8 * 3600000) / 86400000); }          // Philippine day: the daily reset at 00:00 PH time
function gqDoneToday(i) { return !!(P.gqx && P.gqx.d === gqDay() && P.gqx.l.indexOf(i) >= 0); }
function gqMarkDone(i) { if (!P.gqx || P.gqx.d !== gqDay()) P.gqx = { d: gqDay(), l: [] }; if (P.gqx.l.indexOf(i) < 0) P.gqx.l.push(i); }
function gqComplete() {
  var q = P.gq; if (!q || q.got < q.need) return; var d = GQ_LIST[q.q] || GQ_LIST[0];
  if (!socSend({ t: 'gqd', k: d.r, q: q.q })) return;
  var tok = ++gqWait; log('📜 Turning in the quest...', '#9fe3ff');
  setTimeout(function () {                      // old server (no Guild Quest support) never answers: still pay the gold so the quest can be finished
    if (tok !== gqWait || !P.gq || P.gq.got < P.gq.need) return;
    gqMarkDone(q.q); P.gq = null; P.gold += d.gold; saveGame(); refreshMarkers();
    log('📜 Quest complete! +' + d.gold.toLocaleString() + ' gold. The server did not reply, so no Guild EXP was added - update server/pvp_server.js on Render.', '#ffb86b'); if (ui.open === 'Guild Quest') rerender();
  }, 3000);
}
function renderGuildQuest(body) {
  h('div', 'ds', 'Guild Quests: finish one to earn gold and Guild EXP (C 20, B 50, A 70, S 100). You can complete up to 5 per day. Only kills made while the quest is active count.', body);
  if (GQ_LEFT >= 0) h('div', 'ds', 'Quests left today: ' + GQ_LEFT, body);
  var q = P.gq;
  if (q && q.need) {
    var d = GQ_LIST[q.q] || GQ_LIST[0], r = h('div', 'item', null, body); h('div', 'ico', '📜', r); var nm = h('div', 'nm', null, r);
    h('div', null, (GQ_RANKS[d.r] || '') + ' - ' + gqText(d, q.need), nm); h('div', 'ds', 'Progress ' + Math.min(q.got, q.need) + ' / ' + q.need + ' | Reward: ' + d.gold.toLocaleString() + ' gold + ' + GQ_XP[d.r] + ' Guild EXP', nm);
    if (q.got >= q.need) btn(r, 'Complete', gqComplete, { cls: 'good' }); else btn(r, 'Give up', function () { P.gq = null; saveGame(); refreshMarkers(); rerender(); });
    return;
  }
  if (!GUILD.g) { h('div', 'ds', 'You are not in a guild.', body); return; }
  var tabs = h('div', 'tabs', null, body);
  ['C', 'B', 'A', 'S'].forEach(function (rk) { var b = h('button', gqTab === rk ? 'act' : null, rk + ' Rank', tabs); b.addEventListener('click', function () { gqTab = rk; rerender(); }); });
  var rk = gqTab; h('div', 'rare', GQ_RANKS[rk] + ' - ' + GQ_LIST.filter(function (d) { return d.r === rk; })[0].gold.toLocaleString() + ' gold + ' + GQ_XP[rk] + ' Guild EXP each', body);
  GQ_LIST.forEach(function (d, i) { if (d.r !== rk) return; var r = h('div', 'item', null, body); h('div', 'ico', '📜', r); var nm = h('div', 'nm', null, r); h('div', null, gqText(d, d.need), nm); h('div', 'ds', 'Reward: ' + d.gold.toLocaleString() + ' gold + ' + GQ_XP[d.r] + ' Guild EXP', nm);
    var dn = gqDoneToday(i); if (dn) h('div', 'ds', 'Completed today - come back tomorrow', nm);
      btn(r, dn ? 'Done today' : 'Accept', function () { if (gqDoneToday(i)) return; P.gq = { q: i, got: 0, need: d.need }; saveGame(); refreshMarkers(); rerender(); }, { disabled: GQ_LEFT === 0 || dn }); });
}


/* ---------- Treasurer Demon Suan: guild gold treasury ---------- */
var GT = null;
function openTreasury() { GT = null; openPanel('Treasurer Demon Suan', renderTreasury); if (socOnline()) pvpSend({ t: 'gts' }); }
function gtFirstDay() { return new Date(Date.now() + 8 * 3600000).getUTCDate() === 1; }
function renderTreasury(body) {
  h('div', 'ds', 'I keep the guild gold. Every Guild Quest adds 50% of its gold reward to the treasury, and the Guild War pays 10,000,000 gold to the winner and 2,000,000 to every other guild that fought. Only the guild leader can withdraw. The Guild Master takes a 1% kickback first, then the rest is divided equally between ALL guild members (master included) and every share is sent to the Personal Locker Keeper.', body);
  if (!GUILD.g) { h('div', 'ds', 'You are not in a guild.', body); return; }
  var g = GUILD.g, isLead = g.leader === socUid(), st = GT || { tr: g.tr || 0, n: g.members.length || 1, share: Math.floor((g.tr || 0) * 0.99 / Math.max(1, g.members.length)), lead: isLead, guess: true };
  var r = h('div', 'item', null, body); h('div', 'ico', '💰', r); var nm = h('div', 'nm', null, r);
  h('div', null, 'Treasury: ' + st.tr.toLocaleString() + ' gold', nm); h('div', 'ds', 'Members: ' + st.n + ' | Guild Master kickback (1%): ' + (st.kick != null ? st.kick : Math.floor(st.tr * 0.01)).toLocaleString() + ' gold | Each member receives: ' + st.share.toLocaleString() + ' gold', nm);
  h('div', 'ds', isLead ? (st.share > 0 ? 'As the leader you can withdraw now. Every member gets ' + st.share.toLocaleString() + ' gold in the Personal Locker Keeper.' : 'The treasury is empty.') : 'Only the guild leader can withdraw the treasury.', body).style.cssText = 'margin:8px 0;font-weight:bold;color:' + (isLead && st.share > 0 ? '#7dff9a' : '#ffd54f');
  if (st.guess) h('div', 'ds', socOnline() ? 'Waiting for the server... (if this stays, update server/pvp_server.js on Render)' : 'Not connected to the server.', body).style.color = '#ffb86b';
  if (isLead) btn(body, 'Withdraw & share ' + (st.tr - (st.tr - (st.share * st.n + (st.kick != null ? st.kick : 0)))).toLocaleString() + ' gold', function () { pvpSend({ t: 'gtc' }); }, { cls: 'good', disabled: !(st.share > 0) });
}


/* ---------- Guild Hall training ground: 8 test dummies, 2 in each corner of the outer ring ---------- */
(function () {
  var T = E('ghdummy', 'Test Dummy', 150, 'm', 1.2, W('fist', 0xaaaaaa), { skin: 0xc8a060, shirt: 0x8a6a3a, pants: 0x6a4a2a, hair: null, bald: true });
  T.hp = 1e13; T.atk = 250; T.def = 0; T.crit = 0; T.cdmg = 0; T.speed = 3.2; T.aggro = 14; T.cd = 2.0; T.range = 2.2; T.xp = 0; T.fixedXp = true; T.goldOnly = true; T.gold = [0, 0]; T.regen = 1e9; T.noDrop = true; T.dummy = true; T.skills = [];
})();
function ghDummies(m) {
  [Math.PI / 4, 3 * Math.PI / 4, 5 * Math.PI / 4, 7 * Math.PI / 4].forEach(function (a) {
    [-6, 6].forEach(function (off) {
      var r = 104, x = Math.cos(a) * r - Math.sin(a) * off, z = Math.sin(a) * r + Math.cos(a) * off;
      var e = makeEnemy('ghdummy', 5, 5); e.pos.set(x, 0, z); e.spawn.set(x, 0, z); e.wx = x; e.wz = z; e.ed = 1; e.c.g.rotation.y = Math.atan2(-x, -z);
    });
  });
}
