/* trade.js - Player menu: TRADE (items + gold, two-step lock/confirm, server v8 relay) and VIEW (other player's character, stats and gear) */
var TR = { on: false, peer: 0, name: '', out: 0, outAt: 0, req: null, my: { items: [], gold: 0, v: 0 }, their: { items: [], gold: 0, v: 0 }, myL: null, thL: null, myO: null, thO: null, add: false, tab: 'g', done: false, k2: 0, thK: false, k2t: 0, last: null };
var TR_MAXI = 8;
function trOnline() { return !!(PVP.ws && PVP.ws.readyState === 1 && PVP.ver >= 8); }
function trSend(t, to, p) { pvpSend({ t: t, to: to, p: p || {} }); }
function trBusy() { return TR.on || DUEL.on || P.dead; }
/* ---------- request ---------- */
function tradeRequest(p) {
  if (!p || !p.remote || p.state === 'dead') return;
  if (!trOnline()) { log('Trade needs the online server v8. Update server.js / worker.js.', '#ff9a9a'); return; }
  if (trBusy()) { log('You cannot trade right now.', '#ff9a9a'); return; }
  if (performance.now() - TR.outAt < 6000) { log('Wait a few seconds before sending another trade request.', '#ff9a9a'); return; }
  TR.out = p.pid; TR.outAt = performance.now(); trSend('tq', p.pid); log('Trade request sent to ' + p.name + '...', '#9fe3ff');
}
function trShowReq(on) { var d = $('trade-req'); if (!d) return; d.style.display = on ? 'block' : 'none'; if (on && TR.req) $('trade-req-t').textContent = TR.req.fn + ' wants to trade with you!'; }
function tradeAccept() { var r = TR.req; TR.req = null; trShowReq(false); if (!r) return; if (!pvpPeer(r.from) || trBusy()) { trSend('tn', r.from); return; } trSend('ta', r.from); trStart(r.from, r.fn); }
function tradeDecline() { var r = TR.req; TR.req = null; trShowReq(false); if (r) trSend('tn', r.from); }
function trStart(id, name) {
  TR.on = true; TR.peer = id; TR.name = name; TR.out = 0; TR.my = { items: [], gold: 0, v: 0 }; TR.their = { items: [], gold: 0, v: 0 }; TR.myL = TR.thL = TR.myO = TR.thO = null; TR.add = false; TR.tab = 'g'; TR.done = false; TR.k2 = 0; TR.thK = false; TR.k2t = 0;
  openPanel('Trade', renderTrade); sfx('level'); log('Trade started with ' + name + '.', '#9fe3ff');
}
function tradeCancel(msg, silent, force) {
  if (!TR.on) { TR.req = null; trShowReq(false); return; }
  if (TR.k2 && !TR.done && !force) { if (ui.open !== 'Trade') openPanel('Trade', renderTrade); log('Trade is being completed - please wait a moment...', '#9fe3ff'); return; }      // phase 2 started: the other side may already be finishing, so it can no longer be cancelled
  if (!silent && PVP.ws && PVP.ws.readyState === 1) trSend('tx', TR.peer);
  TR.on = false; TR.req = null; trShowReq(false); if (ui.open === 'Trade') closePanel(); if (msg) log(msg, '#ffb37a');
}
function trOnClose() { if (TR.on && ui.open === 'Trade' && !TR.done) tradeCancel('Trade cancelled.'); }
/* ---------- offers ---------- */
function trValidV(m) { return m && m.mv === TR.their.v && m.tv === TR.my.v; }
function trMyLocked() { return !!(TR.myL && TR.myL.mv === TR.my.v && TR.myL.tv === TR.their.v); }
function trThLocked() { return trValidV(TR.thL); }
function trMyOk() { return !!(TR.myO && TR.myO.mv === TR.my.v && TR.myO.tv === TR.their.v); }
function trThOk() { return trValidV(TR.thO); }
function trData(id) { var d = itemData(id); d.b = ITEMS[id].base || id; return d; }   // shop-bought gear is owned by its base id (no instance)
function trRemove(id) { var it = ITEMS[id]; if (it && it.base) removeInstance(id); else { var i = P.owned.indexOf(id); if (i >= 0) P.owned.splice(i, 1); delete P.upg[id]; if (P.stars) delete P.stars[id]; } }
function trWire(it) { return it.k === 'g' ? { k: 'g', d: trData(it.id) } : { k: 'i', id: it.id, n: it.n }; }
function trPushOffer() { TR.my.v++; TR.myL = TR.myO = null; trSend('to', TR.peer, { v: TR.my.v, g: TR.my.gold, it: TR.my.items.map(trWire) }); rerender(); }
function trSane(list) {
  var out = []; (Array.isArray(list) ? list : []).slice(0, TR_MAXI).forEach(function (w) {
    if (!w) return;
    if (w.k === 'g' && w.d && ITEMS[w.d.b] && ITEMS[w.d.b].type === 'gear') out.push({ k: 'g', d: w.d });
    else if (w.k === 'i' && ITEMS[w.id] && w.n >= 1 && w.n <= 99999) out.push({ k: 'i', id: String(w.id), n: w.n | 0 });
  }); return out;
}
function trCanOffer(id) { var it = ITEMS[id]; return it && it.type === 'gear' && id !== 'weapon0' && it.base !== 'weapon0' && !EQ_SLOTS.some(function (s) { return P.equip[s] === id; }) && !TR.my.items.some(function (x) { return x.k === 'g' && x.id === id; }); }
function trHasAll() {
  if (TR.my.gold > P.gold) return false;
  return TR.my.items.every(function (x) { return x.k === 'g' ? (P.owned.indexOf(x.id) >= 0 && ITEMS[x.id]) : ((P.inv[x.id] | 0) >= x.n); });
}
function trCommit() {
  if (TR.done || !TR.on) return; TR.done = true;
  if (!trHasAll()) { TR.done = false; tradeCancel('Trade failed: you no longer have the offered items / gold.', false, true); return; }
  TR.my.items.forEach(function (x) { if (x.k === 'g') trRemove(x.id); else P.inv[x.id] = Math.max(0, (P.inv[x.id] | 0) - x.n); });
  P.gold -= TR.my.gold;
  TR.their.items.forEach(function (x) { if (x.k === 'g') lootGive(x.d); else P.inv[x.id] = (P.inv[x.id] | 0) + x.n; });
  P.gold += Math.min(1e12, Math.max(0, TR.their.gold | 0)); saveGame(); cloudNow(); sfx('coin');
  log('✅ Trade complete with ' + TR.name + '!' + (TR.their.gold ? ' Received ' + TR.their.gold.toLocaleString('en-US') + ' G.' : ''), '#ffd54f');
  TR.last = { peer: TR.peer, until: performance.now() + 15000, mv: TR.my.v, tv: TR.their.v }; TR.on = false; if (ui.open === 'Trade') closePanel();
}
/* Two-phase finish (no lost items): when both sides confirmed, each side checks it still owns everything and sends a "ready" (tc, k:2). The swap happens only when BOTH readies have arrived; readies are re-sent until then, so a dropped message can no longer leave one side without its items. */
function trSendK2() { trSend('tc', TR.peer, { k: 2, mv: TR.my.v, tv: TR.their.v }); }
function trCheck() {
  if (!TR.on || TR.done || !trMyOk() || !trThOk() || !trMyLocked() || !trThLocked()) return;
  if (!TR.k2) { if (!trHasAll()) { tradeCancel('Trade failed: you no longer have the offered items / gold.', false, true); return; } TR.k2 = 1; TR.k2t = performance.now(); trSendK2(); rerender(); }
  if (TR.k2 && TR.thK) trCommit();
}
function tradeOnMsg(m) {
  var p = m.p || {};
  if (m.t === 'tq') { if (trBusy() || TR.req || !pvpPeer(m.from) || !pkOkTrade()) { trSend('tn', m.from); return true; } TR.req = { from: m.from, fn: m.fn || 'A player', at: performance.now() }; trShowReq(true); sfx('hurt'); log('🤝 ' + TR.req.fn + ' wants to trade!', '#9fe3ff'); return true; }
  if (m.t === 'ta') { if (TR.out === m.from && !TR.on && performance.now() - TR.outAt < 20000) trStart(m.from, m.fn || 'Player'); return true; }
  if (m.t === 'tn') { if (TR.out === m.from) { TR.out = 0; log((m.fn || 'The player') + ' declined the trade.', '#ff9a9a'); } return true; }
  if (m.t === 'tx') { if (TR.on && TR.peer === m.from) tradeCancel((m.fn || 'The player') + ' cancelled the trade.', true); return true; }
  if (m.t === 'tc' && p.k === 2 && !TR.on && TR.last && TR.last.peer === m.from && performance.now() < TR.last.until) { trSend('tc', m.from, { k: 2, mv: TR.last.mv, tv: TR.last.tv }); return true; }      // I already finished: re-confirm so the other side can finish too
  if (!TR.on || TR.peer !== m.from) return true;
  if (m.t === 'tc' && p.k === 2) { if (trValidV({ mv: p.mv, tv: p.tv })) { TR.thK = true; trCheck(); } return true; }
  if (m.t === 'to') { if (TR.k2) return true;      // already finishing: ignore late offer changes
  TR.their = { v: p.v | 0, gold: Math.max(0, Math.min(1e12, p.g | 0)), items: trSane(p.it) }; TR.myL = TR.myO = TR.thL = TR.thO = null; rerender(); sfx('ui'); return true; }
  if (m.t === 'tl') { TR.thL = p.on ? { mv: p.mv, tv: p.tv } : null; if (!p.on) TR.thO = null; rerender(); return true; }
  if (m.t === 'tc') { TR.thO = { mv: p.mv, tv: p.tv }; rerender(); trCheck(); return true; }
  return true;
}
function pkOkTrade() { return true; }
function updateTrade() {
  if (TR.on && TR.k2 && !TR.done) { var nw = performance.now(); if (nw - (TR.k2r || 0) > 700) { TR.k2r = nw; trSendK2(); } if (nw - TR.k2t > 20000) tradeCancel('Trade timed out.', false, true); return; }      // phase 2: keep re-sending ready until both sides have it
  if (TR.on && !TR.done && !TR.k2 && trMyOk() && !trThOk() && performance.now() - (TR.k1r || 0) > 1500) { TR.k1r = performance.now(); trSend('tc', TR.peer, { mv: TR.my.v, tv: TR.their.v }); }      // my confirm may have been lost: send it again
  if (TR.req && performance.now() - TR.req.at > 15000) { TR.req = null; trShowReq(false); }
  if (TR.on && !TR.done) { if (!pvpPeer(TR.peer)) tradeCancel('Trade cancelled: the other player left.', true); else if (P.dead || DUEL.on) tradeCancel('Trade cancelled.'); }
}
/* ---------- trade window ---------- */
function trRow(parent, x, onX) {
  var r;
  if (x.k === 'g') r = mkRow(parent, x.d || trData(x.id)).row; else { var it = ITEMS[x.id]; r = h('div', 'item', null, parent); iconEl(r, it.icon, it.emoji || '?'); var nm = h('div', 'nm', null, r); h('div', null, it.name + ' x' + x.n, nm); }
  if (onX) btn(r, 'Remove', onX, { cls: 'danger' }); return r;
}
function renderTrade(body0) {
  var body = body0;
  if (!TR.on) { h('div', 'ds', 'No trade.', body); return; }
  var pbx = document.getElementById('panel-box'); if (pbx) pbx.style.width = 'min(96vw,900px)';      // wide panel: offer on the left, your item list on the right
  var wrap = h('div', null, null, body0); wrap.style.cssText = 'display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start';
  body = h('div', null, null, wrap); body.style.cssText = 'flex:1 1 300px;min-width:0';
  var RP = h('div', null, null, wrap); RP.style.cssText = 'flex:1 1 300px;min-width:0;max-height:68vh;overflow-y:auto;border-left:1px solid rgba(255,255,255,.18);padding-left:10px';
  RP.addEventListener('scroll', function () { TR.rsc = RP.scrollTop; });
  var ml = trMyLocked(), tl = trThLocked(), mo = trMyOk(), to = trThOk();
  h('div', 'sec', 'Trading with ' + TR.name, body);
  h('div', 'ds', (ml ? '🔒 You locked' : '🔓 You: editing') + '   |   ' + (tl ? '🔒 ' + TR.name + ' locked' : '🔓 ' + TR.name + ': editing') + (mo ? '   |   ✔ You confirmed' : '') + (to ? '   |   ✔ ' + TR.name + ' confirmed' : ''), body);
  h('div', 'sec', 'You offer', body);
  TR.my.items.forEach(function (x, i) { trRow(body, x, ml ? null : function () { TR.my.items.splice(i, 1); trPushOffer(); }); });
  if (!TR.my.items.length) h('div', 'ds', 'No items yet.', body);
  var gr = h('div', 'btns', null, body), inp = h('input', null, null, gr); inp.type = 'text'; inp.inputMode = 'numeric'; inp.autocomplete = 'off'; inp.name = 'trgold'; inp.placeholder = 'Gold (you have ' + P.gold.toLocaleString('en-US') + ')'; inp.value = TR.my.gold ? String(TR.my.gold) : ''; inp.disabled = ml;
  inp.style.cssText = 'flex:1;min-width:90px;padding:8px;border-radius:8px;border:1px solid #888;background:#111a33;color:#fff;font-size:14px;box-sizing:border-box';
  inp.addEventListener('input', function () { var v = inp.value.replace(/[^0-9]/g, ''); if (v !== inp.value) inp.value = v; });
  btn(gr, 'Set gold', function () { var v = Math.min(P.gold, parseInt(inp.value, 10) || 0); TR.my.gold = v; trPushOffer(); }, { disabled: ml });
  h('div', 'sec', 'Your items', RP); h('div', 'ds', '💎 Diamonds: ' + (P.diamonds | 0).toLocaleString('en-US') + '   ·   🪙 Gold: ' + P.gold.toLocaleString('en-US'), RP);
  if (ml) h('div', 'ds', 'Your offer is locked - unlock it to add or remove items.', RP);
  if (!ml) {
    var tb = h('div', 'btns', null, RP);
    btn(tb, 'Gear', function () { TR.tab = 'g'; rerender(); }, { cls: TR.tab === 'g' ? 'good' : '' }); btn(tb, 'Items', function () { TR.tab = 'i'; rerender(); }, { cls: TR.tab === 'i' ? 'good' : '' });
    if (TR.tab === 'g') {
      var any = false;
      P.owned.forEach(function (id) { if (!trCanOffer(id)) return; any = true; var r = mkRow(RP, trData(id)).row; btn(r, 'Offer', function () { if (TR.my.items.length >= TR_MAXI) { log('Max ' + TR_MAXI + ' items per trade.', '#ff9a9a'); return; } TR.my.items.push({ k: 'g', id: id }); trPushOffer(); }, { cls: 'good' }); });
      if (!any) h('div', 'ds', 'No unequipped gear to offer.', RP);
    } else {
      var any2 = false;
      BAG_ITEMS.forEach(function (id) {
        var have = (P.inv[id] | 0) - TR.my.items.filter(function (x) { return x.k === 'i' && x.id === id; }).reduce(function (a, x) { return a + x.n; }, 0); if (!ITEMS[id] || have < 1) return; any2 = true;
        var r = h('div', 'item', null, RP), it = ITEMS[id]; iconEl(r, it.icon, it.emoji || '?'); var nm = h('div', 'nm', null, r); h('div', null, it.name + ' x' + have, nm);
        btn(r, 'Offer 1', function () { addStack(id, 1); }, { cls: 'good' }); if (have > 1) btn(r, 'Offer all', function () { addStack(id, have); }, { cls: 'good' });
      });
      if (!any2) h('div', 'ds', 'No stackable items to offer.', RP);
    }
  }
  h('div', 'sec', TR.name + ' offers', body);
  TR.their.items.forEach(function (x) { trRow(body, x, null); });
  if (!TR.their.items.length) h('div', 'ds', 'No items yet.', body);
  h('div', 'ds', 'Gold: ' + TR.their.gold.toLocaleString('en-US') + ' G', body);
  var bb = h('div', 'btns', null, body);
  btn(bb, ml ? 'Unlock offer' : 'Lock offer', function () {
    if (ml) { TR.myL = TR.myO = null; trSend('tl', TR.peer, { on: 0 }); rerender(); return; }
    if (!trHasAll()) { log('You do not have everything you offered.', '#ff9a9a'); return; }
    TR.myL = { mv: TR.my.v, tv: TR.their.v }; trSend('tl', TR.peer, { on: 1, mv: TR.my.v, tv: TR.their.v }); rerender();
  }, { cls: ml ? '' : 'good' });
  btn(bb, mo ? 'Waiting...' : 'Confirm trade', function () {
    if (!(trMyLocked() && trThLocked())) return; if (!trHasAll()) { log('You do not have everything you offered.', '#ff9a9a'); return; }
    TR.myO = { mv: TR.my.v, tv: TR.their.v }; trSend('tc', TR.peer, { mv: TR.my.v, tv: TR.their.v }); rerender(); trCheck();
  }, { cls: 'good', disabled: !(ml && tl) || mo });
  btn(bb, 'Cancel trade', function () { tradeCancel('Trade cancelled.'); }, { cls: 'danger' });
  h('div', 'ds', 'Both players must LOCK, then both CONFIRM. Changing an offer cancels the locks. Always check the other side before confirming.', body);
  RP.scrollTop = TR.rsc | 0;
}
function addStack(id, n) {
  if (TR.my.items.length >= TR_MAXI) { log('Max ' + TR_MAXI + ' items per trade.', '#ff9a9a'); return; }
  var ex = TR.my.items.filter(function (x) { return x.k === 'i' && x.id === id; })[0]; if (ex) ex.n += n; else TR.my.items.push({ k: 'i', id: id, n: n }); trPushOffer();
}
/* ---------- VIEW: look at another player's character, stats and gear ---------- */
var VW = { id: 0, name: '', data: null, at: 0, loading: false };
function viewRequest(p) {
  if (!p || !p.remote) return;
  if (!trOnline()) { log('View needs the online server v8. Update server.js / worker.js.', '#ff9a9a'); return; }
  if (performance.now() - VW.at < 1500) return; VW.at = performance.now(); VW.id = p.pid; VW.name = p.name; VW.data = null; VW.loading = true; VW.peer = p;
  trSend('vq', p.pid); openPanel('View: ' + p.name, renderView, { preview: true }); setTimeout(function () { if (VW.loading && VW.id === p.pid) { VW.loading = false; rerender(); } }, 5000);
}
function viewSnapshot() {
  var eq = {}; EQ_SLOTS.forEach(function (sl) { var id = P.equip[sl]; if (id && ITEMS[id]) eq[sl] = itemData(id); });
  return { lvl: P.lvl, reb: P.reb | 0, rk: (rankIdx() >= 0 && RANKS[rankIdx()]) ? RANKS[rankIdx()].name : '', atk: Math.round(atkVal()), def: Math.round(defVal()), hp: maxHp(), mp: maxMp(), cr: Math.round(critChance() * 1000) / 10, cd: Math.round(critMul() * 100), eq: eq };
}
function viewOnMsg(m) {
  if (m.t === 'vq') { trSend('vr', m.from, viewSnapshot()); return true; }
  if (m.t === 'vr') {
    if (m.from !== VW.id) return true; var p = m.p || {}, eq = {};
    for (var sl in (p.eq || {})) { var d = p.eq[sl]; if (EQ_SLOTS.indexOf(sl) >= 0 && d && ITEMS[d.b]) eq[sl] = d; }
    VW.data = { lvl: p.lvl | 0, reb: p.reb | 0, rk: String(p.rk || '').slice(0, 24), atk: p.atk | 0, def: p.def | 0, hp: p.hp | 0, mp: p.mp | 0, cr: +p.cr || 0, cd: p.cd | 0, eq: eq }; VW.loading = false;
    if (ui.open === 'View: ' + VW.name) { applyViewDress(); rerender(); } return true;
  }
  return false;
}
function applyViewDress() { var q = VW.peer; if (!q || !pvw) return; }
function renderView(body) {
  var q = VW.peer; if (VW.loading) { h('div', 'ds', 'Loading ' + VW.name + '...', body); return; }
  if (!VW.data) { h('div', 'ds', VW.name + ' did not answer (they may have an old version).', body); return; }
  var d = VW.data; h('div', 'sec', VW.name + '  ·  Lv ' + d.lvl + (d.reb ? '  ·  Rebirth ' + d.reb : ''), body); if (d.rk) h('div', 'ds', 'Rank: ' + d.rk, body);
  h('div', 'sec', 'Stats', body);
  [['⚔ Attack', d.atk], ['🛡 Defence', d.def], ['❤ Max HP', d.hp], ['💧 Max MP', d.mp], ['🎯 Crit rate', d.cr + '%'], ['💥 Crit damage', d.cd + '%']].forEach(function (s) { var r = h('div', 'item', null, body); h('div', 'nm', s[0], r); h('div', 'ds', typeof s[1] === 'number' ? s[1].toLocaleString('en-US') : String(s[1]), r); });
  h('div', 'sec', 'Equipment', body);
  var any = false; EQ_SLOTS.forEach(function (sl) { var x = d.eq[sl]; if (!x) return; any = true; mkRow(body, x); });
  if (!any) h('div', 'ds', 'Nothing equipped.', body);
}
