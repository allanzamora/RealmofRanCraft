/* school.js - SCHOOL system: School Registrar NPC (Starter Point), Form 137 (change school) and the School Campus map.
   P.school = 'og' | 'as' | 'ef' | ''.  Enrolling costs SCH_FEE gold; Form 137 (300 diamonds, sold by the Registrar) switches to another school.
   School Campus: every school has its own room on the server, so only students of the SAME school see each other there. */

/* ---------- School Registrar ---------- */
var schPick = '';
function schCard(body, id, picked, onPick) {
  var s = SCHOOLS[id], r = h('div', 'item', null, body); r.style.cursor = 'pointer';
  if (picked) r.style.cssText += ';outline:2px solid ' + s.col + ';background:rgba(255,255,255,.08)';
  var ic = h('div', 'ico', null, r); var im = document.createElement('img'); im.src = s.src; im.style.cssText = 'width:42px;height:42px'; ic.appendChild(im);
  var nm = h('div', 'nm', null, r); h('div', null, s.name + '  [' + s.tag + ']', nm).style.color = s.col; h('div', 'ds', picked ? 'Selected' : 'Tap to select', nm);
  r.addEventListener('click', function () { onPick(id); });
}
function schEnrollNow(id, viaForm) {
  if (!SCHOOLS[id]) return;
  if (viaForm) { if ((P.inv.form137 || 0) < 1 || !P.school || id === P.school) return; useUpCard('form137'); }
  else { if (P.school || P.gold < SCH_FEE) return; P.gold -= shopRec(acSpend(SCH_FEE), 'gold', 'School enrollment: ' + SCHOOLS[id].name); }
  P.school = id; setTagSchool(P.c, id); schPick = '';
  sfx('level'); log('🎓 You are now a student of ' + SCHOOLS[id].name + ' [' + SCHOOLS[id].tag + ']! Visit the School Campus from the World Map.', SCHOOLS[id].col);
  saveGame(); cloudNow && cloudNow(); updateHud();
  closePanel();
}
function openRegistrar() { schPick = ''; openPanel('School Registrar', renderRegistrar); }
function renderRegistrar(body) {
  h('div', 'ds', 'Welcome to the registrar\'s office. Every student belongs to one school: Obsidian Gate, Aether Spire or Ember Forge. Your school crest is shown before your name, and the School Campus is private to your own school.', body);
  if (!P.school) {
    h('div', 'rare', 'Enrollment form', body);
    SCHOOL_IDS.forEach(function (id) { schCard(body, id, schPick === id, function (x) { schPick = x; rerender(); }); });
    h('div', 'ds', 'Enrollment fee: ' + SCH_FEE.toLocaleString() + ' gold', body);
    btn(body, 'Enroll', function () { schEnrollNow(schPick, false); }, { cls: 'good', disabled: !schPick || P.gold < SCH_FEE });
  } else {
    var s = SCHOOLS[P.school], r = h('div', 'item', null, body), ic = h('div', 'ico', null, r), im = document.createElement('img'); im.src = s.src; im.style.cssText = 'width:42px;height:42px'; ic.appendChild(im);
    var nm = h('div', 'nm', null, r); h('div', null, 'You are enrolled in ' + s.name + ' [' + s.tag + ']', nm).style.color = s.col; h('div', 'ds', 'To change school you need a Form 137.', nm);
    var f = ITEMS.form137, fr = h('div', 'item', null, body); iconEl(fr, f.icon, f.emoji);
    var fn = h('div', 'nm', null, fr); h('div', null, f.name + '   (owned: ' + (P.inv.form137 || 0) + ')', fn); h('div', 'ds', FORM137_DIA + ' Diamonds · ' + f.desc, fn);
    btn(fr, 'Buy', function () {
      if (P.diamonds < FORM137_DIA) return;
      P.diamonds -= shopRec(acSpend(FORM137_DIA), 'diamond', f.name); P.inv.form137 = (P.inv.form137 || 0) + 1; sfx('coin'); log('Bought a Form 137.', '#7fe8ff'); saveGame(); cloudNow(); updateHud(); rerender();
    }, { disabled: P.diamonds < FORM137_DIA, cls: 'good' });
    if ((P.inv.form137 || 0) > 0) btn(body, 'Use Form 137 (change school)', function () { if (curMap && curMap.campus) return; schPick = ''; openPanel('School Registrar - Form 137', renderTransfer); }, { cls: 'good' });
  }
}
function renderTransfer(body) {
  h('div', 'ds', 'Form 137 (' + (P.inv.form137 || 0) + ' owned): pick the school you want to transfer to, then press Enroll. The form is used up.', body);
  SCHOOL_IDS.forEach(function (id) { if (id === P.school) return; schCard(body, id, schPick === id, function (x) { schPick = x; rerender(); }); });
  btn(body, 'Enroll', function () { schEnrollNow(schPick, true); }, { cls: 'good', disabled: !schPick || schPick === P.school || (P.inv.form137 || 0) < 1 });
}

