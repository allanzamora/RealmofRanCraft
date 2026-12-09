/* fx.js - floating text, particles, rings, sound, log, timers */
/* =====================================================================
   FX, FLOATING TEXT, SOUND
   ===================================================================== */
var fxList = [];
var floaters = [];
var floatLayer = $('floaters');
var _v = new THREE.Vector3();

function spawnText(str, pos, cls, yOff) {
  var el = h('div', 'fl ' + cls, str, floatLayer);
  var f = { el: el, pos: new THREE.Vector3(pos.x + rand(-0.3, 0.3), pos.y + (yOff || 1.8), pos.z), t: 0, dur: 0.95 };
  floaters.push(f);
  if (floaters.length > 40) { var o = floaters.shift(); if (o.el.parentNode) o.el.parentNode.removeChild(o.el); }
}
function updateFloaters(dt) {
  for (var i = floaters.length - 1; i >= 0; i--) {
    var f = floaters[i]; f.t += dt;
    if (f.t >= f.dur) { if (f.el.parentNode) f.el.parentNode.removeChild(f.el); floaters.splice(i, 1); continue; }
    _v.copy(f.pos); _v.y += f.t * 1.3; _v.project(camera);
    if (_v.z > 1) { f.el.style.display = 'none'; continue; }
    f.el.style.display = 'block';
    var x = (_v.x * 0.5 + 0.5) * window.innerWidth, y = (-_v.y * 0.5 + 0.5) * window.innerHeight;
    f.el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) translate(-50%,-50%)';
    f.el.style.opacity = f.t > f.dur * 0.6 ? String(1 - (f.t - f.dur * 0.6) / (f.dur * 0.4)) : '1';
  }
}

