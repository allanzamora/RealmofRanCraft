/* mapeditor_list.js - Map Editor: "Obstacles" list view (every prop / wall / floor / stairs / road tile in the map), multi-select + groups,
   change width/height, move arrows (left / right / up / down). Editor-only (three_bundle_map_editor.html). */
ME_KIND.roadtile = [2, '#8d8d92']; ME_KIND.roadtile2 = [2, '#a8523a']; ME_ICON.roadtile = '🛣'; ME_ICON.roadtile2 = '🧱';
var MEL = { col: {}, open: false, chk: {}, focus: null, step: 1, filter: 'all', limit: 250, el: null, body: null, tools: null, dims: null };
function melParse(key) { var a = key.split(':'); return { k: a[0], i: +a[1] }; }
function melArr(k) { var ed = meEdit(false); if (!ed) return null; return k === 'd' ? ed.decor : k === 'w' ? ed.walls : k === 'f' ? ed.floors : null; }
function melItem(key) { var p = melParse(key), a = melArr(p.k); return a ? a[p.i] || null : null; }
function melAll() { var ed = meEdit(false), out = []; if (!ed) return out; (ed.decor || []).forEach(function (d, i) { out.push('d:' + i); }); (ed.walls || []).forEach(function (d, i) { out.push('w:' + i); }); (ed.floors || []).forEach(function (d, i) { out.push('f:' + i); }); return out; }
function melIsStairs(d) { return d[0] === 'stairs' || d[0] === 'rstairs'; }
function melCat(key) { var p = melParse(key), it = melItem(key); if (!it) return ''; if (p.k === 'w') return 'walls'; if (p.k === 'f') return 'floors'; if (melIsStairs(it)) return 'stairs'; if (/^roadtile/.test(it[0])) return 'roads'; return 'props'; }
function melPos(key) { var p = melParse(key), it = melItem(key); if (!it) return [0, 0]; if (p.k === 'd') return [it[1], it[2]]; return [(it[0] + it[2]) / 2, (it[1] + it[3]) / 2]; }
function melLevel(key) { var p = melParse(key), it = melItem(key); if (!it) return 0; return p.k === 'd' ? (it[5] || 0) : p.k === 'w' ? (it[4] || 0) : (it[4] || 0); }
function melName(key) {
  var p = melParse(key), it = melItem(key); if (!it) return '?';
  if (p.k === 'w') return (it[5] ? '🫥 Invisible wall' : '🧱 Wall') + ' · len ' + Math.hypot(it[2] - it[0], it[3] - it[1]).toFixed(1);
  if (p.k === 'f') return '▭ Floor · ' + Math.abs(it[2] - it[0]).toFixed(1) + '×' + Math.abs(it[3] - it[1]).toFixed(1) + ' · top ' + (it[4] || 0);
  var n = it[0] === 'rstairs' ? 'Stairs (rails)' : it[0] === 'roadtile' ? 'Road tile · cobblestone' : it[0] === 'roadtile2' ? 'Road tile · brick' : it[0].charAt(0).toUpperCase() + it[0].slice(1);
  return (ME_ICON[it[0]] || '•') + ' ' + n + ' · size ' + it[3];
}
function melFlagIdx(k) { return k === 'd' ? 11 : k === 'w' ? 8 : 5; }
function meFlagsOf(kind, it) { return it ? ((it[kind === 'd' ? 11 : kind === 'w' ? 8 : 5]) | 0) : 0; }
function melFlags(key) { var p = melParse(key); return meFlagsOf(p.k, melItem(key)); }
function melHidden(key) { return !!(melFlags(key) & 1); }
function melLocked(key) { return !!(melFlags(key) & 2); }
function melSetFlag(key, bit, on) { var p = melParse(key), it = melItem(key); if (!it) return; var f = melFlags(key); melSet(it, melFlagIdx(p.k), on ? (f | bit) : (f & ~bit)); }
function melFree(ks) { var f = ks.filter(function (k) { return !melLocked(k); }); if (f.length < ks.length) { ME.msg = '🔒 ' + (ks.length - f.length) + ' locked item(s) were not changed (unlock them first).'; } return f; }
function melFlagSel(bit, on) {          // bulk hide / show / lock / unlock of the selection
  var ks = melTargets(); if (!ks.length) { ME.msg = 'Select an obstacle first.'; meDraw(); return; }
  melUndo(); ks.forEach(function (k) { melSetFlag(k, bit, on); }); meSaveWip();
  if (bit === 1) { meReload(ME.id, true); } melRender(); meDraw();
}
function melRound(v) { return +(+v).toFixed(2); }
function melSet(d, i, v) { while (d.length <= i) d.push(null); d[i] = v; }
function melUndo() { meUndoPush(); }
function melSave() { meSaveWip(); meDraw(); }

