/* item_editor_img.js - Item Editor helpers: add a picture (any size, transparent background supported), draw your own picture, create a NEW costume item.
   Pictures are shrunk to max 96 px and stored inside the item as a small PNG data URL, so they travel with "Save code". */
var IEI_MAX = 96;
function ieiModal(title) {
  var d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:500;background:#000c;display:flex;align-items:center;justify-content:center;pointer-events:auto;overflow-y:auto;padding:8px';
  var b = document.createElement('div'); b.style.cssText = 'width:min(94vw,420px);max-height:94vh;overflow-y:auto;background:#161b2e;border:1px solid #556;border-radius:10px;padding:10px;color:#fff;font:12px sans-serif;display:flex;flex-direction:column;gap:6px';
  var h = document.createElement('div'); h.style.cssText = 'font-weight:700;font-size:14px'; h.textContent = title; b.appendChild(h); d.appendChild(b); document.body.appendChild(d);
  return { d: d, b: b, close: function () { if (d.parentNode) d.parentNode.removeChild(d); } };
}
function ieiBtn(parent, label, fn, bg) { var x = document.createElement('button'); x.textContent = label; x.style.cssText = 'padding:8px 12px;margin:2px;border-radius:7px;border:1px solid #556;background:' + (bg || '#222a44') + ';color:#fff;font-weight:700;font-size:12px'; x.addEventListener('click', fn); parent.appendChild(x); return x; }
function ieiRow(parent, label, input) { var r = document.createElement('div'); r.style.cssText = 'display:flex;align-items:center;gap:6px'; var s = document.createElement('span'); s.style.cssText = 'width:96px;flex:none;color:#bcd'; s.textContent = label; r.appendChild(s); r.appendChild(input); parent.appendChild(r); return r; }
var IEI_CHECK = 'background-image:linear-gradient(45deg,#556 25%,transparent 25%),linear-gradient(-45deg,#556 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#556 75%),linear-gradient(-45deg,transparent 75%,#556 75%);background-size:16px 16px;background-position:0 0,0 8px,8px -8px,-8px 0;background-color:#3a4060';
/* crop transparent borders, return {url, ar} (ar = height / width) */
function ieiFinish(cv) {
  var w = cv.width, h = cv.height, ctx = cv.getContext('2d'), px = ctx.getImageData(0, 0, w, h).data, x0 = w, y0 = h, x1 = -1, y1 = -1, x, y;
  for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 12) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return null;
  var cw = x1 - x0 + 1, ch = y1 - y0 + 1, o = document.createElement('canvas'); o.width = cw; o.height = ch; o.getContext('2d').drawImage(cv, x0, y0, cw, ch, 0, 0, cw, ch);
  return { url: o.toDataURL('image/png'), ar: ch / cw };
}
/* make the background transparent: flood-fill from the border over pixels close to the corner colour */
function ieiKeyOut(cv, tol) {
  var w = cv.width, h = cv.height, ctx = cv.getContext('2d'), im = ctx.getImageData(0, 0, w, h), d = im.data, i;
  var r0 = d[0], g0 = d[1], b0 = d[2], seen = new Uint8Array(w * h), st = [], x, y;
  function near(p) { return d[p * 4 + 3] < 12 || Math.abs(d[p * 4] - r0) + Math.abs(d[p * 4 + 1] - g0) + Math.abs(d[p * 4 + 2] - b0) <= tol; }
  for (x = 0; x < w; x++) { st.push(x, (h - 1) * w + x); } for (y = 0; y < h; y++) { st.push(y * w, y * w + w - 1); }
  while (st.length) {
    var p = st.pop(); if (p < 0 || p >= w * h || seen[p]) continue; seen[p] = 1; if (!near(p)) continue;
    d[p * 4 + 3] = 0; var px = p % w; if (px > 0) st.push(p - 1); if (px < w - 1) st.push(p + 1); st.push(p - w, p + w);
  }
  ctx.putImageData(im, 0, 0);
}
function ieiFromFile(file, onImg) {
  var rd = new FileReader(); rd.onload = function () { var im = new Image(); im.onload = function () { onImg(im); }; im.onerror = function () { alert('Could not read this picture.'); }; im.src = rd.result; }; rd.readAsDataURL(file);
}
/* picture dialog: preview on a checkerboard, optional background removal, then add */
function ieiImageDialog(im, onAdd) {
  var m = ieiModal('Add picture'), k = Math.min(1, IEI_MAX / Math.max(im.width, im.height)), cw = Math.max(1, Math.round(im.width * k)), ch = Math.max(1, Math.round(im.height * k));
  var pv = document.createElement('canvas'), wrap = document.createElement('div'); wrap.style.cssText = 'text-align:center;padding:6px;border-radius:8px;' + IEI_CHECK; pv.style.cssText = 'max-width:100%;max-height:34vh;image-rendering:auto'; wrap.appendChild(pv); m.b.appendChild(wrap);
  var cb = document.createElement('input'); cb.type = 'checkbox'; ieiRow(m.b, 'Remove background', cb);
  var tl = document.createElement('input'); tl.type = 'range'; tl.min = 10; tl.max = 240; tl.value = 60; tl.style.flex = '1'; ieiRow(m.b, 'Strength', tl);
  var note = document.createElement('div'); note.style.cssText = 'color:#9ab'; note.textContent = 'PNG pictures keep their own transparent background. For a JPG / photo, tick "Remove background": the colour in the top-left corner is made see-through (raise Strength if some of it remains).'; m.b.appendChild(note);
  function draw() {
    pv.width = cw; pv.height = ch; var c = pv.getContext('2d'); c.clearRect(0, 0, cw, ch); c.drawImage(im, 0, 0, cw, ch);
    if (cb.checked) ieiKeyOut(pv, +tl.value);
  }
  cb.addEventListener('change', draw); tl.addEventListener('input', function () { if (cb.checked) draw(); }); draw();
  var row = document.createElement('div'); m.b.appendChild(row);
  ieiBtn(row, 'Add to item', function () { var r = ieiFinish(pv); if (!r) { alert('The picture is empty (everything was removed).'); return; } m.close(); onAdd(r); }, '#1f7a3a'); ieiBtn(row, 'Cancel', m.close);
}
function ieiPickImage(onAdd) {
  var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.style.display = 'none'; document.body.appendChild(inp);
  inp.addEventListener('change', function () { var f = inp.files && inp.files[0]; if (f) ieiFromFile(f, function (im) { ieiImageDialog(im, onAdd); }); setTimeout(function () { if (inp.parentNode) inp.parentNode.removeChild(inp); }, 500); });
  inp.click();
}
/* drawing pad (transparent canvas) */
function ieiDrawDialog(onAdd, initUrl) {
  var m = ieiModal(initUrl ? 'Edit the drawing' : 'Draw a picture'), N = IEI_MAX, SZ = Math.min(300, Math.floor(window.innerWidth * 0.8));
  var wrap = document.createElement('div'); wrap.style.cssText = 'width:' + SZ + 'px;height:' + SZ + 'px;margin:0 auto;border-radius:8px;touch-action:none;' + IEI_CHECK; m.b.appendChild(wrap);
  var cv = document.createElement('canvas'); cv.width = cv.height = N; cv.style.cssText = 'width:100%;height:100%;touch-action:none;image-rendering:pixelated;cursor:crosshair'; wrap.appendChild(cv);
  var ctx = cv.getContext('2d'), col = document.createElement('input'), sz = document.createElement('input'), er = false, hist = [], pen = null;
  if (initUrl) { var im0 = new Image(); im0.onload = function () { var k0 = Math.min((N - 4) / im0.width, (N - 4) / im0.height), w0 = im0.width * k0, h0 = im0.height * k0; ctx.drawImage(im0, (N - w0) / 2, (N - h0) / 2, w0, h0); }; im0.src = initUrl; }
  col.type = 'color'; col.value = '#ff3a3a'; col.style.cssText = 'width:56px;height:30px'; ieiRow(m.b, 'Colour', col);
  sz.type = 'range'; sz.min = 1; sz.max = 14; sz.value = 4; sz.style.flex = '1'; ieiRow(m.b, 'Brush size', sz);
  var tools = document.createElement('div'); m.b.appendChild(tools);
  var eb = ieiBtn(tools, '✏ Pen', function () { er = !er; eb.textContent = er ? '🧽 Eraser' : '✏ Pen'; eb.style.background = er ? '#7a3a1f' : '#222a44'; });
  ieiBtn(tools, '↶ Undo', function () { var h = hist.pop(); if (h) ctx.putImageData(h, 0, 0); });
  ieiBtn(tools, '🗑 Clear', function () { hist.push(ctx.getImageData(0, 0, N, N)); ctx.clearRect(0, 0, N, N); });
  var sw = document.createElement('div'); sw.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px'; ['#ff3a3a', '#ff9a1f', '#ffd54f', '#4cff7a', '#33d6ff', '#3a6bff', '#b04aff', '#ff6ad5', '#ffffff', '#9aa0aa', '#000000', '#8a5a2b'].forEach(function (c) { var s = document.createElement('button'); s.style.cssText = 'width:26px;height:26px;border-radius:6px;border:1px solid #fff8;background:' + c; s.addEventListener('click', function () { col.value = c; if (er) eb.click(); }); sw.appendChild(s); }); m.b.appendChild(sw);
  function pt(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * N, (e.clientY - r.top) / r.height * N]; }
  function stroke(a, b) {
    ctx.globalCompositeOperation = er ? 'destination-out' : 'source-over'; ctx.strokeStyle = ctx.fillStyle = col.value; ctx.lineWidth = +sz.value; ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.beginPath(); ctx.arc(b[0], b[1], +sz.value / 2, 0, 6.3); ctx.fill();
  }
  cv.addEventListener('pointerdown', function (e) { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} hist.push(ctx.getImageData(0, 0, N, N)); if (hist.length > 15) hist.shift(); pen = pt(e); stroke(pen, pen); });
  cv.addEventListener('pointermove', function (e) { if (!pen) return; e.preventDefault(); var p = pt(e); stroke(pen, p); pen = p; });
  function up() { pen = null; } cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  var row = document.createElement('div'); m.b.appendChild(row);
  ieiBtn(row, initUrl ? 'Save drawing' : 'Add to item', function () { var r = ieiFinish(cv); if (!r) { alert('Draw something first.'); return; } m.close(); onAdd(r); }, '#1f7a3a'); ieiBtn(row, 'Cancel', m.close);
}

