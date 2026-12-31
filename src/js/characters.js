/* characters.js - procedural humanoid rig, weapons, name tags, animation, NPCs/bots/enemy creation */
/* =====================================================================
   HUMANOID CHARACTER RIG (procedural, articulated)
   ===================================================================== */
function makeHumanoid(o) {
  var def = { scale: 1, bulk: 1, thin: false, skin: 0xffcc99, shirt: 0x3366cc, pants: 0x333344, boots: 0x2a1c10, hair: 0x3a2616, eye: 0x111111 };
  for (var key in def) if (o[key] === undefined) o[key] = def[key];
  var th = o.thin ? 0.75 : 1, bk = o.bulk;

  var root = new THREE.Group();
  var body = new THREE.Group(); root.add(body);
  var mats = [];
  function M(c, ex) {
    var p = { color: c, roughness: 0.85, metalness: 0.02 };
    if (ex) for (var k in ex) p[k] = ex[k];
    if (p.emissiveIntensity != null) p.emissiveIntensity *= GLOW_K; else if (p.emissive) p.emissiveIntensity = GLOW_K * (GLOW_K);
    var m = new THREE.MeshStandardMaterial(p);
    m.userData.em = ex && ex.emissive ? ex.emissive : 0;
    m.userData.emi = ex && ex.emissiveIntensity ? ex.emissiveIntensity : 1;
    mats.push(m); return m;
  }
  function add(geo, mat, parent, x, y, z, noShadow) {
    var m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0);
    if (!noShadow) m.castShadow = true;
    parent.add(m); return m;
  }
  var box = function (w, hgt, d) { return new THREE.BoxGeometry(w, hgt, d); };
  var pantsMat = M(o.pants);
  var padMat = M(o.padColor !== undefined ? o.padColor : 0x555e6b, { metalness: 0.5, roughness: 0.45 });
  var glovesMat = M(0xaaaaaa, { metalness: 0.4, roughness: 0.5 });
  var helmMat = M(0x8a97a6, { metalness: 0.55, roughness: 0.4 });
  var wingMat = M(0xffffff, { roughness: 0.6, side: THREE.DoubleSide });
  var hairStyles = null, crownG = null, maskG = null, ssjWings = null, cwings = null, hmodels = null, ssjG = null, aura = null, hm = null, padMeshes = [], gloveMeshes = [], helmMeshes = [], hairMeshes = [], wings = [];
  var gzTrim = o.gear ? M(0x1adcff, { emissive: 0x0a8cb0, emissiveIntensity: 0.7, roughness: 0.4 }) : null;
  var gzPanel = o.gear ? M(0x174650, { roughness: 0.6 }) : null;
  var asF = o.gear ? M(0xffffff, { roughness: 0.5, side: THREE.DoubleSide, emissive: 0x6a6650, emissiveIntensity: 0.8 }) : null, asG = o.gear ? M(0xe8c45a, { emissive: 0x7a5a10, emissiveIntensity: 0.7, metalness: 0.6, roughness: 0.3 }) : null;
  var angelGl = [], angelPn = [], angelSm = [];
  function smallWing(parent, x, y, z, sx, sc, list) {      // small White Angel wing (3 feathers + gold arm) for gloves / pants
    var g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(sc); g.visible = false; parent.add(g);
    var inn = new THREE.Group(); inn.scale.x = sx; g.add(inn);
    for (var fi = 0; fi < 4; fi++) { var len = 0.75 - fi * 0.12, fg = new THREE.BoxGeometry(len, 0.09, 0.02); fg.translate(len / 2, 0, 0); var fm = new THREE.Mesh(fg, fi === 3 ? asG : asF); fm.rotation.z = 0.75 - fi * 0.38; inn.add(fm); }
    var arm = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.04), asG); arm.position.set(0.12, 0.08, 0); arm.rotation.z = 0.6; inn.add(arm);
    g.userData.base = sx * 0.6; g.userData.sx = sx; list.push(g); angelSm.push(g); return g;
  }
  var dragonG = null, dragonFlame = null, gzArmorMeshes = [], gzGloveMeshes = [], gzPantsMeshes = [], radArmorMeshes = [], radGloveMeshes = [], radPantsMeshes = [], snArmorMeshes = [], snGloveMeshes = [], snPantsMeshes = [], santaG = null;
  var snWhite = o.gear ? M(0xf6f6f6, { roughness: 0.95 }) : null, snBlack = o.gear ? M(0x16161a, { roughness: 0.5 }) : null, snGold = o.gear ? M(0xffd54f, { emissive: 0x6a4a00, emissiveIntensity: 0.6, metalness: 0.7, roughness: 0.3 }) : null, snRed = o.gear ? M(0xd01c1c, { roughness: 0.8 }) : null;
  var radGold = o.gear ? M(0xffd54f, { emissive: 0x8a6a00, emissiveIntensity: 0.8, metalness: 0.6, roughness: 0.3 }) : null;
  var radTeal = o.gear ? M(0x3ff0e0, { emissive: 0x10a090, emissiveIntensity: 1.1, roughness: 0.3 }) : null;
  // 5 more costume sets (armor / pants / gloves): ct1 Frost, ct2 Inferno, ct3 Neon Cyber, ct4 Void Demon, ct5 Sakura
  var CT = null, ctArmor = [[], [], [], [], []], ctGlove = [[], [], [], [], []], ctPants = [[], [], [], [], []];
  if (o.gear) CT = [
    { a: M(0x9fe0ff, { emissive: 0x2a9cff, emissiveIntensity: 0.7, metalness: 0.5, roughness: 0.2 }), b: M(0xffffff, { emissive: 0xbfeaff, emissiveIntensity: 0.9 }) },
    { a: M(0xff7a1a, { emissive: 0xc02800, emissiveIntensity: 0.8, roughness: 0.4 }), b: M(0xffd23a, { emissive: 0xff9a00, emissiveIntensity: 1.0 }) },
    { a: M(0x2affea, { emissive: 0x00c8b4, emissiveIntensity: 1.0 }), b: M(0xff2ad0, { emissive: 0xff2ad0, emissiveIntensity: 1.0 }) },
    { a: M(0xd8d0e8, { emissive: 0x3a2060, emissiveIntensity: 0.5, roughness: 0.5 }), b: M(0xff2a3a, { emissive: 0xff0020, emissiveIntensity: 1.1 }) },
    { a: M(0xe0b040, { emissive: 0x805800, emissiveIntensity: 0.5, metalness: 0.6, roughness: 0.3 }), b: M(0xff9ac8, { emissive: 0xc04a88, emissiveIntensity: 0.6 }) }
  ];
  function ctz(arr, ti, which, geo, parent, x, y, z, rx, rz) { var m = add(geo, CT[ti][which], parent, x, y, z, true); m.visible = false; m.rotation.x = rx || 0; m.rotation.z = rz || 0; arr[ti].push(m); return m; }
  function cone(r, h) { return new THREE.ConeGeometry(r, h, 4); }
  function gz(arr, geo, mat, parent, x, y, z, rz) { var m = add(geo, mat, parent, x, y, z, true); m.visible = false; if (rz) m.rotation.z = rz; arr.push(m); return m; }

  // hips: a belt block
  var hips = new THREE.Group(); hips.position.y = 0.97; body.add(hips);
  add(box(0.5 * bk, 0.1, 0.27), M(0x3a2410), hips, 0, 0.12, 0);

  // torso: one big block (Roblox style)
  var torso = new THREE.Group(); torso.position.y = 0.16; hips.add(torso);
  var shirtMats = [], shirtM = M(o.shirt); shirtMats.push(shirtM);
  add(box(0.5 * bk, 0.62, 0.27), shirtM, torso, 0, 0.31, 0);
  var skirt = null, under = null;
  if (o.hairStyles) { under = add(box(0.52 * bk, 0.2, 0.3), M(0x2a3a6a), hips, 0, -0.03, 0); }
  if (o.hairStyles) { skirt = add(box(0.58, 0.26, 0.34), shirtM, hips, 0, -0.02, 0); skirt.visible = false; }
  var armorMat = M(o.armor !== undefined ? o.armor : 0x8a97a6, { metalness: 0.5, roughness: 0.45 });
  var armor = add(box(0.54 * bk, 0.5, 0.31), armorMat, torso, 0, 0.34, 0); armor.visible = o.armor !== undefined;
  var schoolEmb = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); schoolEmb.position.set(0, 0.34, 0.161); schoolEmb.visible = false; torso.add(schoolEmb);   // School Uniform armor: the school icon on the chest
  if (o.gear) {   // Santa suit: white fur collar + front trim, black belt with gold buckle
    gz(snArmorMeshes, box(0.58 * bk, 0.09, 0.35), snWhite, torso, 0, 0.62, 0); gz(snArmorMeshes, box(0.58 * bk, 0.08, 0.35), snWhite, torso, 0, 0.09, 0);
    gz(snArmorMeshes, box(0.1, 0.5, 0.03), snWhite, torso, 0, 0.36, 0.165); gz(snArmorMeshes, box(0.58 * bk, 0.08, 0.34), snBlack, torso, 0, 0.2, 0);
    gz(snArmorMeshes, box(0.14, 0.11, 0.04), snGold, torso, 0, 0.2, 0.175);
    [0.46, 0.34].forEach(function (yy) { gz(snArmorMeshes, box(0.05, 0.05, 0.03), snBlack, torso, 0, yy, 0.18); });
  }
  if (o.gear) {   // Godzilla armor trim: cyan V plate, straps, side stripes, teal belly panel
    [-1, 1].forEach(function (sx) {
      gz(gzArmorMeshes, box(0.06, 0.34, 0.03), gzTrim, torso, sx * 0.08, 0.46, 0.17, sx * 0.42);
      gz(gzArmorMeshes, box(0.045, 0.3, 0.03), gzTrim, torso, sx * 0.2, 0.5, 0.17);
      for (var si = 0; si < 3; si++) gz(gzArmorMeshes, box(0.1, 0.025, 0.2), gzTrim, torso, sx * 0.28 * bk, 0.14 + si * 0.08, 0);
    });
    gz(gzArmorMeshes, box(0.4, 0.22, 0.02), gzPanel, torso, 0, 0.2, 0.165);
    // Radiant armor costume trim: gold collar + belt + stripes, teal chest gem
    gz(radArmorMeshes, box(0.14, 0.16, 0.03), radTeal, torso, 0, 0.45, 0.17); gz(radArmorMeshes, box(0.32, 0.05, 0.22), radGold, torso, 0, 0.63, 0); gz(radArmorMeshes, box(0.57 * bk, 0.06, 0.33), radGold, torso, 0, 0.08, 0);
    [-1, 1].forEach(function (sx) { gz(radArmorMeshes, box(0.045, 0.32, 0.03), radGold, torso, sx * 0.16, 0.38, 0.17); gz(radArmorMeshes, box(0.2, 0.04, 0.03), radGold, torso, sx * 0.1, 0.26, 0.17); });
    var A = ctArmor;   // chest designs
    ctz(A, 0, 'b', box(0.12, 0.12, 0.03), torso, 0, 0.45, 0.17, 0, Math.PI / 4); [-1, 1].forEach(function (sx) { ctz(A, 0, 'a', cone(0.05, 0.2), torso, sx * 0.17, 0.7, 0.1); ctz(A, 0, 'a', cone(0.04, 0.16), torso, sx * 0.1, 0.12, 0.17, Math.PI, 0); });
    ctz(A, 1, 'b', box(0.14, 0.18, 0.03), torso, 0, 0.42, 0.17); for (var fi = 0; fi < 5; fi++) ctz(A, 1, 'a', cone(0.05, 0.2), torso, -0.2 + fi * 0.1, 0.02, 0.17, Math.PI, 0); ctz(A, 1, 'a', box(0.57 * bk, 0.05, 0.33), torso, 0, 0.62, 0);
    [0.56, 0.42, 0.28].forEach(function (yy, i) { ctz(A, 2, i % 2 ? 'a' : 'b', box(0.42, 0.04, 0.03), torso, 0, yy, 0.172); }); ctz(A, 2, 'a', box(0.04, 0.46, 0.03), torso, 0, 0.36, 0.175);
    [0.58, 0.46, 0.34, 0.22].forEach(function (yy) { ctz(A, 3, 'a', box(0.36, 0.035, 0.03), torso, 0, yy, 0.172); }); ctz(A, 3, 'b', box(0.1, 0.1, 0.03), torso, 0, 0.4, 0.18, 0, Math.PI / 4); [-1, 1].forEach(function (sx) { ctz(A, 3, 'a', cone(0.04, 0.2), torso, sx * 0.16, 0.7, 0); });
    ctz(A, 4, 'a', box(0.58 * bk, 0.13, 0.34), torso, 0, 0.14, 0); ctz(A, 4, 'b', box(0.14, 0.1, 0.04), torso, -0.07, 0.14, -0.2, 0, 0.5); ctz(A, 4, 'b', box(0.14, 0.1, 0.04), torso, 0.07, 0.14, -0.2, 0, -0.5); [[-0.1, 0.5], [0.08, 0.4], [-0.04, 0.32]].forEach(function (q) { ctz(A, 4, 'b', box(0.08, 0.05, 0.03), torso, q[0], q[1], 0.18, 0, 0.6); });
  }

  // head: cube with a block face
  var head = new THREE.Group(); head.position.y = 0.62; torso.add(head);
  var skinM = M(o.skin);
  add(box(0.34, 0.34, 0.34), skinM, head, 0, 0.17, 0);
  if (o.hair !== null && !o.helmet && !o.bald) {
    hm = M(o.hair);
    var cap = add(box(0.37, 0.11, 0.37), hm, head, 0, 0.365, 0), back = add(box(0.37, 0.3, 0.09), hm, head, 0, 0.2, -0.165), fr = add(box(0.37, 0.05, 0.05), hm, head, 0, 0.32, 0.17);
    hairMeshes.push(cap, back, fr);
    if (o.hairStyles) {   // King Crown costume model (hidden until worn)
      var cg = new THREE.Group(), gm2 = M(0xffd54f); gm2.emissive.setHex(0x6a4a00); gm2.userData.em = 0x6a4a00; gm2.userData.emi = 1;
      var rb = M(0xe02030), bl = M(0x2a6ad8);
      var cb = function (w, h2, d, mat, x, y, z) { var m = new THREE.Mesh(new THREE.BoxGeometry(w, h2, d), mat); m.position.set(x, y, z); cg.add(m); };
      cb(0.43, 0.1, 0.43, gm2, 0, 0.0, 0);
      [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18], [0, 0.2], [0, -0.2], [-0.2, 0], [0.2, 0]].forEach(function (q, i) { cb(0.08, i < 4 ? 0.2 : 0.14, 0.08, gm2, q[0], i < 4 ? 0.14 : 0.11, q[1]); cb(0.045, 0.045, 0.045, i % 2 ? bl : rb, q[0], i < 4 ? 0.27 : 0.2, q[1]); });
      cb(0.07, 0.07, 0.03, rb, 0, 0.0, 0.225);
      cg.position.y = 0.42; cg.visible = false; head.add(cg); crownG = cg;
      // Super Saiyan Hair (from the side-view picture): swept-back golden spikes + a long flat lock down the back
      var sg = new THREE.Group(), gold = M(0xc8c81a); gold.emissive.setHex(0x5a5a00); gold.userData.em = 0x5a5a00; gold.userData.emi = 1;
      var pale = M(0xdcdc3a); pale.emissive.setHex(0x6a6a00); pale.userData.em = 0x6a6a00; pale.userData.emi = 1;
      sg.userData.gold = gold; sg.userData.sway = []; sg.userData.arcs = [];
      var sb = function (w, h2, d, x, y, z) { var m = new THREE.Mesh(new THREE.BoxGeometry(w, h2, d), gold); m.position.set(x, y, z); sg.add(m); };
      var spike = function (x, y, z, len, rad, rx, rz, mat, sway, flat) {
        var pv = new THREE.Group(); pv.position.set(x, y, z); pv.rotation.set(rx, 0, rz); if (flat) pv.scale.x = flat;
        var m = new THREE.Mesh(new THREE.ConeGeometry(rad, len, 5), mat || gold); m.position.y = len / 2; pv.add(m); sg.add(pv);
        if (sway) sg.userData.sway.push({ pv: pv, rx: rx, rz: rz, ph: Math.random() * 6 }); return pv;
      };
      sb(0.39, 0.13, 0.39, 0, 0.36, 0); sb(0.39, 0.34, 0.12, 0, 0.19, -0.19); sb(0.06, 0.22, 0.22, -0.2, 0.2, -0.04); sb(0.06, 0.22, 0.22, 0.2, 0.2, -0.04);
      [0.55, 0.75, 0.95, 1.05, 0.95, 0.8, 0.6].forEach(function (len, i) {   // spikes sweeping up and back
        spike(((i % 3) - 1) * 0.09, 0.4, 0.12 - 0.05 * i, len, 0.085, -(0.35 + 0.18 * i), -((i % 3) - 1) * 0.2, i % 2 ? pale : gold, true);
      });
      [0.95, 1.1, 1.0, 0.8].forEach(function (len, i) {                         // spikes streaming straight back
        spike([-0.1, 0.1, -0.05, 0.05][i], 0.3 - 0.04 * i, -0.15, len, 0.09, -(1.7 + 0.12 * i), (i % 2 ? 0.1 : -0.1), i % 2 ? gold : pale, true);
      });
      [[-0.08, -2.85, 1.5], [0.04, -2.92, 1.75], [0.12, -2.8, 1.3]].forEach(function (q, i) { spike(q[0], 0.3, -0.2, q[2], 0.13, q[1], 0, i === 1 ? pale : gold, true, 2.2); });   // long flat lock
      spike(0, 0.37, 0.17, 0.3, 0.06, 1.1, 0, pale, false);                     // brow tuft pointing forward
      sg.visible = false; head.add(sg); ssjG = sg;
      // 5 more costume hair/helmets (original): hm1 Ice Crystal Hair, hm2 Blazing Flame Hair, hm3 Neon Mohawk, hm4 Demon Horn Crown, hm5 Sakura Topknot
      hmodels = [];
      (function () {
        function bm(c, op) { var q = { color: c }; if (op) { q.transparent = true; q.opacity = op; q.depthWrite = false; q.side = THREE.DoubleSide; } return new THREE.MeshBasicMaterial(q); }
        function sm(c, e, ei) { return new THREE.MeshStandardMaterial({ color: c, emissive: e || 0, emissiveIntensity: ei || 0.8, roughness: 0.4, metalness: 0.3 }); }
        function mk(par, geo, mat, x, y, z, rx, ry, rz) { var m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, rz || 0); par.add(m); return m; }
        function hg() { var g = new THREE.Group(); g.visible = false; head.add(g); hmodels.push(g); return g; }
        function cap(g, mat, h) { mk(g, new THREE.BoxGeometry(0.4, h || 0.14, 0.4), mat, 0, 0.35, 0); mk(g, new THREE.BoxGeometry(0.4, 0.3, 0.12), mat, 0, 0.2, -0.17); mk(g, new THREE.BoxGeometry(0.06, 0.22, 0.2), mat, -0.2, 0.22, -0.02); mk(g, new THREE.BoxGeometry(0.06, 0.22, 0.2), mat, 0.2, 0.22, -0.02); }
        // 1 Ice Crystal Hair
        var h1 = hg(), ic = sm(0x9fe8ff, 0x2aa8ff, 0.8); ic.transparent = true; ic.opacity = 0.9; cap(h1, sm(0x5ac0e8, 0x1a70b0, 0.4)); var snow = [];
        [[-0.15, 0.3, 0.5, 0.35], [0, 0.45, 0.8, 0.0], [0.15, 0.3, 0.55, -0.35], [-0.08, -0.1, 0.9, 0.9], [0.08, -0.15, 1.0, 1.0], [0, -0.2, 0.8, 0.7], [-0.2, 0.1, 0.5, 0.7], [0.2, 0.1, 0.5, -0.7]].forEach(function (q) {
          var pv = new THREE.Group(); pv.position.set(q[0], 0.38, q[1]); pv.rotation.set(q[1] < 0 ? -(1.3 + q[3] * 0.2) : -0.15, 0, q[3] * 0.5); h1.add(pv); mk(pv, new THREE.ConeGeometry(0.09, q[2], 4), ic, 0, q[2] / 2, 0);
        });
        for (var i = 0; i < 5; i++) snow.push(mk(h1, new THREE.BoxGeometry(0.04, 0.04, 0.04), bm(0xffffff), 0, 0, 0));
        h1.userData.anim = function (t) { snow.forEach(function (m, i) { var u = (t * 0.5 + i / 5) % 1; m.position.set(Math.sin(i * 2.9 + t) * 0.4, 0.4 + u * 0.7, Math.cos(i * 2.1 + t) * 0.4); m.scale.setScalar(1 - u); }); ic.emissiveIntensity = GLOW_K * (0.7 + Math.sin(t * 3) * 0.25); };
        // 2 Blazing Flame Hair
        var h2 = hg(), fm = [bm(0xff3a10, 0.9), bm(0xff8a1a, 0.92), bm(0xffd23a, 0.95)], fl = []; cap(h2, sm(0x5a1408, 0x300800, 0.5));
        [[-0.14, 0.12, 0.7], [0.0, 0.14, 0.95], [0.14, 0.1, 0.72], [-0.08, -0.08, 0.8], [0.08, -0.1, 0.85], [-0.17, -0.1, 0.55], [0.17, -0.1, 0.55], [0, 0.0, 0.6]].forEach(function (q, i) {
          var m = mk(h2, new THREE.ConeGeometry(0.12 - (i % 3) * 0.02, q[2], 5), fm[i % 3], q[0], 0.38 + q[2] / 2 - 0.02, q[1], q[1] < 0 ? -0.3 : 0.1, 0, q[0] * 1.2); fl.push({ m: m, i: i, y: m.position.y });
        });
        h2.userData.anim = function (t) { fl.forEach(function (o) { o.m.scale.set(1, 0.85 + Math.sin(t * 12 + o.i * 1.9) * 0.22, 1); o.m.rotation.z = Math.sin(t * 5 + o.i) * 0.12; }); };
        // 3 Neon Mohawk
        var h3 = hg(), nA = sm(0xff2ad0, 0xff2ad0, 1.0), nB = sm(0x2affea, 0x2affea, 1.0), nm = []; cap(h3, sm(0x1c1c28, 0x000000, 0.2), 0.12);
        for (var k = 0; k < 8; k++) { var hh = 0.35 + Math.sin(k / 7 * Math.PI) * 0.5; var fin = mk(h3, new THREE.BoxGeometry(0.1, hh, 0.12), k % 2 ? nB : nA, 0, 0.36 + hh / 2, 0.2 - k * 0.075, 0.1 * (k < 4 ? 1 : -1) * 0, 0, 0); fin.rotation.x = -0.15 - k * 0.05; nm.push(fin); }
        mk(h3, new THREE.BoxGeometry(0.42, 0.05, 0.05), nA, 0, 0.34, 0.2); mk(h3, new THREE.BoxGeometry(0.05, 0.14, 0.03), nB, -0.1, 0.24, 0.205); mk(h3, new THREE.BoxGeometry(0.05, 0.14, 0.03), nB, 0.1, 0.24, 0.205);
        h3.userData.anim = function (t) { nA.emissiveIntensity = GLOW_K * (0.7 + Math.sin(t * 6) * 0.4); nB.emissiveIntensity = GLOW_K * (0.7 + Math.cos(t * 6) * 0.4); nm.forEach(function (f, i) { f.scale.y = 1 + Math.sin(t * 4 + i) * 0.06; }); };
        // 4 Demon Horn Crown
        var h4 = hg(), dk = sm(0x14121c, 0x000000, 0.2), rd = sm(0xff2a2a, 0xff0000, 1.2), em = []; mk(h4, new THREE.BoxGeometry(0.43, 0.3, 0.43), dk, 0, 0.27, 0); mk(h4, new THREE.BoxGeometry(0.43, 0.14, 0.2), dk, 0, 0.1, -0.12); mk(h4, new THREE.BoxGeometry(0.1, 0.1, 0.03), rd, 0, 0.38, 0.22);
        [-1, 1].forEach(function (s) {
          var hp = new THREE.Group(); hp.position.set(s * 0.18, 0.4, 0.02); hp.rotation.z = -s * 0.5; h4.add(hp);
          [[0.14, 0.34, 0.0], [0.11, 0.3, 0.55], [0.07, 0.26, 1.1]].reduce(function (acc, q, i) { var seg = new THREE.Group(); seg.position.set(acc.x, acc.y, 0); seg.rotation.z = s * q[2] * 0.0; hp.add(seg); var cn = mk(seg, new THREE.ConeGeometry(q[0], q[1] * 1.3, 5), i === 2 ? rd : dk, 0, q[1] * 0.5, 0, 0, 0, -s * q[2] * 0.35); return { x: acc.x + s * Math.sin(q[2] * 0.35) * 0.2, y: acc.y + q[1] * 0.8 }; }, { x: 0, y: 0 });
        });
        for (var e = 0; e < 4; e++) em.push(mk(h4, new THREE.BoxGeometry(0.05, 0.05, 0.05), bm(0xff5a1a), 0, 0, 0));
        h4.userData.anim = function (t) { rd.emissiveIntensity = GLOW_K * (0.9 + Math.sin(t * 5) * 0.4); em.forEach(function (m, i) { var u = (t * 0.7 + i / 4) % 1; m.position.set(Math.sin(i * 3 + t) * 0.3, 0.7 + u * 0.6, Math.cos(i * 2) * 0.2); m.scale.setScalar(1 - u); }); };
        // 5 Sakura Topknot
        var h5 = hg(), pk = sm(0xff8ab8, 0xb04a78, 0.4), pt = bm(0xffc0dc), gd = sm(0xe0b040, 0x805800, 0.5), pet = []; cap(h5, pk);
        mk(h5, new THREE.BoxGeometry(0.26, 0.26, 0.26), pk, 0, 0.62, -0.02); mk(h5, new THREE.BoxGeometry(0.1, 0.1, 0.1), pk, 0, 0.5, -0.02); var pin = mk(h5, new THREE.BoxGeometry(0.03, 0.03, 0.55), gd, 0, 0.64, 0, 0, 0, 0); mk(h5, new THREE.BoxGeometry(0.08, 0.08, 0.08), gd, 0, 0.64, 0.28);
        [-1, 1].forEach(function (s) { mk(h5, new THREE.BoxGeometry(0.07, 0.34, 0.07), pk, s * 0.22, 0.12, 0.12); });
        for (var q2 = 0; q2 < 7; q2++) pet.push(mk(h5, new THREE.BoxGeometry(0.07, 0.01, 0.07), pt, 0, 0, 0));
        h5.userData.anim = function (t) { pet.forEach(function (m, i) { var u = (t * 0.35 + i / 7) % 1, a = t * 1.5 + i * 0.9; m.position.set(Math.cos(a) * (0.35 + u * 0.15), 0.9 - u * 1.0, Math.sin(a) * (0.35 + u * 0.15)); m.rotation.set(a * 2, a, a); }); };
      })();
      // Johny Mask (from the picture): grey mask, blue ear spikes, 4 white dots, white visor strip with a notch, pointed chin plate
      var mg = new THREE.Group(), gry = M(0x737373), blu = M(0x4399d3), wht = M(0xf6f6f6, { emissive: 0x555555, emissiveIntensity: 0.4 });
      var mb = function (w, h2, d, mat, x, y, z) { var m = new THREE.Mesh(new THREE.BoxGeometry(w, h2, d), mat); m.position.set(x, y, z); mg.add(m); return m; };
      mb(0.385, 0.4, 0.385, gry, 0, 0.17, 0); mb(0.385, 0.1, 0.385, gry, 0, -0.04, 0);
      var chin = new THREE.Mesh(new THREE.ConeGeometry(0.27, 0.14, 4), gry); chin.rotation.set(Math.PI, Math.PI / 4, 0); chin.position.set(0, -0.14, 0); mg.add(chin);
      [-0.115, -0.04, 0.04, 0.115].forEach(function (x) { mb(0.04, 0.04, 0.02, wht, x, 0.29, 0.195); });
      mb(0.3, 0.115, 0.02, wht, 0, 0.15, 0.195); mb(0.3, 0.012, 0.022, blu, 0, 0.21, 0.196);
      var nt = mb(0.075, 0.075, 0.024, gry, 0, 0.1, 0.197); nt.rotation.z = Math.PI / 4;
      [-1, 1].forEach(function (s2) { var sp = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.2, 3), blu); sp.rotation.z = -s2 * Math.PI / 2; sp.position.set(s2 * 0.3, 0.17, 0); mg.add(sp); });
      mg.visible = false; head.add(mg); maskG = mg;
      // Super Saiyan Wings (from the picture): radiating golden spikes with pale translucent spikes behind them
      var wgr = new THREE.Group(), wy = M(0xc4c42e), wp = new THREE.MeshBasicMaterial({ color: 0xe6e6c8, transparent: true, opacity: 0.4, depthWrite: false, side: THREE.DoubleSide });
      wgr.userData.sides = [];
      [-1, 1].forEach(function (s2) {
        var side = new THREE.Group(); wgr.add(side); wgr.userData.sides.push({ g: side, s: s2 });
        [[10, 2.3], [32, 2.0], [55, 1.6], [80, 1.1], [-14, 2.1], [-38, 1.7], [-62, 1.25], [-88, 0.9]].forEach(function (q) {
          var phi = q[0] * Math.PI / 180, ang = Math.atan2(-s2 * Math.cos(phi), Math.sin(phi));
          [[wy, 0.085, q[1]], [wp, 0.2, q[1] * 1.15]].forEach(function (k) {
            var pv = new THREE.Group(); pv.rotation.set(-0.3, 0, ang); var m = new THREE.Mesh(new THREE.ConeGeometry(k[1], k[2], 4), k[0]); m.position.y = k[2] / 2; pv.add(m); side.add(pv);
          });
        });
        var gem = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.05), M(0xf6f6f6)); gem.position.set(s2 * 0.05, 0, 0); side.add(gem);
      });
      wgr.position.set(0, 0.42, -0.2); wgr.visible = false; torso.add(wgr); ssjWings = wgr;
      // 5 more costume wings (original designs): cw1 Halo Rings, cw2 Prism Butterfly, cw3 Crystal Shards, cw4 Ember Plumes, cw5 Jet Thrusters
      cwings = [];
      (function () {
        function bm(c, op) { var q = { color: c }; if (op) { q.transparent = true; q.opacity = op; q.depthWrite = false; q.side = THREE.DoubleSide; } return new THREE.MeshBasicMaterial(q); }
        function sm(c, e) { return new THREE.MeshStandardMaterial({ color: c, emissive: e, emissiveIntensity: 0.8, roughness: 0.35, metalness: 0.4 }); }
        function mk(par, geo, mat, x, y, z, rx, ry, rz) { var m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, rz || 0); par.add(m); return m; }
        function grp() { var g = new THREE.Group(); g.position.set(0, 0.42, -0.2); g.visible = false; torso.add(g); cwings.push(g); return g; }
        // 1 - Halo Rings: floating glowing rings + orbiting orbs
        var g1 = grp(), ringM = bm(0x8af4ff, 0.8), ringM2 = bm(0xffffff, 0.9), orbs = [], rings = [];
        [-1, 1].forEach(function (s) {
          var a = mk(g1, new THREE.TorusGeometry(0.5, 0.04, 6, 22), ringM, s * 0.55, 0.28, -0.12, 0, s * 1.1, 0), b = mk(g1, new THREE.TorusGeometry(0.34, 0.035, 6, 20), ringM2, s * 0.62, -0.12, -0.14, 0, s * 1.1, 0.4); rings.push(a, b);
          for (var i = 0; i < 3; i++) orbs.push({ m: mk(g1, new THREE.BoxGeometry(0.07, 0.07, 0.07), ringM2, 0, 0, 0), s: s, i: i });
        });
        g1.userData.anim = function (t) { rings.forEach(function (r, i) { r.rotation.z += 0.02 * (i % 2 ? -1 : 1); }); orbs.forEach(function (o) { var a = t * 1.6 + o.i * 2.1; o.m.position.set(o.s * (0.55 + Math.cos(a) * 0.45), 0.1 + Math.sin(a) * 0.45, -0.12 - Math.cos(a) * 0.2); }); g1.position.y = 0.42 + Math.sin(t * 2) * 0.03; };
        // 2 - Prism Butterfly: big flat wings that flap
        var g2 = grp(), bw = [], purple = bm(0x9a4ae0, 0.82), pink = bm(0xff7ac8, 0.82), edge = bm(0x2a1450), dot = bm(0xffffff);
        [-1, 1].forEach(function (s) {
          var w = new THREE.Group(); g2.add(w); w.position.x = s * 0.08; bw.push({ g: w, s: s });
          var up = mk(w, new THREE.BoxGeometry(0.95, 0.75, 0.02), purple, s * 0.5, 0.3, 0, 0, 0, s * 0.35), lo = mk(w, new THREE.BoxGeometry(0.62, 0.5, 0.02), pink, s * 0.38, -0.32, 0, 0, 0, -s * 0.3);
          mk(w, new THREE.BoxGeometry(0.97, 0.04, 0.03), edge, s * 0.5, 0.66, 0, 0, 0, s * 0.35); mk(w, new THREE.BoxGeometry(0.1, 0.1, 0.03), dot, s * 0.62, 0.38, 0.02, 0, 0, 0.78); mk(w, new THREE.BoxGeometry(0.08, 0.08, 0.03), dot, s * 0.4, -0.32, 0.02, 0, 0, 0.78);
        });
        g2.userData.anim = function (t) { bw.forEach(function (b) { b.g.rotation.y = b.s * (0.55 + Math.sin(t * 5) * 0.4); }); };
        // 3 - Crystal Shards: floating crystal blades fanned out
        var g3 = grp(), sh = [], cA = sm(0x40d8ff, 0x1090d0), cB = sm(0xff5ad0, 0xb01890);
        [-1, 1].forEach(function (s) { for (var i = 0; i < 5; i++) { var m = mk(g3, new THREE.BoxGeometry(0.13, 0.62 - i * 0.05, 0.13), i % 2 ? cB : cA, s * (0.3 + i * 0.12), 0.12 + (i % 3) * 0.14 - 0.1, -0.1 - i * 0.04, 0.4, 0.78, s * (0.5 + i * 0.28)); sh.push({ m: m, i: i, y: m.position.y }); } });
        g3.userData.anim = function (t) { sh.forEach(function (o) { o.m.position.y = o.y + Math.sin(t * 2 + o.i * 1.3) * 0.06; o.m.rotation.y += 0.015; }); };
        // 4 - Ember Plumes: flame feathers streaming up and back + drifting embers
        var g4 = grp(), fl = [], emb = [], f1 = bm(0xff4a14, 0.85), f2 = bm(0xffa626, 0.9), f3 = bm(0xffe27a, 0.95);
        [-1, 1].forEach(function (s) { [[0.0, 1.0, f1, 0.35], [0.14, 0.8, f2, 0.6], [0.26, 0.55, f3, 0.85]].forEach(function (q, i) { var m = mk(g4, new THREE.ConeGeometry(0.16 - i * 0.03, 1.1 * q[1], 4), q[2], s * (0.22 + q[0]), 0.35, -0.14, -0.35, 0, -s * q[3]); fl.push({ m: m, i: i }); }); for (var k = 0; k < 4; k++) emb.push({ m: mk(g4, new THREE.BoxGeometry(0.05, 0.05, 0.05), f3, 0, 0, 0), s: s, k: k }); });
        g4.userData.anim = function (t) { fl.forEach(function (o) { o.m.scale.set(1, 0.85 + Math.sin(t * 11 + o.i * 2) * 0.2, 1); }); emb.forEach(function (o) { var u = (t * 0.7 + o.k * 0.25) % 1; o.m.position.set(o.s * (0.35 + o.k * 0.1 + Math.sin(t * 3 + o.k) * 0.05), 0.4 + u * 1.0, -0.2 - u * 0.2); o.m.scale.setScalar(1 - u); }); };
        // 5 - Jet Thrusters: mechanical pods with cyan exhaust + small fins
        var g5 = grp(), jf = [], dark = sm(0x20242c, 0x000000), org = sm(0xff8a1a, 0x803000), jet = bm(0x6af0ff, 0.85);
        [-1, 1].forEach(function (s) {
          mk(g5, new THREE.BoxGeometry(0.24, 0.62, 0.3), dark, s * 0.28, 0.2, -0.1); mk(g5, new THREE.BoxGeometry(0.26, 0.08, 0.32), org, s * 0.28, 0.4, -0.1); mk(g5, new THREE.ConeGeometry(0.12, 0.2, 6), org, s * 0.28, -0.2, -0.1, Math.PI);
          mk(g5, new THREE.BoxGeometry(0.7, 0.06, 0.2), dark, s * 0.62, 0.38, -0.12, 0, 0, s * 0.35); mk(g5, new THREE.BoxGeometry(0.5, 0.05, 0.16), org, s * 0.55, 0.12, -0.12, 0, 0, -s * 0.2);
          jf.push(mk(g5, new THREE.ConeGeometry(0.1, 0.6, 6), jet, s * 0.28, -0.52, -0.1, Math.PI));
        });
        g5.userData.anim = function (t) { jf.forEach(function (f, i) { f.scale.set(1, 0.8 + Math.sin(t * 25 + i) * 0.3, 1); }); };
        // 6 - School Flag Wings: two school banners (school colour + school icon) on poles, like wings
        var g6 = grp(), fm = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }), pm = sm(0xd8d0c0, 0x000000), fb = [];
        [-1, 1].forEach(function (s) {
          var w = new THREE.Group(); w.position.set(s * 0.12, 0.05, 0); w.rotation.set(0, 0, -s * 0.5); g6.add(w); fb.push({ g: w, s: s });
          mk(w, new THREE.CylinderGeometry(0.025, 0.025, 1.25, 6), pm, s * 0.1, 0.45, 0); mk(w, new THREE.SphereGeometry(0.045, 8, 6), sm(0xffd54f, 0x806010), s * 0.1, 1.08, 0);
          mk(w, new THREE.PlaneGeometry(0.62, 0.78), fm, s * 0.1 + s * 0.33, 0.62, 0);
        });
        g6.userData.flagMat = fm; g6.userData.anim = function (t) { fb.forEach(function (b) { b.g.rotation.y = b.s * (0.5 + Math.sin(t * 3) * 0.12); }); };
      })();
      var auraM = new THREE.MeshBasicMaterial({ color: 0xffd54f, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false });
      var au = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.75, 2.6, 18, 1, true), auraM); au.position.y = 1.0; au.visible = false; root.add(au); aura = au;
    }
    if (o.hairStyles) {   // player hair styles: 0 short, 1 spiky, 2 long, 3 ponytail, 4 buzz, 5 mohawk, 6 bun
      hairStyles = [hairMeshes.slice()];
      var hs = function (list) { list.forEach(function (m) { m.visible = false; }); hairStyles.push(list); };
      var sp = []; for (var si = -1; si <= 1; si++) for (var sj = -1; sj <= 1; sj++) sp.push(add(box(0.09, 0.14 + ((si + sj) & 1) * 0.06, 0.09), hm, head, si * 0.12, 0.47, sj * 0.12, true));
      sp.push(add(box(0.37, 0.09, 0.37), hm, head, 0, 0.36, 0)); hs(sp);
      hs([add(box(0.37, 0.11, 0.37), hm, head, 0, 0.365, 0), add(box(0.37, 0.62, 0.09), hm, head, 0, 0.0, -0.165), add(box(0.07, 0.5, 0.2), hm, head, -0.2, 0.05, -0.06), add(box(0.07, 0.5, 0.2), hm, head, 0.2, 0.05, -0.06), add(box(0.37, 0.05, 0.05), hm, head, 0, 0.32, 0.17)]);
      hs([add(box(0.37, 0.11, 0.37), hm, head, 0, 0.365, 0), add(box(0.37, 0.18, 0.09), hm, head, 0, 0.25, -0.165), add(box(0.1, 0.4, 0.1), hm, head, 0, -0.02, -0.25), add(box(0.37, 0.05, 0.05), hm, head, 0, 0.32, 0.17)]);
      hs([add(box(0.355, 0.05, 0.355), hm, head, 0, 0.345, 0)]);
      hs([add(box(0.08, 0.16, 0.38), hm, head, 0, 0.45, 0), add(box(0.08, 0.1, 0.1), hm, head, 0, 0.3, -0.19)]);
      hs([add(box(0.37, 0.11, 0.37), hm, head, 0, 0.365, 0), add(box(0.37, 0.15, 0.09), hm, head, 0, 0.27, -0.165), add(box(0.15, 0.15, 0.15), hm, head, 0, 0.5, -0.05)]);
      // exclusive styles (Change Hairstyle Card): 7 Emo, 8 Afro, 9 Pompadour, 10 Twin Tails, 11 Topknot
      var emoF = add(box(0.26, 0.36, 0.05), hm, head, 0.07, 0.15, 0.19); emoF.rotation.z = 0.28;
      hs([add(box(0.38, 0.12, 0.38), hm, head, 0, 0.365, 0), emoF, add(box(0.1, 0.34, 0.05), hm, head, -0.14, 0.17, 0.19), add(box(0.07, 0.46, 0.32), hm, head, -0.205, 0.04, -0.02), add(box(0.07, 0.4, 0.32), hm, head, 0.205, 0.07, -0.02), add(box(0.38, 0.42, 0.09), hm, head, 0, 0.1, -0.17)]);
      hs([add(box(0.62, 0.42, 0.62), hm, head, 0, 0.42, -0.02), add(box(0.7, 0.18, 0.7), hm, head, 0, 0.54, -0.02), add(box(0.4, 0.1, 0.1), hm, head, 0, 0.3, 0.2)]);
      hs([add(box(0.37, 0.11, 0.37), hm, head, 0, 0.365, 0), add(box(0.3, 0.2, 0.46), hm, head, 0, 0.5, 0.06), add(box(0.4, 0.1, 0.1), hm, head, 0, 0.62, 0.12), add(box(0.37, 0.15, 0.09), hm, head, 0, 0.27, -0.165)]);
      hs([add(box(0.37, 0.11, 0.37), hm, head, 0, 0.365, 0), add(box(0.1, 0.5, 0.1), hm, head, -0.27, 0.02, -0.06), add(box(0.1, 0.5, 0.1), hm, head, 0.27, 0.02, -0.06), add(box(0.14, 0.07, 0.14), hm, head, -0.27, 0.3, -0.06), add(box(0.14, 0.07, 0.14), hm, head, 0.27, 0.3, -0.06), add(box(0.37, 0.05, 0.05), hm, head, 0, 0.32, 0.17)]);
      hs([add(box(0.37, 0.11, 0.37), hm, head, 0, 0.365, 0), add(box(0.13, 0.22, 0.13), hm, head, 0, 0.53, 0), add(box(0.37, 0.14, 0.09), hm, head, 0, 0.27, -0.165), add(box(0.2, 0.05, 0.2), hm, head, 0, 0.44, 0)]);
    }
  }
  var eyeMat = M(o.eye, o.eyeGlow ? { emissive: o.eye, emissiveIntensity: 1 } : null);
  var faceSets = null;
  if (!o.faceless) {
    var fE = [-1, 1].map(function (sx) { return add(box(o.bone ? 0.07 : 0.05, o.bone ? 0.07 : 0.06, 0.02), eyeMat, head, sx * 0.08, 0.2, 0.172, true); });
    var fM = add(box(0.12, 0.03, 0.02), M(o.tusks ? 0x2a1a1a : 0x5a2a20), head, 0, 0.09, 0.172, true);
    if (o.hairStyles) {   // player face styles (Change Face Card): 0 default, 1 happy, 2 angry, 3 sleepy, 4 cool, 5 cute, 6 wink, 7 surprised
      faceSets = [[fE[0], fE[1], fM]];
      var dk = M(0x1a1a1a), wh = M(0xffffff), pk = M(0xff8aa8), rd = M(0xc03a4a), Z = 0.173;
      var fb = function (list, w, h, c, x, y, rz) { var m = add(box(w, h, 0.02), c, head, x, y, Z, true); m.visible = false; if (rz) m.rotation.z = rz; list.push(m); return m; };
      var f1 = []; [-1, 1].forEach(function (sx) { fb(f1, 0.07, 0.02, dk, sx * 0.08, 0.2); fb(f1, 0.07, 0.02, dk, sx * 0.08, 0.225, 0); });
      fb(f1, 0.1, 0.02, dk, 0, 0.075); fb(f1, 0.03, 0.03, dk, -0.07, 0.095); fb(f1, 0.03, 0.03, dk, 0.07, 0.095);
      var f2 = []; [-1, 1].forEach(function (sx) { fb(f2, 0.06, 0.05, dk, sx * 0.08, 0.19); fb(f2, 0.11, 0.025, dk, sx * 0.08, 0.25, -sx * 0.45); });
      fb(f2, 0.1, 0.02, dk, 0, 0.085); fb(f2, 0.03, 0.03, dk, -0.07, 0.065); fb(f2, 0.03, 0.03, dk, 0.07, 0.065);
      var f3 = []; [-1, 1].forEach(function (sx) { fb(f3, 0.08, 0.015, dk, sx * 0.08, 0.19); }); fb(f3, 0.05, 0.04, dk, 0, 0.08);
      var f4 = []; fb(f4, 0.3, 0.075, dk, 0, 0.2); fb(f4, 0.05, 0.02, wh, -0.09, 0.215, 0.5); fb(f4, 0.05, 0.02, wh, 0.07, 0.215, 0.5); fb(f4, 0.12, 0.02, dk, 0.03, 0.085, 0.15);
      var f5 = []; [-1, 1].forEach(function (sx) { fb(f5, 0.08, 0.1, dk, sx * 0.085, 0.2); fb(f5, 0.03, 0.03, wh, sx * 0.095, 0.225); fb(f5, 0.07, 0.04, pk, sx * 0.14, 0.12); }); fb(f5, 0.05, 0.025, dk, 0, 0.09);
      var f6 = []; fb(f6, 0.05, 0.06, dk, -0.08, 0.2); fb(f6, 0.09, 0.02, dk, 0.08, 0.2); fb(f6, 0.12, 0.025, dk, 0, 0.085); fb(f6, 0.06, 0.05, rd, 0.03, 0.055); fb(f6, 0.05, 0.03, pk, 0.03, 0.05);
      var f7 = []; [-1, 1].forEach(function (sx) { fb(f7, 0.07, 0.09, wh, sx * 0.08, 0.2); fb(f7, 0.035, 0.05, dk, sx * 0.08, 0.2); }); fb(f7, 0.07, 0.08, dk, 0, 0.075);
      faceSets.push(f1, f2, f3, f4, f5, f6, f7);
    }
  }
  if (o.ears) [-1, 1].forEach(function (sx) { add(box(0.14, 0.06, 0.04), skinM, head, sx * 0.24, 0.2, 0, true); });
  if (o.horns) [-1, 1].forEach(function (sx) {
    var hr = add(box(0.07, 0.24, 0.07), M(0x1a1a1a, { roughness: 0.5 }), head, sx * 0.12, 0.45, 0, true); hr.rotation.z = -sx * 0.35;
  });
  if (o.helmet) {
    add(box(0.38, 0.17, 0.38), M(0x5a6573, { metalness: 0.6, roughness: 0.4 }), head, 0, 0.3, 0);
    add(box(0.38, 0.07, 0.04), M(0x111111), head, 0, 0.21, 0.19, true);
    add(box(0.05, 0.14, 0.2), M(0xaa1111), head, 0, 0.45, 0, true);
  }
  if (o.tusks) [-1, 1].forEach(function (sx) { add(box(0.035, 0.08, 0.035), M(0xf2ecd6), head, sx * 0.07, 0.06, 0.18, true); });
  if (o.bikini) {
    var bkM = M(o.bikini.top), bbM = M(o.bikini.bottom);
    [-1, 1].forEach(function (sx) { add(box(0.2, 0.13, 0.05), bkM, torso, sx * 0.1, 0.46, 0.14); });
    add(box(0.5 * bk + 0.02, 0.025, 0.29), bkM, torso, 0, 0.53, 0); add(box(0.5 * bk + 0.02, 0.14, 0.29), bbM, hips, 0, 0.04, 0);
  }
  if (o.pigtails) [-1, 1].forEach(function (sx) { add(box(0.12, 0.42, 0.12), M(o.hair || 0xff6fa8), head, sx * 0.26, 0.08, -0.04); add(box(0.15, 0.07, 0.15), M(0xff2e7e), head, sx * 0.26, 0.3, -0.04); });
  if (o.belly) add(box(0.78, 0.5, 0.42), M(o.shirt), torso, 0, 0.16, 0.2);
  if (o.santa) {
    var sred = M(0xc41e1e), swhite = M(0xf4f4f4);
    add(box(0.4, 0.16, 0.4), sred, head, 0, 0.42, 0); add(box(0.43, 0.07, 0.43), swhite, head, 0, 0.35, 0);
    add(box(0.26, 0.14, 0.26), sred, head, -0.05, 0.54, -0.02); add(box(0.09, 0.09, 0.09), swhite, head, -0.13, 0.63, -0.04);
    add(box(0.36, 0.2, 0.06), swhite, head, 0, 0.07, 0.18); add(box(0.3, 0.05, 0.06), swhite, head, 0, 0.17, 0.19);
    [-1, 1].forEach(function (sx) { add(box(0.1, 0.04, 0.02), swhite, head, sx * 0.08, 0.26, 0.175, true); });
    add(box(0.54 * bk, 0.1, 0.3), M(0x111111), torso, 0, 0.08, 0); add(box(0.14, 0.1, 0.02), M(0xffd54f), torso, 0, 0.08, 0.16);
    add(box(0.1, 0.62, 0.02), swhite, torso, 0, 0.31, 0.14);
    add(box(0.62, 0.62, 0.3), M(0x7a4a22), torso, 0, 0.3, -0.3); add(box(0.5, 0.12, 0.26), M(0x5a3412), torso, 0, 0.66, -0.3);
  }
  if (o.gear) {   // equippable helmet (player only)
    var dome = add(box(0.39, 0.19, 0.39), helmMat, head, 0, 0.29, 0);
    var visor = add(box(0.39, 0.06, 0.04), M(0x111111), head, 0, 0.2, 0.195, true);
    var crest = add(box(0.05, 0.15, 0.22), M(0xcc2222, { emissive: 0x330000 }), head, 0, 0.47, 0, true);
    var side = add(box(0.4, 0.2, 0.34), helmMat, head, 0, 0.13, -0.02);
    santaG = new THREE.Group(); head.add(santaG); santaG.visible = false;     // Santa Hat: red cap that droops back, white fur band + pom-pom
    add(box(0.45, 0.1, 0.45), snWhite, santaG, 0, 0.3, 0); add(box(0.37, 0.15, 0.37), snRed, santaG, 0, 0.4, -0.01);
    add(box(0.29, 0.14, 0.3), snRed, santaG, 0, 0.5, -0.06); var hatTip = add(box(0.2, 0.12, 0.3), snRed, santaG, 0, 0.55, -0.22); hatTip.rotation.x = 0.55;
    add(box(0.13, 0.13, 0.13), snWhite, santaG, 0, 0.5, -0.4);
    dragonFlame = M(0xff6a1a, { emissive: 0xff3a00, emissiveIntensity: 1 });      // Dragon Helmet: red horned dragon-head helm with a flame crest
    var dgR = M(0x8a1210, { metalness: 0.6, roughness: 0.35, emissive: 0x2a0000 }), dgD = M(0x3a0808, { metalness: 0.5, roughness: 0.5 }), dgH = M(0xf0e2b8, { roughness: 0.5 }), dgE = M(0xffe14a, { emissive: 0xffc21a, emissiveIntensity: 1.2 });
    dragonG = new THREE.Group(); head.add(dragonG); dragonG.visible = false;
    add(box(0.45, 0.3, 0.45), dgR, dragonG, 0, 0.22, 0); add(box(0.47, 0.07, 0.12), dgD, dragonG, 0, 0.35, 0.2); add(box(0.13, 0.22, 0.1), dgD, dragonG, 0, 0.12, 0.25);
    [-1, 1].forEach(function (sx) {
      add(box(0.06, 0.22, 0.3), dgD, dragonG, sx * 0.24, 0.08, 0.02); add(box(0.08, 0.04, 0.04), dgE, dragonG, sx * 0.11, 0.24, 0.23, true);
      var h1 = add(box(0.08, 0.26, 0.08), dgH, dragonG, sx * 0.2, 0.46, -0.02); h1.rotation.z = -sx * 0.35; h1.rotation.x = -0.25;
      var h2 = add(box(0.06, 0.2, 0.06), dgH, dragonG, sx * 0.3, 0.62, -0.1); h2.rotation.z = -sx * 0.7; h2.rotation.x = -0.45;
    });
    for (var di = 0; di < 4; di++) { var sp2 = add(box(0.07, 0.2 - di * 0.025, 0.09), dragonFlame, dragonG, 0, 0.44 - di * 0.02, 0.12 - di * 0.12, true); sp2.rotation.x = -0.4; }
    helmMeshes.push(dome, visor, crest, side);
    helmMeshes.forEach(function (m) { m.visible = false; });
  }

  // arms (blocky 0.2 wide, shoulder pivot at the top)
  function mkArm(sx) {
    var sh = new THREE.Group(); sh.position.set(sx * (0.25 * bk + 0.1 * th), 0.55, 0); torso.add(sh);
    add(box(0.2 * th, 0.3, 0.2 * th), (o.sleeve !== undefined ? M(o.sleeve) : shirtM), sh, 0, -0.15, 0);
    if (o.pads) { var pd = add(box(0.26, 0.1, 0.26), padMat, sh, 0, 0.0, 0); padMeshes.push(pd); if (o.gear) pd.visible = false; }
    var el = new THREE.Group(); el.position.y = -0.3; sh.add(el);
    add(box(0.19 * th, 0.27, 0.19 * th), M(o.forearm !== undefined ? o.forearm : o.skin), el, 0, -0.135, 0);
    if (o.gear) {
      gz(snArmorMeshes, box(0.28, 0.09, 0.28), snWhite, sh, 0, -0.27, 0);
      gz(snGloveMeshes, box(0.25, 0.08, 0.25), snWhite, el, 0, -0.07, 0); gz(snGloveMeshes, box(0.22, 0.1, 0.22), snRed, el, 0, -0.26, 0);
      gz(gzArmorMeshes, box(0.27, 0.035, 0.27), gzTrim, sh, 0, 0.07, 0);
      gz(radArmorMeshes, box(0.05, 0.14, 0.3), radGold, sh, sx * 0.14, 0.04, 0); gz(radArmorMeshes, box(0.08, 0.08, 0.08), radTeal, sh, sx * 0.14, 0.12, 0);
      gz(gzArmorMeshes, box(0.04, 0.16, 0.27), gzTrim, sh, sx * 0.12, 0.0, 0);
      gz(gzGloveMeshes, box(0.25, 0.035, 0.25), gzTrim, el, 0, -0.12, 0);
      ctz(ctArmor, 0, 'a', cone(0.07, 0.32), sh, sx * 0.05, 0.24, 0); ctz(ctArmor, 1, 'b', cone(0.09, 0.42), sh, sx * 0.07, 0.27, 0, 0, -sx * 0.35); ctz(ctArmor, 2, 'a', box(0.3, 0.04, 0.3), sh, 0, 0.08, 0); ctz(ctArmor, 2, 'b', box(0.3, 0.02, 0.02), sh, 0, 0.1, 0.15);
      ctz(ctArmor, 3, 'a', cone(0.06, 0.36), sh, sx * 0.1, 0.22, 0, 0, -sx * 0.8); [0.07, 0.11, 0.15].forEach(function (yy, i) { ctz(ctArmor, 4, 'b', box(0.3 - i * 0.04, 0.02, 0.22), sh, 0, yy, 0, 0, sx * 0.12 * (i + 1)); });
      ctz(ctGlove, 0, 'a', box(0.26, 0.05, 0.26), el, 0, -0.1, 0); [-0.07, 0, 0.07].forEach(function (xx) { ctz(ctGlove, 0, 'b', cone(0.04, 0.16), el, xx, -0.34, 0.1, Math.PI, 0); });
      ctz(ctGlove, 1, 'a', box(0.26, 0.06, 0.26), el, 0, -0.1, 0); [-1, 1].forEach(function (q) { ctz(ctGlove, 1, 'b', cone(0.05, 0.22), el, q * 0.1, -0.02, 0, 0, -q * 0.3); });
      ctz(ctGlove, 2, 'b', box(0.25, 0.025, 0.25), el, 0, -0.1, 0); ctz(ctGlove, 2, 'a', box(0.25, 0.025, 0.25), el, 0, -0.28, 0); ctz(ctGlove, 2, 'b', box(0.04, 0.12, 0.03), el, 0, -0.2, 0.125);
      [-0.07, 0, 0.07].forEach(function (xx) { ctz(ctGlove, 3, 'a', cone(0.035, 0.2), el, xx, -0.37, 0.09, Math.PI, 0); }); ctz(ctGlove, 3, 'b', box(0.08, 0.08, 0.03), el, 0, -0.18, 0.125, 0, Math.PI / 4);
      ctz(ctGlove, 4, 'b', box(0.26, 0.07, 0.26), el, 0, -0.1, 0); ctz(ctGlove, 4, 'a', box(0.1, 0.06, 0.04), el, 0, -0.1, 0.14); ctz(ctGlove, 4, 'b', box(0.09, 0.02, 0.09), el, 0, -0.24, 0.12, 0, 0.6);
      gz(radGloveMeshes, box(0.27, 0.05, 0.27), radGold, el, 0, -0.1, 0); gz(radGloveMeshes, box(0.09, 0.09, 0.03), radTeal, el, 0, -0.21, 0.125); gz(radGloveMeshes, box(0.24, 0.03, 0.24), radTeal, el, 0, -0.29, 0);
      gz(gzGloveMeshes, box(0.25, 0.03, 0.25), gzTrim, el, 0, -0.29, 0);
      gz(gzGloveMeshes, box(0.1, 0.1, 0.02), gzPanel, el, 0, -0.2, 0.125);
      var gh = add(box(0.23, 0.12, 0.23), glovesMat, el, 0, -0.25, 0, true);
      var gc = add(box(0.23, 0.09, 0.23), glovesMat, el, 0, -0.17, 0);
      gh.visible = gc.visible = false; gloveMeshes.push(gh, gc);
      if (o.gear) { var sw1 = smallWing(el, sx * 0.13, -0.14, 0.02, sx, 0.42, angelGl); sw1.rotation.y = sx * 0.6; sw1.rotation.z = sx * 0.15; }      // White Angel Gloves: a small wing on each hand
    }
    var ring = null;
    if (o.gear) {   // Godzilla ring: glowing semi-black circle with dark lightning, worn on this hand
      var rg = new THREE.Group(); rg.position.set(0, -0.2, 0); rg.visible = false; el.add(rg);
      var ringM = M(0x08080f, { emissive: 0x3a1a88, emissiveIntensity: 1.3, metalness: 0.7, roughness: 0.3 });
      var rt = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.032, 6, 18), ringM); rt.rotation.x = Math.PI / 2; rg.add(rt);
      var glowM = new THREE.MeshBasicMaterial({ color: 0x6a3cff, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false });
      var gl = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.075, 6, 18), glowM); gl.rotation.x = Math.PI / 2; rg.add(gl);
      var boltM = new THREE.MeshBasicMaterial({ color: 0x8a52ff, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }), bolts = [];
      for (var bi = 0; bi < 5; bi++) { var bm = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.17, 0.014), boltM); rg.add(bm); bolts.push(bm); }
      ring = { g: rg, bolts: bolts, glow: glowM, ringM: ringM, boltM: boltM, style: '' };
    }
    return { sh: sh, el: el, ring: ring };
  }
  var armL = mkArm(-1), armR = mkArm(1);

  var necklaceG = null;
  if (o.gear) {   // necklaces: 'god' = dark chain + cyan pendant, 'dark' = black chain + cross, 'gm' = neon chain + glowing circle
    necklaceG = new THREE.Group(); necklaceG.visible = false; torso.add(necklaceG);
    var chM = M(0x15151a, { metalness: 0.8, roughness: 0.3 }), pdM = M(0x1adcff, { emissive: 0x1adcff, emissiveIntensity: 1.2, metalness: 0.3, roughness: 0.3 });
    var nGod = new THREE.Group(), nDark = new THREE.Group(), nGM = new THREE.Group(); necklaceG.add(nGod); necklaceG.add(nDark); necklaceG.add(nGM);
    function chain(par, mat) { add(box(0.26, 0.022, 0.022), mat, par, 0, 0.62, 0.16); [-1, 1].forEach(function (sx) { var c = add(box(0.19, 0.022, 0.022), mat, par, sx * 0.075, 0.545, 0.19); c.rotation.z = -sx * 0.7; }); }
    chain(nGod, chM); var pd2 = add(box(0.075, 0.075, 0.03), pdM, nGod, 0, 0.465, 0.205); pd2.rotation.z = Math.PI / 4;
    var dkM = M(0x0c0c10, { metalness: 0.85, roughness: 0.25 }), crM = M(0x1a1016, { emissive: 0x7a0a28, emissiveIntensity: 1.1, metalness: 0.8, roughness: 0.3 });
    chain(nDark, dkM); add(box(0.03, 0.15, 0.028), crM, nDark, 0, 0.455, 0.205); add(box(0.1, 0.03, 0.028), crM, nDark, 0, 0.49, 0.205);
    var gmC = M(0x0a2a2a, { emissive: 0x00ffd5, emissiveIntensity: 1.6, metalness: 0.3, roughness: 0.3 }), gmP = M(0x180a2a, { emissive: 0xff2ad4, emissiveIntensity: 1.8, metalness: 0.3, roughness: 0.3 });
    chain(nGM, gmC); var gmT = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.016, 6, 18), gmP); gmT.position.set(0, 0.46, 0.2); nGM.add(gmT);
    necklaceG.userData = { god: nGod, dark: nDark, gm: nGM, gmC: gmC, gmP: gmP };
  }
  // legs (blocky)
  function mkLeg(sx) {
    var hp = new THREE.Group(); hp.position.set(sx * 0.125 * bk, 0, 0); hips.add(hp);
    add(box(0.23 * th, 0.46, 0.24 * th), pantsMat, hp, 0, -0.23, 0);
    var kn = new THREE.Group(); kn.position.y = -0.46; hp.add(kn);
    add(box(0.22 * th, 0.36, 0.23 * th), (o.shin !== undefined ? M(o.shin) : pantsMat), kn, 0, -0.18, 0);
    add(box(0.25, 0.1, 0.3), M(o.boots), kn, 0, -0.41, 0.03);
    if (o.gear) {   // Godzilla pants: cyan knee plate + thigh stripes
      gz(snPantsMeshes, box(0.26, 0.08, 0.27), snWhite, kn, 0, -0.33, 0); gz(snPantsMeshes, box(0.26, 0.06, 0.26), snWhite, hp, 0, -0.01, 0);
      gz(gzPantsMeshes, box(0.27, 0.1, 0.27), gzTrim, kn, 0, 0.02, 0);
      ctz(ctPants, 0, 'a', cone(0.07, 0.18), kn, 0, 0.02, 0.17, Math.PI / 2, 0); ctz(ctPants, 0, 'b', box(0.04, 0.3, 0.03), hp, 0, -0.22, 0.125);
      [-0.06, 0.06].forEach(function (xx) { ctz(ctPants, 1, 'b', cone(0.04, 0.2), kn, xx, -0.27, 0.1); }); ctz(ctPants, 1, 'a', box(0.05, 0.3, 0.03), hp, 0, -0.22, 0.125); ctz(ctPants, 1, 'a', box(0.27, 0.05, 0.27), kn, 0, 0.02, 0);
      ctz(ctPants, 2, 'b', box(0.04, 0.3, 0.03), hp, 0, -0.22, 0.125); ctz(ctPants, 2, 'b', box(0.04, 0.32, 0.03), kn, 0, -0.15, 0.125); ctz(ctPants, 2, 'a', box(0.26, 0.04, 0.26), kn, 0, 0.02, 0);
      ctz(ctPants, 3, 'a', cone(0.06, 0.2), kn, 0, 0.02, 0.17, Math.PI / 2, 0); ctz(ctPants, 3, 'b', box(0.04, 0.3, 0.03), hp, 0, -0.22, 0.125); ctz(ctPants, 3, 'a', box(0.26, 0.05, 0.26), kn, 0, -0.3, 0);
      ctz(ctPants, 4, 'a', box(0.27, 0.05, 0.27), kn, 0, 0.02, 0); ctz(ctPants, 4, 'b', box(0.1, 0.08, 0.03), hp, 0, -0.14, 0.125, 0, 0.6); ctz(ctPants, 4, 'b', box(0.08, 0.06, 0.03), hp, 0.03, -0.3, 0.125, 0, -0.5); ctz(ctPants, 4, 'b', box(0.27, 0.05, 0.27), kn, 0, -0.3, 0);
      gz(radPantsMeshes, box(0.27, 0.1, 0.27), radGold, kn, 0, 0.02, 0); gz(radPantsMeshes, box(0.05, 0.3, 0.03), radTeal, hp, 0, -0.22, 0.125); gz(radPantsMeshes, box(0.27, 0.06, 0.26), radGold, kn, 0, -0.3, 0);
      for (var ti = 0; ti < 3; ti++) gz(gzPantsMeshes, box(0.2 - ti * 0.05, 0.03, 0.02), gzTrim, hp, 0, -0.1 - ti * 0.07, 0.125);
      gz(gzPantsMeshes, box(0.2, 0.025, 0.02), gzTrim, kn, 0, -0.2, 0.12);
    }
    if (o.gear) { var sw2 = smallWing(kn, sx * 0.15, -0.36, -0.02, sx, 0.5, angelPn); sw2.rotation.y = sx * 0.7; sw2.rotation.z = sx * 0.2; }      // White Angel Pants: a small wing near each shoe
    return { hp: hp, kn: kn };
  }
  var legL = mkLeg(-1), legR = mkLeg(1);

  // cape
  var cape = null;
  if (o.cape !== undefined) {
    cape = new THREE.Group(); cape.position.set(0, 0.58, -0.17 * bk); torso.add(cape);
    add(box(0.44 * bk, 0.85, 0.04), M(o.cape, { side: THREE.DoubleSide }), cape, 0, -0.42, 0);
  }

  // wings (player only, hidden until equipped): blocky feather bars
  var wingsG = null;
  if (o.gear) {
    wingsG = new THREE.Group(); wingsG.position.set(0, 0.42, -0.17); torso.add(wingsG); wingsG.visible = false;
    var lens = [0.8, 0.9, 0.85, 0.7, 0.55], angs = [0.75, 0.45, 0.15, -0.15, -0.45];
    [-1, 1].forEach(function (sx) {
      var wg = new THREE.Group(); wg.position.x = sx * 0.07; wg.rotation.y = sx * 0.7; wingsG.add(wg);
      for (var i = 0; i < 5; i++) {
        var gg = new THREE.BoxGeometry(lens[i], 0.09, 0.03); gg.translate(sx * lens[i] / 2, 0, 0);
        var bl = new THREE.Mesh(gg, wingMat); bl.rotation.z = sx * angs[i]; wg.add(bl);
      }
      wings.push({ g: wg, sx: sx });
    });
  }

  // clockwork fairy wings (Bad Santa drop): teal membranes, gold trim, central gear
  var wingsG2 = null, wingMat2 = null;
  if (o.gear) {
    wingMat2 = M(0x1fb4a0, { roughness: 0.5, metalness: 0.2, side: THREE.DoubleSide });
    var goldM = M(0xe0a830, { metalness: 0.7, roughness: 0.35 });
    wingsG2 = new THREE.Group(); wingsG2.position.set(0, 0.42, -0.17); torso.add(wingsG2); wingsG2.visible = false;
    var lens2 = [1.05, 0.9, 0.72, 0.5], angs2 = [1.0, 0.6, 0.2, -0.28];
    [-1, 1].forEach(function (sx) {
      var wg2 = new THREE.Group(); wg2.position.x = sx * 0.08; wg2.rotation.y = sx * 0.7; wingsG2.add(wg2);
      for (var i = 0; i < 4; i++) {
        var bg = new THREE.BoxGeometry(lens2[i], 0.14, 0.025); bg.translate(sx * lens2[i] / 2, 0, 0);
        var bl2 = new THREE.Mesh(bg, wingMat2); bl2.rotation.z = sx * angs2[i]; wg2.add(bl2);
        var tg = new THREE.BoxGeometry(lens2[i], 0.035, 0.035); tg.translate(sx * lens2[i] / 2, 0.08, 0);
        var tr = new THREE.Mesh(tg, goldM); tr.rotation.z = sx * angs2[i]; wg2.add(tr);
        var tg2 = new THREE.BoxGeometry(lens2[i], 0.035, 0.035); tg2.translate(sx * lens2[i] / 2, -0.08, 0);
        var tr2 = new THREE.Mesh(tg2, goldM); tr2.rotation.z = sx * angs2[i]; wg2.add(tr2);
      }
      wings.push({ g: wg2, sx: sx });
    });
    [0, Math.PI / 4].forEach(function (rz) { var gb = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.05), goldM); gb.rotation.z = rz; gb.position.set(0, -0.12, 0); wingsG2.add(gb); });
    var hub = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.07), wingMat2); hub.position.set(0, -0.12, 0.01); wingsG2.add(hub);
  }

  // Godzilla Wings (Croczilla drop): black bone with cyan joints, cyan ribs and a translucent cyan membrane
  var wingsG3 = null;
  if (o.gear) {
    var gzBone = M(0x141414, { roughness: 0.6 });
    var gzMem = M(0x8aeaff, { roughness: 0.5, transparent: true, opacity: 0.45, side: THREE.DoubleSide });
    wingsG3 = new THREE.Group(); wingsG3.position.set(0, 0.42, -0.17); torso.add(wingsG3); wingsG3.visible = false; wingsG3.userData.mem = gzMem;
    var JNT = [0.55, 0.23], TIP = [0.82, 0.66], ENDS = [[0.04, -0.2], [0.3, -0.34], [0.62, -0.32], [0.98, -0.08]];
    function seg(g, mat, x0, y0, x1, y1, th2, d) {
      var L = Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)), gg = new THREE.BoxGeometry(L, th2, d); gg.translate(L / 2, 0, 0);
      var m = new THREE.Mesh(gg, mat); m.position.set(x0, y0, 0); m.rotation.z = Math.atan2(y1 - y0, x1 - x0); g.add(m); return m;
    }
    [-1, 1].forEach(function (sx) {
      var wg3 = new THREE.Group(); wg3.position.x = sx * 0.08; wg3.rotation.y = sx * 0.7; wingsG3.add(wg3);
      var inn = new THREE.Group(); inn.scale.x = sx; wg3.add(inn);
      seg(inn, gzBone, 0, 0, JNT[0], JNT[1], 0.08, 0.05); seg(inn, gzBone, JNT[0], JNT[1], TIP[0], TIP[1], 0.07, 0.05);
      var jn = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.07), gzTrim); jn.position.set(JNT[0], JNT[1], 0); inn.add(jn);
      [0.3, 0.62].forEach(function (f) { var b = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.1, 0.06), gzTrim); b.position.set(JNT[0] * f / 0.62 * 0.55, JNT[1] * f / 0.62 * 0.55, 0); b.rotation.z = 0.4; inn.add(b); });
      ENDS.forEach(function (e) { seg(inn, gzTrim, TIP[0], TIP[1], e[0], e[1], 0.05, 0.035); });
      if (THREE.ShapeGeometry && THREE.Shape) {
        var sh2 = new THREE.Shape(); sh2.moveTo(JNT[0], JNT[1]); sh2.lineTo(TIP[0], TIP[1]); sh2.lineTo(ENDS[3][0], ENDS[3][1]); sh2.lineTo(ENDS[2][0], ENDS[2][1]); sh2.lineTo(ENDS[1][0], ENDS[1][1]); sh2.lineTo(ENDS[0][0], ENDS[0][1]); sh2.lineTo(0.05, 0.02);
        var ms = new THREE.Mesh(new THREE.ShapeGeometry(sh2), gzMem); ms.position.z = -0.01; inn.add(ms);
      }
      wings.push({ g: wg3, sx: sx });
    });
  }

  // Dragon Wings (Red Dragon drop): red bone arms with ivory claws and a glowing red bat-wing membrane
  var wingsG4 = null;
  if (o.gear) {
    var dwBone = M(0x5a0c0a, { roughness: 0.6 }), dwClaw = M(0xf0e2b8, { roughness: 0.5 }), dwMem = M(0xd02a14, { roughness: 0.5, transparent: true, opacity: 0.75, side: THREE.DoubleSide, emissive: 0x2a0000 });
    wingsG4 = new THREE.Group(); wingsG4.position.set(0, 0.42, -0.17); torso.add(wingsG4); wingsG4.visible = false; wingsG4.userData.mem = dwMem;
    var dJ = [0.5, 0.3], dT = [0.95, 0.72], dE = [[0.05, -0.28], [0.32, -0.42], [0.64, -0.36], [1.02, -0.1]];
    function dseg(g, mat, x0, y0, x1, y1, th2, d) {
      var L = Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)), gg = new THREE.BoxGeometry(L, th2, d); gg.translate(L / 2, 0, 0);
      var m = new THREE.Mesh(gg, mat); m.position.set(x0, y0, 0); m.rotation.z = Math.atan2(y1 - y0, x1 - x0); g.add(m); return m;
    }
    [-1, 1].forEach(function (sx) {
      var wg4 = new THREE.Group(); wg4.position.x = sx * 0.08; wg4.rotation.y = sx * 0.7; wingsG4.add(wg4);
      var inn = new THREE.Group(); inn.scale.x = sx; wg4.add(inn);
      dseg(inn, dwBone, 0, 0, dJ[0], dJ[1], 0.08, 0.05); dseg(inn, dwBone, dJ[0], dJ[1], dT[0], dT[1], 0.06, 0.05);
      var cl = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.2, 4), dwClaw); cl.position.set(dJ[0], dJ[1] + 0.08, 0); inn.add(cl);
      var cl2 = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.18, 4), dwClaw); cl2.position.set(dT[0] + 0.05, dT[1] + 0.05, 0); cl2.rotation.z = -1.1; inn.add(cl2);
      dE.forEach(function (e) { dseg(inn, dwBone, dT[0], dT[1], e[0], e[1], 0.04, 0.035); });
      if (THREE.ShapeGeometry && THREE.Shape) {
        var sh4 = new THREE.Shape(); sh4.moveTo(dJ[0], dJ[1]); sh4.lineTo(dT[0], dT[1]); sh4.lineTo(dE[3][0], dE[3][1]); sh4.lineTo(dE[2][0], dE[2][1]); sh4.lineTo(dE[1][0], dE[1][1]); sh4.lineTo(dE[0][0], dE[0][1]); sh4.lineTo(0.05, 0.02);
        var ms4 = new THREE.Mesh(new THREE.ShapeGeometry(sh4), dwMem); ms4.position.z = -0.01; inn.add(ms4);
      }
      wings.push({ g: wg4, sx: sx });
    });
  }

  // White Angel Wings (crafted): layered white feathers with gold tips, a soft glow and a slow divine flap
  var wingsG5 = null, angelG = null, angelMat = null, wingsG6 = null;
  if (o.gear) {
    var awF = M(0xffffff, { roughness: 0.5, side: THREE.DoubleSide, emissive: 0x6a6650, emissiveIntensity: 0.8 }), awG = M(0xe8c45a, { emissive: 0x7a5a10, emissiveIntensity: 0.7, metalness: 0.6, roughness: 0.3 });
    var awGlow = new THREE.MeshBasicMaterial({ color: 0xfff4c8, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending || 0 });
    wingsG5 = new THREE.Group(); wingsG5.position.set(0, 0.42, -0.17); torso.add(wingsG5); wingsG5.visible = false; wingsG5.userData.mem = awF; wingsG5.userData.glow = awGlow;
    [-1, 1].forEach(function (sx) {
      var wg5 = new THREE.Group(); wg5.position.x = sx * 0.08; wg5.rotation.y = sx * 0.7; wingsG5.add(wg5);
      var inn = new THREE.Group(); inn.scale.x = sx; wg5.add(inn);
      var arm = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.07, 0.05), awG); arm.position.set(0.3, 0.32, 0); arm.rotation.z = 0.5; inn.add(arm);
      for (var row = 0; row < 3; row++) for (var fi = 0; fi < 7; fi++) {
        var len = (1.45 - fi * 0.11) * (1 - row * 0.2), fg = new THREE.BoxGeometry(len, 0.1 - row * 0.015, 0.02); fg.translate(len / 2, 0, 0);
        var fm = new THREE.Mesh(fg, row === 2 ? awG : awF); fm.position.set(0.22 + row * 0.04, 0.46 - row * 0.07, -0.01 * row); fm.rotation.z = 1.05 - fi * 0.24 - row * 0.05; inn.add(fm);
        if (row === 0) { var tip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 4), awG); tip.position.set(0.22 + Math.cos(fm.rotation.z) * len, 0.46 + Math.sin(fm.rotation.z) * len, 0); tip.rotation.z = fm.rotation.z - Math.PI / 2; inn.add(tip); }
      }
      if (THREE.ShapeGeometry && THREE.Shape) {
        var shA = new THREE.Shape(); shA.moveTo(0.1, 0.3); shA.lineTo(0.9, 1.1); shA.lineTo(1.5, 0.1); shA.lineTo(1.0, -0.7); shA.lineTo(0.2, -0.2);
        var gm5 = new THREE.Mesh(new THREE.ShapeGeometry(shA), awGlow); gm5.position.z = -0.03; inn.add(gm5);
      }
      wings.push({ g: wg5, sx: sx });
    });
    // Dark Angel Wings (costume): red leathery demon / bat wings - bone arm + fingers, scalloped membrane, claw tips
    var dmM = M(0x9a1822, { roughness: 0.75, side: THREE.DoubleSide, emissive: 0x4a060c, emissiveIntensity: 0.7 }), dmB = M(0x2a0a10, { roughness: 0.5, metalness: 0.3 }), dmV = M(0x5a0c14, { roughness: 0.8, side: THREE.DoubleSide, emissive: 0x2a0408, emissiveIntensity: 0.6 });
    wingsG6 = new THREE.Group(); wingsG6.position.set(0, 0.42, -0.17); torso.add(wingsG6); wingsG6.visible = false;
    function dmBone(par, x1, y1, x2, y2, th) { var len = Math.hypot(x2 - x1, y2 - y1), b = new THREE.Mesh(new THREE.BoxGeometry(len, th, th), dmB); b.position.set((x1 + x2) / 2, (y1 + y2) / 2, 0); b.rotation.z = Math.atan2(y2 - y1, x2 - x1); par.add(b); return b; }
    [-1, 1].forEach(function (sx) {
      var wg6 = new THREE.Group(); wg6.position.x = sx * 0.08; wg6.rotation.y = sx * 0.7; wingsG6.add(wg6);
      var inn = new THREE.Group(); inn.scale.x = sx; wg6.add(inn);
      var S0 = [0.1, 0.3], WR = [0.6, 1.15], TP = [[1.65, 1.0], [1.5, 0.15], [1.05, -0.6], [0.42, -0.85]];
      if (THREE.ShapeGeometry && THREE.Shape) {
        var sh = new THREE.Shape(); sh.moveTo(S0[0], S0[1]); sh.lineTo(WR[0], WR[1]); sh.lineTo(TP[0][0], TP[0][1]);
        sh.quadraticCurveTo(1.22, 0.62, TP[1][0], TP[1][1]); sh.quadraticCurveTo(1.05, -0.05, TP[2][0], TP[2][1]); sh.quadraticCurveTo(0.66, -0.3, TP[3][0], TP[3][1]); sh.quadraticCurveTo(0.2, -0.45, 0.1, -0.1); sh.lineTo(S0[0], S0[1]);
        var mem = new THREE.Mesh(new THREE.ShapeGeometry(sh), dmM); mem.position.z = -0.01; inn.add(mem);
        var sh2 = new THREE.Shape(); sh2.moveTo(0.35, 0.35); sh2.lineTo(1.0, 0.7); sh2.lineTo(1.1, 0.1); sh2.lineTo(0.75, -0.3); sh2.lineTo(0.3, 0.0);          // darker inner patch = membrane depth
        var mem2 = new THREE.Mesh(new THREE.ShapeGeometry(sh2), dmV); mem2.position.z = -0.02; inn.add(mem2);
      }
      dmBone(inn, S0[0], S0[1], WR[0], WR[1], 0.07);                                                                  // arm bone up to the wrist
      TP.forEach(function (t, i) { dmBone(inn, WR[0], WR[1], t[0], t[1], 0.045 - i * 0.004); var cl = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.16, 5), dmB); cl.position.set(t[0], t[1], 0); cl.rotation.z = Math.atan2(t[1] - WR[1], t[0] - WR[0]) - Math.PI / 2; inn.add(cl); });
      var spike = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.3, 5), dmB); spike.position.set(WR[0] - 0.06, WR[1] + 0.12, 0); spike.rotation.z = 0.5; inn.add(spike);        // wrist spike
      wings.push({ g: wg6, sx: sx });
    });
    // White Angel Helmet: white-gold helm, feathered side fins and a floating halo
    angelMat = M(0xfff6d8, { emissive: 0xffe9a0, emissiveIntensity: 0.8, metalness: 0.4, roughness: 0.3 });
    var ahW = M(0xf4f0e4, { metalness: 0.5, roughness: 0.35, emissive: 0x4a4638, emissiveIntensity: 0.6 }), ahG = M(0xe8c45a, { metalness: 0.7, roughness: 0.3, emissive: 0x7a5a10, emissiveIntensity: 0.7 });
    angelG = new THREE.Group(); head.add(angelG); angelG.visible = false;
    add(box(0.45, 0.3, 0.45), ahW, angelG, 0, 0.22, 0); add(box(0.47, 0.06, 0.47), ahG, angelG, 0, 0.37, 0); add(box(0.47, 0.05, 0.47), ahG, angelG, 0, 0.08, 0);
    add(box(0.32, 0.05, 0.04), M(0xffffff, { emissive: 0xfff2c0, emissiveIntensity: 1.4 }), angelG, 0, 0.22, 0.23, true); add(box(0.06, 0.34, 0.06), ahG, angelG, 0, 0.3, 0.23);
    [-1, 1].forEach(function (sx) { for (var q = 0; q < 3; q++) { var ft = add(box(0.07, 0.34 - q * 0.06, 0.03), q === 2 ? ahG : angelMat, angelG, sx * (0.27 + q * 0.07), 0.3 + q * 0.07, -0.05, true); ft.rotation.z = -sx * (0.5 + q * 0.3); } });
    var halo = new THREE.Mesh(new THREE.RingGeometry(0.26, 0.34, 28), new THREE.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending || 0 }));
    halo.rotation.x = -Math.PI / 2; halo.position.y = 0.82; angelG.add(halo);
    var hSp = []; for (var hs = 0; hs < 4; hs++) { var sp = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false })); angelG.add(sp); hSp.push(sp); }
    angelG.userData.anim = function (t) { halo.position.y = 0.82 + Math.sin(t * 2) * 0.04; halo.rotation.z = t * 1.2; var ps = 1 + 0.1 * Math.sin(t * 5); halo.scale.set(ps, ps, 1); hSp.forEach(function (sp, i) { var a = t * 2 + i * 1.57; sp.position.set(Math.cos(a) * 0.3, 0.82 + Math.sin(a * 2) * 0.06, Math.sin(a) * 0.3); sp.scale.setScalar(0.6 + 0.5 * Math.abs(Math.sin(t * 4 + i))); }); };
  }

  // "God of Helmet": Godzilla-style armoured head with blue glowing spines (Croczilla drop)
  var godG = null, godMat = null, flameMat = null;
  if (o.gear) {
    godMat = M(0x30343e, { metalness: 0.5, roughness: 0.5 }); flameMat = M(0x66bbff, { emissive: 0x2a8cff, emissiveIntensity: 0.9, roughness: 0.4 });
    var toothM = M(0xf2efe0), eyeG = M(0xdff4ff, { emissive: 0x88ccff, emissiveIntensity: 1.2 });
    godG = new THREE.Group(); head.add(godG); godG.visible = false;
    add(box(0.43, 0.36, 0.43), godMat, godG, 0, 0.2, 0); add(box(0.45, 0.07, 0.12), godMat, godG, 0, 0.36, 0.2);
    add(box(0.3, 0.15, 0.3), godMat, godG, 0, 0.12, 0.32); var jaw = add(box(0.28, 0.06, 0.26), godMat, godG, 0, 0.0, 0.3); jaw.rotation.x = 0.22;
    for (var gi = 0; gi < 4; gi++) [-1, 1].forEach(function (sx) { add(box(0.035, 0.07, 0.035), toothM, godG, sx * 0.12, 0.03, 0.22 + gi * 0.075, true); });
    [-1, 1].forEach(function (sx) { add(box(0.075, 0.05, 0.04), eyeG, godG, sx * 0.13, 0.26, 0.215, true); });
    for (var col = -1; col <= 1; col++) for (var row = 0; row < 3; row++) {
      add(box(0.16, 0.09, 0.12), godMat, godG, col * 0.15, 0.38 - row * 0.07, -0.08 - row * 0.12);
      var sp = add(box(0.09, 0.3 - row * 0.04, 0.07), flameMat, godG, col * 0.15, 0.5 - row * 0.06, -0.1 - row * 0.12, true); sp.rotation.x = -0.7;
    }
  }

  var wpn = new THREE.Group(); wpn.position.y = -0.26; wpn.rotation.x = 1.9; armR.el.add(wpn);

  var gAura = new THREE.Group(); gAura.position.y = 0.05; gAura.scale.setScalar(2); gAura.visible = false; root.add(gAura);
  (function () {
    var gm = function (op) { return new THREE.MeshBasicMaterial({ color: 0x66e0ff, transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false }); };
    var ring = new THREE.Mesh(new THREE.RingGeometry(0.88, 1.0, 40), gm(0.8)), ring2 = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.56, 40), gm(0.6)), disc = new THREE.Mesh(new THREE.CircleGeometry(0.88, 36), gm(0.2));
    [ring, ring2, disc].forEach(function (m) { m.rotation.x = -Math.PI / 2; gAura.add(m); }); ring2.position.y = 0.01; disc.position.y = -0.01;
    gAura.userData = { ring: ring, ring2: ring2, disc: disc, mats: [ring.material, ring2.material, disc.material] };
  })();
  root.scale.setScalar(o.scale);
  return { root: root, mats: mats, groundAura: gAura, rig: { groundAura: gAura, body: body, hips: hips, torso: torso, head: head, armL: armL, armR: armR, legL: legL, legR: legR, cape: cape, wpn: wpn, armor: armor, schoolEmb: schoolEmb, armorMat: armorMat,
    under: under, pantsMat: pantsMat, padMat: padMat, padMeshes: padMeshes, glovesMat: glovesMat, gloveMeshes: gloveMeshes, helmMat: helmMat, helmMeshes: helmMeshes,
    hairMeshes: hairMeshes, hairStyles: hairStyles, faceSets: faceSets, cwings: cwings, ctArmor: ctArmor, ctGlove: ctGlove, ctPants: ctPants, ctMats: CT, hmodels: hmodels, santaG: santaG, dragonG: dragonG, wingsG4: wingsG4, wingsG5: wingsG5, wingsG6: wingsG6, angelG: angelG, angelGl: angelGl, angelPn: angelPn, angelSm: angelSm, angelMat: angelMat, dragonFlame: dragonFlame, snArmorMeshes: snArmorMeshes, snGloveMeshes: snGloveMeshes, snPantsMeshes: snPantsMeshes, necklaceG: necklaceG, ringL: armL.ring, ringR: armR.ring, crownG: crownG, maskG: maskG, ssjWings: ssjWings, ssjG: ssjG, aura: aura, skirt: skirt, hairMat: hm, shirtMats: shirtMats, wingMat: wingMat, wingsG: wingsG, wingsG2: wingsG2, wingsG3: wingsG3, wingMat2: wingMat2, gzTrim: gzTrim, radArmorMeshes: radArmorMeshes, radGloveMeshes: radGloveMeshes, radPantsMeshes: radPantsMeshes, gzArmorMeshes: gzArmorMeshes, gzGloveMeshes: gzGloveMeshes, gzPantsMeshes: gzPantsMeshes, wings: wings, godG: godG, godMat: godMat, flameMat: flameMat } };
}