/* ---- delete (keeps groups consistent) ---- */
function meSplice(kind, idx) {
  var ed = meEdit(true), arr = kind === 'd' ? ed.decor : kind === 'w' ? ed.walls : kind === 'f' ? ed.floors : kind === 's' ? ed.spawns : null; if (!arr) return; arr.splice(idx, 1);
  if (ed.groups && kind !== 's') { ed.groups.forEach(function (g) { var n = []; g.i.forEach(function (k) { var p = melParse(k); if (p.k === kind) { if (p.i === idx) return; if (p.i > idx) k = kind + ':' + (p.i - 1); } n.push(k); }); g.i = n; }); ed.groups = ed.groups.filter(function (g) { return g.i.length > 1; }); if (!ed.groups.length) delete ed.groups; }
}
function melGroupOf(key) { var ed = meEdit(false); if (!ed || !ed.groups) return -1; for (var i = 0; i < ed.groups.length; i++) if (ed.groups[i].i.indexOf(key) >= 0) return i; return -1; }

/* ---- targets: checked items, else the focused item / group ---- */
function melTargets() {
  var ks = Object.keys(MEL.chk).filter(function (k) { return MEL.chk[k] && melItem(k); }); if (ks.length) return ks;
  var f = MEL.focus, ed = meEdit(false); if (!f) return [];
  if (f.g != null) return ed && ed.groups && ed.groups[f.g] ? ed.groups[f.g].i.filter(function (k) { return melItem(k); }) : [];
  return melItem(f.key) ? [f.key] : [];
}
function melCentre(keys) { var sx = 0, sz = 0; keys.forEach(function (k) { var p = melPos(k); sx += p[0]; sz += p[1]; }); return keys.length ? [sx / keys.length, sz / keys.length] : [0, 0]; }

