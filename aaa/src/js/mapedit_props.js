/* mapedit_props.js - extra Map Editor props: buildings, ruins, bridges, fences, themed objects from the other maps. ME_PREFAB[kind](s, g, d) builds the mesh (s = size), ME_FOOT[kind](s, at) adds the collision circles (at(u, v, r) in local coords), ME_SQ = kinds that rotate in 90-degree steps. */
var ME_SQ = { roadtile: 1, roadtile2: 1, house: 1, tower: 0, castlewall: 1, ruins: 1, gate: 1, temple: 1, fence: 1, bridge: 1, stall: 1, wagon: 1, windmill: 1, igloo: 1, throne: 1, signpost: 1, hut: 1, wall2: 1 };
var ME_PREFAB = {}, ME_FOOT = {};
(function () {
  function glow(c, e) { return new THREE.MeshStandardMaterial({ color: c, emissive: e == null ? c : e, emissiveIntensity: 0.9, roughness: 0.6 }); }
  function B(g, w, h, d, x, y, z, mat, ry) { var o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); o.position.set(x, y, z); if (ry) o.rotation.y = ry; o.castShadow = true; o.receiveShadow = true; g.add(o); return o; }
  function C(g, rt, rb, h, x, y, z, mat, seg) { var o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 10), mat); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; }
  function K(g, r, h, x, y, z, mat, seg, ry) { var o = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg || 8), mat); o.position.set(x, y, z); if (ry) o.rotation.y = ry; o.castShadow = true; g.add(o); return o; }
  function S(g, r, x, y, z, mat, sy) { var o = new THREE.Mesh(new THREE.SphereGeometry(r, 9, 7), mat); o.position.set(x, y, z); if (sy) o.scale.y = sy; o.castShadow = true; g.add(o); return o; }
  function row(len, step, fn) { for (var u = -len / 2; u <= len / 2 + 0.01; u += step) fn(u); }

  /* ---- buildings ---- */
  ME_PREFAB.house = function (s, g) { var w = mc(0xd8c8a8), rf = mc(0xa83a2a); B(g, s * 2, s * 1.2, s * 1.6, 0, s * 0.6, 0, w); var r = K(g, s * 1.55, s * 0.9, 0, s * 1.65, 0, rf, 4, Math.PI / 4); r.scale.z = 0.85; B(g, s * 0.4, s * 0.7, 0.1, 0, s * 0.35, s * 0.81, mc(0x5a3a1e)); B(g, s * 0.35, s * 0.35, 0.1, s * 0.6, s * 0.7, s * 0.81, glow(0xffe08a)); B(g, s * 0.3, s * 0.8, s * 0.3, -s * 0.6, s * 1.7, -s * 0.3, mc(0x6a5a50)); };
  ME_FOOT.house = function (s, at) { row(s * 2, s * 0.6, function (u) { at(u, -s * 0.5, s * 0.75); at(u, s * 0.5, s * 0.75); }); };
  ME_PREFAB.hut = function (s, g) { C(g, s * 0.9, s, s * 1.1, 0, s * 0.55, 0, mc(0x9a7a4a), 10); K(g, s * 1.25, s * 1.1, 0, s * 1.65, 0, mc(0xc8a850), 10); B(g, s * 0.35, s * 0.6, 0.1, 0, s * 0.3, s * 0.98, mc(0x3a2412)); };
  ME_FOOT.hut = function (s, at) { at(0, 0, s * 1.05); };
  ME_PREFAB.tower = function (s, g) { C(g, s * 0.85, s, s * 5, 0, s * 2.5, 0, mc(0x8a8f98), 12); C(g, s * 1.15, s * 1.15, s * 0.4, 0, s * 5.1, 0, mc(0x7a7f88), 12); K(g, s * 1.3, s * 1.8, 0, s * 6.2, 0, mc(0x3a4a8a), 12); B(g, s * 0.25, s * 0.5, 0.1, 0, s * 3.4, s * 0.9, glow(0xffe08a)); };
  ME_FOOT.tower = function (s, at) { at(0, 0, s * 1.05); };
  ME_PREFAB.castlewall = function (s, g) { var m = mc(0x9a9488); B(g, s * 4, s * 1.8, s * 0.6, 0, s * 0.9, 0, m); for (var i = -3; i <= 3; i += 1) B(g, s * 0.35, s * 0.4, s * 0.6, i * s * 0.55, s * 2.0, 0, m); B(g, s * 0.9, s * 2.4, s * 0.9, -s * 2, s * 1.2, 0, mc(0x8a8478)); B(g, s * 0.9, s * 2.4, s * 0.9, s * 2, s * 1.2, 0, mc(0x8a8478)); };
  ME_FOOT.castlewall = function (s, at) { row(s * 4.4, s * 0.45, function (u) { at(u, 0, s * 0.5); }); };
  ME_PREFAB.ruins = function (s, g) { var m = mc(0x8a8478), m2 = mc(0x6f6a60); B(g, s * 2, s * 1.6, s * 0.4, 0, s * 0.8, -s * 0.8, m); B(g, s * 0.4, s * 1.1, s * 1.4, -s * 1, s * 0.55, 0, m2); B(g, s * 0.9, s * 0.6, s * 0.4, s * 0.6, s * 0.3, s * 0.8, m); var p = C(g, s * 0.3, s * 0.35, s * 2.2, s * 0.9, s * 1.1, -s * 0.2, m2, 8); p.rotation.z = 0.15; for (var i = 0; i < 5; i++) B(g, s * 0.3, s * 0.25, s * 0.3, (i - 2) * s * 0.35, s * 0.12, s * 0.2 + (i % 2) * s * 0.3, m2, i); };
  ME_FOOT.ruins = function (s, at) { row(s * 2, s * 0.6, function (u) { at(u, -s * 0.8, s * 0.5); }); at(-s, 0, s * 0.7); at(s * 0.9, -s * 0.2, s * 0.4); at(s * 0.6, s * 0.8, s * 0.5); };
  ME_PREFAB.gate = function (s, g) { var m = mc(0x9a9488); B(g, s * 0.7, s * 3.6, s * 0.7, -s * 1.4, s * 1.8, 0, m); B(g, s * 0.7, s * 3.6, s * 0.7, s * 1.4, s * 1.8, 0, m); B(g, s * 3.6, s * 0.7, s * 0.8, 0, s * 3.8, 0, mc(0x7a7468)); B(g, s * 0.9, s * 0.3, s * 0.9, -s * 1.4, s * 3.75, 0, m); B(g, s * 0.9, s * 0.3, s * 0.9, s * 1.4, s * 3.75, 0, m); };
  ME_FOOT.gate = function (s, at) { at(-s * 1.4, 0, s * 0.6); at(s * 1.4, 0, s * 0.6); };
  ME_PREFAB.temple = function (s, g) { var m = mc(0xd8d2b8); B(g, s * 4, s * 0.4, s * 3, 0, s * 0.2, 0, mc(0xb8b29a)); B(g, s * 3.6, s * 0.3, s * 2.6, 0, s * 0.55, 0, mc(0xc8c2aa)); for (var i = -2; i <= 2; i++) { C(g, s * 0.22, s * 0.26, s * 2.2, i * s * 0.8, s * 1.8, -s * 1, m, 10); C(g, s * 0.22, s * 0.26, s * 2.2, i * s * 0.8, s * 1.8, s * 1, m, 10); } B(g, s * 3.8, s * 0.35, s * 2.8, 0, s * 3.0, 0, m); K(g, s * 2.4, s * 0.9, 0, s * 3.6, 0, mc(0xb86a4a), 4, Math.PI / 4).scale.z = 0.8; };
  ME_FOOT.temple = function (s, at) { for (var i = -2; i <= 2; i++) { at(i * s * 0.8, -s, s * 0.35); at(i * s * 0.8, s, s * 0.35); } };
  ME_PREFAB.pyramid = function (s, g) { K(g, s * 1.9, s * 3, 0, s * 1.5, 0, mc(0xd8b86a), 4, Math.PI / 4); };
  ME_FOOT.pyramid = function (s, at) { at(0, 0, s * 1.2); at(s * 0.9, s * 0.9, s * 0.7); at(-s * 0.9, s * 0.9, s * 0.7); at(s * 0.9, -s * 0.9, s * 0.7); at(-s * 0.9, -s * 0.9, s * 0.7); };
  ME_PREFAB.obelisk = function (s, g) { var o = C(g, s * 0.3, s * 0.55, s * 4, 0, s * 2, 0, mc(0x2a2f3a), 4); o.rotation.y = Math.PI / 4; K(g, s * 0.3, s * 0.6, 0, s * 4.3, 0, mc(0x2a2f3a), 4, Math.PI / 4); B(g, s * 1.3, s * 0.3, s * 1.3, 0, s * 0.15, 0, mc(0x3a4050)); S(g, s * 0.18, 0, s * 4.9, 0, glow(0x6ad8ff)); };
  ME_FOOT.obelisk = function (s, at) { at(0, 0, s * 0.65); };
  ME_PREFAB.windmill = function (s, g) { C(g, s * 0.7, s * 1.1, s * 3.4, 0, s * 1.7, 0, mc(0xd8c8a8), 10); K(g, s * 0.95, s * 1, 0, s * 3.9, 0, mc(0x8a4a2a), 10); for (var i = 0; i < 4; i++) { var b = B(g, s * 0.35, s * 2.4, s * 0.06, 0, 0, 0, mc(0xe8e0d0)); b.position.set(Math.sin(i * 1.571) * s * 1.2, s * 3.2 + Math.cos(i * 1.571) * s * 1.2, s * 0.8); b.rotation.z = -i * 1.571; } };
  ME_FOOT.windmill = function (s, at) { at(0, 0, s * 1.15); };
  ME_PREFAB.fountain = function (s, g) { C(g, s * 1.6, s * 1.7, s * 0.5, 0, s * 0.25, 0, mc(0x9a9a9a), 16); C(g, s * 1.35, s * 1.35, s * 0.1, 0, s * 0.5, 0, new THREE.MeshStandardMaterial({ color: 0x4aa8e8, roughness: 0.2, transparent: true, opacity: 0.8 }), 16); C(g, s * 0.25, s * 0.35, s * 1.8, 0, s * 1.2, 0, mc(0xb0b0b0), 8); C(g, s * 0.7, s * 0.3, s * 0.3, 0, s * 1.9, 0, mc(0xb0b0b0), 10); };
  ME_FOOT.fountain = function (s, at) { at(0, 0, s * 1.75); };
  ME_PREFAB.fence = function (s, g) { var m = mc(0x8a6a3e); for (var i = -2; i <= 2; i++) B(g, s * 0.18, s * 1.1, s * 0.18, i * s * 0.5, s * 0.55, 0, m); B(g, s * 2.2, s * 0.14, s * 0.1, 0, s * 0.85, 0, m); B(g, s * 2.2, s * 0.14, s * 0.1, 0, s * 0.4, 0, m); };
  ME_FOOT.fence = function (s, at) { row(s * 2, s * 0.5, function (u) { at(u, 0, s * 0.3); }); };
  ME_PREFAB.bridge = function (s, g) { var m = mc(0x9a7040), d = mc(0x6a4a28); for (var i = -4; i <= 4; i++) B(g, s * 0.28, s * 0.12, s * 1.6, i * s * 0.32, s * 0.2, 0, i % 2 ? m : d); [-1, 1].forEach(function (k) { B(g, s * 3, s * 0.1, s * 0.12, 0, s * 1.0, k * s * 0.85, d); for (var i = -3; i <= 3; i += 1.5) B(g, s * 0.14, s * 0.9, s * 0.14, i * s * 0.42, s * 0.6, k * s * 0.85, d); }); };
  ME_FOOT.bridge = function (s, at) { row(s * 2.8, s * 0.6, function (u) { at(u, -s * 0.9, s * 0.35); at(u, s * 0.9, s * 0.35); }); };
  ME_PREFAB.stall = function (s, g) { B(g, s * 1.8, s * 0.7, s * 0.9, 0, s * 0.35, 0, mc(0x8a5a2e)); for (var i = 0; i < 6; i++) B(g, s * 0.3, s * 0.08, s * 1.3, (i - 2.5) * s * 0.3, s * 1.95 - 0.0, 0, mc(i % 2 ? 0xe8e0d0 : 0xc0392b)); B(g, s * 0.1, s * 1.8, s * 0.1, -s * 0.85, s * 0.95, s * 0.5, mc(0x6a4a28)); B(g, s * 0.1, s * 1.8, s * 0.1, s * 0.85, s * 0.95, s * 0.5, mc(0x6a4a28)); B(g, s * 0.5, s * 0.3, s * 0.4, -s * 0.3, s * 0.85, 0, mc(0xe8c040)); };
  ME_FOOT.stall = function (s, at) { at(-s * 0.5, 0, s * 0.6); at(s * 0.5, 0, s * 0.6); };
  ME_PREFAB.wagon = function (s, g) { B(g, s * 2, s * 0.6, s * 1.1, 0, s * 0.8, 0, mc(0x8a5a2e)); [-0.7, 0.7].forEach(function (x) { [-0.65, 0.65].forEach(function (z) { var w = C(g, s * 0.45, s * 0.45, s * 0.12, x * s, s * 0.45, z * s, mc(0x4a3018), 12); w.rotation.x = Math.PI / 2; }); }); B(g, s * 1.2, s * 0.7, s * 1.0, 0, s * 1.4, 0, mc(0xd8c8a0)); };
  ME_FOOT.wagon = function (s, at) { at(-s * 0.6, 0, s * 0.8); at(s * 0.6, 0, s * 0.8); };
  ME_PREFAB.signpost = function (s, g) { B(g, s * 0.14, s * 1.8, s * 0.14, 0, s * 0.9, 0, mc(0x6a4a28)); B(g, s * 1.0, s * 0.35, s * 0.08, s * 0.35, s * 1.5, 0, mc(0xb88a50)); B(g, s * 0.9, s * 0.3, s * 0.08, -s * 0.3, s * 1.05, 0, mc(0xb88a50)); };
  ME_FOOT.signpost = function (s, at) { at(0, 0, s * 0.3); };
  ME_PREFAB.throne = function (s, g) { B(g, s * 1.2, s * 0.9, s * 1.1, 0, s * 0.45, 0, mc(0x7a1f1f)); B(g, s * 1.2, s * 2.2, s * 0.25, 0, s * 1.5, -s * 0.5, mc(0x7a1f1f)); B(g, s * 0.25, s * 0.5, s * 1.0, -s * 0.6, s * 1.1, 0, mc(0xe8b830)); B(g, s * 0.25, s * 0.5, s * 1.0, s * 0.6, s * 1.1, 0, mc(0xe8b830)); S(g, s * 0.16, 0, s * 2.75, -s * 0.5, glow(0xff3030)); };
  ME_FOOT.throne = function (s, at) { at(0, 0, s * 0.9); };
  /* ---- themed objects ---- */
  ME_PREFAB.campfire = function (s, g) { for (var i = 0; i < 6; i++) { var l = C(g, s * 0.1, s * 0.1, s * 0.9, Math.cos(i) * s * 0.4, s * 0.12, Math.sin(i) * s * 0.4, mc(0x5a3a1e), 6); l.rotation.z = Math.PI / 2; l.rotation.y = -i; } K(g, s * 0.4, s * 1.0, 0, s * 0.6, 0, glow(0xff8a2a), 6); K(g, s * 0.22, s * 0.7, 0, s * 0.75, 0, glow(0xffd23a), 6); };
  ME_FOOT.campfire = function (s, at) { at(0, 0, s * 0.6); };
  ME_PREFAB.palm = function (s, g) { var t = C(g, s * 0.2, s * 0.3, s * 4, 0, s * 2, 0, mc(0x8a6a3e), 7); t.rotation.z = 0.12; for (var i = 0; i < 7; i++) { var l = K(g, s * 0.35, s * 2.2, Math.cos(i * 0.9) * s * 0.9 + s * 0.3, s * 4, Math.sin(i * 0.9) * s * 0.9, mc(0x3c9a4a), 4); l.rotation.z = Math.cos(i * 0.9) * 1.2; l.rotation.x = -Math.sin(i * 0.9) * 1.2; } };
  ME_FOOT.palm = function (s, at) { at(0, 0, s * 0.45); };
  ME_PREFAB.pine = function (s, g) { C(g, s * 0.2, s * 0.3, s * 1.4, 0, s * 0.7, 0, mc(0x6a4524), 7); for (var i = 0; i < 4; i++) K(g, s * (1.5 - i * 0.28), s * 1.7, 0, s * (1.6 + i * 1.0), 0, mc(i % 2 ? 0x2a7a4a : 0x226a3e), 8); };
  ME_FOOT.pine = function (s, at) { at(0, 0, s * 0.5); };
  ME_PREFAB.deadtree = function (s, g) { var m = mc(0x4a3a30); C(g, s * 0.15, s * 0.3, s * 3, 0, s * 1.5, 0, m, 6); for (var i = 0; i < 4; i++) { var b = C(g, s * 0.05, s * 0.12, s * 1.6, Math.cos(i * 1.6) * s * 0.4, s * (1.9 + i * 0.3), Math.sin(i * 1.6) * s * 0.4, m, 5); b.rotation.z = Math.cos(i * 1.6) * 0.9; b.rotation.x = Math.sin(i * 1.6) * 0.9; } };
  ME_FOOT.deadtree = function (s, at) { at(0, 0, s * 0.4); };
  ME_PREFAB.snowman = function (s, g) { var w = mc(0xf4f8ff); S(g, s * 0.8, 0, s * 0.8, 0, w); S(g, s * 0.58, 0, s * 1.9, 0, w); S(g, s * 0.4, 0, s * 2.6, 0, w); K(g, s * 0.07, s * 0.4, 0, s * 2.6, s * 0.4, mc(0xe8742a), 6).rotation.x = Math.PI / 2; C(g, s * 0.3, s * 0.3, s * 0.35, 0, s * 3.0, 0, mc(0x222222), 8); };
  ME_FOOT.snowman = function (s, at) { at(0, 0, s * 0.8); };
  ME_PREFAB.igloo = function (s, g) { var d = new THREE.Mesh(new THREE.SphereGeometry(s * 1.5, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mc(0xe8f2ff)); d.castShadow = true; g.add(d); B(g, s * 0.9, s * 0.9, s * 1.2, 0, s * 0.45, s * 1.5, mc(0xdce8f8)); B(g, s * 0.6, s * 0.6, 0.1, 0, s * 0.3, s * 2.12, mc(0x1a2230)); };
  ME_FOOT.igloo = function (s, at) { at(0, 0, s * 1.45); at(0, s * 1.5, s * 0.5); };
  ME_PREFAB.giftbox = function (s, g) { B(g, s * 1.6, s * 1.4, s * 1.6, 0, s * 0.7, 0, mc(0xc0392b)); B(g, s * 0.3, s * 1.42, s * 1.62, 0, s * 0.71, 0, mc(0xffd23a)); B(g, s * 1.62, s * 1.42, s * 0.3, 0, s * 0.71, 0, mc(0xffd23a)); S(g, s * 0.3, 0, s * 1.6, 0, mc(0xffd23a)); };
  ME_FOOT.giftbox = function (s, at) { at(0, 0, s * 1.0); };
  ME_PREFAB.candycane = function (s, g) { for (var i = 0; i < 6; i++) C(g, s * 0.16, s * 0.16, s * 0.5, 0, s * (0.25 + i * 0.5), 0, mc(i % 2 ? 0xffffff : 0xe02a3a), 8); var h = new THREE.Mesh(new THREE.TorusGeometry(s * 0.4, s * 0.15, 6, 10, Math.PI), mc(0xe02a3a)); h.position.set(s * 0.4, s * 3.0, 0); g.add(h); };
  ME_FOOT.candycane = function (s, at) { at(0, 0, s * 0.3); };
  ME_PREFAB.goldpile = function (s, g) { var m = glow(0xffc82a, 0x6a4a00); for (var i = 0; i < 7; i++) K(g, s * 0.5, s * (0.7 + (i % 3) * 0.25), Math.cos(i * 0.9) * s * 0.6, s * 0.4, Math.sin(i * 0.9) * s * 0.6, m, 6); K(g, s * 0.7, s * 1.2, 0, s * 0.6, 0, m, 7); };
  ME_FOOT.goldpile = function (s, at) { at(0, 0, s * 0.9); };
  ME_PREFAB.bones = function (s, g) { var m = mc(0xe8e2d0); for (var i = 0; i < 6; i++) S(g, s * 0.22, Math.cos(i * 1.1) * s * 0.5, s * 0.22, Math.sin(i * 1.1) * s * 0.5, m); S(g, s * 0.45, 0, s * 0.45, 0, m); B(g, s * 0.1, s * 0.1, s * 0.12, -s * 0.15, s * 0.5, s * 0.4, mc(0x111111)); B(g, s * 0.1, s * 0.1, s * 0.12, s * 0.15, s * 0.5, s * 0.4, mc(0x111111)); C(g, s * 0.07, s * 0.07, s * 1.2, s * 0.5, s * 0.1, -s * 0.4, m, 5).rotation.z = Math.PI / 2; };
  ME_FOOT.bones = function (s, at) { at(0, 0, s * 0.7); };
  ME_PREFAB.lavarock = function (s, g) { var o = new THREE.Mesh(new THREE.DodecahedronGeometry(s * 1.1, 0), mc(0x2a1a1a)); o.position.y = s * 0.6; o.scale.y = 1.2; o.castShadow = true; g.add(o); var v = new THREE.Mesh(new THREE.DodecahedronGeometry(s * 0.45, 0), glow(0xff5a1a)); v.position.set(s * 0.5, s * 0.9, s * 0.4); g.add(v); };
  ME_FOOT.lavarock = function (s, at) { at(0, 0, s * 1.15); };
  ME_PREFAB.anvil = function (s, g) { var m = mc(0x3a3d44); B(g, s * 0.9, s * 0.5, s * 0.9, 0, s * 0.25, 0, mc(0x6a4a28)); B(g, s * 1.5, s * 0.35, s * 0.6, 0, s * 0.7, 0, m); B(g, s * 0.5, s * 0.3, s * 0.5, 0, s * 0.5, 0, m); K(g, s * 0.2, s * 0.6, s * 0.95, s * 0.7, 0, m, 4).rotation.z = -Math.PI / 2; };
  ME_FOOT.anvil = function (s, at) { at(0, 0, s * 0.8); };
  ME_PREFAB.ruinpillar = function (s, g) { var m = mc(0xb8b29a); C(g, s * 0.5, s * 0.6, s * 2.4, 0, s * 1.2, 0, m, 10); var t = C(g, s * 0.5, s * 0.5, s * 1.2, s * 1.0, s * 0.35, s * 0.4, m, 10); t.rotation.z = Math.PI / 2 - 0.15; B(g, s * 1.4, s * 0.25, s * 1.4, 0, s * 0.12, 0, mc(0x9a9488)); };
  ME_FOOT.ruinpillar = function (s, at) { at(0, 0, s * 0.65); at(s * 0.9, s * 0.4, s * 0.4); };
  ME_PREFAB.cross = function (s, g) { var m = mc(0xa8a8b0); B(g, s * 0.3, s * 2.0, s * 0.25, 0, s * 1.0, 0, m); B(g, s * 1.0, s * 0.3, s * 0.25, 0, s * 1.45, 0, m); B(g, s * 1.2, s * 0.25, s * 0.9, 0, s * 0.12, 0, mc(0x7a7a82)); };
  ME_FOOT.cross = function (s, at) { at(0, 0, s * 0.5); };
  ME_PREFAB.haybale = function (s, g) { var h = C(g, s * 0.9, s * 0.9, s * 1.2, 0, s * 0.9, 0, mc(0xd8b84a), 14); h.rotation.z = Math.PI / 2; C(g, s * 0.92, s * 0.92, s * 0.06, 0, s * 0.9, 0, mc(0xb89a30), 14).rotation.z = Math.PI / 2; };
  ME_FOOT.haybale = function (s, at) { at(0, 0, s * 0.95); };
  ME_PREFAB.wall2 = function (s, g) { B(g, s * 4, s * 1.4, s * 0.5, 0, s * 0.7, 0, mc(0x8a8f98)); for (var i = -3; i <= 3; i++) B(g, s * 0.1, s * 0.5, s * 0.52, i * s * 0.55, s * 0.4, 0, mc(0x6a7078)); };
  ME_FOOT.wall2 = function (s, at) { row(s * 4, s * 0.5, function (u) { at(u, 0, s * 0.45); }); };
  ME_PREFAB.statue2 = function (s, g) { var m = mc(0xb0aa9a); B(g, s * 1.2, s * 0.6, s * 1.2, 0, s * 0.3, 0, mc(0x8a8478)); C(g, s * 0.35, s * 0.5, s * 1.8, 0, s * 1.5, 0, m, 8); S(g, s * 0.3, 0, s * 2.7, 0, m); B(g, s * 0.2, s * 1.4, s * 0.2, s * 0.55, s * 2.2, 0, m).rotation.z = -0.5; B(g, s * 0.1, s * 1.2, s * 0.1, s * 0.9, s * 3.0, 0, glow(0xcfd8e8)); };
  ME_FOOT.statue2 = function (s, at) { at(0, 0, s * 0.8); };
})();