/* blades are turned a quarter-turn about their length so the EDGE leads the swing (the flat side used to hit) */
function wTwist(kind) { return (kind === 'sword' || kind === 'greatsword' || kind === 'dagger' || kind === 'eyeblade' || kind === 'ssjblade' || kind === 'godsword' || kind === 'axe' || /^sw_/.test(kind || '')) ? Math.PI / 2 : 0; }
function setWeapon(c, kind, color, glow, wingGuard, dark) {
  var holder = c.rig.wpn; c.wMat = null; c.wAnim = null; c.wSpikes = null; c.nock = null; c.wKind = kind; c.sheathed = null;
  c.wTw = wTwist(kind); if (holder.parent === c.rig.armR.el && holder.rotation.x === 1.9) holder.rotation.y = c.wTw;
  while (holder.children.length) {
    var o = holder.children[0]; holder.remove(o);
    if (o.geometry) o.geometry.dispose();
    if (o.material) o.material.dispose();
  }
  var metal = new THREE.MeshStandardMaterial({ color: color, metalness: 0.7, roughness: 0.3, emissive: glow ? color : 0x000000, emissiveIntensity: glow ? 0.7 * GLOW_K : 0 });
  c.wMat = metal;
  if (kind === 'none') return;                 // Item Editor: preview without any weapon
  var wood = new THREE.MeshStandardMaterial({ color: 0x5a3a1c, roughness: 0.9 });
  function add(geo, mat, x, y, z) { var m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; holder.add(m); return m; }
  if (kind === 'axe') {
    add(new THREE.BoxGeometry(0.06, 0.95, 0.06), wood, 0, 0.32, 0);
    add(new THREE.BoxGeometry(0.34, 0.28, 0.05), metal, 0.15, 0.72, 0);
  } else if (kind === 'eyeblade') {          // red flaming sword with an eye pommel
    var gold = new THREE.MeshStandardMaterial({ color: 0xffb020, metalness: 0.6, roughness: 0.35, emissive: 0xaa5500, emissiveIntensity: 0.5 });
    var dark = new THREE.MeshStandardMaterial({ color: 0x2a0a0a, roughness: 0.6 });
    var aura = new THREE.MeshBasicMaterial({ color: 0xff2020, transparent: true, opacity: 0.28, depthWrite: false });
    add(new THREE.BoxGeometry(0.07, 0.3, 0.07), dark, 0, -0.04, 0);
    add(new THREE.BoxGeometry(0.2, 0.2, 0.08), dark, 0, 0.14, 0);
    add(new THREE.BoxGeometry(0.1, 0.1, 0.1), gold, 0, 0.14, 0.03);
    add(new THREE.BoxGeometry(0.03, 0.09, 0.11), dark, 0, 0.14, 0.04);
    [-1, 1].forEach(function (sx) {
      var h1 = add(new THREE.BoxGeometry(0.22, 0.045, 0.06), dark, sx * 0.17, 0.12, 0); h1.rotation.z = sx * 0.55;
      var h2 = add(new THREE.BoxGeometry(0.16, 0.04, 0.06), dark, sx * 0.14, 0.27, 0); h2.rotation.z = -sx * 0.7;
      var h3 = add(new THREE.BoxGeometry(0.16, 0.04, 0.06), dark, sx * 0.14, 0.0, 0); h3.rotation.z = -sx * 0.7;
    });
    add(new THREE.BoxGeometry(0.17, 1.25, 0.03), metal, 0, 0.3 + 0.62, 0);
    add(new THREE.BoxGeometry(0.1, 0.2, 0.03), metal, 0.02, 1.62, 0);
    add(new THREE.BoxGeometry(0.34, 1.3, 0.1), aura, 0, 0.3 + 0.65, 0);
    [0.5, 0.8, 1.1].forEach(function (yy, i) { var sp = add(new THREE.BoxGeometry(0.1, 0.09, 0.03), metal, (i % 2 ? -1 : 1) * 0.12, 0.3 + yy, 0); sp.rotation.z = (i % 2 ? 1 : -1) * 0.6; });
  } else if (kind === 'ssjblade') {          // Super Saiyan Sword: flat, wide glowing yellow + white blade
    var wh = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.9, roughness: 0.2 });
    var gl = new THREE.MeshBasicMaterial({ color: 0xffe14a, transparent: true, opacity: 0.3, depthWrite: false });
    add(new THREE.BoxGeometry(0.07, 0.3, 0.07), wood, 0, -0.04, 0);
    add(new THREE.BoxGeometry(0.34, 0.07, 0.09), wh, 0, 0.14, 0);
    add(new THREE.BoxGeometry(0.3, 1.5, 0.025), metal, 0, 0.18 + 0.75, 0);
    add(new THREE.BoxGeometry(0.1, 1.4, 0.032), wh, 0, 0.18 + 0.7, 0);
    add(new THREE.BoxGeometry(0.03, 1.5, 0.032), wh, -0.15, 0.18 + 0.75, 0); add(new THREE.BoxGeometry(0.03, 1.5, 0.032), wh, 0.15, 0.18 + 0.75, 0);
    add(new THREE.BoxGeometry(0.16, 0.2, 0.025), metal, 0, 0.18 + 1.6, 0);
    add(new THREE.BoxGeometry(0.5, 1.7, 0.08), gl, 0, 0.18 + 0.85, 0);
  } else if (kind === 'sw_frost') {            // Frost Fang: jagged ice crystal blade, snowflake guard, drifting frost sparks
    var ice = new THREE.MeshStandardMaterial({ color: 0xaeeeff, emissive: 0x3ab8ff, emissiveIntensity: 0.9, roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.88 }), iw = new THREE.MeshBasicMaterial({ color: 0xffffff });
    add(new THREE.BoxGeometry(0.07, 0.3, 0.07), new THREE.MeshStandardMaterial({ color: 0x244a7a, roughness: 0.5 }), 0, -0.04, 0);
    [0, Math.PI / 4, Math.PI / 2, -Math.PI / 4].forEach(function (rz) { var g = add(new THREE.BoxGeometry(0.4, 0.05, 0.05), iw, 0, 0.16, 0); g.rotation.z = rz; });                          // snowflake guard
    var core = add(new THREE.BoxGeometry(0.2, 1.2, 0.04), ice, 0, 0.8, 0); add(new THREE.ConeGeometry(0.12, 0.45, 4), ice, 0, 1.62, 0);
    [[0.14, 0.55, 0.5], [-0.14, 0.8, -0.5], [0.15, 1.05, 0.55], [-0.13, 1.25, -0.45]].forEach(function (q) { var sp = add(new THREE.ConeGeometry(0.06, 0.3, 4), ice, q[0], q[1] + 0.2, 0); sp.rotation.z = -q[2]; });   // ice spikes on the edges
    var fx = []; for (var i = 0; i < 6; i++) fx.push(add(new THREE.BoxGeometry(0.05, 0.05, 0.05), iw, 0, 0, 0));
    c.wAnim = function (t) { fx.forEach(function (m, i) { var u = (t * 0.6 + i / 6) % 1; m.position.set(Math.sin(i * 2.3 + t * 2) * 0.22, 0.4 + u * 1.5, Math.cos(i * 1.7 + t * 2) * 0.12); m.scale.setScalar(1 - u); }); };
  } else if (kind === 'sw_plasma') {           // Plasma Saber: metal hilt + pulsing magenta energy beam
    var hilt = new THREE.MeshStandardMaterial({ color: 0x3a3f4a, metalness: 0.8, roughness: 0.3 }), beam = new THREE.MeshBasicMaterial({ color: 0xff3ad8 }), halo = new THREE.MeshBasicMaterial({ color: 0xff7af0, transparent: true, opacity: 0.35, depthWrite: false }), cwh = new THREE.MeshBasicMaterial({ color: 0xffffff });
    add(new THREE.BoxGeometry(0.09, 0.42, 0.09), hilt, 0, 0.05, 0); add(new THREE.BoxGeometry(0.14, 0.06, 0.14), beam, 0, 0.1, 0); add(new THREE.BoxGeometry(0.2, 0.05, 0.1), hilt, 0, 0.27, 0);
    var b1 = add(new THREE.BoxGeometry(0.08, 1.45, 0.08), cwh, 0, 1.0, 0), b2 = add(new THREE.BoxGeometry(0.16, 1.5, 0.16), beam, 0, 1.0, 0), b3 = add(new THREE.BoxGeometry(0.34, 1.6, 0.3), halo, 0, 1.0, 0);
    c.wAnim = function (t) { var k = 1 + Math.sin(t * 24) * 0.08; b2.scale.set(k, 1, k); b3.scale.set(1 + Math.sin(t * 9) * 0.15, 1, 1 + Math.sin(t * 9) * 0.15); beam.color.setHSL(0.86 + Math.sin(t * 2) * 0.04, 1, 0.62); };
  } else if (kind === 'sw_thorn') {            // Thorn Vine Blade: green serrated blade wrapped in a thorny vine, poison glow
    var gre = new THREE.MeshStandardMaterial({ color: 0x2f9a3a, emissive: 0x20ff50, emissiveIntensity: 0.55, roughness: 0.5 }), dgr = new THREE.MeshStandardMaterial({ color: 0x174a1c, roughness: 0.8 }), pois = new THREE.MeshBasicMaterial({ color: 0x8aff5a, transparent: true, opacity: 0.35, depthWrite: false });
    add(new THREE.BoxGeometry(0.08, 0.32, 0.08), dgr, 0, -0.03, 0); add(new THREE.BoxGeometry(0.3, 0.08, 0.1), dgr, 0, 0.16, 0);
    add(new THREE.BoxGeometry(0.2, 1.5, 0.04), gre, 0, 0.95, 0); add(new THREE.ConeGeometry(0.1, 0.35, 4), gre, 0, 1.87, 0);
    for (var vI = 0; vI < 7; vI++) { var vn = add(new THREE.BoxGeometry(0.27, 0.05, 0.07), dgr, 0, 0.35 + vI * 0.2, 0); vn.rotation.z = (vI % 2 ? 0.3 : -0.3); }                                   // vine wraps
    for (var tI = 0; tI < 6; tI++) { var th = add(new THREE.ConeGeometry(0.04, 0.16, 4), dgr, (tI % 2 ? -0.14 : 0.14), 0.45 + tI * 0.22, 0); th.rotation.z = (tI % 2 ? 1 : -1) * Math.PI / 2; }   // thorns
    var gl2 = add(new THREE.BoxGeometry(0.4, 1.7, 0.1), pois, 0, 1.0, 0);
    c.wAnim = function (t) { gl2.material.opacity = 0.28 + Math.sin(t * 4) * 0.1; };
  } else if (kind === 'sw_void') {             // Void Edge: black blade with violet cracks and orbiting dark orbs
    var blk = new THREE.MeshStandardMaterial({ color: 0x0c0a14, metalness: 0.9, roughness: 0.25 }), vio = new THREE.MeshBasicMaterial({ color: 0xb44aff }), orb = new THREE.MeshBasicMaterial({ color: 0x7a2aff });
    add(new THREE.BoxGeometry(0.07, 0.32, 0.07), blk, 0, -0.03, 0); add(new THREE.BoxGeometry(0.36, 0.09, 0.1), blk, 0, 0.16, 0); add(new THREE.BoxGeometry(0.08, 0.08, 0.12), vio, 0, 0.16, 0);
    add(new THREE.BoxGeometry(0.26, 1.45, 0.045), blk, 0, 0.95, 0); add(new THREE.ConeGeometry(0.13, 0.4, 4), blk, 0, 1.88, 0);
    [[0.0, 0.5, 0.0], [0.04, 0.8, 0.5], [-0.05, 1.1, -0.5], [0.03, 1.4, 0.4]].forEach(function (q) { var ck = add(new THREE.BoxGeometry(0.03, 0.3, 0.05), vio, q[0], q[1], 0); ck.rotation.z = q[2]; });   // glowing cracks
    var orbs = [0, 1, 2].map(function () { return add(new THREE.BoxGeometry(0.1, 0.1, 0.1), orb, 0, 0, 0); });
    c.wAnim = function (t) { orbs.forEach(function (o, i) { var a = t * 2.4 + i * 2.1; o.position.set(Math.cos(a) * 0.32, 0.9 + Math.sin(t * 1.5 + i) * 0.5, Math.sin(a) * 0.32); o.rotation.set(a, a, 0); }); };
  } else if (kind === 'sw_storm') {            // Storm Bolt: zig-zag lightning blade with crackling electric arcs
    var bl = new THREE.MeshStandardMaterial({ color: 0xeaf6ff, emissive: 0x56b4ff, emissiveIntensity: 1.1, roughness: 0.2 }), ey = new THREE.MeshBasicMaterial({ color: 0xa6e4ff }), gr2 = new THREE.MeshStandardMaterial({ color: 0x3a4660, metalness: 0.7, roughness: 0.35 });
    add(new THREE.BoxGeometry(0.07, 0.32, 0.07), gr2, 0, -0.03, 0); add(new THREE.BoxGeometry(0.28, 0.07, 0.1), gr2, 0, 0.16, 0);
    [[0, 0.42, 0.0], [0.1, 0.78, 0.0], [-0.08, 1.14, 0.0], [0.08, 1.5, 0.0]].forEach(function (q, i) { var sg2 = add(new THREE.BoxGeometry(0.17, 0.46, 0.04), bl, q[0], q[1] + 0.2, 0); sg2.rotation.z = (i % 2 ? 0.38 : -0.38); });   // zig-zag segments
    add(new THREE.ConeGeometry(0.1, 0.4, 4), bl, 0.08, 1.95, 0);
    var arcs = []; for (var aI = 0; aI < 4; aI++) arcs.push(add(new THREE.BoxGeometry(0.03, 0.34, 0.03), ey, 0, 0, 0));
    c.wAnim = function (t) { arcs.forEach(function (m, i) { m.visible = Math.sin(t * 19 + i * 3.7) > 0.1; if (m.visible) { m.position.set((Math.random() - 0.5) * 0.45, 0.5 + Math.random() * 1.4, (Math.random() - 0.5) * 0.12); m.rotation.z = (Math.random() - 0.5) * 2.4; } }); };
  } else if (kind === 'cane') {               // giant candy cane (Bad Santa)
    var red = new THREE.MeshStandardMaterial({ color: 0xd01818, roughness: 0.5 }), whi = new THREE.MeshStandardMaterial({ color: 0xf4f4f4, roughness: 0.5 });
    for (var sI = 0; sI < 10; sI++) add(new THREE.BoxGeometry(0.1, 0.17, 0.1), sI % 2 ? whi : red, 0, -0.1 + sI * 0.17, 0);
    add(new THREE.BoxGeometry(0.28, 0.1, 0.1), red, 0.09, 1.7, 0); add(new THREE.BoxGeometry(0.1, 0.22, 0.1), whi, 0.22, 1.6, 0);
  } else if (kind === 'fist') {               // no weapon (punch)
  } else if (kind === 'card') {               // playing card (SocMiya)
    var cw = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }), cr = new THREE.MeshStandardMaterial({ color: color, emissive: color, emissiveIntensity: 0.4 });
    add(new THREE.BoxGeometry(0.34, 0.48, 0.03), cw, 0, 0.15, 0.1); add(new THREE.BoxGeometry(0.16, 0.16, 0.035), cr, 0, 0.15, 0.1);
  } else if (kind === 'camera') {             // camera (FakeOld)
    var cb = new THREE.MeshStandardMaterial({ color: 0x1c1c22, roughness: 0.5 }), cl = new THREE.MeshStandardMaterial({ color: 0x66bbff, emissive: 0x2a8cff, emissiveIntensity: 0.8 });
    add(new THREE.BoxGeometry(0.4, 0.26, 0.22), cb, 0, 0.14, 0.1); add(new THREE.BoxGeometry(0.15, 0.15, 0.12), cl, 0, 0.14, 0.24); add(new THREE.BoxGeometry(0.12, 0.06, 0.08), new THREE.MeshBasicMaterial({ color: 0xffffff }), 0.1, 0.3, 0.1);
  } else if (kind === 'godsword') {           // Godzilla Sword (olive cross-blade, as in the icon)
    var grip = new THREE.MeshStandardMaterial({ color: 0x96443c, roughness: 0.7 });
    var panel = new THREE.MeshBasicMaterial({ color: 0xebeee0, transparent: true, opacity: 0.55, depthWrite: false });
    var aura2 = new THREE.MeshBasicMaterial({ color: 0x66bbff, transparent: true, opacity: 0.22, depthWrite: false });
    add(new THREE.BoxGeometry(0.075, 0.38, 0.075), grip, 0, -0.06, 0);
    [-1, 1].forEach(function (sx) {
      var g1 = add(new THREE.BoxGeometry(0.36, 0.065, 0.08), metal, sx * 0.15, 0.22, 0); g1.rotation.z = sx * 0.5;
      var g2 = add(new THREE.BoxGeometry(0.26, 0.05, 0.08), metal, sx * 0.1, 0.1, 0); g2.rotation.z = sx * -0.5;
      add(new THREE.BoxGeometry(0.06, 0.85, 0.045), metal, sx * 0.19, 0.3 + 0.55, 0);
    });
    add(new THREE.BoxGeometry(0.15, 1.7, 0.05), metal, 0, 0.3 + 0.85, 0); add(new THREE.BoxGeometry(0.58, 0.13, 0.055), metal, 0, 0.3 + 1.55, 0);
    add(new THREE.BoxGeometry(0.5, 1.5, 0.02), panel, 0, 0.3 + 0.8, -0.04); add(new THREE.BoxGeometry(0.36, 1.85, 0.1), aura2, 0, 0.3 + 0.95, 0);
  } else if (kind === 'bow' || kind === 'godbow') {                // Hunter Bow: limbs run along local z (vertical when held), curve bulges forward, string at the back
    var bm = new THREE.MeshStandardMaterial({ color: 0x9be8c8, emissive: 0x2aa88a, emissiveIntensity: 0.6, roughness: 0.4 }), tipM = new THREE.MeshStandardMaterial({ color: 0xe0d8ff, emissive: 0x8a7ad8, emissiveIntensity: 0.6 }), strg = new THREE.MeshBasicMaterial({ color: 0xf2f2e8 });
    var gb = kind === 'godbow';
    if (gb) { bm = new THREE.MeshStandardMaterial({ color: 0x14181f, emissive: 0x0a2a44, emissiveIntensity: 0.5, roughness: 0.35 }); tipM = new THREE.MeshStandardMaterial({ color: 0x2f8fe0, emissive: 0x1a7ad8, emissiveIntensity: 1.1 }); strg = new THREE.MeshBasicMaterial({ color: 0x8fd8ff, transparent: true, opacity: 0.7 }); }
    for (var bk = -3; bk <= 3; bk++) { var bz = bk * 0.2, by = 0.3 * (1 - (bz / 0.7) * (bz / 0.7)) - 0.05; var seg = add(new THREE.BoxGeometry(0.05, 0.06, 0.24), Math.abs(bk) === 3 ? tipM : bm, 0, by, bz); seg.rotation.x = -bk * 0.12; }
    [-1, 1].forEach(function (sg) {            // recurved tips that flare away from the archer, like the reference bow
      var t1 = add(new THREE.BoxGeometry(0.045, 0.05, 0.26), tipM, 0, 0.0, sg * 0.88); t1.rotation.x = -sg * 0.55;
      var t2 = add(new THREE.BoxGeometry(0.035, 0.04, 0.2), tipM, 0, 0.12, sg * 1.04); t2.rotation.x = -sg * 1.0;
    });
    add(new THREE.BoxGeometry(0.07, 0.1, 0.12), metal, 0, 0.25, 0);
    add(new THREE.BoxGeometry(0.012, 0.012, 1.42), strg, 0, -0.05, 0);
    var nk = new THREE.Group(); nk.position.set(0, -0.05, 0);                                  // nocked arrow (only visible while drawing): shaft along local +y = forward
    var ash = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.3, 0.05), new THREE.MeshStandardMaterial({ color: 0xd9b77a, roughness: 0.6 })); ash.position.y = 0.55; nk.add(ash);
    var ahd = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.05), metal); ahd.position.y = 1.28; nk.add(ahd);
    var afl = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.2, 0.16), new THREE.MeshStandardMaterial({ color: 0xcc3333 })); afl.position.y = -0.05; nk.add(afl);
    if (gb) {                                  // blue plates mid-limb + glowing translucent orb at the grip (reference art)
      [-1, 1].forEach(function (sg) { add(new THREE.BoxGeometry(0.08, 0.1, 0.18), tipM, 0, 0.2, sg * 0.42); });
      var orb = add(new THREE.SphereGeometry(0.34, 14, 10), new THREE.MeshBasicMaterial({ color: 0x9fe4ff, transparent: true, opacity: 0.28, depthWrite: false }), 0, -0.02, 0);
      ash.material = new THREE.MeshStandardMaterial({ color: 0x1a1f28, emissive: 0x2f8fe0, emissiveIntensity: 0.6 });
    }
    holder.add(nk); nk.visible = false; c.nock = nk;
  } else if (kind === 'staff') {
    add(new THREE.BoxGeometry(0.06, 1.1, 0.06), wood, 0, 0.35, 0);
    add(new THREE.BoxGeometry(0.18, 0.18, 0.18), metal, 0, 0.98, 0);
  } else if (kind === 'spear') {
    add(new THREE.BoxGeometry(0.05, 1.2, 0.05), wood, 0, 0.4, 0);
    add(new THREE.BoxGeometry(0.1, 0.25, 0.04), metal, 0, 1.12, 0);
  } else {
    var L = kind === 'dagger' ? 0.32 : (kind === 'greatsword' ? 1.15 : 0.78);
    var W = kind === 'greatsword' ? 0.13 : (kind === 'dagger' ? 0.05 : 0.075);
    add(new THREE.BoxGeometry(0.06, 0.22, 0.06), wood, 0, 0, 0);
    if (wingGuard) {      // White Angel Sword: the cross-guard is a pair of feathered wings
      var gold = new THREE.MeshStandardMaterial(dark ? { color: 0x9a1230, metalness: 0.7, roughness: 0.3, emissive: 0x7a0a30, emissiveIntensity: 0.9 } : { color: 0xe8c45a, metalness: 0.7, roughness: 0.3, emissive: 0x7a5a10, emissiveIntensity: 0.7 });
      add(new THREE.BoxGeometry(0.1, 0.1, 0.07), gold, 0, 0.1, 0);
      [-1, 1].forEach(function (sx) { for (var wi = 0; wi < 4; wi++) { var wl = 0.34 - wi * 0.055, fg = new THREE.BoxGeometry(wl, 0.04, 0.02); fg.translate(wl / 2, 0, 0); var fm = new THREE.Mesh(fg, wi === 3 ? gold : metal); fm.position.set(sx * 0.05, 0.1, 0); fm.rotation.z = sx > 0 ? 0.55 - wi * 0.3 : Math.PI - (0.55 - wi * 0.3); holder.add(fm); } });
    } else add(new THREE.BoxGeometry(kind === 'greatsword' ? 0.3 : 0.22, 0.035, 0.06), metal, 0, 0.11, 0);
    add(new THREE.BoxGeometry(W, L, 0.018), metal, 0, 0.12 + L / 2, 0);
    add(new THREE.BoxGeometry(W * 0.6, 0.08, 0.018), metal, 0, 0.12 + L + 0.04, 0);
  }
}