var particleGeo = new THREE.BoxGeometry(0.09, 0.09, 0.09);
var particleMats = {};
function burst(pos, color, n, speed, up) {
  if (lowFx()) return;
  if (fxList.length > 70) return;
  n = Math.max(1, Math.round(n * 0.35));      // lighter skill effects: fewer sparks
  if (!particleMats[color]) particleMats[color] = new THREE.MeshBasicMaterial({ color: color });
  for (var i = 0; i < n; i++) {
    var m = new THREE.Mesh(particleGeo, particleMats[color]);
    m.position.set(pos.x, pos.y, pos.z);
    scene.add(m);
    var vx = rand(-1, 1) * speed, vy = rand(0.3, 1) * (up || speed), vz = rand(-1, 1) * speed;
    fxList.push({ t: 0, dur: rand(0.4, 0.8), obj: m, shared: true, update: (function (m, vx, vy, vz) {
      return function (k, dt) { vy -= 9 * dt; m.position.x += vx * dt; m.position.y += vy * dt; m.position.z += vz * dt; m.scale.setScalar(1 - k); };
    })(m, vx, vy, vz) });
  }
}
var RINGN = 0;
function ringFx(x, z, radius, color, dur) {      // also drawn on Low graphics: it is the only skill effect left there (a ground wave shows where a skill lands)
  RINGN++; var lo = lowFx(); if (lo && fxList.length > 40) return;
  var m = new THREE.Mesh(new THREE.RingGeometry(lo ? 0.75 : 0.85, 1, lo ? 24 : 40), new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, 0.08, z); scene.add(m);
  fxList.push({ t: 0, dur: lo ? Math.max(dur, 0.7) : dur, obj: m, ground: true, update: function (k) { var s = lerp(0.3, radius, ease(k)); m.scale.set(s, s, s); m.material.opacity = 0.9 * (1 - k); } });
}
function slashFx(x, z, yaw, color, radius, arc) {
  if (lowFx()) return;
  var g = new THREE.Group();
  var m = new THREE.Mesh(new THREE.RingGeometry(radius * 0.45, radius, 28, 1, -arc / 2, arc), new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; g.add(m);
  g.position.set(x, 0.9, z); g.rotation.y = yaw - Math.PI / 2; scene.add(g);
  fxList.push({ t: 0, dur: 0.28, obj: g, geoOwner: m, update: function (k) { m.material.opacity = 0.85 * (1 - k); var s = 0.85 + 0.25 * k; g.scale.set(s, s, s); } });
}
/* "slide slash": an upright diagonal crescent that sweeps across the front of the hero. side = -1: starts on the LEFT and slides right (2nd hit), +1: starts on the RIGHT and slides left (3rd hit) */
function slideSlashFx(x, z, yaw, color, size, side) {
  if (lowFx()) return;
  var g = new THREE.Group(), arc = Math.PI * 0.85, r = 1.5 * size;
  var m1 = new THREE.Mesh(new THREE.RingGeometry(r * 0.62, r, 28, 1, -arc / 2, arc), new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }));
  var m2 = new THREE.Mesh(new THREE.RingGeometry(r * 0.9, r * 0.98, 28, 1, -arc * 0.45, arc * 0.9), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false }));
  var inner = new THREE.Group(); inner.add(m1); inner.add(m2); inner.rotation.z = side < 0 ? Math.PI - 0.6 : 0.6; g.add(inner);      // the crescent leads the way it slides (local +x = the hero's left)
  var rx = -Math.cos(yaw), rz = Math.sin(yaw), fx = Math.sin(yaw), fz = Math.cos(yaw);           // the hero's right-hand and forward directions
  g.rotation.y = yaw; scene.add(g);
  function place(lat) { g.position.x = x + fx * 1.2 + rx * lat; g.position.z = z + fz * 1.2 + rz * lat; }
  place(side * 1.5); g.position.y = 1.2;
  fxList.push({ t: 0, dur: 0.32, obj: g, geoOwner: m1, update: function (k) {
    place(lerp(side * 1.5, -side * 1.2, ease(k)));       // slides from one side across to the other
    var s = 0.8 + 0.4 * k; g.scale.set(s, s, s); m1.material.opacity = 0.9 * (1 - k * k); m2.material.opacity = 0.95 * (1 - k);
  } });
}
function pillarFx(x, z, color) {
  if (lowFx()) return;
  var m = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 8, 20, 1, true), new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false }));
  m.position.set(x, 4, z); scene.add(m);
  fxList.push({ t: 0, dur: 1.2, obj: m, update: function (k) { m.material.opacity = 0.6 * (1 - k); m.scale.set(1 - k * 0.6, 1 + k * 0.4, 1 - k * 0.6); } });
}
function updateFx(dt) {
  if (typeof meAnimUpdate === 'function') meAnimUpdate(dt);
  for (var i = fxList.length - 1; i >= 0; i--) {
    var f = fxList[i]; f.t += dt;
    if (f.obj && !f.ground && f.obj.visible !== !lowFx()) f.obj.visible = !lowFx();      // Low graphics: skill effects stay hidden (not rendered)
    var k = Math.min(1, f.t / f.dur);
    f.update(k, dt);
    if (TERR.on && f.obj) { try { if (!f.gcL) f.gcL = groundList(f.obj); if (f.gcL.length) groundFitAll(f.gcL, 0.07); } catch (e) { f.gcL = []; } }      // skill circles follow the hills
    if (!f.liteDone && f.obj && !f.ground) { f.liteDone = true; try { f.obj.traverse(function (o) { if (o.isMesh && o.material && o.material.transparent && o.material.opacity < 0.4 && o.material.opacity > 0.05 && !o.userData.keepFx) o.visible = false; }); } catch (e) {} }      // lighter skill effects: hide the faint see-through glow shells
    if (!f.fyDone) {      // skill effects are authored for flat ground: lift each one to the floor/stairs/block surface where it happens (measured after its first update so beams/balls that start at 0,0 are placed first)
      f.fyDone = true;
      var op = f.obj && f.obj.position, by = 0;
      if (FL.on && f.obj && f.obj.parent === scene) by = (Math.abs(op.x) + Math.abs(op.z) < 0.01) ? fxBase(P.pos.x, P.pos.z) : fxBase(op.x, op.z);
      if (by > 0.01) { var rg = new THREE.Group(); rg.position.y = by; scene.remove(f.obj); rg.add(f.obj); scene.add(rg); f.root = rg; }
    }
    if (f.t >= f.dur) {
      scene.remove(f.root || f.obj);
      if (!f.shared) {
        var mesh = f.geoOwner || f.obj;
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) mesh.material.dispose();
      }
      fxList.splice(i, 1);
    }
  }
}

