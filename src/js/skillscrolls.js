/* skillscrolls.js - EVERY skill that used to be bought with gold / diamonds is now learned with a SKILL SCROLL (Skills List > Learn).
   The scrolls are sold by the Skill Shop NPC in the School Campus at the old skill price (gold or diamonds). The 10 Lv 150 scroll-only skills (skills_150.js) stay drop-only. */
var SKILL_SCROLL_IDS = [];
(function () {
  var icon = ITEMS.scr_iaido ? ITEMS.scr_iaido.icon : 'src/item_missing.png';
  SKILL_ORDER.forEach(function (id) {
    var sk = SKILLS[id]; if (!sk || sk.scroll || !((sk.price | 0) > 0 || (sk.dprice | 0) > 0)) return;
    var sid = 'scr_' + id; if (ITEMS[sid]) return;
    sk.scroll = sid; sk.sPrice = sk.price | 0; sk.sDia = sk.dprice | 0;            // price of the scroll = the old price of the skill
    ITEMS[sid] = { id: sid, name: 'Skill Scroll: ' + sk.name, type: 'material', emoji: sk.emoji || '📜', color: 0xe8d5a0, price: 0, icon: icon, desc: 'Learn the skill "' + sk.name + '" (Lv ' + sk.lvl + ') from Skills List > Learn. Sold by the Skill Shop in the School Campus. Consumed on learning.' };
    ITEM_ORDER.push(sid); SKILL_SCROLL_IDS.push(sid);
  });
})();

/* ---------- Skill Shop NPC (School Campus): sells the scrolls ---------- */
function openSkillShop() { openPanel('Skill Shop', renderSkillShop); }
function renderSkillShop(body) {
  h('div', 'ds', 'Skill scrolls. Buy a scroll here, then learn the skill in Skills List (menu > Skills > Skills List). Gold: ' + P.gold.toLocaleString() + '   ·   Diamonds: ' + P.diamonds.toLocaleString(), body);
  var any = false;
  SKILL_ORDER.forEach(function (id) {
    var sk = SKILLS[id]; if (!sk || !(sk.sPrice > 0 || sk.sDia > 0)) return; any = true;
    var learned = P.skills.indexOf(id) >= 0, dia = sk.sDia > 0, cost = dia ? sk.sDia : sk.sPrice, poor = dia ? P.diamonds < cost : P.gold < cost;
    var r = h('div', 'item' + (learned ? ' locked' : ''), null, body); iconEl(r, sk.icon, sk.emoji);
    var nm = h('div', 'nm', null, r); h('div', null, 'Scroll: ' + sk.name + '  (Lv ' + sk.lvl + ')', nm);
    h('div', 'ds', (learned ? 'Already learned · ' : '') + 'Owned: ' + (P.inv[sk.scroll] | 0) + ' · MP ' + sk.mp + ' · CD ' + sk.cd + 's', nm);
    h('span', 'tag', dia ? cost.toLocaleString() + ' 💎' : cost.toLocaleString() + ' G', r);
    btn(r, 'Buy', function () {
      if (poor || learned) return;
      if (dia) P.diamonds -= shopRec(acSpend(cost), 'diamond', 'Skill Scroll: ' + sk.name); else P.gold -= shopRec(acSpend(cost), 'gold', 'Skill Scroll: ' + sk.name);
      P.inv[sk.scroll] = (P.inv[sk.scroll] | 0) + 1; sfx('coin'); log('Bought ' + ITEMS[sk.scroll].name + '. Learn it in Skills List.', '#ffd54f'); saveGame(); cloudNow(); updateHud(); rerender();
    }, { disabled: poor || learned, cls: 'good' });
  });
  if (!any) h('div', 'ds', 'No scrolls for sale.', body);
}
