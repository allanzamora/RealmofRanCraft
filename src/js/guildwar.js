/* guildwar.js - GUILD WAR: capture-the-flag map for guilds. Every Saturday, Monday & Tuesday 8:00-8:30 PM PH time (the server keeps the clock, server/pvp_server.js).
   Only guild members can enter. One flag in the middle: stand near it and press CAPTURE THE FLAG (hold 10 s). Only one player may capture at a time;
   the capturer must be killed before anyone can start again. The guild holding the flag at 8:30 PM wins: every member gets 1 Dragon Key. */
var GW = { on: false, endAt: 0, own: '', cap: null, prev: 'starter', over: false, keysAsked: false }, GW_SAFE_DEF = [[0, -92, 15], [0, 92, 15]], GW_SAFE = GW_SAFE_DEF.map(function (z) { return z.slice(); }), GW_FLAG_R = 7, GWV = null;
function gwSafeAt(x, z) { for (var i = 0; i < GW_SAFE.length; i++) if (Math.hypot(x - GW_SAFE[i][0], z - GW_SAFE[i][1]) < GW_SAFE[i][2]) return true; return false; }
function gwLeft() { return GW.on ? Math.max(0, (GW.endAt - performance.now()) / 1000) : 0; }
function gwFmt(s) { s = Math.ceil(s); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
function gwGuildHue(name) { var h = 7; for (var i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 360; return h / 360; }

/* ---------------- the map ---------------- */
MAPS.push({ id: 'guildwar', name: 'Guild War Arena', min: 10, R: 112, safeR: 0, tier: 5, hub: false, noCamp: true, gw: true, noAI: true, noBoss: true, noEdge: true, noWall: true, weather: null, enemies: [], portalAt: [9, -86],
  theme: { sky: 0x2a1418, fog: [70, 250], hemi: [0xffd6b8, 0x241418, 0.95], sun: 0xffc890, ground: '#4a4a54', speck: ['#40404a', '#555562', '#34343e'], mount: 0x2a1c1c, cloud: 0x7a4a4a },
  build: function (g, m) {
    var R = m.R, M = function (geo, mat, x, y, z) { var o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); g.add(o); return o; };
    var floor = M(new THREE.CircleGeometry(R - 1, 64), stdMat(0x4c4c58), 0, 0.03, 0); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
    var lane = M(new THREE.PlaneGeometry(16, R * 2 - 12), stdMat(0x6a6070), 0, 0.045, 0); lane.rotation.x = -Math.PI / 2;
    [[0x8a2a2a, 0], [0x2a4aa0, 1]].forEach(function (zn) {                       // the two safe zones: red (top) / blue (bottom) - position + size come from GW_SAFE (Map Editor can change them)
      var zz = GW_SAFE[zn[1]], zx = zz[0], cz = zz[1], rr = zz[2], dir = zn[1] === 0 ? -1 : 1, red = zn[0] === 0x8a2a2a;
      var disc = M(new THREE.CircleGeometry(rr, 40), stdMat(red ? 0x6a3a3a : 0x3a4a78), zx, 0.07, cz); disc.rotation.x = -Math.PI / 2;
      var rg = M(new THREE.RingGeometry(rr - 0.8, rr, 48), new THREE.MeshBasicMaterial({ color: red ? 0xff6a5a : 0x6aa0ff, side: THREE.DoubleSide }), zx, 0.09, cz); rg.rotation.x = -Math.PI / 2;
      for (var k = 0; k < 6; k++) {                                              // torches + banners around each camp
        var a = k / 6 * TAU, tx = zx + Math.cos(a) * (rr - 0.6), tz = cz + Math.sin(a) * (rr - 0.6);
        M(new THREE.CylinderGeometry(0.25, 0.3, 3.4, 6), stdMat(0x3a2a22), tx, 1.7, tz);
        M(new THREE.SphereGeometry(0.55, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffa030 }), tx, 3.7, tz);
        if (k % 2 === 0) { var bn = M(new THREE.BoxGeometry(2.2, 3.6, 0.12), new THREE.MeshBasicMaterial({ color: zn[0] }), tx, 5.2, tz); bn.rotation.y = Math.PI / 2 - a; M(new THREE.CylinderGeometry(0.12, 0.12, 7, 6), stdMat(0x2a2220), tx, 3.5, tz); }
      }
      M(new THREE.CylinderGeometry(2.4, 2.8, 1.2, 8), stdMat(0x7a7a88), zx, 0.6, cz + dir * rr * 0.5);   // a heal altar
      M(new THREE.SphereGeometry(0.8, 10, 8), new THREE.MeshBasicMaterial({ color: red ? 0xff7a6a : 0x7ab0ff }), zx, 2.0, cz + dir * rr * 0.5);
    });
    if (!m.sv) {
    /* centre: dais, capture ring, flag */
    var dais = M(new THREE.CylinderGeometry(6.2, 7.2, 0.7, 28), stdMat(0x8a8068), 0, 0.35, 0); dais.receiveShadow = true;
    var ring = M(new THREE.RingGeometry(GW_FLAG_R - 0.5, GW_FLAG_R, 48), new THREE.MeshBasicMaterial({ color: 0xffd54f, side: THREE.DoubleSide, transparent: true, opacity: 0.85 }), 0, 0.12, 0); ring.rotation.x = -Math.PI / 2;
    var prog = M(new THREE.CircleGeometry(GW_FLAG_R - 0.6, 40), new THREE.MeshBasicMaterial({ color: 0xff4a3a, transparent: true, opacity: 0.32, side: THREE.DoubleSide }), 0, 0.11, 0); prog.rotation.x = -Math.PI / 2; prog.scale.set(0.001, 0.001, 0.001);
    M(new THREE.CylinderGeometry(0.28, 0.34, 11, 8), stdMat(0xd8d0c0), 0, 6.2, 0);
    M(new THREE.SphereGeometry(0.6, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe066 }), 0, 11.9, 0);
    var cloth = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.6), new THREE.MeshBasicMaterial({ color: 0xcccccc, side: THREE.DoubleSide })); cloth.position.set(2.2, 9.6, 0); g.add(cloth);
    addObstacle(0, 0, 0.6);
    }
    /* cover: ruined pillars in rings + low barricades */
    [[28, 8, 0.2], [52, 12, 0.5], [76, 10, 0.1]].forEach(function (rg2) {
      for (var i = 0; i < rg2[1]; i++) {
        var a2 = i / rg2[1] * TAU + rg2[2], px = Math.cos(a2) * rg2[0], pz = Math.sin(a2) * rg2[0]; if (Math.abs(px) < 9 && rg2[0] < 60) continue;   // keep the lanes to the flag open
        var hh = 5 + (i % 3) * 1.6; M(new THREE.BoxGeometry(3.2, hh, 3.2), stdMat(0x70707e), px, hh / 2, pz).castShadow = true; addObstacle(px, pz, 2.4);
        if (i % 2 === 0) M(new THREE.BoxGeometry(3.6, 0.5, 3.6), stdMat(0x8a8a98), px, hh + 0.2, pz);
      }
    });
    for (var w = 0; w < 6; w++) {                                                  // barricade lines between the camps and the middle
      var bx = (w % 2 ? 1 : -1) * (24 + (w >> 1) * 9), bz = (w < 3 ? -1 : 1) * (40 + (w % 3) * 6);
      for (var q = -1; q <= 1; q++) { M(new THREE.BoxGeometry(2.6, 2.2, 2.6), stdMat(0x5a4636), bx + q * 2.6, 1.1, bz); addObstacle(bx + q * 2.6, bz, 1.7); }
    }
    /* outer wall with torches */
    var wall = M(new THREE.CylinderGeometry(R + 1, R + 1, 11, 72, 1, true), new THREE.MeshStandardMaterial({ color: 0x3a3440, side: THREE.DoubleSide, roughness: 1 }), 0, 5.5, 0);
    for (var i2 = 0; i2 < 40; i2++) { var a3 = i2 / 40 * TAU; M(new THREE.BoxGeometry(2.6, 13, 2.6), stdMat(0x5a5466), Math.cos(a3) * (R + 1), 6.5, Math.sin(a3) * (R + 1)); M(new THREE.SphereGeometry(0.7, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff9a30 }), Math.cos(a3) * (R + 1), 13.6, Math.sin(a3) * (R + 1)); }
    GWV = m.sv ? null : { cloth: cloth, prog: prog, ring: ring, t: 0 };
  },
  tick: function (dt) {
    if (!GWV || (curMap && curMap.sv)) return; GWV.t += dt;
    GWV.cloth.rotation.y = Math.sin(GWV.t * 2.2) * 0.3; GWV.cloth.scale.x = 1 + Math.sin(GWV.t * 4) * 0.06;
    var col = GW.own ? new THREE.Color().setHSL(gwGuildHue(GW.own), 0.85, 0.5) : new THREE.Color(0xcccccc); GWV.cloth.material.color.copy(col);
    var p = GW.cap ? Math.min(1, GW.cap.p + (performance.now() - GW.capAt) / 10000) : 0;
    GWV.prog.scale.set(Math.max(0.001, p), Math.max(0.001, p), 1); GWV.ring.material.opacity = 0.6 + Math.sin(GWV.t * 3) * 0.25;
    GWV.ring.material.color.setHex(GW.cap ? 0xff4a3a : 0xffd54f);
  } });

