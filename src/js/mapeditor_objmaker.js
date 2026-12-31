/* mapeditor_objmaker.js - Map Editor "🧱 Object maker": build your own low-poly object from simple coloured parts (box, cylinder, cone, pyramid, prism, low sphere, rock ...).
   Saved objects appear at the top of the "➕ Place object…" list (group "🧱 My objects") and travel inside the map file you save (Save code). Editor-only. */
var COM = { el: null, def: null, id: '', sel: 0, step: 0.5, rend: null, scene: null, cam: null, grp: null, yaw: 0.7, pitch: 0.45, dist: 9, raf: 0, drag: null, nameIn: null };
var CO_LS = 'me_custom_objs';
var COM_TPL = {
  tree: { n: 'Low-poly tree', z: 1.5, solid: 1, fr: 0.6, p: [['cyl', 0x6a4524, 0, 0.8, 0, 0.5, 1.6, 0.5, 0, 0, 0, 6, 0.7], ['cone', 0x2f8f3a, 0, 2.3, 0, 2.2, 2, 2.2, 0, 0, 0, 6], ['cone', 0x3aa046, 0, 3.4, 0, 1.6, 1.6, 1.6, 0, 0, 0, 6]] },
  rock: { n: 'Low-poly rock', z: 1.5, solid: 1, fr: 1, p: [['dodeca', 0x8a8d92, 0, 0.6, 0, 2, 1.4, 1.7, 0, 20, 0, 6], ['ico', 0x9a9da2, 0.9, 0.3, 0.5, 1, 0.7, 0.9, 0, 0, 0, 6]] },
  house: { n: 'Small house', z: 2, solid: 1, fr: 2.2, p: [['box', 0xd8c8a8, 0, 1, 0, 4, 2, 3, 0, 0, 0, 6], ['prism', 0xa83a2a, 0, 2.7, 0, 4.4, 1.4, 3.4, 0, 0, 0, 6], ['box', 0x5a3a20, 0, 0.7, 1.52, 0.8, 1.4, 0.1, 0, 0, 0, 6]] },
  tower: { n: 'Stone tower', z: 2, solid: 1, fr: 1.6, p: [['cyl', 0x9a9aa2, 0, 2.5, 0, 3, 5, 3, 0, 0, 0, 8], ['cyl', 0xb0b0b8, 0, 5.3, 0, 3.6, 0.6, 3.6, 0, 0, 0, 8], ['cone', 0xa83a2a, 0, 6.6, 0, 3.4, 2, 3.4, 0, 0, 0, 8]] },
  lamp: { n: 'Lamp post', z: 1.5, solid: 0, fr: 0.3, p: [['cyl', 0x2a2d33, 0, 1.5, 0, 0.25, 3, 0.25, 0, 0, 0, 6], ['octa', 0xffd36a, 0, 3.3, 0, 0.7, 0.9, 0.7, 0, 0, 0, 6]] },
  blank: { n: 'My object', z: 1.5, solid: 1, fr: 1, p: [['box', 0xb08a5a, 0, 0.5, 0, 1, 1, 1, 0, 0, 0, 6]] }
};
function comLoad() {
  try { var o = JSON.parse(localStorage.getItem(CO_LS) || '{}'); if (o && typeof o === 'object') coDefine(o); } catch (e) {}
  Object.keys(CUSTOM_OBJS).forEach(coRegister);
}
function comSaveLs() { try { localStorage.setItem(CO_LS, JSON.stringify(CUSTOM_OBJS)); } catch (e) {} }
function comPlaceMenu() {      // (re)build the "🧱 My objects" group at the top of the Place object dropdown
  if (!ME.place) return;
  var old = ME.place.querySelector('optgroup[data-co]'); if (old) old.remove();
  if (!CO_IDS.length) return;
  var g = document.createElement('optgroup'); g.label = '🧱 My objects'; g.setAttribute('data-co', '1');
  CO_IDS.forEach(function (k) { if (!CUSTOM_OBJS[k]) return; var o = document.createElement('option'); o.value = k; o.textContent = '🧱 ' + CUSTOM_OBJS[k].n; g.appendChild(o); });
  ME.place.insertBefore(g, ME.place.children[1] || null);
}
function comHex(n) { return '#' + ('000000' + (n | 0).toString(16)).slice(-6); }
function comClone(d) { return JSON.parse(JSON.stringify(d)); }
function comSlug(n) { var s = String(n || 'obj').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 24) || 'obj'; return s; }
function comOpen(id, tplKey) {
  if (COM.el) return;
  COM.cv = null; COM.grp = null; COM.id = id || ''; COM.def = comClone(id && CUSTOM_OBJS[id] ? CUSTOM_OBJS[id] : COM_TPL[tplKey || 'blank']); COM.sel = 0;
  var d = document.createElement('div'); COM.el = d;
  d.style.cssText = 'position:fixed;inset:0;z-index:230;background:#0b0d14;color:#fff;font:12px sans-serif;display:flex;flex-direction:column;overflow:auto;padding:6px;box-sizing:border-box;touch-action:pan-y';
  document.body.appendChild(d); comRender(); comPreviewStart();
}
function comClose() { cancelAnimationFrame(COM.raf); COM.raf = 0; try { if (COM.rend) { COM.rend.dispose(); COM.rend = null; } } catch (e) {} if (COM.el) COM.el.remove(); COM.el = null; COM.cv = null; COM.grp = null; ME.msg = ''; comPlaceMenu(); try { meUI(); meDraw(); } catch (e) {} }
function comMk(tag, css, text, parent) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; (parent || COM.el).appendChild(e); return e; }
var COM_B = 'padding:7px 10px;margin:2px;border-radius:7px;border:1px solid #556;background:#222a44;color:#fff;font-size:12px;font-weight:700';
var COM_I = 'padding:5px;background:#222a44;color:#fff;border:1px solid #556;border-radius:6px;font-size:13px;';
function comBtn(t, fn, par, bg) { var b = comMk('button', COM_B + (bg ? ';background:' + bg : ''), t, par); b.addEventListener('click', fn); return b; }
function comRender() {
  var d = COM.el, def = COM.def; if (!d) return; var keepScroll = d.scrollTop; d.innerHTML = '';
  var top = comMk('div', 'display:flex;align-items:center;flex-wrap:wrap', null);
  comMk('div', 'flex:1;font-size:15px;font-weight:800;color:#ffd54f', '🧱 Object maker (low poly)', top);
  comBtn('✕ Close', function () { comClose(); }, top, '#8a1a2a');
  /* edit existing objects: your saved ones (edit in place) + every built-in prop (opens an editable copy) */
  var ex = comMk('div', 'display:flex;flex-wrap:wrap;align-items:center;margin:2px 0'); comMk('span', 'color:#9fd8ff;margin-right:4px', 'Edit existing:', ex);
  var es = comMk('select', COM_I + 'max-width:62vw', null, ex), eo = document.createElement('option'); eo.value = ''; eo.textContent = '— choose an object to edit —'; es.appendChild(eo);
  if (CO_IDS.length) { var g1 = document.createElement('optgroup'); g1.label = '🧱 My objects (edit)'; CO_IDS.forEach(function (k) { if (!CUSTOM_OBJS[k]) return; var o = document.createElement('option'); o.value = 'my:' + k; o.textContent = CUSTOM_OBJS[k].n; g1.appendChild(o); }); es.appendChild(g1); }
  var g2 = document.createElement('optgroup'); g2.label = 'Built-in props (opens a copy you can change)'; comBuiltins().forEach(function (k) { var o = document.createElement('option'); o.value = 'bi:' + k; o.textContent = ((typeof ME_ICON !== 'undefined' && ME_ICON[k]) || '•') + ' ' + k; g2.appendChild(o); }); es.appendChild(g2);
  if (COM.id) es.value = 'my:' + COM.id;
  es.addEventListener('change', function () {
    var v = es.value; if (!v) return; var kind = v.slice(0, 2), key = v.slice(3);
    if (kind === 'my') { var el = COM.el; COM.el = null; cancelAnimationFrame(COM.raf); try { COM.rend && COM.rend.dispose(); } catch (e) {} COM.rend = null; el.remove(); COM.cv = null; comOpen(key); return; }
    var def = comImport(key); if (!def) { COM.msg = 'This built-in prop cannot be converted (it is animated or made of special parts).'; comRender(); return; }
    COM.def = def; COM.id = ''; COM.sel = 0; COM.msg = 'Opened a copy of "' + key + '". Change it, then 💾 Save object.'; comRender(); comPreviewRebuild();
  });
  var tp = comMk('div', 'display:flex;flex-wrap:wrap;align-items:center;margin:2px 0'); comMk('span', 'color:#9fd8ff;margin-right:4px', 'Start from:', tp);
  [['blank', 'Empty'], ['tree', 'Tree'], ['rock', 'Rock'], ['house', 'House'], ['tower', 'Tower'], ['lamp', 'Lamp']].forEach(function (t) { comBtn(t[1], function () { var nm = COM.def.n; COM.def = comClone(COM_TPL[t[0]]); COM.id = ''; COM.sel = 0; comRender(); comPreviewRebuild(); }, tp); });
  /* name / size */
  var r1 = comMk('div', 'display:flex;flex-wrap:wrap;align-items:center;margin:4px 0');
  comMk('span', null, 'Name ', r1); var ni = comMk('input', COM_I + 'width:140px', null, r1); ni.value = def.n; ni.maxLength = 24; ni.addEventListener('input', function () { def.n = ni.value; }); COM.nameIn = ni;
  comMk('span', 'margin-left:8px', 'Default size ', r1); var zi = comMk('input', COM_I + 'width:56px', null, r1); zi.type = 'number'; zi.step = '0.1'; zi.value = def.z; zi.addEventListener('change', function () { def.z = Math.max(0.3, +zi.value || 1.5); zi.value = def.z; });
  var r2 = comMk('div', 'display:flex;flex-wrap:wrap;align-items:center;margin:2px 0');
  var lb = comMk('label', 'margin-right:10px', null, r2), cb = comMk('input', null, null, lb); cb.type = 'checkbox'; cb.checked = !!def.solid; lb.appendChild(document.createTextNode(' Solid (players & mobs cannot walk through)')); cb.addEventListener('change', function () { def.solid = cb.checked ? 1 : 0; });
  comMk('span', null, 'Footprint radius ', r2); var fi = comMk('input', COM_I + 'width:56px', null, r2); fi.type = 'number'; fi.step = '0.1'; fi.value = def.fr; fi.addEventListener('change', function () { def.fr = Math.max(0.2, +fi.value || 1); fi.value = def.fr; });
  /* preview */
  var pv = comMk('div', 'position:relative;margin:4px 0;touch-action:none');
  if (!COM.cv) { COM.cv = document.createElement('canvas'); COM.cv.style.cssText = 'width:100%;height:210px;background:#1b2234;border-radius:8px;display:block'; comPreviewBind(COM.cv); } pv.appendChild(COM.cv);
  var zb = comMk('div', 'position:absolute;right:6px;top:6px', null, pv);
  comBtn('＋', function () { COM.dist = Math.max(2.5, COM.dist * 0.8); }, zb); comBtn('－', function () { COM.dist = Math.min(40, COM.dist * 1.25); }, zb);
  comMk('div', 'color:#7f93b8;font-size:11px', 'Drag the preview to turn it, pinch with two fingers to zoom. Grid squares = 1 unit.', d);
  /* parts */
  var pr = comMk('div', 'display:flex;flex-wrap:wrap;align-items:center;margin:4px 0'); comMk('span', 'font-weight:700;color:#9fe3a0;margin-right:4px', 'Parts', pr);
  def.p.forEach(function (p, i) { var b = comBtn((i + 1) + '', function () { COM.sel = i; comRender(); comPreviewRebuild(); }, pr, i === COM.sel ? '#2a8a4a' : null); b.style.minWidth = '34px'; b.style.borderLeft = '6px solid ' + comHex(p[1]); });
  comBtn('＋ Add', function () { if (def.p.length >= 60) return; var q = def.p[COM.sel]; def.p.push(q ? q.slice() : ['box', 0xb08a5a, 0, 0.5, 0, 1, 1, 1, 0, 0, 0, 6]); var n = def.p[def.p.length - 1]; if (q) n[2] = +(n[2] + 0.5).toFixed(2); COM.sel = def.p.length - 1; comRender(); comPreviewRebuild(); }, pr, '#1f7a3a');
  var p = def.p[COM.sel];
  if (p) {
    var box = comMk('div', 'background:#12162a;border:1px solid #334;border-radius:8px;padding:6px;margin:2px 0');
    var sr = comMk('div', 'display:flex;flex-wrap:wrap;align-items:center', null, box);
    comMk('span', 'font-weight:700', 'Part ' + (COM.sel + 1) + '  ', sr);
    var ss = comMk('select', COM_I, null, sr); CO_SHAPES.forEach(function (s) { var o = document.createElement('option'); o.value = s[0]; o.textContent = s[1]; ss.appendChild(o); }); ss.value = p[0]; ss.addEventListener('change', function () { p[0] = ss.value; comRender(); comPreviewRebuild(); });
    comMk('span', 'margin-left:8px', 'Color ', sr); var ci = comMk('input', 'width:48px;height:32px;padding:0;border:1px solid #556;background:none', null, sr); ci.type = 'color'; ci.value = comHex(p[1]); ci.addEventListener('input', function () { p[1] = parseInt(ci.value.slice(1), 16); comPreviewRebuild(); }); ci.addEventListener('change', function () { comRender(); });
    var eb = comMk('div', 'margin:4px 0', null, box); comBtn('✏ Edit points & edges', function () { comPointEditor(p); }, eb, '#7a5a1f');
    if (p[0] === 'ext') comMk('span', 'color:#9ab;margin-left:4px', 'Custom outline - Depth (D) = thickness', eb);
    var st = comMk('div', 'margin:4px 0;display:flex;align-items:center', null, box); comMk('span', null, 'Nudge step ', st);
    [0.1, 0.25, 0.5, 1].forEach(function (v) { comBtn(String(v), function () { COM.step = v; comRender(); }, st, COM.step === v ? '#2a4a9a' : null); });
    function num(label, idx, step, mn, mx) {
      var w = comMk('div', 'display:inline-flex;align-items:center;margin:2px 8px 2px 0', null, box); comMk('span', 'width:34px;color:#cfe', label, w);
      var inp;
      function set(v) { v = Math.max(mn, Math.min(mx, +(+v).toFixed(3))); p[idx] = v; inp.value = v; comPreviewRebuild(); }
      var m = comMk('button', COM_B + ';padding:5px 9px', '−', w); m.addEventListener('click', function () { set((+p[idx] || 0) - step); });
      inp = comMk('input', COM_I + 'width:54px;text-align:center', null, w); inp.type = 'number'; inp.step = 'any'; inp.value = +(+p[idx] || 0).toFixed(3); inp.addEventListener('change', function () { set(inp.value); });
      var q = comMk('button', COM_B + ';padding:5px 9px', '＋', w); q.addEventListener('click', function () { set((+p[idx] || 0) + step); });
    }
    comMk('div', 'color:#ffd54f;font-weight:700;margin-top:4px', 'Position (up = Y)', box); var S = COM.step;
    num('X', 2, S, -60, 60); num('Y', 3, S, -10, 80); num('Z', 4, S, -60, 60);
    comMk('div', 'color:#ffd54f;font-weight:700;margin-top:4px', 'Size', box);
    num('W', 5, S, 0.05, 80); num('H', 6, S, 0.05, 80); num('D', 7, S, 0.05, 80);
    comMk('div', 'color:#ffd54f;font-weight:700;margin-top:4px', 'Rotate (degrees)', box);
    num('X°', 8, 15, -360, 360); num('Y°', 9, 15, -360, 360); num('Z°', 10, 15, -360, 360);
    comMk('div', 'color:#ffd54f;font-weight:700;margin-top:4px', 'Low-poly detail', box);
    if (p[0] !== 'ext' && p[0] !== 'box' && p[0] !== 'pyr' && p[0] !== 'prism' && p[0] !== 'ico' && p[0] !== 'octa' && p[0] !== 'dodeca') num('Sides', 11, 1, 3, 12); if (p[0] === 'cyl') num('Top', 12, 0.1, 0, 1.5);
    if (p[0] === 'ext') { /* outline parts have no side count */ }
    var ar = comMk('div', 'margin-top:6px', null, box);
    comBtn('⧉ Duplicate', function () { if (def.p.length >= 60) return; var n = p.slice(); n[2] = +(n[2] + 0.6).toFixed(2); def.p.splice(COM.sel + 1, 0, n); COM.sel++; comRender(); comPreviewRebuild(); }, ar);
    comBtn('⇋ Mirror copy', function () { if (def.p.length >= 60) return; var n = p.slice(); n[2] = -n[2]; n[9] = -(n[9] || 0); n[10] = -(n[10] || 0); def.p.splice(COM.sel + 1, 0, n); COM.sel++; comRender(); comPreviewRebuild(); }, ar);
    comBtn('🗑 Delete part', function () { if (def.p.length <= 1) return; def.p.splice(COM.sel, 1); COM.sel = Math.max(0, COM.sel - 1); comRender(); comPreviewRebuild(); }, ar, '#8a1a2a');
  }
  var ab = comMk('div', 'margin:6px 0');
  comBtn('⤓ Put on ground', function () { var lo = 1e9; def.p.forEach(function (q) { lo = Math.min(lo, (q[3] || 0) - Math.abs(q[6] || 1) / 2); }); if (lo < 1e8) def.p.forEach(function (q) { q[3] = +(q[3] - lo).toFixed(3); }); comRender(); comPreviewRebuild(); }, ab);
  comBtn('↔ Centre', function () { var a = 1e9, b = -1e9, c = 1e9, e = -1e9; def.p.forEach(function (q) { a = Math.min(a, q[2]); b = Math.max(b, q[2]); c = Math.min(c, q[4]); e = Math.max(e, q[4]); }); var mx = (a + b) / 2, mz = (c + e) / 2; def.p.forEach(function (q) { q[2] = +(q[2] - mx).toFixed(3); q[4] = +(q[4] - mz).toFixed(3); }); comRender(); comPreviewRebuild(); }, ab);
  comBtn('💾 Save object', function () { comSave(); }, ab, '#1f7a3a');
  if (COM.id) comBtn('🗑 Delete object', function () { comDelete(); }, ab, '#8a1a2a');
  COM.msgEl = comMk('div', 'color:#9fe3a0;min-height:16px', COM.msg || '', d);
  comMk('div', 'color:#7f93b8;font-size:11px;margin-top:4px', 'After saving, pick it in "➕ Place object…" (group 🧱 My objects) and tap the map. It is stored in this browser and written into your map file when you tap 💾 Save code.', d);
  d.scrollTop = keepScroll;
}
function comSave() {
  var def = COM.def, nm = String(def.n || '').trim().slice(0, 24); if (!nm) { COM.msg = 'Give your object a name first.'; return comRender(); }
  var id = COM.id; if (!id) { var base = 'co_' + comSlug(nm), n = 1; id = base; while (CUSTOM_OBJS[id]) id = base + '_' + (++n); }
  var out = comClone(def); out.n = nm; out.t = Date.now(); CUSTOM_OBJS[id] = out; coRegister(id); comSaveLs(); COM.id = id;
  try { var hasIt = false; if (typeof meUI === 'function') meUI(); } catch (e) {}
  COM.msg = '✔ Saved "' + nm + '". Find it in ➕ Place object… → 🧱 My objects.'; comPlaceMenu(); comRender();
  if (typeof ME !== 'undefined') ME.msg = 'Saved object "' + nm + '" - pick it in ➕ Place object…';
}
function comDelete() {
  var id = COM.id; if (!id || !CUSTOM_OBJS[id]) return;
  if (!confirm('Delete "' + CUSTOM_OBJS[id].n + '"? Copies already placed on maps will turn into default trees.')) return;
  delete CUSTOM_OBJS[id]; CO_IDS = CO_IDS.filter(function (k) { return k !== id; }); delete ME_PREFAB[id]; delete ME_FOOT[id]; delete ME_KIND[id]; comSaveLs();
  COM.id = ''; COM.def = comClone(COM_TPL.blank); COM.sel = 0; COM.msg = 'Deleted.'; comPlaceMenu(); comRender(); comPreviewRebuild();
}
/* ---- 3D preview ---- */
function comPreviewStart() {
  try {
    var cv = COM.cv; COM.rend = new THREE.WebGLRenderer({ canvas: cv, antialias: true }); COM.rend.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    COM.scene = new THREE.Scene(); COM.scene.background = new THREE.Color(0x1b2234);
    COM.scene.add(new THREE.HemisphereLight(0xffffff, 0x556070, 0.9)); var dl = new THREE.DirectionalLight(0xffffff, 0.8); dl.position.set(5, 10, 6); COM.scene.add(dl);
    var gr = new THREE.GridHelper(20, 20, 0x5a6a8a, 0x2c364e); COM.scene.add(gr);
    COM.cam = new THREE.PerspectiveCamera(45, 2, 0.1, 200); COM.grp = new THREE.Group(); COM.scene.add(COM.grp); comPreviewRebuild();
    (function loop() { if (!COM.el) return; COM.raf = requestAnimationFrame(loop); comPreviewFrame(); })();
  } catch (e) { if (COM.cv) { COM.cv.style.display = 'none'; comMk('div', 'color:#ffb0b0', '(3D preview is not available on this device - you can still build the object.)', COM.cv.parentNode); } }
}
function comPreviewRebuild() {
  if (!COM.grp) { if (COM.el && !COM.rend && COM.cv) comPreviewStart(); return; }
  while (COM.grp.children.length) COM.grp.remove(COM.grp.children[0]);
  var ms = coBuild(COM.def, 1, COM.grp);
  var sel = ms[COM.sel]; if (sel && THREE.EdgesGeometry) { var ln = new THREE.LineSegments(new THREE.EdgesGeometry(sel.geometry), new THREE.LineBasicMaterial({ color: 0xffffff })); sel.add(ln); }
}
function comPreviewFrame() {
  var cv = COM.cv; if (!cv || !COM.rend) return; var w = cv.clientWidth || 300, h = cv.clientHeight || 210;
  if (cv.width !== Math.round(w * COM.rend.getPixelRatio()) || cv.height !== Math.round(h * COM.rend.getPixelRatio())) { COM.rend.setSize(w, h, false); COM.cam.aspect = w / h; COM.cam.updateProjectionMatrix(); }
  var cp = Math.cos(COM.pitch), dd = COM.dist; COM.cam.position.set(Math.sin(COM.yaw) * cp * dd, Math.sin(COM.pitch) * dd + 1.5, Math.cos(COM.yaw) * cp * dd); COM.cam.lookAt(0, 1.5, 0);
  COM.rend.render(COM.scene, COM.cam);
}
function comPreviewBind(cv) {
  var ptr = {}, pd = 0;
  function n() { return Object.keys(ptr).length; }
  cv.addEventListener('pointerdown', function (e) { ptr[e.pointerId] = [e.clientX, e.clientY]; try { cv.setPointerCapture(e.pointerId); } catch (x) {} if (n() === 2) { var k = Object.keys(ptr); pd = Math.hypot(ptr[k[0]][0] - ptr[k[1]][0], ptr[k[0]][1] - ptr[k[1]][1]) || 1; } });
  cv.addEventListener('pointermove', function (e) {
    var o = ptr[e.pointerId]; if (!o) return; e.preventDefault();
    if (n() >= 2) {        // two fingers: pinch = zoom in / out
      ptr[e.pointerId] = [e.clientX, e.clientY]; var k = Object.keys(ptr), d = Math.hypot(ptr[k[0]][0] - ptr[k[1]][0], ptr[k[0]][1] - ptr[k[1]][1]) || 1;
      if (pd > 0) COM.dist = Math.max(2.5, Math.min(60, COM.dist * pd / d)); pd = d; return;
    }
    COM.yaw -= (e.clientX - o[0]) * 0.01; COM.pitch = Math.max(0.05, Math.min(1.4, COM.pitch + (e.clientY - o[1]) * 0.01)); ptr[e.pointerId] = [e.clientX, e.clientY];
  });
  function up(e) { delete ptr[e.pointerId]; pd = 0; if (n() === 1) { var k = Object.keys(ptr)[0]; ptr[k] = ptr[k]; } }
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', function (e) { e.preventDefault(); COM.dist = Math.max(2.5, Math.min(60, COM.dist * (e.deltaY < 0 ? 0.88 : 1.14))); }, { passive: false });
}
/* ---- import a built-in prop as editable parts ---- */
var COM_BI_LIST = null;
function comBuiltins() {
  if (COM_BI_LIST) return COM_BI_LIST;
  var skip = /^(floor|fheight|pick|stairs2?|rstairs|wall|iwall|mob|portal|bplace|bfill|bbreak|btree|roadtile2?)$/, out = [], seen = {};
  if (typeof ME_KIND === 'undefined') return out;
  Object.keys(ME_KIND).forEach(function (k) { if (/^co_/.test(k) || skip.test(k) || seen[k]) return; seen[k] = 1; var ok = false; try { var d = comImport(k, true); ok = !!d; } catch (e) {} if (ok) out.push(k); });
  if (out.length) COM_BI_LIST = out; return out;
}
var COM_BI_CACHE = {};
function comImport(kind, probe) {
  if (COM_BI_CACHE[kind] !== undefined && probe) return COM_BI_CACHE[kind] ? true : null;
  var z = (ME_KIND[kind] && ME_KIND[kind][0]) || 1.5, g;
  try { g = meDecorMesh(kind, z, [kind, 0, 0, z]); } catch (e) { COM_BI_CACHE[kind] = null; return null; }
  var parts = [], D = 180 / Math.PI, bad = false, lo = 1e9, mx = 0;
  g.updateMatrixWorld(true);
  g.traverse(function (m) {
    if (m === g) return;
    if (m.isPoints || m.isSprite || m.isLine || m.isLineSegments) { bad = true; return; }
    if (!m.isMesh || !m.geometry) return;
    var ge = m.geometry, pr = ge.parameters || {}, t = ge.type, col = 0x9aa0aa; try { var mt = Array.isArray(m.material) ? m.material[0] : m.material; if (mt && mt.color) col = mt.color.getHex(); } catch (e) {}
    var mat = new THREE.Matrix4(), pos = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
    mat.copy(m.matrixWorld).decompose(pos, q, sc); var eu = new THREE.Euler().setFromQuaternion(q, 'YXZ');
    var sx = sc.x, sy = sc.y, sz = sc.z, part = null, seg;
    if (t === 'BoxGeometry' || t === 'BoxBufferGeometry') part = ['box', col, pos.x, pos.y, pos.z, (pr.width || 1) * sx, (pr.height || 1) * sy, (pr.depth || 1) * sz, 0, 0, 0, 6];
    else if (t === 'CylinderGeometry' || t === 'CylinderBufferGeometry') {
      var rt = pr.radiusTop == null ? 0.5 : pr.radiusTop, rb = pr.radiusBottom == null ? 0.5 : pr.radiusBottom, h = pr.height || 1; seg = Math.max(3, Math.min(12, pr.radialSegments || 8));
      if (rt === 0 && rb > 0) part = ['cone', col, pos.x, pos.y, pos.z, 2 * rb * sx, h * sy, 2 * rb * sz, 0, 0, 0, seg];
      else if (rb >= rt) part = ['cyl', col, pos.x, pos.y, pos.z, 2 * rb * sx, h * sy, 2 * rb * sz, 0, 0, 0, seg, rb > 0 ? +(rt / rb).toFixed(3) : 1];
      else part = ['cyl', col, pos.x, pos.y, pos.z, 2 * rt * sx, h * sy, 2 * rt * sz, 180, 0, 0, seg, +(rb / rt).toFixed(3)];
    }
    else if (t === 'ConeGeometry' || t === 'ConeBufferGeometry') part = ['cone', col, pos.x, pos.y, pos.z, 2 * (pr.radius || 0.5) * sx, (pr.height || 1) * sy, 2 * (pr.radius || 0.5) * sz, 0, 0, 0, Math.max(3, Math.min(12, pr.radialSegments || 8))];
    else if (t === 'SphereGeometry' || t === 'SphereBufferGeometry') part = ['sphere', col, pos.x, pos.y, pos.z, 2 * (pr.radius || 0.5) * sx, 2 * (pr.radius || 0.5) * sy, 2 * (pr.radius || 0.5) * sz, 0, 0, 0, Math.max(5, Math.min(10, pr.widthSegments || 8))];
    else if (t === 'DodecahedronGeometry' || t === 'DodecahedronBufferGeometry') part = ['dodeca', col, pos.x, pos.y, pos.z, 2 * (pr.radius || 0.5) * sx, 2 * (pr.radius || 0.5) * sy, 2 * (pr.radius || 0.5) * sz, 0, 0, 0, 6];
    else if (t === 'IcosahedronGeometry' || t === 'IcosahedronBufferGeometry') part = ['ico', col, pos.x, pos.y, pos.z, 2 * (pr.radius || 0.5) * sx, 2 * (pr.radius || 0.5) * sy, 2 * (pr.radius || 0.5) * sz, 0, 0, 0, 6];
    else if (t === 'OctahedronGeometry' || t === 'OctahedronBufferGeometry') part = ['octa', col, pos.x, pos.y, pos.z, 2 * (pr.radius || 0.5) * sx, 2 * (pr.radius || 0.5) * sy, 2 * (pr.radius || 0.5) * sz, 0, 0, 0, 6];
    if (!part) return;
    if (part[8] === 180) { part[8] = 180; } else { part[8] = +(eu.x * D).toFixed(1); }
    if (part[0] !== 'cyl' || part[8] !== 180) { part[9] = +(eu.y * D).toFixed(1); part[10] = +(eu.z * D).toFixed(1); } else { part[9] = +(eu.y * D).toFixed(1); part[10] = +(eu.z * D).toFixed(1); }
    for (var i = 2; i <= 7; i++) part[i] = +(+part[i]).toFixed(3);
    parts.push(part); lo = Math.min(lo, part[3] - part[6] / 2); mx = Math.max(mx, Math.abs(part[2]) + part[5] / 2, Math.abs(part[4]) + part[7] / 2);
  });
  if (bad && !parts.length) { COM_BI_CACHE[kind] = null; return null; }
  if (!parts.length || parts.length > 60) { COM_BI_CACHE[kind] = null; return null; }
  COM_BI_CACHE[kind] = true; if (probe) return true;
  return { n: kind.charAt(0).toUpperCase() + kind.slice(1) + ' copy', z: z, solid: 1, fr: +Math.max(0.4, Math.min(8, mx * 0.8)).toFixed(2), p: parts };
}
comLoad();
(function () {      // button in the editor's top bar
  var tries = 0;
  (function wait() {
    if (typeof ME !== 'undefined' && ME.place && ME.place.parentNode) {
      var b = document.createElement('button'); b.textContent = '🧱 Object maker'; b.style.cssText = 'padding:6px 9px;margin:2px;border-radius:7px;border:1px solid #556;background:#7a4a1a;color:#fff;font-size:12px;font-weight:700';
      b.addEventListener('click', function () { comOpen(); }); ME.place.parentNode.insertBefore(b, ME.place); comPlaceMenu(); return;
    }
    if (++tries < 300) setTimeout(wait, 100);
  })();
})();