/* ---- road tiles (flat, walkable, snap to a grid in the editor): 1 = cobblestone, 2 = brick. One textured slab each, so long roads stay cheap. ---- */
(function () {
  var mats = {};
  function tex(kind) {
    try {
      var cv = document.createElement('canvas'); cv.width = cv.height = 128; var g = cv.getContext('2d');
      if (kind === 1) {      // cobblestone: rounded grey stones with dark mortar
        g.fillStyle = '#4a4a50'; g.fillRect(0, 0, 128, 128);
        for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) { var sh = 108 + ((r * 5 + c * 3) % 5) * 9; g.fillStyle = 'rgb(' + sh + ',' + (sh - 2) + ',' + (sh + 4) + ')'; var x = c * 32 + (r % 2 ? 16 : 0) - 16 * 0, y = r * 32; g.beginPath(); if (g.roundRect) g.roundRect(x + 2 - (r % 2 ? 0 : 0), y + 2, 28, 28, 7); else g.rect(x + 2, y + 2, 28, 28); g.fill(); if (r % 2 && c === 3) { g.beginPath(); g.rect(x - 128 + 2, y + 2, 28, 28); g.fill(); } }
      } else {               // brick: red-brown bricks in running bond with a lighter edge trim
        g.fillStyle = '#6a4a3a'; g.fillRect(0, 0, 128, 128);
        for (var r2 = 0; r2 < 8; r2++) for (var c2 = -1; c2 < 4; c2++) { var cl = 150 + ((r2 * 7 + c2 * 11) % 4) * 12; g.fillStyle = 'rgb(' + cl + ',' + Math.round(cl * 0.42) + ',' + Math.round(cl * 0.3) + ')'; g.fillRect(c2 * 32 + (r2 % 2 ? 16 : 0) + 1.5, r2 * 16 + 1.5, 29, 13); }
        g.strokeStyle = '#e8c27a'; g.lineWidth = 6; g.strokeRect(0, 0, 128, 128);
      }
      var t = new THREE.CanvasTexture(cv); return t;
    } catch (e) { return null; }
  }
  function mat(kind) { if (!mats[kind]) { var t = tex(kind); mats[kind] = new THREE.MeshStandardMaterial(t ? { map: t, roughness: 1 } : { color: kind === 1 ? 0x8d8d92 : 0xa8523a, roughness: 1 }); } return mats[kind]; }
  [['roadtile', 1], ['roadtile2', 2]].forEach(function (rt) {
    ME_PREFAB[rt[0]] = function (s, g) { var o = new THREE.Mesh(new THREE.BoxGeometry(s * 2, 0.16, s * 2), mat(rt[1])); o.position.y = 0.08; o.receiveShadow = true; g.add(o); };
    ME_FOOT[rt[0]] = function () {};      // flat: you walk over it
  });
})();

