/* skilled_ui.js - Skill Animation Editor (three_bundle_skill_editor.html only): edit a skill's body pose keyframes, effects and timing, preview it on the live character, Save code -> paste into skill_anims.js */
var SE = { on: false, id: 'slash', sel: 0, t: 0, tab: 'motion', loop: false, busy: 0, view: 0, dummy: null, msg: '' };
function seAn(create) { var a = SKILL_ANIMS[SE.id]; if (!a && create) a = SKILL_ANIMS[SE.id] = { dur: 0.6 }; return a; }
function seVec(o) { var v = [0]; SK_CH.forEach(function (c) { v.push(o && o[c[0]] != null ? o[c[0]] : c[2]); }); return v; }
function seSlashKeys() { var ks = [], T = [0, 0.14, 0.28, 0.41, 0.55, 0.78, 1]; T.forEach(function (k) { var p = slashPose(k), v = seVec({ aR: p[0], eR: p[1], tw: p[2], lean: p[3], lunge: p[4], aL: -0.41 }); v[0] = k; ks.push(v); }); return ks; }
function seCastKeys() { var ks = []; [0, 0.2, 0.4, 0.6, 0.8, 1].forEach(function (k) { var s = Math.sin(Math.min(1, k * 1.2) * Math.PI), v = seVec({ aR: -2.5 * s - 0.2 * (1 - s), aL: -2.5 * s, eR: -0.5, eL: -0.4, headX: -0.3 * s, lean: -0.1 * s }); v[0] = k; ks.push(v); }); return ks; }
function seSpinKeys() { var ks = []; [0, 0.25, 0.5, 0.75, 1].forEach(function (k) { var v = seVec({ yaw: k * 6.283, aR: -1.4, eR: -0.2, aL: -1.4, eL: -0.2, armRZ: 0.6, armLZ: -0.6, lean: 0.15 }); v[0] = k; ks.push(v); }); return ks; }
function seSk() { return SKILLS[SE.id] || { name: SE.id, cd: 0.6, mp: 0, color: 0xfff2a0 }; }
function seBK() { return basicKind(SE.id); }
function seWeapon(bow) { try { P.equip.weapon = bow ? 'bow1' : 'weapon0'; applyEquipVisuals(); } catch (e) {} }
function seNeutralKeys() { var a = seVec(), b = seVec(); b[0] = 1; return [a, b]; }
function seHold() {
  var a = seAn(), bk = seBK(); if (SE.busy > performance.now() || !P.c) return;
  if (bk === 'w') { if (a && a.keys && a.keys.length) { P.c.anim = null; P.c.demo = { spd: SE.id === 'mv_run' ? 5.6 : 2.6, phase: SE.t * TAU / (a.rate || 1) }; } else P.c.demo = null; return; }
  if (P.c.demo) P.c.demo = null;
  if (a && a.keys && a.keys.length) { var c = P.c.anim, ty = bk === 'b' ? 'shoot' : 'cast'; if (!c || !c.hold || c.keys !== a.keys) P.c.anim = { type: ty, t: 0, dur: a.dur || 0.6, keys: a.keys, hold: true }; P.c.anim.t = SE.t * (a.dur || 0.6); P.c.anim.dur = a.dur || 0.6; } else if (P.c.anim && P.c.anim.hold) P.c.anim = null;
}
function seCommit() { skAnimApply(SE.id); try { localStorage.setItem('se_wip', JSON.stringify(SKILL_ANIMS)); } catch (e) {} }
function seLoadWip() { try { var w = JSON.parse(localStorage.getItem('se_wip') || 'null'); if (w) for (var k in w) if (!SKILL_ANIMS[k]) SKILL_ANIMS[k] = w[k]; skAnimApplyAll(); } catch (e) {} }
function seReset() { P.pos.set(0, 0, 7); P.c.g.rotation.y = Math.PI; P.dest = null; P.dash = 0; P.mp = maxMp(); P.hp = maxHp(); P.skcd = {}; P.xp = 0; if (SE.dummy) { SE.dummy.pos.set(0, 0, 0.5); SE.dummy.spawn && SE.dummy.spawn.set(0, 0, 0.5); SE.dummy.hp = SE.dummy.maxHp || 1e15; if (SE.dummy.state === 'dead') SE.dummy.state = 'idle'; P.target = SE.dummy; } }
function sePlay() {
  var a = seAn(), bk = seBK(); P.c.anim = null; P.c.demo = null; seReset();
  if (bk) {
    seWeapon(bk === 'b');
    if (bk === 'w') { P.c.demo = { spd: SE.id === 'mv_run' ? 5.6 : 2.6 }; SE.busy = performance.now() + 4000; return; }
    SE.busy = performance.now() + ((a && a.dur) || 0.6) * 1000 + 900;
    try { P.cd.atk = 0; if (bk === 'm') { P.combo = +SE.id.slice(-1) - 1; P.comboT = gameTime; } tryBasic(); } catch (e) { SE.msg = 'Error: ' + e.message; }
    return;
  }
  seWeapon(false); var sk = SKILLS[SE.id]; SE.busy = performance.now() + ((a && a.dur) || 0.6) * 1000 + ((a && a.pre) || 0) * 1000 + 1800;
  try { useSkill(SE.id); } catch (e) { SE.msg = 'Error: ' + e.message; }
}
function seCode() {
  var out = ['/* >>> SKILL ANIMS >>> */', "var SKILL_ANIMS = (typeof SKILL_ANIMS !== 'undefined' && SKILL_ANIMS) || {};"], n = 0;
  BASIC_IDS.map(function (b) { return b[0]; }).concat(SKILL_ORDER).concat(Object.keys(SKILLS).filter(function (k) { return SKILL_ORDER.indexOf(k) < 0; })).forEach(function (id) {
    var a = SKILL_ANIMS[id]; if (!a) return; var o = {}, has = false;
    for (var k in a) { if (a[k] == null) continue; if (k === 'keys') { if (!a.keys || !a.keys.length) continue; o.keys = a.keys.map(function (r) { return r.map(function (x) { return +x.toFixed(3); }); }); has = true; } else { o[k] = a[k]; if (k !== 'dur') has = true; } }
    if (!has) return; out.push('SKILL_ANIMS[' + JSON.stringify(id) + '] = ' + JSON.stringify(o) + ';'); n++;
  });
  out.push('/* <<< SKILL ANIMS <<< */'); return { text: out.join('\n'), n: n };
}
function seHex(n) { return '#' + ('000000' + (n >>> 0).toString(16)).slice(-6); }
function seDialog(title, text, ro, onOk) {
  var d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:400;background:#000c;display:flex;align-items:center;justify-content:center;pointer-events:auto';
  var b = document.createElement('div'); b.style.cssText = 'width:94vw;max-height:88vh;background:#161b2e;border:1px solid #556;border-radius:10px;padding:10px;color:#fff;font:12px sans-serif;display:flex;flex-direction:column;gap:6px'; d.appendChild(b);
  var h = document.createElement('div'); h.style.cssText = 'font-weight:700;font-size:14px'; h.textContent = title; b.appendChild(h);
  var ta = document.createElement('textarea'); ta.value = text; ta.readOnly = !!ro; ta.style.cssText = 'height:46vh;background:#0b0d14;color:#cfe;border:1px solid #556;border-radius:6px;font:11px monospace;padding:6px'; b.appendChild(ta);
  var row = document.createElement('div'); b.appendChild(row);
  function btn(l, f, bg) { var x = document.createElement('button'); x.textContent = l; x.style.cssText = 'padding:8px 12px;margin:2px;border-radius:7px;border:1px solid #556;background:' + (bg || '#222a44') + ';color:#fff;font-weight:700'; x.addEventListener('click', f); row.appendChild(x); }
  if (ro) btn('Copy all', function () { ta.focus(); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} if (!ok && navigator.clipboard) navigator.clipboard.writeText(ta.value).catch(function () {}); h.textContent = title + ' - copied'; }, '#1f7a3a');
  else btn('Apply', function () { try { onOk(ta.value); document.body.removeChild(d); } catch (e) { h.textContent = 'Error: ' + e.message; } }, '#1f7a3a');
  btn('Close', function () { document.body.removeChild(d); });
  document.body.appendChild(d); return d;
}
function openSkillEditor() {
  if (SE.on) return; SE.on = true; seLoadWip(); ui.open = 'skilled';
  var root = document.createElement('div'); root.id = 'skilled'; root.style.cssText = 'position:fixed;inset:0;z-index:200;pointer-events:none;font:12px sans-serif;color:#fff;display:flex;flex-direction:column;justify-content:space-between'; document.body.appendChild(root);
  function mk(tag, css, text, parent) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; (parent || root).appendChild(e); return e; }
  var bcss = 'padding:7px 9px;margin:2px;border-radius:7px;border:1px solid #556;background:#222a44;color:#fff;font-size:12px;font-weight:700';
  function B(l, f, p, bg) { var b = mk('button', bcss, l, p); if (bg) b.style.background = bg; b.addEventListener('click', f); return b; }
  var top = mk('div', 'pointer-events:auto;background:#161bde0;background:rgba(22,27,46,.92);padding:4px;display:flex;flex-wrap:wrap;align-items:center');
  var sel = mk('select', 'max-width:42vw;padding:6px;background:#222a44;color:#fff;border:1px solid #556;border-radius:6px;font-weight:700', null, top);
  BASIC_IDS.forEach(function (b) { var o = document.createElement('option'); o.value = b[0]; o.textContent = b[1]; sel.appendChild(o); });
  SKILL_ORDER.forEach(function (id) { var o = document.createElement('option'); o.value = id; o.textContent = (SKILLS[id].emoji || '') + ' ' + SKILLS[id].name; sel.appendChild(o); });
  sel.addEventListener('change', function () { SE.id = sel.value; P.c.demo = null; seWeapon(seBK() === 'b'); SE.sel = 0; SE.t = 0; P.c.anim = null; SE.busy = 0; render(); });
  B('▶ Play', sePlay, top, '#2a4a9a'); var lp = B('🔁 Loop: off', function () { SE.loop = !SE.loop; lp.textContent = '🔁 Loop: ' + (SE.loop ? 'on' : 'off'); }, top);
  B('👁 View', function () { SE.view = (SE.view + 1) % 4; cam.yaw = [0, 1.57, 3.14, -1.57][SE.view]; }, top);
  function zoom(f) { cam.dist = Math.max(2, Math.min(90, cam.dist * f)); }
  function holdBtn(l, f) { var b = B(l, function () {}, top, '#3a3a6a'), iv = null; b.style.fontSize = '15px'; function st() { zoom(f); clearInterval(iv); iv = setInterval(function () { zoom(f); }, 70); } function sp() { clearInterval(iv); } b.addEventListener('pointerdown', function (e) { e.preventDefault(); st(); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { b.addEventListener(ev, sp); }); return b; }
  holdBtn('🔍＋', 0.96); holdBtn('🔍－', 1.04);
  B('⤢ Fit', function () { cam.dist = 22; cam.pitch = 0.45; }, top);
  document.addEventListener('wheel', function (e) { if (!SE.on || e.target.closest('#skilled > div')) return; zoom(e.deltaY > 0 ? 1.1 : 0.9); }, { passive: true });
  var pz = 0; document.addEventListener('touchmove', function (e) { if (e.touches.length !== 2 || e.target.closest('#skilled > div')) return; var d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); if (pz) zoom(pz / d); pz = d; }, { passive: true });
  document.addEventListener('touchend', function () { pz = 0; }, { passive: true });
  B('💾 Save code', function () { var c = seCode(); seDialog('Save code (' + c.n + ' skills edited) - paste over the block in skill_anims.js', c.text, true); }, top, '#1f7a3a');
  B('📥 Load code', function () { seDialog('Paste a saved block here', '', false, function (t) { (0, eval)(t); skAnimApplyAll(); render(); }); }, top);
  B('✖ Reset skill', function () { delete SKILL_ANIMS[SE.id]; skAnimApply(SE.id); P.c.anim = null; SE.sel = 0; render(); }, top);
  var spacer = mk('div', 'flex:1;pointer-events:none');
  var panel = mk('div', 'pointer-events:auto;background:rgba(16,20,36,.95);height:46vh;overflow-y:auto;padding:6px;border-top:2px solid #445;touch-action:pan-y'); var body = panel;
  function field(label, parent, input) { var r = mk('div', 'display:flex;align-items:center;gap:6px;margin:3px 0', null, parent); mk('span', 'width:104px;flex:none;font-size:11px;color:#bcd', label, r); r.appendChild(input); return r; }
  function slider(min, max, step, val, fn, parent, label) {
    var r = mk('div', 'display:flex;align-items:center;gap:6px;margin:2px 0', null, parent); mk('span', 'width:104px;flex:none;font-size:11px;color:#bcd', label, r);
    var s = mk('input', 'flex:1;min-width:0', null, r); s.type = 'range'; s.min = min; s.max = max; s.step = step; s.value = val; var n = mk('span', 'width:42px;text-align:right;font-size:11px', (+val).toFixed(2), r);
    s.addEventListener('input', function () { n.textContent = (+s.value).toFixed(2); fn(+s.value); }); return s;
  }
  function soundUI() {
    var a = seAn(), sn = mk('select', 'padding:7px;background:#222a44;color:#fff;border:1px solid #556;border-radius:6px', null, null);
    var o0 = document.createElement('option'); o0.value = 0; o0.textContent = 'None (silent)'; sn.appendChild(o0);
    for (var i = 1; i <= 39; i++) { var o = document.createElement('option'); o.value = i; o.textContent = 'Music ' + (i < 10 ? '0' : '') + i + '  (mu_' + (i < 10 ? '0' : '') + i + '.mp3)'; sn.appendChild(o); }
    sn.value = (a && a.snd) || 0;
    mk('div', 'color:#ffd54f;margin:8px 0 2px;font-weight:700', '🎵 Sound (replaces the old default attack sound)', body); field('Sound file', body, sn);
    sn.addEventListener('change', function () { var an = seAn(true); if (+sn.value) an.snd = +sn.value; else { delete an.snd; delete an.sndv; delete an.sndl; delete an.sndd; } seCommit(); render(); if (an.snd) playSndFile(an.snd, an.sndv, an.sndl, true); });
    if (a && a.snd) {
      slider(0, 1, 0.05, a.sndv != null ? a.sndv : 1, function (v) { seAn(true).sndv = v; seCommit(); }, body, 'Volume');
      slider(0, 10, 0.5, a.sndl || 0, function (v) { seAn(true).sndl = v; seCommit(); }, body, 'Stop after (s) 0=full');
      slider(0, 1.5, 0.05, a.sndd || 0, function (v) { seAn(true).sndd = v; seCommit(); }, body, 'Start delay (s)');
      B('▶ Test sound', function () { var q = seAn(); playSndFile(q.snd, q.sndv, q.sndl, true); }, body);
    }
    mk('div', 'color:#9ab;margin:4px 0', 'Put your files at src/music/mu_01.mp3 ... mu_39.mp3 next to the game. Save code stores the choice. Basic attacks use the same setting.', body);
  }
  function render() {
    body.innerHTML = ''; sel.value = SE.id; var a = seAn(), sk = seSk(), bk = seBK();
    var tabs = mk('div', 'display:flex;margin-bottom:4px', null, body);
    [['motion', '🕺 Motion'], ['fx', '✨ Effects'], ['time', '⏱ Timing']].forEach(function (t) { var b = B(t[1], function () { SE.tab = t[0]; render(); }, tabs); b.style.flex = '1'; if (SE.tab === t[0]) b.style.background = '#2a4a9a'; });
    if (SE.msg) mk('div', 'color:#ffd54f;margin:2px 0', SE.msg, body);
    if (SE.tab === 'motion') {
      var keys = a && a.keys, dur = (a && a.dur) || 0.6;
      var sc = slider(0, 1, 0.01, SE.t, function (v) { SE.t = v; SE.busy = 0; seHold(); }, body, 'Scrub (time)');
      var kr = mk('div', 'display:flex;flex-wrap:wrap;margin:3px 0', null, body);
      if (bk === 'w' && keys && keys.length) mk('div', 'color:#9ab;padding:4px', 'Walk/run cycle: first and last key should match so it loops. The scrub slider shows one full stride.', kr);
      if (!keys || !keys.length) mk('div', 'color:#9ab;padding:4px', bk === 'w' ? 'No custom cycle - the game default plays. Pick a preset to start:' : 'No custom pose - the game default plays. Pick a preset to start:', kr);
      else keys.forEach(function (k, i) { var b = B('K' + (i + 1) + ' · ' + k[0].toFixed(2), function () { SE.sel = i; SE.t = k[0]; SE.busy = 0; render(); seHold(); }, kr); if (i === SE.sel) b.style.background = '#b8860b'; });
      var br = mk('div', 'display:flex;flex-wrap:wrap;margin:3px 0', null, body);
      var ps = mk('select', 'padding:7px;background:#222a44;color:#fff;border:1px solid #556;border-radius:6px;margin:2px', null, br);
      (bk === 'w' ? [['', 'Preset pose…'], ['walk', 'Walk cycle'], ['run', 'Run cycle'], ['neutral', 'Neutral (blank)']] : bk === 'b' ? [['', 'Preset pose…'], ['bow', 'Bow draw & release'], ['neutral', 'Neutral (blank)']] : bk === 'm' ? [['', 'Preset pose…'], ['slash', 'Slash swing'], ['back', 'Backhand sweep'], ['slam', 'Overhead slam'], ['thrust', 'Thrust'], ['spin', 'Spin'], ['neutral', 'Neutral (blank)']] : [['', 'Preset pose…'], ['slash', 'Slash swing'], ['cast', 'Cast / raise arms'], ['spin', 'Spin'], ['neutral', 'Neutral (blank)']]).forEach(function (o) { var op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; ps.appendChild(op); });
      ps.addEventListener('change', function () { if (!ps.value) return; var f = { slash: seSlashKeys, cast: seCastKeys, spin: seSpinKeys, neutral: seNeutralKeys }[ps.value] || function () { return basicPreset(ps.value); }; seAn(true).keys = f(); if (bk === 'w') { seAn().dur = 1; } else if (bk) { seAn().dur = ps.value === 'slam' ? 0.7 : ps.value === 'bow' ? 0.65 : 0.55; } if (ps.value === 'slash') a = seAn(), a.dur = 0.6; if (ps.value === 'spin') seAn().dur = 0.8; SE.sel = 0; SE.t = 0; seCommit(); render(); seHold(); });
      if (keys && keys.length) {
        B('+ Key here', function () { var v = skPoseAt(keys, SE.t); v.unshift(SE.t); keys.push(v); keys.sort(function (x, y) { return x[0] - y[0]; }); SE.sel = keys.indexOf(v); seCommit(); render(); seHold(); }, br, '#1f7a3a');
        B('Delete key', function () { if (keys.length > 2) { keys.splice(SE.sel, 1); SE.sel = Math.max(0, SE.sel - 1); seCommit(); render(); seHold(); } else SE.msg = 'Keep at least 2 keys.'; }, br, '#8a2a2a');
        B('Clear pose', function () { delete a.keys; SE.sel = 0; P.c.anim = null; seCommit(); render(); }, br);
        var k = keys[Math.min(SE.sel, keys.length - 1)];
        slider(0, 1, 0.01, k[0], function (v) { k[0] = v; SE.t = v; seCommit(); seHold(); }, body, 'Key ' + (SE.sel + 1) + ' time');
        SK_CH.forEach(function (c, ci) { slider(c[3], c[4], 0.01, k[ci + 1], function (v) { k[ci + 1] = v; SE.t = k[0]; SE.busy = 0; seCommit(); seHold(); }, body, c[1]); });
      }
    } else if (SE.tab === 'fx' && bk && bk !== 'm') {
      mk('div', 'color:#9ab;margin:6px 0', bk === 'b' ? 'The bow uses the standard arrow effect - nothing to change here. Use Motion and Timing.' : 'Walking/running has no visual effects - use Motion and Timing.', body);
    } else if (SE.tab === 'fx') {
      if (bk === 'm') mk('div', 'color:#9ab;margin:2px 0', 'Slash colour and size of this attack.', body); else mk('div', 'color:#9ab;margin:2px 0', 'Skill colour works for skills that use a colour (Whirlwind, Frost Nova, Fire Bolt, Quake, Holy Nova, Dragon Wrath, bolts…).', body);
      var cc = mk('input', 'width:60px;height:30px', null, null); cc.type = 'color'; cc.value = seHex(a && a.color != null ? a.color : (sk.color || 0xffffff));
      field('Skill colour', body, cc); var ck = mk('input', '', null, null); ck.type = 'checkbox'; ck.checked = !!(a && a.color != null); field('Override colour', body, ck);
      function setCol() { var an = seAn(true); if (ck.checked) an.color = parseInt(cc.value.slice(1), 16); else delete an.color; seCommit(); }
      cc.addEventListener('input', function () { ck.checked = true; setCol(); }); ck.addEventListener('change', setCol);
      slider(0.4, 2.5, 0.05, (a && a.size) || 1, function (v) { seAn(true).size = v; seCommit(); }, body, 'Size (radius/range)');
      var bs = bk ? mk('select', 'display:none', null, null) : mk('select', 'padding:7px;background:#222a44;color:#fff;border:1px solid #556;border-radius:6px', null, null);
      if (!bk) [['none', 'None'], ['ring', 'Ring on cast'], ['pillar', 'Light pillar'], ['both', 'Ring + pillar']].forEach(function (o) { var op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; bs.appendChild(op); }); bs.value = (a && a.burst) || 'none';
      bs.addEventListener('change', function () { seAn(true).burst = bs.value; seCommit(); }); if (!bk) field('Cast burst', body, bs);
      var bc = mk('input', 'width:60px;height:30px', null, null); bc.type = 'color'; bc.value = seHex(a && a.bcolor != null ? a.bcolor : 0xffffff); bc.addEventListener('input', function () { seAn(true).bcolor = parseInt(bc.value.slice(1), 16); seCommit(); }); if (!bk) field('Burst colour', body, bc);
    } else if (bk) {
      if (bk === 'w') slider(0.3, 3, 0.05, (a && a.rate) || 1, function (v) { seAn(true).rate = v; seCommit(); }, body, 'Step speed x');
      else {
        slider(0.2, 2, 0.05, (a && a.dur) || (bk === 'b' ? 0.65 : 0.55), function (v) { seAn(true).dur = v; seCommit(); }, body, 'Animation length (s)');
        slider(0.1, 0.9, 0.01, (a && a.hit != null) ? a.hit : (bk === 'b' ? 0.5 : 0.47), function (v) { seAn(true).hit = v; seCommit(); }, body, bk === 'b' ? 'Arrow release at' : 'Hit lands at');
      }
      if (bk !== 'w') soundUI();
      mk('div', 'color:#9ab;margin:4px 0', bk === 'w' ? 'Walking plays when you move the stick slowly, running when you push it far. The pose blends in smoothly.' : 'Basic melee is a 3-hit combo: attack 1, 2, 3 (finisher, +35% damage). It resets after a short pause.', body);
    } else {
      slider(0.2, 3, 0.05, (a && a.dur) || 0.6, function (v) { seAn(true).dur = v; seCommit(); }, body, 'Animation length (s)');
      slider(0, 1.5, 0.05, (a && a.pre) || 0, function (v) { seAn(true).pre = v; seCommit(); }, body, 'Wind-up delay (s)');
      if (SK_BASE[SE.id] && SK_BASE[SE.id].dash) slider(0, 3, 0.05, (a && a.dashMul) || 1, function (v) { seAn(true).dashMul = v; seCommit(); }, body, 'Dash distance x');
      var cd = mk('input', 'width:80px;padding:6px;background:#0b0d14;color:#fff;border:1px solid #556;border-radius:6px', null, null); cd.type = 'number'; cd.step = 0.5; cd.value = +(sk.cd).toFixed(1);
      cd.addEventListener('change', function () { seAn(true).cd = Math.max(0, +cd.value || 0); seCommit(); }); field('Cooldown (s)', body, cd);
      var mp = mk('input', 'width:80px;padding:6px;background:#0b0d14;color:#fff;border:1px solid #556;border-radius:6px', null, null); mp.type = 'number'; mp.value = sk.mp;
      mp.addEventListener('change', function () { seAn(true).mp = Math.max(0, +mp.value || 0); seCommit(); }); field('Mana cost', body, mp);
      soundUI();
      mk('div', 'color:#9ab;margin:4px 0', 'Wind-up delays the skill\'s hit/effect while your pose plays. Base cooldown/mana shown are the current values.', body);
    }
  }
  render();
  /* camera: character sits in the upper half, above the panel */
  cam.dist = 6.4; cam.pitch = 0.2; cam.yaw = 0;
  updateCamera = function (dt) {
    var tx = P.pos.x, ty = P.pos.y + 1.0, tz = P.pos.z, cp = Math.cos(cam.pitch);
    var px = tx + Math.sin(cam.yaw) * cp * cam.dist, py = Math.max(0.5, ty + Math.sin(cam.pitch) * cam.dist), pz = tz + Math.cos(cam.yaw) * cp * cam.dist, k = 1 - Math.exp(-16 * dt);
    camera.position.x = lerp(camera.position.x, px, k); camera.position.y = lerp(camera.position.y, py, k); camera.position.z = lerp(camera.position.z, pz, k);
    camera.lookAt(tx, ty - cam.dist * 0.25, tz); sun.position.set(tx + 30, 50, tz + 20); sun.target.position.set(tx, 0, tz);
  };
  /* training dummy + invulnerable hero */
  try { welcomeOn = false; loadMap('starter', true); SAFE_R = 0; P.named = true; } catch (e) {}
  setTimeout(function () {
    try { var d = makeEnemy('goblin', 5, 5); d.T = Object.assign({}, d.T, { aggro: 0, atk: 0, speed: 0, hp: 1e15, xp: 0, gold: [0, 0] }); d.hp = d.maxHp = 1e15; d.pos.set(0, 0, 0.5); d.spawn.set(0, 0, 0.5); SE.dummy = d; seReset(); } catch (e) { SE.msg = 'dummy: ' + e.message; render(); }
  }, 300);
  setInterval(function () {
    if (!SE.on) return; try {
      P.mp = maxMp(); P.hp = maxHp(); P.xp = 0; P.skcd[SE.id] = 0; P.dead = false;
      var d = SE.dummy; if (d) { if (d.state === 'dead') { d.state = 'idle'; } d.hp = d.maxHp; d.target = null; d.pos.x = 0; d.pos.z = 0.5; }
      var now = performance.now();
      if (SE.loop && SE.busy && now > SE.busy && !P.c.anim) sePlay();
      else if (!SE.loop) seHold();
    } catch (e) {}
  }, 120);
}
