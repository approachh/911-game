// Route 9 in the woods, at night: two lanes, a guardrail over a drop on one side, a ditch, a wire fence and power lines on the other.
// The officer's car stands with its lamps on; ahead is a car somebody has left. Built like the motel, at x = ROAD_X.
// The road runs along z, and north is -z. What can be walked on is 86 m long. The rest is only there to be seen: past
// STRAIGHT the road bends and climbs away between the trees, so its end is never in sight.
const ROAD_X = 600;
const NIGHT_ROAD = { haze: 0.075, fog: 0x0b0e13, near: 12, far: 200, sky: 0.15, seen: 420 };   // haze: light from the sky; seen: how far the camera draws
function buildRoad(kit) {
  const { T, M, std, glowing, painted, scene, solid } = kit, X = ROAD_X;
  const { box, cyl, group, stop, FONT, patrolCar } = placeKit(kit, X);
  let seed = 9;                                              // the same woods every time
  const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = seed / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
  const night = new T.Group();                               // everything that is not merged with the building
  night.position.x = X;
  scene.add(night);

  // ---- The lie of the land
  const STRAIGHT = 56, NORTH = -44, SOUTH = 43, RAIL = -6, FENCE = 10.4;
  const past = z => Math.max(0, Math.abs(z) - STRAIGHT);
  const bend = z => (z < 0 ? -0.0021 : 0.0017) * past(z) ** 2;
  const climb = z => 5 * (1 - Math.cos(Math.min(1, past(z) / 150) * Math.PI)) / 2;
  function ground(x) {                                       // height across the road
    if (x > 6.7 && x < 9.7) return -0.5 * Math.sin((x - 6.7) / 3 * Math.PI) ** 2;
    if (x >= 9.7) return Math.min(2.6, (x - 9.7) * 0.13);
    if (x < -6.4) return -Math.min(5, (-6.4 - x) * 0.36);
    return 0;
  }
  const put = (x, z, y = 0) => [x + bend(z), ground(x) + climb(z) + y, z];
  // A surface from rows of points; leave: quads that are left out.
  function surface(rows, uv = () => [0, 0], leave = () => false) {
    const g = new T.BufferGeometry(), p = [], u = [], index = [], n = rows[0].length;
    rows.forEach((row, i) => row.forEach((v, j) => { p.push(...v); u.push(...uv(v, i, j)); }));
    for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j + 1 < n; j++) if (!leave(i, j)) { const a = i * n + j; index.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
  }
  const line = (from, to, step) => { const l = []; for (let v = from; v < to; v += step) l.push(v); return l.concat(to); };
  const along = [...line(-236, -64, 6), ...line(-60, 60, 2), ...line(64, 236, 6)];
  function strip(across, m, lift, u, v, rough = 0) {
    const rows = along.map(z => across.map((x, j) => { const edge = j === 0 || j === across.length - 1; return put(x + (edge ? rnd(-rough, rough) : 0), z, lift); }));
    const o = new T.Mesh(surface(rows, (p, i, j) => [across[j] / u, along[i] / v]), m);
    o.receiveShadow = true;
    night.add(o);
    return o;
  }
  const tiled = (w, h, draw) => { const t = painted(w, h, draw); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; };
  const speck = (g, w, h, n, colors, most) => { for (let i = 0; i < n; i++) { g.fillStyle = colors[Math.floor(rnd(colors.length))]; const s = rnd(1, most); g.fillRect(rnd(w), rnd(h), s, s * rnd(0.6, 1.2)); } };

  // Asphalt, 8.6 m wide: worn where the wheels run, cracked and mended with tar, two yellow lines, a white one at each edge.
  const WIDE = 8.6, px = 1024 / WIDE;
  const wear = g => {
    for (const lane of [-1.8, 1.8]) for (const wheel of [-0.8, 0.8]) {
      const c = (lane + wheel + WIDE / 2) * px, s = g.createLinearGradient(c - 46, 0, c + 46, 0);
      s.addColorStop(0, 'rgba(0,0,0,0)'); s.addColorStop(0.5, 'rgba(0,0,0,.34)'); s.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = s; g.fillRect(c - 46, 0, 92, 1024);
    }
  };
  const asphalt = tiled(1024, 1024, g => {
    g.fillStyle = '#5a5b5c'; g.fillRect(0, 0, 1024, 1024);
    speck(g, 1024, 1024, 26000, ['rgba(20,20,22,.5)', 'rgba(150,150,148,.35)', 'rgba(95,92,86,.5)'], 3);
    wear(g);
    g.lineCap = g.lineJoin = 'round';
    const crack = (x, y, dx, dy, n, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); for (let i = 0; i < n; i++) g.lineTo(x += dx + rnd(-9, 9), y += dy + rnd(-9, 9)); g.stroke(); };
    for (let i = 0; i < 5; i++) crack(rnd(1024), rnd(700), rnd(-2, 2), 15, 18, 5, 'rgba(14,14,15,.8)');      // tar
    crack(0, 640, 26, 0, 42, 6, 'rgba(14,14,15,.75)');
    for (let i = 0; i < 16; i++) crack(rnd(1024), rnd(1024), rnd(-9, 9), rnd(-9, 9), 14, 1.4, 'rgba(10,10,11,.75)');
    g.fillStyle = 'rgba(30,31,33,.55)'; g.fillRect(610, 180, 250, 210);                                        // a patch
    const mark = (x, w, c) => { g.fillStyle = c; g.fillRect((x + WIDE / 2 - w / 2) * px, 0, w * px, 1024); };
    mark(-0.13, 0.1, '#a8893a'); mark(0.13, 0.1, '#a8893a'); mark(-3.65, 0.12, '#b7b7af'); mark(3.65, 0.12, '#b7b7af');
    for (const x of [-3.65, -0.13, 0.13, 3.65]) for (let i = 0; i < 420; i++) { g.fillStyle = 'rgba(66,66,66,.75)'; g.fillRect((x + WIDE / 2) * px + rnd(-9, 8), rnd(1024), rnd(1, 4), rnd(1, 7)); }
  });
  const wetness = tiled(256, 256, g => {                     // how rough: dark is wet
    g.fillStyle = '#f0f0f0'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 26; i++) { const x = rnd(256), y = rnd(256), r = rnd(12, 50), s = g.createRadialGradient(x, y, 1, x, y, r); s.addColorStop(0, 'rgba(172,172,172,.7)'); s.addColorStop(1, 'rgba(172,172,172,0)'); g.fillStyle = s; for (const a of [0, 256, -256]) g.fillRect(x - r, y - r + a, r * 2, r * 2); }
  });
  const gravel = tiled(512, 512, g => {
    g.fillStyle = '#4b463d'; g.fillRect(0, 0, 512, 512);
    speck(g, 512, 512, 9000, ['#6b655a', '#38342d', '#7d786c', '#555047', '#2a2723'], 7);
  });
  const litter = tiled(1024, 1024, g => {                    // dead grass, needles, old leaves
    g.fillStyle = '#2f2c20'; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 70; i++) { const x = rnd(1024), y = rnd(1024), r = rnd(50, 170), s = g.createRadialGradient(x, y, 1, x, y, r); s.addColorStop(0, i % 2 ? 'rgba(20,20,14,.6)' : 'rgba(64,60,38,.45)'); s.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2); }
    for (let i = 0; i < 15000; i++) { const x = rnd(1024), y = rnd(1024), a = rnd(6.3), l = rnd(5, 20); g.strokeStyle = ['#575135', '#3d3b26', '#1f1d14', '#6a5f3e', '#38402a'][Math.floor(rnd(5))]; g.lineWidth = rnd(0.7, 1.8); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    for (let i = 0; i < 700; i++) { g.fillStyle = ['#5b3c22', '#6b4a28', '#40291a'][Math.floor(rnd(3))]; g.beginPath(); g.ellipse(rnd(1024), rnd(1024), rnd(3, 8), rnd(2, 5), rnd(3), 0, 7); g.fill(); }
  });
  const earth = std({ map: litter, roughness: 0.95 }), stones = std({ map: gravel, roughness: 0.8 });
  const hits = [
    strip([-4.3, 0, 4.3], std({ map: asphalt, roughnessMap: wetness, roughness: 1 }), 0, WIDE, WIDE),
    strip([-6.5, -5.4, -4.2], stones, -0.012, 1.7, 1.7, 0.16), strip([4.2, 5.3, 6.4], stones, -0.012, 1.7, 1.7, 0.2),
    strip([5.6, 6.7, 7.2, 7.7, 8.2, 8.7, 9.2, 9.7, 13, 18, 30, 46], earth, -0.03, 4.2, 4.2), strip([-46, -20, -14, -10, -7.6, -6.4, -5.6], earth, -0.03, 4.2, 4.2)
  ];
  hits[0].geometry.attributes.uv.array.forEach((v, i, all) => { if (i % 2 === 0) all[i] = v + 0.5; });

  // ---- Woods. Everything flat and leafy comes from one picture: crown | branches from below, grass, bush, dead twigs, weeds.
  const leafy = painted(1024, 1024, g => {
    const needles = (x, y, dx, dy, n, c) => { for (let i = 0; i < n; i++) { const k = rnd(), a = x + dx * k, b = y + dy * k; g.strokeStyle = c[Math.floor(rnd(c.length))]; g.lineWidth = rnd(1, 2.4); g.beginPath(); g.moveTo(a, b); g.lineTo(a + rnd(-9, 9) + dx * 0.06, b + rnd(2, 15)); g.stroke(); } };
    const green = ['#26331f', '#324128', '#1c2718', '#3d4a2f', '#18210f'];
    g.lineCap = 'round';
    g.fillStyle = '#1d1812'; g.beginPath(); g.moveTo(256, 6); g.lineTo(266, 1020); g.lineTo(246, 1020); g.fill();
    for (let y = 14; y < 985; y += rnd(9, 17)) for (const s of [-1, 1]) {
      const reach = (18 + 222 * Math.min(1, y / 760) ** 0.85 * (y > 860 ? 0.75 : 1)) * rnd(0.5, 1), drop = reach * rnd(0.12, 0.42);
      g.strokeStyle = '#1f1a12'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(256, y); g.quadraticCurveTo(256 + s * reach * 0.6, y + drop * 0.3, 256 + s * reach, y + drop); g.stroke();
      needles(256, y, s * reach, drop, 12 + reach * 0.5, green);
    }
    for (let i = 0; i < 34; i++) { const a = i * 2.4 + rnd(0.4), l = rnd(120, 246), x = 768, y = 256; g.strokeStyle = '#1f1a12'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); needles(x, y, Math.cos(a) * l, Math.sin(a) * l, 70, green); }
    const blade = (x, y, l, lean, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + lean * 0.3, y - l * 0.7, x + lean, y - l); g.stroke(); };
    for (let i = 0; i < 150; i++) { const k = (rnd() + rnd() + rnd()) / 1.5 - 1; blade(640 + k * 58, 767, (1 - Math.abs(k) * 0.75) * rnd(70, 240), k * 75 + rnd(-24, 24), rnd(1.2, 3), ['#6d6542', '#57532f', '#7d7350', '#454726', '#8a7f5a'][i % 5]); }
    for (let i = 0; i < 60; i++) { let x = 896 + rnd(-24, 24), y = 767; g.strokeStyle = '#2f271b'; g.lineWidth = rnd(1, 2.6); g.beginPath(); g.moveTo(x, y); const s = rnd(-1, 1); for (let k = 0; k < 7; k++) { g.lineTo(x += s * 15 + rnd(-8, 8), y -= rnd(12, 34)); if (k > 2) for (let q = 0; q < 5; q++) { g.fillStyle = ['#3a4127', '#4c4a2a', '#5a4526', '#2a321d'][Math.floor(rnd(4))]; g.fillRect(x + rnd(-13, 13), y + rnd(-13, 13), rnd(3, 8), rnd(3, 7)); } } g.stroke(); }
    for (let i = 0; i < 11; i++) { let x = 640, y = 790 + i * 20; const s = i % 2 ? 1 : -1; g.strokeStyle = '#4a4034'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { g.lineTo(x += s * rnd(10, 20), y += rnd(-9, 5)); if (k > 1) { g.lineTo(x + s * rnd(8, 26), y - rnd(4, 22)); g.moveTo(x, y); } } g.stroke(); }
    for (let i = 0; i < 24; i++) { const x = rnd(790, 1000), l = rnd(110, 240), lean = rnd(-22, 22); blade(x, 1023, l, lean, 2, '#5c5136'); for (let k = 0; k < 16; k++) { g.fillStyle = ['#6b5c3a', '#4a3e28'][k % 2]; g.fillRect(x + lean + rnd(-7, 7), 1023 - l + rnd(0, 34), rnd(2, 5), rnd(2, 5)); } }
  });
  const CELL = { crown: [0, 0, 0.5, 1], under: [0.5, 0.5, 1, 1], grass: [0.5, 0.25, 0.75, 0.5], bush: [0.75, 0.25, 1, 0.5], twigs: [0.5, 0, 0.75, 0.25], weeds: [0.75, 0, 1, 0.25] };
  // Leaves take light as if they faced whoever looks: a flashlight always finds them, a lamp behind them leaves them black.
  const leafM = new T.MeshPhongMaterial({ map: leafy, alphaTest: 0.35, side: T.DoubleSide, specular: 0x000000, shininess: 1 });
  leafM.onBeforeCompile = s => {
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', 'normal = normalize(normalize(vViewPosition) + 0.45 * (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);');
  };
  // Flat cards standing or lying, [cell, width, height, x, y, z, turn, lying].
  function cards(list) {
    const p = [], n = [], u = [], index = [];
    for (const [cell, w, h, x, y, z, turn = 0, lying = 0] of list) {
      const [a, b, c, d] = CELL[cell], m = new T.Matrix4().makeRotationFromEuler(new T.Euler(lying, turn, 0, 'YXZ')), at = p.length / 3;
      for (const [i, j] of [[-0.5, 0], [0.5, 0], [-0.5, 1], [0.5, 1]]) { const v = new T.Vector3(i * w, (lying ? j - 0.5 : j) * h, 0).applyMatrix4(m); p.push(v.x + x, v.y + y, v.z + z); n.push(i * 0.5, 0.8, 0.3); u.push(i < 0 ? a : c, j ? d : b); }
      index.push(at, at + 1, at + 2, at + 2, at + 1, at + 3);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
    g.setIndex(index);
    return g;
  }
  // The same thing many times: at is a list of [x, y, z, turn, width, height, shade].
  function many(geometry, m, at, shadow) {
    const o = new T.InstancedMesh(geometry, m, at.length), d = new T.Object3D(), c = new T.Color();
    at.forEach(([x, y, z, turn, w, h = w, shade = 1], i) => { d.position.set(x, y, z); d.rotation.y = turn; d.scale.set(w, h, w); d.updateMatrix(); o.setMatrixAt(i, d.matrix); o.setColorAt(i, c.setScalar(shade)); });
    o.frustumCulled = false;
    o.castShadow = !!shadow;
    o.receiveShadow = shadow !== null;                       // null: neither throws nor catches one
    night.add(o);
    return o;
  }
  const bark = tiled(256, 512, g => {
    g.fillStyle = '#2e2821'; g.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 900; i++) { const x = rnd(256), y = rnd(512), l = rnd(16, 70); g.strokeStyle = ['#1b1612', '#443b31', '#241e18', '#544a3f', '#120f0c'][Math.floor(rnd(5))]; g.lineWidth = rnd(1, 5); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-5, 5), y + l); g.stroke(); }
    speck(g, 256, 512, 500, ['rgba(92,104,78,.6)', 'rgba(20,16,12,.7)'], 5);
  });
  bark.repeat.set(2, 5);
  const trees = [], close = [];
  function plant(x, z, big) {
    if (trees.some(t => Math.hypot(t.x - x, t.z - z) < 1.7)) return;
    const t = { x, z, r: rnd(0.12, 0.24) * big * (rnd() < 0.18 ? 1.5 : 1), h: rnd(13, 21) * (0.7 + big * 0.3), low: rnd(2.6, 6.5), turn: rnd(6.3) };
    trees.push(t);
    if (Math.abs(z) < 62 && (x > 0 ? x < 26 : x > -22)) close.push(t);
  }
  for (let i = 0; i < 560; i++) { const z = rnd(-62, 60), s = i % 2; plant(s ? 12.1 + 17 * rnd() ** 1.35 : -9.6 - 16 * rnd() ** 1.3, z, 1); }
  for (let i = 0; i < 230; i++) { const z = (60 + 80 * rnd() ** 1.2) * (i % 2 ? 1 : -1); plant(i % 4 < 2 ? 12.2 + 14 * rnd() : -11 - 12 * rnd(), z, 1.1); }
  const trunk = new T.CylinderGeometry(0.42, 1, 1, 9, 1, true), barkM = std({ map: bark, roughness: 0.95 });
  trunk.translate(0, 0.5, 0);
  const foot = t => { const [x, y, z] = put(t.x, t.z, -0.15); return [x, y, z]; };
  const stem = t => [...foot(t), t.turn, t.r, t.h, 0.75 + t.r];
  many(trunk, barkM, close.map(stem), true);
  many(trunk, barkM, trees.filter(t => !close.includes(t)).map(stem));
  const tree = cards([['crown', 1, 1, 0, 0, 0, 0], ['crown', 1, 1, 0, 0, 0, 1.05], ['crown', 1, 1, 0, 0, 0, 2.1], ['under', 1, 1, 0, 0.12, 0, 0, 1.45], ['under', 0.82, 0.82, 0, 0.36, 0, 1, 1.7]]);
  many(tree, leafM, trees.map(t => { const [x, y, z] = foot(t); return [x, y + t.low, z, t.turn, t.r * 14 + 2.2, t.h - t.low + 1.6, 0.4 + (t.turn % 0.4)]; }), null);
  many(cards([['twigs', 1.7, 1.5, 0, 0, 0, 0], ['twigs', 1.5, 1.4, 0, 0.7, 0, 1.6]]), leafM, close.filter((t, i) => i % 3).map(t => { const [x, y, z] = foot(t); return [x, y + 1 + (t.turn % 1.2), z, t.turn, 1, 1, 1]; }));
  const tuft = [], brush = [], weed = [];
  for (let i = 0; i < 2100; i++) {
    const z = rnd(-66, 66), east = i % 3, x = east ? 6.5 + 8 * rnd() ** 1.2 : -6.3 - 5 * rnd();
    if (z < NORTH - 0.3 || z > NORTH + 0.8 || x > 7) tuft.push([...put(x, z, -0.05), rnd(6.3), rnd(0.4, 1.1), rnd(0.28, 0.8), rnd(0.3, 0.75)]);
  }
  for (let i = 0; i < 260; i++) { const z = rnd(-70, 70), s = i % 2; brush.push([...put(s ? rnd(11, 22) : rnd(-19, -8), z, -0.1), rnd(6.3), rnd(1, 2.2), rnd(0.8, 1.9), rnd(0.4, 0.85)]); }
  for (let i = 0; i < 230; i++) { const z = rnd(-66, 66); weed.push([...put(i % 3 ? rnd(6.6, 11) : rnd(-8, -6.3), z, -0.05), rnd(6.3), rnd(0.5, 0.9), rnd(0.6, 1.25), rnd(0.4, 0.85)]); }
  const cross = cell => cards([[cell, 1, 1, 0, 0, 0, 0], [cell, 1, 1, 0, 0, 0, 1.57]]);
  many(cross('grass'), leafM, tuft);
  many(cross('bush'), leafM, brush);
  many(cross('weeds'), leafM, weed);
  for (const t of close) if (t.x > 0 ? t.x < 17 : t.x > -14) kit.blocker(X + t.x - t.r, ground(t.x), t.z - t.r, X + t.x + t.r, 4, t.z + t.r, 0x40372d);

  // Farther woods: painted rows of tree tops along the road, one behind the other, and a ring of hills round everything.
  const tops = (w, h, n, low) => tiled(w, h, g => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#fff';
    g.fillRect(0, h * low, w, h);
    for (let i = 0; i < n; i++) {
      const x = rnd(w), top = h * low * rnd(0.12, 0.8), wide = rnd(10, 21);
      for (const a of [0, w, -w]) for (let y = top; y < h; y += 6) { const k = Math.min(1, (y - top) / (h * 0.5)) * wide * rnd(0.55, 1.15); g.fillRect(x + a - k, y, k * 2, 7); }
    }
  });
  const rowPicture = tops(1024, 256, 70, 0.62);
  function row(off, high, color) {
    for (const s of [-1, 1]) {
      const rows = [0, 1].map(k => along.map(z => { const [x, y] = put(s * off, z); return [x, y - 1 + k * high, z]; }));
      night.add(new T.Mesh(surface(rows, (p, i, j) => [along[j] / 46 + s * 0.3 + off, i]), new T.MeshBasicMaterial({ color, map: rowPicture, alphaTest: 0.5, side: T.DoubleSide })));
    }
  }
  row(27, 17, 0x020303);
  row(38, 23, 0x030405);
  const ring = new T.Mesh(new T.CylinderGeometry(300, 300, 46, 60, 1, true), new T.MeshBasicMaterial({ color: 0x06080b, map: tops(2048, 256, 260, 0.7), alphaTest: 0.5, side: T.BackSide, fog: false }));
  ring.material.map.repeat.set(5, 1);
  ring.position.y = 15;
  night.add(ring);

  // Low cloud: lighter towards a town behind the hills and where the moon is, and moving a little.
  const cloud = tiled(1024, 512, g => {
    const s = g.createLinearGradient(0, 0, 0, 512);
    s.addColorStop(0, '#30363f'); s.addColorStop(0.3, '#3c434d'); s.addColorStop(0.49, '#5a5f66'); s.addColorStop(0.52, '#5a5f66');
    g.fillStyle = s; g.fillRect(0, 0, 1024, 512);
    const puff = (x, y, rx, ry, c) => { for (const a of [0, 1024, -1024]) { g.save(); g.translate(x + a, y); g.scale(1, ry / rx); const q = g.createRadialGradient(0, 0, 1, 0, 0, rx); q.addColorStop(0, c); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore(); } };
    puff(700, 258, 260, 60, 'rgba(190,130,80,.55)');        // the town
    puff(330, 120, 170, 75, 'rgba(190,205,225,.5)');        // the moon behind the cloud
    for (let i = 0; i < 190; i++) { const y = rnd(20, 250), r = rnd(30, 130); puff(rnd(1024), y, r, r * (0.12 + 0.3 * (1 - y / 260)), i % 5 < 3 ? 'rgba(14,17,22,.38)' : 'rgba(120,130,145,.2)'); }
  });
  const sky = new T.Mesh(new T.SphereGeometry(380, 40, 24), new T.MeshBasicMaterial({ map: cloud, side: T.BackSide, fog: false, depthWrite: false }));
  // Nearest things first, the sky last: what is hidden behind a tree is then not worked out at all.
  night.traverse(o => { if (o.isMesh) o.renderOrder = o.material === leafM && !o.receiveShadow ? 2 : o.material.isMeshBasicMaterial ? 3 : hits.includes(o) ? 1 : 0; });
  sky.renderOrder = 4;
  night.add(sky);

  // ---- Things along the road
  const zinc = std({ color: 0x8b9195, metalness: 0.35, roughness: 0.42, side: T.DoubleSide }), post = std({ color: 0x3f362b, roughness: 0.95 });
  const beam4 = [[0, 0.44], [0.05, 0.47], [0.05, 0.53], [-0.03, 0.57], [-0.03, 0.6], [0.05, 0.64], [0.05, 0.7], [0, 0.73]];
  const rail = new T.Mesh(surface(along.filter(z => Math.abs(z) < 190).map(z => beam4.map(([x, y]) => [RAIL + 0.12 + x + bend(z), y + climb(z), z]))), zinc);
  rail.receiveShadow = true;
  night.add(rail);
  hits.push(rail);
  for (let z = -72; z < 72; z += 1.905) box(0.14, 1.1, 0.16, post, RAIL + bend(z), 0.2 + climb(z), z, null, 0);
  solid.push([X + RAIL - 1, -90, X + RAIL + 0.2, 90, 0.75]);
  kit.blocker(X + RAIL - 0.1, 0.4, -60, X + RAIL + 0.18, 0.74, 60, 0x8b9195);
  kit.blocker(X + RAIL, -0.2, -60, X + 6.7, 0, 60, 0x4a4a48);
  kit.blocker(X + 6.7, -0.6, -60, X + 9.7, -0.35, 60, 0x3a3626);
  kit.blocker(X + 9.7, -0.4, -60, X + 22, 0.3, 60, 0x3a3626);

  const wires = [], thread = (a, b) => wires.push(...a, ...b);
  const wood4 = z => { const y = ground(FENCE); cyl(0.05, 0.06, 1.5, post, FENCE, y + 0.55, z, null, 7).rotation.set(rnd(-0.05, 0.05), 0, rnd(-0.05, 0.05)); };
  for (let z = -72; z < 72; z += 3.4) {
    wood4(z);
    for (const h of [0.3, 0.6, 0.9, 1.18]) for (let k = 0; k < 4; k++) {
      const a = z + k * 0.85, sag = q => -0.03 * Math.sin(q / 4 * Math.PI), y = ground(FENCE) + h;
      thread([FENCE - 0.06, y + sag(k), a], [FENCE - 0.06, y + sag(k + 1), a + 0.85]);
      for (let q = 0; q < 6; q++) thread([FENCE - 0.075, y + sag(k + q / 6) - 0.015, a + q * 0.14], [FENCE - 0.045, y + sag(k + q / 6) + 0.015, a + q * 0.14 + 0.02]);
    }
  }
  solid.push([X + FENCE - 0.12, -90, X + FENCE + 1, 90, 1.2]);

  // Power line: poles 11 m high, a cross-arm, three wires and a telephone cable below.
  const poles = [-196, -154, -114, -76, -38, 0, 38, 76, 114, 154, 196], tar = std({ color: 0x3f3428, roughness: 0.95 }), PX = 12.6;
  poles.forEach((z, i) => {
    const [x, y] = put(PX, z);
    const o = Math.abs(z) < 80 ? null : night, at4 = o ? 0 : 1;                                       // far ones bend out of what the building may merge
    const c = (a, b, h, m, dx, dy) => o ? cyl(a, b, h, m, x + dx, y + dy, z, night, 10) : cyl(a, b, h, m, x + dx, y + dy, z, null, 10);
    c(0.11, 0.16, 11.4, tar, 0, 5.3);
    if (at4) {
      box(2.5, 0.11, 0.09, tar, x, y + 10.4, z, null, 0);
      for (const k of [-1.1, -0.45, 1.1]) cyl(0.035, 0.05, 0.13, M.china, x + k, y + 10.52, z, null, 8);
      if (z === -38) { cyl(0.24, 0.24, 0.8, std({ color: 0x565c60, roughness: 0.6 }), x - 0.4, y + 9.2, z, null, 16); }
    } else box(2.5, 0.11, 0.09, tar, x, y + 10.4, z, night, 0);
    if (!i) return;
    const [x0, y0] = put(PX, poles[i - 1]);
    for (const [k, h, sag] of [[-1.1, 10.6, 0.8], [-0.45, 10.6, 0.8], [1.1, 10.6, 0.8], [0.12, 7.6, 1.1]]) for (let q = 0; q < 12; q++) {
      const p = t => [x0 + (x - x0) * t + k, y0 + (y - y0) * t + h - sag * 4 * t * (1 - t), poles[i - 1] + (z - poles[i - 1]) * t];
      thread(p(q / 12), p((q + 1) / 12));
    }
  });
  const wireG = new T.BufferGeometry();
  wireG.setAttribute('position', new T.Float32BufferAttribute(wires, 3));
  night.add(new T.LineSegments(wireG, new T.LineBasicMaterial({ color: 0x07080a })));

  // Signs. Sizes in metres are those of real ones; the lower edge is 1.5 to 2.1 m up.
  function sign(x, z, turn, w, h, low, draw, diamond) {
    const g = group(x, ground(x), z, turn), s = Math.round(420 / Math.max(w, h));
    box(0.05, low + h, 0.035, zinc, 0, (low + h) / 2, 0, g, 0);
    const o = kit.plane(w, h, std({ map: painted(Math.round(w * s), Math.round(h * s), draw), roughness: 0.5 }), 0, low + h / 2, 0.03, 0, g), back = kit.plane(w, h, zinc, 0, low + h / 2, 0.022, 0, g);
    if (diamond) o.rotation.z = back.rotation.z = Math.PI / 4;
    back.castShadow = true;
  }
  const letters = (g, text, x, y, size, color = '#111') => { g.fillStyle = color; g.font = `700 ${size}px ${FONT}`; g.textAlign = 'center'; g.fillText(text, x, y); };
  sign(6.9, 3, 0, 0.61, 0.76, 1.9, (g, w, h) => { g.fillStyle = '#d6d6cf'; g.fillRect(0, 0, w, h); g.strokeStyle = '#111'; g.lineWidth = 7; g.strokeRect(12, 12, w - 24, h - 24); letters(g, 'SPEED', w / 2, 90, 74); letters(g, 'LIMIT', w / 2, 160, 74); letters(g, '55', w / 2, 370, 226); });
  sign(7, -27, 0, 0.61, 0.61, 1.9, (g, w, h) => { g.fillStyle = '#0d0d0d'; g.fillRect(0, 0, w, h); g.fillStyle = '#d6d6cf'; g.beginPath(); g.ellipse(w / 2, h / 2, w * 0.44, h * 0.44, 0, 0, 7); g.fill(); letters(g, '9', w / 2, h * 0.76, 300); });
  sign(-5.35, 33, Math.PI, 0.76, 0.76, 1.6, (g, w, h) => { g.fillStyle = '#b8901c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#111'; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28); g.translate(w / 2, h / 2); g.rotate(-Math.PI / 4); g.strokeStyle = '#111'; g.lineWidth = 34; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 110); g.lineTo(0, 20); g.quadraticCurveTo(0, -30, -46, -70); g.stroke(); g.fillStyle = '#111'; g.beginPath(); g.moveTo(-86, -112); g.lineTo(-14, -84); g.lineTo(-66, -28); g.fill(); }, true);

  // The road is closed to the north: two board barriers, barrels, a lamp that blinks.
  const stripes = tiled(256, 64, g => { g.fillStyle = '#c9c5ba'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#c2541a'; for (let i = -1; i < 5; i++) { g.beginPath(); g.moveTo(i * 64, 64); g.lineTo(i * 64 + 32, 64); g.lineTo(i * 64 + 96, 0); g.lineTo(i * 64 + 64, 0); g.fill(); } });
  const board = std({ map: stripes, roughness: 0.55 }), orange = std({ color: 0xb04a16, roughness: 0.6 }), white = std({ color: 0xc4c2b8, roughness: 0.5 });
  const blinkers = [];
  for (const [x, turn] of [[-2.15, 0.05], [2.1, -0.07]]) {
    const g = group(x, 0, NORTH, turn);
    for (const y of [0.62, 1.02, 1.42]) { const o = kit.plane(3.6, 0.21, board, 0, y, 0.035, 0, g); o.castShadow = true; box(3.6, 0.21, 0.025, white, 0, y, 0.02, g, 0); }
    for (const k of [-1.35, 1.35]) { box(0.05, 1.55, 0.05, zinc, k, 0.78, 0, g, 0); box(0.06, 0.05, 1.4, zinc, k, 0.03, 0, g, 0); box(0.36, 0.13, 0.5, std({ color: 0x4a4436, roughness: 1 }), k, 0.12, 0.35, g, 0.05); }
    const lampAt = [x + 1.35, 1.68, NORTH + 0.03];
    cyl(0.09, 0.09, 0.05, std({ color: 0x8a5a14, roughness: 0.3 }), 1.35, 1.68, 0, g, 20).rotation.x = Math.PI / 2;
    blinkers.push(lampAt);
  }
  { const g = group(0.05, 0, NORTH + 0.5, 0.03); box(0.04, 1.6, 0.04, zinc, 0, 0.8, 0, g, 0); box(0.6, 0.04, 0.5, zinc, 0, 0.02, 0, g, 0);
    kit.plane(1.22, 0.76, std({ roughness: 0.5, map: painted(610, 380, (c, w, h) => { c.fillStyle = '#d6d6cf'; c.fillRect(0, 0, w, h); c.strokeStyle = '#111'; c.lineWidth = 9; c.strokeRect(14, 14, w - 28, h - 28); letters(c, 'ROAD', w / 2, 170, 150); letters(c, 'CLOSED', w / 2, 320, 150); }) }), 0, 1.55, 0.03, 0, g).castShadow = true; }
  for (const x of [-4.6, 4.65, 5.75]) for (const [y, m] of [[0.12, orange], [0.31, white], [0.48, orange], [0.65, white], [0.82, orange]]) cyl(0.27 - y * 0.07, 0.285 - y * 0.07, y === 0.12 ? 0.24 : 0.175, m, x, y, NORTH + (x > 5 ? 0.2 : -0.1), null, 20);
  for (const x of [6.4, 8, 9.6]) cyl(0.05, 0.06, 1.7, post, x, ground(x) + 0.55, NORTH, null, 7);
  for (const h of [0.35, 0.65, 0.95, 1.2]) for (const [a, b] of [[6.4, 8], [8, 9.6], [9.6, FENCE]]) thread([a, ground(a) + h, NORTH], [b, ground(b) + h, NORTH]);
  wireG.setAttribute('position', new T.Float32BufferAttribute(wires, 3));
  stop(-6.2, NORTH - 0.2, 10.6, NORTH + 0.25, 1.5, 0x9a7a5a);
  solid.push([X - 7, SOUTH, X + 11, SOUTH + 2, 0.01]);       // dark road goes on here; see dim()

  // Posts with a reflector, which shine in the lamps of the car
  const dots = [];
  for (let z = -170; z < 60; z += 14) for (const s of [-1, 1]) {
    const [x, y] = put(s < 0 ? RAIL + 0.2 : 6.35, z), near = Math.abs(z) < 60;
    if (s > 0 && near) box(0.09, 1.15, 0.03, white, 6.35, 0.55, z, null, 0);
    if (z < 17) dots.push([x + (s < 0 ? 0.01 : 0), y + (s < 0 ? 0.62 : 1.02), z + 0.03, Math.max(0.1, 1 - (17 - z) / 110)]);
  }

  // ---- Lamps, glows and what they light
  const round = painted(128, 128, g => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.12, 'rgba(255,255,255,.55)'); q.addColorStop(0.4, 'rgba(255,255,255,.12)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });
  function glow(color, size, x, y, z, power = 1, fog = true) {
    const s = new T.Sprite(new T.SpriteMaterial({ color, map: round, blending: T.AdditiveBlending, depthWrite: false, opacity: power, fog: false }));
    s.position.set(x, y, z);
    s.scale.setScalar(size);
    night.add(s);
    return s;
  }
  for (const [x, y, z, k] of dots) glow(0xdfe8ff, 0.13, x, y, z, k * 0.8);
  const blink = blinkers.map(([x, y, z]) => glow(0xffa020, 1.5, x, y, z + 0.06));
  // One street lamp far to the north, where another road joins; and the red lights of a mast behind the hills.
  { const [x, y, z] = put(-6.6, -150); cyl(0.07, 0.1, 8, zinc, x, y + 4, z, night, 8); box(1.8, 0.07, 0.07, zinc, x + 0.9, y + 8, z, night, 0); glow(0xffb060, 7, x + 1.8, y + 7.8, z, 0.9);
    const pool = new T.Mesh(new T.PlaneGeometry(26, 34), new T.MeshBasicMaterial({ color: 0x7a4a1c, map: round, blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false })); pool.rotation.x = -Math.PI / 2; pool.position.set(x + 4, y + 0.15, z); night.add(pool); }
  const mast = [[62, 1], [44, 0.6], [30, 0.5]].map(([y, k]) => glow(0xff2a18, 3.2, -150, y, -235, k));

  const CAR = { x: 3.5, z: 22 };
  patrolCar(CAR.x, CAR.z, 0);
  for (const s of [-1, 1]) glow(0xf2f5ff, 1.5, CAR.x + s * 0.64, 0.68, CAR.z - 2.44, 0.95);
  for (const s of [-1, 1]) glow(0xff2414, 0.7, CAR.x + s * 0.66, 0.72, CAR.z + 2.4, 0.6);
  // Its two lamps are one light. That it shines forward and stays below the tree tops is worked out in index.html, for every light of this decay.
  const HEAD = [CAR.x, 0.86, CAR.z - 2.56];
  // The light hanging in the wet air
  const beamM = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
    vertexShader: 'varying float along; varying vec3 n, eye; void main() { along = uv.y; n = normalMatrix * normal; vec4 p = modelViewMatrix * vec4(position, 1.0); eye = -p.xyz; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'varying float along; varying vec3 n, eye; void main() { float soft = pow(abs(dot(normalize(n), normalize(eye))), 2.5); gl_FragColor = vec4(0.9, 0.95, 1.0, 0.05 * soft * along * along); }' });
  for (const s of [-1, 1]) { const g = new T.ConeGeometry(2.6, 17, 40, 1, true); g.translate(0, -8.5, 0); const o = new T.Mesh(g, beamM); o.scale.z = 0.45; o.rotation.x = Math.PI / 2 - 0.02; o.position.set(CAR.x + s * 0.64, 0.68, CAR.z - 2.4); night.add(o); }

  // ---- The car that was left: an old saloon, 4.76 m long, 1.8 m wide, 1.45 m high. It points to -z in its own group.
  const LEFT = { x: 5.05, z: -9, turn: 0.07 }, old = group(LEFT.x, 0, LEFT.z, LEFT.turn);
  const paint = std({ color: 0x77705f, roughness: 0.32, metalness: 0.25, side: T.DoubleSide }), trim = std({ color: 0x101113, roughness: 0.6 }), cloth = std({ color: 0x3f3a33, roughness: 0.95 }), plastic = std({ color: 0x24221f, roughness: 0.75 });
  const chrome = std({ color: 0x9aa0a4, roughness: 0.25, metalness: 0.4 }), pane = std({ color: 0x0b0f12, roughness: 0.07, transparent: true, opacity: 0.42, side: T.DoubleSide, depthWrite: false });
  {
    // Every sheet has to face away from the middle of the car (inner: towards it), or its shadow falls on itself.
    const add = (g, m, parent = old, inner = false) => {
      const p = g.attributes.position, n = g.attributes.normal, mid = parent === old ? [0, 0.7, 0] : [0.9, 0.7, 0.78];
      let sum = 0;
      for (let i = 0; i < p.count; i++) sum += (p.getX(i) - mid[0]) * n.getX(i) + (p.getY(i) - mid[1]) * n.getY(i) + (p.getZ(i) - mid[2]) * n.getZ(i);
      if (sum < 0 !== inner) { const all = Array.from(g.index.array); for (let i = 0; i < all.length; i += 3) [all[i], all[i + 1]] = [all[i + 1], all[i]]; g.setIndex(all); g.computeVertexNormals(); }
      return kit.add(g, m, 0, 0, 0, parent);
    };
    const HULL = [[-2.38, 0.66, 0.6, 0.36], [-2.33, 0.78, 0.68, 0.27], [-2.15, 0.85, 0.73, 0.22], [-1.75, 0.885, 0.81, 0.2], [-1.3, 0.9, 0.88, 0.2], [-0.92, 0.9, 0.93, 0.2], [-0.78, 0.9, 0.935, 0.2], [-0.25, 0.905, 0.945, 0.2], [0.3, 0.905, 0.955, 0.2],
      [0.95, 0.9, 0.965, 0.2], [1.42, 0.895, 0.975, 0.2], [1.8, 0.885, 0.98, 0.21], [2.15, 0.86, 0.965, 0.24], [2.33, 0.81, 0.91, 0.3], [2.38, 0.74, 0.8, 0.4]];
    const side4 = (w, top, low) => [[0.9, low], [0.965, low + 0.09], [1, low + (top - low) * 0.42], [0.995, low + (top - low) * 0.62], [0.975, top - 0.1], [0.93, top - 0.025], [0.84, top]].map(([k, y]) => [w * k, y]);
    const hull = HULL.map(([z, w, top, low]) => { const s = side4(w, top, low), mid = z < -0.9 || z > 1.4 ? 0.03 : 0; return [...s.map(([x, y]) => [-x, y, z]), [0, top + mid, z], ...s.map(([x, y]) => [x, y, z]).reverse()]; });
    const lining = std({ color: 0x24221f, roughness: 0.75, side: T.DoubleSide }), DOOR = [6, 8], cabin = i => i >= 5 && i < 10;      // stations of the front door, and of the open middle
    add(surface(hull, undefined, (i, j) => cabin(i) && (j === 6 || j === 7) || i >= DOOR[0] && i < DOOR[1] && j < 6), paint);
    for (const e of [hull[0], hull[hull.length - 1]]) add(surface([e.slice(0, 8), e.slice(7).reverse()]), paint);
    add(surface([hull.map(r => r[0]), hull.map(r => r[14])]), trim);                                           // underneath
    // Roof and windows
    const roofZ = [-0.2, 0.05, 0.4, 0.8, 1.0], roof = roofZ.map((z, i) => { const h = [1.385, 1.43, 1.445, 1.425, 1.385][i], w = [0.58, 0.6, 0.605, 0.6, 0.575][i]; return [[-w - 0.035, h - 0.07, z], [-w, h - 0.02, z], [-w * 0.6, h, z], [0, h + 0.008, z], [w * 0.6, h, z], [w, h - 0.02, z], [w + 0.035, h - 0.07, z]]; });
    add(surface(roof), paint);
    add(surface(roof.map(r => r.map(([x, y, z]) => [x * 0.98, y - 0.03, z]))), std({ color: 0x8a8476, roughness: 0.95, side: T.DoubleSide }), old, true);
    const glass = (a, b, c, d) => { const o = add(surface([[a, b], [c, d]]), pane); o.castShadow = false; };
    glass([-0.7, 0.93, -0.93], [0.7, 0.93, -0.93], [-0.56, 1.375, -0.2], [0.56, 1.375, -0.2]);
    glass([-0.7, 0.975, 1.5], [0.7, 0.975, 1.5], [-0.55, 1.375, 1.0], [0.55, 1.375, 1.0]);
    const bar = (a, b, w, d, m, parent = old) => { const p = new T.Vector3(...a), q = new T.Vector3(...b), o = kit.add(new T.BoxGeometry(w, p.distanceTo(q), d), m, 0, 0, 0, parent); o.position.copy(p).lerp(q, 0.5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), q.sub(p).normalize()); };
    for (const s of [-1, 1]) {
      add(surface([[[s * 0.82, 0.93, -0.86], [s * 0.76, 0.94, -0.94], [s * 0.69, 0.93, -0.95]], [[s * 0.63, 1.375, -0.12], [s * 0.6, 1.39, -0.17], [s * 0.55, 1.385, -0.21]]]), paint);      // pillars
      bar([s * 0.8, 0.94, 0.34], [s * 0.625, 1.38, 0.34], 0.03, 0.09, trim);
      add(surface([[[s * 0.825, 0.96, 1.16], [s * 0.81, 0.97, 1.42], [s * 0.69, 0.98, 1.52]], [[s * 0.632, 1.37, 0.86], [s * 0.605, 1.375, 0.97], [s * 0.54, 1.385, 1.01]]]), paint);
      glass([s * 0.815, 0.945, 0.36], [s * 0.815, 0.96, 1.17], [s * 0.63, 1.37, 0.36], [s * 0.625, 1.37, 0.87]);
      if (s > 0) glass([0.81, 0.935, -0.85], [0.815, 0.945, 0.32], [0.62, 1.37, -0.2], [0.63, 1.37, 0.32]);
      for (const z of [-1.42, 1.36]) {
        const arch = kit.add(new T.CylinderGeometry(0.375, 0.375, 0.05, 30), trim, s * 0.885, 0.33, z, old); arch.rotation.z = Math.PI / 2;
        const tyre = kit.add(new T.TorusGeometry(0.245, 0.075, 10, 32), M.black, s * 0.83, 0.315, z, old); tyre.rotation.y = Math.PI / 2; tyre.scale.z = 1.45;
        const disc = kit.add(new T.CylinderGeometry(0.2, 0.2, 0.05, 26), std({ color: 0x5f6467, roughness: 0.45, metalness: 0.3 }), s * 0.885, 0.315, z, old); disc.rotation.z = Math.PI / 2;
        for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283, h = kit.add(new T.CylinderGeometry(0.026, 0.026, 0.056, 8), trim, s * 0.886, 0.315 + Math.sin(a) * 0.13, z + Math.cos(a) * 0.13, old); h.rotation.z = Math.PI / 2; }
      }
      kit.box(0.42, 0.13, 0.1, std({ color: 0xb8bdbd, roughness: 0.12 }), s * 0.52, 0.6, -2.31, old, 0.03, 3).rotation.y = s * 0.3;
      kit.box(0.4, 0.15, 0.08, std({ color: 0x5c0d0a, roughness: 0.15 }), s * 0.58, 0.8, 2.325, old, 0.02, 3).rotation.y = -s * 0.22;
      kit.box(0.012, 0.018, 0.13, chrome, s * 0.905, 0.8, s > 0 ? 0.12 : 0.82, old, 0.004);
      kit.box(0.012, 0.018, 0.13, chrome, 0.905, 0.8, 0.82, old, 0.004);
      kit.box(0.015, 0.035, 2.1, trim, s * 0.905, 0.5, s > 0 ? 0 : 1.05, old, 0).scale.z = s > 0 ? 1 : 0.55;
    }
    kit.box(0.17, 0.11, 0.09, paint, 0.98, 0.98, -0.66, old, 0.03, 3);
    kit.box(1.5, 0.1, 0.08, trim, 0, 0.36, -2.37, old, 0.02); kit.box(0.7, 0.1, 0.03, trim, 0, 0.56, -2.375, old, 0.01); kit.box(1.55, 0.11, 0.08, trim, 0, 0.42, 2.38, old, 0.02);
    kit.plane(0.305, 0.152, std({ roughness: 0.5, map: painted(300, 150, g => { g.fillStyle = '#c9c8bb'; g.fillRect(0, 0, 300, 150); letters(g, 'JTK 4471', 150, 100, 72, '#1c2f58'); }) }), 0, 0.66, 2.392, 0, old);
    for (const z of [0.29, 1.12]) bar([0.906, 0.3, z], [0.84, 0.93, z], 0.004, 0.006, trim);
    bar([-0.906, 0.3, 1.12], [-0.84, 0.93, 1.12], 0.004, 0.006, trim);
    // Inside
    kit.box(1.62, 0.06, 2.6, plastic, 0, 0.26, 0.25, old, 0); kit.box(1.5, 0.24, 0.34, plastic, 0, 0.82, -0.78, old, 0.05, 3); kit.box(0.24, 0.3, 1.1, plastic, 0, 0.42, -0.1, old, 0.03);
    for (const x of [-0.39, 0.39]) { kit.box(0.5, 0.16, 0.5, cloth, x, 0.46, 0.06, old, 0.06, 4); const b = kit.box(0.48, 0.62, 0.13, cloth, x, 0.8, 0.36, old, 0.05, 4); b.rotation.x = 0.24; kit.box(0.24, 0.16, 0.09, cloth, x, 1.17, 0.46, old, 0.04, 4); }
    kit.box(1.36, 0.17, 0.5, cloth, 0, 0.47, 0.98, old, 0.06, 4); kit.box(1.36, 0.56, 0.14, cloth, 0, 0.78, 1.3, old, 0.05, 4).rotation.x = 0.28;
    kit.box(1.4, 0.03, 0.5, plastic, 0, 0.965, 1.55, old, 0);
    const wheel = kit.add(new T.TorusGeometry(0.18, 0.015, 10, 34), trim, -0.39, 0.86, -0.5, old); wheel.rotation.x = -0.42; kit.box(0.3, 0.05, 0.03, trim, -0.39, 0.86, -0.5, old, 0.01).rotation.x = -0.42;
    kit.box(0.2, 0.05, 0.02, plastic, 0, 1.29, -0.29, old, 0.008); kit.box(0.14, 0.02, 0.1, glowing(0xffe0a8), 0, 1.395, 0.2, old, 0).castShadow = false;
    // The driver's door, wide open: the piece left out of the body, turned round its front edge
    const door = new T.Group(); door.position.set(-0.9, 0, -0.78); door.rotation.y = -1.12; old.add(door);
    const skin = hull.slice(DOOR[0], DOOR[1] + 1).map(r => r.slice(0, 7).map(([x, y, z]) => [x + 0.9, y, z + 0.78]));
    add(surface(skin), paint, door);
    add(surface(skin.map(r => r.map(([x, y, z]) => [x + 0.07, y, z]))), lining, door, true);
    for (const k of [0, 2]) add(surface([skin[k], skin[k].map(([x, y, z]) => [x + 0.07, y, z])]), paint, door);
    const up = (x, y, z) => [x + 0.9, y, z + 0.78];
    bar(up(-0.8, 0.93, -0.72), up(-0.63, 1.36, -0.14), 0.03, 0.035, trim, door); bar(up(-0.63, 1.36, -0.14), up(-0.63, 1.37, 0.29), 0.035, 0.03, trim, door); bar(up(-0.81, 0.94, 0.29), up(-0.63, 1.37, 0.29), 0.03, 0.04, trim, door);
    { const o = add(surface([[up(-0.8, 0.94, -0.7), up(-0.81, 0.95, 0.28)], [up(-0.635, 1.35, -0.14), up(-0.63, 1.36, 0.28)]]), pane, door); o.castShadow = false; }
    kit.box(0.05, 0.05, 0.34, trim, 0.1, 0.72, 0.6, door, 0.015); kit.box(0.17, 0.11, 0.09, paint, -0.09, 0.98, 0.1, door, 0.03, 3); kit.box(0.012, 0.018, 0.13, chrome, -0.006, 0.8, 0.92, door, 0.004);
  }
  // What stops the officer: the body, and the door by itself
  stop(LEFT.x - 0.98, LEFT.z - 2.4, LEFT.x + 0.98, LEFT.z + 2.4, 1.3, 0x77705f);
  for (let k = 0; k < 4; k++) { const x = LEFT.x - 1.0 - k * 0.24, z = LEFT.z - 0.66 + k * 0.13; stop(x - 0.13, z - 0.09, x + 0.13, z + 0.09, 1.1, 0x77705f); }

  // Fine rain that stays round the officer, brighter in front of the lamps
  const DROPS = 1500, R = 11, dropAt = new Float32Array(DROPS * 6), dropEnd = new Float32Array(DROPS * 2), dropG = new T.BufferGeometry();
  for (let i = 0; i < DROPS; i++) { const x = rnd(R * 2), y = rnd(8), z = rnd(R * 2); dropAt.set([x, y, z, x, y, z], i * 6); dropEnd[i * 2 + 1] = 1; }
  dropG.setAttribute('position', new T.BufferAttribute(dropAt, 3)); dropG.setAttribute('end', new T.BufferAttribute(dropEnd, 1));
  const rain = new T.LineSegments(dropG, new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { time: { value: 0 }, eye: { value: new T.Vector3() }, lamp: { value: new T.Vector3(X + HEAD[0], HEAD[1], HEAD[2]) } },
    vertexShader: `attribute float end; uniform float time; uniform vec3 eye, lamp; varying float a;
      void main() {
        vec3 p = position; float h = fract(p.x * 7.31 + p.z * 3.17);
        p.xz = mod(p.xz - eye.xz, ${(R * 2).toFixed(1)}) - ${R.toFixed(1)} + eye.xz;
        p.y = mod(p.y - time * (6.0 + 2.0 * h), 8.0) - 0.4 + end * 0.17; p.x += end * 0.025;
        vec3 to = p - lamp; float far = max(0.5, -to.z);
        float lit = step(to.z, 0.0) * smoothstep(1.4, 0.2, abs(to.x) / far) * smoothstep(0.13, 0.03, to.y / far) * exp(-far * 0.06);
        vec4 q = viewMatrix * vec4(p, 1.0);
        a = (0.045 + 0.4 * lit) * smoothstep(0.4, 1.6, -q.z) * (1.0 - end * 0.5);
        gl_Position = projectionMatrix * q;
      }`,
    fragmentShader: 'varying float a; void main() { gl_FragColor = vec4(vec3(0.75, 0.8, 0.92) * a, 1.0); }'
  }));
  rain.frustumCulled = false;
  scene.add(rain);

  function wire({ pointLight }) {
    const c = Math.cos(LEFT.turn), s = Math.sin(LEFT.turn);
    const L = {
      head: pointLight(0xf4f3ea, 7, 60, X + HEAD[0], HEAD[1], HEAD[2]), roof: pointLight(0xffd9a0, 0.7, 7, X + LEFT.x + 0.2 * s, 1.3, LEFT.z + 0.2 * c),
      moon: pointLight(0x8fa6cc, 0.34, 150, X - 24, 42, -18)
    };
    L.head.decay = LOW_BEAM;
    L.head.shadow.camera.near = 0.05;
    L.head.shadow.normalBias = 0.05;
    L.roof.shadow.camera.near = 0.05;
    const here = () => !car.active && Math.abs(body.x - X) < 50;
    let told = -99;
    return {
      doors: {}, rain, lights: [L.head, L.roof, L.moon], moon: L.moon, whereIs: () => 'road',
      choose: () => [L.head, L.roof, L.moon],
      see: () => ({ road: true }),
      brightness: p => 0.22 + 0.2 * Math.max(0, 1 - Math.abs(p.z - 10) / 14),
      // Every frame, wherever the officer is: the air, the sky and how far the camera sees belong to this place alone.
      dim() {
        const on = here(), N = NIGHT_ROAD, far = on ? N.seen : 50;
        if (camera.far !== far) {
          camera.far = far;
          Object.assign(scene.fog, on ? { near: N.near, far: N.far } : { near: 1e5, far: 2e5 });
        }
        if (!on) return;
        const flash = L.moon.intensity / L.moon.power4;     // 1, and more in lightning
        sky.material.color.setScalar(N.sky * (0.4 + 0.6 * flash));
        scene.fog.color.setHex(N.fog).multiplyScalar(0.7 + 0.3 * flash);
        sky.position.set(body.x - X, 0, body.z);
        sky.rotation.y = time * 0.0006;
        rain.material.uniforms.eye.value.copy(body);
        const beat = (time * 0.9) % 1;
        blink.forEach((b, i) => { b.material.opacity = Math.max(0.04, 1 - Math.abs(((beat + i * 0.5) % 1) - 0.15) * 9); });
        mast.forEach((m, i) => { m.material.opacity = i ? 0.45 : 0.15 + 0.85 * Math.max(0, Math.sin(time * 2.1)); });
        if (body.z > SOUTH - 0.6 && time - told > 12) { told = time; car.tell('Route 9', 'Nothing that way but dark road. The cars are behind you.', 4); }
      }
    };
  }
  return { X, parts: ['road'], partOf: () => 'road', leaves: [], folk: {}, wire, kept: [night], hits, ground: p => ground(p.x - X), arrive: [X + CAR.x - 2.5, CAR.z - 1.9] };
}
