/* guard.js - DevTools trap. When the browser developer tools (inspect / console / debugger) are detected the game sends 'dt' to the server, which BANS the account and its IP address. */
var DTG = { hit: '', sent: 0, strikes: 0, on: true };
(function () {
  function skip() {
    try { if (location.protocol === 'file:' || /^(localhost|127\.|192\.168\.)/.test(location.hostname)) return true; } catch (e) {}
    try { if (typeof openMapEditor === 'function' || typeof ieLabMap === 'function' || typeof mbLab === 'function' || /Editor/i.test(document.title)) return true; } catch (e) {}
    return false;
  }
  if (skip()) return;
  var open = false;
  var el = new Image(); try { Object.defineProperty(el, 'id', { get: function () { open = true; return ''; } }); } catch (e) {}
  function probe() {
    var why = '';
    open = false;
    try { console.debug(el); } catch (e) {}                                    // the getter only runs while the console is open
    if (open) why = 'console';
    if (!why) { var t = performance.now(); try { (function () { debugger; })(); } catch (e) {} if (performance.now() - t > 120) why = 'debugger'; }   // pauses only when DevTools is attached (also USB remote debugging)
    if (!why) { var dw = window.outerWidth - window.innerWidth, dh = window.outerHeight - window.innerHeight, mob = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent); if (!mob && (dw > 240 || dh > 260)) why = 'docked'; }
    return why;
  }
  function report() {
    if (!DTG.hit) return;
    try { if (typeof pvpSend === 'function' && PVP.ws && PVP.ws.readyState === 1) { pvpSend({ t: 'dt', w: DTG.hit }); DTG.sent++; } } catch (e) {}
  }
  setInterval(function () {
    if (!DTG.on) return;
    if (DTG.hit) { if (DTG.sent < 6) report(); return; }
    var w = probe();
    if (w) { DTG.strikes++; if (DTG.strikes >= (w === 'docked' ? 3 : 1)) { DTG.hit = w; report(); try { localStorage.setItem('moviex_dt', '1'); } catch (e) {} } } else DTG.strikes = 0;
  }, 2500);
})();
