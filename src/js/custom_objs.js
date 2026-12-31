/* custom_objs.js - objects made with the Map Editor "Object maker" (low-poly shapes). Each object = a list of simple coloured parts.
   CUSTOM_OBJS[id] = { n: name, z: default size, solid: 0|1 (blocks walking), fr: footprint radius, t: saved time, p: [part, ...] }
   part = [shape, color, x, y, z, sx, sy, sz, rotX, rotY, rotZ(deg), segments, topRatio]
   The definitions travel INSIDE each map file (generated footer), so the game needs nothing else. Ids always start with "co_". */
var CUSTOM_OBJS = {}, CO_IDS = [], CO_SHAPES = [['box', 'Box'], ['cyl', 'Cylinder / pole'], ['cone', 'Cone'], ['pyr', 'Pyramid (4 sides)'], ['prism', 'Prism (roof)'], ['sphere', 'Low sphere'], ['ico', 'Rock (ico)'], ['octa', 'Diamond'], ['dodeca', 'Boulder'], ['ext', 'Custom outline (edit points)']];
function coGeo(p) {
  var sh = p[0], seg = Math.max(3, Math.min(12, p[11] | 0 || 6)), tp = p[12] == null ? 1 : Math.max(0, Math.min(1.5, +p[12]));
  if (sh === 'ext') {      // your own outline (p[13] = [x,y,x,y,...] in -0.5..0.5, front view) extruded along Z
    var pt = p[13];
    try {
      if (!Array.isArray(pt) || pt.length < 6) throw 0;
      if (p[14] || p[15]) return coExtGeo(pt, p[14], p[15]);
      var shp = new THREE.Shape(), i; for (i = 0; i + 1 < pt.length; i += 2) { if (!i) shp.moveTo(+pt[i] || 0, +pt[i + 1] || 0); else shp.lineTo(+pt[i] || 0, +pt[i + 1] || 0); } shp.closePath();
      var ge = new THREE.ExtrudeGeometry(shp, { depth: 1, bevelEnabled: false, curveSegments: 1 }); ge.translate(0, 0, -0.5); return ge;
    } catch (e) { return new THREE.BoxGeometry(1, 1, 1); }
  }
  if (sh === 'box') return new THREE.BoxGeometry(1, 1, 1);
  if (sh === 'cyl') return new THREE.CylinderGeometry(0.5 * tp, 0.5, 1, seg);
  if (sh === 'cone') return new THREE.ConeGeometry(0.5, 1, seg);
  if (sh === 'pyr') { var g = new THREE.ConeGeometry(0.5 * Math.SQRT2, 1, 4); g.rotateY(Math.PI / 4); return g; }
  if (sh === 'prism') { var g2 = new THREE.CylinderGeometry(0.5, 0.5, 1, 3); g2.rotateX(-Math.PI / 2); g2.rotateY(Math.PI / 2); g2.scale(1, 1 / 0.75, 1 / 0.866); g2.translate(0, -0.125 / 0.75, 0); return g2; }   // roof: triangle with the point up, fills a 1x1x1 box, ridge runs along X
  if (sh === 'sphere') return new THREE.SphereGeometry(0.5, seg, Math.max(2, Math.round(seg * 0.7)));
  if (sh === 'ico') return new THREE.IcosahedronGeometry(0.5, 0);
  if (sh === 'octa') return new THREE.OctahedronGeometry(0.5, 0);
  if (sh === 'dodeca') return new THREE.DodecahedronGeometry(0.5, 0);
  return new THREE.BoxGeometry(1, 1, 1);
}
/* outline with its own depth per corner (zs = [front0, back0, front1, back1 ...], default +0.5 / -0.5) and an optional centre point c = [x, y, front, back] that the front and back faces rise to (faceted low-poly look) */
function coExtGeo(pt, c, zs) {
  var n = pt.length >> 1, V = [], i, area = 0;
  for (i = 0; i < n; i++) V.push([+pt[2 * i] || 0, +pt[2 * i + 1] || 0, zs && zs[2 * i] != null ? +zs[2 * i] : 0.5, zs && zs[2 * i + 1] != null ? +zs[2 * i + 1] : -0.5]);
  for (i = 0; i < n; i++) { var a = V[i], b = V[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
  if (area < 0) V.reverse();                         // make it counter-clockwise so the faces point outwards
  var pos = [];
  function tri(a, b, c2) { pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c2[0], c2[1], c2[2]); }
  function F(v) { return [v[0], v[1], v[2]]; } function Bk(v) { return [v[0], v[1], v[3]]; }
  if (c && c.length >= 4) {
    var cf = [+c[0] || 0, +c[1] || 0, +c[2]], cb = [+c[0] || 0, +c[1] || 0, +c[3]];
    for (i = 0; i < n; i++) { var j = (i + 1) % n; tri(cf, F(V[i]), F(V[j])); tri(cb, Bk(V[j]), Bk(V[i])); }
  } else {
    var tr = THREE.ShapeUtils.triangulateShape(V.map(function (v) { return new THREE.Vector2(v[0], v[1]); }), []);
    tr.forEach(function (t) { tri(F(V[t[0]]), F(V[t[1]]), F(V[t[2]])); tri(Bk(V[t[0]]), Bk(V[t[2]]), Bk(V[t[1]])); });
  }
  for (i = 0; i < n; i++) { var k = (i + 1) % n, fi = F(V[i]), bi = Bk(V[i]), fk = F(V[k]), bk = Bk(V[k]); tri(fi, bi, bk); tri(fi, bk, fk); }
  var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
}
function coMat(c) { return typeof mc === 'function' ? mc(c | 0) : new THREE.MeshStandardMaterial({ color: c | 0, roughness: 0.95, flatShading: true }); }
function coBuild(def, k, g, hiIdx) {      // adds the parts to group g, scaled by k; returns the meshes
  var out = [];
  (def.p || []).forEach(function (p, i) {
    var m = new THREE.Mesh(coGeo(p), coMat(p[1]));
    m.scale.set(Math.max(0.01, p[5] || 1) * k, Math.max(0.01, p[6] || 1) * k, Math.max(0.01, p[7] || 1) * k);
    m.position.set((p[2] || 0) * k, (p[3] || 0) * k, (p[4] || 0) * k);
    var D = Math.PI / 180; m.rotation.order = 'YXZ'; m.rotation.set((p[8] || 0) * D, (p[9] || 0) * D, (p[10] || 0) * D);
    m.castShadow = true; m.receiveShadow = true; g.add(m); out.push(m);
  });
  return out;
}
function coRegister(id) {
  var def = CUSTOM_OBJS[id]; if (!def) return;
  var z = Math.max(0.2, +def.z || 1.5);
  ME_PREFAB[id] = function (s, g) { coBuild(CUSTOM_OBJS[id] || def, s / z, g); };
  ME_FOOT[id] = function (s, at) {
    var d = CUSTOM_OBJS[id] || def; if (!d.solid) return;
    var r = Math.max(0.3, (+d.fr || z) * s / z);
    if (r <= 1.3) { at(0, 0, r); return; }
    var n = 0; for (var u = -r; u <= r + 0.01 && n < 80; u += 1.2) for (var v = -r; v <= r + 0.01 && n < 80; v += 1.2) if (u * u + v * v <= r * r + 0.5) { at(u, v, 0.9); n++; }
  };
  ME_SQ[id] = 1;
  if (typeof ME_KIND !== 'undefined') { var c0 = (def.p && def.p[0]) ? def.p[0][1] | 0 : 0x9aa0aa; ME_KIND[id] = [z, '#' + ('000000' + c0.toString(16)).slice(-6)]; }
  if (typeof ME_ICON !== 'undefined') ME_ICON[id] = '🧱';
  if (CO_IDS.indexOf(id) < 0) CO_IDS.push(id);
}
function coDefine(o) {       // from a map file footer / the editor: {id: def, ...}
  Object.keys(o || {}).forEach(function (id) {
    if (!/^co_[a-z0-9_]{1,40}$/.test(id) || !o[id] || !Array.isArray(o[id].p)) return;
    o[id].p = o[id].p.slice(0, 60);
    var old = CUSTOM_OBJS[id]; if (old && (+old.t || 0) > (+o[id].t || 0)) return;
    CUSTOM_OBJS[id] = o[id]; coRegister(id);
  });
}
function coUsedIn(decor) { var u = {}; (decor || []).forEach(function (d) { if (d && CUSTOM_OBJS[d[0]]) u[d[0]] = CUSTOM_OBJS[d[0]]; }); return u; }
(function () { var q = (typeof window !== 'undefined' && window.CO_PEND) || []; window.CO_PEND = null; q.forEach(coDefine); })();