/* ---- move / scale / raise ---- */
function melShift(key, dx, dz) {
  var p = melParse(key), it = melItem(key); if (!it) return;
  if (p.k === 'd') { it[1] = melRound(it[1] + dx); it[2] = melRound(it[2] + dz); } else { it[0] = melRound(it[0] + dx); it[1] = melRound(it[1] + dz); it[2] = melRound(it[2] + dx); it[3] = melRound(it[3] + dz); }
}
function melMove(dx, dz) { var ks = melFree(melTargets()); if (!ks.length) { ME.msg = 'Select an obstacle in the list first.'; meDraw(); return; } ks.forEach(function (k) { melShift(k, dx, dz); }); melSave(); }
function melScale(key, kw, kh) {      // width / height factors for one item
  var p = melParse(key), it = melItem(key); if (!it) return;
  if (p.k === 'd') {
    if (melIsStairs(it)) { var s0 = it[3], R = it[6] || 2.4 * s0, L = it[7] || 3 * s0; it[3] = melRound(Math.max(0.5, s0 * kw)); melSet(it, 6, melRound(Math.max(0.5, R * kh))); melSet(it, 7, melRound(L)); }
    else { melSet(it, 9, melRound(Math.max(0.1, (it[9] || 1) * kw))); melSet(it, 10, melRound(Math.max(0.1, (it[10] || 1) * kh))); }
  } else if (p.k === 'w') {
    var mx = (it[0] + it[2]) / 2, mz = (it[1] + it[3]) / 2; it[0] = melRound(mx + (it[0] - mx) * kw); it[1] = melRound(mz + (it[1] - mz) * kw); it[2] = melRound(mx + (it[2] - mx) * kw); it[3] = melRound(mz + (it[3] - mz) * kw);
    while (it.length < 5) it.push(0); melSet(it, 6, melRound(Math.max(0.5, (it[6] || 5) * kh)));
  } else {
    var cx = (it[0] + it[2]) / 2, cz = (it[1] + it[3]) / 2; it[0] = melRound(cx + (it[0] - cx) * kw); it[2] = melRound(cx + (it[2] - cx) * kw); it[1] = melRound(cz + (it[1] - cz) * kw); it[3] = melRound(cz + (it[3] - cz) * kw);
    it[4] = melRound(Math.max(0.5, (it[4] || 0) * kh));
  }
}
function melScaleAll(kw, kh, about) {      // about = true: also scale the distances between the items (a group gets bigger as a whole)
  var ks = melFree(melTargets()); if (!ks.length) return; melUndo(); var c = melCentre(ks);
  ks.forEach(function (k) { if (about) { var p = melPos(k); melShift(k, (p[0] - c[0]) * (kw - 1), (p[1] - c[1]) * (kw - 1)); } melScale(k, kw, kh); }); melSave(); melRender();
}
function melRaise(dy) {
  var ks = melFree(melTargets()); if (!ks.length) return; melUndo();
  ks.forEach(function (k) { var p = melParse(k), it = melItem(k); if (p.k === 'd') melSet(it, 5, melRound(Math.max(0, (it[5] || 0) + dy))); else if (p.k === 'w') { while (it.length < 5) it.push(0); it[4] = melRound(Math.max(0, (it[4] || 0) + dy)); } else it[4] = melRound(Math.max(0.5, (it[4] || 0) + dy)); });
  melSave(); melRender();
}
function melDims(key) {      // editable numbers of one item: [{l, v, set(v)}]
  var p = melParse(key), it = melItem(key), o = [];
  if (!it) return o;
  if (p.k === 'd' && melIsStairs(it)) { o.push({ l: 'Width', v: it[3] * 2, s: function (v) { it[3] = melRound(Math.max(0.5, v / 2)); } }, { l: 'Height (rise)', v: it[6] || 2.4 * it[3], s: function (v) { melSet(it, 6, melRound(Math.max(0.5, v))); } }, { l: 'Length', v: it[7] || 3 * it[3], s: function (v) { melSet(it, 7, melRound(Math.max(1, v))); } }); }
  else if (p.k === 'd') { o.push({ l: 'Width ×', v: it[9] || 1, s: function (v) { melSet(it, 9, melRound(Math.max(0.1, v))); } }, { l: 'Height ×', v: it[10] || 1, s: function (v) { melSet(it, 10, melRound(Math.max(0.1, v))); } }, { l: 'Base size', v: it[3], s: function (v) { it[3] = melRound(Math.max(0.2, v)); } }); }
  else if (p.k === 'w') { o.push({ l: 'Length', v: Math.hypot(it[2] - it[0], it[3] - it[1]), s: function (v) { var L = Math.hypot(it[2] - it[0], it[3] - it[1]) || 1; melScale(key, Math.max(0.1, v) / L, 1); } }, { l: 'Height', v: it[6] || 5, s: function (v) { while (it.length < 5) it.push(0); melSet(it, 6, melRound(Math.max(0.5, v))); } }, { l: 'Thickness', v: it[7] || 1.2, s: function (v) { while (it.length < 5) it.push(0); melSet(it, 7, melRound(Math.max(0.3, v))); } }); }
  else { o.push({ l: 'Width (x)', v: Math.abs(it[2] - it[0]), s: function (v) { var c = (it[0] + it[2]) / 2; it[0] = melRound(c - v / 2); it[2] = melRound(c + v / 2); } }, { l: 'Depth (z)', v: Math.abs(it[3] - it[1]), s: function (v) { var c = (it[1] + it[3]) / 2; it[1] = melRound(c - v / 2); it[3] = melRound(c + v / 2); } }, { l: 'Height (top y)', v: it[4] || 0, s: function (v) { it[4] = melRound(Math.max(0.5, v)); } }); }
  return o;
}

