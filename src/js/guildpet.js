/* guildpet.js - GUILD PET: a Croczilla-look companion that belongs to the whole guild.
   The guild master buys it once (20,000,000 gold) at the back of the Guild Hall (behind the Personal Locker Keeper); guild mates feed it equipment to level it 1 -> 50.
   It is summoned automatically when Guild Defence (in the hall) or the Guild War starts and fights for every member: it kills invaders in Guild Defence and enemy-guild players in Guild War.
   Levels / EXP live on the server (guild.pet = {lv, xp}); the fighting is done by each member's phone with the stats of the guild pet. */
var GP_MAX = 50, GP_PRICE = 20000000, GPET = null, GP_BUSY = null, GP_ATK = 0, GP_TGT = null, GP_SCAN = 0, GP_NPC = null, GP_SLOTS = ['weapon', 'helmet', 'armor', 'gloves', 'pants', 'wings'];
function gpStats(L) { L = Math.max(1, Math.min(GP_MAX, L | 0)); return { hp: 10000000 + 1000000 * (L - 1), atk: 16000 + 1000 * (L - 1), def: 5000 + 500 * (L - 1), spd: 6, cdmg: 200 + 5 * (L - 1), crate: Math.min(100, 25 + 5 * (L - 1)) }; }
function gpNeed(L) { return L >= GP_MAX ? 0 : 10000 + 5000 * (L - 1); }       // EXP from level L to L+1
function gpInfo() { return (typeof GUILD !== 'undefined' && GUILD.g && GUILD.g.pet) ? GUILD.g.pet : null; }
function gpExpOf(id) { var it = ITEMS[id], b = it && (it.base || id); return (typeof SHOP_STOCK !== 'undefined' && SHOP_STOCK.indexOf(b) >= 0) ? 1 : 3; }      // gear from the NPC merchant = 1 EXP, anything else = 3 EXP
function gpFeedable(id) { var it = ITEMS[id]; if (id === 'weapon0' || !it || it.type !== 'gear' || GP_SLOTS.indexOf(it.slot) < 0) return false; for (var i = 0; i < EQ_SLOTS.length; i++) if (P.equip[EQ_SLOTS[i]] === id) return false; return true; }
function gpFmt(n) { n = Math.round(n); return n >= 1e6 ? (n / 1e6).toFixed(n % 1e6 ? 1 : 0) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(n % 1e3 ? 1 : 0) + 'k' : '' + n; }

/* ---------- the model: the crowned Croczilla crocodile ---------- */
function gpModel(scale) { var m = makeCrocMount(true); m.g.scale.setScalar(scale); return m; }
function gpAnim(m, dt, mv, lunge) {
  var t = performance.now() / 1000; for (var i = 0; i < m.tail.length; i++) m.tail[i].rotation.y = Math.sin(t * (1.6 + mv * 4) - i * 0.7) * (0.1 + 0.18 * mv);
  for (var k = 0; k < 4; k++) m.legs[k].rotation.x = Math.sin(t * 9 + (k === 0 || k === 3 ? 0 : Math.PI)) * 0.6 * mv;
  m.g.position.z = lunge || 0; m.g.rotation.x = -(lunge || 0) * 0.12;
}
function gpLabelMk() {                         // name + HP bar above the pet (redrawn when the numbers change)
  var cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; var x = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv);
  var spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })); spr.scale.set(9, 2.25, 1); spr.position.set(0, 5.6, 0);
  spr.userData.set = function (name, hp, mhp) {
    var key = name + '|' + Math.round(hp / Math.max(1, mhp) * 100); if (spr.userData.k === key) return; spr.userData.k = key; x.clearRect(0, 0, 512, 128);
    x.font = 'bold 40px sans-serif'; x.textAlign = 'center'; x.lineWidth = 8; x.strokeStyle = '#102010'; x.fillStyle = '#ffe066'; x.strokeText(name, 256, 46); x.fillText(name, 256, 46);
    x.fillStyle = '#222'; x.fillRect(96, 70, 320, 22); x.fillStyle = hp / mhp > 0.35 ? '#4cd964' : '#ff5a4a'; x.fillRect(98, 72, Math.max(0, 316 * hp / mhp), 18);
    x.font = 'bold 22px sans-serif'; x.fillStyle = '#fff'; x.strokeStyle = '#000'; x.lineWidth = 4; var t = gpFmt(Math.max(0, hp)) + ' / ' + gpFmt(mhp); x.strokeText(t, 256, 120); x.fillText(t, 256, 120); tex.needsUpdate = true;
  };
  return spr;
}
function gpAttachNpc(n) {                         // the display pet in the Guild Hall (tap it to open the Guild Pet window)
  var m = gpModel(2.2); n.c.g.add(m.g); n.c.rig.body.visible = false; n.gpm = m; n.c.g.rotation.y = 0; GP_NPC = n;
  try { n.marker.spr.position.y = 4.6; } catch (e) {}
}

