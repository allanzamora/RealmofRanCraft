/* basic_anims.js - editable BASIC ATTACK, BOW and MOVEMENT animations (Skill Animation Editor: pick them at the top of the list).
   basic_m1 / basic_m2 / basic_m3 = 3-hit melee combo (m3 is the finisher, +35% damage) · basic_bow = bow shot · mv_walk / mv_run = walking and running cycles.
   Custom poses are stored in SKILL_ANIMS (skill_anims.js) like skills. Melee 2/3 ship with a default pose so the combo is not boring. */
var BASIC_IDS = [['basic_m1', '⚔ Basic attack 1 (melee)', 'm'], ['basic_m2', '⚔ Basic attack 2 (melee)', 'm'], ['basic_m3', '⚔ Basic attack 3 (melee finisher)', 'm'], ['basic_bow', '🏹 Basic attack (Bow)', 'b'], ['mv_walk', '🚶 Walking', 'w'], ['mv_run', '🏃 Running', 'w']];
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
  if (name === 'bow') return [BV(0, { aL: -1.45, eL: -0.05, armLZ: -0.05, aR: -1.4, eR: -0.25, tw: -0.8, lean: 0.02 }), BV(0.5, { aL: -1.45, eL: -0.05, armLZ: -0.05, aR: -1.4, eR: -2.55, armRZ: 0.5, tw: -0.8, lean: 0.02 }), BV(1, { aL: -1.45, eL: -0.05, armLZ: -0.05, aR: -1.4, eR: -1.65, armRZ: 0.3, tw: -0.8, lean: 0.02 })];
  if (name === 'thrust') return [BV(0, {}), BV(0.3, { aR: -1.0, eR: -2.0, tw: 0.6, lean: -0.1, lunge: -0.3 }), BV(0.5, { aR: -1.55, eR: -0.05, tw: -0.4, lean: 0.4, lunge: 1.4, hipR: 0.4, hipL: -0.4 }), BV(1, {})];
  if (name === 'back') return BASIC_DEF[2].keys.map(function (r) { return r.slice(); });
  if (name === 'slam') return BASIC_DEF[3].keys.map(function (r) { return r.slice(); });
  return null;
}
function basicAn(id) { var a = (typeof SKILL_ANIMS !== 'undefined') && SKILL_ANIMS[id]; return a && a.keys && a.keys.length ? a : null; }