/* ---------- OUTLINE DRAWING: draw a silhouette (freehand or point by point), optionally smoothed into curves; it becomes a solid 3D shape (p.s = 'ext') ---------- */
function ieiDP(pts, eps) {            // Douglas-Peucker on an open polyline
  if (pts.length < 3) return pts.slice();
  var a = pts[0], b = pts[pts.length - 1], dm = 0, di = 0, i, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy) || 1e-6;
  for (i = 1; i < pts.length - 1; i++) { var d = Math.abs((pts[i][0] - a[0]) * dy - (pts[i][1] - a[1]) * dx) / L; if (d > dm) { dm = d; di = i; } }
  if (dm <= eps) return [a, b];
  var l = ieiDP(pts.slice(0, di + 1), eps), r = ieiDP(pts.slice(di), eps); return l.slice(0, -1).concat(r);
}
function ieiChaikin(pts, n) {          // closed polygon -> rounded polygon
  for (var it = 0; it < n; it++) { var o = []; for (var i = 0; i < pts.length; i++) { var a = pts[i], b = pts[(i + 1) % pts.length]; o.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } pts = o; }
  return pts;
}
/* raw canvas points -> {pt: flat array in -0.5..0.5 (y up), ar} or null */
function ieiOutlinePack(raw, smooth) {
  var pts = [], i; for (i = 0; i < raw.length; i++) { var l = pts[pts.length - 1]; if (!l || Math.abs(l[0] - raw[i][0]) + Math.abs(l[1] - raw[i][1]) > 1.5) pts.push(raw[i]); }
  if (pts.length > 2) { var f = pts[0], e = pts[pts.length - 1]; if (Math.abs(f[0] - e[0]) + Math.abs(f[1] - e[1]) < 3) pts.pop(); }
  if (pts.length < 3) return null;
  if (smooth) { pts = ieiChaikin(pts, pts.length > 40 ? 1 : 2); }
  var fi = 0, fd = -1; pts.forEach(function (q, k) { var d = Math.abs(q[0] - pts[0][0]) + Math.abs(q[1] - pts[0][1]); if (d > fd) { fd = d; fi = k; } });
  var eps = 0.6, out = pts; while (true) { var A = ieiDP(pts.slice(0, fi + 1), eps), Z = ieiDP(pts.slice(fi).concat([pts[0]]), eps); out = A.slice(0, -1).concat(Z.slice(0, -1)); if (out.length <= 56 || eps > 40) break; eps *= 1.4; }
  if (out.length < 3) return null;
  var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; out.forEach(function (q) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); });
  var w = x1 - x0, h = y1 - y0; if (w < 3 || h < 3) return null;
  var flat = []; out.forEach(function (q) { flat.push(+((q[0] - x0) / w - 0.5).toFixed(3), +(0.5 - (q[1] - y0) / h).toFixed(3)); });
  return { pt: flat, ar: +(h / w).toFixed(3) };
}
function ieiOutlineDialog(onDone, init) {
  var m = ieiModal(init ? 'Redraw the outline' : 'Draw a shape outline'), SZ = Math.min(300, Math.floor(window.innerWidth * 0.8)), mode = 'free', raw = [], hist = [], drawing = false, smooth = true;
  var note = document.createElement('div'); note.style.cssText = 'color:#9ab'; note.textContent = 'Draw the outline of the shape (front view). It is closed automatically and becomes a solid you can thicken, colour and bend in the item.'; m.b.appendChild(note);
  var wrap = document.createElement('div'); wrap.style.cssText = 'width:' + SZ + 'px;height:' + SZ + 'px;margin:0 auto;border-radius:8px;touch-action:none;' + IEI_CHECK; m.b.appendChild(wrap);
  var cv = document.createElement('canvas'); cv.width = cv.height = SZ; cv.style.cssText = 'width:100%;height:100%;touch-action:none;cursor:crosshair'; wrap.appendChild(cv);
  var ctx = cv.getContext('2d');
  if (init && init.pt) { var ar = init.ar || 1, bw = ar > 1 ? SZ * 0.8 / ar : SZ * 0.8, bh = ar > 1 ? SZ * 0.8 : SZ * 0.8 * ar; for (var i = 0; i + 1 < init.pt.length; i += 2) raw.push([SZ / 2 + init.pt[i] * bw, SZ / 2 - init.pt[i + 1] * bh]); }
  function pk() { return ieiOutlinePack(raw, smooth); }
  function redraw() {
    ctx.clearRect(0, 0, SZ, SZ); if (!raw.length) return;
    ctx.lineWidth = 1; ctx.strokeStyle = '#ffffff55'; ctx.beginPath(); ctx.moveTo(SZ / 2, 0); ctx.lineTo(SZ / 2, SZ); ctx.moveTo(0, SZ / 2); ctx.lineTo(SZ, SZ / 2); ctx.stroke();
    var r = pk(), poly = raw;
    if (r) { var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; raw.forEach(function (q) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }); poly = []; for (var i = 0; i + 1 < r.pt.length; i += 2) poly.push([x0 + (r.pt[i] + 0.5) * (x1 - x0), y0 + (0.5 - r.pt[i + 1]) * (y1 - y0)]); }
    ctx.beginPath(); poly.forEach(function (q, k) { if (!k) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]); }); if (r) ctx.closePath();
    ctx.fillStyle = '#ffb02e99'; if (r) ctx.fill(); ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.stroke();
    if (mode === 'pts') { ctx.fillStyle = '#fff'; raw.forEach(function (q) { ctx.beginPath(); ctx.arc(q[0], q[1], 4, 0, 6.3); ctx.fill(); }); }
  }
  function pt(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * SZ, (e.clientY - r.top) / r.height * SZ]; }
  cv.addEventListener('pointerdown', function (e) {
    e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} hist.push(raw.slice()); if (hist.length > 30) hist.shift();
    if (mode === 'free') { raw = [pt(e)]; drawing = true; } else raw.push(pt(e)); redraw();
  });
  cv.addEventListener('pointermove', function (e) { if (!drawing) return; e.preventDefault(); raw.push(pt(e)); redraw(); });
  function up() { drawing = false; redraw(); } cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  var tools = document.createElement('div'); m.b.appendChild(tools);
  var mb = ieiBtn(tools, '✋ Freehand', function () { mode = mode === 'free' ? 'pts' : 'free'; mb.textContent = mode === 'free' ? '✋ Freehand' : '📍 Point by point'; mb.style.background = mode === 'free' ? '#222a44' : '#7a5a1f'; raw = []; hist = []; redraw(); });
  ieiBtn(tools, '↶ Undo', function () { var h = hist.pop(); if (h) { raw = h; redraw(); } });
  ieiBtn(tools, '🗑 Clear', function () { hist.push(raw.slice()); raw = []; redraw(); });
  var sm = document.createElement('input'); sm.type = 'checkbox'; sm.checked = true; sm.addEventListener('change', function () { smooth = sm.checked; redraw(); }); ieiRow(m.b, 'Smooth into curves', sm);
  var hint = document.createElement('div'); hint.style.cssText = 'color:#9ab'; hint.textContent = 'Freehand: drag your finger (a new drag replaces the old outline). Point by point: tap each corner in order; turn "Smooth" off for sharp corners.'; m.b.appendChild(hint);
  var row = document.createElement('div'); m.b.appendChild(row);
  ieiBtn(row, init ? 'Save outline' : 'Add to item', function () { var r = pk(); if (!r) { alert('Draw a closed shape first (at least 3 points).'); return; } m.close(); onDone(r); }, '#1f7a3a'); ieiBtn(row, 'Cancel', m.close);
  redraw();
}
/* ---------- EDIT PANEL for one shape (bottom sheet: the 3D preview stays visible above it) ---------- */
function ieiSheet(title) {
  var d = document.createElement('div'); d.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:500;max-height:46vh;overflow-y:auto;background:#161b2eF2;border-top:2px solid #6b7fd6;border-radius:12px 12px 0 0;padding:8px 10px;color:#fff;font:12px sans-serif;pointer-events:auto';
  var h = document.createElement('div'); h.style.cssText = 'font-weight:700;font-size:13px;margin-bottom:4px;color:#ffd54f'; h.textContent = title; d.appendChild(h); document.body.appendChild(d);
  return { d: d, b: d, close: function () { if (d.parentNode) d.parentNode.removeChild(d); } };
}
function ieiSlide(parent, label, min, max, step, val, fn) {
  var i = document.createElement('input'); i.type = 'range'; i.min = min; i.max = max; i.step = step; i.value = val; i.style.cssText = 'flex:1;min-width:0';
  var v = document.createElement('span'); v.style.cssText = 'width:42px;text-align:right;color:#9ab;flex:none'; v.textContent = (+val).toFixed(2);
  i.addEventListener('input', function () { v.textContent = (+i.value).toFixed(2); fn(+i.value); }); var r = ieiRow(parent, label, i); r.appendChild(v); return i;
}
var IEI_CURVES = [['rd', 'Rounded corners', 0, 0.5, 0.01, 'box'], ['bn', 'Bend left / right', -2, 2, 0.05], ['bf', 'Bend front / back', -2, 2, 0.05], ['tp', 'Taper (top ↔ bottom)', -1.8, 1.8, 0.05], ['tw', 'Twist', -6, 6, 0.1]];
/* cb: { commit(), rerender(), preview() } supplied by the Item Editor */
function ieShapeEdit(q, cb) {
  var sh = ieiSheet('✏ Edit shape'), s0 = q.s || 'box';
  function body() {
    while (sh.d.children.length > 1) sh.d.removeChild(sh.d.lastChild);
    var s = q.s || 'box', info = document.createElement('div'); info.style.cssText = 'color:#9ab;margin-bottom:4px';
    if (s === 'img') {
      info.textContent = 'This is a picture. Redraw it on the drawing pad, or swap it for another picture.'; sh.d.appendChild(info);
      var r1 = document.createElement('div'); sh.d.appendChild(r1);
      ieiBtn(r1, '✏ Edit the drawing', function () { ieiDrawDialog(function (r) { q.im = r.url; q.ar = +r.ar.toFixed(3); q.h = +((q.w || 0.3) * r.ar).toFixed(3); cb.commit(); body(); cb.rerender(); }, q.im); }, '#2a4a9a');
      ieiBtn(r1, '🖼 Replace picture', function () { ieiPickImage(function (r) { q.im = r.url; q.ar = +r.ar.toFixed(3); q.h = +((q.w || 0.3) * r.ar).toFixed(3); cb.commit(); cb.rerender(); }); }, '#2a4a9a');
    } else {
      var curv = s === 'ext' ? false : !!ITEM_CURVABLE[s];
      info.textContent = s === 'ext' ? 'Drawn shape. Redraw the outline, or change its thickness (Depth) in Shape details.' : (curv ? 'Curve this shape: round the corners, bend it, taper it or twist it. The 3D view updates as you drag.' : 'This shape type cannot be curved. Use "Convert to Block" to get a bendable block.'); sh.d.appendChild(info);
      if (curv) IEI_CURVES.forEach(function (c) { if (c[5] && c[5] !== s) return; ieiSlide(sh.d, c[1], c[2], c[3], c[4], q[c[0]] || 0, function (v) { if (Math.abs(v) < 1e-3) delete q[c[0]]; else q[c[0]] = +v.toFixed(3); cb.commit(); }); });
      if (s === 'ext') { ieiSlide(sh.d, 'Ridge (low-poly)', 0, 0.9, 0.05, q.rg || 0, function (v) { if (v < 0.03) delete q.rg; else q.rg = +v.toFixed(2); cb.commit(); }); ieiSlide(sh.d, 'Sharp edges', 0, 1, 0.05, q.se || 0, function (v) { if (v < 0.03) delete q.se; else q.se = +v.toFixed(2); cb.commit(); }); }
      var r2 = document.createElement('div'); sh.d.appendChild(r2);
      ieiBtn(r2, '🔷 Edit points & edges', function () { sh.close(); ieiPolyEditor(q, cb); }, '#7a3aa0');
      if (curv) ieiBtn(r2, 'Reset curves', function () { ['rd', 'bn', 'bf', 'tp', 'tw'].forEach(function (k) { delete q[k]; }); cb.commit(); body(); cb.rerender(); });
      if (!curv && s !== 'ext') ieiBtn(r2, 'Convert to Block', function () { q.s = 'box'; cb.commit(); body(); cb.rerender(); }, '#1f7a3a');
      ieiBtn(r2, s === 'ext' ? '✏ Redraw outline' : '✏ Draw outline instead', function () {
        ieiOutlineDialog(function (r) { q.s = 'ext'; q.pt = r.pt; ['rd', 'bn', 'bf', 'tp', 'tw'].forEach(function (k) { delete q[k]; }); if (s !== 'ext') { var wv = Math.max(q.w || 0.1, 0.1); q.w = +wv.toFixed(3); } q.h = +((q.w || 0.1) * r.ar).toFixed(3); if (!(q.d > 0.01)) q.d = 0.06; cb.commit(); body(); cb.rerender(); }, s === 'ext' ? { pt: q.pt, ar: (q.h || 0.1) / (q.w || 0.1) } : null);
      }, '#2a4a9a');
    }
    var r3 = document.createElement('div'); r3.style.marginTop = '4px'; sh.d.appendChild(r3); ieiBtn(r3, 'Done', sh.close, '#1f7a3a');
  }
  body(); return sh;
}
/* new costume item: name, slot, price (Diamonds), starting stats */
var IEI_SLOTS = [['weapon', 'Weapon'], ['helmet', 'Helmet'], ['armor', 'Armor'], ['pants', 'Pants'], ['gloves', 'Gloves'], ['wings', 'Wings']];
var IEI_STATS = [['atk', 'Attack'], ['hp', 'HP'], ['def', 'Defence'], ['hpRegen', 'HP regen/s'], ['mpRegen', 'MP regen/s'], ['spd', 'Move Speed'], ['exp', 'EXP %'], ['cdmg', 'Crit Damage']];
function ieiNewItemDialog(onCreate) {
  var m = ieiModal('Create a new costume item'), nm = document.createElement('input'), sl = document.createElement('select'), pr = document.createElement('input');
  nm.type = 'text'; nm.placeholder = 'Item name'; nm.style.cssText = 'flex:1;min-width:0;padding:6px;background:#0b0d14;color:#fff;border:1px solid #556;border-radius:6px'; ieiRow(m.b, 'Name', nm);
  sl.style.cssText = 'padding:6px;background:#0b0d14;color:#fff;border:1px solid #556;border-radius:6px'; IEI_SLOTS.forEach(function (s) { var o = document.createElement('option'); o.value = s[0]; o.textContent = s[1]; sl.appendChild(o); }); ieiRow(m.b, 'Slot', sl);
  pr.type = 'number'; pr.value = 100; pr.style.cssText = 'width:110px;padding:6px;background:#0b0d14;color:#fff;border:1px solid #556;border-radius:6px'; ieiRow(m.b, 'Price (💎 Diamonds)', pr);
  var src = document.createElement('select'); src.style.cssText = sl.style.cssText; [['shop', 'Costume Shop (Diamonds)'], ['mira', 'NPC Item Merchant (Gold)'], ['craft', 'Crafting NPC (Fragments + Gold)']].forEach(function (s) { var o = document.createElement('option'); o.value = s[0]; o.textContent = s[1]; src.appendChild(o); }); ieiRow(m.b, 'How players get it', src);
  var gi = document.createElement('input'), fi = document.createElement('input'), fk = document.createElement('select');
  gi.type = 'number'; gi.value = 500000; fi.type = 'number'; fi.value = 100; gi.style.cssText = fi.style.cssText = pr.style.cssText; fk.style.cssText = sl.style.cssText;
  [['godzilla_fragment', 'Godzilla Fragments'], ['white_angel_fragment', 'White Angel Fragments']].forEach(function (s) { var o = document.createElement('option'); o.value = s[0]; o.textContent = s[1]; fk.appendChild(o); });
  var rg = ieiRow(m.b, 'Gold price', gi), rf = ieiRow(m.b, 'Fragment type', fk), rq = ieiRow(m.b, 'Fragments needed', fi);
  function srcVis() { var v = src.value; [rg, rf, rq].forEach(function (r, i) { if (r && r.style) r.style.display = (i === 0 ? v !== 'shop' : v === 'craft') ? '' : 'none'; }); } src.addEventListener('change', srcVis); srcVis();
  var ins = {}; IEI_STATS.forEach(function (s) { var i = document.createElement('input'); i.type = 'number'; i.value = 0; i.style.cssText = 'width:110px;padding:6px;background:#0b0d14;color:#fff;border:1px solid #556;border-radius:6px'; ins[s[0]] = i; ieiRow(m.b, s[1], i); });
  var note = document.createElement('div'); note.style.cssText = 'color:#9ab'; note.textContent = 'It appears in the Costume Shop (paid in Diamonds). Everything here can be changed later in the Stats tab; then build its look in the Design and Shapes tabs.'; m.b.appendChild(note);
  var row = document.createElement('div'); m.b.appendChild(row);
  ieiBtn(row, 'Create', function () {
    var name = nm.value.trim(); if (!name) { alert('Type a name first.'); return; }
    var id = 'cos_ed_' + name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 20) + '_' + Math.floor(Math.random() * 9000 + 1000), st = {};
    IEI_STATS.forEach(function (s) { var v = +ins[s[0]].value || 0; if (v) st[s[0]] = v; });
    m.close(); onCreate({ id: id, slot: sl.value, name: name.slice(0, 28), price: Math.max(0, +pr.value | 0), st: st, src: src.value, cg: Math.max(0, +gi.value || 0), cf: Math.max(1, +fi.value | 0), cfk: fk.value });
  }, '#1f7a3a'); ieiBtn(row, 'Cancel', m.close);
}

