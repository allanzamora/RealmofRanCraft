/* basic_anims.js - editable BASIC ATTACK, BOW and MOVEMENT animations (Skill Animation Editor: pick them at the top of the list).
   basic_m1 / basic_m2 / basic_m3 = 3-hit melee combo (m3 is the finisher, +35% damage) · basic_bow = bow shot · mv_walk / mv_run = walking and running cycles.
   Custom poses are stored in SKILL_ANIMS (skill_anims.js) like skills. Melee 2/3 ship with a default pose so the combo is not boring. */
var BASIC_IDS = [['basic_m1', '⚔ Basic attack 1 (melee)', 'm'], ['basic_m2', '⚔ Basic attack 2 (melee)', 'm'], ['basic_m3', '⚔ Basic attack 3 (melee finisher)', 'm'], ['basic_bow', '🏹 Basic attack (Bow)', 'b'], ['mv_walk', '🚶 Walking', 'w'], ['mv_run', '🏃 Running', 'w'], ['mv_idle', '🧍 Standing (idle)', 'w']];
function basicKind(id) { for (var i = 0; i < BASIC_IDS.length; i++) if (BASIC_IDS[i][0] === id) return BASIC_IDS[i][2]; return null; }
var BV_N = ['aR', 'eR', 'aL', 'eL', 'armRZ', 'armLZ', 'tw', 'lean', 'headX', 'yaw', 'lunge', 'bodyY', 'hipR', 'hipL', 'knR', 'knL'], BV_D = [-0.2, -0.9, -0.2, -0.25, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.1, 0.1];
function BV(t, o) { var a = [t]; BV_N.forEach(function (n, i) { a.push(o && o[n] !== undefined ? o[n] : BV_D[i]); }); return a; }
var BASIC_DEF = {
  2: { dur: 0.5, keys: [BV(0, {}), BV(0.25, { aR: -1.0, eR: -0.4, armRZ: 1.1, tw: -0.6, lean: -0.1 }), BV(0.5, { aR: -1.2, eR: -0.2, armRZ: -0.4, tw: 0.7, lean: 0.3, lunge: 0.9 }), BV(0.7, { aR: -0.8, eR: -0.3, tw: 0.4, lean: 0.2, lunge: 0.5 }), BV(1, {})] },
  3: { dur: 0.7, keys: [BV(0, {}), BV(0.3, { aR: -3.0, eR: -0.3, aL: -0.8, tw: 0.2, lean: -0.3, bodyY: 0.12, hipR: -0.3, hipL: 0.3 }), BV(0.5, { aR: -0.3, eR: -0.1, tw: -0.3, lean: 0.5, lunge: 1.2, bodyY: -0.15, hipR: 0.5, hipL: -0.3, knR: 0.5 }), BV(0.78, { aR: -0.4, eR: -0.2, tw: -0.2, lean: 0.4, lunge: 0.9, bodyY: -0.12, hipR: 0.5, hipL: -0.3, knR: 0.5 }), BV(1, {})] }
};
function basicPreset(name) {      // preset keyframes for the editor's "Preset pose" menu
  var ks = [], i, k, sw, co;
  if (name === 'walk' || name === 'run') {
    var run = name === 'run', N = 12;
    for (i = 0; i <= N; i++) {
      k = i / N; sw = Math.sin(k * Math.PI * 2); co = Math.cos(k * Math.PI * 2);
      ks.push(BV(k, run ? { aR: -0.3 + sw * 0.9, eR: -1.5, aL: -sw * 0.9, eL: -1.5, tw: sw * 0.18, lean: 0.3, bodyY: Math.abs(co) * 0.05, hipR: -sw * 1.0, hipL: sw * 1.0, knR: Math.max(0, co) * 1.4, knL: Math.max(0, -co) * 1.4 }
        : { aR: -0.2 + sw * 0.25, eR: -1.0, aL: -sw * 0.55, eL: -0.25 - 0.25 * (sw > 0 ? 1 : 0.3), tw: sw * 0.1, lean: 0.12, hipR: -sw * 0.7, hipL: sw * 0.7, knR: Math.max(0, co) * 0.9, knL: Math.max(0, -co) * 0.9 }));
    }
    return ks;
  }
  var X = POSE_X[name]; if (X) return X();
  if (name === 'bow') return [BV(0, { aL: -1.45, eL: -0.05, armLZ: -0.05, aR: -1.4, eR: -0.25, tw: -0.8, lean: 0.02 }), BV(0.5, { aL: -1.45, eL: -0.05, armLZ: -0.05, aR: -1.4, eR: -2.55, armRZ: 0.5, tw: -0.8, lean: 0.02 }), BV(1, { aL: -1.45, eL: -0.05, armLZ: -0.05, aR: -1.4, eR: -1.65, armRZ: 0.3, tw: -0.8, lean: 0.02 })];
  if (name === 'thrust') return [BV(0, {}), BV(0.3, { aR: -1.0, eR: -2.0, tw: 0.6, lean: -0.1, lunge: -0.3 }), BV(0.5, { aR: -1.55, eR: -0.05, tw: -0.4, lean: 0.4, lunge: 1.4, hipR: 0.4, hipL: -0.4 }), BV(1, {})];
  if (name === 'back') return BASIC_DEF[2].keys.map(function (r) { return r.slice(); });
  if (name === 'slam') return BASIC_DEF[3].keys.map(function (r) { return r.slice(); });
  return null;
}
/* ---- extra preset poses (Skill Animation Editor 'Preset pose' menu) ---- */
function bvSame(t, o) { return BV(t, o); }
function bvLoop(n, f) { var ks = [], i; for (i = 0; i <= n; i++) ks.push(BV(i / n, f(i / n, Math.sin(i / n * Math.PI * 2), Math.cos(i / n * Math.PI * 2)))); return ks; }
function bvBow(extra) { return basicPreset('bow').map(function (r) { var q = r.slice(); Object.keys(extra).forEach(function (n) { q[BV_N.indexOf(n) + 1] += extra[n]; }); return q; }); }
function bvWalk(o) { var N = 12, ks = [], i, k, sw, co; for (i = 0; i <= N; i++) { k = i / N; sw = Math.sin(k * Math.PI * 2); co = Math.cos(k * Math.PI * 2);
  ks.push(BV(k, { aR: -0.2 + sw * o.arm, eR: o.eR, aL: -sw * o.arm, eL: o.eR + 0.5, tw: sw * o.tw, lean: o.lean, bodyY: o.by + Math.abs(co) * o.bob, hipR: -sw * o.hip, hipL: sw * o.hip, knR: o.kn + Math.max(0, co) * o.knp, knL: o.kn + Math.max(0, -co) * o.knp })); } return ks; }
