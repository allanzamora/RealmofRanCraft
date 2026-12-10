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
function ieiDrawDialog(onAdd) {
  var m = ieiModal('Draw a picture'), N = IEI_MAX, SZ = Math.min(300, Math.floor(window.innerWidth * 0.8));
  var wrap = document.createElement('div'); wrap.style.cssText = 'width:' + SZ + 'px;height:' + SZ + 'px;margin:0 auto;border-radius:8px;touch-action:none;' + IEI_CHECK; m.b.appendChild(wrap);
  var cv = document.createElement('canvas'); cv.width = cv.height = N; cv.style.cssText = 'width:100%;height:100%;touch-action:none;image-rendering:pixelated;cursor:crosshair'; wrap.appendChild(cv);
  var ctx = cv.getContext('2d'), col = document.createElement('input'), sz = document.createElement('input'), er = false, hist = [], pen = null;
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
  ieiBtn(row, 'Add to item', function () { var r = ieiFinish(cv); if (!r) { alert('Draw something first.'); return; } m.close(); onAdd(r); }, '#1f7a3a'); ieiBtn(row, 'Cancel', m.close);
}
/* new costume item: name, slot, price (Diamonds), starting stats */
var IEI_SLOTS = [['weapon', 'Weapon'], ['helmet', 'Helmet'], ['armor', 'Armor'], ['pants', 'Pants'], ['gloves', 'Gloves'], ['wings', 'Wings']];
var IEI_STATS = [['atk', 'Attack'], ['hp', 'HP'], ['def', 'Defence'], ['hpRegen', 'HP regen/s'], ['mpRegen', 'MP regen/s'], ['spd', 'Move Speed'], ['exp', 'EXP %'], ['cdmg', 'Crit Damage']];
function ieiNewItemDialog(onCreate) {
  var m = ieiModal('Create a new costume item'), nm = document.createElement('input'), sl = document.createElement('select'), pr = document.createElement('input');
  nm.type = 'text'; nm.placeholder = 'Item name'; nm.style.cssText = 'flex:1;min-width:0;padding:6px;background:#0b0d14;color:#fff;border:1px solid #556;border-radius:6px'; ieiRow(m.b, 'Name', nm);
  sl.style.cssText = 'padding:6px;background:#0b0d14;color:#fff;border:1px solid #556;border-radius:6px'; IEI_SLOTS.forEach(function (s) { var o = document.createElement('option'); o.value = s[0]; o.textContent = s[1]; sl.appendChild(o); }); ieiRow(m.b, 'Slot', sl);
  pr.type = 'number'; pr.value = 100; pr.style.cssText = 'width:110px;padding:6px;background:#0b0d14;color:#fff;border:1px solid #556;border-radius:6px'; ieiRow(m.b, 'Price (💎 Diamonds)', pr);
  var ins = {}; IEI_STATS.forEach(function (s) { var i = document.createElement('input'); i.type = 'number'; i.value = 0; i.style.cssText = 'width:110px;padding:6px;background:#0b0d14;color:#fff;border:1px solid #556;border-radius:6px'; ins[s[0]] = i; ieiRow(m.b, s[1], i); });
  var note = document.createElement('div'); note.style.cssText = 'color:#9ab'; note.textContent = 'It appears in the Costume Shop (paid in Diamonds). Everything here can be changed later in the Stats tab; then build its look in the Design and Shapes tabs.'; m.b.appendChild(note);
  var row = document.createElement('div'); m.b.appendChild(row);
  ieiBtn(row, 'Create', function () {
    var name = nm.value.trim(); if (!name) { alert('Type a name first.'); return; }
    var id = 'cos_ed_' + name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 20) + '_' + Math.floor(Math.random() * 9000 + 1000), st = {};
    IEI_STATS.forEach(function (s) { var v = +ins[s[0]].value || 0; if (v) st[s[0]] = v; });
    m.close(); onCreate({ id: id, slot: sl.value, name: name.slice(0, 28), price: Math.max(0, +pr.value | 0), st: st });
  }, '#1f7a3a'); ieiBtn(row, 'Cancel', m.close);
}
