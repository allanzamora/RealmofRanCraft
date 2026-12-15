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
      var r2 = document.createElement('div'); sh.d.appendChild(r2);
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