var POSE_X = {
  uppercut: function () { return [BV(0, {}), BV(0.3, { aR: 0.4, eR: -1.2, tw: 0.5, lean: -0.1, bodyY: -0.15, hipR: 0.3, knR: 0.6, knL: 0.6 }), BV(0.55, { aR: -3.0, eR: -0.2, tw: -0.5, lean: -0.3, bodyY: 0.12, lunge: 0.5 }), BV(1, {})]; },
  cross: function () { return [BV(0, {}), BV(0.2, { aR: -2.6, eR: -0.4, armRZ: 0.9, tw: -0.7, lean: -0.2 }), BV(0.45, { aR: -0.6, eR: -0.3, armRZ: -0.5, tw: 0.8, lean: 0.35, lunge: 0.8 }), BV(0.7, { aR: -1.9, eR: -0.4, armRZ: 0.8, tw: -0.8, lean: 0.3, lunge: 1.0 }), BV(1, {})]; },
  sweep: function () { return [BV(0, {}), BV(0.3, { aR: -0.8, eR: -0.3, armRZ: 1.6, tw: -1.1, bodyY: -0.3, knR: 1, knL: 1, hipR: -0.5, hipL: 0.5, lean: 0.2 }), BV(0.6, { aR: -0.9, eR: -0.3, armRZ: 1.3, tw: 1.2, bodyY: -0.3, lunge: 0.6, knR: 1, knL: 1, lean: 0.25 }), BV(1, {})]; },
  kick: function () { return [BV(0, {}), BV(0.3, { hipR: 0.4, knR: 1.3, lean: -0.15, aR: -1.0, aL: -0.5, tw: 0.2 }), BV(0.55, { hipR: -1.5, knR: 0.1, lean: -0.3, aL: -0.9, aR: -0.5, lunge: 0.5, tw: -0.2 }), BV(1, {})]; },
  jab: function () { return [BV(0, {}), BV(0.25, { aR: -0.5, eR: -2.3, tw: 0.4, lean: -0.05 }), BV(0.45, { aR: -1.55, eR: -0.05, tw: -0.3, lean: 0.3, lunge: 0.9 }), BV(1, {})]; },
  charge: function () { return [BV(0, {}), BV(0.35, { lean: 0.5, tw: 0.5, aR: -0.8, eR: -1.6, aL: -0.8, eL: -1.0, bodyY: -0.15, knR: 0.6, knL: 0.6, lunge: -0.2 }), BV(0.6, { lean: 0.7, tw: -0.3, lunge: 1.7, aR: -1.2, eR: -0.5, hipR: 0.7, hipL: -0.5 }), BV(1, {})]; },
  chop: function () { return [BV(0, {}), BV(0.35, { aR: -3.1, aL: -3.1, eR: -0.5, eL: -0.5, lean: -0.4, bodyY: 0.1 }), BV(0.6, { aR: -0.5, aL: -0.5, eR: -0.2, eL: -0.2, lean: 0.6, lunge: 1.0, bodyY: -0.2, knR: 0.6, knL: 0.6 }), BV(1, {})]; },
  leap: function () { return [BV(0, {}), BV(0.25, { bodyY: -0.3, knR: 1.2, knL: 1.2, aR: -0.8, lean: 0.2 }), BV(0.5, { bodyY: 0.9, aR: -3.2, aL: -2.6, eR: -0.3, lean: -0.3, hipR: -0.5, hipL: 0.4 }), BV(0.75, { bodyY: -0.15, aR: -0.3, eR: -0.1, lean: 0.7, lunge: 1.1, knR: 0.8, knL: 0.8 }), BV(1, {})]; },
  dual: function () { return [BV(0, {}), BV(0.25, { aR: -2.0, aL: -2.0, eR: -0.4, eL: -0.4, armRZ: 1.0, armLZ: -1.0, tw: 0.4 }), BV(0.5, { aR: -0.7, aL: -0.7, eR: -0.2, eL: -0.2, armRZ: -0.2, armLZ: 0.2, tw: -0.6, lean: 0.4, lunge: 0.9 }), BV(0.75, { aR: -1.0, aL: -1.0, tw: 0.5, lean: 0.3, lunge: 0.5 }), BV(1, {})]; },
  raise: function () { var u = { aR: -3.0, aL: -3.0, eR: -0.2, eL: -0.2, armRZ: 0.3, armLZ: -0.3, headX: -0.4, lean: -0.15 }; return [BV(0, {}), BV(0.4, u), BV(0.7, Object.assign({ bodyY: 0.08 }, u)), BV(1, {})]; },
  channel: function () { var u = { aR: -1.5, aL: -1.5, eR: -0.1, eL: -0.1, lean: -0.1 }; return [BV(0, {}), BV(0.25, u), BV(0.5, Object.assign({ tw: 0.05 }, u)), BV(0.75, Object.assign({ tw: -0.05 }, u)), BV(1, {})]; },
  point: function () { return [BV(0, {}), BV(0.3, { aR: -1.6, eR: -0.05, tw: -0.4, lean: 0.1 }), BV(0.6, { aR: -1.65, eR: -0.05, tw: -0.45, lean: 0.2, lunge: 0.4 }), BV(1, {})]; },
  summon: function () { return [BV(0, {}), BV(0.3, { aR: 0.2, aL: 0.2, eR: -0.3, eL: -0.3, armRZ: 0.5, armLZ: -0.5, bodyY: -0.1, headX: 0.2 }), BV(0.65, { aR: -2.8, aL: -2.8, eR: -0.3, eL: -0.3, armRZ: 1.0, armLZ: -1.0, bodyY: 0.1, headX: -0.4, lean: -0.2 }), BV(1, {})]; },
  pray: function () { var u = { aR: -1.2, aL: -1.2, eR: -2.3, eL: -2.3, armRZ: -0.4, armLZ: 0.4, headX: 0.4, lean: 0.1 }; return [BV(0, {}), BV(0.35, u), BV(0.75, u), BV(1, {})]; },
  throw_: function () { return [BV(0, {}), BV(0.35, { aR: -3.0, eR: -1.6, tw: 0.7, lean: -0.3, aL: -1.0 }), BV(0.6, { aR: -1.0, eR: -0.1, tw: -0.6, lean: 0.4, lunge: 0.7, aL: -0.2 }), BV(1, {})]; },
  push: function () { return [BV(0, {}), BV(0.3, { aR: -1.0, aL: -1.0, eR: -2.0, eL: -2.0, lean: -0.1 }), BV(0.55, { aR: -1.55, aL: -1.55, eR: -0.05, eL: -0.05, lean: 0.35, lunge: 0.8 }), BV(1, {})]; },
  ground: function () { return [BV(0, {}), BV(0.35, { aR: -2.6, aL: -2.6, bodyY: 0.1, lean: -0.3 }), BV(0.6, { aR: 0.3, aL: 0.3, eR: -0.1, eL: -0.1, lean: 0.8, bodyY: -0.3, knR: 1.2, knL: 1.2 }), BV(1, {})]; },
  circle: function () { return bvLoop(8, function (k, s) { return { aR: -1.6 + s * 1.5, aL: -1.6 - s * 1.5, eR: -0.2, eL: -0.2, armRZ: 0.5, armLZ: -0.5, headX: -0.2 }; }); },
  gather: function () { var u = { bodyY: -0.3, knR: 1.3, knL: 1.3, aR: 0.3, aL: 0.3, eR: -1.6, eL: -1.6, lean: 0.4, headX: 0.3 }; return [BV(0, {}), BV(0.4, u), BV(0.55, u), BV(0.8, { bodyY: 0.35, aR: -3.0, aL: -3.0, eR: -0.2, eL: -0.2, lean: -0.4, headX: -0.5 }), BV(1, {})]; },
  beam: function () { var u = { aR: -1.55, aL: -1.55, eR: -0.05, eL: -0.05, lean: -0.3, lunge: -0.2, hipR: -0.4, hipL: 0.4, knR: 0.3 }; return [BV(0, {}), BV(0.3, u), BV(0.7, u), BV(1, {})]; },
  roar: function () { var u = { aR: -0.4, aL: -0.4, eR: -0.5, eL: -0.5, armRZ: 1.4, armLZ: -1.4, headX: -0.7, lean: -0.4, bodyY: 0.05 }; return [BV(0, {}), BV(0.4, u), BV(0.8, u), BV(1, {})]; },
  sidecast: function () { return [BV(0, {}), BV(0.3, { aR: -1.2, eR: -0.2, armRZ: 1.8, tw: -0.9, lean: 0.05 }), BV(0.6, { aR: -1.2, eR: -0.2, armRZ: -0.2, tw: 0.9, lean: 0.15 }), BV(1, {})]; },
  quick: function () { return basicPreset('bow').map(function (r, i) { var q = r.slice(); q[0] = [0, 0.35, 1][i]; return q; }); },
  kneel: function () { return bvBow({ bodyY: -0.35, knR: 1.3, knL: 0.8, hipR: -0.6, hipL: 0.3 }); },
  highshot: function () { return bvBow({ headX: -0.3, lean: -0.2, aL: -0.45, aR: -0.45 }); },
  sneak: function () { return bvWalk({ arm: 0.15, eR: -1.0, tw: 0.06, lean: 0.2, by: -0.22, bob: 0.01, hip: 0.5, kn: 0.7, knp: 0.5 }); },
  strut: function () { return bvWalk({ arm: 0.35, eR: -0.8, tw: 0.3, lean: -0.05, by: 0, bob: 0.04, hip: 0.75, kn: 0.1, knp: 0.9 }); },
  jog: function () { return bvWalk({ arm: 0.6, eR: -1.3, tw: 0.14, lean: 0.2, by: 0, bob: 0.04, hip: 0.9, kn: 0.1, knp: 1.2 }); },
  march: function () { return bvWalk({ arm: 0.7, eR: -0.6, tw: 0.04, lean: -0.02, by: 0, bob: 0.02, hip: 1.0, kn: 0.1, knp: 0.5 }); },
  idle_breath: function () { return bvLoop(8, function (k, s) { return { aR: -0.2 + s * 0.04, aL: -0.2 - s * 0.04, lean: 0.02 + s * 0.02, bodyY: s * 0.012, headX: s * 0.03 }; }); },
  idle_relax: function () { return bvLoop(8, function (k, s, c) { return { aR: -0.15 + s * 0.06, aL: -0.2 - s * 0.06, eR: -0.7, eL: -0.6, tw: c * 0.05, headX: s * 0.04, lean: 0.03, bodyY: s * 0.01 }; }); },
  idle_guard: function () { return bvLoop(8, function (k, s) { return { aR: -1.0 + s * 0.04, eR: -2.0, aL: -1.15, eL: -2.1, tw: 0.3, bodyY: -0.08 + s * 0.015, hipR: 0.25, hipL: -0.25, knR: 0.4, knL: 0.3, lean: 0.08 }; }); },
  idle_hero: function () { return bvLoop(8, function (k, s) { return { aR: -0.1, eR: -2.3, armRZ: 0.9, aL: -0.1, eL: -2.3, armLZ: -0.9, headX: -0.1 + s * 0.02, lean: -0.05, bodyY: s * 0.01, hipR: 0.1, hipL: -0.1 }; }); },
  idle_ready: function () { return bvLoop(8, function (k, s) { return { aR: -0.9 + s * 0.04, eR: -1.6, aL: -0.4, eL: -0.8, tw: -0.3, bodyY: -0.04 + s * 0.012, hipR: 0.2, hipL: -0.2, knR: 0.25, knL: 0.2, lean: 0.06 }; }); },
  idle_arms: function () { return bvLoop(8, function (k, s) { return { aR: -1.0, eR: -2.4, armRZ: -0.3, aL: -1.0, eL: -2.4, armLZ: 0.3, headX: s * 0.03, lean: -0.03 + s * 0.015, bodyY: s * 0.01 }; }); },
  idle_wary: function () { return bvLoop(8, function (k, s, c) { return { aR: -0.5, eR: -1.2, aL: -0.5, eL: -1.2, lean: 0.2, bodyY: -0.14 + s * 0.01, knR: 0.5, knL: 0.5, hipR: 0.3, hipL: -0.3, headX: 0.1, tw: c * 0.08 }; }); }
};
POSE_X.throw = POSE_X.throw_;
var POSE_DUR = { uppercut: 0.55, cross: 0.6, sweep: 0.6, kick: 0.5, jab: 0.4, charge: 0.65, chop: 0.65, leap: 0.9, dual: 0.65, raise: 1.0, channel: 1.2, point: 0.55, summon: 1.0, pray: 1.0, throw: 0.55, push: 0.5, ground: 0.7, circle: 1.2, gather: 1.1, beam: 1.2, roar: 1.0, sidecast: 0.6, quick: 0.4, kneel: 0.8, highshot: 0.65 };
var POSE_MENU = {
  w: [['', 'Preset pose…'], ['walk', 'Walk cycle'], ['run', 'Run cycle'], ['jog', 'Jog'], ['march', 'March'], ['strut', 'Proud strut'], ['sneak', 'Sneak'], ['idle_breath', 'Standing: breathing'], ['idle_relax', 'Standing: relaxed'], ['idle_guard', 'Standing: fists up guard'], ['idle_ready', 'Standing: weapon ready'], ['idle_hero', 'Standing: hands on hips'], ['idle_arms', 'Standing: arms crossed'], ['idle_wary', 'Standing: wary crouch'], ['neutral', 'Neutral (blank)']],
  b: [['', 'Preset pose…'], ['bow', 'Bow draw & release'], ['quick', 'Quick shot'], ['kneel', 'Kneeling shot'], ['highshot', 'High arc shot'], ['neutral', 'Neutral (blank)']],
  m: [['', 'Preset pose…'], ['slash', 'Slash swing'], ['back', 'Backhand sweep'], ['slam', 'Overhead slam'], ['thrust', 'Thrust'], ['spin', 'Spin'], ['uppercut', 'Uppercut'], ['cross', 'Cross slash (X)'], ['sweep', 'Low sweep'], ['kick', 'Front kick'], ['jab', 'Quick jab'], ['charge', 'Shoulder charge'], ['chop', 'Two-hand chop'], ['leap', 'Leap slam'], ['dual', 'Dual slash'], ['neutral', 'Neutral (blank)']],
  c: [['', 'Preset pose…'], ['slash', 'Slash swing'], ['cast', 'Cast / raise arms'], ['spin', 'Spin'], ['raise', 'Raise both arms'], ['channel', 'Channel (arms forward)'], ['point', 'Point & blast'], ['summon', 'Summon (arms rise)'], ['pray', 'Pray / heal'], ['throw', 'Overhand throw'], ['push', 'Palm push'], ['ground', 'Ground slam'], ['circle', 'Arm circles'], ['gather', 'Crouch & gather power'], ['beam', 'Beam stance'], ['roar', 'Roar'], ['sidecast', 'Side sweep cast'], ['kick', 'Front kick'], ['leap', 'Leap strike'], ['neutral', 'Neutral (blank)']]
};
function basicAn(id) { var a = (typeof SKILL_ANIMS !== 'undefined') && SKILL_ANIMS[id]; return a && a.keys && a.keys.length ? a : null; }