/* ---- Christmas set (Map Editor group "Christmas"): xmastree, wreath, sleigh, reindeer, gingerhouse, lollipop, giftpile, xmaslamp, snowpile, nutcracker, candyfence, xmasarch, holly, bellpost, snowglobe, icetree ---- */
(function () {
  function glow(c) { return new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.95, roughness: 0.5 }); }
  function B(g, w, h, d, x, y, z, mat, ry) { var o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); o.position.set(x, y, z); if (ry) o.rotation.y = ry; o.castShadow = true; g.add(o); return o; }
  function C(g, rt, rb, h, x, y, z, mat, seg) { var o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 10), mat); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; }
  function K(g, r, h, x, y, z, mat, seg) { var o = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg || 8), mat); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; }
  function S(g, r, x, y, z, mat, sy) { var o = new THREE.Mesh(new THREE.SphereGeometry(r, 9, 7), mat); o.position.set(x, y, z); if (sy) o.scale.y = sy; o.castShadow = true; g.add(o); return o; }
  function T(g, R, r, x, y, z, mat, rx) { var o = new THREE.Mesh(new THREE.TorusGeometry(R, r, 7, 16), mat); o.position.set(x, y, z); if (rx) o.rotation.x = rx; g.add(o); return o; }
  var RED = 0xd8242f, GRN = 0x1f7a3a, GLD = 0xffd23a, WHT = 0xf6f9ff, LGT = [0xff4a4a, 0xffd23a, 0x4aa8ff, 0x6aff7a, 0xff7ad8];
  function bulbs(g, n, rad, y0, y1, s) { for (var i = 0; i < n; i++) { var t = i / n, a = i * 2.4, r = rad * (1 - t * 0.85); S(g, s * 0.1, Math.cos(a) * r, y0 + (y1 - y0) * t, Math.sin(a) * r, glow(LGT[i % 5])); } }
  function gift(g, s, x, z, w, h, c1, c2, oy) { var q = new THREE.Group(); q.position.y = oy || 0; g.add(q); B(q, w, h, w, x, h / 2, z, mc(c1)); B(q, w * 0.2, h + 0.02, w + 0.02, x, h / 2, z, mc(c2)); B(q, w + 0.02, h + 0.02, w * 0.2, x, h / 2, z, mc(c2)); S(q, w * 0.17, x, h + w * 0.1, z, mc(c2)); return q; }
  ME_PREFAB.xmastree = function (s, g) { C(g, s * 0.25, s * 0.32, s * 0.8, 0, s * 0.4, 0, mc(0x6a4524), 8); for (var i = 0; i < 5; i++) K(g, s * (1.7 - i * 0.3), s * 1.6, 0, s * (1.3 + i * 0.95), 0, mc(i % 2 ? 0x1f7a3a : 0x17692f), 10); bulbs(g, 22, s * 1.5, s * 1.2, s * 4.6, s); K(g, s * 0.22, s * 0.5, 0, s * 6.35, 0, glow(GLD), 5); S(g, s * 0.16, 0, s * 6.1, 0, glow(GLD)); gift(g, s, s * 1.0, s * 0.6, s * 0.7, s * 0.6, RED, GLD); gift(g, s, -s * 0.9, s * 0.8, s * 0.6, s * 0.5, 0x2a6ad8, WHT); gift(g, s, s * 0.2, -s * 1.2, s * 0.8, s * 0.7, GRN, RED); };
  ME_FOOT.xmastree = function (s, at) { at(0, 0, s * 0.9); at(s * 1.0, s * 0.6, s * 0.5); at(-s * 0.9, s * 0.8, s * 0.45); };
  ME_PREFAB.icetree = function (s, g) { var m = new THREE.MeshStandardMaterial({ color: 0xcdeeff, emissive: 0x4a8ac0, emissiveIntensity: 0.35, roughness: 0.25, flatShading: true }); C(g, s * 0.22, s * 0.3, s * 1.2, 0, s * 0.6, 0, mc(0x5a4a3a), 7); for (var i = 0; i < 4; i++) K(g, s * (1.4 - i * 0.3), s * 1.6, 0, s * (1.6 + i * 0.95), 0, m, 7); for (var j = 0; j < 10; j++) { var a = j * 2.1, r = s * (1.1 - (j % 4) * 0.2); K(g, s * 0.07, s * 0.4, Math.cos(a) * r, s * (1.2 + (j % 4) * 0.9), Math.sin(a) * r, glow(0xaee6ff), 4).rotation.x = Math.PI; } };
  ME_FOOT.icetree = function (s, at) { at(0, 0, s * 0.7); };
  ME_PREFAB.wreath = function (s, g) { T(g, s * 0.9, s * 0.28, 0, s * 1.5, 0, mc(GRN)); for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; S(g, s * 0.1, Math.cos(a) * s * 0.9, s * 1.5 + Math.sin(a) * s * 0.9, s * 0.2, glow(i % 2 ? RED : GLD)); } B(g, s * 0.5, s * 0.22, s * 0.12, 0, s * 0.6, s * 0.2, mc(RED)); C(g, s * 0.07, s * 0.07, s * 0.6, 0, s * 0.3, 0, mc(0x6a4524), 6); };
  ME_FOOT.wreath = function (s, at) { at(0, 0, s * 0.3); };
  ME_PREFAB.sleigh = function (s, g) { var rd = mc(RED), gd = mc(0xc8a030); B(g, s * 2.4, s * 0.6, s * 1.2, 0, s * 0.75, 0, rd); B(g, s * 0.3, s * 1.1, s * 1.2, -s * 1.1, s * 1.15, 0, rd); B(g, s * 1.0, s * 0.7, s * 0.15, 0, s * 1.3, s * 0.55, rd); B(g, s * 1.0, s * 0.7, s * 0.15, 0, s * 1.3, -s * 0.55, rd); for (var k = -1; k <= 1; k += 2) { B(g, s * 3, s * 0.12, s * 0.12, 0, s * 0.2, k * s * 0.6, gd); T(g, s * 0.3, s * 0.06, s * 1.6, s * 0.4, k * s * 0.6, gd); B(g, s * 0.1, s * 0.5, s * 0.1, -s * 0.6, s * 0.45, k * s * 0.6, gd); B(g, s * 0.1, s * 0.5, s * 0.1, s * 0.7, s * 0.45, k * s * 0.6, gd); } gift(g, s, -s * 0.1, 0, s * 0.6, s * 0.5, GRN, GLD, s * 0.5); S(g, s * 0.55, -s * 0.2, s * 1.55, 0, mc(0x7a4a2a), 1.2); };
  ME_FOOT.sleigh = function (s, at) { at(-s * 0.8, 0, s * 0.7); at(0, 0, s * 0.7); at(s * 0.8, 0, s * 0.7); };
  ME_PREFAB.reindeer = function (s, g) { var br = mc(0x9a6a3a); B(g, s * 1.4, s * 0.7, s * 0.6, 0, s * 1.3, 0, br); S(g, s * 0.38, s * 0.85, s * 1.95, 0, br); S(g, s * 0.1, s * 1.2, s * 1.95, 0, glow(RED)); for (var i = -1; i <= 1; i += 2) { B(g, s * 0.16, s * 1.0, s * 0.16, -s * 0.5, s * 0.5, i * s * 0.2, br); B(g, s * 0.16, s * 1.0, s * 0.16, s * 0.5, s * 0.5, i * s * 0.2, br); for (var j = 0; j < 3; j++) B(g, s * 0.07, s * 0.5, s * 0.07, s * (0.8 + j * 0.12), s * (2.45 + j * 0.05), i * s * (0.2 + j * 0.12), mc(0xd8c8a0)).rotation.z = 0.3; } S(g, s * 0.28, -s * 0.78, s * 1.35, 0, mc(0xf0e0c0), 0.8); };
  ME_FOOT.reindeer = function (s, at) { at(-s * 0.3, 0, s * 0.55); at(s * 0.5, 0, s * 0.5); };
  ME_PREFAB.gingerhouse = function (s, g) { var gb = mc(0xa8642e); B(g, s * 2.2, s * 1.4, s * 1.8, 0, s * 0.7, 0, gb); var r = new THREE.Mesh(new THREE.ConeGeometry(s * 1.75, s * 1.0, 4), mc(0xf6f9ff)); r.position.y = s * 1.9; r.rotation.y = Math.PI / 4; r.scale.z = 0.85; g.add(r); B(g, s * 0.5, s * 0.8, 0.1, 0, s * 0.4, s * 0.92, mc(0x5a3416)); for (var i = -1; i <= 1; i += 2) { B(g, s * 0.4, s * 0.4, 0.1, i * s * 0.7, s * 0.9, s * 0.92, glow(0xffe08a)); S(g, s * 0.13, i * s * 0.4, s * 1.55, s * 0.95, glow(i > 0 ? RED : GRN)); } for (var k = 0; k < 8; k++) S(g, s * 0.1, -s * 1.0 + k * s * 0.28, s * 1.5, s * 0.8, glow(LGT[k % 5])); C(g, s * 0.2, s * 0.2, s * 0.6, s * 0.7, s * 2.4, -s * 0.2, mc(0xd8242f), 8); };
  ME_FOOT.gingerhouse = function (s, at) { row2(s * 2.2, s * 0.6, function (u) { at(u, 0, s * 0.85); }); };
  function row2(len, step, fn) { for (var u = -len / 2; u <= len / 2 + 0.01; u += step) fn(u); }
  ME_PREFAB.lollipop = function (s, g) { C(g, s * 0.08, s * 0.08, s * 2.2, 0, s * 1.1, 0, mc(0xf6f9ff), 6); for (var i = 0; i < 6; i++) { var d = new THREE.Mesh(new THREE.CylinderGeometry(s * (0.9 - i * 0.12), s * (0.9 - i * 0.12), s * 0.08 + i * 0.002, 16), glow(i % 2 ? 0xff7ab8 : 0xff2a5a)); d.rotation.x = Math.PI / 2; d.position.set(0, s * 2.7, s * 0.04 * i); g.add(d); } };
  ME_FOOT.lollipop = function (s, at) { at(0, 0, s * 0.25); };
  ME_PREFAB.giftpile = function (s, g) { gift(g, s, 0, 0, s * 1.3, s * 1.0, RED, GLD); gift(g, s, s * 1.2, s * 0.4, s * 0.9, s * 0.8, 0x2a6ad8, WHT); gift(g, s, -s * 1.1, s * 0.3, s * 1.0, s * 0.7, GRN, RED); gift(g, s, s * 0.2, -s * 1.0, s * 0.8, s * 0.6, 0xa84ad8, GLD); gift(g, s, s * 0.1, 0.1, s * 0.7, s * 0.6, 0xf0a02a, RED, s * 1.0); };
  ME_FOOT.giftpile = function (s, at) { at(0, 0, s * 0.9); at(s * 1.2, s * 0.4, s * 0.6); at(-s * 1.1, s * 0.3, s * 0.65); };
  ME_PREFAB.xmaslamp = function (s, g) { for (var i = 0; i < 6; i++) C(g, s * 0.1, s * 0.1, s * 0.55, 0, s * (0.28 + i * 0.55), 0, mc(i % 2 ? WHT : RED), 8); var h = T(g, s * 0.35, s * 0.1, s * 0.35, s * 3.3, 0, mc(RED)); h.scale.set(1, 1, 1); S(g, s * 0.26, s * 0.7, s * 3.0, 0, glow(0xffe08a)); K(g, s * 0.36, s * 0.35, s * 0.7, s * 3.35, 0, mc(GRN), 6); S(g, s * 0.1, s * 0.7, s * 3.6, 0, glow(RED)); };
  ME_FOOT.xmaslamp = function (s, at) { at(0, 0, s * 0.25); };
  ME_PREFAB.snowpile = function (s, g) { var w = new THREE.MeshStandardMaterial({ color: 0xf8fbff, roughness: 1 }); S(g, s * 1.3, 0, 0, 0, w, 0.5); S(g, s * 0.8, s * 1.0, 0, s * 0.4, w, 0.5); S(g, s * 0.7, -s * 0.9, 0, -s * 0.5, w, 0.45); };
  ME_FOOT.snowpile = function (s, at) { at(0, 0, s * 0.9); };
  ME_PREFAB.nutcracker = function (s, g) { B(g, s * 0.7, s * 1.3, s * 0.5, 0, s * 0.75, 0, mc(RED)); B(g, s * 0.74, s * 0.15, s * 0.54, 0, s * 0.8, 0, mc(GLD)); B(g, s * 0.25, s * 0.7, s * 0.25, -s * 0.5, s * 0.8, 0, mc(0x2a3a8a)); B(g, s * 0.25, s * 0.7, s * 0.25, s * 0.5, s * 0.8, 0, mc(0x2a3a8a)); S(g, s * 0.36, 0, s * 1.75, 0, mc(0xf0c8a0)); C(g, s * 0.34, s * 0.34, s * 0.85, 0, s * 2.35, 0, mc(0x1a1a22), 10); B(g, s * 0.3, s * 0.15, s * 0.1, 0, s * 1.55, s * 0.32, mc(WHT)); B(g, s * 0.2, s * 1.2, s * 0.2, -s * 0.2, s * 0.1, 0, mc(0x2a3a8a)); B(g, s * 0.2, s * 1.2, s * 0.2, s * 0.2, s * 0.1, 0, mc(0x2a3a8a)); };
  ME_FOOT.nutcracker = function (s, at) { at(0, 0, s * 0.45); };
  ME_PREFAB.candyfence = function (s, g) { row2(s * 3, s * 0.5, function (u) { for (var i = 0; i < 3; i++) C(g, s * 0.1, s * 0.1, s * 0.4, u, s * (0.2 + i * 0.4), 0, mc(i % 2 ? WHT : RED), 8); S(g, s * 0.12, u, s * 1.3, 0, glow(0xff7ab8)); }); B(g, s * 3.1, s * 0.12, s * 0.12, 0, s * 0.95, 0, mc(WHT)); B(g, s * 3.1, s * 0.12, s * 0.12, 0, s * 0.45, 0, mc(RED)); };
  ME_FOOT.candyfence = function (s, at) { row2(s * 3, s * 0.4, function (u) { at(u, 0, s * 0.3); }); };
  ME_PREFAB.xmasarch = function (s, g) { for (var k = -1; k <= 1; k += 2) { for (var i = 0; i < 7; i++) C(g, s * 0.16, s * 0.16, s * 0.55, k * s * 1.5, s * (0.28 + i * 0.55), 0, mc(i % 2 ? WHT : RED), 8); } var a = new THREE.Mesh(new THREE.TorusGeometry(s * 1.5, s * 0.22, 8, 18, Math.PI), mc(GRN)); a.position.y = s * 3.85; g.add(a); for (var j = 0; j < 12; j++) { var an = j / 11 * Math.PI; S(g, s * 0.1, Math.cos(an) * s * 1.5, s * 3.85 + Math.sin(an) * s * 1.5, s * 0.2, glow(LGT[j % 5])); } S(g, s * 0.3, 0, s * 5.4, 0, glow(RED)); K(g, s * 0.3, s * 0.5, 0, s * 5.9, 0, mc(GRN), 6); };
  ME_FOOT.xmasarch = function (s, at) { at(-s * 1.5, 0, s * 0.3); at(s * 1.5, 0, s * 0.3); };
  ME_PREFAB.holly = function (s, g) { S(g, s * 0.8, 0, s * 0.55, 0, mc(0x1f6a30), 0.75); S(g, s * 0.55, s * 0.6, s * 0.4, s * 0.2, mc(0x2a8a3e), 0.8); for (var i = 0; i < 9; i++) { var a = i * 2.2; S(g, s * 0.09, Math.cos(a) * s * 0.7, s * (0.5 + (i % 3) * 0.2), Math.sin(a) * s * 0.7, glow(RED)); } };
  ME_FOOT.holly = function (s, at) { at(0, 0, s * 0.7); };
  ME_PREFAB.bellpost = function (s, g) { C(g, s * 0.1, s * 0.14, s * 3, 0, s * 1.5, 0, mc(0x5a3a1a), 7); B(g, s * 1.3, s * 0.12, s * 0.12, s * 0.6, s * 3.0, 0, mc(0x5a3a1a)); var b = new THREE.Mesh(new THREE.SphereGeometry(s * 0.3, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.75), glow(GLD)); b.position.set(s * 1.1, s * 2.55, 0); b.rotation.x = Math.PI; b.rotation.x = 0; g.add(b); S(g, s * 0.08, s * 1.1, s * 2.25, 0, glow(0xffe08a)); K(g, s * 0.3, s * 0.4, s * 0.3, s * 3.3, 0, mc(GRN), 6); S(g, s * 0.08, s * 0.3, s * 3.0, 0, glow(RED)); };
  ME_FOOT.bellpost = function (s, at) { at(0, 0, s * 0.25); };
  ME_PREFAB.snowglobe = function (s, g) { C(g, s * 1.0, s * 1.2, s * 0.6, 0, s * 0.3, 0, mc(0x7a4a2a), 12); var gl = new THREE.Mesh(new THREE.SphereGeometry(s * 1.4, 14, 12), new THREE.MeshStandardMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.35, roughness: 0.1 })); gl.position.y = s * 2.0; g.add(gl); S(g, s * 0.45, 0, s * 1.0, 0, mc(WHT)); S(g, s * 0.32, 0, s * 1.65, 0, mc(WHT)); K(g, s * 0.5, s * 1.0, -s * 0.7, s * 1.2, 0, mc(GRN), 7); for (var i = 0; i < 12; i++) S(g, s * 0.05, Math.cos(i * 2.4) * s * 0.9, s * (1.2 + (i % 5) * 0.4), Math.sin(i * 2.4) * s * 0.9, glow(WHT)); };
  ME_FOOT.snowglobe = function (s, at) { at(0, 0, s * 1.0); };
})();
Object.assign(ME_SQ, { gingerhouse: 1, candyfence: 1, xmasarch: 1, sleigh: 1, wreath: 1, nutcracker: 1 });