/* floating name tag + hp bar sprite */
var VIP_TAG_COL = [null, '#4fc3ff', '#c36bff', '#ffd23f'];
function setTagVip(c, lv) { lv = lv | 0; if ((c.vipLv | 0) === lv) return; c.vipLv = lv; if (c.tag) c.tag.draw(); }
function makeTag(c, color, showBar) {
  var cv = document.createElement('canvas'); cv.width = 512; cv.height = 192;
  var ctx = cv.getContext('2d'); ctx.scale(2, 2);   // drawn in 256x64 units, 2x pixels for a sharp, bigger tag
  var tex = new THREE.CanvasTexture(cv);
  var spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true, depthWrite: false }));      // depth-tested: names hide behind walls, floors, obstacles
  spr.scale.set(4.2 / c.scale, 1.575 / c.scale, 1);   // name tags are 2x bigger (canvas is 256x96 units)
  spr.position.y = 2.6; spr.renderOrder = 999;
  c.g.add(spr);
  var lastFrac = showBar ? 1 : null;
  function draw(frac) {
    if (frac !== undefined) lastFrac = frac;
    var pl = color === '#ffffff';                      // players / heroes / bots get the new tag; mobs keep the simple one
    ctx.clearRect(0, 0, 256, 96); ctx.save(); ctx.translate(0, pl ? 25 : 0);      // players: extra room under the tag = gap between the head and the name plate
    ctx.textAlign = 'left'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.85)'; ctx.lineJoin = 'round';
    var col = c.tagWhite ? '#ffffff' : color; if (c.gwFoe || c.pkRed) col = '#ff3b3b';     // mobs that give no EXP anymore turn white
    var hasG = false;
    if (!pl) {
      var txt0 = (c.lvl ? 'Lv' + c.lvl + ' ' : '') + c.name, fs0 = 22, tw0;
      do { ctx.font = 'bold ' + fs0 + 'px sans-serif'; tw0 = ctx.measureText(txt0).width; fs0--; } while (tw0 > 248 && fs0 > 10);
      ctx.font = 'bold ' + (fs0 + 1) + 'px sans-serif'; tw0 = ctx.measureText(txt0).width; ctx.strokeText(txt0, 128 - tw0 / 2, 24); ctx.fillStyle = col; ctx.fillText(txt0, 128 - tw0 / 2, 24);
    } else {
      /* player tag:  [school crest] Playername     /     [guild emoji] Guildname   (no rank, no rebirth) */
      hasG = !!c.guildTxt; var FN = (typeof TAG_FONT !== 'undefined' ? TAG_FONT : 'sans-serif');
      var sch = (c.schoolId && typeof SCHOOLS !== 'undefined') ? SCHOOLS[c.schoolId] : null, ic = (sch && sch.img && sch.img.complete && sch.img.naturalWidth) ? sch.img : null;
      if (sch && !ic && !c._schRetry) { c._schRetry = 1; setTimeout(function () { c._schRetry = 0; try { draw(); } catch (e) {} }, 500); }
      var colW = sch ? 33 : (hasG ? 24 : 0), fs = 22, w1, w2 = 0, gtxt = hasG ? c.guildTxt : '';
      do { ctx.font = 'bold ' + fs + 'px ' + FN; w1 = ctx.measureText(c.name).width; w2 = hasG ? ctx.measureText(gtxt).width * 0.86 : 0; fs--; } while (colW + Math.max(w1, w2) > 236 && fs > 10);
      fs++; ctx.font = 'bold ' + fs + 'px ' + FN; w1 = ctx.measureText(c.name).width; var gfs = Math.round(fs * 0.86); ctx.font = 'bold ' + gfs + 'px ' + FN; w2 = hasG ? ctx.measureText(gtxt).width : 0;
      var bw = Math.min(246, 16 + colW + Math.max(w1, w2)), bx = 128 - bw / 2, by = 4, bh = hasG ? 60 : 36, vc = VIP_TAG_COL[c.vipLv | 0];
      if (!c.noPlate) {
        ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(bx, by, bw, bh, 5); else ctx.rect(bx, by, bw, bh); ctx.fill();
        if (vc) { ctx.lineWidth = 2.5; ctx.strokeStyle = vc; ctx.stroke(); }      // VIP border sits right on the plate edge (no gap)
        ctx.restore(); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.85)';
      }
      var lx = bx + 8, tx = lx + colW, yg = 27, yn = hasG ? 55 : 29;      // line 1 = guild (emoji + name), line 2 = school icon + player name
      if (sch && ic) ctx.drawImage(ic, lx, yn - 22, 28, 28);
      ctx.font = 'bold ' + fs + 'px ' + FN; ctx.strokeText(c.name, tx, yn); ctx.fillStyle = col; ctx.fillText(c.name, tx, yn);
      if (hasG) {
        ctx.font = '17px sans-serif'; ctx.fillStyle = '#ffffff'; ctx.fillText('\uD83C\uDFF0', lx + (colW - 22) / 2 + (sch ? 2 : 0), yg);      // guild emoji
        ctx.font = 'bold ' + gfs + 'px ' + FN; ctx.strokeText(gtxt, tx, yg); ctx.fillStyle = '#ffffff'; ctx.fillText(gtxt, tx, yg);
      }
    }
    frac = lastFrac;
    if (frac !== null && frac !== undefined && curMap && curMap.moba) {      // overhead HP bars only exist in the 5v5 map now
      var by0 = hasG ? 68 : 44; ctx.fillStyle = 'rgba(0,0,0,.75)'; ctx.fillRect(38, by0, 180, 14);
      ctx.fillStyle = frac > 0.5 ? '#46d246' : (frac > 0.25 ? '#e0c020' : '#e03030');
      ctx.fillRect(40, by0 + 2, Math.max(0, 176 * frac), 10);
    }
    c.tagBaseY = pl ? (hasG ? 3.64 : 3.24) : 2.337; spr.position.y = c.tagBaseY + (c.tagLift || 0);     // players: plate bottom ~0.4 higher than before; other tags keep their old height
    ctx.restore();
    tex.needsUpdate = true;
  }
  draw(showBar ? 1 : null);
  return { spr: spr, draw: draw };
}
function tagSetLift(c, lift) { c.tagLift = lift || 0; if (c.tag && c.tag.spr) c.tag.spr.position.y = (c.tagBaseY || 2.6) + c.tagLift; }      // mounted players: tag rides higher, always relative to the tag's own base height
function setTagSchool(c, id) { id = id || ''; if ((c.schoolId || '') === id) return; c.schoolId = id; if (c.tag) c.tag.draw(); }
function setTagTitle(c, rank, reb, col) {      // rank on the left, rebirth on the right of the name tag
  var rt = rank || '', rb = reb ? String(reb) : '', rc = col || '#ffffff';
  if (c.rankTxt === rt && c.rbTxt === rb && c.rankCol === rc) return;
  c.rankTxt = rt; c.rbTxt = rb; c.rankCol = rc; if (c.tag) c.tag.draw();
}