/* ---------- the pet that fights in the events ----------
   ONE pet per guild: the guild mate with the lowest player id is the pet's "host" - his phone runs the pet (moves, fights, takes damage) and streams it (gps) to the room; the other guild mates just see it.
   Guild Defence: invaders and the boss go for the pet first. When the pet dies the whole guild must wait 1 minute before it comes back (the server keeps that timer, so leaving and re-entering does not skip it). */
var GP = { cdUntil: 0, q: 0, sendT: 0, rp: {}, lastLvl: 0 }, GP_COOL = 60;
function gpMyGid() { return (typeof GUILD !== 'undefined' && GUILD.g) ? GUILD.g.id : ''; }
function gpCooling() { return performance.now() < GP.cdUntil; }
function gpetWanted() {
  if (!gpInfo() || !curMap || gpCooling()) return false;
  if (curMap.ghall) return typeof gdActive === 'function' && gdActive();
  if (curMap.gw && !curMap.sw) return !!(GW.on && !GW.over);
  return false;
}
function gpHostId() {                           // lowest player id among my guild mates who are here
  var best = PVP.id; if (best == null) return null;
  for (var i = 0; i < PEERS.length; i++) { var p = PEERS[i]; if (p.pid < best && (curMap.ghall || (typeof gwAlly === 'function' && gwAlly(p)))) best = p.pid; }
  return best;
}
function gpIsHost() { return gpHostId() === PVP.id; }
function gpName(lv, gn) { return (gn || (GUILD.g && GUILD.g.name) || 'Guild') + ' Pets Lv.' + lv; }
function gpMake(lv) { var m = gpModel(2.6), g = new THREE.Group(); g.add(m.g); var lab = gpLabelMk(); g.add(lab); scene.add(g); return { g: g, m: m, lab: lab, lunge: 0, lv: lv }; }
function gpKill(o) { if (o) { try { scene.remove(o.g); disposeTree(o.g); } catch (e) {} } }
function gpetRemove() { gpKill(GPET); GPET = null; GP_TGT = null; }
function gpPetPos() {                           // where the pet is (for the invaders) - null when it is not out
  if (GPET && GPET.hp > 0) return GPET.g.position;
  var r = GP.rp[gpMyGid()]; if (r && r.obj && r.hp > 0 && performance.now() - r.t < 3000) return r.obj.g.position; return null;
}
function gpHurt(e) {                            // an invader hits the pet (called by the mob's owner): host applies it, others send it to the host
  var S = gpStats((gpInfo() || { lv: 1 }).lv), raw = e.T.atk * rand(0.85, 1.15), ecrit = e.T.crit && Math.random() < e.T.crit; if (ecrit) raw *= 1.8 + (e.T.cdmg || 0) / 100;
  var dmg = Math.max(1, Math.round(raw - S.def * 0.6));
  if (GPET && GPET.hp > 0) gpDamage(dmg); else { var hid = gpHostId(); if (hid != null && hid !== PVP.id) pvpSend({ t: 'gpd', to: hid, d: dmg }); }
}
function gpGhostHit(e, base, o) {                 // I hit an enemy guild's pet: the damage goes to the phone that runs that pet
  if (e.state === 'dead' || !PVP.ws || PVP.ws.readyState !== 1 || e.hostPid == null) return 0;
  if (aiInSafe(e) || (inSafeZone() && !(o && o.pet))) return 0;
  var crit = (o && o.pet) ? Math.random() < o.cc : Math.random() < critChance(), d = Math.max(1, Math.round(base * rand(0.9, 1.1) * (crit ? ((o && o.pet) ? o.cm : critMul()) : 1)));
  pvpSend({ t: 'gph', to: e.hostPid, d: d });
  var shown = Math.max(1, Math.round(d * PVP_DMG_MUL - (e.def || 0) * 0.5)); e.hp = Math.max(1, e.hp - shown);
  spawnText(gpFmt(shown), e.pos, crit ? 'fl crit' : 'fl dmg', 3.6); burst({ x: e.pos.x, y: 1.6, z: e.pos.z }, (o && o.color) || (crit ? 0xffa726 : 0xff5a4a), crit ? 10 : 6, 3, 4); sfx(crit ? 'crit' : 'hit'); P.lastCombat = gameTime;
  return shown;
}
function gpDamage(d) {
  if (!GPET || GPET.hp <= 0) return; GPET.hp -= d; spawnText('-' + gpFmt(d), GPET.g.position, 'fl hurt', 3.5);
  if (GPET.hp <= 0) { GPET.hp = 0; pvpSend({ t: 'gps', hp: 0, mhp: 1, lv: GPET.lv, x: 0, z: 0, r: 0 }); pvpSend({ t: 'gpx' }); GP.cdUntil = performance.now() + GP_COOL * 1000; burst({ x: GPET.g.position.x, y: 1.5, z: GPET.g.position.z }, 0xffd24a, 16, 4, 5); gpetRemove(); log('🐊 Your Guild Pet was defeated! It can come back in 1 minute.', '#ff9a9a'); }
}
function gpetUpdate(dt) {
  if (GP_NPC && curMap && curMap.ghall && GP_NPC.gpm) gpAnim(GP_NPC.gpm, dt, 0, 0);
  var want = gpetWanted(); gpRemoteTick(dt, want);
  if (GP_NPC && curMap && curMap.ghall) { var mr = GP.rp[gpMyGid()]; GP_NPC.c.g.visible = !(want && (GPET || (mr && mr.obj))); }
  if (!want || !PVP.on) { if (GPET) gpetRemove(); return; }
  var inf = gpInfo(), S = gpStats(inf.lv);
  GP.q -= dt; if (GP.q <= 0) { GP.q = 6; pvpSend({ t: 'gpq' }); }
  if (!gpIsHost()) { if (GPET) gpetRemove(); return; }
  if (GPET && GPET.map !== curMap.id) gpetRemove();
  if (!GPET) {                                                    // automatic summon (or take over from the old host)
    var o = gpMake(inf.lv), rr = GP.rp[gpMyGid()], fresh = rr && rr.obj && rr.hp > 0 && performance.now() - rr.t < 4000;
    o.map = curMap.id; o.hp = fresh ? rr.hp : S.hp; if (!fresh && GP.pendHp > 0 && GP.pendLv === inf.lv) o.hp = Math.min(S.hp, GP.pendHp); GP.pendHp = 0; if (fresh) { o.g.position.set(rr.obj.g.position.x, 0, rr.obj.g.position.z); gpRemoteDrop(gpMyGid()); } else if (curMap.ghall && GP_NPC) o.g.position.set(GP_NPC.pos.x, 0, GP_NPC.pos.z + 3); else o.g.position.set(P.pos.x - 2, P.pos.y || 0, P.pos.z + 2);
    GPET = o; if (!fresh) log('🐊 Your Guild Pet (Lv ' + inf.lv + ') joins the battle!', '#ffe066');
  }
  var gp = GPET, pos = gp.g.position; gp.lab.userData.set(gpName(inf.lv), gp.hp, S.hp);
  GP_SCAN -= dt; if (GP_SCAN <= 0) {                              // pick the nearest enemy near the guild
    GP_SCAN = 0.4; var best = null, bd = 1e9;
    if (curMap.ghall) { for (var i = 0; i < enemies.length; i++) { var e = enemies[i]; if (!e.gdef || e.state === 'dead') continue; var d = Math.hypot(e.pos.x - pos.x, e.pos.z - pos.z); if (d < bd) { bd = d; best = e; } } }
    else { for (var j = 0; j < ais.length; j++) { var pr = ais[j]; if (!pr.remote || !(pr.hostile >= 1e8) || pr.state === 'dead' || !(pr.hp > 0) || aiInSafe(pr) || (typeof gwAlly === 'function' && gwAlly(pr))) continue; var d2 = Math.hypot(pr.pos.x - pos.x, pr.pos.z - pos.z); if (d2 > 55) continue; if (d2 < bd) { bd = d2; best = pr; } } }
    GP_TGT = best;
  }
  var tg = GP_TGT; if (tg && (tg.state === 'dead' || (tg.hp != null && tg.hp <= 0))) tg = GP_TGT = null;
  var gx, gz, stop = 1.4;
  if (tg) { gx = tg.pos.x; gz = tg.pos.z; stop = 4.6; } else if (curMap.ghall) { gx = pos.x; gz = pos.z; stop = 1e9; } else if (curMap.gw) { gx = 0; gz = 3.5; stop = 1.2; } else { var r = P.c.g.rotation.y; gx = P.pos.x - Math.sin(r) * 2.4 + Math.cos(r) * 1.6; gz = P.pos.z - Math.cos(r) * 2.4 - Math.sin(r) * 1.6; }
  var dx = gx - pos.x, dz = gz - pos.z, dist = Math.hypot(dx, dz), od = Math.hypot(P.pos.x - pos.x, P.pos.z - pos.z);
  if (od > 80 && !curMap.ghall && !curMap.gw) { pos.x = P.pos.x - 2; pos.z = P.pos.z + 2; dx = dz = 0; dist = 0; }
  var mv = 0; if (dist > stop) { var st = Math.min(dist - stop, (S.spd + (tg ? 0 : Math.min(8, dist * 0.5))) * dt); pos.x += dx / dist * st; pos.z += dz / dist * st; mv = 1; }
  if (dist > 0.05) gp.g.rotation.y = Math.atan2(dx, dz);
  pos.y = P.pos.y || 0;
  GP_ATK -= dt; gp.lunge = Math.max(0, gp.lunge - dt * 3);
  if (tg && GP_ATK <= 0 && Math.hypot(tg.pos.x - pos.x, tg.pos.z - pos.z) < 6.8) { GP_ATK = 1.0; gp.lunge = 0.8; hurtEnemy(tg, S.atk, { pet: 1, cc: S.crate / 100, cm: 1 + S.cdmg / 100, color: 0xffd24a }); }
  gpAnim(gp.m, dt, mv, Math.sin(Math.min(1, gp.lunge) * Math.PI) * 0.7);
  GP.sendT -= dt; if (GP.sendT <= 0) { GP.sendT = 0.2; pvpSend({ t: 'gps', x: +pos.x.toFixed(2), z: +pos.z.toFixed(2), r: +gp.g.rotation.y.toFixed(2), hp: Math.round(gp.hp), mhp: S.hp, lv: inf.lv, mv: mv }); }
}
/* pets of other players (my guild mates' pet when I am not the host, and enemy guilds' pets in Guild War) */
function gpRemoteDrop(gid) { var r = GP.rp[gid]; if (r) { if (r.gh) { r.gh.state = 'dead'; var ix = ais.indexOf(r.gh); if (ix >= 0) ais.splice(ix, 1); if (P.target === r.gh) P.target = null; } gpKill(r.obj); delete GP.rp[gid]; } }
function gpRemoteTick(dt, want) {
  var now = performance.now(), mine = gpMyGid(), mid = curMap && curMap.id;
  for (var gid in GP.rp) {
    var r = GP.rp[gid];
    if (now - r.t > 4000 || r.hp <= 0 || r.map !== mid) { gpRemoteDrop(gid); continue; }
    if (gid === mine && (!want || GPET)) { if (r.obj) { gpKill(r.obj); r.obj = null; } continue; }
    if (gid !== mine && (!curMap.gw || curMap.sw)) { gpRemoteDrop(gid); continue; }          // my own guild's pet: only shown while it is wanted and somebody else runs it
    if (!r.obj) { r.obj = gpMake(r.lv); r.obj.g.position.set(r.x, 0, r.z); }
    var o = r.obj, pos = o.g.position, k = Math.min(1, dt * 8), dx = r.x - pos.x, dz = r.z - pos.z;
    pos.x += dx * k; pos.z += dz * k; pos.y = P.pos.y || 0; o.g.rotation.y = r.r; o.lab.userData.set(gpName(r.lv, r.gn), r.hp, r.mhp);
    gpAnim(o.m, dt, Math.hypot(dx, dz) > 0.15 ? 1 : 0, 0);
    if (gid !== mine && curMap.gw && !curMap.sw) {                     // Guild War: an ENEMY guild's pet can be attacked - it is a target like an enemy player
      var S = gpStats(r.lv), gh = r.gh;
      if (!gh) { gh = r.gh = { isAI: true, remote: true, gpg: gid, hostile: 1e9, state: 'alive', name: gpName(r.lv, r.gn), pos: pos, def: S.def, hp: r.hp, maxHp: r.mhp, c: { g: o.g, flash: 0, hitT: 0, tag: null }, T: { scale: 2.6, lvl: r.lv, name: gpName(r.lv, r.gn) }, cw: { _gd: r.gn }, hostPid: r.f }; ais.push(gh); }
      gh.hp = r.hp; gh.maxHp = r.mhp; gh.def = S.def; gh.hostPid = r.f; gh.T.name = gpName(r.lv, r.gn);
    }
  }
}
function gpMsg(m) {
  if (m.t === 'gps') {
    if (!m.gid || !curMap) return; if (m.hp <= 0) { gpRemoteDrop(m.gid); return; }
    var r = GP.rp[m.gid] || (GP.rp[m.gid] = { obj: null }); r.x = +m.x || 0; r.z = +m.z || 0; r.r = +m.r || 0; r.hp = +m.hp || 0; r.mhp = +m.mhp || 1; r.lv = m.lv | 0; r.gn = m.gn; r.f = m.f; r.t = performance.now(); r.map = curMap.id;
  } else if (m.t === 'gpd') { gpDamage(Math.max(0, +m.d || 0));
  } else if (m.t === 'gph') { if (GPET && curMap && curMap.gw) gpDamage(Math.max(1, Math.round((+m.d || 0) * PVP_DMG_MUL - gpStats(GPET.lv).def * 0.5)));
  } else if (m.t === 'gpc') { if (!(+m.hp > 0)) GP.pendHp = 0; else if (!(GPET && GPET.sync)) { GP.pendHp = +m.hp; GP.pendLv = m.lv | 0; if (GPET && !GPET.sync) { GPET.sync = 1; if (GPET.lv === GP.pendLv) GPET.hp = Math.min(GPET.hp, GP.pendHp); GP.pendHp = 0; } } GP.cdUntil = performance.now() + Math.max(0, +m.left || 0) * 1000; if ((+m.left || 0) > 0) { gpetRemove(); for (var g in GP.rp) gpRemoteDrop(g); } }
}