var actx = null;
function unlockAudio() {
  if (!S.sound) return;
  try {
    if (!actx) { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; actx = new AC(); }
    if (actx.state === 'suspended') actx.resume();
  } catch (e) {}
}
function tone(f0, f1, dur, type, vol, delay) {
  if (!S.sound || !actx) return;
  try {
    var t0 = actx.currentTime + (delay || 0);
    var o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(actx.destination); o.start(t0); o.stop(t0 + dur + 0.02);
  } catch (e) {}
}
/* Custom skill / attack sounds: SKILL_ANIMS[id].snd = 1..39 plays src/music/mu_01.mp3 .. mu_39.mp3 (sndv volume 0-1, sndl max length in seconds (0 = whole file), sndd delay in seconds) */
var SND_BASE = 'src/music/', sndCache = {}, sndLast = null, sndTimer = 0;
function sndToast(msg) {
  try { var d = document.createElement('div'); d.textContent = msg; d.style.cssText = 'position:fixed;left:8px;right:8px;top:8px;z-index:99999;background:#7a1f1f;color:#fff;font:13px sans-serif;padding:8px;border-radius:8px;pointer-events:none'; document.body.appendChild(d); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 5000); } catch (e) {}
}
function playSndFile(n, vol, len, force) {
  if ((!S.sound && !force) || !(n >= 1 && n <= 39)) return;
  try {
    var f = SND_BASE + 'mu_' + (n < 10 ? '0' : '') + n + '.mp3', a = sndCache[f]; if (!a) { a = sndCache[f] = new Audio(f); a.addEventListener('error', function () { delete sndCache[f]; if (typeof SE !== 'undefined' && SE.on) sndToast('Cannot load ' + a.src + ' - check the file exists next to the page (src/music/)'); }); }
    if (sndLast && sndLast !== a) { try { sndLast.pause(); } catch (e) {} }
    a.volume = Math.max(0, Math.min(1, vol == null ? 1 : vol)); try { a.currentTime = 0; } catch (e) {}
    var p = a.play(); if (p && p.catch) p.catch(function (er) { if (typeof SE !== 'undefined' && SE.on) sndToast('Sound blocked/failed: ' + (er && er.name) + ' (' + a.src + ')'); }); sndLast = a;
    clearTimeout(sndTimer); if (len > 0) sndTimer = setTimeout(function () { try { a.pause(); } catch (e) {} }, len * 1000);
  } catch (e) {}
}
function playSkillSound(id) {
  var a = (typeof SKILL_ANIMS !== 'undefined') && SKILL_ANIMS[id]; if (!a || !a.snd) return;
  if (a.sndd > 0) setTimeout(function () { playSndFile(a.snd, a.sndv, a.sndl); }, a.sndd * 1000); else playSndFile(a.snd, a.sndv, a.sndl);
}
function sfx(name) {
  switch (name) {
    /* swing / hit / crit / skill / zap: the default attack sounds were removed - skills and basic attacks use their own music (Skill Editor -> Timing -> Sound) */
    case 'hurt': tone(160, 55, 0.18, 'sawtooth', 0.07); break;
    case 'heal': tone(500, 900, 0.3, 'sine', 0.06); tone(700, 1200, 0.3, 'sine', 0.04, 0.12); break;
    case 'coin': tone(900, 1400, 0.1, 'square', 0.035); break;
    case 'level': tone(520, 520, 0.14, 'triangle', 0.07); tone(660, 660, 0.14, 'triangle', 0.07, 0.14); tone(880, 880, 0.3, 'triangle', 0.07, 0.28); break;
    case 'ui': tone(600, 800, 0.06, 'square', 0.03); break;
  }
}

