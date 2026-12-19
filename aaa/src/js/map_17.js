/* map_17.js - Starter Point: a huge safe-zone town (3x the Moviex Plains safe zone). Only NPCs + the portal. No monsters, no PK. New players and Rebirths start here. */
MAPS.push({ id: 'starter', name: 'Starter Point', min: 1, R: 96, safeR: 96, safe2x: true, tier: 1, hub: true, starter: true, noCamp: true, noAI: true, weather: null,
  enemies: [],
  theme: { sky: 0x9cc7f0, fog: [90, 260], hemi: [0xdfefff, 0x4a6b3a, 0.85], sun: 0xfff2d0, ground: '#4a9a48', speck: ['#3a8a3a', '#62b862', '#54a850'], mount: 0x6f7f95, cloud: 0xffffff },
  build: function (g, m) {
    var plaza = new THREE.Mesh(new THREE.CircleGeometry(m.R, 64), new THREE.MeshStandardMaterial({ color: 0xc4bda8, roughness: 1 }));
    plaza.rotation.x = -Math.PI / 2; plaza.position.y = 0.02; plaza.receiveShadow = true; g.add(plaza);
    var edge = new THREE.Mesh(new THREE.RingGeometry(m.R - 0.8, m.R, 96), new THREE.MeshBasicMaterial({ color: 0x6b6354 }));
    edge.rotation.x = -Math.PI / 2; edge.position.y = 0.03; g.add(edge);
    [28, 62].forEach(function (r) {
      var ring = new THREE.Mesh(new THREE.RingGeometry(r - 0.5, r, 80), new THREE.MeshBasicMaterial({ color: 0xa89f86 }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; g.add(ring);
    });
    var roadMat = new THREE.MeshStandardMaterial({ color: 0x8a6f4a, roughness: 1 });
    [0, Math.PI / 2].forEach(function (a) {
      var r = new THREE.Mesh(new THREE.PlaneGeometry(4, m.R * 2 - 2), roadMat);
      r.rotation.x = -Math.PI / 2; r.rotation.z = a; r.position.y = 0.04; r.receiveShadow = true; g.add(r);
    });
  } });