function newChar(look, name, lvl, tagColor, showBar, weapon) {
  var hm = makeHumanoid(look);
  var c = { g: hm.root, rig: hm.rig, mats: hm.mats, scale: look.scale, phase: Math.random() * 6, mv: 0, anim: null, flash: 0, hitT: 0, _fl: false, name: name, lvl: lvl };
  if (weapon) setWeapon(c, weapon.kind, weapon.color, weapon.glow);
  c.tag = makeTag(c, tagColor, showBar);
  scene.add(c.g);
  return c;
}

function slashPose(k) { // [armX, elbowX, torsoYaw, lean, lunge]
  if (k < 0.28) { var s = ease(k / 0.28); return [lerp(-0.2, -2.7, s), lerp(-0.9, -0.5, s), lerp(0, 0.55, s), lerp(0, -0.15, s), 0]; }
  if (k < 0.55) { var s2 = (k - 0.28) / 0.27, e = s2 * s2; return [lerp(-2.7, -0.35, e), lerp(-0.5, -0.2, e), lerp(0.55, -0.6, e), lerp(-0.15, 0.3, e), e]; }
  var s3 = ease((k - 0.55) / 0.45); return [lerp(-0.35, -0.2, s3), lerp(-0.2, -0.9, s3), lerp(-0.6, 0, s3), lerp(0.3, 0, s3), 1 - s3];
}

