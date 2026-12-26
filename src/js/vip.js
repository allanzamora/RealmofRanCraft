/* ---------- VIP Subscription: 7 days, daily Gold + Costume Pieces (Costume Pieces grow every day). Only 1 VIP at a time. ---------- */
var VIP_DAY = 86400000, VIP_DAYS = 7;
var VIP_PLANS = {
  1: { name: 'VIP 1', php: 50, gold: 5000000, pc: 35, inc: 5, color: '#9be3ff', emoji: '🥈' },
  2: { name: 'VIP 2', php: 100, gold: 10000000, pc: 80, inc: 10, color: '#ffd24a', emoji: '🥇' },
  3: { name: 'VIP 3', php: 150, gold: 20000000, pc: 130, inc: 15, color: '#ff8ad8', emoji: '👑' }
};
[1, 2, 3].forEach(function (n) {
  var id = 'vip_card_' + n, V = VIP_PLANS[n];
  ITEMS[id] = { id: id, name: 'VIP Card ' + n, type: 'material', emoji: V.emoji, color: 0xffd24a, price: 0, noMarket: true, desc: 'Use it to start ' + V.name + ' for 7 days: ' + V.gold / 1000000 + 'M Gold + ' + V.pc + '+ Costume Pieces every day. Only one VIP at a time.' };
  ITEM_ORDER.push(id);
});
var VIP_CARD_IDS = ['vip_card_1', 'vip_card_2', 'vip_card_3'];
function vipInfo() {          // null when there is no running VIP; otherwise plan, day number (0-6), days left, whether today's reward is claimed
  var v = P.vip; if (!v || !VIP_PLANS[v.lv]) return null;
  var now = Date.now(), end = v.st + VIP_DAYS * VIP_DAY; if (now >= end) return null;
  var k = Math.max(0, Math.floor((now - v.st) / VIP_DAY)), V = VIP_PLANS[v.lv];
  return { lv: v.lv, V: V, k: k, left: Math.max(1, Math.ceil((end - now) / VIP_DAY)), end: end, nextAt: v.st + (k + 1) * VIP_DAY, claimed: v.last === k, pc: V.pc + V.inc * k, gold: V.gold };
}
function vipExpPct() { var i = vipInfo(); return i ? i.lv * 5 : 0; }      // VIP1 +5% / VIP2 +10% / VIP3 +15% EXP
function vipClaim() {
  var i = vipInfo(); if (!i || i.claimed) return false;
  P.vip.last = i.k; P.gold = Math.min(1e12, P.gold + i.gold); P.inv.costume_piece = (P.inv.costume_piece | 0) + i.pc;
  try { sfx('coin'); } catch (e) {} log('VIP daily reward: +' + i.gold.toLocaleString('en-US') + ' Gold, +' + i.pc + ' Costume Pieces!', '#ffd24a');
  saveGame(); return true;
}
function vipUseCard(n) {
  var id = 'vip_card_' + n; if ((P.inv[id] | 0) < 1) return;
  if (vipInfo()) { log('You already have a running VIP. Wait until it expires before using another VIP Card.', '#ff9a9a'); return; }
  P.inv[id]--; if (P.inv[id] <= 0) delete P.inv[id];
  P.vip = { lv: n, st: Date.now(), last: -1 };
  try { sfx('coin'); } catch (e) {} log(VIP_PLANS[n].name + ' started! It lasts 7 days. Claim your reward every day in Menu > VIP Subscription.', '#ffd24a');
  saveGame(); if (typeof ui !== 'undefined' && ui.open === 'VIP Subscription') rerender(); else openVip();
}
function openVip() { openPanel('VIP Subscription', renderVip); }
function fmtLeft(ms) { var s = Math.max(0, Math.floor(ms / 1000)), hh = Math.floor(s / 3600), mm = Math.floor(s % 3600 / 60); return hh + 'h ' + mm + 'm'; }
function renderVip(body) {
  var i = vipInfo();
  h('div', 'sec', 'Your VIP', body);
  var box = h('div', 'item', null, body); box.style.display = 'block';
  if (!i) {
    h('div', null, P.vip && VIP_PLANS[P.vip.lv] ? 'Your ' + VIP_PLANS[P.vip.lv].name + ' has expired.' : 'No active VIP subscription.', box).style.fontWeight = 'bold';
    h('div', 'ds', 'VIP days left: 0', box);
  } else {
    var t = h('div', null, i.V.emoji + ' Current subscription: ' + i.V.name, box); t.style.cssText = 'font-weight:bold;color:' + i.V.color + ';font-size:15px';
    h('div', 'ds', 'VIP days left: ' + i.left + ' of ' + VIP_DAYS + '  (day ' + (i.k + 1) + ')', box);
    h('div', 'ds', 'Today\'s reward: ' + i.gold.toLocaleString('en-US') + ' Gold + ' + i.pc + ' Costume Pieces', box);
    if (i.claimed) h('div', 'ds', '✅ Claimed. Next reward in ' + fmtLeft(i.nextAt - Date.now()) + (i.k >= VIP_DAYS - 1 ? '' : ' (' + (i.pc + i.V.inc) + ' Costume Pieces)') + (i.k >= VIP_DAYS - 1 ? ' - this was the last day' : ''), box);
    else btn(box, '🎁 Claim today\'s reward', function () { vipClaim(); rerender(); }, { cls: 'good' });
  }
  var own = VIP_CARD_IDS.filter(function (id) { return (P.inv[id] | 0) > 0; });
  if (own.length) {
    h('div', 'sec', 'Your VIP Cards', body);
    own.forEach(function (id) { var n = +id.slice(-1), r = h('div', 'item', null, body); h('div', 'nm', ITEMS[id].emoji + ' ' + ITEMS[id].name + '  x' + P.inv[id], r); btn(r, 'Use', function () { vipUseCard(n); }, { cls: 'good', disabled: !!i }); });
    if (i) h('div', 'ds', 'You can use a card again after your current VIP expires.', body);
  }
  btn(body, '💙 Subscribe', function () { openSupport(); }, { cls: 'good' });
  h('div', 'sec', 'VIP Plans (7 days each)', body);
  [1, 2, 3].forEach(function (n) {
    var V = VIP_PLANS[n], d = h('div', 'item', null, body); d.style.display = 'block';
    var t2 = h('div', null, V.emoji + ' ' + V.name + '  -  ' + V.php + ' Php', d); t2.style.cssText = 'font-weight:bold;color:' + V.color;
    h('div', 'ds', 'Daily: ' + (V.gold / 1000000) + 'M Gold + ' + V.pc + ' Costume Pieces (+' + V.inc + ' more each day)', d);
    var days = []; for (var k = 0; k < VIP_DAYS; k++) days.push(V.pc + V.inc * k);
    h('div', 'ds', 'Perks: +' + (n * 5) + '% EXP from kills · enter ANY map even if your level is too low · coloured name border', d);
    h('div', 'ds', 'Costume Pieces by day: ' + days.join(', '), d);
  });
  h('div', 'sec', 'How it works', body);
  var ul = h('ul', 'supul', null, body);
  ['Tap Subscribe, pick VIP 1 / 2 / 3 in Support and send the payment. You will receive a VIP Card (or a redeem code for one).',
   'Use the VIP Card from Bag > Items (or here). It starts your VIP right away and the 7-day timer begins.',
   'Come back every day and tap Claim. Each day gives Gold plus Costume Pieces, and the Costume Pieces grow every day (VIP 2: 80, 90, 100 ... 140).',
   'A day\'s reward must be claimed that same day. Missed days cannot be claimed later, only the current day.',
   'You can only have one VIP at a time. To get another VIP you must wait until your current one expires.',
   'While VIP is active you get bonus EXP (VIP 1: +5%, VIP 2: +10%, VIP 3: +15%) and can travel to any map, no level needed (maps that need a key still need it).',
   'Costume Pieces can be used in the Costume Shop > Diamonds tab (1 piece = 1 diamond).'].forEach(function (x) { h('li', null, x, ul); });
}
var vipSeen = -9;
setInterval(function () {        // gentle reminder once per day-slot when a reward is waiting; also tells when VIP ends
  try {
    var i = vipInfo(); if (!i) { if (P.vip && P.vip.lv && !P.vip.endMsg && Date.now() >= P.vip.st + VIP_DAYS * VIP_DAY) { P.vip.endMsg = 1; log('Your VIP subscription has expired.', '#ff9a9a'); } return; }
    if (!i.claimed && vipSeen !== i.k) { vipSeen = i.k; log('👑 Your VIP daily reward is ready! Menu > VIP Subscription.', '#ffd24a'); }
  } catch (e) {}
}, 30000);
