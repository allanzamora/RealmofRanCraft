/* item_editor_ui.js - Item Editor (three_bundle_item_editor.html only): edit an item's stats, colours, visual effects, design (model), size and extra 3D parts, preview it live on the hero, then Save code -> paste into item_edits.js */
var IE = { on: false, id: 'weapon1', tab: 'stats', sel: 0, spin: false, msg: '', yaw: 0, view: 'item' };      // view: 'item' = only the item being edited is shown, 'body' = on the character
var IE_SLOT_TY = { weapon: 1.1, helmet: 1.6, armor: 1.0, pants: 0.55, gloves: 0.85, wings: 1.1 };
var IE_SLOT_DIST = { weapon: 5.2, helmet: 2.8, armor: 3.6, pants: 3.8, gloves: 3.0, wings: 4.2, necklace: 3.0, ringL: 3.4, ringR: 3.4 };
var IE_RANGE = { weapon: [1.2, -0.5, 2.3, 0.6], helmet: [0.7, -0.3, 1.3, 0.7], armor: [0.8, -0.2, 0.9, 0.6], wings: [1.8, -0.3, 1.4, 0.8], gloves: [0.4, -0.5, 0.2, 0.4], pants: [0.4, -1.1, 0.25, 0.4] };
var IE_MODELS = {
  helmet: [['', 'Plain helmet (uses colour)'], ['crown', 'King Crown'], ['ssj3', 'Super Saiyan Hair'], ['mask', 'Johny Mask'], ['hm1', 'Ice Crystal Hair'], ['hm2', 'Blazing Flame Hair'], ['hm3', 'Neon Mohawk'], ['hm4', 'Demon Horn Crown'], ['hm5', 'Sakura Topknot'], ['god', 'God of Helmet'], ['santa', 'Santa Hat'], ['dragon', 'Dragon Helm']],
  armor: [['', 'Plain armor (uses colour)'], ['godzilla', 'Godzilla'], ['radiant', 'Radiant'], ['ct1', 'Frost'], ['ct2', 'Inferno'], ['ct3', 'Neon Cyber'], ['ct4', 'Void Demon'], ['ct5', 'Sakura'], ['santa', 'Santa']],
  pants: [['', 'Plain pants (uses colour)'], ['godzilla', 'Godzilla'], ['radiant', 'Radiant'], ['ct1', 'Frost'], ['ct2', 'Inferno'], ['ct3', 'Neon Cyber'], ['ct4', 'Void Demon'], ['ct5', 'Sakura'], ['santa', 'Santa']],
  gloves: [['', 'Plain gloves (uses colour)'], ['godzilla', 'Godzilla'], ['radiant', 'Radiant'], ['ct1', 'Frost'], ['ct2', 'Inferno'], ['ct3', 'Neon Cyber'], ['ct4', 'Void Demon'], ['ct5', 'Sakura'], ['santa', 'Santa']],
  wings: [['', 'Plain wings (uses colour)'], ['gear', 'Clockwork Fairy'], ['godzilla', 'Godzilla'], ['ssjwings', 'Super Saiyan'], ['cw1', 'Halo Ring'], ['cw2', 'Prism Butterfly'], ['cw3', 'Crystal Shard'], ['cw4', 'Ember Plume'], ['cw5', 'Jet Thruster'], ['dragon', 'Dragon Wings']]
};
var IE_KINDS = [['sword', 'Sword'], ['greatsword', 'Great Sword'], ['axe', 'Axe'], ['dagger', 'Dagger'], ['spear', 'Spear'], ['staff', 'Staff'], ['cane', 'Cane'], ['fist', 'Fist'], ['card', 'Card'], ['camera', 'Camera'], ['bow', 'Bow'], ['godbow', 'God Bow'], ['godsword', 'Godzilla Sword'], ['eyeblade', 'Crimson Eye Blade'], ['ssjblade', 'Super Saiyan Sword'], ['sw_frost', 'Frost Fang'], ['sw_plasma', 'Plasma Saber'], ['sw_thorn', 'Thorn Vine'], ['sw_void', 'Void Edge'], ['sw_storm', 'Storm Bolt']];
var IE_FX = [['rainbow', 'Rainbow'], ['fire', 'Fire'], ['ice', 'Ice'], ['galaxy', 'Galaxy'], ['neon', 'Neon'], ['gold', 'Royal Gold'], ['teal', 'Teal'], ['celestial', 'Celestial'], ['atomic', 'Atomic'], ['#', 'Custom colour']];
var IE_PRESETS = {
  gem: { s: 'gem', w: 0.12, h: 0.16, d: 0.12, c: 0x4af0ff, g: 1 }, spike: { s: 'cone', w: 0.08, h: 0.3, d: 0.08, c: 0xf0e2b8, g: 0 }, horn: { s: 'cone', w: 0.08, h: 0.32, d: 0.08, c: 0xf0e2b8, g: 0, m: 1, rz: -0.4 },
  halo: { s: 'ring', w: 0.5, h: 0.5, d: 0.5, c: 0xffd54f, g: 1, rx: 1.57 }, orb: { s: 'ball', w: 0.14, h: 0.14, d: 0.14, c: 0xff5a2a, g: 1 }, fin: { s: 'box', w: 0.04, h: 0.35, d: 0.12, c: 0xff3a1a, g: 1 }
};
function ieHex(n) { return '#' + ('000000' + ((n == null ? 0xffffff : n) >>> 0).toString(16)).slice(-6); }
function ieDef() { return itemDef(IE.id); }
function ieIsCostume() { return !!(typeof COSTUME_DEFS !== 'undefined' && COSTUME_DEFS[IE.id]); }
var IE_EXTRA = [['aspd', 'Attack Speed (0.1 = +10%)']];      // stats the item system supports that are not in BASE_KEYS
function ieJew(sl) { return sl === 'necklace' || sl === 'ringL' || sl === 'ringR'; }
function ieSlot() { var d = ieDef(); return d ? d.slot : 'weapon'; }
function ieE(create) { var e = ITEM_EDITS[IE.id]; if (!e && create) e = ITEM_EDITS[IE.id] = {}; return e; }
function ieCommit() {
  var e = ITEM_EDITS[IE.id]; if (e) { if (e.parts && !e.parts.length) delete e.parts; if (!Object.keys(e).length) delete ITEM_EDITS[IE.id]; }
  itemEditApply(IE.id); try { applyEquipVisuals(); } catch (x) {} try { localStorage.setItem('ie_wip', JSON.stringify(ITEM_EDITS)); } catch (x) {}
}
function ieLoadWip() { try { var w = JSON.parse(localStorage.getItem('ie_wip') || 'null'); if (w) for (var k in w) if (!ITEM_EDITS[k]) ITEM_EDITS[k] = w[k]; itemEditApplyAll(); } catch (x) {} }
function ieList() {
  var out = [];
  [['weapon', 'Weapons'], ['helmet', 'Helmets'], ['armor', 'Armors'], ['pants', 'Pants'], ['gloves', 'Gloves'], ['wings', 'Wings'], ['necklace', 'Necklaces'], ['ringL', 'Rings (Left)'], ['ringR', 'Rings (Right)']].forEach(function (sx) {
    var sl = sx[0], g = Object.keys(ITEMS).filter(function (k) { return ITEMS[k].type === 'gear' && ITEMS[k].slot === sl && k.indexOf('~') < 0; }).map(function (k) { return [k, ITEMS[k].name]; });
    out.push([sx[1], g]);
  });
  var cg = Object.keys(COSTUME_DEFS).map(function (k) { return [k, COSTUME_DEFS[k].name + ' (' + COSTUME_DEFS[k].slot + ')']; }); out.push(['Costumes', cg]);
  return out;
}
function ieLabMap() {            // an empty round map: no obstacles, no NPCs, no monsters
  if (MAPS.some(function (m) { return m.id === 'itemlab'; })) return;
  MAPS.push({ id: 'itemlab', name: 'Item Lab', min: 1, R: 60, safeR: 0, tier: 1, hub: false, starter: true, noNPC: true, noCamp: true, noAI: true, weather: null, portalAt: [56, 0], enemies: ['goblin'],
    theme: { sky: 0xbfd6ee, fog: [40, 150], hemi: [0xffffff, 0x8a8f99, 0.95], sun: 0xffffff, ground: '#8d949e', speck: ['#838a94', '#989fa9', '#8d949e'], mount: 0xaab3c0, cloud: 0xffffff }, build: function () {} });
}
function ieGeoPart(m) {          // turn one built-in mesh into an editable part (null if its shape is not supported)
  var g = m.geometry, q = g && g.parameters, mt = m.material, sc = m.scale || { x: 1, y: 1, z: 1 }, p;
  if (!q) return null;
  if (q.depth != null && q.width != null) p = { s: 'box', w: q.width * sc.x, h: q.height * sc.y, d: q.depth * sc.z };
  else if (q.radiusTop != null) { var r = Math.max(q.radiusTop, q.radiusBottom) * 2; p = { s: q.radiusTop === 0 || q.radiusBottom === 0 ? 'cone' : 'cyl', w: r * sc.x, h: q.height * sc.y, d: r * sc.z }; }
  else if (q.tube != null) p = { s: 'ring', w: q.radius * 2 * sc.x, h: q.radius * 2 * sc.y, d: q.radius * 2 * sc.z };
  else if (q.radius != null && q.widthSegments != null) p = { s: 'ball', w: q.radius * 2 * sc.x, h: q.radius * 2 * sc.y, d: q.radius * 2 * sc.z };
  else return null;
  p.x = m.position.x; p.y = m.position.y; p.z = m.position.z; p.rx = m.rotation.x; p.ry = m.rotation.y; p.rz = m.rotation.z;
  p.c = mt && mt.color ? mt.color.getHex() : 0xffffff; p.g = (mt && mt.emissive && mt.emissiveIntensity > 0.3 && mt.emissive.getHex() !== 0) || (mt && !mt.emissive) ? 1 : 0;
  if (mt && mt.transparent && mt.opacity < 1) p.a = +mt.opacity.toFixed(2);
  p.m = 0; ['w', 'h', 'd', 'x', 'y', 'z', 'rx', 'ry', 'rz'].forEach(function (k) { p[k] = +p[k].toFixed(3); }); return p;
}
function ieCollect(node, ox, oy, oz, out, skip) {
  (node.children || []).forEach(function (ch) {
    if (ch.visible === false || skip.indexOf(ch) >= 0) return;
    if (ch.geometry) { var q = ieGeoPart(ch); if (q) { q.x += ox; q.y += oy; q.z += oz; out.parts.push(q); } else out.skipped++; }
    else if (ch.children && ch.children.length) ieCollect(ch, ox + ch.position.x, oy + ch.position.y, oz + ch.position.z, out, skip);
  });
}
function ieCollectM(node, M, out, skip) {      // wings: walk the built-in wing groups with full transforms (wing meshes are translated/rotated inside side groups)
  (node.children || []).forEach(function (ch) {
    if (ch.visible === false || skip.indexOf(ch) >= 0) return;
    ch.updateMatrix(); var M2 = M.clone().multiply(ch.matrix);
    if (ch.geometry) {
      var g = ch.geometry; if (!g.boundingBox) g.computeBoundingBox(); var bb = g.boundingBox, q = null;
      if (bb && g.parameters) {
        var pos = new THREE.Vector3(), qt = new THREE.Quaternion(), sc = new THREE.Vector3(); M2.decompose(pos, qt, sc);
        var ctr = new THREE.Vector3((bb.min.x + bb.max.x) / 2, (bb.min.y + bb.max.y) / 2, (bb.min.z + bb.max.z) / 2).applyMatrix4(M2), eu = new THREE.Euler().setFromQuaternion(qt);
        q = ieGeoPart({ geometry: g, material: ch.material, scale: sc, position: ctr, rotation: eu });
      }
      if (q) { q.b = 'wing'; out.parts.push(q); } else out.skipped++;
    } else if (ch.children && ch.children.length) ieCollectM(ch, M2, out, skip);
  });
}
function ieExtract() {           // built-in design of the current item -> editable parts
  var c = P.c, r = c.rig, sl = ieSlot(), out = { parts: [], skipped: 0 }, skip = c.itemGroups || [];
  if (sl === 'weapon') ieCollect(r.wpn, 0, 0, 0, out, skip);
  else if (sl === 'helmet') { var nodes = (r.helmMeshes || []).filter(function (m) { return m.visible; }); nodes.forEach(function (m) { var q = ieGeoPart(m); if (q) out.parts.push(q); else out.skipped++; });
    [r.dragonG, r.angelG, r.godG, r.santaG, r.crownG, r.ssjG, r.maskG].concat(r.hmodels || []).forEach(function (g) { if (g && g.visible) ieCollect(g, g.position.x, g.position.y, g.position.z, out, skip); }); }
  else if (sl === 'wings') { try { [r.wingsG, r.wingsG2, r.wingsG3, r.wingsG4, r.wingsG5, r.wingsG6, r.ssjWings].concat(r.cwings || []).forEach(function (g) { if (g && g.visible) ieCollectM(g, new THREE.Matrix4(), out, skip); }); } catch (x) { IE.msg = 'Split error: ' + x.message; } }
  return out;
}
function iePreview() {
  var d = ieDef(); if (!d || !P.c) return; var sl = d.slot;
  ITEMS.ie_none = ITEMS.ie_none || { id: 'ie_none', slot: 'weapon', name: 'none', kind: 'none', color: 0, type: 'gear', atk: 0, def: 0, hp: 0, lvl: 0, tier: 1 };
  ['helmet', 'armor', 'pants', 'gloves', 'wings', 'necklace', 'ringL', 'ringR', 'aura'].forEach(function (s) { P.equip[s] = null; }); P.equip.weapon = 'ie_none'; P.costumeWorn = {};    // ONLY the item being edited is worn
  if (ieIsCostume()) P.costumeWorn[sl] = IE.id; else P.equip[sl] = IE.id;
  ITEM_SEL = IE.tab === 'parts' ? { slot: sl, idx: IE.sel } : null;
  P.c.forceSheath = false; P.c.drawT = 5; try { applyEquipVisuals(); } catch (x) { IE.msg = 'Error: ' + x.message; }
  ieIsolate();
}
function iePerf(sl, parts) {      // how heavy is this item for phones? count draw calls (each separate mesh the phone must draw) with and without merging
  var pair = sl === 'pants' || sl === 'gloves', sides = pair ? 2 : 1, raw = 0, groups = {}, sep = 0;
  parts.forEach(function (p) {
    if (p.v === 0) return; var copies = sides * (!pair && p.m ? 2 : 1); raw += copies;
    if (itemMergeable(Object.assign({}, p, { v: 1 }))) { var low = sl === 'pants' && (p.b === 'shin' || (!p.b && (p.y || 0) < -0.4)), arm = sl === 'armor' && (p.b === 'arm' || (!p.b && Math.abs(p.x || 0) > 0.3 && (p.y || 0) > 0.1)); groups[(low ? 'k' : arm ? 'a' : 'g')] = 1; }
    else sep += copies;
  });
  var merged = sep; Object.keys(groups).forEach(function (k) { merged += k === 'a' ? 2 : sides; });
  var n = ITEM_MERGE ? merged : raw, lvl = n <= 6 ? 0 : n <= 14 ? 1 : 2;
  return { text: (lvl === 0 ? '✅ Light' : lvl === 1 ? '⚠ Getting heavy' : '🔥 Heavy') + ' - ' + parts.length + ' shapes = about ' + n + ' draw calls per player' + (ITEM_MERGE ? ' (merged; ' + raw + ' without merging)' : ' (merging is OFF)') + '. Spinning, glowing and see-through shapes cost the most. Aim for 6 or less per item; 10 players in one room multiply it.', bg: ['#17402a', '#4a3d12', '#4a1a1a'][lvl] };
}
function ieRestore() {
  var c = P.c; if (!c) return; (c.ieHid || []).forEach(function (m) { m.visible = true; }); c.ieHid = [];
  try { if (c.tag && c.tag.spr) c.tag.spr.visible = true; } catch (x) {} try { if (typeof petObj !== 'undefined' && petObj) petObj.visible = true; } catch (x) {}
}
function ieIsolate() {      // 'Item only' view: hide the character's own body parts (and pet, name, cape) so only the edited item shows
  var c = P.c; if (!c || !c.rig) return; ieRestore(); if (IE.view !== 'item') return;
  var r = c.rig, sl = ieSlot(), hid = c.ieHid, keepR = { helmet: 'h', armor: 'ta', pants: 'l', gloves: 'a', wings: 't', weapon: '', necklace: 'th', ringL: 'a', ringR: 'a' }[sl] || 't', skip = [];
  (c.itemGroups || []).forEach(function (g) { skip.push(g); }); if (r.wpn) skip.push(r.wpn);
  function inSkip(o) { for (var q = o; q; q = q.parent) if (skip.indexOf(q) >= 0) return true; return false; }
  function hideAll(root) { if (!root) return; root.traverse(function (o) { if (o.geometry && o.visible && !inSkip(o)) { o.visible = false; hid.push(o); } }); }
  function hideOwn(root) { if (!root) return; root.children.forEach(function (o) { if (o.geometry && o.visible && !inSkip(o)) { o.visible = false; hid.push(o); } }); }
  if (keepR.indexOf('h') < 0) hideAll(r.head);
  if (keepR.indexOf('a') < 0) { hideAll(r.armL && r.armL.sh); hideAll(r.armR && r.armR.sh); }
  if (keepR.indexOf('l') < 0) { hideAll(r.legL && r.legL.hp); hideAll(r.legR && r.legR.hp); }
  if (keepR.indexOf('t') < 0) hideOwn(r.torso);
  hideOwn(r.hips); hideOwn(r.body); if (r.cape && r.cape.visible && sl !== 'wings') { r.cape.visible = false; hid.push(r.cape); }
  if (r.groundAura && r.groundAura.visible) { r.groundAura.visible = false; hid.push(r.groundAura); }
}
function ieTick() { try { if (typeof petObj !== 'undefined' && petObj) petObj.visible = IE.view !== 'item'; if (P.c.tag && P.c.tag.spr) P.c.tag.spr.visible = IE.view !== 'item'; } catch (x) {} }
function ieCode() {
  var out = ['/* >>> ITEM EDITS >>> */'], n = 0;
  Object.keys(ITEM_EDITS).forEach(function (id) {
    var e = ITEM_EDITS[id]; if (!e || !Object.keys(e).length) return; var o = JSON.parse(JSON.stringify(e));
    if (o.parts) o.parts = o.parts.map(function (p) { var q = {}; for (var k in p) q[k] = typeof p[k] === 'number' ? +p[k].toFixed(3) : p[k]; return q; });
    out.push('ITEM_EDITS[' + JSON.stringify(id) + '] = ' + JSON.stringify(o) + ';'); n++;
  });
  out.push('/* <<< ITEM EDITS <<< */'); return { text: out.join('\n'), n: n };
}
function ieDialog(title, text, ro, onOk) {
  var d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:400;background:#000c;display:flex;align-items:center;justify-content:center;pointer-events:auto';
  var b = document.createElement('div'); b.style.cssText = 'width:94vw;max-height:88vh;background:#161b2e;border:1px solid #556;border-radius:10px;padding:10px;color:#fff;font:12px sans-serif;display:flex;flex-direction:column;gap:6px';
  var h = document.createElement('div'); h.style.cssText = 'font-weight:700;font-size:14px'; h.textContent = title; b.appendChild(h);
  var ta = document.createElement('textarea'); ta.value = text; ta.readOnly = !!ro; ta.style.cssText = 'height:46vh;background:#0b0d14;color:#cfe;border:1px solid #556;border-radius:6px;font:11px monospace;padding:6px'; b.appendChild(ta);
  var row = document.createElement('div'); b.appendChild(row);
  function btn(l, f, bg) { var x = document.createElement('button'); x.textContent = l; x.style.cssText = 'padding:8px 12px;margin:2px;border-radius:7px;border:1px solid #556;background:' + (bg || '#222a44') + ';color:#fff;font-weight:700'; x.addEventListener('click', f); row.appendChild(x); }
  if (ro) btn('Copy all', function () { ta.focus(); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (x) {} if (!ok && navigator.clipboard) navigator.clipboard.writeText(ta.value).catch(function () {}); h.textContent = title + ' - copied'; }, '#1f7a3a');
  else btn('Apply', function () { try { onOk(ta.value); document.body.removeChild(d); } catch (x) { h.textContent = 'Error: ' + x.message; } }, '#1f7a3a');
  btn('Close', function () { document.body.removeChild(d); });
  d.appendChild(b); document.body.appendChild(d); return d;
}
/* Upload to server: sends the shop price table (diamond / gold costume prices, fragment recipes) + item names to YOUR game server (POST /admin/rules), so its anti-cheat always knows the latest items and prices. No redeploy needed. */
function ieRulesPayload() {
  var cp = {}, cg = {}, cf = {}, nm = {};
  Object.keys(COSTUME_DEFS).forEach(function (id) { var d = COSTUME_DEFS[id]; if ((d.src || 'shop') === 'shop' && d.diamonds > 0) cp[id] = d.diamonds | 0; if (d.cgold > 0) cg[id] = d.cgold; if (d.cfrag > 0) cf[id] = [d.cfk || 'godzilla_fragment', d.cfrag | 0]; if (d.name) nm[id] = '[Costume] ' + d.name + (d.slot ? ' (' + d.slot + ')' : ''); });
  try { Object.keys(PETS).forEach(function (id) { if (PETS[id] && PETS[id].name) nm[id] = '[Pet] ' + PETS[id].name; }); } catch (e) {}
  Object.keys(ITEMS).forEach(function (id) { var it = ITEMS[id]; if (it && it.name) nm[id] = it.name + (it.type === 'gear' && it.slot ? ' [' + it.slot + ']' : ''); });
  return { rules: { costumePrice: cp, costumeGold: cg, costumeFrag: cf }, names: nm };
}
function ieUpload() {
  var d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:400;background:#000c;display:flex;align-items:center;justify-content:center;pointer-events:auto';
  var b = document.createElement('div'); b.style.cssText = 'width:92vw;max-width:460px;background:#161b2e;border:1px solid #556;border-radius:10px;padding:12px;color:#fff;font:13px sans-serif;display:flex;flex-direction:column;gap:6px'; d.appendChild(b);
  var pl = ieRulesPayload(), ls = function (k, v) { try { if (v === undefined) return localStorage.getItem(k) || ''; localStorage.setItem(k, v); } catch (e) { return ''; } };
  var def = ls('ie_srv') || String(typeof PVP_SERVER_URL !== 'undefined' ? PVP_SERVER_URL : '').replace(/^ws/, 'http');
  function row(t) { var e = document.createElement('div'); e.textContent = t; e.style.cssText = 'font-weight:700'; b.appendChild(e); return e; }
  function inp(v, pw) { var i = document.createElement('input'); i.value = v; if (pw) i.type = 'password'; i.style.cssText = 'padding:8px;border-radius:6px;border:1px solid #556;background:#0b0d14;color:#fff;font-size:14px'; b.appendChild(i); return i; }
  row('☁️ Upload item list to your server'); var info = row(Object.keys(pl.rules.costumePrice).length + ' diamond costumes, ' + Object.keys(pl.rules.costumeGold).length + ' gold costumes, ' + Object.keys(pl.names).length + ' item names'); info.style.fontWeight = '400'; info.style.color = '#9ab';
  row('Server address (https://...)'); var u = inp(def); row('Admin key (the ADMIN_KEY on Render)'); var k = inp(ls('ie_key'), 1);
  var st = row(''); st.style.fontWeight = '400'; var bar = document.createElement('div'); b.appendChild(bar);
  function bt(l, f, bg) { var x = document.createElement('button'); x.textContent = l; x.style.cssText = 'padding:9px 14px;margin:2px;border-radius:7px;border:1px solid #556;background:' + (bg || '#222a44') + ';color:#fff;font-weight:700'; x.addEventListener('click', f); bar.appendChild(x); return x; }
  var go = bt('⬆ Upload now', function () {
    var base = u.value.trim().replace(/\/+$/, '').replace(/^ws/, 'http'); if (!base || !k.value) { st.textContent = 'Enter the server address and admin key.'; return; }
    ls('ie_srv', base); ls('ie_key', k.value); st.style.color = '#ff0'; st.textContent = 'Uploading...'; go.disabled = true;
    fetch(base + '/admin/rules?key=' + encodeURIComponent(k.value), { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(pl) }).then(function (r) { return r.json(); }).then(function (j) {
      go.disabled = false; if (j && j.ok) { st.style.color = '#7f7'; st.textContent = 'Done! The server now has ' + j.costumes + ' diamond costumes, ' + j.gold + ' gold costumes (' + j.names + ' names updated).'; } else { st.style.color = '#f88'; st.textContent = (j && j.msg) || 'The server refused it.'; }
    }).catch(function () { go.disabled = false; st.style.color = '#f88'; st.textContent = 'Could not reach the server (it may be asleep on Render - open its address once, wait 30 s, try again). Make sure it runs the newest pvp_server.js.'; });
  }, '#1f7a3a');
  bt('Close', function () { document.body.removeChild(d); }); document.body.appendChild(d);
}
function iePlayStart() {      // live character like the Map editor: walk around with the joystick / tap to move, the item stays equipped
  if (IE.play) return; var root = document.getElementById('itemed'); if (!root) return;
  IE.play = true; root.style.display = 'none'; IE.prevView = IE.view; IE.view = 'body'; iePreview(); ui.open = null; IE.prevDist = cam.dist;
  try { cam.dist = 8; cam.pitch = 0.4; P.c.forceSheath = false; P.dest = null; } catch (x) {}
  var bar = document.createElement('div'); bar.style.cssText = 'position:fixed;top:6px;left:50%;transform:translateX(-50%);z-index:300;display:flex;gap:6px;align-items:center;font:12px sans-serif;color:#fff';
  var note = document.createElement('span'); note.textContent = 'Walk with the joystick or tap the ground. Nothing is saved.'; note.style.cssText = 'background:#000a;padding:4px 8px;border-radius:6px';
  var bk = document.createElement('button'); bk.textContent = '← Back to editor'; bk.style.cssText = 'padding:8px 12px;border-radius:8px;border:1px solid #889;background:#1f7a3a;color:#fff;font-weight:800;font-size:13px';
  bar.appendChild(bk); bar.appendChild(note); document.body.appendChild(bar);
  bk.addEventListener('click', function () { IE.play = false; IE.view = IE.prevView || 'item'; bar.remove(); root.style.display = 'flex'; ui.open = 'itemed'; try { P.dest = null; P.pos.set(0, 0, 0); P.c.g.rotation.y = Math.PI; cam.dist = IE.prevDist || 4; } catch (x) {} iePreview(); });
}
function openItemEditor() {
  if (IE.on) return; IE.on = true; ieLoadWip(); ui.open = 'itemed';
  var root = document.createElement('div'); root.id = 'itemed'; root.style.cssText = 'position:fixed;inset:0;z-index:200;pointer-events:none;font:12px sans-serif;color:#fff;display:flex;flex-direction:column;justify-content:space-between';
  document.body.appendChild(root);
  function mk(tag, css, text, parent) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; (parent === null ? null : (parent || root)) && (parent || root).appendChild(e); return e; }
  var bcss = 'padding:7px 9px;margin:2px;border-radius:7px;border:1px solid #556;background:#222a44;color:#fff;font-size:12px;font-weight:700';
  function B(l, f, p, bg) { var b = mk('button', bcss, l, p); if (bg) b.style.background = bg; b.addEventListener('click', f); return b; }
  var icss = 'padding:6px;background:#0b0d14;color:#fff;border:1px solid #556;border-radius:6px;min-width:0';
  var top = mk('div', 'pointer-events:auto;background:rgba(22,27,46,.92);padding:4px;display:flex;flex-wrap:wrap;align-items:center');
  var sel = mk('select', 'max-width:46vw;padding:6px;background:#222a44;color:#fff;border:1px solid #556;border-radius:6px;font-weight:700', null, top);
  function ieFill() { sel.innerHTML = ''; ieList().forEach(function (g) { var og = document.createElement('optgroup'); og.label = g[0]; g[1].forEach(function (o) { var op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; og.appendChild(op); }); sel.appendChild(og); }); sel.value = IE.id; }
  ieFill();
  sel.addEventListener('change', function () { IE.id = sel.value; IE.sel = 0; IE.msg = ''; if (IE.tab === 'fx' && ieIsCostume()) IE.tab = 'stats'; ieSnapId(); iePreview(); cam.dist = IE_SLOT_DIST[ieSlot()] || 4; render(); });
  function ieSnapId() { itemSnap(IE.id); }
  var mb = B('⚡ Merge shapes: ' + (ITEM_MERGE ? 'on' : 'off'), function () { ITEM_MERGE = !ITEM_MERGE; mb.textContent = '⚡ Merge shapes: ' + (ITEM_MERGE ? 'on' : 'off'); iePreview(); render(); }, top, '#1f5a7a');
  var vb = B('🧍 View: Item only', function () { IE.view = IE.view === 'item' ? 'body' : 'item'; vb.textContent = IE.view === 'item' ? '🧍 View: Item only' : '🧍 View: On character'; iePreview(); }, top, '#2a4a9a');
  B('🎮 View (walk)', function () { iePlayStart(); }, top, '#1f7a3a');
  B('🔃 Turn', function () { IE.yaw = (IE.yaw + 1) % 4; cam.yaw = [0, 1.57, 3.14, -1.57][IE.yaw]; }, top);
  var sp = B('🔄 Spin: off', function () { IE.spin = !IE.spin; sp.textContent = '🔄 Spin: ' + (IE.spin ? 'on' : 'off'); }, top);
  function zoom(f) { cam.dist = Math.max(1.2, Math.min(40, cam.dist * f)); }
  function holdBtn(l, f) { var b = B(l, function () {}, top, '#3a3a6a'), iv = null; b.style.fontSize = '15px'; function st() { zoom(f); clearInterval(iv); iv = setInterval(function () { zoom(f); }, 70); } function en() { clearInterval(iv); } b.addEventListener('pointerdown', st); b.addEventListener('pointerup', en); b.addEventListener('pointerleave', en); b.addEventListener('pointercancel', en); }
  holdBtn('🔍＋', 0.96); holdBtn('🔍－', 1.04);
  B('💾 Save code', function () { var c = ieCode(); ieDialog('Save code (' + c.n + ' items edited) - paste over the block in item_edits.js', c.text, true); }, top, '#1f7a3a');
  B('🛡 Server item_rules', function () { ieDialog('Server anti-cheat prices - copy ALL of this text into server/item_rules.json (replace the whole file), then commit', JSON.stringify(ieRulesPayload().rules, null, 1), true); }, top, '#7a5a1f');
  B('🏷 Server item_names', function () { ieDialog('Server item names - copy ALL of this text into server/item_names.json (replace the whole file), then commit', JSON.stringify(ieRulesPayload().names, null, 1), true); }, top, '#7a5a1f');
  B('☁️ Upload to server', function () { ieUpload(); }, top, '#7a4a1f');
  B('📥 Load code', function () { ieDialog('Paste a saved block here', '', false, function (t) { (0, eval)(t); itemEditApplyAll(); iePreview(); render(); }); }, top);
  B('➕ New item', function () {
    ieiNewItemDialog(function (n) {
      ITEM_EDITS[n.id] = { nw: 1, slot: n.slot, name: n.name, price: n.price, st: n.st, src: n.src, cg: n.cg, cf: n.cf, cfk: n.cfk }; itemEditApplyAll(); itemSnap(n.id);
      IE.id = n.id; IE.sel = 0; IE.tab = 'stats'; IE.msg = 'Created "' + n.name + '". Set its look in Design / Shapes, then 💾 Save code.'; ieCommit(); ieFill(); iePreview(); cam.dist = IE_SLOT_DIST[ieSlot()] || 4; render();
    });
  }, top, '#7a4a1f');
  B('✖ Reset item', function () {
    var e0 = ITEM_EDITS[IE.id];
    if (e0 && e0.nw) {      // a NEW item: delete it completely (after asking)
      if (!window.confirm('Delete the new item "' + (e0.name || IE.id) + '" for good?')) return;
      delete ITEM_EDITS[IE.id]; delete COSTUME_DEFS[IE.id]; delete ITEM_SNAP[IE.id]; try { localStorage.setItem('ie_wip', JSON.stringify(ITEM_EDITS)); } catch (x) {}
      IE.id = Object.keys(ITEMS).filter(function (k) { return ITEMS[k].type === 'gear' && ITEMS[k].slot === 'weapon' && k !== 'ie_none'; })[0] || 'weapon1'; IE.sel = 0; IE.msg = 'Item deleted.'; ieFill(); iePreview(); render(); return;
    }
    delete ITEM_EDITS[IE.id]; ieCommit(); IE.sel = 0; render();
  }, top);
  mk('div', 'flex:1;pointer-events:none');
  var panel = mk('div', 'pointer-events:auto;background:rgba(16,20,36,.95);height:46vh;overflow-y:auto;padding:6px;border-top:2px solid #445;touch-action:pan-y'), body = panel;
  function field(label, parent, input) { var r = mk('div', 'display:flex;align-items:center;gap:6px;margin:3px 0', null, parent); mk('span', 'width:104px;flex:none;font-size:11px;color:#bcd', label, r); r.appendChild(input); return r; }
  function slider(min, max, step, val, fn, parent, label) {
    var r = mk('div', 'display:flex;align-items:center;gap:6px;margin:2px 0', null, parent); mk('span', 'width:104px;flex:none;font-size:11px;color:#bcd', label, r);
    var s = mk('input', 'flex:1;min-width:0', null, r); s.type = 'range'; s.min = min; s.max = max; s.step = step; s.value = val; var n = mk('span', 'width:42px;text-align:right;font-size:11px', (+val).toFixed(2), r);
    s.addEventListener('input', function () { n.textContent = (+s.value).toFixed(2); fn(+s.value); }); return s;
  }
  function numIn(val, fn, w) { var i = mk('input', icss + ';width:' + (w || 96) + 'px', null, null); i.type = 'number'; i.step = 'any'; i.value = val; i.addEventListener('change', function () { fn(+i.value || 0); }); return i; }
  function colIn(val, fn) { var c = mk('input', 'width:56px;height:30px', null, null); c.type = 'color'; c.value = ieHex(val); c.addEventListener('input', function () { fn(parseInt(c.value.slice(1), 16)); }); return c; }
  function chkIn(val, fn) { var c = mk('input', '', null, null); c.type = 'checkbox'; c.checked = !!val; c.addEventListener('change', function () { fn(c.checked); }); return c; }
  function selIn(opts, val, fn) { var s = mk('select', icss, null, null); opts.forEach(function (o) { var op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; s.appendChild(op); }); s.value = val; s.addEventListener('change', function () { fn(s.value); }); return s; }
  function render() {
    body.innerHTML = ''; sel.value = IE.id; var d = ieDef(), e = ieE(), sl = d.slot, cost = ieIsCostume(), sn = itemSnap(IE.id);
    var tabs = mk('div', 'display:flex;margin-bottom:4px', null, body);
    [['stats', '📊 Stats'], ['fx', '✨ Effects'], ['design', '🎨 Design'], ['parts', '🧩 Shapes']].forEach(function (t) { var b = B(t[1], function () { IE.tab = t[0]; iePreview(); render(); }, tabs); b.style.flex = '1'; if (IE.tab === t[0]) b.style.background = '#2a4a9a'; });
    if (IE.msg) mk('div', 'color:#ffd54f;margin:2px 0', IE.msg, body);
    if (IE.tab === 'stats') {
      var nm = mk('input', icss + ';flex:1', null, null); nm.type = 'text'; nm.value = d.name; nm.addEventListener('change', function () { var v = nm.value.trim(); var ed = ieE(true); if (v && v !== sn.name) ed.name = v; else delete ed.name; ieCommit(); });
      field('Name', body, nm);
      if (!cost) {
        field('Level required', body, numIn(d.lvl || 0, function (v) { var ed = ieE(true); ed.lvl = Math.max(0, v | 0); ieCommit(); }));
        field('Shop price', body, numIn(d.price || 0, function (v) { var ed = ieE(true); ed.price = Math.max(0, v | 0); ieCommit(); }));
        mk('div', 'font-weight:700;margin:6px 0 2px;color:#ffd54f', 'All stats - type a number to add or change one, 0 to remove it', body);
        BASE_KEYS.concat(IE_EXTRA).forEach(function (k) { field(k[1] + (k[2] ? ' (%)' : ''), body, numIn(d[k[0]] || 0, function (v) { var ed = ieE(true); ed.st = ed.st || {}; ed.st[k[0]] = v; ieCommit(); render(); })); });
        mk('div', 'color:#9ab;margin:4px 0', 'Each stat is the item\'s base value. Items dropped before the change keep their bonus rolls; the base stats update on next load.', body);
      } else {
        field('How players get it', body, selIn([['shop', 'Costume Shop (Diamonds)'], ['mira', 'NPC Item Merchant (Gold)'], ['craft', 'Crafting NPC (Fragments + Gold)']], d.src || 'shop', function (v) { ieE(true).src = v; ieCommit(); render(); }));
        if ((d.src || 'shop') === 'shop') field('Price (💎 Diamonds)', body, numIn(d.diamonds || 0, function (v) { var ed = ieE(true); ed.price = Math.max(0, v | 0); ieCommit(); }));
        else field('Gold price', body, numIn(d.cgold || 0, function (v) { ieE(true).cg = Math.max(0, +v || 0); ieCommit(); }));
        if (d.src === 'craft') {
          field('Fragment type', body, selIn([['godzilla_fragment', 'Godzilla Fragments'], ['white_angel_fragment', 'White Angel Fragments']], d.cfk || 'godzilla_fragment', function (v) { ieE(true).cfk = v; ieCommit(); }));
          field('Fragments needed', body, numIn(d.cfrag || 100, function (v) { ieE(true).cf = Math.max(1, v | 0); ieCommit(); }));
        }
        var dsc = mk('input', icss + ';flex:1', null, null); dsc.type = 'text'; dsc.value = d.desc || ''; dsc.addEventListener('change', function () { var ed = ieE(true); ed.desc = dsc.value.trim(); ieCommit(); }); field('Description', body, dsc);
        mk('div', 'font-weight:700;margin:6px 0 2px;color:#ffd54f', 'Costume bonus stats - type a number, 0 = none', body);
        IEI_STATS.forEach(function (k) { field(k[1], body, numIn((d.stats || {})[k[0]] || 0, function (v) { var ed = ieE(true); ed.st = ed.st || {}; ed.st[k[0]] = v; ieCommit(); })); });
        mk('div', 'color:#9ab;margin:4px 0', 'The shop lists the price in Diamonds and these bonuses. Worn costumes add the bonuses to the hero.', body);
      }
    } else if (IE.tab === 'fx') {
      if (cost) { mk('div', 'color:#9ab;margin:4px 0', 'Costumes have fixed effects - use the Design and Parts tabs to add glowing parts and sparkles.', body); }
      field('Item colour', body, colIn(d.color, function (v) { ieE(true).color = v; ieCommit(); }));
      if (sl === 'armor') field('Shoulder pads', body, chkIn(d.edPads === 1, function (v) { ieE(true).pads = v ? 1 : 0; ieCommit(); render(); }));
      if (sl === 'armor' && d.edPads === 1) field('Shoulder pad colour', body, colIn(d.padColor != null ? d.padColor : d.color, function (v) { ieE(true).pad = v; ieCommit(); }));
      field('Glow (metal shine)', body, chkIn(d.glow, function (v) { ieE(true).glow = v; ieCommit(); }));
      field('Animated colour FX', body, chkIn(d.rare, function (v) { ieE(true).rare = v; if (v && !d.fx) ieE(true).fx = 'fire'; ieCommit(); render(); }));
      if (d.rare) {
        var fxv = d.fx && d.fx.charAt(0) === '#' ? '#' : (d.fx || 'rainbow');
        field('Effect type', body, selIn(IE_FX, fxv, function (v) { ieE(true).fx = v === '#' ? (d.fx && d.fx.charAt(0) === '#' ? d.fx : '#ff6a1a') : v; ieCommit(); render(); }));
        if (fxv === '#') field('Effect colour', body, colIn(parseInt(d.fx.slice(1), 16), function (v) { ieE(true).fx = ieHex(v); ieCommit(); }));
      }
      var hasAur = !!d.edAur;
      field('Sparkle aura', body, chkIn(hasAur, function (v) { var ed = ieE(true); if (v) { ed.aur = ed.aur || '#ffd54f'; ed.aurN = ed.aurN || 1; } else { delete ed.aur; delete ed.aurN; } ieCommit(); render(); }));
      if (hasAur) { field('Sparkle colour', body, colIn(parseInt(d.edAur.slice(1), 16), function (v) { ieE(true).aur = ieHex(v); ieCommit(); })); slider(1, 5, 1, d.edAurN || 1, function (v) { ieE(true).aurN = v; ieCommit(); }, body, 'Sparkle amount'); }
      var hasSmk = !!d.edSmk;
      field('Smoke', body, chkIn(hasSmk, function (v) { var ed = ieE(true); if (v) { ed.smk = ed.smk || '#8a8a8a'; ed.smkN = ed.smkN || 2; ed.smkS = ed.smkS || 1; } else { delete ed.smk; delete ed.smkN; delete ed.smkS; } ieCommit(); render(); }));
      if (hasSmk) field('Smoke style', body, selIn([['', 'Soft smoke puffs'], ['glow', '✨ Glowing aura (white / light blue)']], d.edSmkK || '', function (v) { var ed = ieE(true); if (v) { ed.smkK = v; if (!ed.smkC) { ed.smk = '#7fc8ff'; ed.smkC = 1; } } else delete ed.smkK; ieCommit(); render(); }));
      if (hasSmk) { field('Smoke colour', body, colIn(parseInt(d.edSmk.slice(1), 16), function (v) { ieE(true).smk = ieHex(v); ieCommit(); })); slider(1, 5, 1, d.edSmkN || 2, function (v) { ieE(true).smkN = v; ieCommit(); }, body, 'Smoke amount'); slider(0.5, 3, 0.25, d.edSmkS || 1, function (v) { ieE(true).smkS = v; ieCommit(); }, body, 'Smoke puff size'); }
      mk('div', 'color:#9ab;margin:4px 0', 'Colour FX makes the item pulse/shimmer (Fire = orange-red, Ice = blue ...). Custom colour keeps one chosen colour glowing. Sparkle aura sheds glowing particles around the hero. Smoke drifts up from the item in the colour you pick.', body);
    } else if (IE.tab === 'design') {
      if (ieJew(sl)) {
        field('3D style', body, selIn([['', 'None (no 3D shown)'], ['god', 'Godzilla (cyan lightning)'], ['dark', 'Dark (black + red)'], ['gm', 'GM (neon rainbow)']], d.jw || '', function (v) { ieE(true).jw = v; ieCommit(); }));
        mk('div', 'color:#9ab;margin:4px 0', 'Necklaces and rings use a built-in 3D style (shown on the hero). Pick "None" to hide it. Name, stats, price and level are in the Stats tab.', body);
        return;
      }
      if (sl === 'weapon') field('Weapon design', body, selIn(IE_KINDS, d.kind || 'sword', function (v) { ieE(true).kind = v; ieCommit(); }));
      else field('Design', body, selIn(IE_MODELS[sl], d.model || '', function (v) { ieE(true).model = v; ieCommit(); }));
      slider(0.3, 3, 0.05, d.edSize || 1, function (v) { var ed = ieE(true); if (Math.abs(v - 1) < 0.001) delete ed.size; else ed.size = v; ieCommit(); }, body, 'Size');
      if (sl === 'wings') {
        mk('div', 'font-weight:700;margin:8px 0 2px;color:#ffd54f', 'Wing animation', body);
        field('Animation style', body, selIn([['flap', 'Flap (up/down)'], ['sweep', 'Sweep (open/close)'], ['flutter', 'Flutter (fast, small)'], ['open', 'Held open (still)'], ['folded', 'Folded back']], d.edWSt || 'flap', function (v) { var ed = ieE(true); if (v === 'flap') delete ed.wst; else ed.wst = v; ieCommit(); }));
        slider(0, 3, 0.05, d.edWSpd != null ? d.edWSpd : 1, function (v) { ieE(true).wspd = v; ieCommit(); }, body, 'Flap speed');
        slider(0, 3, 0.05, d.edWAmp != null ? d.edWAmp : 1, function (v) { ieE(true).wamp = v; ieCommit(); }, body, 'Flap amount');
        slider(0, 0.3, 0.01, d.edWBob != null ? d.edWBob : 0, function (v) { ieE(true).wbob = v; ieCommit(); }, body, 'Hover up/down');
        mk('div', 'color:#9ab;margin:2px 0', 'Shapes set to "Flaps with wing" in the Shapes tab flap left/right with these. Set speed or amount to 0 for still wings.', body);
      }
      var hint = { weapon: 'Size scales the whole weapon (also on your back).', helmet: 'Size scales the helmet/hair model and any extra parts.', wings: 'Size scales the wings and any extra parts.', armor: 'Size scales your extra parts (the base armor keeps its fit).', pants: 'Size scales your extra parts (the base pants keep their fit).', gloves: 'Size scales your extra parts (the base gloves keep their fit).' }[sl];
      mk('div', 'color:#9ab;margin:4px 0', hint + ' Design swaps the 3D model; "Plain" uses the item colour instead.', body);
      mk('div', 'font-weight:700;margin:8px 0 2px;color:#ffd54f', 'Edit inside the design (handle, blade, guard...)', body);
      if (sl === 'weapon' || sl === 'helmet' || sl === 'wings') {
        B('✂ Split built-in design into shapes', function () {
          var ex = ieExtract(); if (!ex.parts.length) { IE.msg = 'Nothing to split in this design.'; render(); return; }
          var ed = ieE(true); ed.parts = (ed.parts || []).concat(ex.parts); ed.hide = 1; IE.sel = ed.parts.length - ex.parts.length; IE.tab = 'parts'; IE.msg = 'Split into ' + ex.parts.length + ' shapes' + (ex.skipped ? ' (' + ex.skipped + ' curved/special pieces could not be split and were dropped)' : '') + '. Pick one in the list to edit it.'; ieCommit(); iePreview(); render();
        }, body, '#2a4a9a');
        mk('div', 'color:#9ab;margin:2px 0', 'Turns the current model into separate shapes you can move, resize, recolour, rotate or delete. The original model is hidden afterwards.', body);
      } else mk('div', 'color:#9ab;margin:2px 0', 'Armor, pants and gloves cannot be split. Tick "Hide built-in" and build your own from shapes in the Parts tab.', body);
      field('Hide built-in', body, chkIn(d.edHide, function (v) { var ed = ieE(true); if (v) ed.hide = 1; else delete ed.hide; ieCommit(); iePreview(); }));
    } else {
      if (ieJew(sl)) { mk('div', 'color:#9ab;margin:6px 0', 'Necklaces and rings cannot have custom shapes. Use the Design tab to pick their built-in 3D style.', body); return; }
      var parts = (d.edParts || []), ed = ieE();
      var def = { weapon: [0, 0.9, 0], helmet: [0, 0.45, 0.1], armor: [0, 0.35, 0.22], wings: [0.3, 0.5, -0.1], gloves: [0, -0.2, 0.12], pants: [0, -0.25, 0.14] }[sl];
      function addPart(pr) { var e2 = ieE(true); e2.parts = e2.parts || []; var q = Object.assign({ s: 'box', x: def[0], y: def[1], z: def[2], w: 0.1, h: 0.1, d: 0.1, rx: 0, ry: 0, rz: 0, c: 0xffd54f, g: 1, m: (sl === 'weapon' || sl === 'wings') ? 0 : 1 }, pr || {}); e2.parts.push(q); IE.sel = e2.parts.length - 1; ieCommit(); render(); }
      var pf = iePerf(sl, parts), pe = mk('div', 'margin:3px 0;padding:5px 7px;border-radius:7px;font-size:11px;background:' + pf.bg, null, body); pe.textContent = pf.text;
      var br = mk('div', 'display:flex;flex-wrap:wrap;margin:3px 0;align-items:center', null, body);
      B('+ Add shape', function () { addPart(); }, br, '#1f7a3a');
      function addImg(r) { var wv = { weapon: 0.35, helmet: 0.3, armor: 0.4, wings: 0.5, gloves: 0.18, pants: 0.25 }[sl] || 0.3; addPart({ s: 'img', im: r.url, ar: +r.ar.toFixed(3), w: +wv.toFixed(3), h: +(wv * r.ar).toFixed(3), d: 0.02, g: 0, m: 0 }); }
      B('🖼 Add picture', function () { ieiPickImage(addImg); }, br, '#2a4a9a');
      B('✏ Draw', function () { ieiDrawDialog(addImg); }, br, '#2a4a9a');
      B('✏ Draw shape', function () { ieiOutlineDialog(function (r) { var wv = { weapon: 0.35, helmet: 0.3, armor: 0.4, wings: 0.5, gloves: 0.18, pants: 0.25 }[sl] || 0.3; addPart({ s: 'ext', pt: r.pt, w: +wv.toFixed(3), h: +(wv * r.ar).toFixed(3), d: 0.06 }); }); }, br, '#2a4a9a');
      B('🔷 Low-poly', function () { var wv = { weapon: 0.35, helmet: 0.3, armor: 0.4, wings: 0.5, gloves: 0.18, pants: 0.25 }[sl] || 0.3, k = sl === 'weapon' ? 'sword' : 'rect', r = ieiTplFlat(k), L = sl === 'weapon' ? 0.9 : wv; addPart({ s: 'ext', pt: r.pt, w: +(L / r.ar).toFixed(3), h: +L.toFixed(3), d: 0.06, rg: sl === 'weapon' ? 0.5 : 0, se: sl === 'weapon' ? 0.85 : 0 }); var q2 = ITEM_EDITS[IE.id] && ITEM_EDITS[IE.id].parts && ITEM_EDITS[IE.id].parts[IE.sel]; if (q2) ieiPolyEditor(q2, { commit: ieCommit, rerender: function () { iePreview(); render(); } }); }, br, '#7a3aa0');
      br.appendChild(selIn([['', 'Quick add…'], ['gem', 'Gem'], ['spike', 'Spike'], ['horn', 'Horn pair'], ['halo', 'Spinning halo'], ['orb', 'Orbiting orb'], ['fin', 'Glow fin']], '', function (v) { if (v) addPart(IE_PRESETS[v]); }));
      /* shape list (like the Map Editor's obstacle list) */
      mk('div', 'font-weight:700;margin:4px 0 2px;color:#ffd54f', 'Shapes in this item (' + parts.length + ')', body);
      var lst = mk('div', 'max-height:22vh;overflow-y:auto;border:1px solid #334;border-radius:6px;background:#0b0d14;margin-bottom:4px', null, body);
      if (!parts.length) mk('div', 'color:#9ab;padding:6px', 'No shapes yet. Add one, or split the built-in design in the Design tab.', lst);
      parts.forEach(function (q, i) {
        var row = mk('div', 'display:flex;align-items:center;gap:4px;padding:3px 4px;border-bottom:1px solid #223;' + (i === IE.sel ? 'background:#1d3a6a' : ''), null, lst);
        var sw = mk('span', 'width:16px;height:16px;border-radius:4px;flex:none;border:1px solid #fff6;background:' + ieHex(q.c), null, row);
        var nmB = mk('button', 'flex:1;min-width:0;text-align:left;background:none;border:none;color:#fff;font-size:12px;padding:5px 2px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;' + (q.v === 0 ? 'opacity:.4' : ''), (i + 1) + '. ' + (sl === 'wings' && !q.m && Math.abs(q.x || 0) > 0.02 ? ((q.x || 0) < 0 ? '[L] ' : '[R] ') : '') + (q.s === 'img' ? '🖼 Picture' : q.s === 'ext' ? '✏ Drawn shape' : (ITEM_PART_SHAPES.filter(function (x) { return x[0] === q.s; })[0] || [0, q.s])[1]) + '  ' + (q.w || 0).toFixed(2) + '×' + (q.h || 0).toFixed(2) + '×' + (q.d || 0).toFixed(2) + (q.sp ? ' ⟳' : '') + (q.orb ? ' ◎' : '') + (itemCurved(q) ? ' ⌒' : ''), row);
        nmB.addEventListener('click', function () { IE.sel = i; iePreview(); render(); });
        function mini(l, f) { var b = mk('button', 'padding:4px 7px;border-radius:6px;border:1px solid #556;background:#222a44;color:#fff;font-size:12px', l, row); b.addEventListener('click', function (ev) { ev.stopPropagation(); f(); }); return b; }
        mini(q.v === 0 ? '🚫' : '👁', function () { if (q.v === 0) delete q.v; else q.v = 0; ieCommit(); render(); });
        mini('✏', function () { IE.sel = i; ieShapeEdit(q, { commit: ieCommit, rerender: function () { iePreview(); render(); } }); }).title = 'Edit: draw / curve this shape';
        mini('⧉', function () { ed.parts.splice(i + 1, 0, Object.assign({}, q, { x: (q.x || 0) + 0.05 })); IE.sel = i + 1; ieCommit(); iePreview(); render(); });
        mini('🗑', function () { ed.parts.splice(i, 1); IE.sel = Math.max(0, Math.min(IE.sel, ed.parts.length - 1)); ieCommit(); iePreview(); render(); });
      });
      if (parts.length) {
        var si = Math.min(IE.sel, parts.length - 1), q = ed.parts[si], R = IE_RANGE[sl];
        mk('div', 'font-weight:700;margin:6px 0 2px;color:#ffd54f', 'Move / rotate shape ' + (si + 1), body);
        var stepSel = selIn([['0.01', 'Step 0.01'], ['0.03', 'Step 0.03'], ['0.1', 'Step 0.1']], IE.step || '0.03', function (v) { IE.step = v; });
        var axSel = selIn([['rx', 'Rotate: forward'], ['ry', 'Rotate: turn'], ['rz', 'Rotate: sideways']], IE.rax || 'rz', function (v) { IE.rax = v; });
        var tr = mk('div', 'display:flex;flex-wrap:wrap;align-items:center;margin:2px 0', null, body); tr.appendChild(stepSel); tr.appendChild(axSel);
        function nudge(k, dir) { return function () { var st = +(IE.step || 0.03); q[k] = +((q[k] || 0) + dir * st).toFixed(3); ieCommit(); render(); }; }
        function rot(dir) { return function () { var k = IE.rax || 'rz'; q[k] = +((q[k] || 0) + dir * 0.2618).toFixed(3); ieCommit(); render(); }; }
        function grow(f) { return function () { q.w = +(q.w * f).toFixed(3); q.h = +(q.h * f).toFixed(3); q.d = +(q.d * f).toFixed(3); ieCommit(); render(); }; }
        var pad = mk('div', 'display:flex;flex-wrap:wrap;margin:2px 0', null, body);
        [['◀', nudge('x', -1)], ['▶', nudge('x', 1)], ['▲', nudge('y', 1)], ['▼', nudge('y', -1)], ['⬆ front', nudge('z', 1)], ['⬇ back', nudge('z', -1)], ['⟲ 15°', rot(-1)], ['⟳ 15°', rot(1)], ['➖ size', grow(0.9)], ['➕ size', grow(1.1)]].forEach(function (a) { B(a[0], a[1], pad); });
        function ch(k) { return function (v) { q[k] = v; ieCommit(); }; }
        mk('div', 'font-weight:700;margin:6px 0 2px;color:#ffd54f', 'Shape details', body);
        if (q.s === 'img') {
          var ar0 = q.ar || (q.h && q.w ? q.h / q.w : 1);
          slider(0.03, 2, 0.01, q.w || 0.3, function (v) { q.w = +v.toFixed(3); q.h = +(v * ar0).toFixed(3); ieCommit(); }, body, 'Picture size');
          mk('div', 'color:#9ab;margin:2px 0', 'The picture keeps its transparent background and proportions. Use Width / Height below to stretch it, Left/right-Up/down to place it, Turn to face another way.', body);
        } else field('Shape', body, selIn(ITEM_PART_SHAPES, q.s === 'ext' ? 'box' : (q.s || 'box'), function (v) { q.s = v; delete q.pt; ieCommit(); render(); }));
        B('✏ Edit / curve this shape…', function () { ieShapeEdit(q, { commit: ieCommit, rerender: function () { iePreview(); render(); } }); }, body, '#2a4a9a');
        if (ieSlot() === 'pants') field('Follows', body, selIn([['', 'Auto (below knee = shin & foot)'], ['thigh', 'Thigh / hip only'], ['shin', 'Shin & foot (bends with knee)']], q.b || '', function (v) { if (v) q.b = v; else delete q.b; ieCommit(); render(); }));
        if (ieSlot() === 'wings') field('Follows', body, selIn([['', 'Body (still)'], ['wing', 'Flaps with wing']], q.b || '', function (v) { if (v) q.b = v; else delete q.b; ieCommit(); render(); }));
        if (ieSlot() === 'armor') field('Follows', body, selIn([['', 'Auto (out at shoulder = arm)'], ['body', 'Body only'], ['arm', 'Arm (swings with shoulder)']], q.b || '', function (v) { if (v) q.b = v; else delete q.b; ieCommit(); render(); }));
        if (q.s !== 'img') field('Colour', body, colIn(q.c, function (v) { q.c = v; ieCommit(); }));
        if (q.s !== 'img') field('Glowing', body, chkIn(q.g, function (v) { q.g = v ? 1 : 0; ieCommit(); }));
        if (sl === 'wings' || sl === 'helmet' || sl === 'armor') {
          var cp = function (o) { var n = JSON.parse(JSON.stringify(o)); n.x = -(o.x || 0); n.ry = -(o.ry || 0); n.rz = -(o.rz || 0); n.m = 0;
            if (o.s === 'ext' && o.pt && o.pt.length >= 6) {      // really mirror the outline so top stays top (negate x, keep winding by reversing corner order)
              var cn = o.pt.length / 2, pt2 = [], vz2 = null, i2; for (i2 = cn - 1; i2 >= 0; i2--) pt2.push(-o.pt[i2 * 2], o.pt[i2 * 2 + 1]); n.pt = pt2;
              if (o.vz && o.vz.length >= cn * 2) { vz2 = []; for (i2 = cn - 1; i2 >= 0; i2--) vz2.push(o.vz[i2 * 2], o.vz[i2 * 2 + 1]); n.vz = vz2; }
              if (o.pn) n.pn = o.pn.map(function (st) { var r2 = st.slice(0, 2); for (var j2 = 2; j2 + 1 < st.length; j2 += 2) r2.push(-st[j2], st[j2 + 1]); return r2; });
              if (o.cp) { n.cp = []; for (i2 = 0; i2 + 3 < o.cp.length; i2 += 4) n.cp.push(-o.cp[i2], o.cp[i2 + 1], o.cp[i2 + 2], o.cp[i2 + 3]); }
            } else if (o.fx) delete n.fx; else n.fx = 1;
            return n; };
          if (q.m) B('↔ Make Left & Right independent', function () { var e2 = ieE(true); q.m = 0; e2.parts.splice(e2.parts.indexOf(q) + 1, 0, cp(q)); IE.msg = 'Now two separate shapes - editing one no longer changes the other.'; ieCommit(); iePreview(); render(); }, body, '#2a4a9a');
          else B('⇆ Copy to the other side', function () { var e2 = ieE(true); e2.parts.splice(e2.parts.indexOf(q) + 1, 0, cp(q)); IE.sel = e2.parts.indexOf(q) + 1; IE.msg = 'Copied (mirrored). The copy is independent.'; ieCommit(); iePreview(); render(); }, body, '#2a4a9a');
        }
        if (sl !== 'gloves' && sl !== 'pants') field('Mirror (both sides)', body, chkIn(q.m, function (v) { q.m = v ? 1 : 0; ieCommit(); }));
        slider(0.1, 1, 0.05, q.a == null ? 1 : q.a, function (v) { if (v >= 1) delete q.a; else q.a = v; ieCommit(); }, body, 'Opacity');
        slider(-R[0], R[0], 0.01, q.x || 0, ch('x'), body, 'Left / right');
        slider(R[1], R[2], 0.01, q.y || 0, ch('y'), body, 'Up / down');
        slider(-R[3], R[3], 0.01, q.z || 0, ch('z'), body, 'Front / back');
        slider(0.01, 1.5, 0.01, q.w || 0.1, ch('w'), body, 'Width');
        slider(0.01, 2, 0.01, q.h || 0.1, ch('h'), body, 'Height');
        if (q.s !== 'img') slider(0.01, 1.5, 0.01, q.d || 0.1, ch('d'), body, 'Depth');
        slider(-3.14, 3.14, 0.02, q.rx || 0, ch('rx'), body, 'Tilt forward');
        slider(-3.14, 3.14, 0.02, q.ry || 0, ch('ry'), body, 'Turn');
        slider(-3.14, 3.14, 0.02, q.rz || 0, ch('rz'), body, 'Tilt sideways');
        mk('div', 'font-weight:700;margin:6px 0 2px;color:#ffd54f', 'Moving shapes', body);
        field('Spin axis', body, selIn([['x', 'Forward (X)'], ['y', 'Up (Y)'], ['z', 'Sideways (Z)']], q.sa || 'y', function (v) { q.sa = v; ieCommit(); }));
        slider(-8, 8, 0.1, q.sp || 0, function (v) { if (Math.abs(v) < 0.05) delete q.sp; else q.sp = v; ieCommit(); }, body, 'Spin speed');
        slider(-6, 6, 0.1, q.orb || 0, function (v) { if (Math.abs(v) < 0.05) delete q.orb; else q.orb = v; ieCommit(); }, body, 'Orbit speed');
        mk('div', 'color:#9ab;margin:2px 0 6px', 'Spin turns the shape on its own axis. Orbit makes it circle around the item (e.g. an orb flying around the head). Both are 0 = still.', body);
      }
    }
  }
  render(); iePreview();
  cam.dist = IE_SLOT_DIST[ieSlot()] || 4; cam.pitch = 0.15; cam.yaw = 0;
  updateCamera = function (dt) {
    var ty0 = IE_SLOT_TY[ieSlot()] || 1.0, tx = P.pos.x, ty = P.pos.y + ty0, tz = P.pos.z, cp = Math.cos(cam.pitch);
    var px = tx + Math.sin(cam.yaw) * cp * cam.dist, py = Math.max(0.3, ty + Math.sin(cam.pitch) * cam.dist), pz = tz + Math.cos(cam.yaw) * cp * cam.dist, k = 1 - Math.exp(-16 * dt);
    camera.position.x = lerp(camera.position.x, px, k); camera.position.y = lerp(camera.position.y, py, k); camera.position.z = lerp(camera.position.z, pz, k);
    camera.lookAt(tx, ty - cam.dist * 0.2, tz); sun.position.set(tx + 30, 50, tz + 20); sun.target.position.set(tx, 0, tz);
  };
  document.addEventListener('wheel', function (e) { if (!IE.on || IE.play || e.target.closest('#itemed > div')) return; zoom(e.deltaY > 0 ? 1.1 : 0.9); }, { passive: true });
  (function () {            // drag on the 3D view to orbit around the hero (the game's own drag is off while a popup is open)
    var cv = document.getElementById('game'), dr = null;
    if (!cv) return;
    cv.addEventListener('pointerdown', function (e) { if (!IE.on || IE.play) return; dr = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    window.addEventListener('pointermove', function (e) { if (!IE.on || !dr || e.pointerId !== dr.id) return; cam.yaw -= (e.clientX - dr.x) * 0.012; cam.pitch = Math.max(-0.5, Math.min(1.45, cam.pitch + (e.clientY - dr.y) * 0.008)); dr.x = e.clientX; dr.y = e.clientY; });
    window.addEventListener('pointerup', function (e) { if (dr && e.pointerId === dr.id) dr = null; });
    window.addEventListener('pointercancel', function () { dr = null; });
  })();
  var pz = 0; document.addEventListener('touchmove', function (e) { if (e.touches.length !== 2 || e.target.closest('#itemed > div')) return; var dd = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); if (pz) zoom(pz / dd); pz = dd; }, { passive: true });
  document.addEventListener('touchend', function () { pz = 0; }, { passive: true });
  try { welcomeOn = false; ieLabMap(); loadMap('itemlab', true); SAFE_R = 0; P.named = true; P.mounted = false; } catch (x) {}
  setTimeout(function () { try { P.pos.set(0, 0, 0); P.c.g.rotation.y = Math.PI; iePreview(); } catch (x) {} }, 300);
  setInterval(function () {
    if (!IE.on) return; try { P.hp = maxHp(); P.mp = maxMp(); P.dead = false; if (IE.play) return; P.c.drawT = 5; P.c.forceSheath = false; P.dest = null; if (IE.spin) cam.yaw += 0.05; } catch (x) {}
    ieTick();
  }, 50);
}