/* ---- actions on the selection ---- */
function melGroup() {
  var ks = Object.keys(MEL.chk).filter(function (k) { return MEL.chk[k] && melItem(k); }); if (ks.length < 2) { ME.msg = 'Tick 2 or more obstacles, then tap Group.'; meDraw(); return; }
  melUndo(); var ed = meEdit(true); ed.groups = (ed.groups || []).map(function (g) { return { n: g.n, i: g.i.filter(function (k) { return ks.indexOf(k) < 0; }) }; }).filter(function (g) { return g.i.length > 1; });
  var n = 1, names = ed.groups.map(function (g) { return g.n; }); while (names.indexOf('Group ' + n) >= 0) n++;
  ed.groups.push({ n: 'Group ' + n, i: ks.slice() }); MEL.chk = {}; MEL.focus = { g: ed.groups.length - 1 }; ME.msg = 'Grouped ' + ks.length + ' obstacles as "Group ' + n + '". Tap the group name to move / resize it as one.'; melSave(); melRender();
}
function melUngroup() {
  var ed = meEdit(false); if (!ed || !ed.groups) { ME.msg = 'No groups.'; meDraw(); return; }
  var ks = Object.keys(MEL.chk).filter(function (k) { return MEL.chk[k]; }), gi = MEL.focus && MEL.focus.g != null ? MEL.focus.g : -1; melUndo();
  if (gi >= 0 && !ks.length) ed.groups.splice(gi, 1); else ed.groups = ed.groups.map(function (g) { return { n: g.n, i: g.i.filter(function (k) { return ks.indexOf(k) < 0; }) }; }).filter(function (g) { return g.i.length > 1; });
  if (!ed.groups.length) delete ed.groups; MEL.chk = {}; MEL.focus = null; ME.msg = 'Ungrouped.'; melSave(); melRender();
}
function melDelete() {
  var ks = melFree(melTargets()); if (!ks.length) return; melUndo();
  ks.map(melParse).sort(function (a, b) { return b.i - a.i; }).forEach(function (p) { meSplice(p.k, p.i); });
  MEL.chk = {}; MEL.focus = null; ME.msg = 'Deleted ' + ks.length + ' obstacle(s). Undo brings them back.'; melSave(); melRender();
}
function melDuplicate() {
  var ks = melTargets(); if (!ks.length) { ME.msg = 'Select an obstacle or a group first.'; meDraw(); return; }
  melUndo(); var ed = meEdit(true), map = {}, off = 2, fresh = [];
  var gcopy = (ed.groups || []).filter(function (g) { return g.i.length > 1 && g.i.every(function (k) { return ks.indexOf(k) >= 0; }); });      // groups that are fully inside the selection are copied as groups
  ks.forEach(function (k) {
    var p = melParse(k), arr = melArr(p.k), it = melItem(k); if (!arr || !it) return;
    var c = JSON.parse(JSON.stringify(it)); c[melFlagIdx(p.k)] = 0; arr.push(c); var nk = p.k + ':' + (arr.length - 1); map[k] = nk; fresh.push(nk); melShift(nk, off, off);
  });
  var newG = -1; gcopy.forEach(function (g) { var mem = g.i.map(function (k) { return map[k]; }).filter(Boolean); if (mem.length > 1) { ed.groups.push({ n: g.n + ' copy', i: mem }); newG = ed.groups.length - 1; mem.forEach(function (k) { }); } });
  MEL.chk = {}; if (newG >= 0 && gcopy.length === 1 && fresh.length === gcopy[0].i.length) MEL.focus = { g: newG }; else { fresh.forEach(function (k) { MEL.chk[k] = true; }); MEL.focus = null; }
  ME.msg = 'Duplicated ' + fresh.length + ' obstacle(s)' + (newG >= 0 ? ' (group copied)' : '') + ' - the copy is selected, move it with the arrows.'; melSave(); melRender();
}
function melPick(key, additive) { MEL.focus = { key: key }; if (additive) MEL.chk[key] = !MEL.chk[key]; var p = melPos(key); ME.cx = p[0]; ME.cz = p[1]; meDraw(); melRender(); }

