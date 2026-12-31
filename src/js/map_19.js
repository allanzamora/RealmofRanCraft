/* map_19.js - six big Moviex-Plains-sized maps with fixed-EXP mobs (gold + EXP only, no item drops, no boss, no edge elites):
   Lv 110-120 maps pay the same EXP as Prison Room B1, Lv 130-140 maps the same as Prison Room B2. */
(function () {
  var XP1 = 13600, G1 = [3000, 6000], XP2 = 14600, G2 = [4000, 8000];     // = Prison B1 / B2 values (map_14.js)
  function mob(key, name, lvl, role, scale, weapon, look, hi) {
    E(key, name, lvl, role, scale, weapon, look, { hpMul: 3 });
    var T = ENEMY_TYPES[key]; T.xp = hi ? XP2 : XP1; T.fixedXp = true; T.goldOnly = true; T.gold = hi ? G2.slice() : G1.slice(); T.aggro = 14;
  }
  /* ---- Lv 110-120 ---- */
  mob('cc_raider', 'Canyon Raider', 110, 'f', 1.15, W('dagger', 0xd8c8b0), { skin: 0xb8764a, shirt: 0x8a2e1c, pants: 0x4a2a1a, hair: 0x1a1a1a, cape: 0x6a1a10, eye: 0xffb030, eyeGlow: true });
  mob('cc_brute', 'Magma Brute', 111, 'b', 1.4, W('axe', 0x3a2a2a), { skin: 0x8a3a22, shirt: 0x4a1a10, pants: 0x2a1410, hair: null, bald: true, bulk: 1.35, pads: true, padColor: 0x6a2a14, eye: 0xff5a1a, eyeGlow: true });
  mob('cc_seer', 'Cinder Seer', 112, 'm', 1.2, W('staff', 0xff7a2a, true), { skin: 0xc89070, shirt: 0xc84a1a, pants: 0x5a2410, hair: null, bald: true, cape: 0x8a2a10, eye: 0xffe14a, eyeGlow: true });
  mob('ft_stalker', 'Ice Stalker', 114, 'f', 1.15, W('dagger', 0xbfe8ff, true), { skin: 0xc8e0f0, shirt: 0x3a6a9a, pants: 0x24405a, hair: 0xf0f8ff, eye: 0x6aeaff, eyeGlow: true });
  mob('ft_golem', 'Glacier Guardian', 115, 'b', 1.45, W('greatsword', 0x9ad8f0), { skin: 0xa8d0e8, shirt: 0x5a8ab0, pants: 0x34567a, hair: null, bald: true, helmet: true, armor: 0x6a9ac0, pads: true, padColor: 0xdff4ff, bulk: 1.4, eye: 0x9aeaff, eyeGlow: true });
  mob('ft_warlock', 'Frost Warlock', 116, 'm', 1.25, W('staff', 0x6ad8ff, true), { skin: 0xd8e8f4, shirt: 0x24408a, pants: 0x182a5a, hair: 0xdff0ff, cape: 0x2a58b8, eye: 0x4aeaff, eyeGlow: true });
  mob('rr_hunter', 'Ruin Hunter', 118, 'f', 1.2, W('spear', 0x9ab08a), { skin: 0x9a7a52, shirt: 0x3a5a2a, pants: 0x2a3a1c, hair: 0x2a1c10, cape: 0x4a6a30, eye: 0xb6ff5a, eyeGlow: true });
  mob('rr_guardian', 'Moss Guardian', 119, 'b', 1.5, W('greatsword', 0x6a8a6a), { skin: 0x6a8a52, shirt: 0x4a6a3a, pants: 0x2a4a2a, hair: null, bald: true, helmet: true, armor: 0x5a7a4a, pads: true, padColor: 0x7a9a5a, bulk: 1.4, eye: 0xd8ff6a, eyeGlow: true });
  mob('rr_witch', 'Vine Witch', 120, 'm', 1.25, W('staff', 0x7aff5a, true), { skin: 0x8ac07a, shirt: 0x1f6a3a, pants: 0x144a28, hair: 0x2aff6a, cape: 0x1a5a30, eye: 0xeaff6a, eyeGlow: true });
  /* ---- Lv 130-140 ---- */
  mob('ow_cultist', 'Ashen Cultist', 130, 'm', 1.2, W('staff', 0xff4a2a, true), { skin: 0x7a6a64, shirt: 0x2a1c1c, pants: 0x1a1212, hair: null, bald: true, cape: 0x4a1010, eye: 0xff3a1a, eyeGlow: true }, 1);
  mob('ow_knight', 'Obsidian Knight', 131, 'b', 1.4, W('greatsword', 0x1a1a22), { skin: 0xc09a80, shirt: 0x14101a, pants: 0x0e0a14, hair: null, bald: true, helmet: true, armor: 0x1c1822, pads: true, padColor: 0x6a2a8a, bulk: 1.35, eye: 0xb04aff, eyeGlow: true }, 1);
  mob('ow_reaver', 'Magma Reaver', 132, 'f', 1.3, W('axe', 0xff6a2a, true), { skin: 0x9a4a2a, shirt: 0x3a1410, pants: 0x240c08, hair: 0xff5a1a, bulk: 1.2, pads: true, padColor: 0x5a1a10, eye: 0xffd23a, eyeGlow: true }, 1);
  mob('sc_assassin', 'Gale Assassin', 134, 'f', 1.15, W('dagger', 0xcfe4ff, true), { skin: 0xd0b090, shirt: 0x3a4a6a, pants: 0x242e46, hair: 0xe8f0ff, cape: 0x5a74a8, eye: 0xa8e8ff, eyeGlow: true }, 1);
  mob('sc_sentinel', 'Storm Sentinel', 135, 'b', 1.45, W('spear', 0xffe14a, true), { skin: 0xb8a890, shirt: 0x34405a, pants: 0x222a3e, hair: null, bald: true, helmet: true, armor: 0x44527a, pads: true, padColor: 0xffe14a, bulk: 1.4, eye: 0xfff06a, eyeGlow: true }, 1);
  mob('sc_monk', 'Thunder Monk', 136, 'm', 1.25, W('staff', 0xffe94a, true), { skin: 0xc8a888, shirt: 0xe0b020, pants: 0x4a3a10, hair: null, bald: true, cape: 0x6a5a20, eye: 0xffffff, eyeGlow: true }, 1);
  mob('av_walker', 'Void Walker', 138, 'f', 1.25, W('dagger', 0xb06aff, true), { skin: 0x2a1c4a, shirt: 0x180e30, pants: 0x0e0820, hair: null, bald: true, cape: 0x3a1a7a, eye: 0xe06aff, eyeGlow: true }, 1);
  mob('av_reaper', 'Shadow Reaper', 139, 'b', 1.5, W('greatsword', 0x5a2a9a, true), { skin: 0x3a2a5a, shirt: 0x120a24, pants: 0x0a0618, hair: null, bald: true, helmet: true, armor: 0x1a1232, pads: true, padColor: 0x7a3aff, bulk: 1.4, cape: 0x2a1060, eye: 0xff4aff, eyeGlow: true }, 1);
  mob('av_eater', 'Star Eater', 140, 'm', 1.3, W('staff', 0x4affea, true), { skin: 0x4a3a7a, shirt: 0x24106a, pants: 0x140a3a, hair: 0x4affea, cape: 0x1a2a8a, eye: 0x4affea, eyeGlow: true }, 1);

  /* ---- Lv 145: non-humanoid Archive mobs. 8% chance to drop exactly one certificate (T.certDrop) ---- */
  function bmob(key, name, beast, scale, lv) {
    E(key, name, lv, 'b', scale, W('dagger', 0x888888), {}, { hpMul: 3 });
    var T = ENEMY_TYPES[key]; T.xp = 15600; T.fixedXp = true; T.goldOnly = true; T.gold = [5000, 10000]; T.aggro = 14; T.certDrop = 0.08; T.beast = beast;
  }
  bmob('ar_wolf', 'Archive Wolf', { k: 'wolf', c1: 0x3a4a7a, c2: 0xcfd8ff, eye: 0x66ccff, glow: 1 }, 1.5, 155);
  bmob('ar_golem', 'Tome Golem', { k: 'golem', c1: 0x6a5a3a, c2: 0xffd54f, eye: 0xffd54f, glow: 1 }, 1.7, 160);
  bmob('ar_spider', 'Ink Spider', { k: 'spider', c1: 0x1a1a2a, c2: 0x8a4aff, eye: 0xb06aff, glow: 1 }, 1.5, 158);

  function bigMap(id, name, min, enemies, weather, theme, props, rockCol) {
    MAPS.push({ id: id, name: name, min: min, R: 340, safeR: 16, tier: 9, hub: false, weather: weather, noBoss: true, noEdge: true, enemies: enemies, theme: theme,
      build: function (g, m) {
        var clear = function (x, z) { return Math.hypot(x, z) < m.safeR + 4; };
        props(g, m, clear); addRocks(g, m, 60, rockCol);
      } });
  }
  function sc(g, m, clear, parts, n, o) { scatter(g, parts, n, Object.assign({ rMin: m.safeR + 6, rMax: m.R + 8, sMin: 0.8, sMax: 1.5, obs: 0.8, gap: 1.4, clear: clear }, o)); }

  bigMap('canyon', 'Crimson Canyon', 100, ['cc_raider', 'cc_brute', 'cc_seer'], 'ember',
    { sky: 0xe8a070, fog: [50, 190], hemi: [0xffd8b0, 0x6a2a1a, 0.75], sun: 0xffc890, ground: '#8a3a22', speck: ['#7a3020', '#a24a2a', '#6a2a1a'], mount: 0x8a4a34, cloud: 0xffd8c0 },
    function (g, m, clear) {
      var rock = stdMat(0x9a4a2c, { flatShading: true }), dark = stdMat(0x6a2e1c, { flatShading: true }), cact = stdMat(0x4a6a3a);
      sc(g, m, clear, [{ geo: geoUp(new THREE.CylinderGeometry(1.6, 2.6, 11, 6), 5.5), mat: rock }], 55, { sMin: 0.7, sMax: 1.7, obs: 1.2 });
      sc(g, m, clear, [{ geo: geoUp(new THREE.BoxGeometry(3.2, 2.2, 3.2), 1.1), mat: dark }], 45, { obs: 1.3 });
      sc(g, m, clear, [{ geo: geoUp(new THREE.CylinderGeometry(0.28, 0.34, 3, 6), 1.5), mat: cact }, { geo: geoUp(new THREE.CylinderGeometry(0.2, 0.2, 1.4, 6), 2.2), mat: cact }], 50, { obs: 0.4 });
    }, 0x7a3a24);
  bigMap('tundra', 'Frostbite Tundra', 105, ['ft_stalker', 'ft_golem', 'ft_warlock'], 'snow',
    { sky: 0xbcd8ee, fog: [45, 180], hemi: [0xe8f4ff, 0x5a6a80, 0.85], sun: 0xe8f4ff, ground: '#dfe9f2', speck: ['#cfdde9', '#eef5fb', '#bccddd'], mount: 0x9ab0c8, cloud: 0xffffff },
    function (g, m, clear) {
      var snowM = stdMat(0xf4f9ff), trunk = stdMat(0x4a3a30), ice = stdMat(0x7ae0ff, { emissive: 0x2a8ab0, emissiveIntensity: 0.6, transparent: true, opacity: 0.85 });
      sc(g, m, clear, [{ geo: geoUp(new THREE.CylinderGeometry(0.2, 0.3, 1.6, 6), 0.8), mat: trunk }, { geo: geoUp(new THREE.ConeGeometry(1.5, 2.6, 7), 2.6), mat: snowM }, { geo: geoUp(new THREE.ConeGeometry(1.0, 2.0, 7), 3.8), mat: snowM }], 120, { sMin: 0.8, sMax: 1.7, obs: 0.55 });
      sc(g, m, clear, [{ geo: geoUp(new THREE.OctahedronGeometry(1.1), 1.8), mat: ice }], 60, { sMin: 0.7, sMax: 1.8, obs: 0.9 });
    }, 0xb8c8d8);
  bigMap('ruins', 'Overgrown Ruins', 110, ['rr_hunter', 'rr_guardian', 'rr_witch'], 'spore',
    { sky: 0x86b49a, fog: [40, 170], hemi: [0xd8ffe0, 0x24402a, 0.7], sun: 0xe8ffd0, ground: '#2f5a36', speck: ['#244a2c', '#3c7044', '#2a5230'], mount: 0x3a5a48, cloud: 0xd8f0dc },
    function (g, m, clear) {
      var stone = stdMat(0x7a8a78, { flatShading: true }), moss = stdMat(0x3a6a3a), trunk = stdMat(0x4a3a24);
      sc(g, m, clear, [{ geo: geoUp(new THREE.BoxGeometry(1.6, 7, 1.6), 3.5), mat: stone }, { geo: geoUp(new THREE.BoxGeometry(2.0, 0.6, 2.0), 7.2), mat: moss }], 55, { sMin: 0.8, sMax: 1.5, obs: 0.9 });
      sc(g, m, clear, [{ geo: geoUp(new THREE.BoxGeometry(5, 1.4, 1.4), 0.7), mat: stone }], 35, { obs: 1.2 });
      sc(g, m, clear, [{ geo: geoUp(new THREE.CylinderGeometry(0.3, 0.45, 2.4, 6), 1.2), mat: trunk }, { geo: geoUp(new THREE.SphereGeometry(1.6, 7, 6), 3.2), mat: moss }], 80, { sMin: 0.8, sMax: 1.7, obs: 0.6 });
    }, 0x5a6a58);
  bigMap('obsidian', 'Obsidian Wastes', 115, ['ow_cultist', 'ow_knight', 'ow_reaver'], 'ember',
    { sky: 0x120a12, fog: [30, 150], hemi: [0xc890ff, 0x180c20, 0.6], sun: 0xb070ff, ground: '#1a1318', speck: ['#241a24', '#120c14', '#32243a'], mount: 0x1a1220, cloud: 0x2a1a30 },
    function (g, m, clear) {
      var obs0 = stdMat(0x14101c, { flatShading: true, metalness: 0.5, roughness: 0.35 }), lava = stdMat(0xff5a1a, { emissive: 0xff3a00, emissiveIntensity: 1 }), glow = stdMat(0x7a2aaa, { emissive: 0xb04aff, emissiveIntensity: 0.9 });
      sc(g, m, clear, [{ geo: geoUp(new THREE.ConeGeometry(1.4, 8, 5), 4), mat: obs0 }], 70, { sMin: 0.7, sMax: 1.7, obs: 1.0 });
      sc(g, m, clear, [{ geo: geoUp(new THREE.OctahedronGeometry(0.9), 1.2), mat: glow }], 45, { obs: 0.5 });
      sc(g, m, clear, [{ geo: geoUp(new THREE.SphereGeometry(0.7, 8, 6), 0.3), mat: lava }], 50, { obs: 0, shadow: false });
    }, 0x2a2030);
  bigMap('citadel', 'Storm Citadel', 120, ['sc_assassin', 'sc_sentinel', 'sc_monk'], null,
    { sky: 0x3a4258, fog: [35, 165], hemi: [0xb8c8f0, 0x1c2234, 0.7], sun: 0x9ab0e8, ground: '#3e4452', speck: ['#343a48', '#4a5262', '#2c3240'], mount: 0x2a3042, cloud: 0x5a6482 },
    function (g, m, clear) {
      var wallM = stdMat(0x5a6482, { flatShading: true }), rod = stdMat(0x2a3042, { metalness: 0.7, roughness: 0.4 }), spark = stdMat(0xffe94a, { emissive: 0xffe14a, emissiveIntensity: 1 });
      sc(g, m, clear, [{ geo: geoUp(new THREE.BoxGeometry(3.4, 10, 3.4), 5), mat: wallM }, { geo: geoUp(new THREE.BoxGeometry(4, 0.8, 4), 10.4), mat: rod }], 45, { sMin: 0.8, sMax: 1.5, obs: 1.2 });
      sc(g, m, clear, [{ geo: geoUp(new THREE.CylinderGeometry(0.12, 0.16, 7, 5), 3.5), mat: rod }, { geo: geoUp(new THREE.SphereGeometry(0.35, 6, 5), 7.2), mat: spark }], 60, { obs: 0.3 });
      sc(g, m, clear, [{ geo: geoUp(new THREE.BoxGeometry(6, 2, 1.2), 1), mat: wallM }], 40, { obs: 1.2 });
    }, 0x4a5268);
  bigMap('voidgarden', 'Abyssal Void Garden', 125, ['av_walker', 'av_reaper', 'av_eater'], 'spore',
    { sky: 0x0a0820, fog: [28, 145], hemi: [0xb09aff, 0x120a2a, 0.65], sun: 0x8a6aff, ground: '#1c1038', speck: ['#281848', '#140a2a', '#3a2466'], mount: 0x140a30, cloud: 0x2a1a5a },
    function (g, m, clear) {
      var crystalA = stdMat(0x6a3aff, { emissive: 0x7a4aff, emissiveIntensity: 0.9, transparent: true, opacity: 0.9 }), crystalB = stdMat(0x2affd8, { emissive: 0x2affd8, emissiveIntensity: 0.9, transparent: true, opacity: 0.85 }), bark = stdMat(0x1a1030, { flatShading: true });
      sc(g, m, clear, [{ geo: geoUp(new THREE.OctahedronGeometry(1.2), 2.4), mat: crystalA }], 55, { sMin: 0.7, sMax: 1.9, obs: 0.9 });
      sc(g, m, clear, [{ geo: geoUp(new THREE.ConeGeometry(0.6, 3.4, 5), 1.7), mat: crystalB }], 50, { obs: 0.5 });
      sc(g, m, clear, [{ geo: geoUp(new THREE.CylinderGeometry(0.2, 0.5, 5, 5), 2.5), mat: bark }, { geo: geoUp(new THREE.ConeGeometry(1.8, 2.4, 5), 5.6), mat: bark }], 60, { sMin: 0.8, sMax: 1.6, obs: 0.7 });
    }, 0x2a1a48);
  bigMap('archive', 'Archive Wastes', 140, ['ar_wolf', 'ar_golem', 'ar_spider'], 'spore',
    { sky: 0x1a1830, fog: [30, 150], hemi: [0xd8c8ff, 0x1a1030, 0.65], sun: 0xc8b0ff, ground: '#2a2440', speck: ['#362e52', '#1e1830', '#463a6a'], mount: 0x1c1630, cloud: 0x3a2f5a },
    function (g, m, clear) {
      var page = stdMat(0xf4ead0, { flatShading: true }), ink = stdMat(0x22183a, { flatShading: true }), glowM = stdMat(0xffd54f, { emissive: 0xffb020, emissiveIntensity: 0.9 });
      sc(g, m, clear, [{ geo: geoUp(new THREE.BoxGeometry(1.8, 6, 0.5), 3), mat: page }], 50, { sMin: 0.8, sMax: 1.6, obs: 0.9 });
      sc(g, m, clear, [{ geo: geoUp(new THREE.BoxGeometry(2.6, 1.6, 1.6), 0.8), mat: ink }], 40, { obs: 1.0 });
      sc(g, m, clear, [{ geo: geoUp(new THREE.OctahedronGeometry(0.6), 1.2), mat: glowM }], 40, { obs: 0.4 });
    }, 0x2a2240);
})();