/* ---------- Guild Pet window (tap the pet at the back of the Guild Hall) ---------- */
function openGuildPet() { openPanel('Guild Pet', renderGuildPet); if (socOnline()) pvpSend({ t: 'gv' }); }
function gpStatLines(L) { var S = gpStats(L); return ['❤ HP ' + S.hp.toLocaleString(), '⚔ Atk ' + S.atk.toLocaleString(), '🛡 Def ' + S.def.toLocaleString(), '🏃 Movement ' + S.spd, '💥 Crit Damage ' + S.cdmg + '%', '🎯 Crit Rate ' + S.crate + '%']; }
function renderGuildPet(body) {
  h('div', 'ds', 'A Croczilla-look pet owned by the whole guild. It joins every Guild Defence and Guild War by itself (nobody controls it): it kills the invaders in Guild Defence and the enemy guilds in Guild War. Only the guild master can buy it; every guild mate can feed it equipment to level it up (Lv 1 - ' + GP_MAX + ').', body);
  if (!GUILD.g) { h('div', 'ds', 'You are not in a guild.', body); return; }
  var g = GUILD.g, inf = g.pet, isLead = g.leader === socUid();
  if (!inf) {
    var r = h('div', 'item', null, body); h('div', 'ico', '🐊', r); var nm = h('div', 'nm', null, r); h('div', null, 'Guild Pet - Level 1', nm); gpStatLines(1).forEach(function (t) { h('div', 'ds', t, nm); });
    h('div', 'ds', 'Price: ' + GP_PRICE.toLocaleString() + ' gold (guild master only)', body).style.cssText = 'margin:8px 0;font-weight:bold';
    if (isLead) btn(body, 'Buy Guild Pet - ' + GP_PRICE.toLocaleString() + ' G', function () { if (P.gold < GP_PRICE) { log('Not enough gold (' + GP_PRICE.toLocaleString() + ' needed).', '#ff9a9a'); return; } if (!socOnline()) { log('Not connected to the server.', '#ff9a9a'); return; } pvpSend({ t: 'gpb' }); }, { cls: 'good', disabled: P.gold < GP_PRICE });
    else h('div', 'ds', 'Ask your guild master to buy the Guild Pet.', body).style.color = '#ffb86b';
    return;
  }
  var L = inf.lv | 0, S = gpStats(L), nx = gpStats(L + 1), need = gpNeed(L);
  var r2 = h('div', 'item', null, body); h('div', 'ico', '🐊', r2); var n2 = h('div', 'nm', null, r2);
  h('div', null, 'Guild Pet - Level ' + L + (L >= GP_MAX ? ' (MAX)' : ''), n2); h('div', 'ds', L >= GP_MAX ? 'Maximum level reached.' : 'EXP ' + (inf.xp | 0).toLocaleString() + ' / ' + need.toLocaleString(), n2);
  gpStatLines(L).forEach(function (t) { h('div', 'ds', t, n2); });
  if (L < GP_MAX) h('div', 'ds', 'Next level: +1,000,000 HP, +1,000 Atk, +500 Def, +5% Crit Damage, +5% Crit Rate', n2).style.color = '#9fe3a0';
  h('div', 'rare', '🍖 Feed equipment (weapon, helmet, armor, gloves, pants, wings)', body);
  h('div', 'ds', 'Gear from the NPC merchant gives 1 EXP, any other gear gives 3 EXP. Equipped gear can not be fed.', body);
  if (L >= GP_MAX) return;
  var list = P.owned.filter(gpFeedable);
  var low = list.filter(function (id) { return gpExpOf(id) === 1 && !(P.upg[id] > 0); }).slice(0, 300), hi = list.filter(function (id) { return gpExpOf(id) === 3 && !(P.upg[id] > 0); }).slice(0, 300);
  if (low.length) btn(body, 'Feed all NPC gear (' + low.length + ' items, +' + low.length + ' EXP)', function () { gpConfirm('Feed ' + low.length + ' NPC items?', 'They give +' + low.length + ' EXP and are gone for good.', '🍖', function () { gpFeedDo(low); }); }, { cls: 'good', disabled: !!GP_BUSY });
  if (hi.length) btn(body, 'Feed all other gear (' + hi.length + ' items, +' + hi.length * 3 + ' EXP)', function () { gpConfirm('Feed ' + hi.length + ' items?', 'They give +' + hi.length * 3 + ' EXP and are gone for good.', '🍖', function () { gpFeedDo(hi); }); }, { cls: 'good', disabled: !!GP_BUSY });
  if (!list.length) h('div', 'ds', 'You have no spare equipment to feed.', body);
  list.slice(0, 80).forEach(function (id) {
    var it = ITEMS[id], x = gpExpOf(id), r3 = h('div', 'item', null, body); r3.style.cursor = 'pointer'; h('div', 'ico', it.emoji || '🎒', r3); var n3 = h('div', 'nm', null, r3);
    h('div', null, it.name + (P.upg[id] > 0 ? ' +' + P.upg[id] : ''), n3); h('div', 'ds', it.slot + ' | feeds +' + x + ' EXP' + (P.upg[id] > 0 ? ' | upgraded!' : ''), n3);
    r3.addEventListener('click', function () { gpConfirm('Feed ' + it.name + (P.upg[id] > 0 ? ' +' + P.upg[id] : '') + ' to the Guild Pet?', 'It gives +' + x + ' EXP and the item is gone for good.' + (P.upg[id] > 0 ? ' WARNING: it is upgraded +' + P.upg[id] + '!' : ''), it.emoji || '🎒', function () { gpFeedDo([id]); }); });
  });
  if (list.length > 80) h('div', 'ds', '... and ' + (list.length - 80) + ' more (feed in batches).', body);
}
function gpConfirm(title, text, icon, onOk) {        // confirmation popup: only the two buttons close it (a tap outside does nothing)
  var old = document.getElementById('gp-dlg'); if (old) old.remove();
  var ov = document.createElement('div'); ov.id = 'gp-dlg'; ov.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:175;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.68)';
  var card = document.createElement('div'); card.style.cssText = 'width:min(86vw,300px);box-sizing:border-box;padding:16px;text-align:center;color:#fff;background:#14202c;border:1px solid #5a8ab0;border-radius:8px';
  function add(css, txt) { var e = document.createElement('div'); e.style.cssText = css; e.textContent = txt; card.appendChild(e); return e; }
  add('font-size:30px', icon); add('font-weight:bold;margin:4px 0', title); add('font-size:13px;color:#9fc3dd;margin-bottom:12px', text);
  var row = document.createElement('div'); row.style.cssText = 'display:flex;gap:8px'; card.appendChild(row);
  var ok = document.createElement('button'); ok.textContent = 'Feed'; ok.style.cssText = 'flex:1;padding:10px 0;background:#2f8f4e;color:#fff;border:0;border-radius:6px;font-weight:bold;font-size:15px'; row.appendChild(ok);
  var cn = document.createElement('button'); cn.textContent = 'Cancel'; cn.style.cssText = 'flex:1;padding:10px 0;background:#444;color:#fff;border:0;border-radius:6px;font-size:15px'; row.appendChild(cn);
  cn.addEventListener('click', function () { sfx('ui'); ov.remove(); }); ok.addEventListener('click', function () { sfx('ui'); ov.remove(); onOk(); });
  ov.appendChild(card); document.body.appendChild(ov);
}
function gpFeedDo(ids) {
  if (GP_BUSY || !ids.length) return; if (!socOnline()) { log('Not connected to the server.', '#ff9a9a'); return; }
  ids = ids.filter(gpFeedable).slice(0, 300); var a = 0, b = 0; ids.forEach(function (id) { if (gpExpOf(id) === 1) a++; else b++; });
  GP_BUSY = { ids: ids, t: setTimeout(function () { GP_BUSY = null; try { rerender(); } catch (e) {} }, 10000) }; pvpSend({ t: 'gpf', a: a, b: b });
}
function gpOnMsg(m) {
  if (m.t === 'gps' || m.t === 'gpd' || m.t === 'gph' || m.t === 'gpc') { gpMsg(m); return; }
  if (m.t === 'gpb') {
    if (m.ok) { P.gold = Math.max(0, P.gold - shopRec(acSpend(GP_PRICE), 'gold', 'Guild Pet', 'guild_pet')); log('🐊 You bought the Guild Pet for your guild!', '#ffe066'); sfx('level'); saveGame(); } else log(m.msg || 'Cannot buy the Guild Pet.', '#ff9a9a');
  } else if (m.t === 'gpf') {
    var w = GP_BUSY; GP_BUSY = null; if (w) clearTimeout(w.t);
    if (m.ok && w) { w.ids.forEach(function (id) { if (P.owned.indexOf(id) >= 0 && gpFeedable(id)) trRemove(id); }); log('🍖 The Guild Pet ate ' + w.ids.length + ' items: +' + m.gain + ' EXP' + (m.up ? ' - LEVEL UP! (Lv ' + m.lv + ')' : '') + '.', '#ffe066'); sfx(m.up ? 'level' : 'coin'); saveGame(); }
    else if (!m.ok) log(m.msg || 'The Guild Pet can not eat now.', '#ff9a9a');
  }
  if (ui.open === 'Guild Pet') rerender();
}