/* minimap / big map: Guild War shows only the safe zones, the flag and your guild mates (enemies stay hidden) */
function gwMapDraw(c, T, k, big) {
  GW_SAFE.forEach(function (z, i) { var p = T(z[0], z[1]); c.fillStyle = i === 0 ? 'rgba(220,90,80,.55)' : 'rgba(80,130,230,.55)'; c.beginPath(); c.arc(p.x, p.y, z[2] * k, 0, TAU); c.fill(); });
  if (curMap && curMap.sv) return;       // Survival Realm has no flag
  var f = T(0, 0); c.fillStyle = GW.own ? 'hsl(' + Math.round(gwGuildHue(GW.own) * 360) + ',85%,55%)' : '#ffd54f'; c.strokeStyle = '#fff'; c.lineWidth = 1.5; var s = big ? 9 : 5;
  c.beginPath(); c.moveTo(f.x - s * 0.3, f.y + s); c.lineTo(f.x - s * 0.3, f.y - s); c.lineTo(f.x + s, f.y - s * 0.4); c.lineTo(f.x - s * 0.3, f.y + s * 0.2); c.closePath(); c.fill(); c.stroke();
}
function gwShowOnMap(a) { return !(curMap && curMap.gw) || gwAlly(a); }

function gwDefaultZones(g) {          // plain safe-zone design (used when the Map Editor removes the arena's own build)
  GW_SAFE.forEach(function (z, i) {
    var d = new THREE.Mesh(new THREE.CircleGeometry(z[2], 40), stdMat(i ? 0x3a4a78 : 0x6a3a3a)); d.rotation.x = -Math.PI / 2; d.position.set(z[0], 0.05, z[1]); d.receiveShadow = true; g.add(d);
    var r = new THREE.Mesh(new THREE.RingGeometry(z[2] - 0.5, z[2], 56), new THREE.MeshBasicMaterial({ color: i ? 0x6aa0ff : 0xff6a5a, transparent: true, opacity: 0.6, side: THREE.DoubleSide })); r.rotation.x = -Math.PI / 2; r.position.set(z[0], 0.07, z[1]); g.add(r);
  });
}

