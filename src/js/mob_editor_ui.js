/* mob_editor_ui.js - MOBS EDITOR (three_bundle_mob_editor.html): stats, attack type + ranges, look, non-humanoid bodies, size, animation speed, new mobs. */
var MB = { sel: 0, anc: 0, step: '0.03', rax: 'rz', on: false, key: 'goblin', tab: 'stats', mode: 'idle', rings: true, spin: false, msg: '', filter: '', yaw: 0, e: null, ang: 0, atkT: 0, deathT: 0, delArm: false };
var MB_KINDS = [['', 'No weapon'], ['sword', 'Sword'], ['greatsword', 'Great Sword'], ['axe', 'Axe'], ['dagger', 'Dagger'], ['spear', 'Spear'], ['staff', 'Staff'], ['cane', 'Cane'], ['fist', 'Fist'], ['bow', 'Bow'], ['godsword', 'Godzilla Sword'], ['eyeblade', 'Crimson Eye Blade'], ['sw_frost', 'Frost Fang'], ['sw_plasma', 'Plasma Saber'], ['sw_thorn', 'Thorn Vine'], ['sw_void', 'Void Edge'], ['sw_storm', 'Storm Bolt']];
var MB_PROJ = [['card', 'Card'], ['camera', 'Camera']].concat(Object.keys(THROW_KINDS).map(function (k) { return [k, THROW_KINDS[k].n]; }));
function mbHex(n) { return '#' + ('000000' + ((n == null ? 0xffffff : n) >>> 0).toString(16)).slice(-6); }
function mbT() { return ENEMY_TYPES[MB.key]; }
function mbSnap() { if (!MOB_SNAP[MB.key]) MOB_SNAP[MB.key] = mobClone(mbT()); return MOB_SNAP[MB.key]; }
function mbEd(create) { var e = MOB_EDITS[MB.key]; if (!e && create) e = MOB_EDITS[MB.key] = {}; return e; }
function mbSpecial(T) { return !!(T.croc || T.box || T.dragon || T.creator); }
function mbKeys() {
  var f = MB.filter.toLowerCase(), ks = Object.keys(ENEMY_TYPES).filter(function (k) { return !/_\d+$/.test(k) && (!f || (k + ' ' + ENEMY_TYPES[k].name).toLowerCase().indexOf(f) >= 0); });
  var g = [['New mobs', []], ['Bosses', []], ['Lv 1 - 25', []], ['Lv 26 - 50', []], ['Lv 51 - 75', []], ['Lv 76 +', []]];
  ks.sort(function (a, b) { return ENEMY_TYPES[a].lvl - ENEMY_TYPES[b].lvl; });
  ks.forEach(function (k) { var T = ENEMY_TYPES[k]; g[T.custom ? 0 : T.boss ? 1 : T.lvl <= 25 ? 2 : T.lvl <= 50 ? 3 : T.lvl <= 75 ? 4 : 5][1].push([k, T.name + ' (Lv ' + T.lvl + ')']); });
  return g.filter(function (x) { return x[1].length; });
}
function mbLoadWip() { try { var w = JSON.parse(localStorage.getItem('mb_wip') || 'null'); if (w) { for (var k in (w.news || {})) if (!MOB_NEW[k]) MOB_NEW[k] = w.news[k]; for (var k2 in (w.edits || {})) if (!MOB_EDITS[k2]) MOB_EDITS[k2] = w.edits[k2]; mobEditApplyAll(); } } catch (x) {} }
function mbSaveWip() { try { localStorage.setItem('mb_wip', JSON.stringify({ news: MOB_NEW, edits: MOB_EDITS })); } catch (x) {} }
function mbCode() {
  var out = ['/* >>> MOB EDITS >>> */'], n = 0;
  Object.keys(MOB_NEW).forEach(function (k) { out.push('MOB_NEW[' + JSON.stringify(k) + '] = ' + JSON.stringify(MOB_NEW[k]) + ';'); n++; });
  Object.keys(MOB_EDITS).forEach(function (k) { var e = MOB_EDITS[k]; if (e && Object.keys(e).length) { out.push('MOB_EDITS[' + JSON.stringify(k) + '] = ' + JSON.stringify(e) + ';'); n++; } });
  out.push('/* <<< MOB EDITS <<< */'); return { text: out.join('\n'), n: n };
}
var mbRespT = null;
function mbCommit(soon) {
  var e = MOB_EDITS[MB.key]; if (e && !Object.keys(e).length) delete MOB_EDITS[MB.key];
  mobEditApply(MB.key); mbSaveWip(); clearTimeout(mbRespT); mbRespT = setTimeout(mbRespawn, soon ? 140 : 0); mbRings();
}
function mbRings() {
  try { (MB.ringM || []).forEach(function (m) { scene.remove(m); m.geometry.dispose(); m.material.dispose(); }); } catch (x) {} MB.ringM = [];
  if (!MB.rings) return; var T = mbT(); if (!T) return;
  [[T.range, 0xff4a4a], [T.aggro, 0xffd54f], [T.leash || T.aggro * 2.6, 0x6a9aff]].forEach(function (r) {
    var rad = Math.max(0.3, Math.min(58, r[0])), m = new THREE.Mesh(new THREE.RingGeometry(rad - 0.12, rad, 72), new THREE.MeshBasicMaterial({ color: r[1], transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(0, 0.07, 0); scene.add(m); MB.ringM.push(m);
  });
}
function mbRespawn() {
  var T = mbT(); if (!T) return;
  if (MB.e) { var i = enemies.indexOf(MB.e); if (i >= 0) enemies.splice(i, 1); try { disposeChar(MB.e.c); } catch (x) {} MB.e = null; }
  var e = makeEnemy0(MB.key, 0, 0, false); e.moba = true; e.pos.set(0, 0, 0); e.c.g.rotation.y = 0; e.c.tag.draw(1); MB.e = e; MB.atkT = 0; MB.deathT = 0; MB.ang = 0;
  mbPlayerPos(); mbHilite();
}
function mbPlayerPos() { var T = mbT(); try { P.pos.set(0, 0, Math.max(2.5, Math.min(30, T.range + 0.5))); P.c.g.rotation.y = Math.PI; P.c.g.visible = MB.mode === 'attack'; } catch (x) {} }
function mbDialog(title, text, ro, onOk) {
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
/* ---------- Shapes tab helpers: split the built-in model into editable shapes, add / edit shapes (same system as the Item Editor) ---------- */
function mbRoot() { return MB.e ? mobModelRoot(MB.e.c) : null; }
function mbNamed(root) {          // [[object, 'Name']] for the groups of the model (head, arm, leg, tail, wings ...)
  var out = [], seen = [], c = MB.e && MB.e.c, src = c ? (c.beast || c.croc || c.box || c.dragon || c.creator || (c.rig && Object.assign({}, c.rig))) : null; if (!src) return out;
  function under(o) { while (o) { if (o === root) return true; o = o.parent; } return false; }
  function pretty(k) { return k.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/\./g, ' ').replace(/^./, function (m) { return m.toUpperCase(); }); }
  function add(o, nm) { if (o && o.isObject3D && o !== root && seen.indexOf(o) < 0 && under(o)) { seen.push(o); out.push([o, pretty(nm)]); } }
  Object.keys(src).forEach(function (k) { var v = src[k]; if (v && v.isObject3D) { add(v, k); Object.keys(v).forEach(function (k2) { if (k2 !== 'parent' && k2 !== 'children' && v[k2] && v[k2].isObject3D) add(v[k2], k + '.' + k2); }); } else if (Array.isArray(v)) v.forEach(function (x, i) { if (x && x.isObject3D) add(x, k + ' ' + (i + 1)); }); });
  return out;
}
function mbPathOf(o, root) { var p = []; while (o && o !== root) { var par = o.parent; if (!par) return null; p.unshift(par.children.indexOf(o)); o = par; } return o === root ? p : null; }
function mbLabel(an, named, root) { var o = mobPartParent(root, an), nm = 'Body'; while (o && o !== root) { for (var i = 0; i < named.length; i++) if (named[i][0] === o) return named[i][1]; o = o.parent; } return nm; }
function mbSplit(which) {          // turn built-in meshes (all, or the ones inside one named group) into editable shapes. returns {n, skipped}
  var root = mbRoot(), c = MB.e && MB.e.c, named = mbNamed(root), e = MOB_EDITS[MB.key] || (MOB_EDITS[MB.key] = {}), target = which >= 0 && named[which] ? named[which][0] : null, n = 0, skipped = 0; e.parts = e.parts || [];
  var mine = c.mobParts || [];
  function inScope(o) { if (!target) return true; while (o) { if (o === target) return true; o = o.parent; } return false; }
  function ok(g, q) {
    if (!g.boundingBox) g.computeBoundingBox(); var b = g.boundingBox; if (!b) return false; var ex = b.max.x - b.min.x, ey = b.max.y - b.min.y, ez = b.max.z - b.min.z, t = function (a, v) { return Math.abs(a - v) <= 0.12 * v + 0.004; };
    if (q.depth != null && q.width != null) return t(ex, q.width) && t(ey, q.height) && t(ez, q.depth);
    if (q.radiusTop != null) return t(ey, q.height); if (q.radius != null && q.widthSegments != null) return t(ex, q.radius * 2) && t(ey, q.radius * 2); return false;
  }
  (function walk(node, path) {
    for (var i = 0; i < node.children.length; i++) {
      var ch = node.children[i]; if (ch.visible === false || mine.indexOf(ch) >= 0 || (ch.userData && ch.userData.mbHl)) continue;
      if (ch.geometry && ch.geometry.parameters) {
        if (!inScope(ch)) continue; ch.updateMatrix(); var g = ch.geometry, q = null;
        if (ok(g, g.parameters)) { var bb = g.boundingBox, ctr = new THREE.Vector3((bb.min.x + bb.max.x) / 2, (bb.min.y + bb.max.y) / 2, (bb.min.z + bb.max.z) / 2).applyMatrix4(ch.matrix); q = ieGeoPart({ geometry: g, material: ch.material, scale: ch.scale, position: ctr, rotation: ch.rotation }); }
        if (q) { q.an = path.slice(); q.src = i; q.m = 0; e.parts.push(q); n++; } else skipped++;
      } else if (ch.geometry) { if (inScope(ch)) skipped++; }
      if (ch.children && ch.children.length) walk(ch, path.concat(i));
    }
  })(root, []);
  return { n: n, skipped: skipped };
}
function mbHilite() {
  try { if (MB.hlM && MB.hlM.parent) MB.hlM.parent.remove(MB.hlM); } catch (x) {} MB.hlM = null; var c = MB.e && MB.e.c; if (MB.tab !== 'shapes' || !c || !c.mobParts) return; var m = c.mobParts[MB.sel]; if (!m) return;
  var h = new THREE.Mesh(new THREE.BoxGeometry(1.08, 1.08, 1.08), new THREE.MeshBasicMaterial({ color: 0xffd54f, wireframe: true, transparent: true, opacity: 0.95, depthTest: false })); h.userData.mbHl = 1; h.renderOrder = 999; m.add(h); MB.hlM = h;
}
function openMobEditor() {
  if (MB.on) return; MB.on = true; mbLoadWip(); ui.open = 'mobed';
  var root = document.createElement('div'); root.id = 'mobed'; root.style.cssText = 'position:fixed;inset:0;z-index:200;pointer-events:none;font:12px sans-serif;color:#fff;display:flex;flex-direction:column;justify-content:space-between';
  document.body.appendChild(root);
  function mk(tag, css, text, parent) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; (parent === null ? null : (parent || root)) && (parent || root).appendChild(e); return e; }
  var bcss = 'padding:7px 9px;margin:2px;border-radius:7px;border:1px solid #556;background:#222a44;color:#fff;font-size:12px;font-weight:700';
  function B(l, f, p, bg) { var b = mk('button', bcss, l, p); if (bg) b.style.background = bg; b.addEventListener('click', f); return b; }
  var icss = 'padding:6px;background:#0b0d14;color:#fff;border:1px solid #556;border-radius:6px;min-width:0';
  var top = mk('div', 'pointer-events:auto;background:rgba(22,27,46,.92);padding:4px;display:flex;flex-wrap:wrap;align-items:center');
  var flt = mk('input', icss + ';width:84px', null, top); flt.placeholder = '🔎 find'; flt.addEventListener('input', function () { MB.filter = flt.value; fillSel(); });
  var sel = mk('select', 'max-width:44vw;padding:6px;background:#222a44;color:#fff;border:1px solid #556;border-radius:6px;font-weight:700', null, top);
  function fillSel() { sel.innerHTML = ''; mbKeys().forEach(function (g) { var og = document.createElement('optgroup'); og.label = g[0]; g[1].forEach(function (o) { var op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; og.appendChild(op); }); sel.appendChild(og); }); if (ENEMY_TYPES[MB.key]) sel.value = MB.key; if (sel.value !== MB.key && sel.options.length) { /* filtered out */ } }
  function pick(k) { MB.key = k; MB.msg = ''; mbSnap(); mbRespawn(); mbRings(); camReset(); render(); fillSel(); }
  sel.addEventListener('change', function () { if (sel.value) pick(sel.value); });
  var modes = {};
  [['idle', '🧍 Idle'], ['walk', '🚶 Walk'], ['attack', '⚔ Attack'], ['death', '💀 Death']].forEach(function (m) { modes[m[0]] = B(m[1], function () { setMode(m[0]); }, top); });
  function setMode(m) { MB.mode = m; MB.atkT = 0; MB.deathT = 0; if (MB.e) { MB.e.c.anim = null; MB.e.pos.set(0, 0, 0); MB.e.c.g.rotation.y = 0; try { MB.e.c.g.visible = true; } catch (x) {} } mbPlayerPos(); Object.keys(modes).forEach(function (k) { modes[k].style.background = k === m ? '#2a4a9a' : '#222a44'; }); }
  var rb = B('⭕ Ranges: on', function () { MB.rings = !MB.rings; rb.textContent = '⭕ Ranges: ' + (MB.rings ? 'on' : 'off'); mbRings(); }, top);
  B('👁 View', function () { MB.view = true; panel.style.display = 'none'; top.style.display = 'none'; backB.style.display = 'block'; cam.dist = Math.max(3, 4 + (mbT().scale || 1) * 3.5) * 0.8; cam.pitch = 0.15; }, top);
  var sp = B('🔄 Spin: off', function () { MB.spin = !MB.spin; sp.textContent = '🔄 Spin: ' + (MB.spin ? 'on' : 'off'); }, top);
  function zoom(f) { cam.dist = Math.max(1.2, Math.min(60, cam.dist * f)); }
  function holdBtn(l, f) { var b = B(l, function () {}, top, '#3a3a6a'), iv = null; b.style.fontSize = '15px'; function st() { zoom(f); clearInterval(iv); iv = setInterval(function () { zoom(f); }, 70); } function en() { clearInterval(iv); } b.addEventListener('pointerdown', st); b.addEventListener('pointerup', en); b.addEventListener('pointerleave', en); b.addEventListener('pointercancel', en); }
  holdBtn('🔍＋', 0.96); holdBtn('🔍－', 1.04);
  B('➕ New mob', function () { newMobDialog(); }, top, '#7a3a9a');
  var delB = B('🗑 Delete', function () { delMob(); }, top);
  B('🛡 Server stats', function () { var o = {}; for (var k in ENEMY_TYPES) { var T = ENEMY_TYPES[k]; if (T.edge || T.custom) continue; o[k] = { n: T.name, lvl: T.lvl, boss: !!T.boss, hp: T.hp | 0, atk: T.atk | 0, def: T.def | 0 }; } mbDialog('Server anti-cheat stats - copy ALL of this text into a file named mob_stats.json (upload it next to pvp_server.js)', JSON.stringify(o), true); }, top, '#7a5a1f');
  B('💾 Save code', function () { var c = mbCode(); mbDialog('Save code (' + c.n + ' entries) - paste over the block in mob_edits.js', c.text, true); }, top, '#1f7a3a');
  B('📥 Load code', function () { mbDialog('Paste a saved block here', '', false, function (t) { (0, eval)(t); mobEditApplyAll(); mbSaveWip(); fillSel(); mbRespawn(); mbRings(); render(); }); }, top);
  B('✖ Reset mob', function () { delete MOB_EDITS[MB.key]; mbCommit(); render(); }, top);
  mk('div', 'flex:1;pointer-events:none');
  var backB = mk('button', 'position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:210;display:none;pointer-events:auto;padding:11px 20px;border-radius:10px;border:2px solid #fff;background:#2a4a9a;color:#fff;font-weight:800;font-size:15px', '⬅ Back to Editor');
  backB.addEventListener('click', function () { MB.view = false; panel.style.display = ''; top.style.display = 'flex'; backB.style.display = 'none'; });
  var panel = mk('div', 'pointer-events:auto;background:rgba(16,20,36,.95);height:46vh;overflow-y:auto;padding:6px;border-top:2px solid #445;touch-action:pan-y'), body = panel;
  function field(label, parent, input) { var r = mk('div', 'display:flex;align-items:center;gap:6px;margin:3px 0', null, parent); mk('span', 'width:112px;flex:none;font-size:11px;color:#bcd', label, r); r.appendChild(input); return r; }
  function numIn(val, fn, w, step) { var i = mk('input', icss + ';width:' + (w || 110) + 'px', null, null); i.type = 'number'; i.step = step || 'any'; i.value = val; i.addEventListener('change', function () { fn(+i.value || 0); }); return i; }
  function colIn(val, fn) { var c = mk('input', 'width:56px;height:30px', null, null); c.type = 'color'; c.value = mbHex(val); c.addEventListener('input', function () { fn(Math.max(0x010101, parseInt(c.value.slice(1), 16))); }); return c; }
  function chkIn(val, fn) { var c = mk('input', '', null, null); c.type = 'checkbox'; c.checked = !!val; c.addEventListener('change', function () { fn(c.checked); }); return c; }
  function selIn(opts, val, fn) { var s = mk('select', icss, null, null); opts.forEach(function (o) { var op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; s.appendChild(op); }); s.value = val; s.addEventListener('change', function () { fn(s.value); }); return s; }
  function slider(min, max, step, val, fn, parent, label) {
    var r = mk('div', 'display:flex;align-items:center;gap:6px;margin:2px 0', null, parent); mk('span', 'width:112px;flex:none;font-size:11px;color:#bcd', label, r);
    var s = mk('input', 'flex:1;min-width:0', null, r); s.type = 'range'; s.min = min; s.max = max; s.step = step; s.value = val; var n = mk('span', 'width:42px;text-align:right;font-size:11px', (+val).toFixed(2), r);
    s.addEventListener('input', function () { n.textContent = (+s.value).toFixed(2); fn(+s.value); });
  }
  function note(t) { mk('div', 'color:#9ab;margin:4px 0', t, body); }
  function edit(k, v) { var e = mbEd(true); e[k] = v; mbCommit(); }
  function editLook(k, v) { var e = mbEd(true); e.look = e.look || {}; e.look[k] = v; mbCommit(true); }
  function editBeast(k, v) { var e = mbEd(true); e.beast = e.beast || {}; e.beast[k] = v; mbCommit(true); }
  function render() {
    body.innerHTML = ''; var T = mbT(), sn = mbSnap(), cust = !!T.custom; delB.style.opacity = cust ? '1' : '.4';
    var tabs = mk('div', 'display:flex;margin-bottom:4px', null, body);
    [['stats', '📊 Stats'], ['atk', '⚔ Attack'], ['look', '🎨 Look'], ['shapes', '🔷 Shapes'], ['size', '📐 Size/Anim']].forEach(function (t) { var b = B(t[1], function () { MB.tab = t[0]; render(); }, tabs); b.style.flex = '1'; if (MB.tab === t[0]) b.style.background = '#2a4a9a'; });
    if (MB.msg) mk('div', 'color:#ffd54f;margin:2px 0', MB.msg, body);
    if (MB.tab === 'stats') {
      var nm = mk('input', icss + ';flex:1', null, null); nm.type = 'text'; nm.value = T.name; nm.addEventListener('change', function () { var v = nm.value.trim(); if (v) { if (cust) MOB_NEW[MB.key].name = v; edit('name', v); fillSel(); } });
      field('Name', body, nm);
      field('Level', body, numIn(T.lvl, function (v) { edit('lvl', Math.max(1, v | 0)); }));
      B('↻ Set HP / damage / EXP / gold from level (normal mob formula)', function () {
        var key = '__mbtmp', role = cust ? (MOB_NEW[MB.key].role || 'm') : 'm', t2 = E(key, T.name, T.lvl, role, T.scale, null, {}, T.boss ? { boss: true } : null); delete ENEMY_TYPES[key];
        var e = mbEd(true); e.hp = t2.hp; e.atk = t2.atk; e.def = t2.def; e.xp = t2.xp; e.gold = t2.gold.slice(); mbCommit(); MB.msg = 'Stats set from level ' + T.lvl + '.'; render();
      }, body, '#2a4a9a');
      field('HP', body, numIn(T.hp, function (v) { edit('hp', Math.max(1, Math.round(v))); }));
      field('Damage', body, numIn(T.atk, function (v) { edit('atk', Math.max(0, Math.round(v))); }));
      field('Defense', body, numIn(T.def || 0, function (v) { edit('def', Math.max(0, Math.round(v))); }));
      field('Crit chance (%)', body, numIn(+((T.crit || 0) * 100).toFixed(2), function (v) { var e = mbEd(true); e.crit = Math.max(0, Math.min(100, v)); mbCommit(); }));
      field('Crit damage (%)', body, numIn(T.cdmg || 0, function (v) { edit('cdmg', Math.max(0, v)); }));
      note('A crit hits for 1.8x damage plus the Crit damage % on top (Crit damage 100 = 2.8x).');
      field('Move speed', body, numIn(T.speed, function (v) { edit('speed', Math.max(0, +v.toFixed(2))); }));
      field('EXP given', body, numIn(T.xp, function (v) { edit('xp', Math.max(0, Math.round(v))); }));
      field('Gold min', body, numIn(T.gold[0], function (v) { var e = mbEd(true); e.gold = [Math.max(0, Math.round(v)), T.gold[1]]; mbCommit(); render(); }));
      field('Gold max', body, numIn(T.gold[1], function (v) { var e = mbEd(true); e.gold = [T.gold[0], Math.max(0, Math.round(v))]; mbCommit(); render(); }));
      note('Walk preview moves the mob at its Move speed. Items dropped by this mob are not changed here.');
    } else if (MB.tab === 'atk') {
      var ranged = !!T.throwKind;
      field('Attack type', body, selIn([['m', 'Melee (close range)'], ['r', 'Ranged (shoots)']], ranged ? 'r' : 'm', function (v) {
        var e = mbEd(true); if (v === 'r') { e.tk = T.throwKind || 'magic'; if (T.range < 6) e.range = 12; } else { e.tk = ''; if (T.range > 4) e.range = 2; } mbCommit(); render();
      }));
      if (ranged) field('Projectile', body, selIn(MB_PROJ, T.throwKind, function (v) { edit('tk', v); }));
      field('Attack range', body, numIn(T.range, function (v) { edit('range', Math.max(0.5, +v.toFixed(2))); }));
      field('Attack cooldown (s)', body, numIn(T.cd, function (v) { edit('cd', Math.max(0.2, +v.toFixed(2))); }));
      field('Follow range', body, numIn(T.aggro, function (v) { edit('aggro', Math.max(1, +v.toFixed(2))); }));
      field('Give-up distance', body, numIn(T.leash || +(T.aggro * 2.6).toFixed(1), function (v) { edit('leash', Math.max(2, +v.toFixed(2))); }));
      note('Red ring = attack range. Yellow = Follow range (the mob notices you inside it and chases). Blue = Give-up distance from its spawn point (past it the mob returns home and heals). The rings are drawn around the spawn point.');
      B('Reset give-up distance to automatic (follow range x 2.6)', function () { var e = mbEd(true); delete e.leash; mbCommit(); render(); }, body);
      note('Melee mobs hit you when you are inside Attack range. Ranged mobs throw their projectile from that distance. Use the Attack preview button to watch it (the target dummy stands at the range).');
    } else if (MB.tab === 'look') {
      var L = T.look || {};
      field('Body', body, selIn([['', 'Humanoid']].concat(BEAST_KINDS), T.beast ? T.beast.k : '', function (v) {
        var e = mbEd(true); if (!v) { e.body = 'humanoid'; delete e.beast; if (cust) { delete MOB_NEW[MB.key].beast; } } else { delete e.body; var d = BEAST_DEF[v]; e.beast = { k: v, c1: d.c1, c2: d.c2, eye: d.eye, glow: d.glow }; if (cust) MOB_NEW[MB.key].beast = e.beast; } mbCommit(); render();
      }));
      if (mbSpecial(T)) { note('This mob has a special built-in 3D body (crocodile / chest / dragon). Use the Size/Anim and Stats tabs to change it.'); }
      else if (T.beast) {
        var bs = T.beast, bd = BEAST_DEF[bs.k] || BEAST_DEF.slime;
        field('Main colour', body, colIn(bs.c1 != null ? bs.c1 : bd.c1, function (v) { editBeast('c1', v); }));
        field('Accent colour', body, colIn(bs.c2 != null ? bs.c2 : bd.c2, function (v) { editBeast('c2', v); }));
        field('Eye colour', body, colIn(bs.eye != null ? bs.eye : bd.eye, function (v) { editBeast('eye', v); }));
        field('Body glows', body, chkIn(bs.glow != null ? bs.glow : bd.glow, function (v) { editBeast('glow', v ? 1 : 0); }));
        note('Non-humanoid bodies: slime, spider, wolf, bat, scorpion, ghost, snake, rock golem, crab, mushroom. Size comes from the Size/Anim tab.');
      } else {
        field('Skin', body, colIn(L.skin, function (v) { editLook('skin', v); }));
        field('Shirt', body, colIn(L.shirt, function (v) { editLook('shirt', v); }));
        field('Pants', body, colIn(L.pants, function (v) { editLook('pants', v); }));
        field('Boots', body, colIn(L.boots != null ? L.boots : 0x2a1c10, function (v) { editLook('boots', v); }));
        field('Bald', body, chkIn(L.bald || L.hair == null, function (v) { var e = mbEd(true); e.look = e.look || {}; if (v) { e.look.bald = true; e.look.hair = null; } else { e.look.bald = false; e.look.hair = L.hair || 0x3a2616; } mbCommit(true); render(); }));
        if (!(L.bald || L.hair == null)) field('Hair', body, colIn(L.hair, function (v) { editLook('hair', v); }));
        field('Cape', body, chkIn(L.cape, function (v) { editLook('cape', v ? (L.cape || 0x5a0f2f) : null); render(); }));
        if (L.cape) field('Cape colour', body, colIn(L.cape, function (v) { editLook('cape', v); }));
        field('Armor plates', body, chkIn(L.armor, function (v) { editLook('armor', v ? (L.armor || 0x34344d) : null); render(); }));
        if (L.armor) field('Armor colour', body, colIn(L.armor, function (v) { editLook('armor', v); }));
        field('Shoulder pads', body, chkIn(L.pads, function (v) { editLook('pads', v); render(); }));
        if (L.pads) field('Pad colour', body, colIn(L.padColor != null ? L.padColor : 0x4a3a2a, function (v) { editLook('padColor', v); }));
        field('Eye colour', body, colIn(L.eye != null ? L.eye : 0x111111, function (v) { editLook('eye', v); }));
        field('Glowing eyes', body, chkIn(L.eyeGlow, function (v) { editLook('eyeGlow', v); }));
        [['helmet', 'Helmet'], ['ears', 'Pointy ears'], ['tusks', 'Tusks'], ['horns', 'Horns'], ['thin', 'Thin body'], ['bone', 'Skeleton']].forEach(function (f) { field(f[1], body, chkIn(L[f[0]], function (v) { editLook(f[0], v); })); });
        slider(0.8, 1.9, 0.01, L.bulk || 1, function (v) { editLook('bulk', v); }, body, 'Body bulk');
        var W = T.weapon || {};
        field('Weapon', body, selIn(MB_KINDS, W.kind || '', function (v) { var e = mbEd(true); e.weapon = v ? { kind: v, color: W.color != null ? W.color : 0xb0b0b0, glow: !!W.glow } : 0; mbCommit(true); render(); }));
        if (W.kind) { field('Weapon colour', body, colIn(W.color, function (v) { var e = mbEd(true); e.weapon = { kind: T.weapon.kind, color: v, glow: !!T.weapon.glow }; mbCommit(true); })); field('Weapon glows', body, chkIn(W.glow, function (v) { var e = mbEd(true); e.weapon = { kind: T.weapon.kind, color: T.weapon.color, glow: v }; mbCommit(true); })); }
      }
    } else if (MB.tab === 'shapes') { shapesTab(T);
    } else {
      slider(0.3, 4, 0.05, T.scale, function (v) { var e = mbEd(true); e.scale = +v.toFixed(2); mbCommit(true); cam.dist = Math.max(3, 4 + T.scale * 3.5); }, body, 'Model size');
      slider(0.3, 3, 0.05, T.animSpd || 1, function (v) { var e = mbEd(true); if (Math.abs(v - 1) < 0.01) delete e.animSpd; else e.animSpd = +v.toFixed(2); mbCommit(true); }, body, 'Animation speed');
      note('Model size scales the whole mob (the hit area and its name tag follow). Animation speed makes walking, attack swing and death animation faster (above 1) or slower (below 1) - the attack swing timing and the moment the hit lands follow it too.');
      field('Size (number)', body, numIn(T.scale, function (v) { var e = mbEd(true); e.scale = Math.max(0.2, Math.min(6, +v.toFixed(2))); mbCommit(); render(); }, 90));
      B('Back to original size / speed', function () { var e = mbEd(true); delete e.scale; delete e.animSpd; mbCommit(); render(); }, body);
      note('Use the buttons at the top (Idle / Walk / Attack / Death) to preview each animation.');
    }
  }
  function shapesTab(T) {
    var e = mbEd(false) || {}, parts = e.parts || [], root = mbRoot(), named = root ? mbNamed(root) : [], big = mbSpecial(T) || (T.scale || 1) > 2.2, RP = big ? 9 : 3.5, RS = big ? 9 : 3;
    note('Split the mob\'s built-in body into blocks / balls / cones you can move, recolour and reshape (even low-poly with Points & Edges). Shapes keep following the arm, leg, head or tail they came from, so the animation still works. You can also add brand-new shapes.');
    var sr = mk('div', 'display:flex;flex-wrap:wrap;align-items:center;margin:3px 0', null, body);
    var which = selIn([['-1', 'Split: whole body'], ].concat(named.map(function (n, i) { return [String(i), 'Split: ' + n[1]]; })), String(MB.splitSel == null ? -1 : MB.splitSel), function (v) { MB.splitSel = +v; }); sr.appendChild(which);
    B('✂ Split built-in into shapes', function () { var r = mbSplit(MB.splitSel == null ? -1 : MB.splitSel); mbCommit(); MB.msg = r.n ? 'Split ' + r.n + ' built-in pieces into shapes.' + (r.skipped ? ' (' + r.skipped + ' special pieces could not be split and stay as they are.)' : '') : 'Nothing to split here' + (r.skipped ? ' (' + r.skipped + ' special pieces are not supported)' : ' (already split?)') + '.'; MB.sel = Math.max(0, (MOB_EDITS[MB.key].parts || []).length - 1); render(); }, sr, '#7a3a9a');
    if (parts.some(function (p) { return p.src != null; })) B('↩ Restore built-in', function () { e.parts = parts.filter(function (p) { return p.src == null; }); if (!e.parts.length) delete e.parts; MB.sel = 0; mbCommit(); render(); }, sr, '#8a5a1a');
    var ar = mk('div', 'display:flex;flex-wrap:wrap;align-items:center;margin:3px 0', null, body);
    var anc = selIn([['-1', 'New shape on: whole body']].concat(named.map(function (n, i) { return [String(i), 'New shape on: ' + n[1]]; })), String(MB.anc == null ? -1 : MB.anc), function (v) { MB.anc = +v; }); ar.appendChild(anc);
    function addPart(pr) {
      var e2 = mbEd(true); e2.parts = e2.parts || []; var ai = MB.anc == null ? -1 : MB.anc, an = ai >= 0 && named[ai] ? mbPathOf(named[ai][0], root) : [];
      var q = Object.assign({ s: 'box', an: an || [], x: 0, y: ai >= 0 ? 0 : 0.9, z: 0, w: 0.3, h: 0.3, d: 0.3, rx: 0, ry: 0, rz: 0, c: 0xb0b0b0, g: 0, m: 0 }, pr || {}); e2.parts.push(q); MB.sel = e2.parts.length - 1; mbCommit(); render();
    }
    B('+ Add shape', function () { addPart(); }, ar, '#1f7a3a');
    B('✏ Draw shape', function () { ieiOutlineDialog(function (r) { addPart({ s: 'ext', pt: r.pt, w: 0.5, h: +(0.5 * r.ar).toFixed(3), d: 0.12 }); }); }, ar, '#2a4a9a');
    B('🔷 Low-poly', function () { var r = ieiTplFlat('rect'), L = 0.6; addPart({ s: 'ext', pt: r.pt, w: +(L / r.ar).toFixed(3), h: L, d: 0.15, rg: 0.35 }); }, ar, '#2a4a9a');
    ar.appendChild(selIn([['', 'Quick add…'], ['gem', 'Gem'], ['spike', 'Spike'], ['horn', 'Horn'], ['orb', 'Orb'], ['fin', 'Glow fin']], '', function (v) { if (v) { var p = Object.assign({}, IE_PRESETS[v]); delete p.m; delete p.sp; delete p.orb; ['w', 'h', 'd'].forEach(function (k) { p[k] = +(p[k] * 2.2).toFixed(3); }); addPart(p); } }));
    mk('div', 'font-weight:700;margin:4px 0 2px;color:#ffd54f', 'Shapes on this mob (' + parts.length + ')', body);
    var lst = mk('div', 'max-height:22vh;overflow-y:auto;border:1px solid #334;border-radius:6px;background:#0b0d14;margin-bottom:4px', null, body);
    if (!parts.length) mk('div', 'color:#9ab;padding:6px', 'No shapes yet. Tap "Split built-in into shapes" to turn the body into editable pieces, or add a new shape.', lst);
    parts.forEach(function (q, i) {
      var row = mk('div', 'display:flex;align-items:center;gap:4px;padding:3px 4px;border-bottom:1px solid #223;' + (i === MB.sel ? 'background:#1d3a6a' : ''), null, lst);
      mk('span', 'width:16px;height:16px;border-radius:4px;flex:none;border:1px solid #fff6;background:' + mbHex(q.c), null, row);
      var nb = mk('button', 'flex:1;min-width:0;text-align:left;background:none;border:none;color:#fff;font-size:12px;padding:5px 2px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;' + (q.v === 0 ? 'opacity:.4' : ''), (i + 1) + '. ' + mbLabel(q.an, named, root) + ' - ' + (q.s === 'ext' ? 'drawn shape' : (q.s || 'box')) + (q.src != null ? ' (built-in)' : ''), row);
      nb.addEventListener('click', function () { MB.sel = i; mbHilite(); render(); });
      function mini(l, f, tt) { var b = mk('button', 'padding:4px 7px;border-radius:6px;border:1px solid #556;background:#222a44;color:#fff;font-size:12px', l, row); b.title = tt || ''; b.addEventListener('click', function (ev) { ev.stopPropagation(); f(); }); }
      mini(q.v === 0 ? '🚫' : '👁', function () { if (q.v === 0) delete q.v; else q.v = 0; mbCommit(); render(); }, 'show / hide');
      mini('✏', function () { MB.sel = i; ieShapeEdit(q, { commit: function () { mbCommit(true); }, rerender: function () { mbCommit(true); render(); } }); }, 'edit: draw / low-poly points & edges');
      mini('⧉', function () { var cp = JSON.parse(JSON.stringify(q)); delete cp.src; cp.x = +((cp.x || 0) + 0.08).toFixed(3); e.parts.splice(i + 1, 0, cp); MB.sel = i + 1; mbCommit(); render(); }, 'duplicate');
      mini('🗑', function () { if (q.src != null) { q.v = 0; MB.msg = 'That built-in piece is now hidden (use 👁 to bring it back).'; } else { e.parts.splice(i, 1); MB.sel = Math.max(0, Math.min(MB.sel, e.parts.length - 1)); } mbCommit(); render(); }, 'delete');
    });
    if (!parts.length) return;
    var si = Math.min(MB.sel, parts.length - 1), q = parts[si]; MB.sel = si;
    mk('div', 'font-weight:700;margin:6px 0 2px;color:#ffd54f', 'Move / rotate shape ' + (si + 1), body);
    var tr = mk('div', 'display:flex;flex-wrap:wrap;align-items:center;margin:2px 0', null, body);
    tr.appendChild(selIn([['0.01', 'Step 0.01'], ['0.03', 'Step 0.03'], ['0.1', 'Step 0.1'], ['0.3', 'Step 0.3']], MB.step || '0.03', function (v) { MB.step = v; }));
    tr.appendChild(selIn([['rx', 'Rotate: forward'], ['ry', 'Rotate: turn'], ['rz', 'Rotate: sideways']], MB.rax || 'rz', function (v) { MB.rax = v; }));
    function nudge(k, dir) { return function () {
      var st = dir * (+MB.step || 0.03), d = { x: 0, y: 0, z: 0 }; d[k] = st;
      try { /* move in the mob's own directions (not the arm/leg's tilted local axes) so every tap moves the same real distance */
        var m = MB.e && MB.e.c.mobParts && MB.e.c.mobParts[si], par = m && m.parent, rt = MB.e.c.g;
        if (par && rt && THREE.Matrix3) { rt.updateMatrixWorld(true); par.updateMatrixWorld(true);
          var iv = new THREE.Matrix4().getInverse(par.matrixWorld), m3 = new THREE.Matrix3().setFromMatrix4(iv), rw = new THREE.Matrix3().setFromMatrix4(rt.matrixWorld);
          var v = new THREE.Vector3(d.x, d.y, d.z); v.applyMatrix3(rw); v.applyMatrix3(m3);
          if (isFinite(v.x + v.y + v.z)) { q.x = +((q.x || 0) + v.x).toFixed(3); q.y = +((q.y || 0) + v.y).toFixed(3); q.z = +((q.z || 0) + v.z).toFixed(3); mbCommit(false); render(); return; } }
      } catch (x) {}
      q[k] = +((q[k] || 0) + st).toFixed(3); mbCommit(false); render(); }; }
    function rot(dir) { return function () { var k = MB.rax || 'rz'; q[k] = +((q[k] || 0) + dir * 0.2618).toFixed(3); mbCommit(true); render(); }; }
    function grow(f) { return function () { q.w = +(q.w * f).toFixed(3); q.h = +(q.h * f).toFixed(3); q.d = +(q.d * f).toFixed(3); mbCommit(true); render(); }; }
    var pad = mk('div', 'display:flex;flex-wrap:wrap;margin:2px 0', null, body);
    [['◀', nudge('x', -1)], ['▶', nudge('x', 1)], ['▲', nudge('y', 1)], ['▼', nudge('y', -1)], ['⬆ front', nudge('z', 1)], ['⬇ back', nudge('z', -1)], ['⟲ 15°', rot(-1)], ['⟳ 15°', rot(1)], ['➖ size', grow(0.9)], ['➕ size', grow(1.1)]].forEach(function (a) { B(a[0], a[1], pad); });
    function ch(k) { return function (v) { q[k] = v; mbCommit(true); }; }
    mk('div', 'font-weight:700;margin:6px 0 2px;color:#ffd54f', 'Shape details', body);
    field('Shape', body, selIn(ITEM_PART_SHAPES, q.s === 'ext' ? 'box' : (q.s || 'box'), function (v) { q.s = v; delete q.pt; mbCommit(); render(); }));
    B('✏ Edit / low-poly points & edges…', function () { ieShapeEdit(q, { commit: function () { mbCommit(true); }, rerender: function () { mbCommit(true); render(); } }); }, body, '#2a4a9a');
    field('Colour', body, colIn(q.c, function (v) { q.c = v; mbCommit(true); }));
    field('Glowing', body, chkIn(q.g, function (v) { q.g = v ? 1 : 0; mbCommit(true); }));
    slider(0.1, 1, 0.05, q.a == null ? 1 : q.a, function (v) { if (v >= 1) delete q.a; else q.a = v; mbCommit(true); }, body, 'Opacity');
    slider(-RP, RP, 0.01, q.x || 0, ch('x'), body, 'Left / right');
    slider(-RP, RP, 0.01, q.y || 0, ch('y'), body, 'Up / down');
    slider(-RP, RP, 0.01, q.z || 0, ch('z'), body, 'Front / back');
    slider(0.01, RS, 0.01, q.w || 0.1, ch('w'), body, 'Width');
    slider(0.01, RS, 0.01, q.h || 0.1, ch('h'), body, 'Height');
    slider(0.01, RS, 0.01, q.d || 0.1, ch('d'), body, 'Depth');
    slider(-3.14, 3.14, 0.02, q.rx || 0, ch('rx'), body, 'Tilt forward');
    slider(-3.14, 3.14, 0.02, q.ry || 0, ch('ry'), body, 'Turn');
    slider(-3.14, 3.14, 0.02, q.rz || 0, ch('rz'), body, 'Tilt sideways');
    B('⇆ Copy to the other side (mirror)', function () {
      var n = JSON.parse(JSON.stringify(q)); delete n.src; n.x = -(q.x || 0); n.ry = -(q.ry || 0); n.rz = -(q.rz || 0);
      if (q.s === 'ext' && q.pt && q.pt.length >= 6) { var cn = q.pt.length / 2, p2 = [], v2 = null, i2; for (i2 = cn - 1; i2 >= 0; i2--) p2.push(-q.pt[i2 * 2], q.pt[i2 * 2 + 1]); n.pt = p2; if (q.vz && q.vz.length >= cn * 2) { v2 = []; for (i2 = cn - 1; i2 >= 0; i2--) v2.push(q.vz[i2 * 2], q.vz[i2 * 2 + 1]); n.vz = v2; } if (q.cp) { n.cp = []; for (i2 = 0; i2 + 3 < q.cp.length; i2 += 4) n.cp.push(-q.cp[i2], q.cp[i2 + 1], q.cp[i2 + 2], q.cp[i2 + 3]); } } else if (q.fx) delete n.fx; else n.fx = 1;
      e.parts.splice(si + 1, 0, n); MB.sel = si + 1; MB.msg = 'Copied to the other side (independent shape).'; mbCommit(); render();
    }, body, '#2a4a9a');
    note('Positions are measured from the piece the shape is attached to (arm, leg, head ...). Hit 👁/🚫 to hide a piece. Shapes are saved with "Save code".');
  }
  /* ---- new mob ---- */
  function newMobDialog() {
    var d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:230;background:rgba(5,7,14,.96);color:#fff;font:13px sans-serif;overflow:auto;padding:12px;box-sizing:border-box';
    function m2(tag, css, text) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; d.appendChild(e); return e; }
    var ic = 'width:100%;padding:8px;margin:2px 0 8px;background:#222a44;color:#fff;border:1px solid #556;border-radius:7px;box-sizing:border-box;font-size:14px';
    m2('div', 'font-size:17px;font-weight:800;margin-bottom:8px', '➕ Create a new mob');
    m2('div', null, 'Name'); var nm = m2('input', ic); nm.placeholder = 'e.g. Cave Spider';
    m2('div', null, 'Level'); var lv = m2('input', ic); lv.type = 'number'; lv.value = 10;
    m2('div', null, 'Body'); var bd = m2('select', ic); [['', 'Humanoid (starts as a plain grey fighter)']].concat(BEAST_KINDS).forEach(function (a) { var o = document.createElement('option'); o.value = a[0]; o.textContent = a[1]; bd.appendChild(o); }); bd.value = 'spider';
    m2('div', null, 'Type'); var rl = m2('select', ic); [['m', 'Normal'], ['b', 'Brute (more HP, slower)'], ['f', 'Fast (less HP, quicker)']].forEach(function (a) { var o = document.createElement('option'); o.value = a[0]; o.textContent = a[1]; rl.appendChild(o); });
    m2('div', null, 'Size'); var sz = m2('input', ic); sz.type = 'number'; sz.step = '0.1'; sz.value = 1;
    var msg = m2('div', 'color:#ff9a9a;min-height:16px;margin-bottom:6px'), row = m2('div', 'display:flex;gap:8px');
    var ok = document.createElement('button'); ok.textContent = 'Create mob'; ok.style.cssText = 'flex:1;padding:12px;border-radius:9px;border:0;background:#1f7a3a;color:#fff;font-weight:800;font-size:15px'; row.appendChild(ok);
    var cn = document.createElement('button'); cn.textContent = 'Cancel'; cn.style.cssText = 'padding:12px 18px;border-radius:9px;border:0;background:#8a1a2a;color:#fff;font-weight:800;font-size:15px'; row.appendChild(cn); cn.addEventListener('click', function () { d.remove(); });
    ok.addEventListener('click', function () {
      var name = nm.value.trim(); if (!name) { msg.textContent = 'Type a name.'; return; }
      var key = customId(name, function (k) { return !!ENEMY_TYPES[k] || !!MOB_NEW[k]; }), n = { name: name, lvl: Math.max(1, (+lv.value) | 0 || 1), role: rl.value, scale: Math.max(0.2, Math.min(6, +sz.value || 1)) };
      if (bd.value) { var df = BEAST_DEF[bd.value]; n.beast = { k: bd.value, c1: df.c1, c2: df.c2, eye: df.eye, glow: df.glow }; }
      MOB_NEW[key] = n; mobCreate(key, n); mbSaveWip(); d.remove(); MB.filter = ''; flt.value = ''; fillSel(); sel.value = key; pick(key); MB.msg = 'Created ' + name + ' (id ' + key + '). Use Save code and paste it into mob_edits.js; then place it with the Map Editor mob tool.'; render();
    });
    document.body.appendChild(d);
  }
  function delMob() {
    var T = mbT(); if (!T.custom) { MB.msg = 'Only mobs you created with New mob can be deleted. Use Reset mob to undo edits.'; render(); return; }
    var used = MAPS.filter(function (m) { return (m.enemies || []).indexOf(MB.key) >= 0 || (typeof MAP_EDITS !== 'undefined' && MAP_EDITS[m.id] && (MAP_EDITS[m.id].spawns || []).some(function (s) { return s[0] === MB.key; })); }).map(function (m) { return m.name; });
    if (used.length) { MB.msg = 'Cannot delete: this mob is used by ' + used.slice(0, 3).join(', ') + '. Remove it from those maps first.'; render(); return; }
    if (!MB.delArm) { MB.delArm = true; delB.textContent = '⚠ Tap again'; setTimeout(function () { MB.delArm = false; delB.textContent = '🗑 Delete'; }, 4000); return; }
    MB.delArm = false; delB.textContent = '🗑 Delete'; var k = MB.key; delete MOB_NEW[k]; delete MOB_EDITS[k]; delete MOB_SNAP[k]; delete ENEMY_TYPES[k]; mbSaveWip(); MB.filter = ''; flt.value = ''; pick('goblin'); MB.msg = 'Deleted ' + k + '.'; render();
  }
  /* ---- camera + preview loop ---- */
  function camReset() { var T = mbT(); cam.dist = Math.max(3, 4 + T.scale * 3.5); cam.pitch = 0.2; cam.yaw = [0.9, 1.57, 3.14, -1.57][MB.yaw]; }
  try { welcomeOn = false; mbLab(); loadMap('moblab', true); SAFE_R = 0; P.named = true; P.mounted = false; } catch (x) {}
  fillSel(); setMode('idle'); render(); camReset();
  setTimeout(function () { try { mbSnap(); mbRespawn(); mbRings(); camReset(); } catch (x) { MB.msg = 'Error: ' + x.message; render(); } }, 300);
  updateCamera = function (dt) {
    var T = mbT() || { scale: 1 }, ty0 = 0.9 * Math.max(0.6, T.scale), tx = 0, ty = ty0, tz = (MB.mode === 'attack' ? Math.min(T.range, 30) * 0.5 : 0), cp = Math.cos(cam.pitch);
    var px = tx + Math.sin(cam.yaw) * cp * cam.dist, py = Math.max(0.3, ty + Math.sin(cam.pitch) * cam.dist), pz = tz + Math.cos(cam.yaw) * cp * cam.dist, k = 1 - Math.exp(-16 * dt);
    camera.position.x = lerp(camera.position.x, px, k); camera.position.y = lerp(camera.position.y, py, k); camera.position.z = lerp(camera.position.z, pz, k);
    camera.lookAt(tx, ty - cam.dist * 0.12, tz); sun.position.set(tx + 30, 50, tz + 20); sun.target.position.set(tx, 0, tz);
  };
  document.addEventListener('wheel', function (e) { if (!MB.on || e.target.closest('#mobed > div')) return; zoom(e.deltaY > 0 ? 1.1 : 0.9); }, { passive: true });
  (function () {
    var cv = document.getElementById('game'), dr = null; if (!cv) return;
    cv.addEventListener('pointerdown', function (e) { if (!MB.on) return; dr = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    window.addEventListener('pointermove', function (e) { if (!MB.on || !dr || e.pointerId !== dr.id) return; cam.yaw -= (e.clientX - dr.x) * 0.012; cam.pitch = Math.max(-0.3, Math.min(1.45, cam.pitch + (e.clientY - dr.y) * 0.008)); dr.x = e.clientX; dr.y = e.clientY; });
    window.addEventListener('pointerup', function (e) { if (dr && e.pointerId === dr.id) dr = null; });
    window.addEventListener('pointercancel', function () { dr = null; });
  })();
  var pz0 = 0; document.addEventListener('touchmove', function (e) { if (e.touches.length !== 2 || e.target.closest('#mobed > div')) return; var dd = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); if (pz0) zoom(pz0 / dd); pz0 = dd; }, { passive: true });
  document.addEventListener('touchend', function () { pz0 = 0; }, { passive: true });
  var last = performance.now();
  setInterval(function () {
    if (!MB.on) return; var now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now;
    try {
      P.hp = maxHp(); P.mp = maxMp(); P.dead = false; P.dest = null; if (MB.spin) cam.yaw += 0.05;
      var e = MB.e, T = mbT(); if (!e || !T) return; var c = e.c, as = T.animSpd || 1;
      if (MB.mode === 'walk') {
        MB.ang += (T.speed / 5) * dt; var rr = 5; e.pos.set(Math.sin(MB.ang) * rr, 0, Math.cos(MB.ang) * rr); c.g.rotation.y = MB.ang + Math.PI / 2; animateChar(c, dt * as, T.speed);
      } else if (MB.mode === 'attack') {
        e.pos.set(0, 0, 0); c.g.rotation.y = 0; MB.atkT -= dt;
        if (!c.anim && MB.atkT <= 0) { startAnim(c, 'attack', 0.9); MB.atkT = Math.max(1.0, T.cd); MB.fired = false; }
        if (c.anim && c.anim.type === 'attack' && !MB.fired && c.anim.t >= c.anim.dur * 0.48) { MB.fired = true; if (T.throwKind) throwFx(T.throwKind, e.pos, function () {}); }
        animateChar(c, dt * as, 0);
      } else if (MB.mode === 'death') {
        e.pos.set(0, 0, 0); c.g.rotation.y = 0; if (MB.deathT <= 0) { startAnim(c, 'death', 1.3); MB.deathT = 1; }
        MB.deathT += dt; animateChar(c, dt * as, 0); if (MB.deathT > 3.2) { MB.deathT = 0; c.anim = null; mbRespawn(); }
      } else { e.pos.set(0, 0, 0); c.g.rotation.y = 0; animateChar(c, dt * as, 0); }
    } catch (x) {}
  }, 33);
}
function mbLab() {
  if (MAPS.some(function (m) { return m.id === 'moblab'; })) return;
  MAPS.push({ id: 'moblab', name: 'Mob Lab', min: 1, R: 60, safeR: 0, tier: 1, hub: false, starter: true, noNPC: true, noCamp: true, noAI: true, weather: null, portalAt: [56, 0], enemies: ['goblin'],
    theme: { sky: 0xbfd6ee, fog: [60, 190], hemi: [0xffffff, 0x8a8f99, 0.95], sun: 0xffffff, ground: '#8d949e', speck: ['#838a94', '#989fa9', '#8d949e'], mount: 0xaab3c0, cloud: 0xffffff }, build: function () {} });
}
