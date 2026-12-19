/* gicons.js - HUD button icons from src/g_*.png (transparent PNGs: no background, border, padding or rounding around them).
   If a file is missing the button keeps its old emoji look. Run / Walk swap with the toggle. */
var G_ICONS = [['pet-btn', 'g_pet'], ['emo-btn', 'g_emoji'], ['dance-btn', 'g_dance'], ['m-nav', 'g_menu'], ['b-auto', 'g_auto'], ['b-walk', 'g_run'], ['b-chat', 'g_chat'],
  ['b-mount', 'g_mount'], ['b-dash', 'g_dash'], ['b-attack', 'g_attack']];
function gIcoMake(el, name) {
  var im = document.createElement('img'); im.className = 'gimg'; im.alt = ''; im.draggable = false;
  im.onload = function () { el.classList.add('gi'); };
  im.onerror = function () { el.classList.remove('gi'); if (im.parentNode) im.parentNode.removeChild(im); };
  im.src = iconUrl('src/' + name + '.png'); el.insertBefore(im, el.firstChild); return im;
}
(function () {
  G_ICONS.forEach(function (a) { var el = document.getElementById(a[0]); if (el) el._gimg = gIcoMake(el, a[1]); });
  [['b-hp', 'g_hp'], ['b-mp', 'g_mana']].forEach(function (a) {      // potions already have an <img> (+ the count): just swap its picture
    var el = document.getElementById(a[0]), im = el && el.querySelector('img'); if (!im) return;
    var old = im.src, t = new Image(); t.onload = function () { im.src = t.src; el.classList.add('gi'); }; t.src = iconUrl('src/' + a[1] + '.png');
  });
  var wb = document.getElementById('b-walk');
  if (typeof refreshWalkBtn === 'function' && wb) { var o = refreshWalkBtn; refreshWalkBtn = function () { o(); if (wb._gimg) wb._gimg.src = iconUrl('src/' + (P.walk ? 'g_walk' : 'g_run') + '.png'); }; refreshWalkBtn(); }
})();