/* ---------- School Campus (private per school) ---------- */
MAPS.push({ id: 'campus', name: 'School Campus', min: 1, R: 150, safeR: 400, safe2x: true, tier: 1, hub: false, campus: true, noMobs: true, noCamp: true, noAI: true, noBoss: true, noEdge: true, noWall: true, weather: null, portalAt: [0, 128],
  enemies: [],
  theme: { sky: 0x8ecbf0, fog: [140, 420], hemi: [0xe6f2ff, 0x5a7a4a, 0.95], sun: 0xfff2d0, ground: '#58a04a', speck: ['#4a9040', '#6ab05a', '#5aa84c'], mount: 0x7f93a8, cloud: 0xffffff },
  build: function (g, m) {
    var R = m.R, sc = SCHOOLS[P.school] || { hex: 0x888888, col: '#cccccc', name: 'School', tag: '', img: null }, acc = sc.hex;
    var M = function (geo, mat, x, y, z) { var o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); g.add(o); return o; };
    var stone = stdMat(0xcfc8b8), wall = stdMat(0xe8e0cc), roofM = stdMat(acc), glass = new THREE.MeshBasicMaterial({ color: 0x9fd8ff }), accBasic = new THREE.MeshBasicMaterial({ color: acc });
    var BL = [];                                           // building footprints [x, z, radius] (props keep clear of them)
    function obstacleBox(x, z, w, d) { var along = Math.max(w, d), sh = Math.min(w, d), r = sh / 2 + 0.6, n = Math.max(1, Math.ceil(along / (sh * 0.8))); for (var i = 0; i < n; i++) { var t = n === 1 ? 0 : i / (n - 1) - 0.5, ox = w >= d ? t * (w - sh) : 0, oz = w >= d ? 0 : t * (d - sh); addObstacle(x + ox, z + oz, r); } BL.push([x, z, Math.max(w, d) / 2 + 6]); }
    function bld(x, z, w, d, h, wc, windows) {
      var b = M(new THREE.BoxGeometry(w, h, d), wc || wall, x, h / 2, z); b.castShadow = true; b.receiveShadow = true;
      M(new THREE.BoxGeometry(w + 1.6, 1.2, d + 1.6), roofM, x, h + 0.6, z);
      if (windows) for (var i = 0; i < Math.floor(w / 5); i++) for (var f = 0; f < Math.max(1, Math.floor(h / 7)); f++) { var wx = x - w / 2 + 3 + i * 5; if (wx > x + w / 2 - 2) continue; M(new THREE.PlaneGeometry(2.2, 2.6), glass, wx, 4 + f * 6.5, z + d / 2 + 0.05); }
      obstacleBox(x, z, w, d); return b;
    }
    /* paths + lawn details */
    var path = M(new THREE.PlaneGeometry(10, 215), stone, 0, 0.04, 36); path.rotation.x = -Math.PI / 2; path.receiveShadow = true;
    var cross = M(new THREE.PlaneGeometry(190, 8), stone, 0, 0.045, 10); cross.rotation.x = -Math.PI / 2;
    var plaza = M(new THREE.CircleGeometry(16, 40), stone, 0, 0.05, 10); plaza.rotation.x = -Math.PI / 2;
    var ringA = M(new THREE.RingGeometry(14.5, 16, 40), accBasic, 0, 0.07, 10); ringA.rotation.x = -Math.PI / 2;
    /* main hall + clock tower with the school crest */
    bld(0, -78, 72, 26, 22, wall, true);
    var tw = M(new THREE.BoxGeometry(11, 46, 11), wall, 0, 23, -78); tw.castShadow = true; M(new THREE.ConeGeometry(8.5, 12, 4), roofM, 0, 52, -78).rotation.y = Math.PI / 4;
    var clk = M(new THREE.CircleGeometry(3.6, 24), new THREE.MeshBasicMaterial({ color: 0xfff6dc }), 0, 38, -78 + 5.6); M(new THREE.PlaneGeometry(0.4, 2.6), new THREE.MeshBasicMaterial({ color: 0x222222 }), 0, 38.8, -78 + 5.65);
    try {
      var cv = document.createElement('canvas'); cv.width = cv.height = 256; var cx = cv.getContext('2d'); cx.fillStyle = sc.col; cx.beginPath(); cx.arc(128, 128, 124, 0, 6.3); cx.fill(); cx.fillStyle = 'rgba(10,10,30,.88)'; cx.beginPath(); cx.arc(128, 128, 112, 0, 6.3); cx.fill();
      if (sc.img && sc.img.complete) cx.drawImage(sc.img, 28, 28, 200, 200);
      var crest = new THREE.Mesh(new THREE.CircleGeometry(8.5, 32), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true })); crest.position.set(0, 14, -78 + 13.1); g.add(crest);
      var c2 = document.createElement('canvas'); c2.width = 768; c2.height = 128; var t2 = c2.getContext('2d'); t2.font = 'bold 74px sans-serif'; t2.textAlign = 'center'; t2.lineWidth = 10; t2.strokeStyle = '#1a1a2a'; t2.fillStyle = '#ffffff'; t2.strokeText(sc.name.toUpperCase(), 384, 94); t2.fillText(sc.name.toUpperCase(), 384, 94);
      var nmP = new THREE.Mesh(new THREE.PlaneGeometry(36, 6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c2), transparent: true, side: THREE.DoubleSide })); nmP.position.set(0, 25.2, -78 + 13.2); g.add(nmP);
    } catch (e) {}
    /* classroom wings, gym, library */
    bld(-72, -34, 26, 52, 15, wall, true); bld(72, -34, 26, 52, 15, wall, true);
    var gx = -88, gz = 64; bld(gx, gz, 42, 30, 14, stdMat(0xd8d2c0), false); M(new THREE.CylinderGeometry(15.5, 15.5, 42, 14, 1, false, 0, Math.PI), roofM, gx, 14.5, gz).rotation.set(0, 0, Math.PI / 2);
    bld(88, 64, 38, 28, 14, wall, true);
    /* fountain */
    M(new THREE.CylinderGeometry(6.2, 6.6, 1.1, 24), stone, 0, 0.55, 10); M(new THREE.CylinderGeometry(5.5, 5.5, 0.2, 24), new THREE.MeshBasicMaterial({ color: 0x4aa8e8 }), 0, 1.12, 10);
    M(new THREE.CylinderGeometry(0.7, 1.0, 4, 10), stone, 0, 3, 10); M(new THREE.SphereGeometry(1.4, 12, 8), new THREE.MeshBasicMaterial({ color: 0xbfe8ff }), 0, 5.4, 10); addObstacle(0, 10, 6.8);
    /* football field with lines + goals */
    var fld = M(new THREE.PlaneGeometry(64, 36), stdMat(0x3f9a3f), 0, 0.03, 72); fld.rotation.x = -Math.PI / 2;
    var ln = new THREE.MeshBasicMaterial({ color: 0xffffff }); [[64, 0.5, 0, 54], [64, 0.5, 0, 90], [0.5, 36, -32, 72], [0.5, 36, 32, 72], [0.5, 36, 0, 72]].forEach(function (l) { var p = M(new THREE.PlaneGeometry(l[0], l[1]), ln, l[2], 0.06, l[3]); p.rotation.x = -Math.PI / 2; });
    var cc = M(new THREE.RingGeometry(5, 5.5, 28), ln, 0, 0.065, 72); cc.rotation.x = -Math.PI / 2;
    [-33, 33].forEach(function (gx2) { M(new THREE.BoxGeometry(0.4, 4, 0.4), ln, gx2, 2, 68.5); M(new THREE.BoxGeometry(0.4, 4, 0.4), ln, gx2, 2, 75.5); M(new THREE.BoxGeometry(0.4, 0.4, 7.4), ln, gx2, 4, 72); });
    /* gate + flags */
    [-14, 14].forEach(function (fx) { M(new THREE.CylinderGeometry(0.35, 0.45, 20, 8), stdMat(0xe8e8f0), fx, 10, 118); M(new THREE.BoxGeometry(0.2, 5, 8), accBasic, fx + 0.1, 17, 118 + 4.2); addObstacle(fx, 118, 0.6); });
    [-9, 9].forEach(function (fx) { M(new THREE.BoxGeometry(3, 14, 3), stone, fx, 7, 128); addObstacle(fx, 128, 2); }); M(new THREE.BoxGeometry(21, 3, 3), roofM, 0, 15.5, 128);
    /* benches along the path */
    for (var bi = 0; bi < 6; bi++) { var bz = 30 + bi * 15 * (bi % 2 ? 1 : 1) - 0, side = bi % 2 ? -1 : 1; if (Math.abs(bz - 72) < 22) continue; var bn = M(new THREE.BoxGeometry(3.2, 0.5, 1.2), stdMat(0x7a5a3a), side * 7.5, 0.9, bz); M(new THREE.BoxGeometry(3.2, 1.2, 0.2), stdMat(0x7a5a3a), side * 7.5, 1.5, bz - side * 0.0 - 0.5); addObstacle(side * 7.5, bz, 1.2); }
    /* low outer wall + trees */
    var ow = M(new THREE.CylinderGeometry(R - 0.5, R - 0.5, 6, 96, 1, true), stdMat(0xd8d0bc), 0, 3, 0); ow.material.side = THREE.DoubleSide;
    var tg = new THREE.ConeGeometry(2.6, 7, 7), tk = new THREE.CylinderGeometry(0.4, 0.5, 2.2, 6), tm = stdMat(0x2f8a3a), tkm = stdMat(0x5a3a22);
    function tree(x, z) { var t = M(tk, tkm, x, 1.1, z), c = M(tg, tm, x, 5.2, z); c.castShadow = true; addObstacle(x, z, 0.9); }
    for (var ti = 0; ti < 56; ti++) { var ta = ti / 56 * 6.2832, tr = R - 6 - (ti % 3) * 4; if (Math.abs(ta - 1.5708) < 0.1) continue; tree(Math.cos(ta) * tr, Math.sin(ta) * tr); }
    for (var tj = 0; tj < 46; tj++) {
      var rx = (Math.random() - 0.5) * 250, rz = (Math.random() - 0.5) * 250; if (Math.hypot(rx, rz) > R - 14) continue; if (Math.abs(rx) < 9) continue; if (Math.abs(rz - 10) < 7) continue; if (rz > 52 && rz < 92 && Math.abs(rx) < 38) continue; if (Math.hypot(rx, rz - 10) < 20) continue;
      var bad = false; for (var bk = 0; bk < BL.length; bk++) if (Math.hypot(rx - BL[bk][0], rz - BL[bk][1]) < BL[bk][2]) { bad = true; break; } if (!bad) tree(rx, rz);
    }
    makeNpc('Skill Shop', 'skillshop', -22, 26, { scale: 1.04, skin: 0xe0b894, shirt: 0x2a6a4a, pants: 0x1a2a3a, hair: 0x3a2a1a, sleeve: 0x2a6a4a, cape: 0x6a2a8a, boots: 0x1a1a1a });
    makeNpc('School Uniform', 'uniform', 22, 26, { scale: 1.04, skin: 0xe0b894, shirt: 0x7a3fd0, pants: 0x1a1a1a, hair: 0x2a1a10, sleeve: 0x7a3fd0, cape: 0x2e8fd8, boots: 0x1a1a1a });
    var wl = new THREE.PointLight(0xfff0d0, 0.5, 120); wl.position.set(0, 30, 0); g.add(wl);
  } });


