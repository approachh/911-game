// The Lock, a bar on Canal Street: the pavement in front, the bar itself, and a back room that somebody is standing in
// front of. Built like the motel, at x = BAR_X; what lies about depends on CASE.truth.
const BAR_X = 200;
function buildBar(kit) {
  const { T, M, std, pbr, glowing, rnd, plane, painted, solid, lathe } = kit, X = BAR_X, truth = CASE.truth;
  const { w, box, soft, cyl, flat, stop, group, FONT, asphalt, leaves, leafAt, patrolCar, rainOver, doorOf } = placeKit(kit, X);

  // ---- Street
  const brick = painted(256, 256, g => {
    g.fillStyle = '#3a2f2a'; g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 16; y++) for (let x = -1; x < 8; x++) { const v = rnd(-14, 14); g.fillStyle = `rgb(${112 + v},${66 + v * 0.7},${54 + v * 0.6})`; g.fillRect(x * 32 + (y % 2) * 16 + 1, y * 16 + 1, 30, 14); }
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${rnd(0.2)})`; g.fillRect(rnd(256), rnd(256), rnd(2, 9), rnd(1, 4)); }
  });
  brick.wrapS = brick.wrapT = T.RepeatWrapping;
  const wallM = std({ map: brick, roughness: 0.9 }), slab = pbr('ceil', { color: 0x6b6a66 }), paper = pbr('wallC', { color: 0xa8705c }), panel = pbr('wood', { color: 0x6a4a38 }, 1);
  const out = { pz: wallM };
  w(-18, 2.05, 18, 9.2, std({ map: asphalt, roughness: 0.28 }), {}, -0.16, -0.08, 4);
  w(-18, 0, 18, 2.05, slab, {}, -0.12, 0, 2);
  w(-18, 9.2, 18, 11, slab, {}, -0.12, 0, 2);
  w(-18, -0.12, 2.3, 0, paper, out);
  w(2.3, -0.12, 3.2, 0, paper, out, 2.1);
  w(3.2, -0.12, 18, 0, paper, out);
  w(-18, -0.12, 18, 0, wallM, {}, 2.7, 9);
  const night = painted(1024, 384, g => {                    // the other side of the street
    g.fillStyle = '#0c0b0c'; g.fillRect(0, 0, 1024, 384);
    for (let y = 0; y < 384; y += 6) for (let x = 0; x < 1024; x += 14) { g.fillStyle = `rgba(70,46,38,${rnd(0.1, 0.24)})`; g.fillRect(x + (y / 6 % 2) * 7, y, 13, 5); }
    for (let r = 0; r < 3; r++) for (let i = 0; i < 18; i++) { const x = 14 + i * 57, y = 20 + r * 88, on = Math.random() < 0.14; g.fillStyle = '#1d1a18'; g.fillRect(x - 3, y - 3, 34, 58); g.fillStyle = on ? ['#7d5a30', '#4a5c68', '#6b4e2c'][i % 3] : '#050608'; g.fillRect(x, y, 28, 50); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(x, y + 24, 28, 3); if (on) { g.fillRect(x, y, 7, 50); g.fillRect(x + 21, y, 7, 50); } }
    for (let i = 0; i < 8; i++) { g.fillStyle = '#17181a'; g.fillRect(8 + i * 128, 290, 108, 94); for (let y = 300; y < 384; y += 6) { g.fillStyle = '#25272a'; g.fillRect(12 + i * 128, y, 100, 4); } g.fillStyle = '#4a463e'; g.font = `600 17px ${FONT}`; g.fillText(['PAWN', 'KEYS', 'TAILOR', 'FISH', 'LOANS', 'RADIO', 'SHOES', 'ICE'][i], 20 + i * 128, 284); }
  });
  plane(36, 13.5, new T.MeshBasicMaterial({ map: night }), X, 6.7, 11, Math.PI);
  for (const [x0, z0, x1, z1] of [[-7.6, 0, -7.5, 9], [7.5, 0, 7.6, 9], [-7.6, 7.6, 7.6, 7.7]]) solid.push([X + x0, z0, X + x1, z1, 2]);
  for (const x of [-6.8, -4.6, 5.2]) {                                          // windows above, and dark shops beside
    for (const y of [4.1, 6.6]) { box(1.1, 1.6, 0.05, M.black, x, y, 0.02); box(1.3, 0.09, 0.16, slab, x, y - 0.86, 0.06); }
  }
  for (const x of [-1.8, 1, 7]) for (const y of x === 7 ? [4.1, 6.6] : [6.6]) { box(1.1, 1.6, 0.05, x === 1 ? glowing(0x4d3920) : M.black, x, y, 0.02); box(1.3, 0.09, 0.16, slab, x, y - 0.86, 0.06); }
  for (const s of [-1, 1]) { box(2.6, 2.3, 0.05, M.steelD, s * 10 - 0.4, 1.2, 0.03); for (let y = 0.15; y < 2.3; y += 0.13) box(2.6, 0.02, 0.03, M.black, s * 10 - 0.4, y, 0.06, null, 0); }
  // The bar's own front: dark wood, blacked-out windows, red neon
  box(6.5, 2.5, 0.06, panel, -1.05, 1.25, 0.03, null, 0.004);
  box(0.3, 0.09, 0.16, M.black, 2.75, 2.42, 0.1, null, 0.02);                    // a lamp over the door
  box(0.22, 0.03, 0.1, glowing(0xffc98a), 2.75, 2.365, 0.11, null, 0.01).castShadow = false;
  box(7.6, 0.5, 0.16, panel, -0.6, 2.75, 0.07, null, 0.02);
  for (const x of [-3, -0.4]) { box(2.2, 1.3, 0.03, std({ color: 0x120a0a, roughness: 0.1 }), x, 1.55, 0.065); for (const s of [-1, 1]) { box(0.07, 1.44, 0.07, M.woodD, x + s * 1.13, 1.55, 0.08); box(2.33, 0.07, 0.07, M.woodD, x, 1.55 + s * 0.68, 0.08); } }
  const neon = (text, color, a, b, size) => new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: painted(a, b, g => { g.font = `600 ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = color; g.shadowBlur = 24; g.strokeStyle = color; g.lineWidth = 7; g.strokeText(text, a / 2, b * 0.54, a * 0.9); g.strokeText(text, a / 2, b * 0.54, a * 0.9); g.shadowBlur = 0; g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeText(text, a / 2, b * 0.54, a * 0.9); }) });
  plane(3.6, 0.9, neon('THE LOCK', '#ff4a30', 512, 128, 100), X - 1.2, 3.55, 0.2);
  plane(0.9, 0.45, neon('BAR', '#4aa8ff', 256, 128, 96), X - 3, 1.6, 0.1);
  plane(1.1, 0.4, neon('BEER', '#ffb04a', 256, 96, 74), X - 0.4, 1.6, 0.1);
  box(0.04, 0.9, 1.1, M.black, 1.7, 3.3, 0.7);
  leafAt('front', 2.3, -0.045, 0.9, pbr('paint', { color: 0xb08070 }, 1), '71');
  kit.frame(X + 2.75, -0.06, 0.9, 'x', M.woodD);
  cyl(0.05, 0.08, 5.6, M.steelD, -5.8, 2.8, 1.75);                               // a street lamp
  box(0.9, 0.05, 0.06, M.steelD, -5.4, 5.55, 1.75);
  box(0.4, 0.08, 0.18, glowing(0xffcf8a), -5, 5.5, 1.75).castShadow = false;
  stop(-5.9, 1.65, -5.7, 1.85, 3, 0x5b6166);
  for (const [x, z, k] of [[4.6, 0.45, 1], [5.1, 0.5, 0.85], [4.85, 0.85, 0.7]]) { const g = new T.IcosahedronGeometry(0.27 * k, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const n = 1 + 0.08 * Math.sin(p.getX(i) * 40 + p.getY(i) * 25) + 0.06 * Math.sin(p.getZ(i) * 33); p.setXYZ(i, p.getX(i) * n, p.getY(i) * n, p.getZ(i) * n); } g.computeVertexNormals(); kit.add(g, std({ color: 0x15161a, roughness: 0.3 }), X + x, 0.23 * k, z); }
  stop(4.3, 0, 5.4, 1.05, 0.5, 0x15161a);
  patrolCar(0.4, 3.2);

  // ---- The bar
  w(-5.12, -7.1, -5, -0.12, paper);
  w(4.1, -10.42, 4.22, -0.12, paper);
  w(-5.12, -7.1, 2.2, -6.98, paper);
  w(3, -7.1, 4.1, -6.98, paper);
  w(2.2, -7.1, 3, -6.98, paper, {}, 2.1);
  w(0.68, -10.42, 0.8, -7.1, slab);
  w(0.68, -10.42, 4.22, -10.3, slab);
  w(-5, -7.04, 4.1, -0.1, pbr('floor', { color: 0x8a7462 }, 1), {}, -0.1, 0, 1.5);
  w(0.8, -10.3, 4.1, -7.04, slab, {}, -0.1, 0, 1.5);
  w(-5.12, -7.1, 4.22, 0, pbr('ceil', { color: 0x6b5a48 }), {}, 2.7, 2.8, 2.4);
  w(0.68, -10.42, 4.22, -7.1, M.ceil, {}, 2.7, 2.8, 2.4);
  leafAt('back', 2.2, -7.04, 0.8, M.woodD);
  kit.frame(X + 2.6, -7.04, 0.8, 'x', M.woodD);
  for (const [x0, x1] of [[-5, 2.2], [3.3, 4.1]]) box(x1 - x0, 1.05, 0.03, panel, (x0 + x1) / 2, 0.55, -0.14);       // panelling
  box(0.03, 1.05, 6.8, panel, -4.985, 0.55, -3.55);
  box(0.03, 1.05, 6.8, panel, 4.085, 0.55, -3.55);

  // Counter, stools, shelves of bottles, a mirror behind them
  box(6.05, 1.05, 0.5, panel, -1.95, 0.53, -4.98, null, 0.012);
  box(6.15, 0.055, 0.68, pbr('wood', { color: 0xc09070 }, 1), -1.95, 1.08, -4.93, null, 0.02, 3);
  cyl(0.02, 0.02, 6, M.brass, -1.95, 0.2, -4.62).rotation.z = Math.PI / 2;
  stop(-5, -5.26, 1.1, -4.6, 1.1, 0x6a4a38);
  for (const x of [-4.3, -3.45, -1.35, -0.5, 0.4]) {
    cyl(0.17, 0.16, 0.07, std({ color: 0x5a1f1a, roughness: 0.4 }), x, 0.76, -4.2, null, 24);
    cyl(0.02, 0.02, 0.72, M.steel, x, 0.37, -4.2);
    cyl(0.17, 0.19, 0.02, M.steelD, x, 0.012, -4.2, null, 24);
    stop(x - 0.16, -4.36, x + 0.16, -4.04, 0.79, 0x5a1f1a);
  }
  box(6, 0.95, 0.42, panel, -2, 0.48, -6.76, null, 0.01);
  stop(-5, -6.98, 1, -6.54, 1, 0x6a4a38);
  plane(5.6, 1.35, std({ color: 0x39403f, roughness: 0.08, metalness: 0.5 }), X - 2, 1.8, -6.965);
  const glassM = [0x2f5a34, 0x6b3a16, 0x8a8f8c, 0x3a1f14, 0x8f6a22, 0x26405a].map(color => std({ color, roughness: 0.12 })), labels = [0xc9bfa2, 0x8a2a22, 0x1f2a3a].map(color => std({ color }));
  for (const [row, y] of [0.96, 1.38, 1.8].entries()) {
    if (row) box(5.7, 0.025, 0.2, M.woodD, -2, y - 0.013, -6.84, null, 0.004);
    for (let x = -4.7; x < 0.7; x += rnd(0.1, 0.17)) {
      if (Math.random() < 0.1) continue;
      const m = glassM[Math.floor(rnd(6))], h = rnd(0.17, 0.23), r = rnd(0.03, 0.04), z = -6.84 + rnd(-0.03, 0.03);
      cyl(r, r, h, m, x, y + h / 2, z, null, 10);
      cyl(0.012, r * 0.95, 0.05, m, x, y + h + 0.025, z, null, 10);
      cyl(0.012, 0.012, 0.07, m, x, y + h + 0.08, z, null, 8);
      cyl(r + 0.001, r + 0.001, h * 0.42, labels[Math.floor(rnd(3))], x, y + h * 0.45, z, null, 10);
    }
  }
  for (let i = 0; i < 3; i++) { cyl(0.014, 0.018, 0.3, M.steel, -4 + i * 0.12, 1.26, -5, null, 12); box(0.03, 0.12, 0.03, [M.red, M.brass, M.black][i], -4 + i * 0.12, 1.45, -5); }   // beer taps
  const mug = lathe4 => lathe([[0, 0], [0.036, 0], [0.04, 0.12], [0.036, 0.12], [0.032, 0.012], [0, 0.012]], std({ color: 0xb9c4bf, roughness: 0.05, transparent: true, opacity: 0.38, side: T.DoubleSide, depthWrite: false }), ...lathe4);
  mug([X - 3.3, 1.108, -4.8]); mug([X - 0.35, 1.108, -4.75]); mug([X - 0.2, 1.108, -4.85]);
  box(0.3, 0.02, 0.2, M.cream, -1.7, 1.115, -5.1, null, 0.004).rotation.y = 0.3;    // a cloth
  box(0.34, 0.24, 0.32, M.black, 0.75, 1.23, -5.05, null, 0.02);                  // till
  box(0.62, 0.4, 0.4, M.black, -4.65, 2.3, -6.6, null, 0.03);                       // a television over the end of the bar
  plane(0.5, 0.3, new T.MeshBasicMaterial({ map: painted(160, 96, g => { g.fillStyle = '#1c2f3f'; g.fillRect(0, 0, 160, 96); g.fillStyle = '#31566e'; g.fillRect(0, 0, 160, 52); g.fillStyle = '#7d8f98'; g.beginPath(); g.ellipse(80, 44, 14, 19, 0, 0, 7); g.fill(); g.fillStyle = '#26313a'; g.fillRect(52, 62, 56, 34); g.fillStyle = '#8a2a22'; g.fillRect(0, 76, 160, 13); g.fillStyle = '#d8d8d0'; g.font = '9px Arial'; g.fillText('RAIN UNTIL MORNING', 8, 86); }) }), X - 4.65, 2.3, -6.395);

  // Pool table under its lamp
  const baize = std({ color: 0x1f5a3c, roughness: 0.95 });
  box(2.2, 0.16, 1.2, M.woodD, -2.5, 0.72, -2.2, null, 0.02);
  box(1.98, 0.02, 0.98, baize, -2.5, 0.805, -2.2, null, 0);
  for (const s of [-1, 1]) { box(2.2, 0.06, 0.1, M.wood, -2.5, 0.83, -2.2 + s * 0.55, null, 0.015); box(0.1, 0.06, 1.0, M.wood, -2.5 + s * 1.05, 0.83, -2.2, null, 0.015); for (const k of [-1, 1]) box(0.13, 0.65, 0.13, M.woodD, -2.5 + s * 0.92, 0.32, -2.2 + k * 0.44); }
  for (const [i, c] of [0xd8d2c0, 0xb08a1e, 0x1f3f8a, 0x9c1f18, 0x3a1f4a, 0x111111, 0x1f5a2c].entries()) kit.ball(0.027, std({ color: c, roughness: 0.1 }), X - 3.1 + (i * 0.37) % 1.3, 0.843, -2.45 + (i * 0.23) % 0.55);
  { const cue = cyl(0.006, 0.013, 1.45, M.woodL, -2.35, 0.875, -2.05, null, 10); cue.rotation.set(0, 0.35, 1.545); }
  stop(-3.6, -2.8, -1.4, -1.6, 0.86, 0x2a4a3a);
  { const shade = new T.CylinderGeometry(0.1, 0.34, 0.2, 28, 1, true); shade.scale(1.7, 1, 0.8); kit.add(shade, std({ color: 0x1d4a34, roughness: 0.35, side: T.DoubleSide }), X - 2.5, 1.86, -2.2); }
  cyl(0.006, 0.006, 0.75, M.black, -2.5, 2.33, -2.2);
  // Booths by the right wall
  const leather = std({ color: 0x4a1814, roughness: 0.4 });
  for (const z of [-1.55, -3.65]) {
    for (const s of [-1, 1]) { box(1.05, 0.44, 0.42, panel, 3.52, 0.22, z + s * 0.72, null, 0.01); soft(1.02, 0.12, 0.44, leather, 3.52, 0.48, z + s * 0.7); soft(1.02, 0.62, 0.12, leather, 3.52, 0.84, z + s * 0.9); }
    box(0.95, 0.045, 0.62, M.wood, 3.55, 0.75, z, null, 0.012);
    cyl(0.035, 0.035, 0.72, M.black, 3.55, 0.37, z);
    stop(3, z - 0.97, 4.1, z + 0.97, 0.9, 0x4a1814);
    lathe([[0, 0], [0.05, 0], [0.055, 0.03], [0.045, 0.03], [0.04, 0.008], [0, 0.008]], M.china, X + 3.8, 0.775, z);
  }
  mug([X + 3.4, 0.775, -3.6]);
  { const p = plane(0.7, 0.5, std({ map: painted(280, 200, g => { g.fillStyle = '#b5a888'; g.fillRect(0, 0, 280, 200); g.fillStyle = '#3a2a1c'; g.font = `700 32px ${FONT}`; g.textAlign = 'center'; g.fillText('NO CREDIT', 140, 74); g.font = `600 24px ${FONT}`; g.fillText('DON\'T ASK', 140, 118); g.fillText('DANNY, THIS IS YOU', 140, 160, 250); }) }), X + 4.066, 1.65, -2.6, -Math.PI / 2); p.receiveShadow = true; }
  // Jukebox by the door, dartboard
  box(0.85, 1.35, 0.55, M.woodD, -4.4, 0.68, -0.48, null, 0.05, 3);
  plane(0.62, 0.5, new T.MeshBasicMaterial({ map: painted(200, 160, g => { const q = g.createLinearGradient(0, 0, 200, 0); q.addColorStop(0, '#7a2a1c'); q.addColorStop(0.5, '#a3752a'); q.addColorStop(1, '#2a4f7a'); g.fillStyle = q; g.fillRect(0, 0, 200, 160); g.fillStyle = '#17120e'; g.fillRect(16, 16, 168, 100); g.fillStyle = '#c9b98a'; for (let i = 0; i < 6; i++) for (let k = 0; k < 2; k++) g.fillRect(24 + k * 82, 24 + i * 15, 70, 9); g.fillStyle = '#d0b060'; g.font = `600 17px ${FONT}`; g.fillText('OUT OF ORDER', 45, 142); }) }), X - 4.4, 0.98, -0.77, Math.PI);
  stop(-4.85, -0.8, -3.95, -0.12, 1.36, 0x4a3a2c);
  { const d = cyl(0.23, 0.23, 0.04, std({ map: painted(256, 256, g => { g.fillStyle = '#1b1a18'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 20; i++) { g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, 120, i * Math.PI / 10, (i + 1) * Math.PI / 10); g.closePath(); g.fillStyle = i % 2 ? '#1b1a18' : '#b8a986'; g.fill(); } for (const [r, c] of [[88, '#7a2a22'], [80, '#b8a986'], [16, '#2f5a3a'], [7, '#8a2a22']]) { g.beginPath(); g.arc(128, 128, r, 0, 7); if (r > 20) { g.lineWidth = 7; g.strokeStyle = c; g.stroke(); } else { g.fillStyle = c; g.fill(); } } }) }), -4.96, 1.7, -3.7, null, 32); d.rotation.z = Math.PI / 2; }

  // ---- Back room: crates, a card table, a camp bed
  for (const [x, y, z, t] of [[1.2, 0.16, -9.9, 0], [1.2, 0.48, -9.88, 0.06], [1.75, 0.16, -9.95, -0.05], [1.15, 0.16, -9.3, 0.1]]) { const g = group(x, y, z, t); box(0.46, 0.3, 0.36, M.woodL, 0, 0, 0, g, 0.01); box(0.3, 0.07, 0.01, M.red, 0, 0.02, 0.184, g, 0); }
  stop(0.8, -10.3, 2.02, -9.05, 0.65, 0x8a6a48);
  for (const x of [3.35, 3.8]) { cyl(0.2, 0.2, 0.58, M.steel, x, 0.29, -10, null, 26); cyl(0.08, 0.08, 0.08, M.steelD, x, 0.62, -10); }
  stop(3.12, -10.25, 4.05, -9.78, 0.65, 0xa9afb4);
  cyl(0.55, 0.55, 0.035, std({ color: 0x24503c, roughness: 0.95 }), 2.75, 0.74, -8.75, null, 36);
  cyl(0.57, 0.57, 0.028, M.woodD, 2.75, 0.722, -8.75, null, 36);
  cyl(0.04, 0.04, 0.7, M.black, 2.75, 0.36, -8.75);
  cyl(0.28, 0.3, 0.025, M.black, 2.75, 0.013, -8.75, null, 24);
  stop(2.35, -9.15, 3.15, -8.35, 0.75, 0x24503c);
  for (const [x, z, t] of [[3.62, -8.6, -1.4], [1.85, -8.7, 1.5]]) { const g = group(x, 0, z, t); box(0.4, 0.04, 0.4, M.woodD, 0, 0.45, 0, g, 0.01); box(0.4, 0.45, 0.03, M.woodD, 0, 0.72, -0.19, g, 0.01); for (const a of [-1, 1]) for (const b of [-1, 1]) box(0.035, 0.45, 0.035, M.woodD, a * 0.17, 0.225, b * 0.17, g); }
  stop(3.42, -8.8, 3.84, -8.4, 0.9, 0x5a4634);
  stop(1.65, -8.9, 2.06, -8.5, 0.9, 0x5a4634);
  for (const [i, c] of ['A♠', '9♥', 'K♣', '4♦', 'J♠'].entries()) { const o = flat(0.06, 0.088, std({ map: painted(60, 88, g => { g.fillStyle = '#cfcabb'; g.fillRect(0, 0, 60, 88); g.fillStyle = /[♥♦]/.test(c) ? '#8a1f1a' : '#17181a'; g.font = '600 26px Arial'; g.fillText(c, 6, 30); g.font = '34px Arial'; g.fillText(c.slice(-1), 18, 72); }) }), 2.5 + i * 0.075, 0.7595 + i * 0.0006, -8.45 - (i % 2) * 0.03, i * 0.5); o.receiveShadow = true; }
  cyl(0.004, 0.004, 0.6, M.black, 2.4, 2.42, -8.7);
  kit.ball(0.045, glowing(0xffe2ac), X + 2.4, 2.1, -8.7).castShadow = false;
  box(1, 0.05, 0.36, M.steelD, 3.55, 1.3, -7.28);                                // a shelf by the door
  box(0.42, 0.34, 0.32, M.black, 3.75, 1.5, -7.28, null, 0.02);
  const screen = painted(320, 240, g => {
    g.fillStyle = '#0b100e'; g.fillRect(0, 0, 320, 240);
    if (truth !== 'staged') { for (let i = 0; i < 2600; i++) { const v = Math.floor(rnd(120)); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(rnd(320), rnd(240), 3, 2); } g.fillStyle = '#bfc9c0'; g.font = '700 24px monospace'; g.fillText('NO SIGNAL', 96, 124); return; }
    g.fillStyle = '#26302b'; g.fillRect(0, 60, 320, 180); g.fillStyle = '#46544c'; g.beginPath(); g.moveTo(0, 150); g.lineTo(320, 96); g.lineTo(320, 124); g.lineTo(0, 184); g.fill();
    g.fillStyle = '#7d8a80'; g.beginPath(); g.ellipse(170, 88, 13, 16, 0, 0, 7); g.fill(); g.fillStyle = '#59665d'; g.beginPath(); g.moveTo(140, 172); g.quadraticCurveTo(140, 104, 172, 104); g.quadraticCurveTo(206, 106, 204, 166); g.fill(); g.fillStyle = '#151a17'; g.fillRect(158, 170, 26, 46);
    g.fillStyle = '#8a968c'; g.fillRect(212, 108, 9, 17); for (let y = 0; y < 240; y += 4) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, y, 320, 2); }
    g.fillStyle = '#dfe8df'; g.font = '700 21px monospace'; g.fillText('CAM 1  02:50:14', 14, 28);
  });
  plane(0.34, 0.255, new T.MeshBasicMaterial({ map: screen, color: 0xa0a0a0 }), X + 3.75, 1.5, -7.443, Math.PI);

  // ---- What tonight has left here
  const clues = [];
  const card = (a, b, draw, size, x, y, z, turn) => { const o = flat(size, size * b / a, std({ map: painted(a, b, draw) }), x, y, z, turn); o.receiveShadow = true; };
  if (truth === 'husband') {
    card(200, 200, g => { g.fillStyle = '#cfc9ba'; g.fillRect(0, 0, 200, 200); g.strokeStyle = '#a89f8c'; g.strokeRect(8, 8, 184, 184); g.fillStyle = '#1c2440'; g.font = '700 34px Georgia, serif'; for (const [i, t] of ['STARLITE', '6', 'SATURDAY'].entries()) for (let k = 0; k < 3; k++) g.fillText(t, 14 + k + (i === 1 ? 70 : 0), 62 + i * 48 + k, 176); }, 0.14, -0.5, 1.1085, -4.72, 0.35);
    box(0.24, 0.05, 0.17, std({ color: 0x3a4a5a }), 2.95, 0.785, -8.95, null, 0.006).rotation.y = 0.4;
    box(0.2, 0.004, 0.13, M.red, 2.95, 0.8115, -8.95, null, 0).rotation.y = 0.4;
    box(0.24, 0.012, 0.17, std({ color: 0x3a4a5a }), 2.62, 0.765, -9.02, null, 0.004).rotation.y = -0.5;
    for (let i = 0; i < 5; i++) { const o = cyl(0.0046, 0.0046, 0.03, M.brass, 2.72 + i * 0.022, 0.762, -8.72 + (i % 2) * 0.03, null, 10); o.rotation.set(Math.PI / 2, 0, i * 1.1); }
    clues.push(['b_napkin', -0.5, 1.1, -4.72], ['b_box', 2.9, 0.79, -8.93]);
  } else if (truth === 'brother') {
    card(260, 180, g => { g.fillStyle = '#c4bc9e'; g.fillRect(0, 0, 260, 180); g.fillStyle = '#7a705a'; g.fillRect(129, 0, 3, 180); g.fillStyle = '#23304a'; g.font = 'italic 17px Georgia, serif'; for (const [i, t] of ['P. Doyle  60', 'Hutch  225', 'T. Lowe  90', '', 'D. REYES  1400', 'Tue 9 a.m.'].entries()) g.fillText(t, 10, 28 + i * 27); g.strokeStyle = '#8a2018'; g.lineWidth = 4; g.strokeRect(5, 116, 120, 56); }, 0.27, 2.55, 0.7612, -8.9, 0.3);
    const bag = group(3.0, 0.76, -8.72, 0.5), tan = std({ color: 0x7a4f2e, roughness: 0.5 });
    kit.box(0.3, 0.2, 0.11, tan, 0, 0.1, 0, bag, 0.03, 4);
    const strap = kit.add(new T.TorusGeometry(0.11, 0.008, 8, 28, Math.PI), tan, 0, 0.19, 0, bag); strap.rotation.x = 0.5;
    kit.box(0.05, 0.03, 0.01, M.brass, 0, 0.15, 0.058, bag, 0.003);
    clues.push(['b_book', 2.55, 0.76, -8.9], ['b_bag', 3.0, 0.88, -8.72]);
  } else {
    card(160, 260, g => { g.fillStyle = '#cfc9ba'; g.fillRect(0, 0, 160, 260); g.fillStyle = '#26241f'; g.font = `700 22px ${FONT}`; g.fillText('THE LOCK', 34, 32); g.font = `400 18px ${FONT}`; for (const [i, t] of ['beer x 9', '36.00', '02:55'].entries()) g.fillText(t, 20, 74 + i * 30); g.strokeStyle = '#1c2440'; g.lineWidth = 3; g.beginPath(); g.moveTo(20, 210); for (let i = 0; i < 12; i++) g.lineTo(20 + i * 10, 210 + (i % 2 ? -22 : 8)); g.stroke(); }, 0.09, -0.5, 1.1085, -4.72, 0.3);
    clues.push(['b_tab', -0.5, 1.1, -4.72], ['b_tape', 3.75, 1.5, -7.44]);
  }

  function wire({ pointLight, swingDoor, things, look }) {
    const L = {
      neon: pointLight(0xff7a50, 0.7, 10, X + 1.2, 3.1, 1.6), lamp: pointLight(0xffc07a, 0.6, 15, X - 4.6, 5.2, 2.1), moon: pointLight(0x7f9bc8, 0.22, 26, X + 5, 7.5, 6.5),
      pool: pointLight(0xffd79a, 0.8, 9, X - 2.5, 1.74, -2.2), counter: pointLight(0xffa860, 0.85, 9, X + 1.0, 2.4, -4.5), back: pointLight(0xffd9a0, 0.75, 7, X + 2.4, 2.0, -8.7)
    };
    const doors = { front: doorOf(swingDoor, leaves.front, 2.3, -0.045, 0.9), back: doorOf(swingDoor, leaves.back, 2.2, -7.04, 0.8) };
    const stepped = () => talk.known('marcus_word') || talk.known('marcus_gun');
    const spot = p => p.z > -0.06 ? 'street' : p.z > -7.04 ? 'bar' : 'barback';
    things.push(doors.front.thing, Object.assign(doors.back.thing, { seen: () => stepped() || spot(body) === 'barback' }),
      { at: () => new T.Vector3(Math.max(X - 1.6, Math.min(X + 2.4, body.x)), 1.3, 2.5), reach: 2.2, text: () => 'Get in the car', use() { car.getIn(); } },
      { at: () => new T.Vector3(X - 2.4, 1.35, -5.75), reach: 2.6, seen: () => spot(body) === 'bar', text: () => 'Talk', use() { talk.knock('frank'); } },
      { at: () => new T.Vector3(folk.marcus.now()[0], 1.45, folk.marcus.now()[1]), reach: 2.2, seen: () => spot(body) === 'bar', text: () => 'Talk', use() { talk.knock('marcus'); } });
    for (const [id, x, y, z] of clues) look(id, X + x, y, z);
    const open = d => d.open > 0;
    return {
      doors, rain: rainOver(-12, 12, 0.6, 10, 800), lights: Object.values(L), moon: L.moon, whereIs: spot,
      choose: p => ({ street: [L.neon, L.lamp, open(doors.front) && L.pool, L.moon], bar: [L.counter, L.pool, open(doors.back) && L.back, L.neon], barback: [L.back, open(doors.back) && L.counter, open(doors.back) && L.pool, L.neon] })[spot(p)],
      see: p => ({ front: spot(p) !== 'barback' || open(doors.back), street: spot(p) === 'street' || open(doors.front), bar: spot(p) === 'bar' || open(doors.front) || open(doors.back), barback: spot(p) === 'barback' || open(doors.back) }),
      brightness: p => ({ street: 0.4, bar: 0.5, barback: 0.55 })[spot(p)],
      dim() {}
    };
  }
  const barrier = [X + 2.3, -6.72, X + 2.9, -6.22, 1.9];                          // Marcus in front of the back door
  solid.push(barrier);
  const folk = {
    frank: { at: [X - 2.4, -5.78], turn: 0, stand: [X - 2.4, -4.28], seen: ['bar'] },
    marcus: {
      at: [X + 2.6, -6.5], turn: 0, stand: [X + 2.6, -5.35], seen: ['bar', 'barback'],
      now() { return talk.known('marcus_word') || talk.known('marcus_gun') ? this.aside.at : this.at; },
      aside: { at: [X + 1.55, -6.55], stand: [X + 1.7, -5.4], when: () => talk.known('marcus_word') || talk.known('marcus_gun'), clear() { barrier[0] = X + 1.3; barrier[2] = X + 1.8; } }
    }
  };
  const partOf = (min, max) => min.z < -0.05 && max.z > -0.09 && max.z < 0.06 ? 'front' : max.z > -0.09 ? 'street' : max.z < -7.05 ? 'barback' : 'bar';
  return { X, parts: ['street', 'front', 'bar', 'barback'], partOf, leaves: Object.values(leaves), folk, wire, arrive: [X + 2.5, 1.9], parked: { x: X + 0.4, z: 3.2, turn: Math.PI / 2, box: [X + -2.30, 1.90, X + 3.10, 4.50] } };
}
