/* survival.js - SURVIVAL REALM: daily event 8:30-9:00 PM PH time on the Guild War arena layout (no flag). Free-for-all PK: every other player is an enemy
   (red dot + red name, hidden from the minimap), no parties, no guild mates. Kill 20 players: 2 White Angel Fragments. Leave the map or run out of time: 1 fragment.
   After finishing (or when time is up) a 20 s countdown sends you back to your previous map. The server keeps the clock and the kill count (server/pvp_server.js). */
var SV = { on: false, endAt: 0, kills: 0, need: 20, done: false, leaveAt: 0, blocked: false, asked: false };
(function () {
  var g = MAPS.filter(function (x) { return x.id === 'guildwar'; })[0]; if (!g) return;
  var m = Object.assign({}, g, { id: 'survival', name: 'Survival Realm', sv: true, tick: function () {} });
  MAPS.push(m);
})();
function svLeft() { return SV.on ? Math.max(0, (SV.endAt - performance.now()) / 1000) : 0; }
function svGate() {
  if (!SV.on) { log('Survival Realm is not open. It opens every day at 8:30 PM (PH time) for 30 minutes.', '#ff9a9a'); return false; }
  if (SV.blocked) { log('You already took part in today\'s Survival Realm.', '#ff9a9a'); return false; }
  if (curMap && !curMap.gw) GW.prev = curMap.id; return true;
}
function svJoin() { closeGwPop(); if (curMap && curMap.sv) return; travelTo('survival'); }
function svStartLeave() { if (!SV.leaveAt) SV.leaveAt = performance.now() + 20000; }
function svUpdate(dt) {
  var e = gwHud(); e.style.display = 'block';
  var txt = '☠ SURVIVAL REALM  ' + (SV.on ? gwFmt(svLeft()) : 'ENDED') + '<br>Kills: <b>' + SV.kills + ' / ' + SV.need + '</b>' + (SV.done ? ' ✔' : '');
  if (SV.leaveAt) { var s = Math.max(0, Math.ceil((SV.leaveAt - performance.now()) / 1000)); txt += '<br><span class="gw-cap">Returning in ' + s + ' s</span>'; }
  if (e.dataset.t !== txt) { e.dataset.t = txt; e.innerHTML = txt; }
  if (SV.leaveAt && performance.now() >= SV.leaveAt) { SV.leaveAt = 0; closeGwPop(); if (curMap && curMap.sv) gwLeaveMap(); }
}
function svOnMsg(m) {
  switch (m.t) {
    case 'svi': SV.on = !!m.on; SV.endAt = performance.now() + (m.left | 0); if (!SV.on) SV.blocked = false; return true;
    case 'svn': {
      var left = (m.left | 0) / 1000;
      if (m.k === '10' || m.k === '5') { gwPopup('SURVIVAL REALM', ['Survival Realm opens in ' + m.k + ' minutes!', 'Every day 8:30 PM - 9:00 PM (PH time).', 'Free-for-all PK. Kill 20 players: 2 White Angel Fragments. Leave early or fail: 1 White Angel Fragment.'], svJoin); log('☠ Survival Realm opens in ' + m.k + ' minutes.', '#ff9a7a'); }
      else { sysChat('sv', 'Survival Realm is now Start.'); SV.on = true; SV.blocked = false; SV.endAt = performance.now() + left * 1000; if (!(curMap && curMap.sv)) { gwPopup('SURVIVAL REALM HAS OPENED!', ['Kill 20 players in ' + gwFmt(left) + '.', 'Everyone is your enemy - no teams, no parties.'], svJoin, 'go'); log('☠ Survival Realm is open! Tap JOIN EVENT.', '#ff9a7a'); } }
      return true;
    }
    case 'svs': SV.on = true; SV.endAt = performance.now() + (m.left | 0); SV.kills = m.kills | 0; SV.need = m.need | 20; SV.done = false; SV.leaveAt = 0; return true;
    case 'svk': SV.kills = m.n | 0; log('☠ Survival Realm kills: ' + SV.kills + ' / ' + (m.need || SV.need), '#ff9a7a'); sfx('level'); return true;
    case 'svdone':
      SV.done = true; SV.blocked = true; SV.kills = SV.need; svStartLeave();
      if (curMap && curMap.sv) gwPopup('SURVIVAL REALM COMPLETE!', ['You defeated 20 players!', 'Reward: 2 White Angel Fragments.', 'You will be sent back in 20 seconds.'], null, 'go');
      return true;
    case 'sve':
      SV.on = false; SV.blocked = true;
      if (curMap && curMap.sv) { svStartLeave(); gwPopup('SURVIVAL REALM OVER', [m.done ? 'Event complete - reward received.' : 'You did not reach 20 kills. You receive 1 White Angel Fragment.', 'You will be sent back in 20 seconds.']); }
      return true;
    case 'svno': log('☠ ' + m.msg, '#ff9a9a'); if (/already took part/.test(m.msg || '')) SV.blocked = true; if (curMap && curMap.sv) gwLeaveMap(); return true;
    case 'svpk': if (!SV.asked) { SV.asked = true; setTimeout(function () { SV.asked = false; }, 3000); pvpSend({ t: 'svcl' }); } return true;
    case 'svr': {
      var w = m.w | 0; if (w <= 0) return true;
      giveItem('white_angel_fragment', w); saveGame();
      successPopup({ title: 'Survival Realm Reward', name: 'White Angel Fragment x' + w, desc: w >= 2 ? 'You completed the Survival Realm! Added to your bag.' : 'Thanks for joining the Survival Realm. Added to your bag.', icon: ITEMS.white_angel_fragment.icon, emoji: '🪽', itemId: 'white_angel_fragment' });
      return true;
    }
  }
  return false;
}
