var MK_FEE = 20000;   // gold charged for every listing
/* market.js - Market Place NPC: players sell / buy gear for gold or diamonds (server v6, listings kept on the server + Firebase) */
var MK = { tab: 'buy', slot: 'weapon', cur: 'g', sort: 'hi', list: [], n: 0, loading: false, mine: [], earn: { g: 0, d: 0 }, sel: null, qty: 1, price: '', scur: 'g', pend: null };
var MK_SLOT_LIST = [['weapon', 'Weapon'], ['helmet', 'Helmet'], ['armor', 'Armor'], ['pants', 'Pants'], ['gloves', 'Gloves'], ['wings', 'Wings'], ['necklace', 'Necklace'], ['ringL', 'Ring Left'], ['ringR', 'Ring Right'], ['misc', 'Items']];
function mkMiscOk(id) { return !!ITEMS[id] && ITEMS[id].type !== 'gear' && !ITEMS[id].noMarket && id !== 'bus_card' && BAG_ITEMS.indexOf(id) >= 0; }
function mkOnline() { return !!(PVP.ws && PVP.ws.readyState === 1 && PVP.ver >= 6); }
function mkSend(o) { if (!mkOnline()) { log('The Market needs the online server (v6). Check Settings > Game server and update server.js.', '#ff9a9a'); return false; } pvpSend(o); return true; }
function itemData(id) { if (mkMiscOk(id)) return { b: id, q: MK.qty || 1 }; var it = ITEMS[id]; return { b: it.base, r: ((P.rolls[id] && P.rolls[id].r) || []).map(function (r) { return [r[0], r[1]]; }), u: upgLvl(id), s: starsOf(id), m: (P.rolls[id] && P.rolls[id].bm) || 1, c: (P.rolls[id] && P.rolls[id].cu) || null }; }
function removeInstance(id) { var i = P.owned.indexOf(id); if (i >= 0) P.owned.splice(i, 1); delete P.rolls[id]; delete P.upg[id]; if (P.stars) delete P.stars[id]; delete ITEMS[id]; }
function mkDesc(d) {      // same look as the bag: bold dark-yellow "Basic Stats:" / "Additional Stats:"
  var b = ITEMS[d.b]; if (!b) return '';
  if (b.type !== 'gear') return NB + 'Info:</b> ' + (b.desc || '');
  var bm = d.m > 1 ? d.m : 1, p = BASE_KEYS.filter(function (k) { return b[k[0]]; }).map(function (k) { return '+' + Math.round(b[k[0]] * bm * 10) / 10 + k[2] + ' ' + k[1]; });
  var s = NB + 'Basic Stats:</b> ' + p.join('  ') + (d.r && d.r.length ? '  |  ' + d.r.map(statText).join('  ') : '');
  if (d.s > 0) s += '  |  ★' + d.s + ' (+' + (d.s * 10) + '% all stats)';
  var cx = d.c ? certText(d.c) : ''; if (cx) s += '<br>' + NB + 'Additional Stats:</b> ' + cx;
  return s;
}
function mkRow(parent, d) {
  var b = ITEMS[d.b], r = h('div', 'item', null, parent), ic = iconEl(r, b.icon, b.emoji || '?');
  if (d.s > 0) starNeon(ic, d.s);
  var nm = h('div', 'nm', null, r); h('div', b.rare ? 'rare' : null, (b.rare ? '★ ' : '') + b.name + (d.u ? ' +' + d.u : '') + (b.type !== 'gear' ? '  x' + (d.q || 1) : ''), nm); h('div', 'ds', null, nm).innerHTML = mkDesc(d);
  return { row: r, nm: nm };
}
function mkFetch() { MK.loading = true; if (!mkSend({ t: 'mxl', slot: MK.slot, cur: MK.cur, sort: MK.sort })) MK.loading = false; }
function openMarket(n) { MK.sel = null; MK.price = ''; openPanel(n ? n.name : 'Market Place', renderMarket); if (mkOnline()) { mkFetch(); mkSend({ t: 'mxm' }); } }
function mkPriceTxt(p, cur) { return p.toLocaleString('en-US') + (cur === 'd' ? ' 💎' : ' G'); }
function mkSlotRow(body, onPick) {
  var row = h('div', 'btns', null, body);
  MK_SLOT_LIST.forEach(function (s) { btn(row, s[1], function () { MK.slot = s[0]; MK.sel = null; onPick(); rerender(); }, { cls: MK.slot === s[0] ? 'good' : '' }); });
}
function mkSellForm(body, id, have) {
  var f = h('div', 'dlg', null, body), misc = mkMiscOk(id);
  if (misc) {
    var qi = h('input', null, null, f); qi.type = 'text'; qi.inputMode = 'numeric'; qi.autocomplete = 'off'; qi.name = 'mkqty'; qi.placeholder = 'Quantity (max ' + have + ')'; qi.value = MK.qty;
    qi.style.cssText = 'width:100%;padding:8px;border-radius:8px;border:1px solid #888;background:#111a33;color:#fff;font-size:14px;box-sizing:border-box;margin:6px 0';
    qi.addEventListener('input', function () { var v = parseInt(qi.value.replace(/[^0-9]/g, ''), 10) || 0; v = Math.min(have, Math.min(999, v)); MK.qty = v; qi.value = v ? String(v) : ''; });
  }
  var inp = h('input', null, null, f); inp.type = 'text'; inp.inputMode = 'numeric'; inp.autocomplete = 'off'; inp.name = 'mkprice'; inp.placeholder = misc ? 'Total price (amount)' : 'Price (amount)'; inp.value = MK.price;
  inp.style.cssText = 'width:100%;padding:8px;border-radius:8px;border:1px solid #888;background:#111a33;color:#fff;font-size:14px;box-sizing:border-box;margin:6px 0';
  inp.addEventListener('input', function () { MK.price = inp.value.replace(/[^0-9]/g, ''); if (inp.value !== MK.price) inp.value = MK.price; });
  var pp = parseInt(MK.price, 10) || 0; h('div', 'ds', 'Listing fee: ' + MK_FEE.toLocaleString() + ' Gold (paid when listed)  ·  Sale tax: 10%' + (pp ? '  ·  you receive ' + (pp - Math.floor(pp / 10)).toLocaleString() + (MK.scur === 'd' ? ' 💎' : ' 💰') : ''), f);
  var b2 = h('div', 'btns', null, f);
  btn(b2, MK.scur === 'g' ? 'Currency: 💰 Gold' : 'Currency: 💎 Diamonds', function () { MK.scur = MK.scur === 'g' ? 'd' : 'g'; rerender(); });
  btn(b2, 'LIST FOR SALE', function () {
    var p = parseInt(MK.price, 10); if (!(p >= 1)) { log('Enter a price first.', '#ff9a9a'); return; }
    if (misc && !(MK.qty >= 1 && MK.qty <= (P.inv[id] || 0))) { log('Enter a quantity (1 - ' + (P.inv[id] || 0) + ').', '#ff9a9a'); return; }
    if (P.gold < MK_FEE) { log('You need ' + MK_FEE.toLocaleString() + ' Gold to list an item.', '#ff9a9a'); return; }
    MK.pend = id; MK.pendQ = MK.qty; mkSend({ t: 'mxs', slot: MK.slot, it: itemData(id), p: p, cur: MK.scur });
  }, { cls: 'good' });
}
function renderMarket(body) {
  var mt = h('div', 'tabs', null, body);
  [['buy', 'Buy'], ['sell', 'Sell'], ['mine', 'My Listings']].forEach(function (t) { var b = h('button', MK.tab === t[0] ? 'act' : null, t[1], mt); b.addEventListener('click', function () { MK.tab = t[0]; MK.sel = null; if (t[0] === 'buy') mkFetch(); if (t[0] === 'mine') mkSend({ t: 'mxm' }); rerender(); }); });
  if (!mkOnline()) { h('div', 'ds', '🔴 The Market needs the online server (v6). Check your connection and Settings > Game server.', body).style.color = '#ff9a9a'; return; }
  h('div', 'ds', 'Gold: ' + P.gold.toLocaleString('en-US') + '   Diamonds: ' + P.diamonds.toLocaleString('en-US') + '    (no tax; costumes cannot be sold)', body);
  if (MK.tab === 'buy') {
    mkSlotRow(body, mkFetch);
    var o = h('div', 'btns', null, body);
    btn(o, MK.cur === 'g' ? '💰 Gold' : '💎 Diamonds', function () { MK.cur = MK.cur === 'g' ? 'd' : 'g'; mkFetch(); rerender(); }, { cls: 'good' });
    btn(o, MK.sort === 'hi' ? 'Price: High → Low' : 'Price: Low → High', function () { MK.sort = MK.sort === 'hi' ? 'lo' : 'hi'; mkFetch(); rerender(); }, { cls: 'good' });
    h('div', 'sec', (MK_SLOT_LIST.filter(function (s) { return s[0] === MK.slot; })[0][1]) + ' for sale (' + (MK.cur === 'g' ? 'gold' : 'diamonds') + '): ' + MK.n, body);
    if (MK.loading) h('p', 'ds', 'Loading...', body);
    else if (!MK.list.length) h('p', 'ds', 'Nothing for sale here.', body);
    MK.list.forEach(function (x) {
      if (!ITEMS[x.it.b]) return;
      var r = mkRow(body, x.it); h('div', 'ds', 'Seller: ' + x.sn, r.nm);
      var own = x.sn === P.name && MK.mineIds && MK.mineIds[x.id];
      h('span', 'tag eq', mkPriceTxt(x.p, x.cur), r.row);
      var afford = x.cur === 'd' ? P.diamonds >= x.p : P.gold >= x.p;
      btn(r.row, 'Buy', function () { if ((x.cur === 'd' ? P.diamonds : P.gold) < x.p) { log('Not enough ' + (x.cur === 'd' ? 'diamonds' : 'gold') + '.', '#ff9a9a'); return; } mkBuy(x.id); }, { cls: 'good', disabled: !afford || own });
    });
    return;
  }
  if (MK.tab === 'sell') {
    mkSlotRow(body, function () {});
    h('div', 'sec', 'Your ' + (MK_SLOT_LIST.filter(function (s) { return s[0] === MK.slot; })[0][1]) + ' items (not worn)', body);
    var any = false;
    if (MK.slot === 'misc') BAG_ITEMS.forEach(function (id) {
      if (!mkMiscOk(id) || !((P.inv[id] || 0) >= 1) || (id === 'bus_card')) return; any = true;
      var n = P.inv[id], it = ITEMS[id], r = h('div', 'item', null, body); iconEl(r, it.icon, it.emoji || '?', '', id);
      var nm = h('div', 'nm', null, r); h('div', null, it.name + '  (you have ' + n + ')', nm); h('div', 'ds', null, nm).innerHTML = mkDesc({ b: id, q: 1 });
      btn(r, MK.sel === id ? 'Cancel' : 'Sell', function () { MK.sel = MK.sel === id ? null : id; MK.qty = 1; rerender(); }, { cls: MK.sel === id ? '' : 'good' });
      if (MK.sel === id) mkSellForm(body, id, n);
    });
    else P.owned.forEach(function (id) {
      var it = ITEMS[id]; if (!it || it.slot !== MK.slot || id === 'weapon0' || it.base === 'weapon0' || EQ_SLOTS.some(function (s) { return P.equip[s] === id; })) return; any = true;
      var d = itemData(id), r = mkRow(body, d);
      btn(r.row, MK.sel === id ? 'Cancel' : 'Sell', function () { MK.sel = MK.sel === id ? null : id; rerender(); }, { cls: MK.sel === id ? '' : 'good' });
      if (MK.sel === id) mkSellForm(body, id, 1);
    });
    if (!any) h('p', 'ds', 'You have no unequipped items in this category.', body);
    return;
  }
  h('div', 'sec', 'Earnings waiting: ' + mkPriceTxt(MK.earn.g, 'g') + '   ' + mkPriceTxt(MK.earn.d, 'd'), body);
  btn(body, 'Collect earnings', function () { mkSend({ t: 'mxe' }); }, { cls: 'good', disabled: !(MK.earn.g || MK.earn.d) });
  h('div', 'sec', 'Your listings (' + MK.mine.length + ')', body);
  if (!MK.mine.length) h('p', 'ds', 'You are not selling anything.', body);
  MK.mine.forEach(function (x) { if (!ITEMS[x.it.b]) return; var r = mkRow(body, x.it); h('span', 'tag eq', mkPriceTxt(x.p, x.cur), r.row); btn(r.row, 'Cancel', function () { mkSend({ t: 'mxc', id: x.id }); }); });
}
function marketOnMsg(m) {
  var re = function () { if (ui.open && ui.render === renderMarket && !(document.activeElement && document.activeElement.tagName === 'INPUT')) rerender(); };
  switch (m.t) {
    case 'mxl': if (m.slot === MK.slot && m.cur === MK.cur) { MK.list = m.l || []; MK.n = m.n || 0; MK.loading = false; re(); } return true;
    case 'mxmine': MK.mine = m.l || []; MK.earn = m.e || { g: 0, d: 0 }; MK.mineIds = {}; MK.mine.forEach(function (x) { MK.mineIds[x.id] = 1; }); re(); return true;
    case 'mxo':
      if (m.ok && MK.pend && ITEMS[MK.pend]) { var nm = itemName(MK.pend); P.gold = Math.max(0, P.gold - MK_FEE); if (mkMiscOk(MK.pend)) { P.inv[MK.pend] = Math.max(0, (P.inv[MK.pend] || 0) - (MK.pendQ || 1)); if (!P.inv[MK.pend]) delete P.inv[MK.pend]; } else removeInstance(MK.pend); MK.pend = null; MK.sel = null; MK.price = ''; cloudNow(); log('Listed ' + nm + ' on the Market.', '#ffd54f'); mkSend({ t: 'mxm' }); }
      else if (!m.ok) { MK.pend = null; log(m.msg || 'Could not list the item.', '#ff9a9a'); }
      rerender(); return true;
    case 'mxbk':
      if (!m.ok) { log(m.msg || 'Could not buy.', '#ff9a9a'); mkFetch(); return true; }
      if ((m.cur === 'd' ? P.diamonds : P.gold) < m.p) { mkSend({ t: 'mxs', slot: m.slot, it: m.it, p: m.p, cur: m.cur }); log('Not enough currency - item returned to the market.', '#ff9a9a'); return true; }
      if (m.cur === 'd') P.diamonds -= acSpend(m.p); else P.gold -= acSpend(m.p);
      lootGive(m.it); log('Bought for ' + mkPriceTxt(m.p, m.cur) + '.', '#ffd54f'); cloudNow(); mkFetch(); return true;
    case 'mxcx': if (m.ok) { lootGive(m.it); log('Listing cancelled - item returned.', '#ffd54f'); cloudNow(); } mkSend({ t: 'mxm' }); return true;
    case 'mxcl': if (m.g || m.d) { P.gold += m.g | 0; P.diamonds += m.d | 0; cloudNow(); sfx('coin'); log('Collected ' + (m.g ? mkPriceTxt(m.g, 'g') + ' ' : '') + (m.d ? mkPriceTxt(m.d, 'd') : ''), '#ffd54f'); } else log('Nothing to collect.', '#9fd8ff'); mkSend({ t: 'mxm' }); return true;
    case 'mxe': log('🛒 ' + m.msg, '#ffd54f'); sfx('coin'); try { mailAdd('Your item was sold', m.msg, 'sale' + Date.now()); } catch (e) {} return true;
  }
  return false;
}

/* before asking the server to buy, push my latest save to the cloud: the server checks my balance from the cloud save */
function mkBuy(id) {
  var sent = false, go = function () { if (sent) return; sent = true; mkSend({ t: 'mxb', id: id }); };
  try { saveGame(); var pr = (typeof cloudPush === 'function') ? cloudPush(true) : null; if (pr && pr.then) { pr.then(go, go); setTimeout(go, 6000); } else go(); } catch (e) { go(); }
}