/* custom skill poses (Skill Animation Editor): keys = [[t 0..1, aR,eR,aL,eL,armRZ,armLZ,tw,lean,headX,yaw,lunge,bodyY,hipR,hipL,knR,knL], ...] */
function skPoseAt(keys, k) {
  var n = keys.length, i = 0; if (k <= keys[0][0]) return keys[0].slice(1); if (k >= keys[n - 1][0]) return keys[n - 1].slice(1);
  while (i < n - 2 && k > keys[i + 1][0]) i++;
  var a = keys[i], b = keys[i + 1], s = (k - a[0]) / Math.max(1e-6, b[0] - a[0]); s = s * s * (3 - 2 * s);
  var o = []; for (var j = 1; j < a.length; j++) o.push(a[j] + (b[j] - a[j]) * s); return o;
}
function startAnim(c, type, dur) { if (c === P.c && P.dance && type !== 'death') stopDance(); c.anim = { type: type, t: 0, dur: dur }; if (c === P.c && typeof PVP !== 'undefined' && PVP.on) pvpAnim(type, dur); }
/* death: drop (caller) -> kneel -> topple forward -> 1 s later a translucent ghost rises out of the body to heaven */
function startDeath(c, pos) {
  startAnim(c, 'death', 1.3); c.deathKnee = 0;
  if (typeof P !== 'undefined' && c === P.c) {        // your own body: removed when the cross rises, shown again as soon as you are alive
    schedule(1.35, function () { if (P.dead) { c.g.visible = false; c.deathHid = true; } });
    (function chk() { schedule(0.25, function () { if (P.dead) chk(); else if (c.deathHid) { c.g.visible = true; c.deathHid = false; } }); })();
  }
  var s = c.scale || 1, gx = pos.x, gz = pos.z, ry = c.g.rotation.y;
  schedule(1.0, function () {
    var g = new THREE.Group(), mats = [];
    function gm(w, h2, d, x, y, z, rz, col, op) { var m = new THREE.MeshBasicMaterial({ color: col || 0xdff1ff, transparent: true, opacity: op || 0.55, depthWrite: false }); mats.push([m, op || 0.55]); var b = new THREE.Mesh(new THREE.BoxGeometry(w, h2, d), m); b.position.set(x, y, z); if (rz) b.rotation.z = rz; g.add(b); return b; }
    gm(0.2, 1.5, 0.1, 0, 1.2, 0, 0, 0xfff1c2, 0.9);          // cross: upright beam
    gm(0.85, 0.2, 0.1, 0, 1.55, 0, 0, 0xfff1c2, 0.9);          // cross: arm
    gm(0.3, 1.7, 0.04, 0, 1.2, -0.02, 0, 0xffd77a, 0.35); gm(1.0, 0.34, 0.04, 0, 1.55, -0.02, 0, 0xffd77a, 0.35);   // soft golden edge
    g.scale.setScalar(s); g.rotation.y = ry; g.position.set(gx, 0.3, gz);
    var dur = 2.6;
    gfx(g, dur, function (k) {
      g.position.y = 0.3 + k * 5.5 * s * 0.8 + k * k * 3; g.position.x = gx + Math.sin(k * 6) * 0.15 * s; g.rotation.y = ry + Math.sin(k * 4) * 0.35;
      var f = k > 0.55 ? 1 - (k - 0.55) / 0.45 : 1;
      mats.forEach(function (m) { m[0].opacity = m[1] * f; });
    });
  });
}


