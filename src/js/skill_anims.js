/* skill_anims.js - custom skill animations / effects / timing made with the Skill Animation Editor (three_bundle_skill_editor.html).
   Paste the editor's Save code over the block between the two marker lines below. */
/* >>> SKILL ANIMS >>> */
var SKILL_ANIMS = (typeof SKILL_ANIMS !== 'undefined' && SKILL_ANIMS) || {};
/* <<< SKILL ANIMS <<< */

/* pose channels (same order as the keyframe arrays after the time): [name, label, default, min, max] */
var SK_CH = [['aR', 'Right arm swing', -0.2, -3.3, 1.5], ['eR', 'Right elbow', -0.9, -3, 0.3], ['aL', 'Left arm swing', -0.2, -3.3, 1.5], ['eL', 'Left elbow', -0.25, -3, 0.3],
  ['armRZ', 'Right arm out', 0, -1.2, 2.2], ['armLZ', 'Left arm out', 0, -2.2, 1.2], ['tw', 'Torso twist', 0, -1.6, 1.6], ['lean', 'Lean fwd/back', 0, -0.8, 0.8],
  ['headX', 'Head tilt', 0, -0.8, 0.8], ['yaw', 'Body spin', 0, -6.3, 6.3], ['lunge', 'Lunge fwd', 0, -1, 2], ['bodyY', 'Body height', 0, -0.6, 1.2],
  ['hipR', 'Right leg', 0, -1.6, 1.6], ['hipL', 'Left leg', 0, -1.6, 1.6], ['knR', 'Right knee', 0.1, 0, 2], ['knL', 'Left knee', 0.1, 0, 2]];
var SK_BASE = {};
(function () { for (var id in SKILLS) { var s = SKILLS[id]; SK_BASE[id] = { color: s.color, cd: s.cd, mp: s.mp, dash: s.dash, radius: s.radius, range: s.range }; } })();
function skAnimApply(id) {      // base values + this skill's overrides (color, size, cooldown, mana, dash)
  var s = SKILLS[id], b = SK_BASE[id], a = SKILL_ANIMS[id]; if (!s || !b) return;
  ['color', 'cd', 'mp', 'dash', 'radius', 'range'].forEach(function (k) { if (b[k] === undefined) delete s[k]; else s[k] = b[k]; });
  if (!a) return;
  if (a.color != null) s.color = a.color;
  if (a.size && a.size !== 1) { if (s.radius) s.radius = b.radius * a.size; if (s.range) s.range = b.range * a.size; }
  if (a.cd != null) s.cd = a.cd; if (a.mp != null) s.mp = a.mp;
  if (a.dashMul && s.dash) s.dash = b.dash * a.dashMul;
}
function skAnimApplyAll() { for (var id in SKILL_ANIMS) skAnimApply(id); }
skAnimApplyAll();
function skStart(an) {
  var c = P.c, ty = (c.anim && c.anim.type) || 'cast', o = { type: ty, t: 0, dur: an.dur || 0.6, keys: an.keys };
  c.anim = o; return o;
}
function skBurst(an) {
  var k = an.burst; if (!k || k === 'none') return; var col = an.bcolor != null ? an.bcolor : 0xffffff;
  if (k === 'ring' || k === 'both') ringFx(P.pos.x, P.pos.z, 3.2, col, 0.7);
  if (k === 'pillar' || k === 'both') pillarFx(P.pos.x, P.pos.z, col);
}
Object.keys(SKILL_EXEC).forEach(function (kind) {      // every skill kind: wind-up delay, burst effect and the custom body pose
  var orig = SKILL_EXEC[kind];
  SKILL_EXEC[kind] = function (sk) {
    var an = SKILL_ANIMS[sk.id], has = an && an.keys && an.keys.length;
    if (!an || (!has && !(an.pre > 0) && !(an.burst && an.burst !== 'none'))) return orig(sk);
    skBurst(an);
    if (an.pre > 0) {
      var ref = has ? skStart(an) : null;
      schedule(an.pre, function () { if (P.dead) return; orig(sk); if (ref && ref.t < ref.dur) P.c.anim = ref; });
      return;
    }
    orig(sk); if (has) skStart(an);
  };
});