/* ---- Edit points & edges: turn the selected part into a custom outline. FRONT view = corners (x,y); SIDE view = the other side: front / back depth of every corner;
   optional CENTRE point (front view: where it is, side view: how far it pushes out / in) so the faces rise to the middle - the faceted low-poly look. ---- */
function comPolyStart(p) {
  if (p[0] === 'ext' && Array.isArray(p[13]) && p[13].length >= 6) return;
  var s = p[0], pts;
  if (s === 'cone' || s === 'pyr') pts = [0, .5, .5, -.5, -.5, -.5];
  else if (s === 'octa') pts = [0, .5, .5, 0, 0, -.5, -.5, 0];
  else if (s === 'sphere' || s === 'ico' || s === 'dodeca') pts = [-.2, .5, .2, .5, .5, .2, .5, -.2, .2, -.5, -.2, -.5, -.5, -.2, -.5, .2];
  else if (s === 'cyl' && (p[12] == null ? 1 : p[12]) < 0.95) { var t = Math.max(0.05, (p[12] == null ? 1 : p[12])) * 0.5; pts = [-t, .5, t, .5, .5, -.5, -.5, -.5]; }
  else pts = [-.5, .5, .5, .5, .5, -.5, -.5, -.5];
  p[0] = 'ext'; p[13] = pts; p[14] = null; p[15] = null;
}
var COM_PTPL = { rect: [-.5, .5, .5, .5, .5, -.5, -.5, -.5], tri: [0, .5, .5, -.5, -.5, -.5], house: [0, .5, .5, .1, .5, -.5, -.5, -.5, -.5, .1], dia: [0, .5, .35, 0, 0, -.5, -.35, 0], arrow: [0, .5, .5, 0, .2, 0, .2, -.5, -.2, -.5, -.2, 0, -.5, 0], pent: [0, .5, .5, .1, .3, -.5, -.3, -.5, -.5, .1], trap: [-.25, .5, .25, .5, .5, -.5, -.5, -.5] };
function comPointEditor(p) {
  comPolyStart(p);
  var sh = comMk('div', 'position:fixed;left:0;right:0;bottom:0;z-index:240;background:#10142cf2;border-top:2px solid #556;padding:6px;box-sizing:border-box;max-height:58vh;overflow-y:auto;touch-action:pan-y');
  if (COM.el) COM.el.scrollTop = 0;
  var hd = comMk('div', 'display:flex;align-items:center', null, sh); comMk('div', 'flex:1;font-weight:800;color:#ffd54f;font-size:14px', '🔷 Points & edges - part ' + (COM.sel + 1), hd);
  var mode = 'move', view = 'front', mirror = false, snap = false, hist = [], sel = -1, drag = null, ZM = 1, PX = 0, PY = 0, ptrs = {}, pinch = null, W = 300, H = 200, C = null;
  var V = [], zs = Array.isArray(p[15]) ? p[15] : null, i;
  for (i = 0; i + 1 < p[13].length; i += 2) V.push([p[13][i], p[13][i + 1], zs && zs[i] != null ? zs[i] : 0.5, zs && zs[i + 1] != null ? zs[i + 1] : -0.5]);
  if (Array.isArray(p[14]) && p[14].length >= 4) C = p[14].slice(0, 4);
  var wrap = comMk('div', 'margin:4px 0;border-radius:8px;touch-action:none;background:#1b2234;width:100%', null, sh), cv = document.createElement('canvas'), ctx = cv.getContext('2d'); cv.style.cssText = 'display:block;width:100%;touch-action:none'; wrap.appendChild(cv);
  function size() { W = Math.max(200, window.innerWidth - 16); H = Math.floor(window.innerHeight * 0.3); cv.width = W; cv.height = H; cv.style.height = H + 'px'; }
  function sc() { return ZM * Math.min(W, H) / 1.5; }
  function toPx(x, y) { var k = sc(); return [W / 2 + PX + x * k, H / 2 + PY - y * k]; }
  function fromPx(x, y) { var k = sc(); return [(x - W / 2 - PX) / k, -(y - H / 2 - PY) / k]; }
  function isDef(v) { return Math.abs(v[2] - 0.5) < 1e-3 && Math.abs(v[3] + 0.5) < 1e-3; }
  function push() {
    p[13] = []; var any = false, z = [];
    V.forEach(function (v) { p[13].push(+Math.max(-1.5, Math.min(1.5, v[0])).toFixed(3), +Math.max(-1.5, Math.min(1.5, v[1])).toFixed(3)); z.push(+v[2].toFixed(3), +v[3].toFixed(3)); if (!isDef(v)) any = true; });
    p[15] = any ? z : null; p[14] = C ? C.map(function (q) { return +(+q).toFixed(3); }) : null; comPreviewRebuild();
  }
  function snapV(v) { return snap ? [Math.round(v[0] * 20) / 20, Math.round(v[1] * 20) / 20] : v; }
  function snapZ(z) { return snap ? Math.round(z * 20) / 20 : z; }
  function partner(i) { var v = V[i], best = -1, bd = 0.02; for (var j = 0; j < V.length; j++) { if (j === i) continue; var d = Math.abs(V[j][0] + v[0]) + Math.abs(V[j][1] - v[1]); if (d < bd) { bd = d; best = j; } } return best; }
  function onAxis(i) { return Math.abs(V[i][0]) < 0.012; }
  function setXY(k, nv) { V[k][0] = nv[0]; V[k][1] = nv[1]; }
  function dotsSide() {       // [{k: corner index or -1 for the centre, f: front?, x: px, y: px}]
    var o = []; V.forEach(function (v, k) { var a = toPx(v[2], v[1]), b = toPx(v[3], v[1]); o.push({ k: k, f: 1, x: a[0], y: a[1] }); o.push({ k: k, f: 0, x: b[0], y: b[1] }); });
    if (C) { var a2 = toPx(C[2], C[1]), b2 = toPx(C[3], C[1]); o.push({ k: -1, f: 1, x: a2[0], y: a2[1] }); o.push({ k: -1, f: 0, x: b2[0], y: b2[1] }); } return o;
  }
  function draw() {
    ctx.clearRect(0, 0, W, H); ctx.lineWidth = 1; ctx.strokeStyle = '#ffffff33'; var c = W / 2 + PX, c2 = H / 2 + PY; ctx.beginPath(); ctx.moveTo(c, 0); ctx.lineTo(c, H); ctx.moveTo(0, c2); ctx.lineTo(W, c2); ctx.stroke();
    var a = toPx(-.5, .5), b = toPx(.5, -.5); ctx.setLineDash([4, 4]); ctx.strokeStyle = '#ffffff55'; ctx.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); ctx.setLineDash([]);
    ctx.fillStyle = '#ffffffaa'; ctx.font = '11px sans-serif';
    if (view === 'side') {
      ctx.fillText('SIDE VIEW  (left = back, right = front, up = top)', 6, 14);
      ctx.lineWidth = 2; V.forEach(function (v) { var f = toPx(v[2], v[1]), bb = toPx(v[3], v[1]); ctx.strokeStyle = '#ffd54f88'; ctx.beginPath(); ctx.moveTo(f[0], f[1]); ctx.lineTo(bb[0], bb[1]); ctx.stroke(); });
      ctx.beginPath(); V.forEach(function (v, k) { var q = toPx(v[2], v[1]); if (!k) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]); }); ctx.closePath(); ctx.strokeStyle = '#ff6a6a88'; ctx.stroke();
      ctx.beginPath(); V.forEach(function (v, k) { var q = toPx(v[3], v[1]); if (!k) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]); }); ctx.closePath(); ctx.strokeStyle = '#6a9aff88'; ctx.stroke();
      if (C) { var cf = toPx(C[2], C[1]), cb = toPx(C[3], C[1]); ctx.strokeStyle = '#ffa53a'; ctx.beginPath(); ctx.moveTo(cf[0], cf[1]); ctx.lineTo(cb[0], cb[1]); ctx.stroke(); }
      dotsSide().forEach(function (d) { var on = sel === d.k + ':' + d.f; ctx.beginPath(); ctx.arc(d.x, d.y, on ? 8 : 6, 0, 6.3); ctx.fillStyle = d.k < 0 ? (d.f ? '#ffa53a' : '#ff7a1a') : (d.f ? '#ff5a5a' : '#5a8aff'); ctx.fill(); ctx.strokeStyle = on ? '#fff' : '#000'; ctx.lineWidth = 1.5; ctx.stroke(); });
      return;
    }
    ctx.fillText('FRONT VIEW', 6, 14);
    if (mirror) { ctx.strokeStyle = '#4cff7a99'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(c, 0); ctx.lineTo(c, H); ctx.stroke(); }
    ctx.beginPath(); V.forEach(function (v, k) { var q = toPx(v[0], v[1]); if (!k) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]); }); ctx.closePath(); ctx.fillStyle = comHex(p[1]) + '99'; ctx.fill(); ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.stroke();
    if (C) { var cc = toPx(C[0], C[1]); ctx.strokeStyle = '#ffa53a77'; ctx.lineWidth = 1; V.forEach(function (v) { var q = toPx(v[0], v[1]); ctx.beginPath(); ctx.moveTo(cc[0], cc[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }); }
    V.forEach(function (v, k) { var q = toPx(v[0], v[1]); ctx.beginPath(); ctx.arc(q[0], q[1], k === sel ? 8 : 6, 0, 6.3); ctx.fillStyle = k === sel ? '#ff5a5a' : (mode === 'del' ? '#ff9a9a' : '#fff'); ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5; ctx.stroke(); });
    if (C) { var q2 = toPx(C[0], C[1]); ctx.beginPath(); ctx.arc(q2[0], q2[1], sel === 'c' ? 9 : 7, 0, 6.3); ctx.fillStyle = '#ffa53a'; ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5; ctx.stroke(); }
    if (mode === 'add') V.forEach(function (v, k) { var A = toPx(v[0], v[1]), B = toPx(V[(k + 1) % V.length][0], V[(k + 1) % V.length][1]); ctx.beginPath(); ctx.arc((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, 4, 0, 6.3); ctx.fillStyle = '#4cff7a'; ctx.fill(); });
  }
  function pt(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
  function hitV(q) { var bi = -1, bd = 20; V.forEach(function (v, k) { var a = toPx(v[0], v[1]), d = Math.hypot(a[0] - q[0], a[1] - q[1]); if (d < bd) { bd = d; bi = k; } }); return bi; }
  function hitC(q) { if (!C) return false; var a = toPx(C[0], C[1]); return Math.hypot(a[0] - q[0], a[1] - q[1]) < 22; }
  function hitE(q) { var bi = -1, bd = 16, bt = 0; V.forEach(function (v, k) { var A = toPx(v[0], v[1]), B = toPx(V[(k + 1) % V.length][0], V[(k + 1) % V.length][1]), dx = B[0] - A[0], dy = B[1] - A[1], L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((q[0] - A[0]) * dx + (q[1] - A[1]) * dy) / L2)), d = Math.hypot(A[0] + dx * t - q[0], A[1] + dy * t - q[1]); if (d < bd) { bd = d; bi = k; bt = t; } }); return bi < 0 ? null : { i: bi, t: bt }; }
  function snapshot() { hist.push({ V: V.map(function (v) { return v.slice(); }), C: C ? C.slice() : null }); if (hist.length > 40) hist.shift(); }
  cv.addEventListener('pointerdown', function (e) {
    e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} var q = pt(e); drag = null; ptrs[e.pointerId] = q;
    if (Object.keys(ptrs).length === 2) { var ks = Object.keys(ptrs), a0 = ptrs[ks[0]], b0 = ptrs[ks[1]]; pinch = { d: Math.hypot(a0[0] - b0[0], a0[1] - b0[1]) || 1, z: ZM, mx: (a0[0] + b0[0]) / 2, my: (a0[1] + b0[1]) / 2, px: PX, py: PY }; return; }
    if (pinch) return;
    if (view === 'side') {
      var best = null, bd = 22; dotsSide().forEach(function (d) { var dd = Math.hypot(d.x - q[0], d.y - q[1]); if (dd < bd) { bd = dd; best = d; } });
      if (best) { snapshot(); sel = best.k + ':' + best.f; drag = { side: best }; draw(); } else drag = { pan: true, p0: q, px: PX, py: PY }; return;
    }
    if (hitC(q) && mode === 'move') { snapshot(); sel = 'c'; drag = { c: 1 }; draw(); return; }
    if (mode === 'del') { var d = hitV(q); if (d >= 0) { if (V.length <= 3) { ginfo('A shape needs at least 3 corners.'); return; } snapshot(); var pr = mirror ? partner(d) : -1, rm = [d]; if (pr >= 0) rm.push(pr); rm.sort(function (a, b) { return b - a; }).forEach(function (k) { if (V.length > 3) V.splice(k, 1); }); sel = -1; push(); draw(); } else drag = { pan: true, p0: q, px: PX, py: PY }; return; }
    if (mode === 'add') {
      var he = hitE(q); if (!he) { drag = { pan: true, p0: q, px: PX, py: PY }; return; } snapshot();
      var A = V[he.i], B = V[(he.i + 1) % V.length], nv = snapV([A[0] + (B[0] - A[0]) * he.t, A[1] + (B[1] - A[1]) * he.t]); V.splice(he.i + 1, 0, [nv[0], nv[1], A[2] + (B[2] - A[2]) * he.t, A[3] + (B[3] - A[3]) * he.t]); var ni = he.i + 1; sel = ni; drag = { v: ni, pr: -1 }; push(); draw(); return;
    }
    var hv = hitV(q); if (hv >= 0) { snapshot(); sel = hv; drag = { v: hv, pr: mirror ? partner(hv) : -1, ax: mirror && onAxis(hv) }; draw(); return; }
    var he2 = hitE(q);
    if (he2) { snapshot(); var i1 = he2.i, i2 = (he2.i + 1) % V.length; drag = { edge: [i1, i2], p0: fromPx(q[0], q[1]), o1: V[i1].slice(), o2: V[i2].slice() }; if (mirror) { var m1 = partner(i1), m2 = partner(i2); if (m1 >= 0 && m2 >= 0 && m1 !== i1) drag.m = [m1, m2]; else { drag.ax1 = onAxis(i1); drag.ax2 = onAxis(i2); } } sel = -1; draw(); }
    else drag = { pan: true, p0: q, px: PX, py: PY };
  });
  cv.addEventListener('pointermove', function (e) {
    if (ptrs[e.pointerId]) ptrs[e.pointerId] = pt(e);
    if (pinch) { var ks = Object.keys(ptrs); if (ks.length >= 2) { e.preventDefault(); var a1 = ptrs[ks[0]], b1 = ptrs[ks[1]], d1 = Math.hypot(a1[0] - b1[0], a1[1] - b1[1]) || 1, mx = (a1[0] + b1[0]) / 2, my = (a1[1] + b1[1]) / 2, z = Math.max(0.4, Math.min(12, pinch.z * d1 / pinch.d)), f = z / pinch.z; PX = mx - W / 2 - (pinch.mx - W / 2 - pinch.px) * f; PY = my - H / 2 - (pinch.my - H / 2 - pinch.py) * f; ZM = z; draw(); } return; }
    if (!drag) return; e.preventDefault(); var q = pt(e), w = fromPx(q[0], q[1]);
    if (drag.pan) { PX = drag.px + q[0] - drag.p0[0]; PY = drag.py + q[1] - drag.p0[1]; draw(); return; }
    if (drag.side) {
      var dd = drag.side, z = Math.max(-1.5, Math.min(1.5, snapZ(w[0]))), y = snap ? Math.round(w[1] * 20) / 20 : w[1];
      if (dd.k < 0) { C[dd.f ? 2 : 3] = z; C[1] = y; } else { var pr2 = mirror ? partner(dd.k) : -1; V[dd.k][dd.f ? 2 : 3] = z; V[dd.k][1] = y; if (pr2 >= 0) { V[pr2][dd.f ? 2 : 3] = z; V[pr2][1] = y; } }
    }
    else if (drag.c) { var nc = snapV(w); C[0] = nc[0]; C[1] = nc[1]; }
    else if (drag.v != null) { var nv = snapV(w); if (drag.ax) nv[0] = 0; setXY(drag.v, nv); if (drag.pr >= 0 && drag.pr !== drag.v) setXY(drag.pr, [-nv[0], nv[1]]); }
    else if (drag.edge) { var dx = w[0] - drag.p0[0], dy = w[1] - drag.p0[1], n1 = snapV([drag.o1[0] + dx, drag.o1[1] + dy]), n2 = snapV([drag.o2[0] + dx, drag.o2[1] + dy]); if (drag.ax1) n1[0] = 0; if (drag.ax2) n2[0] = 0; setXY(drag.edge[0], n1); setXY(drag.edge[1], n2); if (drag.m) { setXY(drag.m[0], [-n1[0], n1[1]]); setXY(drag.m[1], [-n2[0], n2[1]]); } }
    push(); draw();
  });
  function up(e) { drag = null; delete ptrs[e.pointerId]; if (Object.keys(ptrs).length < 2) pinch = null; } cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', function (e) { e.preventDefault(); var q = pt(e), z = Math.max(0.4, Math.min(12, ZM * (e.deltaY < 0 ? 1.15 : 1 / 1.15))), f = z / ZM; PX = q[0] - W / 2 - (q[0] - W / 2 - PX) * f; PY = q[1] - H / 2 - (q[1] - H / 2 - PY) * f; ZM = z; draw(); }, { passive: false });
  var info = comMk('div', 'color:#9ab;margin:2px 0', null, sh);
  function ginfo(t) { info.textContent = t; }
  var vb = {}, vw = comMk('div', null, null, sh);
  [['front', '◧ Front view'], ['side', '◨ Other side (depth)']].forEach(function (m) { vb[m[0]] = comBtn(m[1], function () { view = m[0]; sel = -1; modeBtns(); }, vw); });
  var cbn = comBtn('◎ Centre point', function () {
    snapshot(); if (C) C = null; else { var sx = 0, sy = 0; V.forEach(function (v) { sx += v[0]; sy += v[1]; }); C = [+(sx / V.length).toFixed(3), +(sy / V.length).toFixed(3), 0.8, -0.8]; view = 'side'; }
    push(); modeBtns();
  }, vw);
  var mb = {}, tools = comMk('div', null, null, sh);
  function modeBtns() {
    info.textContent = view === 'side' ? 'OTHER SIDE: red dots = front depth of each corner, blue = back depth. Drag a dot left/right to push it out/in (up/down moves the corner height). Orange = the CENTRE point: drag it to make the middle bulge or dent.' :
      mode === 'move' ? 'MOVE: drag a white corner. Drag an edge to stretch it. Orange dot = centre point (use ◎ Centre point to add one). Drag empty space to pan, pinch to zoom.' : mode === 'add' ? 'ADD: tap an edge (green dot) to put a new corner there, then drag it into place.' : 'DELETE: tap a corner to remove it.';
    Object.keys(mb).forEach(function (k) { mb[k].style.background = k === mode && view === 'front' ? '#7a5a1f' : '#222a44'; mb[k].style.opacity = view === 'front' ? 1 : 0.45; });
    Object.keys(vb).forEach(function (k) { vb[k].style.background = k === view ? '#2a4a9a' : '#222a44'; });
    cbn.style.background = C ? '#7a5a1f' : '#222a44'; mi.style.background = mirror ? '#1f7a3a' : '#222a44'; sn.style.background = snap ? '#1f7a3a' : '#222a44'; draw();
  }
  [['move', '✋ Move'], ['add', '➕ Add corner'], ['del', '🗑 Delete corner']].forEach(function (m) { mb[m[0]] = comBtn(m[1], function () { if (view !== 'front') return; mode = m[0]; modeBtns(); }, tools); });
  var t2 = comMk('div', null, null, sh);
  var mi = comBtn('⇋ Mirror', function () { mirror = !mirror; modeBtns(); }, t2), sn = comBtn('▦ Snap', function () { snap = !snap; modeBtns(); }, t2);
  comBtn('↶ Undo', function () { var h = hist.pop(); if (h) { V = h.V; C = h.C; sel = -1; push(); draw(); } }, t2);
  comBtn('🔍＋', function () { ZM = Math.min(12, ZM * 1.4); draw(); }, t2); comBtn('🔍－', function () { ZM = Math.max(0.4, ZM / 1.4); draw(); }, t2); comBtn('⤢ Fit', function () { ZM = 1; PX = PY = 0; draw(); }, t2);
  var t3 = comMk('div', null, null, sh); comMk('span', 'color:#bcd;margin-right:4px', 'Start from:', t3);
  [['rect', '▭ Block'], ['tri', '▲ Triangle'], ['trap', '⏢ Trapezoid'], ['house', '⌂ House'], ['pent', '⬟ Pentagon'], ['dia', '◆ Gem'], ['arrow', '⬆ Arrow']].forEach(function (t) { comBtn(t[1], function () { snapshot(); V = []; var a = COM_PTPL[t[0]]; for (var k = 0; k + 1 < a.length; k += 2) V.push([a[k], a[k + 1], 0.5, -0.5]); C = null; sel = -1; push(); modeBtns(); }, t3); });
  var bt = comMk('div', 'margin-top:4px', null, sh);
  comBtn('✔ Done', function () { sh.remove(); comRender(); comPreviewRebuild(); }, bt, '#1f7a3a');
  size(); modeBtns(); push();
}