/* ---- weapon on the back when not fighting / riding (player + AI players: c.sheath = true) ---- */
function setSheath(c, mode) {            // mode: 'hand' | 'back' | 'shoulder' (walk carry)
  if (c.sheathed === mode) return; c.sheathed = mode;
  var w = c.rig.wpn; if (w.parent) w.parent.remove(w);
  if (mode === 'back' && (c.wKind === 'bow' || c.wKind === 'godbow')) { c.rig.torso.add(w); w.position.set(0.05, 0.5, -0.3); w.rotation.set(Math.PI / 2, -0.6, -Math.PI / 2); w.scale.setScalar(1.0 * (c.wSize || 1)); }   // bow slung diagonally across the back like the sword, curve facing outward
  else if (mode === 'back') { c.rig.torso.add(w); w.position.set(0.28, 0.72, -0.3); w.rotation.set(0.05, 0, Math.PI - 0.55); w.scale.setScalar(0.72 * (c.wSize || 1)); }   // handle level with the helmet, blade points down across the back
  else if (mode === 'carry') { c.rig.armR.el.add(w); w.position.set(0, -0.26, 0); w.rotation.set(4.0, 0, 0.1); w.scale.setScalar(1 * (c.wSize || 1)); }   // walk: relaxed grip, blade trails pointing down/back (Ran Online style)
  else if ((c.wKind === 'bow' || c.wKind === 'godbow')) { c.rig.armL.el.add(w); w.position.set(0, -0.26, 0); w.scale.setScalar(1.3 * (c.wSize || 1)); }       // bow is held in the left hand
  else { c.rig.armR.el.add(w); w.position.set(0, -0.26, 0); w.rotation.set(1.9, c.wTw || 0, 0); w.scale.setScalar(1 * (c.wSize || 1)); }
}
function updateSheath(c, a, dt) {
  if (!c.sheath) return;
  if (a && (a.type === 'attack' || a.type === 'spin' || a.type === 'cast' || a.type === 'shoot')) c.drawT = 1.0; else c.drawT = Math.max(0, (c.drawT || 0) - dt);
  var busy = a && (a.type === 'attack' || a.type === 'spin' || a.type === 'cast' || a.type === 'shoot');
  setSheath(c, busy ? 'hand' : (c.carry || c.forceSheath || c.drawT <= 0) ? 'back' : 'hand');
}
var BOWTW = 0.8;      // torso twist (and body turn) of the archer stance
var RING_STYLE = { god: { em: 0x3a1a88, glow: 0x6a3cff, bolt: 0x8a52ff, ring: 0x08080f }, dark: { em: 0x5a0620, glow: 0xb0103a, bolt: 0xff2a55, ring: 0x050507 } };
function ringFxUpdate(r, t) {      // dark-lightning rings (god / dark) and neon rings + neon necklace (gm)
  [r.ringL, r.ringR].forEach(function (R, k) {
    if (!R || !R.g.visible) return;
    if (R.style === 'gm') {        // neon ring: bright colour-cycling circle, no lightning
      var hue = (t * 0.35 + k * 0.5) % 1; R.ringM.color.setHex(0x050510); R.ringM.emissive.setHSL(hue, 1, 0.55); R.ringM.emissiveIntensity = GLOW_K * (1.8);
      R.glow.color.setHSL(hue, 1, 0.55); R.glow.opacity = 0.5 + 0.2 * Math.sin(t * 5 + k); R.bolts.forEach(function (b) { b.visible = false; });
      return;
    }
    var S = RING_STYLE[R.style] || RING_STYLE.god;
    R.ringM.color.setHex(S.ring); R.ringM.emissive.setHex(S.em); R.ringM.emissiveIntensity = GLOW_K * (1.3); R.glow.color.setHex(S.glow); R.boltM.color.setHex(S.bolt);
    R.glow.opacity = 0.28 + 0.14 * Math.sin(t * 6 + k * 2);
    R.bolts.forEach(function (b, i) {
      var st = Math.floor(t * 14 + i * 3 + k * 7), q = function (n) { var x = Math.sin(st * 12.9898 + i * 78.233 + n * 37.7 + k * 5.1) * 43758.5453; return x - Math.floor(x); };
      var a = q(1) * 6.2832, rad = 0.16 + q(2) * 0.07;
      b.visible = q(3) > 0.22; b.position.set(Math.cos(a) * rad, (q(4) - 0.5) * 0.2, Math.sin(a) * rad); b.rotation.set((q(5) - 0.5) * 1.4, -a, (q(6) - 0.5) * 1.6); b.scale.y = 0.5 + q(7) * 1.4;
    });
  });
  var nu = r.necklaceG && r.necklaceG.userData;
  if (nu && nu.gm.visible) { var h2 = (t * 0.35) % 1; nu.gmC.emissive.setHSL(h2, 1, 0.5); nu.gmP.emissive.setHSL((h2 + 0.5) % 1, 1, 0.55); }
}
/* ---------- dances (Dance button): pose overrides while standing still; cancelled by moving / attacking / skills ---------- */
var DANCES = [
  { id: 'wave', name: 'Wave', e: '👋' }, { id: 'hiphop', name: 'Hip Hop', e: '🕺' }, { id: 'twirl', name: 'Twirl', e: '🌀' },
  { id: 'robot', name: 'Robot', e: '🤖' }, { id: 'disco', name: 'Disco', e: '🪩' }, { id: 'party', name: 'Party Jump', e: '🎉' },
  { id: 'gangnam', name: 'Gangnam Style', e: '🐴' }, { id: 'floss', name: 'Floss', e: '🧼' }, { id: 'chicken', name: 'Chicken', e: '🐔' },
  { id: 'headbang', name: 'Headbang', e: '🤘' }, { id: 'kick', name: 'Can-Can', e: '💃' }, { id: 'flex', name: 'Flex', e: '💪' }, { id: 'sway', name: 'Sway', e: '🎶' }
];
function danceFx(id, t) {
  var D = { aR: null, eR: null, aL: null, eL: null, armRZ: 0, armLZ: 0, tw: 0, lean: 0, yaw: 0, bY: 0, hipY: 0, hipX: 0, legs: null, headX: 0, headY: 0 }, s = Math.sin, b = t * 6.5;
  if (id === 'wave') {
    D.aR = -2.9 + s(b) * 0.25; D.eR = -0.3; D.armRZ = 0.5 + s(b * 1.5) * 0.4; D.aL = -2.9 - s(b) * 0.25; D.eL = -0.3; D.armLZ = -0.5 - s(b * 1.5) * 0.4;
    D.tw = s(t * 3.2) * 0.25; D.hipX = s(t * 3.2) * 0.06; D.legs = [s(t * 3.2) * 0.2, -s(t * 3.2) * 0.2, 0.1, 0.1];
  } else if (id === 'hiphop') {
    var bn = Math.abs(s(b)); D.bY = -0.16 * bn; D.aR = -1.2 + s(b) * 0.7; D.eR = -1.4; D.aL = -1.2 - s(b) * 0.7; D.eL = -1.4; D.tw = s(b * 0.5) * 0.4; D.lean = 0.15 + bn * 0.1; D.headX = bn * 0.2;
    D.legs = [-0.35 - bn * 0.3, -0.35 - bn * 0.3, 0.7 * bn + 0.3, 0.7 * bn + 0.3];
  } else if (id === 'twirl') {
    D.yaw = t * 4.5; D.aR = 0; D.aL = 0; D.eR = -0.15; D.eL = -0.15; D.armRZ = 1.45; D.armLZ = -1.45; D.legs = [0, 0, 0.05, 0.05]; D.hipX = 0;
  } else if (id === 'robot') {
    var q = Math.floor(t * 3.2), ph = q % 4;
    D.aR = ph === 0 || ph === 1 ? -1.57 : -0.1; D.eR = ph === 0 || ph === 1 ? -1.57 : -0.1; D.aL = ph === 2 || ph === 3 ? -1.57 : -0.1; D.eL = ph === 2 || ph === 3 ? -1.57 : -0.1;
    D.tw = (ph % 2 ? 0.35 : -0.35); D.headY = (ph < 2 ? 0.5 : -0.5); D.legs = [ph === 1 ? -0.3 : 0, ph === 3 ? -0.3 : 0, 0, 0];
  } else if (id === 'disco') {
    D.aR = -2.9; D.eR = -0.1; D.armRZ = -0.55 + s(b * 0.5) * 0.15; D.aL = 0.1; D.eL = -1.7; D.armLZ = -0.3; D.tw = s(b * 0.5) * 0.3; D.hipX = s(b * 0.5) * 0.1; D.bY = -0.04 * Math.abs(s(b * 0.5));
    D.legs = [s(b * 0.5) * 0.35, -s(b * 0.5) * 0.35, 0.1, 0.1];
  } else if (id === 'gangnam') {   // invisible-horse gallop with reins, then the lasso over the head
    var g7 = t * 7.5, gb = Math.abs(s(g7)), lasso = Math.floor(t / 2.4) % 2 === 1;
    D.bY = -0.12 - 0.07 * gb; D.lean = 0.12; D.tw = s(g7) * 0.12; D.headX = 0.05;
    D.legs = [-0.55 + s(g7) * 0.4, -0.55 - s(g7) * 0.4, 0.8 + s(g7) * 0.3, 0.8 - s(g7) * 0.3]; D.hipX = s(g7) * 0.05;
    if (lasso) { D.aR = -2.9; D.eR = -0.3; D.armRZ = 0.2 + Math.sin(t * 12) * 0.5; D.aL = -0.4; D.eL = -1.4; D.armLZ = -0.2; }
    else { D.aR = -1.25 + s(g7) * 0.25; D.eR = -0.6; D.armRZ = -0.25; D.aL = -1.25 - s(g7) * 0.25; D.eL = -0.6; D.armLZ = 0.25; }
  } else if (id === 'floss') {
    var fw = s(b * 1.1); D.aR = 0.5; D.eR = -0.05; D.aL = 0.5; D.eL = -0.05; D.armRZ = 0.25 + 0.9 * fw; D.armLZ = 0.25 + 0.9 * fw; D.tw = -fw * 0.45; D.hipX = -fw * 0.1; D.bY = -0.05;
    D.legs = [-0.15 - fw * 0.15, -0.15 + fw * 0.15, 0.3, 0.3];
  } else if (id === 'chicken') {
    var cf = s(b * 1.6); D.aR = -0.1; D.eR = -2.1; D.armRZ = 0.9 + cf * 0.5; D.aL = -0.1; D.eL = -2.1; D.armLZ = -0.9 - cf * 0.5; D.bY = -0.12 - 0.05 * Math.abs(s(b * 0.8)); D.headY = s(b * 0.8) * 0.4; D.headX = 0.15;
    D.legs = [-0.5, -0.5, 0.9, 0.9];
  } else if (id === 'headbang') {
    var hb = s(b * 1.2); D.lean = 0.35 + hb * 0.15; D.headX = 0.5 + hb * 0.5; D.aR = -2.9 + hb * 0.25; D.eR = -0.2; D.armRZ = 0.2; D.aL = -0.5; D.eL = -1.5; D.armLZ = -0.3; D.bY = -0.1 - 0.04 * hb;
    D.legs = [-0.35, -0.35, 0.6, 0.6]; D.hipX = hb * 0.03;
  } else if (id === 'kick') {
    var kc = s(b * 0.9); D.aR = -0.2; D.eR = -2.0; D.armRZ = 0.8; D.aL = -0.2; D.eL = -2.0; D.armLZ = -0.8; D.tw = kc * 0.15; D.bY = -0.03;
    D.legs = [-Math.max(0, kc) * 1.3, -Math.max(0, -kc) * 1.3, Math.max(0, kc) * 0.2, Math.max(0, -kc) * 0.2];
  } else if (id === 'flex') {
    var fp = 0.5 + 0.5 * s(b * 0.8); D.aR = 0; D.eR = -2.3; D.armRZ = 1.35; D.aL = 0; D.eL = -2.3; D.armLZ = -1.35; D.lean = -0.05 + fp * 0.1; D.bY = -0.05 * fp; D.headX = -0.1;
    D.legs = [-0.2, -0.2, 0.25 + fp * 0.2, 0.25 + fp * 0.2];
  } else if (id === 'sway') {
    var sy = s(t * 2.4); D.aR = -0.3 + sy * 0.3; D.eR = -0.6; D.armRZ = 0.5 + sy * 0.3; D.aL = -0.3 - sy * 0.3; D.eL = -0.6; D.armLZ = -0.5 + sy * 0.3; D.tw = sy * 0.3; D.hipX = sy * 0.08; D.headY = sy * 0.3;
    D.legs = [sy * 0.22, -sy * 0.22, 0.08, 0.08];
  } else {   // party jump
    var jp = Math.abs(s(b * 0.75)); D.bY = jp * 0.35; D.aR = -2.6 + jp * 1.2; D.aL = -2.6 + jp * 1.2; D.eR = -0.25; D.eL = -0.25; D.armRZ = 0.3 + jp * 0.9; D.armLZ = -0.3 - jp * 0.9;
    D.legs = [-0.3 * (1 - jp), -0.3 * (1 - jp), 0.5 * (1 - jp), 0.5 * (1 - jp)];
  }
  return D;
}
function animateChar(c, dt, spd) {
  if (c.croc) animCroc(c, dt, spd);
  if (c.box) animBox(c, dt, spd);
  if (c.dragon) animDragon(c, dt, spd);
  if (c.creator) animCreator(c, dt, spd);
  if (c.beast) animBeast(c, dt, spd);
  var r = c.rig, t = performance.now() / 1000;
  if (c.demo) spd = c.demo.spd;      // Skill Animation Editor: preview walking / running in place
  if (c.demo) c.mv = clamp(spd / 4.2, 0, 1.3);
  c.mv = lerp(c.mv, clamp(spd / 4.2, 0, 1.3), Math.min(1, dt * 12));
  c.phase += dt * spd * (c.carry ? 3.0 : 1.9) / Math.sqrt(c.scale);
  if (c.demo && c.demo.phase != null) c.phase = c.demo.phase;
  var mv = c.mv, sw = Math.sin(c.phase), co = Math.cos(c.phase);
  var aR = -0.2 + sw * 0.25 * mv, eR = -0.9 - 0.15 * mv;
  var aL = -sw * 0.55 * mv, eL = -0.25 - 0.25 * mv * (sw > 0 ? 1 : 0.3);
  var tw = sw * 0.1 * mv, lean = 0.26 * mv, lunge = 0, bodyYaw = 0, bodyRX = 0, bodyY = 0, armLZ = 0, armRZ = 0, headX = 0;
  var a = c.anim, shoot = false, CL = null;
  if (a) {
    if (!a.hold) a.t += dt;
    var k = Math.min(1, a.t / a.dur);
    if (a.keys) { CL = skPoseAt(a.keys, k); aR = CL[0]; eR = CL[1]; aL = CL[2]; eL = CL[3]; armRZ = CL[4]; armLZ = CL[5]; tw = CL[6]; lean = CL[7]; headX = CL[8]; bodyYaw = CL[9]; lunge = CL[10]; bodyY = CL[11]; if (a.type === 'shoot') shoot = true; }
    else if (a.type === 'attack') {
      var p = slashPose(k); aR = p[0]; eR = p[1]; tw = p[2]; lean = p[3]; lunge = p[4]; aL = lerp(aL, -0.5, 0.7);
    } else if (a.type === 'shoot') {            // archer pose: wide bent-knee stance, left arm straight at the target holding the bow, right hand draws the string to the cheek
      var dr = k < 0.5 ? ease(k / 0.5) : 1 - ((k - 0.5) / 0.5) * 0.4;
      aL = -1.45; eL = -0.05; armLZ = -0.05; aR = -1.4; eR = lerp(-0.25, -2.55, dr); armRZ = 0.5 * dr; tw = -BOWTW; lean = 0.02; headX = 0; shoot = true;
    } else if (a.type === 'spin') {
      bodyYaw = k * TAU; aR = -1.4; eR = -0.2; aL = -1.4; eL = -0.2; armRZ = 0.6; armLZ = -0.6; lean = 0.15;
    } else if (a.type === 'cast') {
      var s = Math.sin(Math.min(1, k * 1.2) * Math.PI);
      aR = -2.5 * s - 0.2 * (1 - s); aL = -2.5 * s; eR = -0.5; eL = -0.4; headX = -0.3 * s; lean = -0.1 * s;
    } else if (a.type === 'death') {
      var kk = Math.min(1, a.t / 1.3), kneel = ease(Math.min(1, kk / 0.4)), fall = ease(Math.max(0, (kk - 0.35) / 0.65));   // 1) knees bend  2) slowly topple forward
      bodyRX = fall * Math.PI / 2 * 0.97; bodyY = fall * 0.12; aR = -0.3 + fall * 0.5; aL = 0.4 - fall * 0.5; eR = -0.2; eL = -0.3; tw = 0; lean = 0.15 * kneel;
      c.deathKnee = kneel * (1 - fall * 0.35);
    }
    if (a.type !== 'death' && !a.hold && a.t >= a.dur) c.anim = null;
  }
  var MV = null, mvW = 0;      // custom walking / running cycle (Skill Animation Editor) for the player
  if (c === P.c && !a && mv > 0.06 && typeof SKILL_ANIMS !== 'undefined') {
    var ma = SKILL_ANIMS[mv > 0.9 ? 'mv_run' : 'mv_walk'];
    if (ma && ma.keys && ma.keys.length > 1) {
      MV = skPoseAt(ma.keys, (((c.phase * (ma.rate || 1) / TAU) % 1) + 1) % 1); mvW = Math.min(1, mv * 1.6);
      aR = lerp(aR, MV[0], mvW); eR = lerp(eR, MV[1], mvW); aL = lerp(aL, MV[2], mvW); eL = lerp(eL, MV[3], mvW); armRZ = lerp(armRZ, MV[4], mvW); armLZ = lerp(armLZ, MV[5], mvW);
      tw = lerp(tw, MV[6], mvW); lean = lerp(lean, MV[7], mvW); headX = lerp(headX, MV[8], mvW); bodyYaw = lerp(bodyYaw, MV[9], mvW); lunge = lerp(lunge, MV[10], mvW); bodyY = lerp(bodyY, MV[11], mvW);
    }
  }
  var IDL = null, idw = 0;      // custom standing pose (Skill Animation Editor: Standing) while the player is not moving
  if (c === P.c && !a && mv < 0.08 && typeof SKILL_ANIMS !== 'undefined') {
    var ia = SKILL_ANIMS.mv_idle;
    if (ia && ia.keys && ia.keys.length > 1) {
      var ip = (c.demo && c.demo.phase != null) ? (((c.demo.phase * (ia.rate || 1) / TAU) % 1) + 1) % 1 : (((t * (ia.rate || 1) / 3) % 1) + 1) % 1;
      IDL = skPoseAt(ia.keys, ip); c.idW = Math.min(1, (c.idW || 0) + dt * 4); idw = c.idW * (1 - Math.min(1, mv / 0.08));
      aR = lerp(aR, IDL[0], idw); eR = lerp(eR, IDL[1], idw); aL = lerp(aL, IDL[2], idw); eL = lerp(eL, IDL[3], idw); armRZ = lerp(armRZ, IDL[4], idw); armLZ = lerp(armLZ, IDL[5], idw);
      tw = lerp(tw, IDL[6], idw); lean = lerp(lean, IDL[7], idw); headX = lerp(headX, IDL[8], idw); bodyYaw = lerp(bodyYaw, IDL[9], idw); lunge = lerp(lunge, IDL[10], idw); bodyY = lerp(bodyY, IDL[11], idw);
    } else c.idW = 0;
  } else if (c === P.c) c.idW = 0;
  updateSheath(c, a, dt);
  if (c.hitT > 0) { c.hitT -= dt; lean -= c.hitT * 1.2; }
  var carry = !!c.carry && !a && mv > 0.05, kneeB = 0, hipK = 1;
  if (carry) {      // shoulder-carry jog: right arm up/back holding the sword on the shoulder, left arm swings, forward lean, bent knees, head down
    lean = 0.1; tw = sw * 0.1 * mv; kneeB = 0.12; hipK = 1.1; headX = 0.04;      // walk: relaxed natural arm swing, small forward lean (run leans more); sword stays on the back
  }

  var DN = (c.dance && !a && mv < 0.15 && !c.carry) ? danceFx(c.dance, t) : null;
  if (DN) {
    if (DN.aR !== null) { aR = DN.aR; eR = DN.eR; aL = DN.aL; eL = DN.eL; } armRZ = DN.armRZ; armLZ = DN.armLZ; tw = DN.tw; lean = DN.lean; bodyYaw = DN.yaw; bodyY = DN.bY; headX = DN.headX;
  }
  r.legR.hp.rotation.x = -sw * 0.75 * hipK * mv; r.legL.hp.rotation.x = sw * 0.75 * hipK * mv;
  r.legR.kn.rotation.x = kneeB + Math.max(0, co) * 0.95 * mv; r.legL.kn.rotation.x = kneeB + Math.max(0, -co) * 0.95 * mv;
  if (IDL && idw > 0) { r.legR.hp.rotation.x += IDL[12] * idw; r.legL.hp.rotation.x += IDL[13] * idw; r.legR.kn.rotation.x += (IDL[14] - 0.1) * idw; r.legL.kn.rotation.x += (IDL[15] - 0.1) * idw; }
  r.armR.sh.rotation.x = aR; r.armR.el.rotation.x = eR; r.armR.sh.rotation.z = 0.08 + armRZ;
  r.armL.sh.rotation.x = aL; r.armL.el.rotation.x = eL; r.armL.sh.rotation.z = -0.08 + armLZ;
  r.torso.rotation.y = tw; r.torso.rotation.x = lean;
  r.head.rotation.y = shoot ? 0 : (DN && DN.headY ? DN.headY : -tw * 0.5); r.head.rotation.x = headX - lean * 0.5;
  r.torso.scale.y = 1 + Math.sin(t * 2 + c.phase * 0.0) * 0.012;
  if (shoot) { r.legR.hp.rotation.x = r.legL.hp.rotation.x = 0; r.legR.kn.rotation.x = r.legL.kn.rotation.x = 0; kneeB = 0; co = 0; }   // legs and feet stay planted while shooting
  r.legR.hp.rotation.z = 0; r.legL.hp.rotation.z = 0;
  if ((c.wKind === 'bow' || c.wKind === 'godbow') && c.rig.wpn.parent === r.armL.el) c.rig.wpn.rotation.set(Math.PI / 2 - (aL + eL), 0, 0);   // keep the bow upright whatever the arm does
  if (c.nock) c.nock.visible = !!(a && a.type === 'shoot' && a.t / a.dur < 0.5);
  if (DN && DN.legs) { r.legR.hp.rotation.x = DN.legs[0]; r.legL.hp.rotation.x = DN.legs[1]; r.legR.kn.rotation.x = DN.legs[2]; r.legL.kn.rotation.x = DN.legs[3]; }
  if (MV) { r.legR.hp.rotation.x = lerp(r.legR.hp.rotation.x, MV[12], mvW); r.legL.hp.rotation.x = lerp(r.legL.hp.rotation.x, MV[13], mvW); r.legR.kn.rotation.x = lerp(r.legR.kn.rotation.x, MV[14], mvW); r.legL.kn.rotation.x = lerp(r.legL.kn.rotation.x, MV[15], mvW); }
  if (CL) { r.legR.hp.rotation.x = CL[12]; r.legL.hp.rotation.x = CL[13]; r.legR.kn.rotation.x = CL[14]; r.legL.kn.rotation.x = CL[15]; }
  r.hips.position.y = 0.97 - kneeB * 0.12 + Math.abs(co) * 0.035 * mv;
  if (a && a.type === 'death') { var dk = c.deathKnee || 0; r.legR.hp.rotation.x = r.legL.hp.rotation.x = -1.0 * dk; r.legR.kn.rotation.x = r.legL.kn.rotation.x = 1.7 * dk; r.hips.position.y = 0.97 - 0.4 * dk; }
    r.body.rotation.y = bodyYaw; r.body.rotation.x = bodyRX; r.body.position.y = bodyY; r.body.position.z = lunge * 0.3;
  /* swimming: when the water reaches the neck (deep lake / sea) the hero lies flat on the surface and does a front crawl */
  var inDeep = !!(TERR.on && TERR.water && c.g && c.g.position.y < TERR.wl - 1.3 && !(a && a.type === 'death') && !c.demo && !c.sit);
  c.swW = lerp(c.swW || 0, inDeep ? 1 : 0, Math.min(1, dt * 6));
  if (c.swW > 0.01) {
    var sw1 = c.swW, sph = t * (4 + 4 * mv), sk = Math.sin(sph), sc2 = Math.cos(sph), sk2 = 0.5 + 0.5 * mv;
    r.body.rotation.x = lerp(bodyRX, 1.3, sw1); r.body.position.y = lerp(bodyY, 0.95, sw1) + Math.sin(t * 2.2) * 0.04 * sw1; r.body.position.z = lerp(lunge * 0.3, 0.15, sw1);
    r.armR.sh.rotation.x = lerp(aR, -2.4 + sk * 1.1 * sk2, sw1); r.armL.sh.rotation.x = lerp(aL, -2.4 - sk * 1.1 * sk2, sw1);
    r.armR.el.rotation.x = lerp(eR, -0.25 - Math.max(0, sc2) * 0.6, sw1); r.armL.el.rotation.x = lerp(eL, -0.25 - Math.max(0, -sc2) * 0.6, sw1);
    r.armR.sh.rotation.z = lerp(0.08 + armRZ, 0.12, sw1); r.armL.sh.rotation.z = lerp(-0.08 + armLZ, -0.12, sw1);
    r.legR.hp.rotation.x = lerp(r.legR.hp.rotation.x, Math.sin(sph * 1.8) * 0.4, sw1); r.legL.hp.rotation.x = lerp(r.legL.hp.rotation.x, -Math.sin(sph * 1.8) * 0.4, sw1);
    r.legR.kn.rotation.x = lerp(r.legR.kn.rotation.x, 0.15 + Math.max(0, -Math.sin(sph * 1.8)) * 0.3, sw1); r.legL.kn.rotation.x = lerp(r.legL.kn.rotation.x, 0.15 + Math.max(0, Math.sin(sph * 1.8)) * 0.3, sw1);
    r.torso.rotation.x = lerp(r.torso.rotation.x, 0, sw1); r.torso.rotation.y = lerp(r.torso.rotation.y, sk * 0.18, sw1);
    r.head.rotation.x = lerp(r.head.rotation.x, -1.15, sw1); r.head.rotation.y = lerp(r.head.rotation.y, 0, sw1);
  }
  if (r.cape) r.cape.rotation.x = 0.08 + mv * 0.5 + Math.sin(t * 3 + c.phase) * 0.05;
  if (r.wings && r.wings.length && (r.wingsG.visible || r.wingsG2.visible || r.wingsG3.visible || (r.wingsG4 && r.wingsG4.visible) || (r.wingsG5 && r.wingsG5.visible) || (r.wingsG6 && r.wingsG6.visible))) {
    var wa0 = c.wingAnim || { spd: 1, amp: 1 }, flap = Math.sin(t * (4 + mv * 5) * wa0.spd) * (0.1 + mv * 0.14) * wa0.amp;
    for (var wi = 0; wi < r.wings.length; wi++) { var w = r.wings[wi]; w.g.rotation.y = w.sx * (0.7 - flap); w.g.rotation.z = flap * 0.5 * w.sx * -1; }
  }

  if (c.itemWings && c.itemWings.length) { var wa = c.wingAnim || { spd: 1, amp: 1 }, fp = Math.sin(t * (4 + mv * 5) * wa.spd) * (0.1 + mv * 0.14) * wa.amp * 3; var wst = wa.st || 'flap', fl2 = Math.sin(t * (14 + mv * 8) * wa.spd) * 0.12 * wa.amp; c.itemWings.forEach(function (w) { if (wst === 'sweep') { w.o.rotation.z = 0; w.o.rotation.y = -w.sx * fp * 1.4; } else if (wst === 'flutter') { w.o.rotation.z = w.sx * fl2; w.o.rotation.y = 0; } else if (wst === 'open') { w.o.rotation.z = 0; w.o.rotation.y = 0; } else if (wst === 'folded') { w.o.rotation.z = w.sx * 0.9; w.o.rotation.y = w.sx * 0.5; } else { w.o.rotation.z = w.sx * fp; w.o.rotation.y = -w.sx * fp * 0.5; } }); }
  if (c.itemWingG && c.itemWingG.length && c.wingAnim && c.wingAnim.bob) { var wb = 0.42 + Math.sin(t * 2.2) * c.wingAnim.bob; c.itemWingG.forEach(function (g) { g.position.y = wb; }); }
  var fl = c.flash > 0;
  if (fl) c.flash -= dt;
  if (fl !== c._fl) {
    c._fl = fl;
    for (var i = 0; i < c.mats.length; i++) {
      var m = c.mats[i];
      m.emissive.setHex(fl ? 0xff2a1a : (m.userData.em || 0));
      m.emissiveIntensity = GLOW_K * (fl ? 0.9 : (m.userData.emi || 1));
    }
  }
}