/* ---- canvas overlay: selection rings + the 4 move arrows ---- */
function meListDraw(g) {
  if (!MEL.open) return; var ks = melTargets(), ed = meEdit(false); if (!ed) return;
  g.save(); g.lineWidth = 2.5;
  ks.forEach(function (k) {
    var p = melParse(k), it = melItem(k); if (!it) return; g.strokeStyle = '#ffe14a'; g.fillStyle = 'rgba(255,225,74,.18)';
    if (p.k === 'w') { var a = meS(it[0], it[1]), b = meS(it[2], it[3]); g.lineWidth = 5; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.lineWidth = 2.5; }
    else if (p.k === 'f') { var a2 = meS(Math.min(it[0], it[2]), Math.min(it[1], it[3])), b2 = meS(Math.max(it[0], it[2]), Math.max(it[1], it[3])); g.fillRect(a2[0], a2[1], b2[0] - a2[0], b2[1] - a2[1]); g.strokeRect(a2[0], a2[1], b2[0] - a2[0], b2[1] - a2[1]); }
    else { var c = meS(it[1], it[2]), r = Math.max(7, it[3] * ME.zoom * 1.2 * (it[9] || 1)); g.beginPath(); g.arc(c[0], c[1], r, 0, 6.2832); g.fill(); g.stroke(); }
  });
  if (ks.length) {
    var ce = melCentre(ks), cs = meS(ce[0], ce[1]), off = 34;
    [['▲', 0, -1], ['▼', 0, 1], ['◀', -1, 0], ['▶', 1, 0]].forEach(function (a) {
      var x = cs[0] + a[1] * off, y = cs[1] + a[2] * off; g.fillStyle = 'rgba(30,40,80,.9)'; g.strokeStyle = '#ffe14a'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 14, 0, 6.2832); g.fill(); g.stroke();
      g.fillStyle = '#ffe14a'; g.font = 'bold 14px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(a[0], x, y + 1);
    });
    g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#ffe14a'; g.font = '11px sans-serif'; g.fillText(ks.length > 1 ? ks.length + ' selected' : melName(ks[0]), cs[0] + 20, cs[1] - off - 10);
  }
  g.restore();
}
function melArrowTap(x, z) {      // tap on one of the canvas arrows
  if (!MEL.open) return false; var ks = melTargets(); if (!ks.length) return false;
  var ce = melCentre(ks), cs = meS(ce[0], ce[1]), tp = meS(x, z), hit = null;
  [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(function (a) { if (Math.hypot(tp[0] - (cs[0] + a[0] * 34), tp[1] - (cs[1] + a[1] * 34)) < 20) hit = a; });
  if (!hit) return false; melUndo(); melMove(hit[0] * MEL.step, hit[1] * MEL.step); melRender(); return true;
}
function melTapSelect(x, z) {      // tap an obstacle on the map while the list is open
  var h = meNearest(x, z); if (!h || h.kind === 'spawn') return false;
  var key = (h.kind === 'decor' ? 'd:' : h.kind === 'wall' ? 'w:' : 'f:') + h.idx; MEL.chk[key] = !MEL.chk[key]; MEL.focus = { key: key }; meDraw(); melRender(); return true;
}

/* ---- the panel ---- */
function melRender() {
  if (!MEL.open || !MEL.body) return; var ed = meEdit(false), all = melAll(); MEL.body.innerHTML = ''; MEL.tools.innerHTML = '';
  function mk(tag, css, text, parent) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; (parent || MEL.body).appendChild(e); return e; }
  var bcss = 'padding:4px 7px;margin:1px;border-radius:7px;border:1px solid #556;background:#222a44;color:#fff;font-size:12px;font-weight:700';
  function B(l, fn, p, bg) { var b = mk('button', bcss + (bg ? ';background:' + bg : ''), l, p || MEL.tools); b.addEventListener('click', fn); return b; }
  var nchk = Object.keys(MEL.chk).filter(function (k) { return MEL.chk[k]; }).length, targets = melTargets();
  var r1 = mk('div', 'display:flex;flex-wrap:wrap;align-items:center', null, MEL.tools);
  mk('span', 'font-weight:800;color:#ffe14a;margin:0 4px', '📋 Obstacles (' + all.length + ')', r1);
  var fs = mk('select', 'padding:5px;background:#222a44;color:#fff;border:1px solid #556;border-radius:6px', null, r1);
  [['all', 'All'], ['props', 'Props'], ['roads', 'Road tiles'], ['walls', 'Walls'], ['floors', 'Floors'], ['stairs', 'Stairs'], ['grouped', 'Grouped']].forEach(function (o) { var op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; fs.appendChild(op); }); fs.value = MEL.filter; fs.addEventListener('change', function () { MEL.filter = fs.value; MEL.limit = 250; melRender(); });
  B('Select all', function () { all.forEach(function (k) { if (MEL.filter === 'all' || melCat(k) === MEL.filter || (MEL.filter === 'grouped' && melGroupOf(k) >= 0)) MEL.chk[k] = true; }); meDraw(); melRender(); }, r1);
  B('None', function () { MEL.chk = {}; meDraw(); melRender(); }, r1);
  B('🔗 Group', melGroup, r1, '#1f5a9a'); B('⧉ Duplicate', melDuplicate, r1, '#2a7a5a'); B('Ungroup', melUngroup, r1); B('🗑 Delete', melDelete, r1, '#8a1a2a'); B('✕', function () { melToggle(false); }, r1);
  var r2 = mk('div', 'display:flex;flex-wrap:wrap;align-items:center', null, MEL.tools);
  mk('span', 'margin:0 4px;color:#bcd', nchk ? nchk + ' ticked' : (targets.length ? 'selected: ' + targets.length : 'tap an item'), r2);
  var iv = null; function dp(l, dx, dz) { var b = mk('button', bcss + ';font-size:16px;min-width:34px;padding:3px 6px', l, r2); function go() { melMove(dx * MEL.step, dz * MEL.step); } function st(e) { e.preventDefault(); melUndo(); go(); clearInterval(iv); iv = setInterval(go, 140); } function sp() { clearInterval(iv); melRender(); } b.addEventListener('pointerdown', st); ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { b.addEventListener(ev, function () { if (iv) { clearInterval(iv); iv = null; melRender(); } }); }); }
  dp('◀', -1, 0); dp('▲', 0, -1); dp('▼', 0, 1); dp('▶', 1, 0);
  var ss = mk('select', 'padding:5px;background:#222a44;color:#fff;border:1px solid #556;border-radius:6px', null, r2); [0.5, 1, 2, 5, 10].forEach(function (v) { var op = document.createElement('option'); op.value = v; op.textContent = 'step ' + v; ss.appendChild(op); }); ss.value = MEL.step; ss.addEventListener('change', function () { MEL.step = +ss.value; });
  B('⬆ Raise', function () { melRaise(1); }, r2); B('⬇ Lower', function () { melRaise(-1); }, r2);
  B('🚫 Hide', function () { melFlagSel(1, true); }, r2); B('👁 Show', function () { melFlagSel(1, false); }, r2); B('🔒 Lock', function () { melFlagSel(2, true); }, r2); B('🔓 Unlock', function () { melFlagSel(2, false); }, r2);
  var r3 = mk('div', 'display:flex;flex-wrap:wrap;align-items:center', null, MEL.tools);
  if (targets.length === 1 && melLocked(targets[0])) mk('span', 'margin:0 6px;color:#ffcf5a', '🔒 locked - unlock to move / resize / delete', r3);
  else if (targets.length === 1) {
    melDims(targets[0]).forEach(function (f) {
      mk('span', 'margin:0 3px 0 6px;color:#bcd;font-size:11px', f.l, r3);
      var i = mk('input', 'width:56px;padding:4px;background:#0b0d14;color:#fff;border:1px solid #556;border-radius:6px', null, r3); i.type = 'number'; i.step = '0.1'; i.value = melRound(f.v);
      i.addEventListener('change', function () { var v = +i.value; if (!isFinite(v)) return; melUndo(); f.s(v); melSave(); melRender(); });
    });
    B('W−', function () { melUndo(); melScale(targets[0], 0.9, 1); melSave(); melRender(); }, r3); B('W+', function () { melUndo(); melScale(targets[0], 1.1, 1); melSave(); melRender(); }, r3); B('H−', function () { melUndo(); melScale(targets[0], 1, 0.9); melSave(); melRender(); }, r3); B('H+', function () { melUndo(); melScale(targets[0], 1, 1.1); melSave(); melRender(); }, r3);
  } else if (targets.length > 1) {
    mk('span', 'margin:0 4px;color:#bcd', 'Resize all:', r3);
    B('W−', function () { melScaleAll(0.9, 1, false); }, r3); B('W+', function () { melScaleAll(1.1, 1, false); }, r3); B('H−', function () { melScaleAll(1, 0.9, false); }, r3); B('H+', function () { melScaleAll(1, 1.1, false); }, r3);
    B('Bigger (whole)', function () { melScaleAll(1.1, 1.1, true); }, r3); B('Smaller (whole)', function () { melScaleAll(0.9, 0.9, true); }, r3);
  }
  /* list */
  var shown = 0, rowCss = 'display:flex;align-items:center;padding:5px 4px;border-bottom:1px solid #232a44;';
  function row(key, indent) {
    var cat = melCat(key); if (MEL.filter !== 'all' && MEL.filter !== 'grouped' && cat !== MEL.filter) return; if (MEL.filter === 'grouped' && melGroupOf(key) < 0) return;
    if (shown >= MEL.limit) { shown++; return; } shown++;
    var foc = MEL.focus && MEL.focus.key === key, r = mk('div', rowCss + 'padding-left:' + (indent ? 22 : 4) + 'px;' + (foc ? 'background:#2a3558' : ''), null);
    var cb = mk('input', 'width:22px;height:22px;flex:none', null, r); cb.type = 'checkbox'; cb.checked = !!MEL.chk[key]; cb.addEventListener('change', function () { MEL.chk[key] = cb.checked; meDraw(); melRender(); });
    var nm = mk('div', 'flex:1;margin-left:6px;min-width:0', melName(key), r); var ps = melPos(key); mk('div', 'color:#8fa0c8;font-size:10px', 'x ' + ps[0].toFixed(1) + '  z ' + ps[1].toFixed(1) + '  y ' + melLevel(key), nm);
    nm.addEventListener('click', function () { melPick(key, false); });
    var hid = melHidden(key), lk = melLocked(key); if (hid) { r.style.opacity = '0.5'; }
    var hb = mk('button', bcss + ';padding:3px 7px;font-size:14px', hid ? '🚫' : '👁', r); hb.title = hid ? 'Hidden - tap to show' : 'Visible - tap to hide'; hb.addEventListener('click', function (e) { e.stopPropagation(); melUndo(); melSetFlag(key, 1, !hid); meSaveWip(); meReload(ME.id, true); melRender(); });
    var lb = mk('button', bcss + ';padding:3px 7px;font-size:14px' + (lk ? ';background:#7a5a10' : ''), lk ? '🔒' : '🔓', r); lb.title = lk ? 'Locked (cannot move/resize/delete) - tap to unlock' : 'Tap to lock the position'; lb.addEventListener('click', function (e) { e.stopPropagation(); melUndo(); melSetFlag(key, 2, !lk); meSaveWip(); melRender(); meDraw(); });
  }
  var used = {}, groups = (ed && ed.groups) || [];
  groups.forEach(function (g, gi) {
    var mem = g.i.filter(function (k) { return melItem(k); }); if (!mem.length) return;
    var gf = MEL.focus && MEL.focus.g === gi, hr = mk('div', rowCss + 'background:' + (gf ? '#3a4a7a' : '#1b2442') + ';font-weight:800;color:#9fd8ff', null);
    var gc = mk('input', 'width:22px;height:22px;flex:none', null, hr); gc.type = 'checkbox'; gc.checked = mem.every(function (k) { return MEL.chk[k]; }); gc.addEventListener('change', function () { mem.forEach(function (k) { MEL.chk[k] = gc.checked; }); meDraw(); melRender(); });
    var open = !MEL.col[g.n], ar = mk('button', bcss + ';padding:3px 8px;font-size:14px', open ? '▼' : '▶', hr); ar.title = open ? 'Hide the items of this group' : 'Show the items of this group'; ar.addEventListener('click', function (e) { e.stopPropagation(); MEL.col[g.n] = open; melRender(); });
    var gn = mk('div', 'flex:1;margin-left:6px', '🔗 ' + g.n + ' (' + mem.length + ')', hr); gn.addEventListener('click', function () { MEL.focus = { g: gi }; MEL.chk = {}; var c = melCentre(mem); ME.cx = c[0]; ME.cz = c[1]; meDraw(); melRender(); });
    var rn = mk('button', bcss + ';padding:3px 7px', '✎', hr); rn.addEventListener('click', function () { var nn = (window.prompt ? window.prompt('Group name', g.n) : null); if (nn) { melUndo(); g.n = nn.slice(0, 24); melSave(); melRender(); } });
    mem.forEach(function (k) { used[k] = 1; if (open) row(k, true); });
  });
  all.forEach(function (k) { if (!used[k]) row(k, false); });
  if (shown > MEL.limit) { var more = B('Show more (' + (shown - MEL.limit) + ' hidden)', function () { MEL.limit += 300; melRender(); }, MEL.body); }
  if (!shown) mk('div', 'padding:12px;color:#9ab', all.length ? 'Nothing in this filter.' : 'No obstacles in this map yet. Place objects, or tap 🔓 Unlock everything to list the map\'s built-in trees, rocks and buildings.', MEL.body);
  if (ME.info && MEL.open) meDraw();
}
function melToggle(on) {
  if (on === undefined) on = !MEL.open; if (on === MEL.open || !ME.root) return; MEL.open = on;
  if (on) {
    if (!MEL.el) {      // the Obstacles list is a slide-in panel on the RIGHT side
      MEL.el = document.createElement('div'); MEL.el.style.cssText = 'position:absolute;top:0;right:0;bottom:0;width:min(84vw,370px);z-index:30;display:flex;flex-direction:column;background:rgba(16,20,42,.97);border-left:2px solid #ffe14a;touch-action:pan-y;color:#fff;transform:translateX(105%);transition:transform .22s ease;box-shadow:-6px 0 18px rgba(0,0,0,.5)';
      MEL.tools = document.createElement('div'); MEL.tools.style.cssText = 'flex:none;padding:2px 4px;background:#161b34;max-height:46%;overflow-y:auto'; MEL.body = document.createElement('div'); MEL.body.style.cssText = 'flex:1;overflow-y:auto;min-height:0;touch-action:pan-y';
      MEL.el.appendChild(MEL.tools); MEL.el.appendChild(MEL.body);
    }
    ME.root.appendChild(MEL.el); var ed = meEdit(false); if (ME.base && !(ed && ed.nb)) meUnlockAll();   // the map's own trees / rocks / buildings become listable
    MEL.limit = 250; melRender(); var el0 = MEL.el; setTimeout(function () { el0.style.transform = 'translateX(0)'; }, 20);
  } else if (MEL.el) { var el1 = MEL.el; el1.style.transform = 'translateX(105%)'; setTimeout(function () { if (!MEL.open && el1.parentNode) el1.parentNode.removeChild(el1); }, 240); }
  if (MEL.btn) MEL.btn.style.background = on ? '#b8860b' : '#222a44';
}