/* ---------- School Uniform: 6 costumes (armor + pants for each school) sold by the School Uniform NPC in the School Campus ---------- */
var SCH_UNI_GOLD = 3000000;
(function () {
  var st = { atk: 300, hp: 1500, def: 120, hpRegen: 100, mpRegen: 20, spd: 0.1, eva: 0.2 };
  Object.keys(SCHOOLS).forEach(function (id) {
    var sc = SCHOOLS[id], dk = ((sc.hex >> 16 & 0xff) * 0.6 << 16) | ((sc.hex >> 8 & 0xff) * 0.6 << 8) | ((sc.hex & 0xff) * 0.6);
    COSTUME_DEFS['cos_sch_' + id + '_armor'] = { id: 'cos_sch_' + id + '_armor', slot: 'armor', name: sc.name + ' Uniform Armor', emoji: '🎓', cgold: SCH_UNI_GOLD, src: 'school', school: id, color: sc.hex, padColor: dk, stats: Object.assign({}, st), desc: 'School uniform jacket in the ' + sc.name + ' colour with the school icon on the chest.' };
    COSTUME_DEFS['cos_sch_' + id + '_wings'] = { id: 'cos_sch_' + id + '_wings', slot: 'wings', name: sc.name + ' Flag Wings', emoji: '🚩', cgold: SCH_UNI_GOLD, src: 'school', school: id, model: 'cw6', color: sc.hex, stats: Object.assign({}, st), desc: 'Two ' + sc.name + ' school flags in the school colour with the school icon, worn like wings.' };
    COSTUME_DEFS['cos_sch_' + id + '_gloves'] = { id: 'cos_sch_' + id + '_gloves', slot: 'gloves', name: sc.name + ' Uniform Gloves', emoji: '🧤', cgold: SCH_UNI_GOLD, src: 'school', school: id, color: 0x111111, stats: Object.assign({}, st), desc: 'Black school uniform gloves of ' + sc.name + '.' };
    COSTUME_DEFS['cos_sch_' + id + '_pants'] = { id: 'cos_sch_' + id + '_pants', slot: 'pants', name: sc.name + ' Uniform Pants', emoji: '👖', cgold: SCH_UNI_GOLD, src: 'school', school: id, color: 0x111111, stats: Object.assign({}, st), desc: 'Black school uniform pants of ' + sc.name + '.' };
  });
})();
function openUniformShop() { openPanel('School Uniform', renderUniformShop, { preview: true }); }
function renderUniformShop(body) {
  if (!P.school) { h('div', 'ds', 'Enroll in a school at the School Registrar first - I only sell the uniform of your own school.', body); return; }
  h('div', 'ds', SCHOOLS[P.school].name + ' uniform: an armor in your school colour with the school icon, black pants, black gloves and school flag wings. Wear them from Bag > Costume. Gold: ' + Math.floor(P.gold).toLocaleString() + ' 💰', body);
  Object.keys(COSTUME_DEFS).filter(function (k) { return COSTUME_DEFS[k].src === 'school' && COSTUME_DEFS[k].school === P.school; }).forEach(function (id) {
    var cd = COSTUME_DEFS[id], r = h('div', 'item', null, body), ic = h('div', 'ico', cd.emoji, r); ic.style.cssText = 'font-size:28px;display:flex;align-items:center;justify-content:center;width:48px;height:48px;flex:none';
    var nm = h('div', 'nm', null, r); h('div', 'rare', '★ ' + cd.name, nm); h('div', 'ds', cd.desc, nm); h('div', 'ds', '✨ When worn: ' + costumeStatText(cd), nm).style.color = '#9fe59f'; h('div', 'ds', cd.cgold.toLocaleString() + ' 💰 Gold', nm);
    var pvOn = pvOverride[cd.slot] === id; btn(r, pvOn ? 'Stop' : 'Preview', function () { if (pvOn) delete pvOverride[cd.slot]; else pvOverride[cd.slot] = id; rerender(); }, { cls: pvOn ? 'danger' : null });
    if (P.costumes.indexOf(id) >= 0) h('span', 'tag eq', 'OWNED', r);
    else btn(r, 'Buy', function () {
      if (P.gold < cd.cgold) { log('Not enough gold.', '#ff9a9a'); return; }
      P.gold -= shopRec(acSpend(cd.cgold), 'gold', cd.name, id); P.costumes.push(id); sfx('coin'); log('Bought costume: ' + cd.name + '! Wear it from Bag > Costume.', '#ffd54f'); saveGame(); cloudNow(); updateHud(); rerender();
    }, { disabled: P.gold < cd.cgold, cls: 'good' });
  });
}