/* ---------------- spawn / entry ---------------- */
function gwMyGuild() { return (typeof GUILD !== 'undefined' && GUILD.g) ? GUILD.g : null; }
function gwAlly(p) { if (curMap && curMap.sv) return false;   // Survival Realm: everybody is an enemy
  var g = gwMyGuild(); return !!(g && p && p.cw && p.cw._gd === g.name); }
function gwSpawn() {
  var g = gwMyGuild(), top = (curMap && curMap.sv) ? Math.random() < 0.5 : (g ? g.id : 0) % 2 === 0, zz = GW_SAFE[top ? 0 : 1], a = rand(0, TAU), r = rand(1, Math.max(2, zz[2] * 0.6));
  P.pos.set(zz[0] + Math.cos(a) * r, 0, zz[1] + Math.sin(a) * r); P.invuln = 3; P.dest = null; P.c.g.rotation.y = top ? 0 : Math.PI;
}
function gwGate() {                         // called by travelTo() for the Guild War map
  if (!gwMyGuild()) { log('Only guild members can enter the Guild War. Join or create a guild first (Menu > Guild).', '#ff9a9a'); return false; }
  if (!GW.on) { log('Guild War is not running. It starts every Saturday, Monday and Tuesday at 8:00 PM (PH time) and lasts 30 minutes.', '#ff9a9a'); return false; }
  if (curMap && !curMap.gw) GW.prev = curMap.id; return true;
}
function gwLeaveMap(why) { if (!curMap || !curMap.gw) return; if (why) log(why, '#ffd27a'); var to = GW.prev && GW.prev !== 'guildwar' ? GW.prev : 'starter'; mapLoading(mapById(to).name, function () { loadMap(to); }); }
function gwJoin() { closeGwPop(); if (curMap && curMap.gw) return; travelTo('guildwar'); }