/* =====================================================================
   LOG / HUD HELPERS
   ===================================================================== */
var logEl = $('log');
function log(text, color) {
  var d = h('div', null, text, logEl);
  if (color) d.style.color = color;
  while (logEl.children.length > 6) logEl.removeChild(logEl.firstChild);
  setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 9000);
}
var timers = [];
function schedule(delay, fn) { timers.push({ t: delay, fn: fn }); }
function updateTimers(dt) {
  for (var i = timers.length - 1; i >= 0; i--) {
    timers[i].t -= dt;
    if (timers[i].t <= 0) { var f = timers[i].fn; timers.splice(i, 1); f(); }
  }
}
var gameTime = 0;
function inCombat() { return gameTime - P.lastCombat < 5; }


/* ---------- thrown projectiles (cards / cameras) ---------- */
var thrown = [];
/* ranged mob projectiles (Mobs Editor 'Attack type'): key -> look */
var THROW_KINDS = { fire: { n: 'Fireball', c: 0xff5a1a, g: 'ball', glow: 1 }, ice: { n: 'Ice shard', c: 0x66e0ff, g: 'ball', glow: 1 }, poison: { n: 'Poison glob', c: 0x66ff44, g: 'ball', glow: 1 }, magic: { n: 'Magic orb', c: 0xb066ff, g: 'ball', glow: 1 }, bolt: { n: 'Lightning bolt', c: 0xfff066, g: 'bolt', glow: 1 }, arrow: { n: 'Arrow', c: 0xd8b070, g: 'arrow', glow: 0 }, rock: { n: 'Rock', c: 0x8a7a68, g: 'rock', glow: 0 } };
function throwFx(kind, from, onHit) {
  var mesh;
  if (kind === 'camera') { mesh = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.34, 0.3), new THREE.MeshStandardMaterial({ color: 0x1c1c22, emissive: 0x2a8cff, emissiveIntensity: 0.5 })); }
  else if (THROW_KINDS[kind]) { var tk = THROW_KINDS[kind], tg = tk.g === 'ball' ? new THREE.SphereGeometry(0.3, 10, 8) : (tk.g === 'arrow' ? new THREE.BoxGeometry(0.07, 0.07, 0.95) : (tk.g === 'bolt' ? new THREE.BoxGeometry(0.14, 0.14, 1.1) : new THREE.BoxGeometry(0.5, 0.45, 0.5))); mesh = new THREE.Mesh(tg, new THREE.MeshStandardMaterial({ color: tk.c, emissive: tk.glow ? tk.c : 0x000000, emissiveIntensity: tk.glow ? 0.9 : 1 })); }
  else { mesh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.6, 0.04), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xff2e7e, emissiveIntensity: 0.55 })); }
  mesh.position.set(from.x, (from.y || 0) + 1.5, from.z); scene.add(mesh); thrown.push({ m: mesh, cb: onHit, t: 0 });
}
function updateThrown(dt) {
  for (var i = thrown.length - 1; i >= 0; i--) {
    var o = thrown[i], m = o.m, dx = P.pos.x - m.position.x, dz = P.pos.z - m.position.z, dy = (P.pos.y || 0) + 1.1 - m.position.y, d = Math.hypot(dx, dz, dy);
    o.t += dt; var step = 24 * dt;
    if (d <= step + 0.4 || o.t > 2) { scene.remove(m); m.geometry.dispose(); m.material.dispose(); thrown.splice(i, 1); if (o.t <= 2 && o.cb) o.cb(); continue; }
    m.position.x += dx / d * step; m.position.y += dy / d * step; m.position.z += dz / d * step; m.rotation.y += dt * 16; m.rotation.z += dt * 9;
  }
}