/* ---------- POINT & EDGE EDITOR (low-poly): move every corner, drag a whole edge to stretch it, add / delete corners, mirror left-right for swords,
   ridge slider for the faceted blade look. Edits the shape live (the 3D preview stays visible above the sheet). ---------- */
var IEI_TPL = {
  sword: [[0, 1], [.09, .82], [.09, .18], [.27, .15], [.27, .09], [.06, .09], [.06, -.15], [.12, -.2], [0, -.26], [-.12, -.2], [-.06, -.15], [-.06, .09], [-.27, .09], [-.27, .15], [-.09, .18], [-.09, .82]],
  dagger: [[0, 1], [.12, .7], [.1, .25], [.22, .22], [.22, .16], [.05, .16], [.05, -.2], [.1, -.28], [0, -.35], [-.1, -.28], [-.05, -.2], [-.05, .16], [-.22, .16], [-.22, .22], [-.1, .25], [-.12, .7]],
  great: [[0, 1], [.14, .88], [.16, .3], [.3, .26], [.3, .18], [.08, .18], [.08, -.1], [.14, -.16], [0, -.22], [-.14, -.16], [-.08, -.1], [-.08, .18], [-.3, .18], [-.3, .26], [-.16, .3], [-.14, .88]],
  rect: [[-.5, .5], [.5, .5], [.5, -.5], [-.5, -.5]],
  diamond: [[0, .5], [.3, 0], [0, -.5], [-.3, 0]]
};
function ieiTplFlat(k) {          // template -> {pt: flat -0.5..0.5, ar: height / width}
  var a = IEI_TPL[k], x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; a.forEach(function (q) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); });
  var w = x1 - x0, h = y1 - y0, f = []; a.forEach(function (q) { f.push(+((q[0] - x0) / w - 0.5).toFixed(3), +((q[1] - y0) / h - 0.5).toFixed(3)); }); return { pt: f, ar: +(h / w).toFixed(3) };
}
function ieiPolyStart(q) {        // make sure the part is an outline shape (blocks become a rectangle, spikes a triangle ...)
  if (q.s === 'ext' && q.pt && q.pt.length >= 6) return;
  var s = q.s || 'box', pts = s === 'cone' || s === 'pyramid' ? [0, .5, .5, -.5, -.5, -.5] : s === 'gem' ? [0, .5, .3, 0, 0, -.5, -.3, 0] : [-.5, .5, .5, .5, .5, -.5, -.5, -.5];
  q.s = 'ext'; q.pt = pts; ['rd', 'bn', 'bf', 'tp', 'tw'].forEach(function (k) { delete q[k]; }); if (!(q.d > 0.01)) q.d = 0.06;
}
function ieiPolyEditor(q, cb) {
  if (Array.isArray(q.sp)) { q.cl = q.sp; delete q.sp; }          // r93 stored the centre line under the spin name by mistake
  ieiPolyStart(q);
  var sh = ieiSheet('🔷 Points & edges'), big = false, mode = 'move', mirror = false, snap = false, hist = [], sel = -1, drag = null, raf = 0;
  sh.d.style.maxHeight = '62vh';
  itemCpFix(q);
  var V = []; for (var i = 0; i + 1 < q.pt.length; i += 2) { var vh = q.vz && q.vz[i] >= 0 ? q.vz[i] : undefined, vk = q.vz && q.vz[i + 1] >= 0 ? q.vz[i + 1] : undefined; V.push([q.pt[i], q.pt[i + 1], vh, vk]); }
  var cv = document.createElement('canvas'), ctx = cv.getContext('2d'), wrap = document.createElement('div'), W = 0, H = 0, ZM = 1, PX = 0, PY = 0, ptrs = {}, pinch = null;
  wrap.style.cssText = 'margin:4px auto;border-radius:8px;touch-action:none;' + IEI_CHECK; cv.style.cssText = 'display:block;touch-action:none;width:100%;height:100%'; wrap.appendChild(cv); sh.d.appendChild(wrap);
  function size() { W = Math.max(200, window.innerWidth - 22); H = Math.floor(window.innerHeight * (big ? 0.66 : 0.38)); wrap.style.width = W + 'px'; wrap.style.height = H + 'px'; cv.width = W; cv.height = H; sh.d.style.maxHeight = big ? '96vh' : '66vh'; }
  function sc() { return ZM * Math.min(W, H) / (Math.max(q.w || 0.1, q.h || 0.1) * 1.7); }      // pixels per metre
  function toPx(v) { var k = sc(); return [W / 2 + PX + v[0] * (q.w || 0.1) * k, H / 2 + PY - v[1] * (q.h || 0.1) * k]; }
  function fromPx(x, y) { var k = sc(); return [(x - W / 2 - PX) / k / (q.w || 0.1), -(y - H / 2 - PY) / k / (q.h || 0.1)]; }
  function zoomTo(z, ax, ay) { z = Math.max(0.4, Math.min(12, z)); var f = z / ZM; PX = ax - W / 2 - (ax - W / 2 - PX) * f; PY = ay - H / 2 - (ay - H / 2 - PY) * f; ZM = z; draw(); }
  function push() { q.pt = []; var any = false, vzz = []; V.forEach(function (v) { q.pt.push(+Math.max(-3, Math.min(3, v[0])).toFixed(3), +Math.max(-3, Math.min(3, v[1])).toFixed(3)); if (v[2] != null || v[3] != null) any = true; vzz.push(v[2] != null ? +v[2].toFixed(3) : -1, v[3] != null ? +v[3].toFixed(3) : -1); }); if (any) q.vz = vzz; else delete q.vz; if (!raf) raf = requestAnimationFrame(function () { raf = 0; cb.commit(); }); }
  function snapV(v) { if (!snap) return v; return [Math.round(v[0] * 20) / 20, Math.round(v[1] * 20) / 20]; }
  function partner(i) { var v = V[i], best = -1, bd = 0.02; for (var j = 0; j < V.length; j++) { if (j === i) continue; var d = Math.abs(V[j][0] + v[0]) + Math.abs(V[j][1] - v[1]); if (d < bd) { bd = d; best = j; } } return best; }
  function onAxis(i) { return Math.abs(V[i][0]) < 0.012; }
  var PAL = ['#ff3b3b', '#ff9a1f', '#ffe135', '#3fdc5a', '#2fb8ff', '#6a5cff', '#d84bff', '#ffffff', '#9a9a9a', '#101010', '#8b5a2b', '#ffc9a0'], pcol = '#ff3b3b', psize = 0.06, cur = null, curM = null;
  function hexN(h) { return parseInt(String(h).replace('#', ''), 16) || 0; }
  function hexS(n) { return '#' + ('000000' + (n | 0).toString(16)).slice(-6); }
  function strokesDraw() {         // painted strokes, clipped to the outline, on top of the part colour
    if ((!q.pn || !q.pn.length) && q.bd == null) return; ctx.save(); ctx.beginPath(); V.forEach(function (v, k) { var p0 = toPx(v); if (!k) ctx.moveTo(p0[0], p0[1]); else ctx.lineTo(p0[0], p0[1]); }); ctx.closePath(); ctx.clip();
    ctx.lineCap = ctx.lineJoin = 'round'; var kk = sc();
    (q.pn || []).forEach(function (st) {
      if (!st || st.length < 4) return; ctx.strokeStyle = ctx.fillStyle = hexS(st[0]); ctx.lineWidth = Math.max(1, st[1] * Math.min(q.w || 0.1, q.h || 0.1) * kk);
      var a0 = toPx([st[2], st[3]]); if (st.length < 5) { ctx.beginPath(); ctx.arc(a0[0], a0[1], ctx.lineWidth / 2, 0, 6.3); ctx.fill(); return; }
      ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); for (var i = 4; i + 1 < st.length; i += 2) { var b0 = toPx([st[i], st[i + 1]]); ctx.lineTo(b0[0], b0[1]); } ctx.stroke();
    });
    if (q.bd != null) { ctx.strokeStyle = hexS(q.bd); ctx.lineWidth = Math.max(1, 2 * (q.bw || 0.06) * Math.min(q.w || 0.1, q.h || 0.1) * kk); ctx.lineJoin = 'miter'; ctx.miterLimit = 3; ctx.beginPath(); V.forEach(function (v, k) { var p0 = toPx(v); if (!k) ctx.moveTo(p0[0], p0[1]); else ctx.lineTo(p0[0], p0[1]); }); ctx.closePath(); ctx.stroke(); }
    ctx.restore();
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 1; ctx.strokeStyle = '#ffffff33'; var c = W / 2 + PX, c2 = H / 2 + PY; ctx.beginPath(); ctx.moveTo(c, 0); ctx.lineTo(c, H); ctx.moveTo(0, c2); ctx.lineTo(W, c2); ctx.stroke();
    var a = toPx([-.5, .5]), b = toPx([.5, -.5]); ctx.setLineDash([4, 4]); ctx.strokeStyle = '#ffffff44'; ctx.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); ctx.setLineDash([]);
    if (mirror) { ctx.strokeStyle = '#4cff7a99'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(c, 0); ctx.lineTo(c, H); ctx.stroke(); }
    ctx.beginPath(); V.forEach(function (v, k) { var p = toPx(v); if (!k) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); }); ctx.closePath();
    ctx.fillStyle = ((q.pn && q.pn.length) || q.bd != null ? '#' + ('000000' + ((q.c != null ? q.c : 0xffffff) | 0).toString(16)).slice(-6) + 'cc' : '#ffb02e66'); ctx.fill(); strokesDraw(); ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.stroke();
    if (q.rg > 0.02) { var xs = V.map(function (v) { return v[0]; }), cxn = (Math.min.apply(0, xs) + Math.max.apply(0, xs)) / 2, ys = V.map(function (v) { return v[1]; }); var t1 = toPx([cxn, Math.max.apply(0, ys)]), t2 = toPx([cxn, Math.min.apply(0, ys)]); ctx.strokeStyle = '#ffffff88'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(t1[0], t1[1]); ctx.lineTo(t2[0], t2[1]); ctx.stroke(); }
    if (mode !== 'paint' && mode !== 'erase') V.forEach(function (v, k) { var p = toPx(v); ctx.beginPath(); ctx.arc(p[0], p[1], k === sel ? 8 : 6, 0, 6.3); ctx.fillStyle = k === sel ? '#ff5a5a' : (mode === 'del' ? '#ff9a9a' : '#ffffff'); ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5; ctx.stroke(); });
    if (mode === 'add') V.forEach(function (v, k) { var A = toPx(v), B = toPx(V[(k + 1) % V.length]); ctx.beginPath(); ctx.arc((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, 4, 0, 6.3); ctx.fillStyle = '#4cff7a'; ctx.fill(); });
  }
  function pt(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
  function hitV(p) { var bi = -1, bd = 18; V.forEach(function (v, k) { var a = toPx(v), d = Math.hypot(a[0] - p[0], a[1] - p[1]); if (d < bd) { bd = d; bi = k; } }); return bi; }
  function hitE(p) {
    var bi = -1, bd = 14, bt = 0; V.forEach(function (v, k) { var A = toPx(v), B = toPx(V[(k + 1) % V.length]), dx = B[0] - A[0], dy = B[1] - A[1], L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((p[0] - A[0]) * dx + (p[1] - A[1]) * dy) / L2)), d = Math.hypot(A[0] + dx * t - p[0], A[1] + dy * t - p[1]); if (d < bd) { bd = d; bi = k; bt = t; } });
    return bi < 0 ? null : { i: bi, t: bt };
  }
  function eraseAt(pp) {
    if (!q.pn || !q.pn.length) return; var w1 = fromPx(pp[0], pp[1]), r = 0.05 + psize * 0.5, n0 = q.pn.length;
    q.pn = q.pn.filter(function (st) { for (var i = 2; i + 1 < st.length; i += 2) if (Math.hypot(st[i] - w1[0], st[i + 1] - w1[1]) < r) return false; return true; });
    if (q.pn.length !== n0) { if (!q.pn.length) delete q.pn; push(); draw(); }
  }
  function snapshot() { hist.push(V.map(function (v) { return v.slice(); })); if (hist.length > 40) hist.shift(); }
  function insertAt(e) {                                   // new corner on edge e.i at fraction e.t
    var A = V[e.i], B = V[(e.i + 1) % V.length], nv = snapV([A[0] + (B[0] - A[0]) * e.t, A[1] + (B[1] - A[1]) * e.t]); V.splice(e.i + 1, 0, nv); return e.i + 1;
  }
  cv.addEventListener('pointerdown', function (e) {
    e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} var p = pt(e); drag = null; ptrs[e.pointerId] = p;
    if (Object.keys(ptrs).length === 2) { var ks = Object.keys(ptrs), a0 = ptrs[ks[0]], b0 = ptrs[ks[1]]; pinch = { d: Math.hypot(a0[0] - b0[0], a0[1] - b0[1]) || 1, z: ZM, mx: (a0[0] + b0[0]) / 2, my: (b0[1] + a0[1]) / 2, px: PX, py: PY }; return; }
    if (pinch) return;
    if (mode === 'paint') {
      var w0 = fromPx(p[0], p[1]); q.pn = q.pn || []; if (q.pn.length > 150) { alert('That is a lot of strokes - use Undo stroke or Clear paint.'); return; }
      cur = [hexN(pcol), +psize.toFixed(3), +w0[0].toFixed(3), +w0[1].toFixed(3)]; q.pn.push(cur); curM = null;
      if (mirror) { curM = [cur[0], cur[1], -cur[2], cur[3]]; q.pn.push(curM); }
      drag = { paint: true }; push(); draw(); return;
    }
    if (mode === 'erase') { drag = { erase: true }; eraseAt(p); return; }
    if (mode === 'del') { var d = hitV(p); if (d >= 0) { if (V.length <= 3) { alert('A shape needs at least 3 corners.'); return; } snapshot(); var pr = mirror ? partner(d) : -1; var rm = [d]; if (pr >= 0) rm.push(pr); rm.sort(function (a, b) { return b - a; }).forEach(function (k) { if (V.length > 3) V.splice(k, 1); }); sel = -1; push(); draw(); } else drag = { pan: true, p0: p, px: PX, py: PY }; return; }
    if (mode === 'add') {
      var he = hitE(p); if (!he) { drag = { pan: true, p0: p, px: PX, py: PY }; return; } snapshot(); var eA = he.i, eB = (he.i + 1) % V.length, pe = null;
      if (mirror) { var pa = partner(eA), pb = partner(eB); if (pa >= 0 && pb >= 0 && pa !== eA && pb !== eB) { if ((pa + 1) % V.length === pb) pe = pa; else if ((pb + 1) % V.length === pa) pe = pb; } }
      var ni = insertAt(he);
      if (pe != null) { var lo = pe > he.i ? pe + 1 : pe; V.splice(lo + 1, 0, [-V[ni][0], V[ni][1]]); if (lo + 1 <= ni) ni++; }
      sel = ni; drag = { v: ni, pr: mirror ? partner(ni) : -1 }; push(); draw(); return;
    }
    var hv = hitV(p);
    if (hv >= 0) { snapshot(); sel = hv; drag = { v: hv, pr: mirror ? partner(hv) : -1, ax: mirror && onAxis(hv) }; draw(); return; }
    var he2 = hitE(p);
    if (he2) { snapshot(); var i1 = he2.i, i2 = (he2.i + 1) % V.length; drag = { edge: [i1, i2], p0: fromPx(p[0], p[1]), o1: V[i1].slice(), o2: V[i2].slice() };
      if (mirror) { var m1 = partner(i1), m2 = partner(i2); if (m1 >= 0 && m2 >= 0 && m1 !== i1) drag.m = [m1, m2, V[m1].slice(), V[m2].slice()]; else { drag.ax1 = onAxis(i1); drag.ax2 = onAxis(i2); } } sel = -1; draw(); }
    else drag = { pan: true, p0: p, px: PX, py: PY };
  });
  cv.addEventListener('pointermove', function (e) {
    if (ptrs[e.pointerId]) ptrs[e.pointerId] = pt(e);
    if (pinch) { var ks = Object.keys(ptrs); if (ks.length >= 2) { e.preventDefault(); var a1 = ptrs[ks[0]], b1 = ptrs[ks[1]], d1 = Math.hypot(a1[0] - b1[0], a1[1] - b1[1]) || 1, mx = (a1[0] + b1[0]) / 2, my = (a1[1] + b1[1]) / 2, z = Math.max(0.4, Math.min(12, pinch.z * d1 / pinch.d)), f = z / pinch.z; PX = mx - W / 2 - (pinch.mx - W / 2 - pinch.px) * f; PY = my - H / 2 - (pinch.my - H / 2 - pinch.py) * f; ZM = z; draw(); } return; }
    if (!drag) return; e.preventDefault(); var p = pt(e), w = fromPx(p[0], p[1]);
    if (drag.paint && cur) {
      var lx = cur[cur.length - 2], ly = cur[cur.length - 1], pw = Math.hypot(w[0] - lx, w[1] - ly);
      if (pw > 0.006 && cur.length < 440) { cur.push(+w[0].toFixed(3), +w[1].toFixed(3)); if (curM) curM.push(+(-w[0]).toFixed(3), +w[1].toFixed(3)); push(); draw(); } return;
    }
    if (drag.erase) { eraseAt(p); return; }
    if (drag.pan) { PX = drag.px + p[0] - drag.p0[0]; PY = drag.py + p[1] - drag.p0[1]; draw(); return; }
    if (drag.v != null) { var nv = snapV(w); if (drag.ax) nv[0] = 0; V[drag.v] = nv; if (drag.pr >= 0 && drag.pr !== drag.v) V[drag.pr] = [-nv[0], nv[1]]; }
    else if (drag.edge) {
      var dx = w[0] - drag.p0[0], dy = w[1] - drag.p0[1], a = drag.edge[0], b = drag.edge[1];
      var n1 = snapV([drag.o1[0] + dx, drag.o1[1] + dy]), n2 = snapV([drag.o2[0] + dx, drag.o2[1] + dy]); if (drag.ax1) n1[0] = 0; if (drag.ax2) n2[0] = 0;
      V[a] = n1; V[b] = n2; if (drag.m) { V[drag.m[0]] = [-n1[0], n1[1]]; V[drag.m[1]] = [-n2[0], n2[1]]; }
    }
    push(); draw();
  });
  function up(e) { drag = null; cur = curM = null; delete ptrs[e.pointerId]; if (Object.keys(ptrs).length < 2) pinch = null; } cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', function (e) { e.preventDefault(); var p = pt(e); zoomTo(ZM * (e.deltaY < 0 ? 1.15 : 1 / 1.15), p[0], p[1]); }, { passive: false });
  var info = document.createElement('div'); info.style.cssText = 'color:#9ab;margin:2px 0'; sh.d.appendChild(info);
  function modeBtns() {
    info.textContent = mode === 'move' ? 'MOVE: drag a white corner to move it. Drag an edge (line between two corners) to stretch it. Drag empty space to pan, pinch with 2 fingers (or the 🔍 buttons) to zoom.' : mode === 'add' ? 'ADD: tap an edge (green dot area) to put a new corner there, then drag it where you want.' : mode === 'paint' ? 'PAINT: pick a colour and draw inside the shape with your finger (pencil). Turn ⇋ Mirror on to paint both halves at once. The painting wraps front to back over the shape.' : mode === 'erase' ? 'ERASE: drag over a painted stroke to remove it.' : 'DELETE: tap a corner to remove it.';
    if (typeof ptools !== 'undefined') ptools.style.display = (mode === 'paint' || mode === 'erase') ? 'block' : 'none';
    Object.keys(mb).forEach(function (k) { mb[k].style.background = k === mode ? '#7a5a1f' : '#222a44'; }); mi.style.background = mirror ? '#1f7a3a' : '#222a44'; sn.style.background = snap ? '#1f7a3a' : '#222a44'; draw();
  }
  var tools = document.createElement('div'), mb = {}; sh.d.appendChild(tools);
  [['move', '✋ Move'], ['add', '➕ Add corner'], ['del', '🗑 Delete corner'], ['paint', '🖌 Paint'], ['erase', '🧽 Erase paint']].forEach(function (m) { mb[m[0]] = ieiBtn(tools, m[1], function () { mode = m[0]; modeBtns(); }); });
  var brow = document.createElement('div'); brow.style.cssText = 'margin:2px 0;padding:4px;background:#12162a;border-radius:8px;display:flex;flex-wrap:wrap;align-items:center'; sh.d.appendChild(brow);
  (function () {
    var lb = document.createElement('label'); lb.style.cssText = 'margin-right:8px;font-weight:700'; var cbx = document.createElement('input'); cbx.type = 'checkbox'; cbx.checked = q.bd != null; lb.appendChild(cbx); lb.appendChild(document.createTextNode(' Border color (optional)')); brow.appendChild(lb);
    var ci = document.createElement('input'); ci.type = 'color'; ci.value = q.bd != null ? hexS(q.bd) : '#ffffff'; ci.style.cssText = 'width:46px;height:32px;padding:0;border:1px solid #556;background:none;margin-right:8px'; brow.appendChild(ci);
    var sw = document.createElement('div'); sw.style.cssText = 'flex:1;min-width:150px;display:flex'; brow.appendChild(sw);
    var sl = ieiSlide(sw, 'Width', 0.01, 0.25, 0.01, q.bw || 0.06, function (v) { q.bw = +v.toFixed(3); if (q.bd != null) { push(); draw(); } });
    function apply() { if (cbx.checked) { q.bd = hexN(ci.value); q.bw = q.bw || 0.06; } else { delete q.bd; delete q.bw; } sw.style.opacity = cbx.checked ? 1 : 0.4; push(); draw(); }
    cbx.addEventListener('change', apply); ci.addEventListener('input', function () { cbx.checked = true; apply(); }); sw.style.opacity = cbx.checked ? 1 : 0.4;
  })();
  var ptools = document.createElement('div'); ptools.style.cssText = 'display:none;margin:2px 0;padding:4px;background:#12162a;border-radius:8px'; sh.d.appendChild(ptools);
  (function () {
    var sw = document.createElement('div'); ptools.appendChild(sw);
    var ci = document.createElement('input'); ci.type = 'color'; ci.value = pcol; ci.style.cssText = 'width:46px;height:34px;padding:0;border:1px solid #556;background:none;vertical-align:middle;margin-right:6px'; ci.addEventListener('input', function () { pcol = ci.value; mode = 'paint'; modeBtns(); }); sw.appendChild(ci);
    PAL.forEach(function (c) { var b = document.createElement('button'); b.style.cssText = 'width:30px;height:30px;margin:2px;border-radius:15px;border:2px solid #667;background:' + c; b.addEventListener('click', function () { pcol = c; ci.value = c; mode = 'paint'; modeBtns(); }); sw.appendChild(b); });
    ieiSlide(ptools, 'Pencil size', 0.01, 0.3, 0.01, psize, function (v) { psize = v; });
    var r3 = document.createElement('div'); ptools.appendChild(r3);
    ieiBtn(r3, '↶ Undo stroke', function () { if (q.pn && q.pn.length) { q.pn.pop(); if (mirror && q.pn.length && q.pn.length % 2 === 1) { /* keep pairs together only when they exist */ } if (!q.pn.length) delete q.pn; push(); draw(); } });
    ieiBtn(r3, '🗑 Clear paint', function () { if (q.pn && confirm('Remove all painting from this shape?')) { delete q.pn; push(); draw(); } }, '#8a1a2a');
  })();
  var t2 = document.createElement('div'); sh.d.appendChild(t2);
  var mi = ieiBtn(t2, '⇋ Mirror', function () { mirror = !mirror; modeBtns(); });
  var sn = ieiBtn(t2, '▦ Snap', function () { snap = !snap; modeBtns(); });
  ieiBtn(t2, '↶ Undo', function () { var h = hist.pop(); if (h) { V = h; sel = -1; push(); draw(); } });
  ieiBtn(t2, '🔍＋', function () { zoomTo(ZM * 1.4, W / 2, H / 2); });
  ieiBtn(t2, '🔍－', function () { zoomTo(ZM / 1.4, W / 2, H / 2); });
  ieiBtn(t2, '⤢ Fit', function () { ZM = 1; PX = PY = 0; draw(); });
  ieiBtn(t2, big ? '🔍 Small' : '🔍 Big', function () { big = !big; this.textContent = big ? '🔍 Small' : '🔍 Big'; size(); draw(); });
  var t3 = document.createElement('div'); t3.style.cssText = 'margin-top:2px'; sh.d.appendChild(t3);
  var tl = document.createElement('span'); tl.style.cssText = 'color:#bcd;margin-right:4px'; tl.textContent = 'Start from:'; t3.appendChild(tl);
  [['sword', '⚔ Sword'], ['great', 'Great blade'], ['dagger', '🗡 Dagger'], ['rect', '▭ Block'], ['diamond', '◆ Gem']].forEach(function (t) {
    ieiBtn(t3, t[1], function () { if (!confirm('Replace the current outline with the ' + t[1].replace(/^\S+\s/, '') + ' template?')) return; snapshot(); delete q.cp; delete q.vz; var r = ieiTplFlat(t[0]); V = []; for (var k = 0; k + 1 < r.pt.length; k += 2) V.push([r.pt[k], r.pt[k + 1]]); var L = Math.max(q.w || 0.1, q.h || 0.1, 0.3); if (r.ar >= 1) { q.h = +L.toFixed(3); q.w = +(L / r.ar).toFixed(3); } else { q.w = +L.toFixed(3); q.h = +(L * r.ar).toFixed(3); } if (t[0] === 'sword' || t[0] === 'great' || t[0] === 'dagger') { if (!(q.rg > 0)) q.rg = 0.5; if (!(q.se > 0)) q.se = 0.85; sl2.value = q.rg; se2.value = q.se; se2.dispatchEvent(new Event('input')); } sel = -1; push(); cb.commit(); draw(); }, '#2a4a9a');
  });
  var sl2 = ieiSlide(sh.d, 'Ridge (low-poly)', 0, 0.9, 0.05, q.rg || 0, function (v) { if (v < 0.03) delete q.rg; else q.rg = +v.toFixed(2); cb.commit(); draw(); });
  var se2 = ieiSlide(sh.d, 'Sharp edges', 0, 1, 0.05, q.se || 0, function (v) { if (v < 0.03) delete q.se; else q.se = +v.toFixed(2); cb.commit(); draw(); });
  ieiSlide(sh.d, 'Thickness', 0.01, 0.3, 0.01, q.d || 0.06, function (v) { q.d = +v.toFixed(3); cb.commit(); });
  var hint = document.createElement('div'); hint.style.cssText = 'color:#9ab;margin-top:2px'; hint.textContent = 'Tip: turn Mirror on for a sword so both sides match. Ridge makes a raised centre line on the blade (faceted low-poly look). Thickness = how thick the solid is.'; sh.d.appendChild(hint);
  /* ===== 3D tab: see the real solid from any side and move EVERY point: the centre-line points (red = front, blue = back) and the outline corners on the left / right sides (green = front, teal = back).
     A drag moves the point in the plane of the screen, so Front view = left-right + up-down, Side view = thickness + up-down, Top view = left-right + thickness. ===== */
  var c2 = document.createElement('div'); while (sh.d.children.length > 1) c2.appendChild(sh.d.children[1]); sh.d.appendChild(c2);
  var c3 = document.createElement('div'); c3.style.display = 'none'; sh.d.appendChild(c3);
  var tabs = document.createElement('div'), tab = 'o'; sh.d.insertBefore(tabs, c2);
  var yaw = 0.6, pit = 0.35, ZM3 = 1, PX3 = 0, PY3 = 0, m3 = 'move', sym = true, show3 = 'all', d3 = null, p3 = {}, pz3 = null, cv3 = document.createElement('canvas'), x3 = cv3.getContext('2d'), wrap3 = document.createElement('div'), h3 = [];
  wrap3.style.cssText = 'margin:4px auto;border-radius:8px;touch-action:none;background:#0d1224'; cv3.style.cssText = 'display:block;touch-action:none;width:100%;height:100%'; wrap3.appendChild(cv3); c3.appendChild(wrap3);
  function QW() { return q.w || 0.1; } function QH() { return q.h || 0.1; } function QD() { return q.d || 0.06; }
  function k3() { return ZM3 * Math.min(W, H) / (Math.max(QW(), QH(), QD()) * 1.9); }
  function pj(X, Y, Z) { var cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit), x1 = X * cy + Z * sy, z1 = -X * sy + Z * cy, y2 = Y * cp - z1 * sp, z2 = Y * sp + z1 * cp, k = k3(); return [W / 2 + PX3 + x1 * k, H / 2 + PY3 - y2 * k, z2]; }
  function cpL() { var S = [], c = q.cp || []; for (var i = 0; i + 3 < c.length; i += 4) S.push([c[i], c[i + 1], c[i + 2], c[i + 3]]); S.sort(function (a, b) { return a[1] - b[1]; }); return S; }
  function cpS(S) { S.sort(function (a, b) { return a[1] - b[1]; }); if (!S.length) delete q.cp; else { q.cp = []; S.forEach(function (v) { q.cp.push(+v[0].toFixed(3), +v[1].toFixed(3), +Math.max(0, Math.min(1, v[2])).toFixed(3), +Math.max(0, Math.min(1, v[3])).toFixed(3)); }); } kick(); }
  function kick() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; cb.commit(); }); }
  function hbase() { return 0.5 * (1 - Math.min(0.95, q.rg || 0)) * (1 - Math.min(1, q.se || 0)); }
  function zOf(h) { var b = hbase(); return b + (0.5 - b) * h; }
  function hOf(z) { var b = hbase(); return Math.max(0, Math.min(1, (z - b) / ((0.5 - b) || 1e-3))); }
  function bx() { var a = 1e9, z = -1e9; V.forEach(function (v) { a = Math.min(a, v[0]); z = Math.max(z, v[0]); }); return [(a + z) / 2, Math.max(1e-4, (z - a) / 2)]; }
  function yR() { var a = 1e9, z = -1e9; V.forEach(function (v) { a = Math.min(a, v[1]); z = Math.max(z, v[1]); }); return [a, z]; }
  function hAt3(S, y, kk) { if (!S.length) return 1; if (y <= S[0][1]) return S[0][kk]; if (y >= S[S.length - 1][1]) return S[S.length - 1][kk]; for (var m = 0; m < S.length - 1; m++) if (y <= S[m + 1][1]) { var t = (y - S[m][1]) / ((S[m + 1][1] - S[m][1]) || 1); return S[m][kk] + (S[m + 1][kk] - S[m][kk]) * t; } return 1; }
  function autoH(S, v, kk) { var b = bx(); return hAt3(S, v[1], kk) * Math.max(0, 1 - Math.abs(v[0] - b[0]) / b[1]); }       // automatic height of an outline corner (kk 1 = front, 2 = back)
  function hnd() {       // every handle with its screen position
    var S = cpL(), out = [];
    if (show3 !== 'side') S.forEach(function (v, i) { out.push({ t: 'c', i: i, side: 1, p: pj(v[0] * QW(), v[1] * QH(), zOf(v[2]) * QD()) }, { t: 'c', i: i, side: -1, p: pj(v[0] * QW(), v[1] * QH(), -zOf(v[3]) * QD()) }); });
    if (show3 !== 'centre') V.forEach(function (v, i) { var hf = v[2] != null ? v[2] : autoH(S, v, 2), hk = v[3] != null ? v[3] : autoH(S, v, 3); out.push({ t: 'v', i: i, side: 1, p: pj(v[0] * QW(), v[1] * QH(), zOf(hf) * QD()) }, { t: 'v', i: i, side: -1, p: pj(v[0] * QW(), v[1] * QH(), -zOf(hk) * QD()) }); });
    return { S: S, h: out };
  }
  function draw3() {
    x3.clearRect(0, 0, W, H); if (tab !== 'd') return;
    var g = null; try { g = itemPartGeoP(q); } catch (e) {} var ps = g && g.attributes && g.attributes.position, ix = g && g.index, tris = [];
    if (ps) {
      var nt = ix ? ix.count / 3 : ps.count / 3, col = q.c != null ? q.c : 0xffd54f, cr = (col >> 16) & 255, cg = (col >> 8) & 255, cb2 = col & 255;
      for (var t = 0; t < nt; t++) {
        var P3 = []; for (var v = 0; v < 3; v++) { var ii = ix ? ix.getX(t * 3 + v) : t * 3 + v; P3.push(pj(ps.getX(ii) * QW(), ps.getY(ii) * QH(), ps.getZ(ii) * QD())); }
        var ux = P3[1][0] - P3[0][0], uy = -(P3[1][1] - P3[0][1]), uz = P3[1][2] - P3[0][2], wx = P3[2][0] - P3[0][0], wy = -(P3[2][1] - P3[0][1]), wz = P3[2][2] - P3[0][2];
        var nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx, nl = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= nl; ny /= nl; nz /= nl;
        var sh2 = 0.3 + 0.7 * Math.abs(nx * 0.35 + ny * 0.5 + nz * 0.8); tris.push({ p: P3, z: (P3[0][2] + P3[1][2] + P3[2][2]) / 3, c: 'rgb(' + Math.round(cr * sh2) + ',' + Math.round(cg * sh2) + ',' + Math.round(cb2 * sh2) + ')' });
      }
      tris.sort(function (a, b) { return a.z - b.z; });
      tris.forEach(function (T) { x3.beginPath(); x3.moveTo(T.p[0][0], T.p[0][1]); x3.lineTo(T.p[1][0], T.p[1][1]); x3.lineTo(T.p[2][0], T.p[2][1]); x3.closePath(); x3.fillStyle = T.c; x3.fill(); x3.strokeStyle = 'rgba(0,0,0,.35)'; x3.lineWidth = 0.8; x3.stroke(); });
    }
    var hd = hnd(), S = hd.S, r = yR(), bb = bx();
    if (S.length && show3 !== 'side') [[2, '#ff7a7a', 1], [3, '#7ab0ff', -1]].forEach(function (L) {      // the centre line itself
      var pts = [], bt = null, tp = null; V.forEach(function (v) { if (!bt || v[1] < bt[1]) bt = v; if (!tp || v[1] > tp[1]) tp = v; });
      var seq = [[tp[0], tp[1], L[0] === 2 ? (tp[2] != null ? tp[2] : autoH(S, tp, 2)) : (tp[3] != null ? tp[3] : autoH(S, tp, 3))]]; S.slice().sort(function (a, b) { return b[1] - a[1]; }).forEach(function (v) { if (v[1] < tp[1] - 1e-4 && v[1] > bt[1] + 1e-4) seq.push([v[0], v[1], v[L[0]]]); }); seq.push([bt[0], bt[1], L[0] === 2 ? (bt[2] != null ? bt[2] : autoH(S, bt, 2)) : (bt[3] != null ? bt[3] : autoH(S, bt, 3))]);
      x3.beginPath(); seq.forEach(function (u, i) { var pp = pj(u[0] * QW(), u[1] * QH(), L[2] * zOf(u[2]) * QD()); if (!i) x3.moveTo(pp[0], pp[1]); else x3.lineTo(pp[0], pp[1]); }); x3.strokeStyle = L[1]; x3.lineWidth = 2.5; x3.stroke();
    });
    hd.h.forEach(function (o) {
      var sel = d3 && d3.o && d3.o.t === o.t && d3.o.i === o.i && d3.o.side === o.side, c = o.t === 'c' ? (o.side > 0 ? '#ff5a5a' : '#5a8aff') : (o.side > 0 ? '#38d96a' : '#2ab7b0');
      x3.beginPath(); x3.arc(o.p[0], o.p[1], (o.t === 'c' ? 7 : 5.5) + (sel ? 3 : 0), 0, 6.3); x3.fillStyle = c; x3.fill(); x3.strokeStyle = '#fff'; x3.lineWidth = o.t === 'c' ? 2 : 1.4; x3.stroke();
    });
    x3.fillStyle = '#ffffffcc'; x3.font = '11px sans-serif'; x3.fillText('Red/blue = centre line (front/back)   Green/teal = outline corners', 8, 14);
  }
  function pt3(e) { var r = cv3.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
  function near3(p) { var hd = hnd(), bi = null, bd = 20; hd.h.forEach(function (o) { var d = Math.hypot(o.p[0] - p[0], o.p[1] - p[1]) - (o.t === 'c' ? 3 : 0); if (d < bd) { bd = d; bi = o; } }); return bi; }
  function snap3() { h3.push({ cp: q.cp ? q.cp.slice() : null, V: V.map(function (v) { return v.slice(); }) }); if (h3.length > 40) h3.shift(); }
  cv3.addEventListener('pointerdown', function (e) {
    e.preventDefault(); try { cv3.setPointerCapture(e.pointerId); } catch (x) {} var p = pt3(e); p3[e.pointerId] = p; d3 = null;
    if (Object.keys(p3).length === 2) { var ks = Object.keys(p3), a0 = p3[ks[0]], b0 = p3[ks[1]]; pz3 = { d: Math.hypot(a0[0] - b0[0], a0[1] - b0[1]) || 1, z: ZM3 }; return; }
    if (pz3) return;
    if (m3 === 'add') {
      var S = cpL(), r = yR(), bb = bx(), bd = 26, by = null;
      for (var j = 0; j <= 48; j++) { var y = r[0] + (r[1] - r[0]) * j / 48, cxx = S.length ? hAt3(S.map(function (v) { return [0, v[1], v[0], v[0]]; }), y, 2) : bb[0], u = pj(cxx * QW(), y * QH(), zOf(hAt3(S, y, 2)) * QD()), d = Math.hypot(u[0] - p[0], u[1] - p[1]); if (d < bd) { bd = d; by = [cxx, y]; } }
      if (by) { snap3(); if (!S.length) { S.push([bb[0], r[0], 1, 1], [bb[0], r[1], 1, 1]); } S.push([by[0], by[1], hAt3(S, by[1], 2), hAt3(S, by[1], 3)]); cpS(S); var S2 = cpL(), ni = 0; S2.forEach(function (v, i) { if (Math.abs(v[1] - by[1]) < 0.0006) ni = i; }); d3 = { o: { t: 'c', i: ni, side: 1 }, last: p }; draw3(); return; }
    } else if (m3 === 'del') {
      var o = near3(p); if (o && o.t === 'c') { snap3(); var S3 = cpL(); S3.splice(o.i, 1); cpS(S3); draw3(); } else if (o && o.t === 'v') { snap3(); V[o.i][2] = V[o.i][3] = undefined; push(); draw3(); } return;
    } else { var o2 = near3(p); if (o2) { snap3(); d3 = { o: o2, last: p }; draw3(); return; } }
    d3 = { rot: true, last: p };
  });
  cv3.addEventListener('pointermove', function (e) {
    var p = pt3(e); if (p3[e.pointerId]) p3[e.pointerId] = p;
    if (pz3) { var ks = Object.keys(p3); if (ks.length >= 2) { e.preventDefault(); var a1 = p3[ks[0]], b1 = p3[ks[1]]; ZM3 = Math.max(0.4, Math.min(12, pz3.z * (Math.hypot(a1[0] - b1[0], a1[1] - b1[1]) || 1) / pz3.d)); draw3(); } return; }
    if (!d3) return; e.preventDefault(); var dx = p[0] - d3.last[0], dy = p[1] - d3.last[1]; d3.last = p;
    if (d3.rot) { yaw += dx * 0.012; pit = Math.max(-1.45, Math.min(1.45, pit + dy * 0.012)); draw3(); return; }
    var k = k3(), cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit), rt = dx / k, up = -dy / k;
    var dX = cy * rt + sy * sp * up, dY = cp * up, dZ = sy * rt - cy * sp * up, o = d3.o, sd = o.side, S = cpL(), bb = bx(), r = yR();
    if (o.t === 'c') {
      var v = S[o.i]; if (!v) return; var nz = zOf(sd > 0 ? v[2] : v[3]) * QD() + dZ * sd, nh = hOf(nz / QD());
      v[0] = Math.max(bb[0] - bb[1] * 0.95, Math.min(bb[0] + bb[1] * 0.95, v[0] + dX / QW())); v[1] = Math.max(r[0], Math.min(r[1], v[1] + dY / QH()));
      if (sd > 0) { v[2] = nh; if (sym) v[3] = nh; } else { v[3] = nh; if (sym) v[2] = nh; }
      cpS(S); o.i = S.indexOf(v);
    } else {
      var w = V[o.i]; if (!w) return; var kk = sd > 0 ? 2 : 3, cur = w[kk] != null ? w[kk] : autoH(S, w, kk), nz2 = zOf(cur) * QD() + dZ * sd, nh2 = hOf(nz2 / QD()), pr = mirror ? partner(o.i) : -1, wasAx = onAxis(o.i);
      w[0] = wasAx && mirror ? 0 : w[0] + dX / QW(); w[1] += dY / QH(); w[kk] = nh2; if (sym) w[kk === 2 ? 3 : 2] = nh2;
      if (pr >= 0 && pr !== o.i) { var u = V[pr]; u[0] = -w[0]; u[1] = w[1]; u[kk] = w[kk]; if (sym) u[kk === 2 ? 3 : 2] = w[kk === 2 ? 3 : 2]; }
      push();
    }
    draw3();
  });
  function up3(e) { d3 = null; delete p3[e.pointerId]; if (Object.keys(p3).length < 2) pz3 = null; draw3(); } cv3.addEventListener('pointerup', up3); cv3.addEventListener('pointercancel', up3);
  cv3.addEventListener('wheel', function (e) { e.preventDefault(); ZM3 = Math.max(0.4, Math.min(12, ZM3 * (e.deltaY < 0 ? 1.15 : 1 / 1.15))); draw3(); }, { passive: false });
  var i3 = document.createElement('div'); i3.style.cssText = 'color:#9ab;margin:2px 0'; c3.appendChild(i3);
  var mb3 = {}, r3a = document.createElement('div'); c3.appendChild(r3a);
  function mode3() { i3.textContent = m3 === 'move' ? 'MOVE: drag any dot - it moves in the plane of the screen (Front view: left-right/up-down, Side view: thickness/up-down, Top view: left-right/thickness). Drag empty space to rotate, pinch to zoom.' : m3 === 'add' ? 'ADD: tap the centre line where you want a new centre point, then drag it.' : 'DELETE: tap a centre dot to remove it, or an outline dot to reset its height.'; Object.keys(mb3).forEach(function (k) { mb3[k].style.background = k === m3 ? '#7a5a1f' : '#222a44'; }); sy3.style.background = sym ? '#1f7a3a' : '#222a44'; sh3.textContent = '👁 Dots: ' + (show3 === 'all' ? 'all' : show3 === 'centre' ? 'centre line' : 'outline'); draw3(); }
  [['move', '✋ Move point'], ['add', '➕ Add centre point'], ['del', '🗑 Delete point']].forEach(function (m) { mb3[m[0]] = ieiBtn(r3a, m[1], function () { m3 = m[0]; mode3(); }); });
  var r3b = document.createElement('div'); c3.appendChild(r3b);
  [['Front', 0, 0], ['Side', 1.5708, 0], ['Top', 0, 1.5], ['3D', 0.6, 0.35]].forEach(function (v) { ieiBtn(r3b, '👁 ' + v[0], function () { yaw = v[1]; pit = v[2]; draw3(); }, '#2a4a9a'); });
  ieiBtn(r3b, '🔍＋', function () { ZM3 = Math.min(12, ZM3 * 1.4); draw3(); }); ieiBtn(r3b, '🔍－', function () { ZM3 = Math.max(0.4, ZM3 / 1.4); draw3(); });
  var r3c = document.createElement('div'); c3.appendChild(r3c);
  var sy3 = ieiBtn(r3c, '⇋ Front = Back', function () { sym = !sym; mode3(); });
  var sh3 = ieiBtn(r3c, '👁 Dots: all', function () { show3 = show3 === 'all' ? 'centre' : show3 === 'centre' ? 'side' : 'all'; mode3(); });
  ieiBtn(r3c, '↶ Undo', function () { if (!h3.length) return; var h = h3.pop(); V = h.V; if (h.cp) q.cp = h.cp; else delete q.cp; push(); draw3(); });
  ieiBtn(r3c, 'Reset centre line', function () { snap3(); delete q.cp; kick(); draw3(); });
  ieiBtn(r3c, 'Reset heights', function () { snap3(); V.forEach(function (v) { v[2] = v[3] = undefined; }); push(); draw3(); });
  var sl3 = ieiSlide(c3, 'Ridge (low-poly)', 0, 0.9, 0.05, q.rg || 0, function (v) { if (v < 0.03) delete q.rg; else q.rg = +v.toFixed(2); cb.commit(); draw3(); });
  var se3 = ieiSlide(c3, 'Sharp edges', 0, 1, 0.05, q.se || 0, function (v) { if (v < 0.03) delete q.se; else q.se = +v.toFixed(2); cb.commit(); draw3(); });
  var hint3 = document.createElement('div'); hint3.style.cssText = 'color:#9ab;margin-top:2px'; hint3.textContent = 'Every dot can be moved in any direction. Outline (green/teal) dots move that corner and set how thick the blade is there (low = sharp edge). Centre (red/blue) dots shape the ridge. Turn Mirror on in the Outline tab to move both sides together.'; c3.appendChild(hint3);
  function setTab(t) {
    tab = t; c2.style.display = t === 'o' ? '' : 'none'; c3.style.display = t === 'd' ? '' : 'none'; tb.o.style.background = t === 'o' ? '#7a5a1f' : '#222a44'; tb.d.style.background = t === 'd' ? '#7a5a1f' : '#222a44';
    if (t === 'd') { if (!(q.rg > 0.02)) { q.rg = 0.5; cb.commit(); } sl3.value = q.rg || 0; sl3.dispatchEvent(new Event('input')); se3.value = q.se || 0; se3.dispatchEvent(new Event('input')); wrap3.style.width = W + 'px'; wrap3.style.height = H + 'px'; cv3.width = W; cv3.height = H; mode3(); } else { sl2.value = q.rg || 0; sl2.dispatchEvent(new Event('input')); se2.value = q.se || 0; se2.dispatchEvent(new Event('input')); draw(); }
  }
  var tb = { o: ieiBtn(tabs, '✏ Outline (2D)', function () { setTab('o'); }), d: ieiBtn(tabs, '🧊 3D points', function () { setTab('d'); }) };
  var oldSize = size; size = function () { oldSize(); if (cv3) { wrap3.style.width = W + 'px'; wrap3.style.height = H + 'px'; cv3.width = W; cv3.height = H; } };
  var r3 = document.createElement('div'); r3.style.marginTop = '4px'; sh.d.appendChild(r3); ieiBtn(r3, 'Done', function () { sh.close(); cb.commit(); cb.rerender(); }, '#1f7a3a');
  size(); modeBtns(); setTab('o'); cb.commit(); return sh;
}