/* ---------------- popups + HUD ---------------- */
function closeGwPop() { var o = document.getElementById('gw-pop'); if (o && o.parentNode) o.parentNode.removeChild(o); }
function gwPopup(title, lines, joinBtn, tone) {
  closeGwPop(); var ov = h('div', null, null, document.body); ov.id = 'gw-pop';
  var card = h('div', 'gw-card' + (tone ? ' ' + tone : ''), null, ov);
  h('div', 'gw-ico', '⚔️', card); h('div', 'gw-title', title, card);
  lines.forEach(function (t) { h('div', 'gw-line', t, card); });
  var row = h('div', 'gw-row', null, card);
  if (joinBtn) { var jb = h('button', 'gw-join', 'JOIN EVENT', row); jb.addEventListener('click', typeof joinBtn === 'function' ? joinBtn : gwJoin); }
  var cl = h('button', 'gw-close', joinBtn ? 'LATER' : 'OK', row); cl.addEventListener('click', closeGwPop);
  sfx('level'); return ov;
}
function gwHud() {
  var e = document.getElementById('gw-hud'); if (!e) { e = h('div', null, null, document.body); e.id = 'gw-hud'; }
  return e;
}
function gwUpdate(dt) {
  var e = document.getElementById('gw-hud');
  if (curMap && curMap.dcap) { dcUpdate(dt); return; }
  if (curMap && curMap.cre) { creUpdate(dt); return; }
  if (curMap && curMap.sv) { svUpdate(dt); return; }
  if (!(curMap && curMap.gw)) { if (e) e.style.display = 'none'; return; }
  e = gwHud(); e.style.display = 'block';
  var myg = gwMyGuild(), cap = GW.cap, txt = '⚔ GUILD WAR  ' + (GW.over ? 'ENDED' : gwFmt(gwLeft())) + '<br>🚩 Holder: <b>' + (GW.own || 'nobody') + '</b>';
  if (cap) txt += '<br><span class="gw-cap">Capturing: ' + cap.n + ' (' + cap.g + ') ' + Math.round(Math.min(1, cap.p + (performance.now() - GW.capAt) / 10000) * 100) + '%</span>';
  if (e.dataset.t !== txt) { e.dataset.t = txt; e.innerHTML = txt; }
  if (!GW.over && GW.on && gwLeft() <= 0 && !GW.waitEnd) GW.waitEnd = performance.now();
}
function gwFlagInteract() {                  // NPC-style "CAPTURE THE FLAG" button next to the flag
  if (!(curMap && curMap.gw) || curMap.sv || !GW.on || GW.over) return null;
  if (Math.hypot(P.pos.x, P.pos.z) > GW_FLAG_R) return null;
  var g = gwMyGuild(), mine = GW.cap && GW.cap.id === PVP.id, label = 'CAPTURE THE FLAG';
  if (mine) label = 'CAPTURING... ' + Math.round(Math.min(1, GW.cap.p + (performance.now() - GW.capAt) / 10000) * 100) + '%';
  else if (GW.cap) label = 'FLAG BEING CAPTURED';
  else if (g && GW.own === g.name) label = 'YOUR GUILD HOLDS THE FLAG';
  return { name: 'the Flag', kind: 'flag', label: label, pos: { x: 0, z: 0 } };
}
function gwCapture() { if (P.dead) return; if (!GW.on) return; pvpSend({ t: 'gwcap' }); }

