/* mapeditor_terrain.js - Map Editor: Terrain & Sky row (hills, mountains, lakes, ocean, sky presets) */
var MET = { r: 28, h: 6, rIn: null, hIn: null, skySel: null, wSel: null, snowCb: null };
var MET_DEF = { thill: [28, 6], tmount: [50, 24], tlake: [20, 7] };
function metTerr(create) { var e = meEdit(create); if (!e) return null; if (create && !e.terr) e.terr = { h: [] }; if (e.terr && !e.terr.h) e.terr.h = []; return e.terr || null; }
function meTerrainUI(r, mk, B) {
  var row = mk('div', 'padding:2px 4px;background:#0f2233;display:flex;flex-wrap:wrap;align-items:center;border-top:1px solid #234');
  mk('span', 'font-weight:700;color:#7fd8ff;margin-right:4px', '⛰ Terrain', row);
  var ic = 'width:50px;padding:4px;background:#222a44;color:#fff;border:1px solid #556;border-radius:6px', sc = 'max-width:34vw;padding:5px;background:#222a44;color:#fff;border:1px solid #556;border-radius:6px';
  [['thill', '⛰ Hill'], ['tmount', '🏔 Mountain'], ['tlake', '💧 Lake'], ['terase', '🧽 Remove']].forEach(function (t) {
    B(t[1], function () {
      ME.tool = t[0]; ME.wallA = null;
      if (MET_DEF[t[0]]) { MET.r = MET_DEF[t[0]][0]; MET.h = MET_DEF[t[0]][1]; MET.rIn.value = MET.r; MET.hIn.value = MET.h; ME.msg = t[1] + ': tap the map to place it (tap an existing one to change its size). Radius and Height are set on the right.'; }
      else ME.msg = 'Tap a hill / mountain / lake to remove it.';
      meUI(); meDraw();
    }, row, t[0]);
  });
  mk('span', 'margin-left:4px', 'Radius', row); MET.rIn = mk('input', ic, null, row); MET.rIn.type = 'number'; MET.rIn.value = MET.r; MET.rIn.addEventListener('input', function () { MET.r = Math.max(3, Math.min(300, +MET.rIn.value || 28)); });
  mk('span', 'margin-left:4px', 'Height', row); MET.hIn = mk('input', ic, null, row); MET.hIn.type = 'number'; MET.hIn.value = MET.h; MET.hIn.addEventListener('input', function () { MET.h = Math.max(0.5, Math.min(80, +MET.hIn.value || 6)); });
  mk('span', 'margin-left:6px', '🌤 Sky', row); MET.skySel = mk('select', sc, null, row);
  [['auto', 'Map default'], ['theme', 'No sky dome']].concat(Object.keys(SKY_PRESETS).map(function (k) { return [k, SKY_PRESETS[k].n]; })).forEach(function (o) { var op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; MET.skySel.appendChild(op); });
  MET.skySel.addEventListener('change', function () { meUndoPush(); var t = metTerr(true); if (MET.skySel.value === 'auto') delete t.sky; else t.sky = MET.skySel.value; meSaveWip(); meReload(ME.id, true); ME.msg = 'Sky changed. (Use the ▶ Preview or 3D view to see it.)'; meDraw(); });
  mk('span', 'margin-left:6px', '🌊 Water', row); MET.wSel = mk('select', sc, null, row);
  [['auto', 'Map default'], ['0', 'No ocean'], ['1', 'Ocean around the island']].forEach(function (o) { var op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; MET.wSel.appendChild(op); });
  MET.wSel.addEventListener('change', function () { meUndoPush(); var t = metTerr(true); if (MET.wSel.value === 'auto') delete t.sea; else t.sea = +MET.wSel.value; meSaveWip(); meReload(ME.id, true); ME.msg = t.sea ? 'Ocean on: the land slopes down to the sea at the map edge (the edge wall is removed).' : 'Ocean setting changed.'; meDraw(); });
  var lab = mk('label', 'margin-left:6px', null, row); MET.snowCb = mk('input', null, null, lab); MET.snowCb.type = 'checkbox'; lab.appendChild(document.createTextNode(' snow caps'));
  MET.snowCb.addEventListener('change', function () { meUndoPush(); var t = metTerr(true); t.snow = MET.snowCb.checked ? 1 : 0; meSaveWip(); meReload(ME.id, true); meDraw(); });
  B('Flatten all', function () { var t = metTerr(false); if (!t || !t.h.length) { ME.msg = 'No hills on this map.'; meDraw(); return; } meUndoPush(); metTerr(true).h = []; meSaveWip(); meReload(ME.id, true); ME.msg = 'All hills removed.'; meDraw(); }, row);
  mk('span', 'margin-left:6px;color:#9fd8e8;font-size:11px', 'Hills never rise inside the safe zone or at the portal. Trees/rocks/objects sit on the slope.', row);
}
function meTerrSync() {
  if (!MET.skySel || !ME.id) return; var t = metTerr(false) || {};
  MET.skySel.value = t.sky != null ? t.sky : 'auto'; if (MET.skySel.value !== (t.sky != null ? t.sky : 'auto')) MET.skySel.value = 'auto';
  MET.wSel.value = t.sea != null ? String(+t.sea) : 'auto'; MET.snowCb.checked = !!t.snow;
}
function meTerrTap(x, z) {
  var t = ME.tool; meUndoPush(); var T = metTerr(true), msg;
  if (t === 'terase') {
    var best = -1, bd = 1e9; T.h.forEach(function (q, i) { var d = Math.hypot(q[0] - x, q[1] - z) / q[2]; if (d < 1 && d < bd) { bd = d; best = i; } });
    if (best < 0) { ME_UNDO.pop(); ME.msg = 'No hill here.'; meDraw(); return; }
    T.h.splice(best, 1); msg = 'Removed.';
  } else {
    var kind = t === 'tmount' ? 1 : t === 'tlake' ? 2 : 0, near = -1, nd = 1e9;
    T.h.forEach(function (q, i) { var d = Math.hypot(q[0] - x, q[1] - z); if (q[4] === kind && d < q[2] * 0.35 && d < nd) { nd = d; near = i; } });
    if (near >= 0) { T.h[near][2] = +MET.r.toFixed(1); T.h[near][3] = +MET.h.toFixed(1); msg = 'Resized to radius ' + MET.r + ', height ' + MET.h + '.'; }
    else { T.h.push([+x.toFixed(1), +z.toFixed(1), +MET.r.toFixed(1), +MET.h.toFixed(1), kind]); msg = (kind === 1 ? 'Mountain' : kind === 2 ? 'Lake' : 'Hill') + ' added (' + T.h.length + ' total). Tap its centre again to resize it.'; }
  }
  meSaveWip(); meReload(ME.id, true); ME.msg = msg; meDraw();
}
function meTerrDraw(g, ed) {
  if (!ed || !ed.terr) return; var T = ed.terr, R = (ed.R || ME.base.R);
  var sea = T.sea != null ? +T.sea : (mapById(ME.id).sea ? 1 : 0);
  if (sea) { var c0 = meS(0, 0); g.strokeStyle = 'rgba(60,150,230,.8)'; g.lineWidth = Math.max(6, 22 * ME.zoom); g.beginPath(); g.arc(c0[0], c0[1], (R - 6) * ME.zoom + g.lineWidth / 2, 0, 6.2832); g.stroke(); }
  (T.h || []).forEach(function (q) {
    var p = meS(q[0], q[1]), k = q[4], col = k === 2 ? [60, 150, 230] : k === 1 ? [200, 196, 190] : [190, 160, 90], rad = q[2] * ME.zoom;
    for (var s = 3; s >= 1; s--) { g.fillStyle = 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + (0.1 + (4 - s) * 0.06) + ')'; g.beginPath(); g.arc(p[0], p[1], rad * s / 3, 0, 6.2832); g.fill(); }
    g.strokeStyle = 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',.9)'; g.lineWidth = 1.5; g.beginPath(); g.arc(p[0], p[1], rad, 0, 6.2832); g.stroke();
    g.fillStyle = '#fff'; g.font = 'bold 11px sans-serif'; g.fillText((k === 1 ? '🏔 ' : k === 2 ? '💧 -' : '⛰ ') + q[3], p[0] - 12, p[1] + 4);
  });
}
