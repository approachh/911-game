// County Road 6, east of town: open country instead of the woods of Route 9. The rain has stopped. An old road between dry corn on the
// west and a mown field on the east; the car of Unit 23 on the shoulder behind police tape, a flood lamp, three patrol cars and the
// officers who work here. Out in the field the search line goes on, a row of lights. Built like road.js, at x = COUNTY6_X; north is -z.
// Only surroundings so far: there is nothing to find here, and the car of Unit 23 cannot be reached.
const COUNTY6_X = 700;
const NIGHT_FIELD = { haze: 0.075, fog: 0x141a22, near: 25, far: 330, sky: 0.3, seen: 520 };   // as in road.js
function buildCounty6(kit) {
  const { T, M, std, glowing, painted, scene, fog, solid } = kit, X = COUNTY6_X;
  const { box, cyl, group, stop, FONT } = placeKit(kit, X);
  let seed = 23;
  const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = seed / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
  const night = new T.Group();
  night.position.x = X;
  scene.add(night);
  const { surface, line, tiled, speck, cardsOf, leafMaterial, many, round, glow, beamM } = landKit(kit, night, rnd);

  // ---- The ground: flat to the horizon, a ditch on each side
  const NORTH = -37.5, SOUTH = 43, CORN = -7.8, FENCE = 9.6;
  const dip = (x, a, b, deep) => x > a && x < b ? -deep * Math.sin((x - a) / (b - a) * Math.PI) ** 2 : 0;
  const ground = x => dip(x, 6, 9, 0.5) + dip(x, -7.6, -5.4, 0.4);
  const along = [...line(-300, -70, 23), ...line(-60, 60, 3), ...line(70, 300, 23)];
  function strip(across, m, lift, u, v, rough = 0) {
    const rows = along.map(z => across.map((x, j) => { const edge = j === 0 || j === across.length - 1; return [x + (edge ? rnd(-rough, rough) : 0), ground(x) + lift, z]; }));
    const o = new T.Mesh(surface(rows, (p, i, j) => [across[j] / u, along[i] / v]), m);
    o.receiveShadow = true;
    o.renderOrder = 1;
    night.add(o);
    return o;
  }
  const HALF = 3.3, px = 512 / (HALF * 2);
  const tarmac = tiled(512, 1024, g => {                     // pale old asphalt without a middle line, mended again and again
    g.fillStyle = '#6a6862'; g.fillRect(0, 0, 512, 1024);
    speck(g, 512, 1024, 17000, ['rgba(35,34,31,.45)', 'rgba(170,166,154,.35)', 'rgba(112,106,94,.5)'], 3);
    for (const c of [-2.3, -0.9, 0.9, 2.3]) { const x = (c + HALF) * px, s = g.createLinearGradient(x - 34, 0, x + 34, 0); s.addColorStop(0, 'rgba(0,0,0,0)'); s.addColorStop(0.5, 'rgba(20,18,15,.3)'); s.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = s; g.fillRect(x - 34, 0, 68, 1024); }
    for (const [x, y, w, h] of [[60, 120, 150, 210], [290, 520, 190, 120], [90, 760, 120, 170]]) { g.fillStyle = 'rgba(38,37,35,.6)'; g.fillRect(x, y, w, h); }
    g.lineJoin = 'round';
    for (let i = 0; i < 34; i++) { let x = rnd(512), y = rnd(1024); const dx = rnd(-9, 9), dy = rnd(-9, 9); g.strokeStyle = i % 5 ? 'rgba(18,17,15,.8)' : 'rgba(12,12,12,.85)'; g.lineWidth = i % 5 ? 1.5 : 5; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 15; k++) g.lineTo(x += dx + rnd(-10, 10), y += dy + rnd(-10, 10)); g.stroke(); }
    for (const side of [0, 1]) for (let y = 0; y < 1024; y += 5) { g.fillStyle = '#4d473b'; const w = rnd(3, 20); g.fillRect(side ? 512 - w : 0, y, w, 6); }      // the broken edge
  });
  const gravel = tiled(512, 512, g => { g.fillStyle = '#5b5343'; g.fillRect(0, 0, 512, 512); speck(g, 512, 512, 9000, ['#7d7460', '#453e31', '#8d8570', '#665d4b', '#332d23'], 7); });
  const straw = tiled(1024, 1024, g => {                     // stubble: cut rows, straw between them
    g.fillStyle = '#4e4430'; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 15000; i++) { const x = rnd(1024), y = rnd(1024), a = rnd(-0.6, 0.6) + (i % 3 ? 1.57 : 0), l = rnd(6, 24); g.strokeStyle = ['#7d6c45', '#5f5236', '#95835a', '#3a3222', '#6b5f41'][i % 5]; g.lineWidth = rnd(0.8, 2.2); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    for (let r = 0; r < 8; r++) for (let y = 0; y < 1024; y += 9) { const x = r * 128 + 64 + rnd(-9, 9); g.fillStyle = '#241e14'; g.fillRect(x - 6, y, 13, 6); g.fillStyle = ['#a59364', '#8a784e'][r % 2]; g.fillRect(x + rnd(-6, 4), y, 3, 7); }
  });
  const road = strip([-HALF, 0, HALF], std({ map: tarmac, roughness: 0.93 }), 0, HALF * 2, 13);
  road.geometry.attributes.uv.array.forEach((v, i, all) => { if (i % 2 === 0) all[i] = v + 0.5; });
  const stones = std({ map: gravel, roughness: 0.9 }), field = std({ map: straw, roughness: 0.97 });
  const hits = [road, strip([-5.5, -4.4, -3.2], stones, -0.012, 1.8, 1.8, 0.16), strip([3.2, 4.6, 6.1], stones, -0.012, 1.8, 1.8, 0.16),
    strip([5.5, 6, 6.6, 7.2, 7.8, 8.4, 9, 12, 20, 45, 110, 300], field, -0.03, 6, 6), strip([-300, -60, -30, -12, -7.6, -7, -6.5, -6, -5.4, -5], field, -0.03, 6, 6)];
  kit.blocker(X - 40, -0.25, -60, X + 60, -0.02, 60, 0x5a5140);

  // ---- Corn, dry and taller than anybody, and the grass of the ditches: [stalk, stalk | grass over reeds]
  const plants = painted(1024, 1024, g => {
    const leaf4 = (x, y, reach, lift, fall, w, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + reach * 0.45, y - lift, x + reach, y + fall); g.quadraticCurveTo(x + reach * 0.4, y - lift + w * 1.7, x, y + w); g.fill(); };
    const dry = ['#a08e5e', '#84744a', '#b5a472', '#6b5d3a', '#94845a'];
    for (const x0 of [192, 576]) {
      let x = x0, y = 1022;
      while (y > 130) { const up = rnd(48, 74); g.strokeStyle = '#7c6c44'; g.lineWidth = 7 + y / 130; g.beginPath(); g.moveTo(x, y); g.lineTo(x += rnd(-5, 5), y -= up); g.stroke();
        if (y < 960) { const s = rnd() < 0.5 ? -1 : 1; for (const q of [s, -s]) if (q === s || rnd() < 0.55) leaf4(x, y, q * rnd(70, 172), rnd(20, 95), rnd(10, 170), rnd(9, 17), dry[Math.floor(rnd(5))]); }
        if (y < 640 && y > 470 && rnd() < 0.7) { g.fillStyle = '#b8a878'; g.beginPath(); g.ellipse(x + 17, y - 18, 13, 48, 0.3, 0, 7); g.fill(); } }
      for (let i = 0; i < 11; i++) { g.strokeStyle = '#8f7f55'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y + 20); g.quadraticCurveTo(x + (i - 5) * 7, y - 55, x + (i - 5) * 13, y - rnd(35, 100)); g.stroke(); }
    }
    const blade = (x, y, l, lean, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + lean * 0.3, y - l * 0.7, x + lean, y - l); g.stroke(); };
    for (let i = 0; i < 150; i++) { const k = (rnd() + rnd() + rnd()) / 1.5 - 1; blade(896 + k * 60, 511, (1 - Math.abs(k) * 0.7) * rnd(160, 480), k * 62 + rnd(-20, 20), rnd(1.4, 3.2), ['#8a7b50', '#6f6440', '#a59566', '#5a5134', '#9b8a5a'][i % 5]); }
    for (let i = 0; i < 26; i++) { const x = rnd(806, 986), l = rnd(260, 480), lean = rnd(-24, 24); blade(x, 1023, l, lean, 2.6, '#77683f'); g.fillStyle = '#5b452a'; if (i % 2) { g.beginPath(); g.ellipse(x + lean, 1023 - l, 6, 27, lean * 0.006, 0, 7); g.fill(); } }
  });
  const cards = cardsOf({ corn: [0, 0, 0.375, 1], corn2: [0.375, 0, 0.75, 1], grass: [0.75, 0.5, 1, 1], reeds: [0.75, 0, 1, 0.5] });
  const still = leafMaterial(plants), swaying = leafMaterial(plants), wind = { value: 0 }, looks = swaying.onBeforeCompile;
  swaying.onBeforeCompile = s => {                           // only the tops move
    looks(s);
    s.uniforms.wind = wind;
    s.vertexShader = 'uniform float wind;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat gust = sin(wind * 0.35 + instanceMatrix[3].z * 0.05) * 0.5 + 0.6; transformed.x += position.y * position.y * 0.09 * gust * sin(wind * 1.7 + instanceMatrix[3].x * 0.9 + instanceMatrix[3].z * 0.45);');
  };
  swaying.customProgramCacheKey = () => 'sway';
  const crops = [[], []];
  for (let r = 0; r < 11; r++) for (let z = -66; z < 64; z += r < 4 ? 0.42 : 0.8) { const x = CORN - 0.35 - r * 0.78 + rnd(-0.1, 0.1); crops[Math.floor(rnd(2))].push([x, -0.05, z + rnd(-0.14, 0.14), rnd(6.3), rnd(0.85, 1.15), rnd(1.9, 2.5), rnd(0.45, 0.85)]); }
  for (let i = 0; i < 700; i++) { const z = rnd(64, 170) * (i % 2 ? 1 : -1); crops[i % 2].push([CORN - 0.3 - rnd(4), -0.05, z, rnd(6.3), 1.4, rnd(2, 2.5), rnd(0.4, 0.7)]); }
  crops.forEach((at, i) => many(cards([['corn' + (i ? '2' : ''), 0.92, 1, 0, 0, 0, 0], ['corn' + (i ? '2' : ''), 0.92, 1, 0, 0, 0, 1.57]]), swaying, at));
  const inside = new T.Mesh(new T.PlaneGeometry(600, 2.1), new T.MeshBasicMaterial({ color: 0x050505 }));      // nobody sees through it
  inside.rotation.y = Math.PI / 2; inside.position.set(CORN - 8.9, 1, 0); night.add(inside);
  const cross = cell => cards([[cell, 1, 1, 0, 0, 0, 0], [cell, 1, 1, 0, 0, 0, 1.57]]), tuft = [], reed = [];
  for (let i = 0; i < 3000; i++) { const z = rnd(-66, 66), east = i % 3, x = east ? rnd(6, 10.4) : rnd(-7.7, -5.3); tuft.push([x, ground(x) - 0.05, z, rnd(6.3), rnd(0.5, 1.5), rnd(0.15, 0.6), rnd(0.22, 0.6)]); }
  for (let i = 0; i < 170; i++) { const x = rnd(6.9, 8.2); reed.push([x, ground(x) - 0.05, rnd(-66, 66), rnd(6.3), rnd(0.6, 0.9), rnd(0.9, 1.5), rnd(0.4, 0.8)]); }
  many(cross('grass'), still, tuft);
  many(cross('reeds'), swaying, reed);
  solid.push([X - 40, -90, X + CORN, 90, 2.2]);
  kit.blocker(X + CORN - 6, 0, -60, X + CORN - 0.3, 2.1, 60, 0x6e6040);

  // Bales left in the field
  const bale = new T.CylinderGeometry(0.78, 0.78, 1.25, 18), baleM = std({ map: straw, roughness: 0.95 }), bales = [];
  bale.rotateZ(Math.PI / 2);
  for (let i = 0; i < 16; i++) bales.push([rnd(17, 95), 0.72, rnd(-95, 60), rnd(-0.5, 0.5), 1, 1, rnd(0.8, 1.1)]);
  many(bale, baleM, bales, true);

  // ---- Fence and poles
  const wood = std({ color: 0x4a4032, roughness: 0.95 }), zinc = std({ color: 0x8b9195, metalness: 0.35, roughness: 0.42 }), wires = [], thread = (a, b) => wires.push(...a, ...b);
  for (let z = -70; z < 70; z += 4) {
    cyl(0.05, 0.06, 1.4, wood, FENCE, 0.5, z, null, 7).rotation.set(rnd(-0.07, 0.07), 0, rnd(-0.07, 0.07));
    for (const h of [0.45, 0.8, 1.12]) thread([FENCE, h, z], [FENCE, h - 0.02, z + 4]);
  }
  solid.push([X + FENCE - 0.12, -90, X + FENCE + 1, 90, 1.2]);
  const poles = [-210, -165, -120, -78, -36, 6, 48, 90, 135, 180], PX = 11.4;
  poles.forEach((z, i) => {
    const lean = rnd(-0.05, 0.05), near = Math.abs(z) < 80;
    cyl(0.1, 0.14, 9, wood, PX, 4.2, z, near ? null : night, 9).rotation.z = lean;
    box(1.7, 0.1, 0.09, wood, PX - lean * 8, 8.2, z, near ? null : night, 0);
    if (!near) night.children.slice(-2).forEach(o => { o.position.x = o.position.x > X / 2 ? o.position.x - X : o.position.x; });
    if (i) for (const k of [-0.75, 0.75]) for (let q = 0; q < 10; q++) { const p = t => [PX + k, 8.3 - 3.4 * t * (1 - t), poles[i - 1] + (z - poles[i - 1]) * t]; thread(p(q / 10), p((q + 1) / 10)); }
  });
  const wireG = new T.BufferGeometry();
  wireG.setAttribute('position', new T.Float32BufferAttribute(wires, 3));
  night.add(new T.LineSegments(wireG, new T.LineBasicMaterial({ color: 0x0c0e11 })));

  // ---- Far away: trees along the horizon, a farm with one lamp, the sky with a moon behind torn clouds
  const dark = c => new T.MeshBasicMaterial({ color: c, fog: false });
  const hedge = tiled(2048, 128, g => { g.clearRect(0, 0, 2048, 128); g.fillStyle = '#fff'; g.fillRect(0, 104, 2048, 24); for (let i = 0; i < 420; i++) { const x = (i % 3 ? rnd(300, 900) : rnd(2048)) + (i % 2 ? 900 : 0), r = rnd(7, 27); for (const a of [0, 2048, -2048]) { g.beginPath(); g.arc(x + a, 108 - r * rnd(0.4, 1.7), r, 0, 7); g.fill(); } } });
  hedge.repeat.set(3, 1);
  const ring = new T.Mesh(new T.CylinderGeometry(310, 310, 15, 48, 1, true), new T.MeshBasicMaterial({ color: 0x090c10, map: hedge, alphaTest: 0.5, side: T.BackSide, fog: false }));
  ring.position.y = 6; ring.renderOrder = 3; night.add(ring);
  const FARM = [118, -135], put = (w, h, d, x, y, z, c, turn = 0) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), dark(c)); o.position.set(FARM[0] + x, y, FARM[1] + z); o.rotation.z = turn; night.add(o); return o; };
  put(13, 5.5, 18, 0, 2.7, 0, 0x0b0c0e); put(8.4, 0.3, 18.6, -3.3, 6.9, 0, 0x08090b, 0.62); put(8.4, 0.3, 18.6, 3.3, 6.9, 0, 0x08090b, -0.62); put(8, 4, 7, -24, 2, 8, 0x0a0b0d); put(9, 2.2, 7.6, -24, 5, 8, 0x08090b);
  for (const [x, h] of [[11, 12], [16, 9.5]]) { const o = new T.Mesh(new T.CylinderGeometry(2.2, 2.2, h, 16), dark(0x0c0e11)); o.position.set(FARM[0] + x, h / 2, FARM[1] - 4); night.add(o); }
  put(0.9, 1, 0.1, -25.5, 2, 11.6, 0x8a5a22);
  glow(0xffa850, 13, FARM[0] - 10, 7, FARM[1] + 10, 0.8);
  const clouds = tiled(1024, 512, g => {
    const s = g.createLinearGradient(0, 0, 0, 512);
    s.addColorStop(0, '#1c2430'); s.addColorStop(0.32, '#2b3644'); s.addColorStop(0.49, '#5b6470'); s.addColorStop(0.52, '#5b6470');
    g.fillStyle = s; g.fillRect(0, 0, 1024, 512);
    const puff = (x, y, rx, ry, c) => { for (const a of [0, 1024, -1024]) { g.save(); g.translate(x + a, y); g.scale(1, ry / rx); const q = g.createRadialGradient(0, 0, 1, 0, 0, rx); q.addColorStop(0, c); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore(); } };
    for (let i = 0; i < 330; i++) { g.fillStyle = `rgba(215,225,240,${rnd(0.15, 0.8)})`; const q = rnd(0.7, 1.7); g.fillRect(rnd(1024), rnd(10, 205), q, q); }
    puff(560, 252, 240, 42, 'rgba(200,140,90,.6)');          // the town, to the west
    for (let i = 0; i < 95; i++) { const y = rnd(40, 252), r = rnd(50, 190); puff(rnd(1024), y, r, r * (0.07 + 0.16 * (1 - y / 260)), i % 5 < 3 ? 'rgba(13,17,24,.55)' : 'rgba(120,135,158,.26)'); }
    puff(840, 188, 95, 62, 'rgba(205,220,245,.62)'); puff(840, 188, 24, 24, 'rgba(255,255,255,.95)'); puff(862, 199, 120, 11, 'rgba(18,23,31,.8)'); puff(800, 180, 90, 6, 'rgba(18,23,31,.7)');
  });
  const sky = new T.Mesh(new T.SphereGeometry(480, 40, 24), new T.MeshBasicMaterial({ map: clouds, side: T.BackSide, fog: false, depthWrite: false }));
  sky.renderOrder = 4;
  night.add(sky);
  const mist = [];                                           // lies low over the field and drifts
  for (let i = 0; i < 9; i++) { const o = glow(0x8fa3bd, 1, rnd(20, 105), rnd(0.6, 1.8), rnd(-120, 70), rnd(0.05, 0.1)); o.scale.set(rnd(50, 95), rnd(3.5, 7), 1); o.userData.x = o.position.x; mist.push(o); }

  // ---- The search line: firemen and volunteers, one beside the other, each with a lamp
  const person4 = painted(64, 128, g => { g.fillStyle = '#0a0d12'; g.beginPath(); g.arc(32, 14, 9, 0, 7); g.fill(); g.beginPath(); g.moveTo(17, 28); g.lineTo(47, 28); g.lineTo(44, 76); g.lineTo(46, 127); g.lineTo(35, 127); g.lineTo(32, 82); g.lineTo(28, 127); g.lineTo(17, 127); g.lineTo(20, 76); g.fill(); g.fillStyle = '#8d9468'; g.fillRect(19, 44, 26, 4); g.fillRect(20, 60, 24, 4); g.fillRect(22, 29, 3, 16); g.fillRect(39, 29, 3, 16); });      // the bands of a vest
  const LINE = 20, card = new T.PlaneGeometry(0.85, 1.75), shapes4 = new T.InstancedMesh(card.translate(0, 0.875, 0), new T.MeshBasicMaterial({ color: 0xffffff, map: person4, alphaTest: 0.5 }), LINE);
  const pool = new T.PlaneGeometry(1, 1); pool.rotateX(-Math.PI / 2);
  const lights4 = new T.InstancedMesh(pool, new T.MeshBasicMaterial({ color: new T.Color(1.5, 1.42, 1.2), map: round, blending: T.AdditiveBlending, transparent: true, depthWrite: false }), LINE);
  shapes4.frustumCulled = lights4.frustumCulled = false;
  night.add(shapes4, lights4);
  const line4 = Array.from({ length: LINE }, (_, i) => ({ x: 16.5 + i * 4.3 + rnd(-0.9, 0.9), z: rnd(-3, 3), own: rnd(6.3), lamp: glow(0xf3eedb, 1, 0, 1.1, 0, 0.9), air: glow(0xb9c0c4, 1, 0, 0.8, 0, 0.1) })), matrix = new T.Object3D();
  function search(time) {
    const lap = (time * 0.42 + 28) % 260, front = lap < 130 ? 35 - lap : lap - 225, way = lap < 130 ? -1 : 1;      // up the field and back again
    line4.forEach((p, i) => {
      const halt4 = Math.sin(time * 0.13 + p.own * 3) * 1.8, x = p.x + Math.sin(time * 0.09 + p.own) * 0.8, z = front + p.z + halt4, look = Math.sin(time * 0.5 + p.own * 2) * 0.9;
      matrix.position.set(x, 0, z); matrix.rotation.set(0, Math.atan2(body.x - X - x, body.z - z), 0); matrix.scale.setScalar(1); matrix.updateMatrix(); shapes4.setMatrixAt(i, matrix.matrix);
      const lx = x + Math.sin(look) * 4, lz = z + Math.cos(look) * 4.4 * way;
      matrix.position.set(lx, 0.06, lz); matrix.rotation.set(0, Math.atan2(lx - x, lz - z), 0); matrix.scale.set(4, 1, 8); matrix.updateMatrix(); lights4.setMatrixAt(i, matrix.matrix);
      const to = Math.hypot(body.x - X - x, body.z - z) || 1, facing4 = Math.max(0, (Math.sin(look) * (body.x - X - x) + Math.cos(look) * way * (body.z - z)) / to);
      p.lamp.position.set(x + Math.sin(look) * 0.35, 1.05, z + Math.cos(look) * 0.35 * way);
      p.lamp.scale.setScalar(0.7 + 3 * facing4 ** 3 + to * 0.014);
      p.lamp.material.opacity = 0.6 + 0.4 * facing4;
      p.air.position.set(lx, 0.7, lz);
      p.air.scale.set(9, 2.6, 1);
    });
    shapes4.instanceMatrix.needsUpdate = lights4.instanceMatrix.needsUpdate = true;
  }
  // The truck of the fire department at the far side of the field
  put(2.4, 2.3, 6.5, 96 - FARM[0], 1.5, 22 - FARM[1], 0x0d0a0a);
  const truck = glow(0xff9a20, 5, 96, 3, 22), truckLamps = [glow(0xf4f1e6, 2.6, 94.6, 1.1, 18.6, 0.7), glow(0xf4f1e6, 2.6, 97.2, 1.1, 18.6, 0.7)];

  // ---- Patrol cars. flash: its light bar is on; lit: its lamps are.
  const OWN = { x: 1.9, z: 27 }, bars = [], shine = [], mine = [];
  function park(unit, x, z, turn, { lit = true, flash = false, wide = 0.98, long = 2.5 } = {}) {
    const g = group(x, 0, z, turn), bar = flash ? [] : null, c = Math.cos(turn), s = Math.sin(turn), at = (a, b) => [x + a * c + b * s, z - a * s + b * c], own = unit === OFFICER.unit;
    buildCruiser(kit, g, { unit, lit, bar });
    const a = Math.abs(c) * wide + Math.abs(s) * long, b = Math.abs(s) * wide + Math.abs(c) * long;
    stop(x - a, z - b, x + a, z + b, 1.4, 0x0d0e11);
    if (lit) for (const [[px4, py, pz], color, size, power] of [[CRUISER.front, 0xf2f5ff, 1.05, 0.95], [CRUISER.back, 0xff2414, 0.5, 0.5]]) for (const k of [-1, 1]) {
      const [gx, gz] = at(k * (px4 - 0.05), pz + Math.sign(pz) * 0.14), o = glow(color, size, gx, py, gz);
      shine.push({ o, size, power, dx: s * Math.sign(pz), dz: c * Math.sign(pz) });
      if (own) mine.push(o);
    }
    if (own) for (const k of [-1, 1]) { const cone = new T.ConeGeometry(2.6, 17, 32, 1, true); cone.translate(0, -8.5, 0); const o = new T.Mesh(cone, beamM); o.scale.z = 0.45; o.rotation.x = Math.PI / 2 - 0.02; o.position.set(x + k * 0.57, CRUISER.front[1], z + CRUISER.front[2]); night.add(o); mine.push(o); }
    if (flash) bars.push({ bar, off: bars.length * 0.31, lamps: [-1, 1].map(k => { const [gx, gz] = at(k * 0.375, 0.2); return glow(k < 0 ? 0x3f6dff : 0xff2a1c, 2.4, gx, 1.6, gz); }), air: glow(0xffffff, 11, x, 1.9, z) });
  }
  park('17', OWN.x, OWN.z, 0);
  park('31', 4.35, 12.5, 0.04, { flash: true });
  park('40', -3.7, 3, Math.PI, { flash: true });
  park('21', 0.4, -31, Math.PI / 2 - 0.12, { flash: true });
  park('23', 4.15, -12, -0.09, { lit: false, wide: 1.1, long: 2.6 });               // Mercer's: dark, shut

  // ---- Round the car of Unit 23: tape on stands, cones, the flood lamp with its generator
  const TAPE = [[1.75, -7.4], [1.75, -12], [1.75, -16.8], [6.3, -16.8], [6.3, -7.4]], yellow = std({ side: T.DoubleSide, roughness: 0.5, map: tiled(1024, 64, g => { g.fillStyle = '#c9a51e'; g.fillRect(0, 0, 1024, 64); g.fillStyle = '#14130f'; g.font = `700 44px ${FONT}`; g.textBaseline = 'middle'; g.fillText('POLICE LINE   DO NOT CROSS', 40, 34, 880); }) });
  TAPE.forEach(([x, z], i) => {
    const [x1, z1] = TAPE[(i + 1) % TAPE.length], l = Math.hypot(x1 - x, z1 - z), y = ground(x);
    cyl(0.016, 0.016, 1.05, zinc, x, y + 0.52, z, null, 8); cyl(0.13, 0.15, 0.03, M.china && wood, x, y + 0.02, z, null, 14);
    const rows = [0, 1].map(k => Array.from({ length: 13 }, (_, q) => { const t = q / 12, sag = 0.12 * 4 * t * (1 - t); return [x + (x1 - x) * t + Math.sin(q * 1.7 + i) * 0.012, 0.94 - sag + k * 0.075, z + (z1 - z) * t]; }));
    const o = new T.Mesh(surface(rows, (p, a, b) => [b / 12 * l / 1.2, a]), yellow);
    night.add(o);
    solid.push([X + Math.min(x, x1) - 0.05, Math.min(z, z1) - 0.05, X + Math.max(x, x1) + 0.05, Math.max(z, z1) + 0.05, 1]);
  });
  const orange = std({ color: 0xc04e16, roughness: 0.6 }), pale = std({ color: 0xc4c2b8, roughness: 0.5 }), rubber = std({ color: 0x16171a, roughness: 0.6 });
  const cone = (x, z) => { box(0.36, 0.03, 0.36, rubber, x, 0.02, z, null, 0); for (const [y, h, a, b, m] of [[0.17, 0.28, 0.095, 0.14, orange], [0.38, 0.14, 0.072, 0.095, pale], [0.55, 0.2, 0.035, 0.072, orange]]) cyl(a, b, h, m, x, y, z, null, 16); };
  for (const [x, z] of [[1.2, -5.6], [1.35, -18.6], [-3.1, -36.6], [-1, -37], [1.2, -36.8], [3.3, -36.5], [5.2, -36.8], [0.2, 33.5], [2.4, 34.5], [4.3, 35.2]]) cone(x, z);
  solid.push([X - 9, NORTH - 1, X + 11, NORTH + 0.35, 0.6], [X - 9, SOUTH, X + 11, SOUTH + 2, 0.01]);
  const TOWER = [-4.7, -9.5], lamp4 = std({ color: 0x25272a, roughness: 0.5 });
  cyl(0.03, 0.035, 3.2, lamp4, TOWER[0], 1.75, TOWER[1], null, 10);
  for (let k = 0; k < 3; k++) { const a = k * 2.09 + 0.5, o = cyl(0.018, 0.018, 1.25, lamp4, TOWER[0] + Math.sin(a) * 0.38, 0.5, TOWER[1] + Math.cos(a) * 0.38, null, 8); o.rotation.set(-Math.cos(a) * 0.65, 0, Math.sin(a) * 0.65); }
  box(1.1, 0.05, 0.05, lamp4, TOWER[0], 3.3, TOWER[1], null, 0).rotation.y = Math.PI / 2;
  const floods = [-0.38, 0.38].map(k => { const g = group(TOWER[0] + 0.08, 3.42, TOWER[1] + k, Math.PI / 2 + k * 0.3); g.rotation.order = 'YXZ'; g.rotation.x = 0.42; box(0.42, 0.3, 0.1, lamp4, 0, 0, -0.03, g, 0.01); const l = box(0.36, 0.24, 0.02, glowing(0xfff6e2), 0, 0, 0.03, g, 0); l.castShadow = false; return glow(0xfff0d2, 3, TOWER[0] + 0.25, 3.4, TOWER[1] + k, 0.75); });
  stop(TOWER[0] - 0.4, TOWER[1] - 0.4, TOWER[0] + 0.4, TOWER[1] + 0.4, 1, 0x25272a);
  { const g = group(-4.9, 0, -7.6, 0.2); box(0.62, 0.36, 0.44, std({ color: 0x8c1f17, roughness: 0.5 }), 0, 0.3, 0, g, 0.03); box(0.5, 0.12, 0.36, rubber, 0, 0.52, 0, g, 0.03); for (const s of [-1, 1]) { cyl(0.013, 0.013, 0.7, zinc, 0, 0.62, s * 0.24, g, 8).rotation.z = Math.PI / 2; for (const k of [-0.33, 0.33]) cyl(0.013, 0.013, 0.6, zinc, k, 0.32, s * 0.24, g, 8); } stop(-5.25, -7.9, -4.55, -7.3, 0.6, 0x8c1f17); }
  // Road flares at both ends: a red fire and what it lights
  const flares = [[-2, -35.4], [2.4, -35.7], [-1.4, 34.6], [-3, 32.8]].map(([x, z], i) => {
    const o = cyl(0.013, 0.013, 0.24, std({ color: 0x8a1a14, roughness: 0.7 }), x, 0.02, z, null, 8); o.rotation.set(Math.PI / 2, 0, i * 0.9);
    const p = new T.Mesh(new T.PlaneGeometry(5.5, 5.5), new T.MeshBasicMaterial({ color: 0x8c1c10, map: round, blending: T.AdditiveBlending, transparent: true, depthWrite: false })); p.rotation.x = -Math.PI / 2; p.position.set(x, 0.03, z); night.add(p);
    return { p, core: glow(0xffd0c0, 0.28, x, 0.06, z), fire: glow(0xff3018, 1.7, x, 0.12, z), smoke: glow(0x7a2418, 3.4, x + 0.3, 1.1, z, 0.12), own: i * 1.7 };
  });

  // The sergeant's desk is the lid of his trunk: a map of the county, a lantern, a clipboard
  const sheet4 = kit.plane(0.66, 0.43, std({ roughness: 0.85, map: painted(920, 600, (g, w, h) => {
    g.fillStyle = '#c9c4ae'; g.fillRect(0, 0, w, h);
    const P = p => [(p[0] - 700) * 1.05, (p[1] - 180) * 0.9];
    g.lineCap = g.lineJoin = 'round';
    for (const [list, c, l] of [[COUNTY.water.map(r => r.points), '#8fa9b8', 13], [COUNTY.roads.map(r => r.points), '#5d5747', 5]]) for (const r of list) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); r.forEach((p, i) => i ? g.lineTo(...P(p)) : g.moveTo(...P(p))); g.stroke(); }
    g.strokeStyle = 'rgba(60,55,45,.35)'; g.lineWidth = 2; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(i * w / 6, 0); g.lineTo(i * w / 6, h); g.stroke(); } for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(0, i * h / 4); g.lineTo(w, i * h / 4); g.stroke(); }
    g.strokeStyle = '#a02a1c'; g.lineWidth = 7; g.strokeRect(P([1130, 0])[0], h / 4, w / 3, h / 2);
  }) }), X - 4.08, 1.006, 0.95);
  sheet4.rotation.set(-Math.PI / 2, 0, Math.PI);
  sheet4.renderOrder = 1;
  box(0.23, 0.012, 0.31, rubber, -3.18, 1.006, 0.82, null, 0).rotation.y = 0.3;
  cyl(0.055, 0.065, 0.05, rubber, -2.98, 1.02, 1.12, null, 16); cyl(0.045, 0.045, 0.11, glowing(0xffe6b4), -2.98, 1.1, 1.12, null, 16).castShadow = false; cyl(0.06, 0.05, 0.03, rubber, -2.98, 1.17, 1.12, null, 16);
  glow(0xffd894, 0.8, -2.98, 1.09, 1.12, 0.55);
  { const p = new T.Mesh(new T.PlaneGeometry(1.9, 1.3), new T.MeshBasicMaterial({ color: 0x6a512c, map: round, blending: T.AdditiveBlending, transparent: true, depthWrite: false })); p.rotation.x = -Math.PI / 2; p.position.set(-3.25, 1.014, 1.05); night.add(p); }

  // ---- Who is here, and what they do (officer.js, Round). The lines from one post to the next are free.
  const light = { beam: beamM, round };
  const staff = {
    boyd: officers.crew(kit, X, { person: 'boyd', light, posts: [
      [1, -9.4, [[3.4, 0.9, -11.5], [3.2, 0.2, -10], [4, 0.8, -13.4]], 0.1], [1, -14.2, [[3.3, 0.8, -13], [3.4, 0.2, -14.2], [0.6, 0, -16]], 0.16], [0.9, -19.4], [4.9, -18.6, [[8, -0.3, -20], [7, -0.4, -16.5], [20, 0.5, -30]], 0.1],
      [0.9, -19.4], [0.8, -5.4], [4.4, -5.6, [[7.6, -0.4, -4], [5, 0.4, -9], [22, 0.6, 0]], 0.08], [0.8, -5.4]] }),
    whelan: officers.crew(kit, X, { person: 'whelan', usual: 'calm', posts: [
      [-3.95, 0.16, [[-4.1, 0.95, 1.05], [-3.5, 0.95, 1.05], [-4, 0.95, 0.9]], 0.24, 'counter'], [-1.7, -1.2, [[30, 1, -30], [45, 1, 5], [4, 1, -11]], 0, 'radio'], [-0.4, 1.6, [[3, 1.2, -10], [0.5, 1, -28], [1.8, 1, 24]], 0, 'radio'], [-1.7, -1.2]] }),
    tran: officers.crew(kit, X, { person: 'tran', light, posts: [
      [-4.4, -21.5, [[-8.6, 1.3, -23], [-8.4, 0.6, -20], [-8.6, 1.6, -25.5]], 0.04], [-4.5, -26.6, [[-8.5, 0.3, -27.5], [-8.6, 1.4, -25], [-7, -0.3, -26]], 0.14], [-3.6, -34.4, [[-2, 0.2, -50], [-8.6, 1.3, -37], [3, 0.4, -60]]], [4.6, -34.2, [[1, 0.3, -60], [16, 0.5, -45], [2.4, 0, -35.7]]],
      [4.8, -26.4, [[25, 0.8, -20], [9.6, 0.6, -28], [7.4, -0.4, -25]]]] })
  };
  staff.whelan.who.counter = 1.03;

  function wire({ pointLight, things }) {
    things.push({ at: () => new T.Vector3(X + OWN.x - 0.9, 1.1, Math.max(OWN.z - 1.2, Math.min(OWN.z + 1, body.z))), reach: 2, text: () => 'Get in the car', use() { car.getIn(); } });
    for (const k in staff) staff[k].begin(things);
    const L = { flood: pointLight(0xfff0d8, 1.7, 48, X + TOWER[0] + 0.3, 3.42, TOWER[1]), beacon: pointLight(0xff2a1c, 0, 52, X - 3.7, 2.2, 2.8), head: pointLight(0xf4f3ea, 6, 60, X + OWN.x, 0.86, OWN.z - 2.75) };
    L.flood.shadow.camera.near = 0.3;
    L.beacon.decay = 1.2;
    L.head.decay = LOW_BEAM;
    L.head.shadow.camera.near = 0.05;
    L.head.shadow.normalBias = 0.05;
    let told = -99, pulse = 0, red = false;
    return {
      doors: {}, lights: [L.flood, L.beacon, L.head], dry: true, whereIs: () => 'field', choose: () => [L.flood, L.beacon, L.head],
      update(dt, time) {
        for (const k in staff) staff[k].update(dt);
        wind.value = time;
        search(time);
        bars.forEach(({ bar, off, lamps, air }, i) => {      // twice blue, twice red; every car at its own moment
          const f = (time * 1.25 + off) % 1, on = f >= 0.5, p = Math.max(0, Math.sin(f * 8 * Math.PI)) ** 0.6;
          bar.forEach((m, k) => m.material.color.setHex(k ? 0xff2a1c : 0x3f6dff).multiplyScalar(0.16 + ((k === 1) === on ? 1.5 * p : 0)));
          lamps.forEach((o, k) => { o.material.opacity = (k === 1) === on ? p : 0; });
          air.material.color.setHex(on ? 0xff2a1c : 0x3f6dff);
          air.material.opacity = 0.16 * p;
          if (i === 1) { red = on; pulse = p; }              // the sergeant's car lights the place
        });
        L.beacon.color.setHex(red ? 0xff2a1c : 0x3f6dff);
        L.beacon.power4 = 0.03 + 1.15 * pulse;
        for (const { p, core, fire, smoke, own } of flares) { const k = 0.75 + 0.25 * Math.sin(time * 23 + own) * Math.sin(time * 9.1 + own * 2); p.material.opacity = 0.75 * k; core.material.opacity = k; fire.scale.setScalar(1.2 + 0.7 * k); smoke.position.x += (Math.sin(time * 0.5 + own) * 0.02) * dt; }
        for (const o of mist) o.position.x = o.userData.x + Math.sin(time * 0.02 + o.userData.x) * 14;
        truck.material.opacity = Math.max(0, Math.sin(time * 5.5)) ** 3;
      },
      get flash() { return { color: red ? 0xff2a1c : 0x3f6dff, power: pulse * 0.35 }; },
      see: () => ({ field: true }),
      seated(yes) { for (const o of mine) o.visible = !yes; },
      brightness: () => 0.3,
      haze: () => NIGHT_FIELD.haze,
      eyes: { dark: 2.2, lit: 2.0, reach: 2 },
      air: { far: NIGHT_FIELD.seen, near: NIGHT_FIELD.near, thick: NIGHT_FIELD.far },
      surface: p => { const x = p.x - X; return Math.abs(x) < 3.3 ? 'asphalt' : x > -5.5 && x < 6 ? 'gravel' : 'grass'; },
      dim() {
        for (const { o, size, power, dx, dz } of shine) {    // the glow of a lamp is seen only by somebody it shines at
          const x = camera.position.x - X - o.position.x, y = camera.position.y - o.position.y, z = camera.position.z - o.position.z, k = Math.max(0, Math.min(1, ((dx * x + dz * z) / Math.hypot(x, y, z) - 0.35) / 0.55)), soft = k * k * (3 - 2 * k);
          o.material.opacity = power * soft;
          o.scale.setScalar(size * (0.4 + 0.6 * soft));
        }
        for (const o of floods) { const x = camera.position.x - X - o.position.x; o.material.opacity = 0.75 * Math.max(0.12, Math.min(1, x / 3)); }
        sky.material.color.setScalar(NIGHT_FIELD.sky);
        fog.color.setHex(NIGHT_FIELD.fog);
        sky.position.set(body.x - X, 0, body.z);
        sky.rotation.y = time * 0.0008;
        if (body.z > SOUTH - 0.6 && time - told > 12) { told = time; car.tell('County Road 6', 'Nothing that way but dark road. The others are behind you.', 4); }
      }
    };
  }
  return { X, parts: ['field'], partOf: () => 'field', leaves: [], folk: Object.fromEntries(Object.entries(staff).map(([k, v]) => [k, v.folk])), wire, kept: [night], hits, ground: p => ground(p.x - X), arrive: [X + OWN.x - 2.2, OWN.z - 1.9],
    parked: { wild: true, x: X + OWN.x, z: OWN.z, turn: 0, box: [X + OWN.x - 1.3, OWN.z - 2.7, X + OWN.x + 1.3, OWN.z + 2.7] } };
}