/* ---------------- server messages ---------------- */
function gwOnMsg(m) {
  switch (m.t) {
    case 'gwn': {
      var left = (m.left | 0) / 1000;
      if (m.k === '10' || m.k === '5') { gwPopup('GUILD WAR', ['Guild War starts in ' + m.k + ' minutes!', 'Sat, Mon & Tue 8:00 PM - 8:30 PM (PH time).', 'Hold the flag when time runs out: winner guild members get 8 White Angel Fragments, other guilds 3 White Angel Fragments.'], true); log('⚔ Guild War starts in ' + m.k + ' minutes!', '#ffd27a'); }
      else { GW.on = true; GW.over = false; GW.endAt = performance.now() + left * 1000; gwPopup('GUILD WAR HAS STARTED!', ['The Guild War is on - ' + gwFmt(left) + ' left.', 'Enter the arena and capture the flag!'], true, 'go'); sysChat('gw', 'Guild War is now Start. Tap JOIN EVENT.'); }
      return true;
    }
    case 'gwi': GW.on = !!m.on; GW.endAt = performance.now() + (m.left | 0); return true;
    case 'gws': GW.on = (m.left | 0) > 0 || GW.on; GW.endAt = performance.now() + (m.left | 0); GW.own = m.own || ''; GW.cap = m.cap || null; GW.capAt = performance.now(); return true;
    case 'gwe': {
      GW.on = false; GW.over = true; GW.cap = null; var mine = gwMyGuild() && m.win && gwMyGuild().name === m.win;
      if (curMap && curMap.gw) {
        gwPopup(m.win ? 'GUILD WAR OVER' : 'GUILD WAR OVER', [m.win ? 'Winner: ' + m.win + '!' : 'Nobody captured the flag.', !m.win ? 'No rewards this time.' : mine ? 'Your guild wins! You receive 8 White Angel Fragments.' : 'Your guild receives 3 White Angel Fragments for taking part.', 'You will be sent back in 20 seconds.'], false, mine ? 'win' : '');
        setTimeout(function () { if (curMap && curMap.gw) { closeGwPop(); gwLeaveMap(); } }, 20000);
      }
      return true;
    }
    case 'gwno': log('⚔ ' + m.msg, '#ff9a9a'); GW.on = false; if (curMap && curMap.gw) gwLeaveMap(); return true;
    case 'gwk': if (!GW.keysAsked) { GW.keysAsked = true; setTimeout(function () { GW.keysAsked = false; }, 3000); pvpSend({ t: 'gwcl' }); } return true;
    case 'gwk2': {
      var n = m.n | 0, fr = m.f | 0, wf = m.w | 0; if (n <= 0 && fr <= 0 && wf <= 0) return true;
      if (n > 0) giveItem('dragon_key', n); if (fr > 0) giveItem('godzilla_fragment', fr); if (wf > 0) giveItem('white_angel_fragment', wf); saveGame();
      if (wf > 0) setTimeout(function () { successPopup({ title: 'Guild War Reward', name: 'White Angel Fragment x' + wf, desc: 'Reward for taking part in the Guild War. Added to your bag.', icon: ITEMS.white_angel_fragment.icon, emoji: '🪽', itemId: 'white_angel_fragment' }); }, (n > 0 || fr > 0) ? 4500 : 0);
      if (n > 0) successPopup({ title: 'Guild War Victory!', name: 'Dragon Key x' + n, desc: 'Your guild held the flag when the Guild War ended. Reward added to your bag.', icon: ITEMS.dragon_key.icon, emoji: '🐲', itemId: 'dragon_key', jackpot: true });
      else successPopup({ title: 'Guild War Reward', name: 'Godzilla Fragment x' + fr, desc: 'Thanks for fighting in the Guild War! Reward added to your bag.', icon: ITEMS.godzilla_fragment.icon, emoji: '🧩', itemId: 'godzilla_fragment' });
      return true;
    }
  }
  return false;
}