function faceTo(c, x, z, dt, rate) {
  var dx = x - c.g.position.x, dz = z - c.g.position.z;
  if (dx * dx + dz * dz < 1e-6) return;
  var ang = Math.atan2(dx, dz);
  c.g.rotation.y = rate ? turnToward(c.g.rotation.y, ang, 1 - Math.exp(-rate * dt)) : ang;
}

/* free GPU resources of a character (used when changing maps) */
function disposeChar(c) {
  scene.remove(c.g);
  c.g.traverse(function (o) {
    if (o.geometry) o.geometry.dispose();
    if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); }
  });
}

/* ---------- player / NPC / bots / enemies ---------- */
function wItem() { return ITEMS[P.equip.weapon] || ITEMS.weapon0; }
var playerChar = newChar({ hairStyles: true, scale: 1, skin: 0xf0c8a0, shirt: 0x2f6fd0, pants: 0x353a48, hair: 0x2a1a10, pads: true, padColor: 0x8a97a6, boots: 0x3a2a1a, gear: true }, P.name, 1, '#ffffff', false, { kind: 'sword', color: 0x9b7653 });
playerChar.sheath = true; playerChar.tag.spr.visible = true;
P.c = playerChar; P.pos = playerChar.g.position;

function applyLook(rig, lo) {   // apply P.look (sex, hair style, colors) to a model (default: the player); lo = preview-only overrides
  var r = rig || P.c.rig, L = lo ? Object.assign({}, P.look, lo) : P.look;
  if (r.faceSets) { var fi = clamp(L.face | 0, 0, r.faceSets.length - 1); r.faceSets.forEach(function (arr, i) { arr.forEach(function (m) { m.visible = i === fi; }); }); }
  if (r.hairMat) r.hairMat.color.setHex(L.hair);
  var skn = L.skin || 0xf0c8a0;      // everyone is male and starts in underwear: bare skin, no dress / pants colour, no skirt
  r.pantsMat.color.setHex(skn);
  if (r.skirt) r.skirt.visible = false;
  r.shirtMats.forEach(function (m) { m.color.setHex(skn); });
  r.torso.scale.x = 1; r.hips.scale.x = 1;
  if (r.hairStyles) {
    var st = clamp(L.style | 0, 0, r.hairStyles.length - 1);
    r.hairStyles.forEach(function (arr) { arr.forEach(function (m) { m.visible = false; }); });
    r.hairMeshes = r.hairStyles[st]; r.hairMeshes.forEach(function (m) { m.visible = true; });
  }
}
var SCH_FLAG = {};
function schoolFlagTex(id) {              // School Flag Wings: banner in the school colour with the school icon in the middle
  if (SCH_FLAG[id]) return SCH_FLAG[id]; var sch = typeof SCHOOLS !== 'undefined' && SCHOOLS[id]; if (!sch) return null;
  var cv = document.createElement('canvas'), cx, tex; cv.width = 128; cv.height = 160; cx = cv.getContext('2d'); tex = new THREE.CanvasTexture(cv);
  function paint() {
    var hx = '#' + ('000000' + sch.hex.toString(16)).slice(-6); cx.fillStyle = hx; cx.fillRect(0, 0, 128, 160); cx.strokeStyle = 'rgba(0,0,0,.45)'; cx.lineWidth = 8; cx.strokeRect(4, 4, 120, 152); cx.strokeStyle = '#ffd54f'; cx.lineWidth = 3; cx.strokeRect(11, 11, 106, 138);
    try { if (sch.img && sch.img.complete && sch.img.naturalWidth) cx.drawImage(sch.img, 14, 30, 100, 100); } catch (e) {} tex.needsUpdate = true;
  }
  paint(); if (sch.img && !(sch.img.complete && sch.img.naturalWidth)) sch.img.addEventListener('load', paint);
  return SCH_FLAG[id] = tex;
}
var SCH_EMB = {};
function schoolEmblemTex(id) {            // chest emblem texture for the School Uniform armor (drawn from the school icon once it has loaded)
  if (SCH_EMB[id]) return SCH_EMB[id]; var sch = typeof SCHOOLS !== 'undefined' && SCHOOLS[id]; if (!sch) return null;
  var cv = document.createElement('canvas'), cx, tex; cv.width = cv.height = 128; cx = cv.getContext('2d'); tex = new THREE.CanvasTexture(cv);
  function paint() { cx.clearRect(0, 0, 128, 128); try { cx.drawImage(sch.img, 0, 0, 128, 128); } catch (e) {} tex.needsUpdate = true; }
  if (sch.img && sch.img.complete && sch.img.naturalWidth) paint(); else if (sch.img) sch.img.addEventListener('load', paint);
  return SCH_EMB[id] = tex;
}
function applyEquipVisuals(tc, ov) {   // tc: optional preview character; ov: costume overrides {slot: id} (preview only)
  var pc = tc || P.c, CW = Object.assign({}, P.costumeWorn || {}, ov || {}); pc.cwEff = CW;
  applyLook(pc.rig, (typeof pvw !== 'undefined' && pvw && pc === pvw.c) ? pvLook : null);
  var r = pc.rig, w = CW.weapon ? COSTUME_DEFS[CW.weapon] : wItem();
  setWeapon(pc, w.kind, w.color, w.glow, w.wingGuard, w.dark);   // a worn costume replaces (hides) the gear visual of its slot
  function vis(slot) { return CW[slot] ? COSTUME_DEFS[CW[slot]] : ITEMS[P.equip[slot]]; }
  var a = vis('armor'), p = vis('pants'), g = vis('gloves'), hm = vis('helmet'), wg = vis('wings');
  var crown = !!(hm && hm.model === 'crown'); if (crown) hm = null;
  var ssj = !!(hm && hm.model === 'ssj3'); if (ssj) hm = null;
  var mask = !!(hm && hm.model === 'mask'); if (mask) hm = null;
  var hcw = (hm && /^hm[1-5]$/.test(hm.model || '')) ? +hm.model.charAt(2) - 1 : -1; if (hcw >= 0) hm = null;
  if (r.hmodels) r.hmodels.forEach(function (g, i) { g.visible = i === hcw; });
  var sw = !!(wg && wg.model === 'ssjwings'); if (sw) wg = null;
  var wsch = wg && wg.school, cwi = (wg && /^cw[1-6]$/.test(wg.model || '')) ? +wg.model.charAt(2) - 1 : -1; if (cwi >= 0) wg = null;
  if (cwi === 5 && r.cwings && r.cwings[5] && wsch) { var fmt = schoolFlagTex(wsch), fmm = r.cwings[5].userData.flagMat; if (fmt && fmm.map !== fmt) { fmm.map = fmt; fmm.needsUpdate = true; } }
  if (r.cwings) r.cwings.forEach(function (g, i) { g.visible = i === cwi; });
  if (r.maskG) { r.maskG.visible = mask; r.ssjWings.visible = sw; }
  if (r.crownG) r.crownG.visible = crown;
  if (r.ssjG) { r.ssjG.visible = ssj; r.aura.visible = false; }
  if (r.groundAura) { var ai = ITEMS[P.equip.aura]; r.groundAura.userData.want = !!(ai && ai.aura); r.groundAura.visible = r.groundAura.userData.want && !lowFx(); if (ai && ai.aura) { r.groundAura.userData.mats.forEach(function (m) { m.color.setHex(ai.color); }); auraSetStyle(r.groundAura, ai.astyle || ''); } }
  if (r.necklaceG) {   // jewelry visuals (items without a jw style, e.g. Starter jewelry, show nothing)
    var jn = ITEMS[P.equip.necklace], jl = ITEMS[P.equip.ringL], jr = ITEMS[P.equip.ringR], nu = r.necklaceG.userData, jwN = jn && jn.jw || '';
    r.necklaceG.visible = false; nu.god.visible = jwN === 'god'; nu.dark.visible = jwN === 'dark'; nu.gm.visible = jwN === 'gm';
    r.ringL.style = jl && jl.jw || ''; r.ringR.style = jr && jr.jw || ''; r.ringL.g.visible = false; r.ringR.g.visible = false;
  }
  var gzA = !!(a && a.model === 'godzilla'), gzP = !!(p && p.model === 'godzilla'), gzG = !!(g && g.model === 'godzilla'), gzW = !!(wg && wg.model === 'godzilla');
  r.armor.visible = !!a; if (a) r.armorMat.color.setHex(gzA ? 0x141414 : a.color);
  if (r.schoolEmb) { var emT = a && a.school ? schoolEmblemTex(a.school) : null; r.schoolEmb.visible = !!emT; if (emT && r.schoolEmb.material.map !== emT) { r.schoolEmb.material.map = emT; r.schoolEmb.material.needsUpdate = true; } }
  r.gzArmorMeshes.forEach(function (m) { m.visible = gzA; }); r.gzGloveMeshes.forEach(function (m) { m.visible = gzG; }); r.gzPantsMeshes.forEach(function (m) { m.visible = gzP; });
  if (p) { r.pantsMat.color.setHex(gzP ? 0x141414 : p.color); r.pantsMat.metalness = 0.5; } else { r.pantsMat.color.setHex(P.look.skin || 0xf0c8a0); r.pantsMat.metalness = 0.05; }
  if (r.under) r.under.visible = !p;
  r.padMeshes.forEach(function (m) { m.visible = !!a && a.edPads === 1; });      // no shoulder pads by default (Item Editor can switch them on)
  if (a) r.padMat.color.setHex(gzA ? 0x141414 : (a.padColor || a.color));
  var radA = !!(a && a.model === 'radiant'), radG = !!(g && g.model === 'radiant'), radP = !!(p && p.model === 'radiant');
  r.radArmorMeshes.forEach(function (m) { m.visible = radA; }); r.radGloveMeshes.forEach(function (m) { m.visible = radG; }); r.radPantsMeshes.forEach(function (m) { m.visible = radP; });
  function ctIdx(it) { return (it && /^ct[1-5]$/.test(it.model || '')) ? +it.model.charAt(2) - 1 : -1; }
  var cA = ctIdx(a), cG = ctIdx(g), cP = ctIdx(p);
  if (r.ctArmor) for (var cti = 0; cti < 5; cti++) { r.ctArmor[cti].forEach(function (m) { m.visible = cA === cti; }); r.ctGlove[cti].forEach(function (m) { m.visible = cG === cti; }); r.ctPants[cti].forEach(function (m) { m.visible = cP === cti; }); }
  var snA = !!(a && a.model === 'santa'), snG = !!(g && g.model === 'santa'), snP = !!(p && p.model === 'santa');
  r.snArmorMeshes.forEach(function (m) { m.visible = snA; }); r.snGloveMeshes.forEach(function (m) { m.visible = snG; }); r.snPantsMeshes.forEach(function (m) { m.visible = snP; });
  r.gloveMeshes.forEach(function (m) { m.visible = !!g; }); if (g) r.glovesMat.color.setHex(gzG ? 0x141414 : g.color);
  var godH = !!(hm && hm.model === 'god');
  if (r.angelGl) { var agG = !!(g && g.model === 'angel'), agP = !!(p && p.model === 'angel'); r.angelGl.forEach(function (m) { m.visible = agG; }); r.angelPn.forEach(function (m) { m.visible = agP; }); }
  function darkTint(list, on) {      // Dark Angel costume: recolour the white-gold angel parts to black-violet + crimson
    list.forEach(function (o) { o.traverse(function (m) { var mt = m.material; if (!mt || !mt.color) return; var u = mt.userData = mt.userData || {};
      if (!u.dk0) u.dk0 = { c: mt.color.getHex(), e: mt.emissive ? mt.emissive.getHex() : 0 };
      if (on) { var c0 = new THREE.Color(u.dk0.c); mt.color.setHex(Math.min(c0.r, c0.g, c0.b) > 0.6 ? 0x24102e : (c0.r > c0.b + 0.15 ? 0xa01232 : 0x2a1a3a)); if (mt.emissive) { mt.emissive.setHex(u.dk0.e ? 0x7a0a44 : 0x1a0420); u.dkOn = 1; } }
      else if (u.dkOn) { mt.color.setHex(u.dk0.c); if (mt.emissive) mt.emissive.setHex(u.dk0.e); u.dkOn = 0; } }); });
  }
  if (r.angelG) darkTint([r.angelG], !!(hm && hm.dark && hm.model === 'angel')); if (r.angelGl) darkTint(r.angelGl, !!(g && g.dark && g.model === 'angel')); if (r.angelPn) darkTint(r.angelPn, !!(p && p.dark && p.model === 'angel'));
  var snH = !!(hm && hm.model === 'santa'), dgH = !!(hm && hm.model === 'dragon'), agH = !!(hm && hm.model === 'angel');
  if (r.dragonG) r.dragonG.visible = dgH; if (r.angelG) r.angelG.visible = agH;
  r.helmMeshes.forEach(function (m) { m.visible = !!hm && !godH && !snH && !dgH && !agH; }); r.hairMeshes.forEach(function (m) { m.visible = (!hm || snH) && !ssj && !mask && hcw < 0; }); if (r.santaG) r.santaG.visible = snH; if (r.godG) r.godG.visible = godH; if (hm) r.helmMat.color.setHex(hm.color);
  if (r.wingsG) {
    var gearW = !!(wg && wg.model === 'gear');
    var drW = !!(wg && wg.model === 'dragon'), agW = !!(wg && wg.model === 'angel'), dmW = !!(wg && wg.model === 'demon');
    r.wingsG.visible = !!wg && !gearW && !gzW && !drW && !agW && !dmW; if (r.wingsG6) r.wingsG6.visible = dmW; if (r.wingsG5) r.wingsG5.visible = agW; r.wingsG2.visible = gearW; r.wingsG3.visible = gzW; if (r.wingsG4) r.wingsG4.visible = drW; if (r.wingsG5) darkTint([r.wingsG5], !!(wg && wg.dark && agW));
    if (wg && !gearW && !gzW && !drW && !agW && !dmW) r.wingMat.color.setHex(wg.color);
  }
  var rare = [];
  if (w.rare && pc.wMat) rare.push({ m: pc.wMat, fx: w.fx });
  var gzUsed = false; function gzRare(fx) { if (!gzUsed) { gzUsed = true; rare.push({ m: r.gzTrim, fx: fx }); } }
  if (a && a.rare) { if (gzA) gzRare(a.fx); else { rare.push({ m: r.armorMat, fx: a.fx }); rare.push({ m: r.padMat, fx: a.fx }); } }
  if (p && p.rare) { if (gzP) gzRare(p.fx); else rare.push({ m: r.pantsMat, fx: p.fx }); }
  if (g && g.rare) { if (gzG) gzRare(g.fx); else rare.push({ m: r.glovesMat, fx: g.fx }); }
  if (hm && hm.rare) rare.push({ m: godH ? r.flameMat : (agH && r.angelMat ? r.angelMat : dgH && r.dragonFlame ? r.dragonFlame : r.helmMat), fx: hm.fx });
  if (wg && wg.rare) { if (gzW) { gzRare(wg.fx); rare.push({ m: r.wingsG3.userData.mem, fx: wg.fx }); } else if (wg.model === 'dragon' && r.wingsG4) rare.push({ m: r.wingsG4.userData.mem, fx: wg.fx }); else if (wg.model === 'angel' && r.wingsG5) rare.push({ m: r.wingsG5.userData.mem, fx: wg.fx }); else rare.push({ m: (wg.model === 'gear' ? r.wingMat2 : r.wingMat), fx: wg.fx }); }
  pc.rare = rare;
  var rareMats = rare.map(function (x) { return x.m; });
  pc.mats.forEach(function (m) { if (m.emissive && rareMats.indexOf(m) < 0) { m.emissive.setHex(m.userData.em || 0); m.emissiveIntensity = GLOW_K * (m.userData.emi || 1); } });
  // upgrade glow: every +1 makes the item glow stronger
  var up = [];
  function ug(m, id) { var l = id ? upgLvl(id) : 0; if (m && l > 0) up.push({ m: m, lvl: l, rare: rareMats.indexOf(m) >= 0 }); }
  function gm(m, it) { return it && it.model === 'godzilla' ? r.gzTrim : m; }
  var eqU = function (s) { return CW[s] ? null : P.equip[s]; };
  ug(pc.wMat, eqU('weapon')); ug(gm(r.armorMat, a), eqU('armor')); if (!gzA) ug(r.padMat, eqU('armor')); ug(gm(r.pantsMat, p), eqU('pants'));
  ug(gm(r.glovesMat, g), eqU('gloves')); ug(godH ? r.flameMat : r.helmMat, eqU('helmet')); ug(gzW ? r.gzTrim : (wg && wg.model === 'gear' ? r.wingMat2 : r.wingMat), eqU('wings'));
  pc.upg = up;
  if (typeof applyItemParts === 'function') applyItemParts(pc, { weapon: w, helmet: vis('helmet'), armor: a, pants: p, gloves: g, wings: vis('wings') });
}
var UPG_COL = [0x9bd0ff, 0x6dff9a, 0xffd54f, 0xff7a2a, 0xff4fd8, 0xff3a3a, 0xffffff, 0x3affef];
function upgColor(l, t) { return l >= MAX_UPG ? new THREE.Color().setHSL((t * 0.6) % 1, 1, 0.6).getHex() : UPG_COL[Math.min(7, Math.floor(l / 10))]; }
function updateWeaponSpikes(c, t) {      // +50 weapon: rotating rainbow spiky light rays around the blade
  var w50 = c.upg && c.upg.some(function (u) { return u.lvl >= 50 && u.m === c.wMat; });
  if (!w50) { if (c.wSpikes) { c.wSpikes.visible = false; } return; }
  if (!c.wSpikes || !c.wSpikes.parent) {
    var g = new THREE.Group(), ms = [];
    for (var i = 0; i < 12; i++) {
      var m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }); ms.push(m);
      var long = i % 2 === 0, cone = new THREE.Mesh(new THREE.ConeGeometry(long ? 0.07 : 0.05, long ? 1.0 : 0.6, 4), m), a = i / 12 * TAU, rr = long ? 0.5 : 0.3;
      cone.position.set(-Math.sin(a) * rr, 0.75 + Math.cos(a) * rr, 0); cone.rotation.z = a; g.add(cone);
    }
    g.userData.ms = ms; c.rig.wpn.add(g); c.wSpikes = g;
  }
  var s = c.wSpikes; s.visible = true; s.rotation.y = t * 2.5; var p = 0.85 + 0.25 * Math.sin(t * 6); s.scale.set(p, p, p);
  s.userData.ms.forEach(function (m, i) { m.color.setHSL((t * 0.5 + i / 12) % 1, 1, 0.65); });
}
function updateUpg(c, dt, t) {
  updateWeaponSpikes(c, t);
  if (!c.upg || !c.upg.length || c.flash > 0) return;
  var maxL = 0;
  for (var i = 0; i < c.upg.length; i++) {
    var u = c.upg[i], pulse = 0.85 + 0.15 * Math.sin(t * 3 + i); if (u.lvl > maxL) maxL = u.lvl;
    if (u.rare) { u.m.emissiveIntensity += 0.02 * u.lvl; continue; }
    u.m.emissive.setHex(upgColor(u.lvl, t)); u.m.emissiveIntensity = GLOW_K * ((0.1 + 0.03 * Math.min(u.lvl, 55)) * pulse);
  }
  c.upT = (c.upT || 0) - dt;
  if (maxL >= 3 && c.upT <= 0) {
    c.upT = Math.max(0.05, 0.6 - maxL * 0.011);
    var col = upgColor(maxL, t), qc = Math.round(((col >> 16) & 255) / 32) * 32, qg = Math.round(((col >> 8) & 255) / 32) * 32, qb = Math.round((col & 255) / 32) * 32;
    burst({ x: c.g.position.x + rand(-0.5, 0.5), y: rand(0.2, 2), z: c.g.position.z + rand(-0.5, 0.5) }, (Math.min(255, qc) << 16) | (Math.min(255, qg) << 8) | Math.min(255, qb), 1 + Math.floor(maxL / 15), 0.5, 1.6);
  }
}

/* rare (boss) gear: animated neon colours + sparkles */
var FX_RANGE = { rainbow: [0, 1, 0.35], fire: [0, 0.11, 0.9], ice: [0.48, 0.58, 0.7], galaxy: [0.72, 0.88, 0.5], neon: [0.42, 0.95, 0.45], gold: [0.1, 0.16, 0.8], teal: [0.44, 0.52, 0.6], celestial: [0.1, 0.55, 0.45], atomic: [0.55, 0.62, 0.55] };
function rareHue(fx, t, off) {
  if (fx && fx.charAt(0) === '#') return 0;
  var r = FX_RANGE[fx] || FX_RANGE.rainbow;
  if (fx === 'rainbow') return (t * r[2] + off) % 1;
  return r[0] + (r[1] - r[0]) * (0.5 + 0.5 * Math.sin(t * r[2] * 6.28 + off * 6.28));
}
function updateRare(c, dt, t) {
  if (!c.rare || !c.rare.length || c.flash > 0) return;
  for (var i = 0; i < c.rare.length; i++) {
    var r = c.rare[i], hh = rareHue(r.fx, t, i * 0.11);
    if (r.fx === 'angel') { var ak = 0.5 + 0.5 * Math.sin(t * 2 + i * 0.7); r.m.color.setRGB(1, 0.92 + 0.08 * ak, 0.78 + 0.22 * ak); r.m.emissive.setRGB(1, 0.8 + 0.12 * ak, 0.4 + 0.3 * ak); r.m.emissiveIntensity = GLOW_K * (0.55 + 0.45 * Math.sin(t * 3 + i)); continue; }
    if (r.fx && r.fx.charAt(0) === '#') { var cc = parseInt(r.fx.slice(1), 16); r.m.color.setHex(cc); r.m.emissive.setHex(cc); r.m.emissiveIntensity = GLOW_K * (0.7 + 0.3 * Math.sin(t * 4 + i)); continue; }
    r.m.color.setHSL(hh, 0.85, 0.55); r.m.emissive.setHSL(hh, 1, 0.5); r.m.emissiveIntensity = GLOW_K * (0.85);
  }
  var spq = GQ().sp; if (!spq) return;                   // gear sparkles: none on Low, rarer on Medium, more on Ultra
  c.spT = (c.spT || 0) - dt;
  if (c.spT <= 0) {
    c.spT = spq;
    var fx0 = c.rare[0].fx; if (fx0 === 'angel') { burst({ x: c.g.position.x + rand(-0.45, 0.45), y: rand(0.2, 2.2), z: c.g.position.z + rand(-0.45, 0.45) }, Math.random() < 0.5 ? 0xffffff : 0xffe9a0, 1, 0.4, 1.8); return; }
    var hq = Math.round(rareHue(fx0, t, 0) * 11) / 11, col = (fx0 && fx0.charAt(0) === '#') ? parseInt(fx0.slice(1), 16) : new THREE.Color().setHSL(hq, 1, 0.6).getHex();
    burst({ x: c.g.position.x + rand(-0.45, 0.45), y: rand(0.2, 2), z: c.g.position.z + rand(-0.45, 0.45) }, col, 1, 0.5, 1.6);
  }
}

