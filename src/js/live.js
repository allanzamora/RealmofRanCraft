/* ---------- Live Screen (Android app only): stream the game screen + game music to Facebook Live / YouTube Live / any RTMP server.
   The Android app injects window.AndroidLive = { supported(), state(), start(fullRtmpUrl, preset), stop() } and calls window.onLiveState(state, message) back.
   Only the screen and the game's own sound are sent (no microphone, no camera). ---------- */
var LIVE = { st: 'idle', msg: '', t0: 0, tick: 0, open: false };
var LIVE_PLAT = {
  fb: ['Facebook Live', 'rtmps://live-api-s.facebook.com:443/rtmp/', 'Facebook > Live Producer / Create live video > choose "Streaming software" > copy the Stream key (the server URL is filled in for you).'],
  yt: ['YouTube Live', 'rtmp://a.rtmp.youtube.com/live2', 'YouTube Studio > Create > Go live > Stream tab > copy the Stream key. (A new channel must enable live streaming first and it can take up to 24 hours.)'],
  custom: ['Custom RTMP', '', 'Paste the RTMP server URL and the stream key from the site you want to stream to (Twitch, TikTok Live, your own server ...).']
};
var LIVE_Q = { low: '480p  (data saver)', mid: '720p  (recommended)', high: '1080p  (fast phone + good internet)' };
function liveApi() { try { return (typeof window.AndroidLive === 'object' && window.AndroidLive) ? window.AndroidLive : null; } catch (e) { return null; } }
function liveNative() { try { var a = liveApi(); return !!(a && typeof a.hasNativeUi === 'function' && a.hasNativeUi()); } catch (e) { return false; } }   // the Android app has its own left drawer
function liveGet(k, d) { try { return localStorage.getItem('live_' + k) || d; } catch (e) { return d; } }
function liveSet(k, v) { try { if (v === null) localStorage.removeItem('live_' + k); else localStorage.setItem('live_' + k, v); } catch (e) {} }
window.onLiveState = function (st, msg) {          // called by the Android app
  LIVE.st = String(st || 'idle'); LIVE.msg = String(msg || '');
  if (LIVE.st === 'live' && !LIVE.t0) LIVE.t0 = Date.now(); if (LIVE.st === 'idle' || LIVE.st === 'error') LIVE.t0 = 0;
  if (LIVE.st === 'live') { log('🔴 You are LIVE!', '#ff7070'); if (liveGet('autoclose', '1') === '1') liveDrawer(false); } else if (LIVE.st === 'error') log('Live stopped: ' + LIVE.msg, '#ff9a9a'); else if (LIVE.st === 'idle' && LIVE.msg) log(LIVE.msg, '#ffd24a');
  liveBadge(); liveHandle(); if (LIVE.open) liveRender();
};
function liveBadge() {
  var b = document.getElementById('live-badge'), on = (LIVE.st === 'live' || LIVE.st === 'connecting' || LIVE.st === 'asking') && liveGet('badge', '1') === '1';
  var run = LIVE.st === 'live' || LIVE.st === 'connecting' || LIVE.st === 'asking';
  if (!on) { if (b) b.style.display = 'none'; if (!run) { clearInterval(LIVE.tick); LIVE.tick = 0; } return; }
  if (!b) { b = document.createElement('div'); b.id = 'live-badge'; b.style.cssText = 'position:fixed;left:50%;top:6px;transform:translateX(-50%);z-index:8000;background:rgba(190,20,20,.92);color:#fff;font:bold 12px sans-serif;padding:3px 10px;border-radius:12px;border:1px solid #fff5;pointer-events:auto'; b.addEventListener('click', function () { liveDrawer(true); }); document.body.appendChild(b); }
  b.style.display = 'block';
  var upd = function () { var s = LIVE.t0 ? Math.floor((Date.now() - LIVE.t0) / 1000) : 0, m = Math.floor(s / 60); b.textContent = LIVE.st === 'live' ? '● LIVE ' + (m < 10 ? '0' : '') + m + ':' + (s % 60 < 10 ? '0' : '') + s % 60 : '● ' + (LIVE.st === 'asking' ? 'ALLOW SCREEN CAPTURE' : 'CONNECTING...'); };
  upd(); clearInterval(LIVE.tick); LIVE.tick = setInterval(function () { upd(); if (LIVE.open && LIVE.st === 'live') { var t = document.getElementById('live-timer'); if (t) t.textContent = b.textContent.replace('● ', ''); } }, 1000);
}
/* ---- left slide-out drawer: a small tab on the left edge opens all the live-stream settings ---- */
function liveCss() {
  if (document.getElementById('live-css')) return;
  var st = document.createElement('style'); st.id = 'live-css';
  st.textContent = '#live-tab{position:fixed;left:0;top:46%;width:30px;height:62px;z-index:7000;background:rgba(15,20,45,.78);border:1px solid rgba(255,255,255,.35);border-left:0;border-radius:0 12px 12px 0;color:#fff;font-size:17px;display:flex;align-items:center;justify-content:center;touch-action:manipulation}' +
    '#live-tab.on{background:rgba(200,25,25,.9);animation:livepulse 1.4s infinite}@keyframes livepulse{50%{box-shadow:0 0 10px 3px rgba(255,60,60,.8)}}' +
    '#live-drawer{position:fixed;left:0;top:0;bottom:0;width:min(310px,86vw);z-index:7500;background:rgba(10,14,32,.97);border-right:2px solid #3a4a90;color:#fff;font:13px sans-serif;transform:translateX(-106%);transition:transform .22s ease;display:flex;flex-direction:column;padding-left:env(safe-area-inset-left)}' +
    '#live-drawer.open{transform:none;box-shadow:6px 0 24px rgba(0,0,0,.6)}' +
    '#live-drawer .lh{display:flex;align-items:center;padding:10px 12px;font-weight:800;font-size:15px;border-bottom:1px solid #2a3570;flex:none}#live-drawer .lh span{flex:1}' +
    '#live-drawer .lx{background:#3a1d1d;border:1px solid #fff6;color:#fff;border-radius:8px;padding:4px 10px;font-weight:700}' +
    '#live-drawer .lb{flex:1;overflow-y:auto;padding:8px 12px 24px;-webkit-overflow-scrolling:touch}' +
    '#live-drawer .ls{margin:12px 0 4px;font-weight:800;color:#9fb4ff;font-size:11px;letter-spacing:.5px;text-transform:uppercase}' +
    '#live-drawer .ld{font-size:11px;opacity:.8;margin:3px 0;line-height:1.4}' +
    '#live-drawer select,#live-drawer input[type=text],#live-drawer input[type=password]{width:100%;box-sizing:border-box;padding:8px;border-radius:8px;border:1px solid #888;background:#111a33;color:#fff;font-size:13px;margin:3px 0}' +
    '#live-drawer label{display:flex;align-items:flex-start;gap:6px;font-size:12px;margin:5px 0}#live-drawer label input{margin-top:2px;flex:none}' +
    '#live-drawer .lbtn{width:100%;padding:12px;border-radius:10px;border:1px solid #fff8;font-weight:800;font-size:15px;color:#fff;margin:8px 0;background:#2e8b3d}#live-drawer .lbtn.stop{background:#c62828}' +
    '#live-drawer .lst{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.15);border-radius:10px;padding:8px 10px;font-weight:700}';
  document.head.appendChild(st);
}
function liveEnsure() {
  liveCss(); if (document.getElementById('live-drawer')) return;
  var stop = function (e) { e.stopPropagation(); };
  var tab = document.createElement('div'); tab.id = 'live-tab'; tab.textContent = '📡'; document.body.appendChild(tab);
  tab.addEventListener('click', function () { liveDrawer(!LIVE.open); });
  var d = document.createElement('div'); d.id = 'live-drawer'; document.body.appendChild(d);
  var hd = document.createElement('div'); hd.className = 'lh'; d.appendChild(hd);
  var t = document.createElement('span'); t.textContent = '📡 Live Screen'; hd.appendChild(t);
  var x = document.createElement('button'); x.className = 'lx'; x.textContent = '✕'; x.addEventListener('click', function () { liveDrawer(false); }); hd.appendChild(x);
  var bd = document.createElement('div'); bd.className = 'lb'; bd.id = 'live-body'; d.appendChild(bd);
  ['touchstart', 'touchmove', 'touchend', 'pointerdown', 'pointerup', 'mousedown', 'mouseup'].forEach(function (ev) { d.addEventListener(ev, stop); tab.addEventListener(ev, stop); });
  var sx = 0, sy = 0;
  d.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  d.addEventListener('touchend', function (e) { var c = e.changedTouches[0]; if (c.clientX - sx < -70 && Math.abs(c.clientY - sy) < 45) liveDrawer(false); }, { passive: true });   // swipe left = close
  liveHandle();
}
function liveHandle() { var t = document.getElementById('live-tab'); if (t) { var run = LIVE.st === 'live' || LIVE.st === 'connecting' || LIVE.st === 'asking'; t.className = run ? 'on' : ''; t.textContent = run ? '🔴' : '📡'; } }
function liveDrawer(open) { if (open && !liveApi()) return; if (open && liveNative()) { try { liveApi().openPanel(); } catch (e) {} return; } liveEnsure(); LIVE.open = !!open; document.getElementById('live-drawer').className = open ? 'open' : ''; if (open) liveRender(); }
function openLive() { liveDrawer(true); }
function liveRender() { var bd = document.getElementById('live-body'); if (!bd) return; bd.innerHTML = ''; renderLive(bd); }
function renderLive(body) {
  var api = liveApi();
  var H = function (cls, txt, par) { var e = document.createElement('div'); e.className = cls; e.textContent = txt; (par || body).appendChild(e); return e; };
  var ul = document.createElement('ul'); ul.style.cssText = 'margin:4px 0;padding-left:18px;font-size:12px;line-height:1.45'; body.appendChild(ul);
  ['Broadcasts your game screen and the game sound live. No microphone and no camera are used.', 'Needs the Android app on Android 10 or newer. Viewers see your whole screen, so turn on Do Not Disturb to hide notifications.'].forEach(function (x) { var li = document.createElement('li'); li.textContent = x; ul.appendChild(li); });
  if (!api) { var w = H('ld', 'Live Screen is only available in the Android app (a version with Live support). It does not work in a web browser or in an older app version.'); w.style.color = '#ffb36b'; w.style.margin = '10px 0'; return; }
  var sup = ''; try { sup = String(api.supported() || 'ok'); } catch (e) { sup = 'ok'; }
  if (sup !== 'ok') { var w2 = H('ld', sup); w2.style.color = '#ff9a9a'; return; }
  var cur = LIVE.st; try { var s0 = String(api.state() || ''); if ((s0 === 'live' || s0 === 'connecting') && s0 !== LIVE.st) { LIVE.st = cur = s0; if (s0 === 'live' && !LIVE.t0) LIVE.t0 = Date.now(); liveBadge(); liveHandle(); } } catch (e) {}
  var busy = cur === 'live' || cur === 'connecting' || cur === 'asking';
  H('ls', 'Status');
  var stb = H('lst', cur === 'live' ? '🔴 LIVE' : cur === 'connecting' ? '⏳ Connecting...' : cur === 'asking' ? '⏳ Waiting for screen-capture permission...' : cur === 'error' ? '⚠ ' + LIVE.msg : '⚪ Not live');
  if (cur === 'live') { var tm = document.createElement('span'); tm.id = 'live-timer'; tm.style.cssText = 'float:right;font-weight:600;opacity:.9'; stb.appendChild(tm); }
  var lb = function (text, fn, cls) { var b = document.createElement('button'); b.className = 'lbtn' + (cls ? ' ' + cls : ''); b.textContent = text; b.addEventListener('click', function () { try { sfx('ui'); } catch (e) {} fn(); }); body.appendChild(b); return b; };
  var sel = function () { var s = document.createElement('select'); body.appendChild(s); return s; };
  var inp = function (ph, type) { var i = document.createElement('input'); i.type = type || 'text'; i.placeholder = ph; i.autocomplete = 'off'; i.setAttribute('autocapitalize', 'off'); body.appendChild(i); return i; };
  var chk = function (text, on) { var l = document.createElement('label'), c = document.createElement('input'); c.type = 'checkbox'; c.checked = !!on; l.appendChild(c); l.appendChild(document.createTextNode(text)); body.appendChild(l); return c; };
  if (busy) {
    lb('⏹ STOP LIVE', function () { try { api.stop(); } catch (e) {} LIVE.st = 'idle'; LIVE.t0 = 0; liveBadge(); liveHandle(); liveRender(); }, 'stop');
    H('ld', 'Live keeps running if you switch to the Facebook / YouTube app to read comments. Come back here to stop it, or tap the notification.');
  }
  H('ls', 'Platform'); var pl = sel(); Object.keys(LIVE_PLAT).forEach(function (k) { var o = document.createElement('option'); o.value = k; o.textContent = LIVE_PLAT[k][0]; pl.appendChild(o); });
  pl.value = liveGet('plat', 'fb'); if (!LIVE_PLAT[pl.value]) pl.value = 'fb';
  var how = H('ld', ''); H('ls', 'Server URL'); var url = inp('rtmp://...  or rtmps://...'); var urlLbl = body.lastChild.previousSibling;
  H('ls', 'Stream key'); H('ld', 'Keep it secret - anyone with it can stream to your page.'); var key = inp('Paste your stream key', 'password');
  var show = chk(' Show key', false); show.addEventListener('change', function () { key.type = show.checked ? 'text' : 'password'; });
  var rem = chk(' Remember the key on this phone (keys often change every live)', liveGet('rem', '') === '1');
  function plat() { var p = LIVE_PLAT[pl.value]; how.textContent = p[2]; if (pl.value === 'custom') { url.value = liveGet('url', ''); url.style.display = ''; urlLbl.style.display = ''; } else { url.value = p[1]; url.style.display = 'none'; urlLbl.style.display = 'none'; } }
  pl.addEventListener('change', plat); plat(); if (rem.checked) key.value = liveGet('key', '');
  H('ls', 'Quality'); var q = sel(); Object.keys(LIVE_Q).forEach(function (k) { var o = document.createElement('option'); o.value = k; o.textContent = LIVE_Q[k]; q.appendChild(o); }); q.value = liveGet('q', 'mid'); if (!LIVE_Q[q.value]) q.value = 'mid';
  H('ls', 'Options');
  var bdg = chk(' Show the red LIVE badge on the game screen', liveGet('badge', '1') === '1'); bdg.addEventListener('change', function () { liveSet('badge', bdg.checked ? '1' : '0'); liveBadge(); });
  var ac = chk(' Close this panel automatically when the live starts', liveGet('autoclose', '1') === '1'); ac.addEventListener('change', function () { liveSet('autoclose', ac.checked ? '1' : '0'); });
  var err = H('ld', ''); err.style.color = '#ff9a9a';
  if (!busy) {
    lb('🔴 START LIVE', function () {
      var base = url.value.trim().replace(/\/+$/, ''), k = key.value.trim().replace(/\s+/g, '');
      if (!/^rtmps?:\/\//i.test(base)) { err.textContent = 'The server URL must start with rtmp:// or rtmps://'; return; }
      if (k.length < 4) { err.textContent = 'Paste your stream key first.'; return; }
      liveSet('plat', pl.value); liveSet('q', q.value); if (pl.value === 'custom') liveSet('url', base); liveSet('rem', rem.checked ? '1' : null); liveSet('key', rem.checked ? k : null);
      LIVE.st = 'asking'; LIVE.msg = ''; liveBadge(); liveHandle();
      try { api.start(base + '/' + k, q.value); } catch (e) { LIVE.st = 'error'; LIVE.msg = 'Could not start: ' + e.message; liveBadge(); liveHandle(); }
      liveRender();
    });
    H('ld', 'After you tap START, Android asks to allow screen capture - tap "Start now". Then open your Facebook / YouTube live page to watch. The stream key stays only on your phone.');
  }
}
var liveEnsure_boot = function () { try { liveEnsure(); } catch (e) {} };
setInterval(function () {      // the tab only shows while you are actually in the game (not on the login / name / loading screens)
  try {
    var mb = document.getElementById('m-live'); if (mb) mb.style.display = liveApi() ? '' : 'none';      // Live exists only inside the Android app
    var t = document.getElementById('live-tab'); if (!t) return;
    var vis = function (id) { var e = document.getElementById(id); return !!(e && e.offsetParent !== null && getComputedStyle(e).display !== 'none' && e.offsetHeight > 50); };
    var inGame = !!liveApi() && typeof curMap !== 'undefined' && !!curMap && !vis('auth-screen') && !vis('name-screen') && !vis('boot') && !vis('welcome');
    var nat = liveNative(); t.style.display = (inGame && !nat) ? 'flex' : 'none'; if ((!inGame || nat) && LIVE.open) liveDrawer(false);
    if (nat && LIVE.tabVis !== inGame) { LIVE.tabVis = inGame; try { liveApi().showTab(inGame); } catch (e) {} }      // native tab only inside the game, not on login screens
  } catch (e) {}
}, 1000);
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { liveEnsure_boot(); }); else liveEnsure_boot();
