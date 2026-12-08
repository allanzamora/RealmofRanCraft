/* mob_editor_boot.js - starts the Mobs Editor (three_bundle_mob_editor.html) */
(function () {
  var st = document.createElement('style'); st.textContent = '#boot,#name-screen,#welcome,#auth-screen{display:none!important}'; document.head.appendChild(st);
  var tries = 0;
  try { noSave = true; saveGame = function () {}; cloudPush = function () {}; } catch (e) {}
  (function go() {
    if (typeof openMobEditor === 'function' && typeof curMap !== 'undefined' && curMap && typeof P !== 'undefined') {
      try { P.named = true; } catch (e) {}
      ['name-screen', 'welcome', 'auth-screen', 'boot'].forEach(function (i) { var e = document.getElementById(i); if (e) e.style.display = 'none'; });
      try { ui.open = null; } catch (e) {}
      openMobEditor(); return;
    }
    if (++tries < 200) setTimeout(go, 100);
  })();
})();