function makeMarker() {
  var cv = document.createElement('canvas'); cv.width = cv.height = 64;
  var ctx = cv.getContext('2d');
  var tex = new THREE.CanvasTexture(cv);
  var spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }));
  spr.scale.set(0.8, 0.8, 1); spr.renderOrder = 1000; spr.visible = false;
  return { spr: spr, set: function (ch) {
    if (!ch) { spr.visible = false; return; }
    ctx.clearRect(0, 0, 64, 64); ctx.font = 'bold 54px sans-serif'; ctx.textAlign = 'center';
    ctx.lineWidth = 6; ctx.strokeStyle = '#000'; ctx.strokeText(ch, 32, 50);
    ctx.fillStyle = ch === '!' ? '#ffd54f' : '#7dff9a'; ctx.fillText(ch, 32, 50);
    tex.needsUpdate = true; spr.visible = true; } };
}
var npcs = [], bots = [], enemies = [];
function makeNpc(name, kind, x, z, look) {
  var ovn = typeof CUR_EDIT !== 'undefined' && CUR_EDIT && CUR_EDIT.npcs && CUR_EDIT.npcs[name]; if (ovn) { x = ovn[0]; z = ovn[1]; }      // Map Editor: NPC moved to a new place
  var c = newChar(look, name, 0, '#ffe08a', false, null);
  c.g.position.set(x, 0, z);
  var mk = makeMarker(); c.g.add(mk.spr); mk.spr.position.y = 2.75;
  var n = { name: name, kind: kind, c: c, pos: c.g.position, marker: mk };
  npcs.push(n); addObstacle(x, z, 0.6); return n;
}
function populateTown(m) {
  if (m.noNPC) { npcQuest = null; return; }
  var hub = m.hub, RR = Math.max(10, m.safeR - 4);
  function rp(i) { var an = i / 11 * TAU + 0.5; return [Math.cos(an) * RR, Math.sin(an) * RR]; }   // NPCs stand on the edge of the safe zone
  var q0 = rp(0), q1 = rp(1), q2 = rp(2), q3 = rp(3), q4 = rp(4), q5 = rp(5), q6 = rp(6), q7 = rp(7), q8 = rp(8), q9 = rp(9), q10 = rp(10);
  npcQuest = makeNpc('Quest Board', 'quest', q0[0], q0[1], { scale: 1, skin: 0xe0b896, shirt: 0x6a3d8a, pants: 0x3a2a4a, hair: 0xdddddd, sleeve: 0x6a3d8a, cape: 0x4a2a6a, boots: 0x2a1a10 });
  makeNpc('School Registrar', 'registrar', rp(1.5)[0], rp(1.5)[1], { scale: 1.02, skin: 0xe6c2a0, shirt: 0x243a6a, pants: 0x1a2236, hair: 0x4a2a1a, sleeve: 0x243a6a, cape: 0x7a1f2a, boots: 0x1a1210 });
  var shop = makeNpc('Item Merchant', 'shop', q1[0], q1[1], { scale: 0.96, skin: 0xf0c0a0, shirt: 0xc0392b, pants: 0x5a3a2a, hair: 0x8a3a1a, boots: 0x3a2412 });
  var smith = makeNpc('Item Upgrade Shop', 'upgrade', q2[0], q2[1], { scale: 1.08, bulk: 1.25, skin: 0xd0a07c, shirt: 0x5a4636, pants: 0x2a2a2a, hair: 0x3a2a1a, armor: 0x6a5a4a, pads: true, padColor: 0x6a5a4a, boots: 0x2a1a10 });
  var reb = makeNpc('Rebirth Master Aeon', 'rebirth', q3[0], q3[1], { scale: 1.06, skin: 0xe6c8a8, shirt: 0xe8d8a0, pants: 0xe8d8a0, hair: 0xffffff, cape: 0xffd54f, armor: 0xf4e8b0, pads: true, padColor: 0xffd54f, boots: 0xc8a850 });
  var tist = makeNpc('Roulette', 'tist', q4[0], q4[1], { scale: 1.02, skin: 0xe8c4a0, shirt: 0x15202e, pants: 0x1a1a24, hair: 0x1adcff, sleeve: 0x15202e, cape: 0x0b6f8a, boots: 0x101018 });
  var gmN = makeNpc('The Game Master', 'gm', 0, 0, { scale: 2, skin: 0xe8c4a0, shirt: 0x1c1c28, pants: 0x14141c, hair: 0x1a1a1a, bald: true, sleeve: 0x1c1c28, cape: 0x7a1f1f, armor: 0x2a2a3a, pads: true, padColor: 0xffd54f, boots: 0x101018 });
  gmN.sit = true; gmN.my = 4.9; gmN.c.g.rotation.y = 0; addObstacle(gmN.pos.x, gmN.pos.z, 1.5);   // sits on a chair in the middle of the safe zone
  (function () {   // golden crown
    var cm = stdMat(0xffd23a, { metalness: 0.8, roughness: 0.3, emissive: 0x6a4a00 }), hd = gmN.c.rig.head;
    var band = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.09, 0.4), cm); band.position.set(0, 0.385, 0); hd.add(band);
    [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17], [0, 0.18], [0, -0.18], [0.18, 0], [-0.18, 0]].forEach(function (c2, i) {
      var sp = new THREE.Mesh(new THREE.BoxGeometry(0.07, i < 4 ? 0.17 : 0.11, 0.07), cm); sp.position.set(c2[0], i < 4 ? 0.51 : 0.48, c2[1]); hd.add(sp); });
    var gem = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.06, 0.03), stdMat(0xe01818, { emissive: 0x801010 })); gem.position.set(0, 0.39, 0.205); hd.add(gem);
  })();
  (function () {
    var wood = stdMat(0x5a3a22), gold = stdMat(0xd9a82a, { metalness: 0.6, roughness: 0.4 }), ch = new THREE.Group(); ch.position.set(gmN.pos.x, 0, gmN.pos.z - 0.05);
    var seat = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.14, 1.4), wood); seat.position.y = 0.89; ch.add(seat);
    [[-0.65, -0.6], [0.65, -0.6], [-0.65, 0.6], [0.65, 0.6]].forEach(function (p) { var l = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.84, 0.14), wood); l.position.set(p[0], 0.42, p[1]); ch.add(l); });
    var back = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.7, 0.16), wood); back.position.set(0, 1.85, -0.68); ch.add(back);
    var top = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.18, 0.22), gold); top.position.set(0, 2.75, -0.68); ch.add(top);
    [-1, 1].forEach(function (sx) { var ar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 1.3), gold); ar.position.set(sx * 0.82, 1.35, 0); ch.add(ar); var ap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.46, 0.14), wood); ap.position.set(sx * 0.82, 1.1, 0.55); ch.add(ap); });
    worldGroup.add(ch);
  })();
  (function () {   // giant Christmas tree behind The Game Master (tap it to watch the Christmas video)
    var xt = makeNpc('Christmas Tree', 'xmas', 0, -7, { scale: 1 });
    xt.sit = true; xt.my = 13.6; xt.c.g.rotation.y = 0; xt.c.rig.body.visible = false; xt.c.tag.spr.position.y = 13.0; addObstacle(0, -7, 2.4);
    var g = new THREE.Group(), grn = [0x1f7a32, 0x23883a, 0x2a9a44, 0x31ad4e], snow = stdMat(0xf6fbff, { roughness: 0.95 });
    var trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 2.2, 8), stdMat(0x5a3a22)); trunk.position.y = 1.1; g.add(trunk);
    var lights = [], cols = [0xff3a3a, 0xffd23a, 0x3aa0ff, 0x4aff7a, 0xff6adf];
    [[4.2, 3.4, 3.4], [3.5, 3.2, 5.6], [2.8, 3.0, 7.8], [2.0, 2.8, 9.9]].forEach(function (t, i) {
      var r = t[0], hgt = t[1], y = t[2];
      var cone = new THREE.Mesh(new THREE.ConeGeometry(r, hgt, 10), stdMat(grn[i], { roughness: 0.9 })); cone.position.y = y; cone.castShadow = true; g.add(cone);
      var cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.55, hgt * 0.4, 10), snow); cap.position.y = y + hgt * 0.32; g.add(cap);
      for (var k = 0; k < 9 + i * 0; k++) {      // string lights + ornaments around the tier
        var an = k / 9 * TAU + i, rr = r * 0.62, yy = y - hgt * 0.22, lc = cols[(k + i) % cols.length];
        var bm = new THREE.MeshBasicMaterial({ color: lc }), bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), bm);
        bulb.position.set(Math.cos(an) * rr, yy, Math.sin(an) * rr); g.add(bulb); lights.push({ m: bm, c: lc, ph: k + i * 2 });
      }
      for (var q = 0; q < 6; q++) { var a2 = q / 6 * TAU + i * 0.7 + 0.3, r2 = r * 0.42, orb = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), stdMat(q % 2 ? 0xe02828 : 0xffc82a, { metalness: 0.7, roughness: 0.25, emissive: q % 2 ? 0x500808 : 0x6a4a00 }));
        orb.position.set(Math.cos(a2) * r2, y + hgt * 0.05, Math.sin(a2) * r2); g.add(orb); }
    });
    var star = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 0), new THREE.MeshBasicMaterial({ color: 0xffe36a })); star.position.y = 12.1; star.scale.set(1, 1.25, 0.5); g.add(star);
    var glow = new THREE.Mesh(new THREE.SphereGeometry(1.5, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffe36a, transparent: true, opacity: 0.22, depthWrite: false })); glow.position.y = 12.1; g.add(glow);
    [[-3.2, 2.4, 0.2, 0xc62828], [3.0, 2.8, -0.3, 0x1565c0], [0.6, 4.2, 0.9, 0x2e7d32], [-1.6, 4.6, -0.5, 0xf9a825]].forEach(function (b) {   // presents around the base
      var bx = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.0, 1.2), stdMat(b[3])); bx.position.set(b[0], 0.5, b[1] > 0 ? b[1] - 1 : b[1]); bx.rotation.y = b[2]; g.add(bx);
      var rb = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.2, 0.25), stdMat(0xfff2a0, { emissive: 0x4a3a00 })); rb.position.copy(bx.position); rb.position.y = 0.52; rb.rotation.y = b[2]; g.add(rb);
    });
    xt.c.g.add(g); xt.tree = { lights: lights, star: star, glow: glow };
  })();
  var craft = makeNpc('Item Craft Master Vulcan', 'craft', q6[0], q6[1], { scale: 1.08, skin: 0xd9a77c, shirt: 0xb85a1e, pants: 0x3a2a22, hair: 0x2a1a10, sleeve: 0xb85a1e, cape: 0x5a3a22, boots: 0x2a1a10, armor: 0x6a4a30 });
  var gcr = (function () { var an = 10.5 / 11 * TAU + 0.5; return makeNpc('Gold Craftman', 'goldcraft', Math.cos(an) * RR, Math.sin(an) * RR, { scale: 1.06, skin: 0xe0b894, shirt: 0xd4a017, pants: 0x4a3a1a, hair: 0x3a2a10, sleeve: 0xd4a017, cape: 0xffd54f, boots: 0x3a2a10, armor: 0xb8860b }); })();
  var certn = makeNpc('Additional Stats Master', 'cert', rp(6.5)[0], rp(6.5)[1], { scale: 1.04, skin: 0xe0b894, shirt: 0xf4ead0, pants: 0x3a2a1a, hair: 0x2a2a3a, sleeve: 0xf4ead0, cape: 0x8a2a2a, boots: 0x2a1a10 });
  var dshop = makeNpc('Diamond Merchant Jewel', 'diamond', q7[0], q7[1], { scale: 1.05, skin: 0xe0b894, shirt: 0x1aa8c8, pants: 0x1a3a5a, hair: 0xf0f0ff, sleeve: 0x1aa8c8, cape: 0x7fe8ff, boots: 0x1a2a3a });
  var pfood = makeNpc('Pet Shop', 'petfood', q9[0], q9[1], { scale: 1.0, skin: 0xe0b894, shirt: 0x4aa05a, pants: 0x3a3a22, hair: 0x6a3a1a, sleeve: 0x4aa05a, cape: 0xc89850, boots: 0x3a2a1a });
  var cshop = makeNpc('Costume Shop', 'costume', q10[0], q10[1], { scale: 1.0, skin: 0xf0c8a0, shirt: 0x8a2ad0, pants: 0x1a1a3a, hair: 0xe8e8e8, sleeve: 0x8a2ad0, cape: 0xffd54f, boots: 0x1a1a1a });
  var stable = makeNpc('Mount Shop', 'mount', q5[0], q5[1], { scale: 1.02, skin: 0xc89870, shirt: 0x3f6a3a, pants: 0x4a3a22, hair: 0x2a1a10, sleeve: 0x3f6a3a, cape: 0x2a4a22, boots: 0x2a1a10 });
  var mg = makeNpc('Item Star Upgrade', 'merge', rp(8)[0], rp(8)[1], { scale: 1.04, skin: 0xe0b894, shirt: 0x6a2ad0, pants: 0x2a1a4a, hair: 0x2a2a3a, sleeve: 0x6a2ad0, cape: 0xd9a8ff, boots: 0x1a1a24 });
  var mkn = makeNpc('Market Place', 'market', rp(5.5)[0], rp(5.5)[1], { scale: 1.04, skin: 0xd9a77c, shirt: 0x1f8a4a, pants: 0x3a2a1a, hair: 0x4a2a10, sleeve: 0x1f8a4a, cape: 0xffd54f, boots: 0x2a1a10 });
  var pol = makeNpc('Police Station', 'police', rp(2.5)[0], rp(2.5)[1], { scale: 1.04, skin: 0xd9a77c, shirt: 0x1a3a7a, pants: 0x14203a, hair: 0x1a1a1a, sleeve: 0x1a3a7a, cape: 0x14203a, armor: 0x2a4a9a, pads: true, padColor: 0xd9c050, boots: 0x101018 });
  npcs.forEach(function (n) { if (!n.sit) n.c.g.rotation.y = Math.atan2(-n.pos.x, -n.pos.z); });   // face the middle of the safe zone
}
function clearPopulation() {
  lootClear(); npcs.forEach(function (n) { disposeChar(n.c); }); npcs.length = 0; npcQuest = null;
  bots.forEach(function (b) { disposeChar(b.c); }); bots.length = 0;
  enemies.forEach(function (e) { disposeChar(e.c); }); enemies.length = 0;
  ais.forEach(function (a) { disposeChar(a.c); }); ais.length = 0;
}

/* animated golden aura of the Super Saiyan 3 costume */

/* ---------- ground auras: a circle at the feet (2x range) + a different animated effect per aura ---------- */
function auraBuild(style) {
  var g = new THREE.Group(), L = [], AB = THREE.AdditiveBlending || 0;
  function M(col, op, dbl) { return new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false, blending: AB }); }
  function add(geo, col, op, x, y, z) { var m = new THREE.Mesh(geo, M(col, op)); m.position.set(x || 0, y || 0, z || 0); g.add(m); return m; }
  function flat(m) { m.rotation.x = -Math.PI / 2; return m; }
  var i, a, m, T = Math.PI * 2;
  if (style === 'flame') {
    var f1 = flat(add(new THREE.RingGeometry(1.65, 1.78, 40), 0xff5a14, 0.8, 0, 0.03, 0)), f2 = flat(add(new THREE.RingGeometry(1.1, 1.18, 40), 0xffd24a, 0.7, 0, 0.04, 0));
    g.userData.anim = function (t) { f1.material.opacity = 0.55 + 0.3 * Math.sin(t * 6); f2.material.opacity = 0.5 + 0.3 * Math.sin(t * 6 + 2); f1.rotation.z = t * 0.5; };
  } else if (style === 'frost') {
    var fr = flat(add(new THREE.RingGeometry(1.55, 1.65, 6), 0xcff6ff, 0.8, 0, 0.03, 0)), sp = []; for (i = 0; i < 3; i++) { m = flat(add(new THREE.PlaneGeometry(3.6, 0.07), 0xaeeeff, 0.7, 0, 0.02, 0)); m.rotation.z = i * T / 6; sp.push(m); }
    g.userData.anim = function (t) { g.rotation.y = -t * 0.35; sp.forEach(function (s) { s.material.opacity = 0.45 + 0.35 * Math.sin(t * 3); }); };
  } else if (style === 'thunder') {
    for (i = 0; i < 6; i++) { var bg = new THREE.Group(), px = 0.2, pz = 0; for (var s2 = 0; s2 < 4; s2++) { var nx = px + 0.4, nz = (s2 % 2 ? -1 : 1) * 0.22, len = Math.hypot(nx - px, nz - pz), seg = new THREE.Mesh(new THREE.BoxGeometry(len, 0.05, 0.07), M(0xfff08a, 0.95)); seg.position.set((px + nx) / 2, 0.04, (pz + nz) / 2); seg.rotation.y = -Math.atan2(nz - pz, nx - px); bg.add(seg); px = nx; pz = nz; } bg.rotation.y = i / 6 * T; g.add(bg); L.push(bg); }
    g.userData.anim = function (t) { L.forEach(function (b) { if (Math.random() < 0.12) { b.visible = !b.visible || Math.random() < 0.5; b.rotation.y = Math.random() * T; b.scale.setScalar(0.8 + Math.random() * 0.4); } }); };
  } else if (style === 'toxic') {
    var tr = flat(add(new THREE.RingGeometry(1.3, 1.38, 40), 0x9dff5a, 0.6, 0, 0.03, 0)), tr2 = flat(add(new THREE.RingGeometry(0.8, 0.86, 40), 0xc6ff6a, 0.6, 0, 0.04, 0));
    g.userData.anim = function (t) { tr.rotation.z = t; tr.material.opacity = 0.4 + 0.3 * Math.sin(t * 4); tr2.material.opacity = 0.4 + 0.3 * Math.sin(t * 4 + 2); };
  } else if (style === 'shadow') {
    var rr = [0.9, 1.4, 1.9]; rr.forEach(function (r, k) { var rg = flat(add(new THREE.RingGeometry(r - 0.05, r, 6 + k * 2), 0xb070ff, 0.8, 0, 0.02 + k * 0.005, 0)); for (var q = 0; q < 6; q++) { var tk = flat(add(new THREE.PlaneGeometry(0.18, 0.06), 0xd9b0ff, 0.9, 0, 0, 0)); tk.position.set(Math.cos(q / 6 * T) * r, 0, Math.sin(q / 6 * T) * r); tk.rotation.z = q / 6 * T; rg.add(tk); tk.position.set(r * Math.cos(q / 6 * T), r * Math.sin(q / 6 * T), 0); tk.rotation.z = q / 6 * T; g.remove(tk); } L.push(rg); });
    g.userData.anim = function (t) { L.forEach(function (r, k) { r.rotation.z += (k % 2 ? -1 : 1) * 0.02 * (k + 1); }); };
  } else if (style === 'blossom') {
    var b1 = flat(add(new THREE.RingGeometry(1.5, 1.58, 5), 0xff7ab8, 0.8, 0, 0.03, 0)), b2 = flat(add(new THREE.RingGeometry(0.95, 1.0, 5), 0xffb6dc, 0.8, 0, 0.04, 0));
    g.userData.anim = function (t) { b1.rotation.z = t * 0.5; b2.rotation.z = -t * 0.7; };
  } else if (style === 'holy') {
    var st1 = flat(add(new THREE.RingGeometry(1.2, 1.28, 4), 0xffe27a, 0.9, 0, 0.03, 0)), st2 = flat(add(new THREE.RingGeometry(1.2, 1.28, 4), 0xffe27a, 0.9, 0, 0.035, 0)); st2.rotation.z = Math.PI / 4;
    g.userData.anim = function (t) { st1.rotation.z = t * 0.6; st2.rotation.z = Math.PI / 4 - t * 0.6; };
  } else if (style === 'angel') {
    var hr1 = flat(add(new THREE.RingGeometry(1.5, 1.58, 48), 0xfff2c0, 0.9, 0, 0.03, 0)), hr2 = flat(add(new THREE.RingGeometry(1.0, 1.05, 48), 0xffffff, 0.8, 0, 0.04, 0)), hr3 = flat(add(new THREE.RingGeometry(2.0, 2.04, 6), 0xffe27a, 0.6, 0, 0.02, 0));
    g.userData.anim = function (t) { hr1.rotation.z = t * 0.6; hr2.rotation.z = -t * 0.9; hr3.rotation.z = t * 0.3; hr1.material.opacity = 0.65 + 0.3 * Math.sin(t * 3); };
  } else if (style === 'galaxy') {
    var o1 = flat(add(new THREE.RingGeometry(1.45, 1.5, 48), 0xa0b0ff, 0.7, 0, 0.03, 0)), o2 = flat(add(new THREE.RingGeometry(1.0, 1.04, 6), 0xff9aff, 0.7, 0, 0.04, 0));
    g.userData.anim = function (t) { o1.rotation.z = t * 0.5; o2.rotation.z = -t * 0.7; };
  }
  return g;
}
function auraSetStyle(ga, style) {
  var u = ga.userData; u.sty = u.sty || {};
  if (u.cur && u.cur !== u.sty[style]) u.cur.visible = false;
  if (!style) { u.cur = null; return; }
  if (!u.sty[style]) { u.sty[style] = auraBuild(style); ga.add(u.sty[style]); }
  u.cur = u.sty[style]; u.cur.visible = true;
}
function updateCostumeFx(dt, pvc) {
  var cc = pvc || P.c, r = cc && cc.rig; if (!r) return;
  var cw = (cc.cwEff || P.costumeWorn || {}).weapon; if (cw && cc.wMat) cc.wMat.emissiveIntensity = GLOW_K * (0.8 + 0.5 * Math.sin(performance.now() / 150));
  if (r.ssjWings && r.ssjWings.visible) { var wt = performance.now() / 1000; r.ssjWings.userData.sides.forEach(function (sd) { sd.g.rotation.y = sd.s * (0.35 + Math.sin(wt * 2.2) * 0.12); sd.g.rotation.z = sd.s * Math.sin(wt * 2.2 + 1) * 0.04; }); }
  var ft = performance.now() / 1000; if (r.ctMats) { var cpl = 0.75 + 0.4 * Math.sin(ft * 5); r.ctMats.forEach(function (q) { q.b.emissiveIntensity = GLOW_K * (cpl); }); }
  if (r.angelG && r.angelG.visible && r.angelG.userData.anim) r.angelG.userData.anim(ft);
  if (r.angelSm) r.angelSm.forEach(function (g, i) { if (g.visible) g.rotation.y = g.userData.base + g.userData.sx * 0.25 * Math.sin(ft * 6 + i); });      // small angel wings flutter
  if (r.wingsG5 && r.wingsG5.visible) r.wingsG5.userData.glow.opacity = (0.16 + 0.12 * Math.sin(ft * 2.5)) * 0.5;
  if (cc.wAnim) cc.wAnim(ft); if (r.hmodels) r.hmodels.forEach(function (g) { if (g.visible && g.userData.anim) g.userData.anim(ft); });
  if (r.cwings) { var ct = performance.now() / 1000; r.cwings.forEach(function (g) { if (g.visible && g.userData.anim) g.userData.anim(ct); }); }
  var ga = cc.groundAura || (cc.rig && cc.rig.groundAura);
  if (ga && ga.userData.want !== undefined) ga.visible = ga.userData.want && !lowFx();
  if (cc.rig && cc.rig.aura && cc.rig.ssjG) cc.rig.aura.visible = false;
  if (ga && ga.visible && TERR.on) { var gU = ga.userData; gU.gcT = (gU.gcT || 0) - dt; if (gU.gcT <= 0) { gU.gcT = 0.08; try { if (!gU.gcL || gU.gcCur !== gU.cur) { gU.gcL = groundList(ga); gU.gcCur = gU.cur; } groundFitAll(gU.gcL, 0.06); } catch (e) { gU.gcL = []; } } }      // aura rings follow the hills
  if (ga && ga.visible) { var gt = performance.now() / 1000, gu = ga.userData, gp = 0.5 + 0.5 * Math.sin(gt * 2.4); gu.ring.rotation.z += dt * 0.8; gu.ring2.rotation.z -= dt * 1.4; ga.scale.setScalar(2 * (1 + 0.06 * gp)); if (gu.cur && gu.cur.userData.anim) gu.cur.userData.anim(gt, dt); gu.mats[0].opacity = 0.55 + 0.4 * gp; gu.mats[1].opacity = 0.35 + 0.45 * (1 - gp); gu.mats[2].opacity = 0.1 + 0.25 * gp; }
  if (!r.aura || !r.aura.visible) return;
  var sg = r.ssjG, tt = performance.now() / 1000;
  sg.userData.sway.forEach(function (s) { s.pv.rotation.x = s.rx + Math.sin(tt * 3 + s.ph) * 0.07; s.pv.rotation.z = s.rz + Math.cos(tt * 2.4 + s.ph) * 0.05; });
  sg.userData.gold.emissiveIntensity = GLOW_K * (0.9 + 0.5 * Math.sin(tt * 9));
  sg.userData.arcs.forEach(function (am) { am.visible = Math.random() < 0.5; if (am.visible) { am.position.set(rand(-0.7, 0.7), rand(-0.3, 1.2), rand(-0.7, 0.4)); am.rotation.set(rand(0, TAU), rand(0, TAU), rand(0, TAU)); am.scale.z = rand(0.4, 1.6); } });
  var t = performance.now() / 1000; r.aura.scale.set(1 + 0.08 * Math.sin(t * 9), 1 + 0.06 * Math.sin(t * 7), 1 + 0.08 * Math.sin(t * 9)); r.aura.material.opacity = 0.24 + 0.1 * Math.sin(t * 11); r.aura.rotation.y += dt * 2;
  if (pvc) return;
  P.ssjT = (P.ssjT || 0) - dt; if (P.ssjT <= 0) { P.ssjT = 0.12; burst({ x: P.pos.x + rand(-0.6, 0.6), y: rand(0.2, 2.2), z: P.pos.z + rand(-0.6, 0.6) }, 0xffe14a, 1, 0.5, 2.2); }
}
