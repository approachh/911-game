// The Starlite Motel: a wet yard, the office and room 6 with its bathroom. It is built from the same pieces as the flat
// (flat.js hands them over as "kit") and lies far away from it, at x = MOTEL_X; coordinates below are counted from there.
// What is found in the room depends on CASE.truth.
const MOTEL_X = 100;
function buildMotel(kit) {
  const { T, M, std, pbr, glowing, rnd, root, plane, painted, solid, walls, scene, lathe } = kit, X = MOTEL_X, truth = CASE.truth;
  const { w, box, soft, cyl, flat, stop, group, FONT, asphalt, leaves, leafAt, patrolCar, rainOver, doorOf } = placeKit(kit, X);

  // ---- Shell
  const stucco = pbr('ceil', { color: 0x7d8f8a }), paper = pbr('wallA', { color: 0xc2a884 }), slab = pbr('ceil', { color: 0x6b6a66 });
  const doorM = pbr('paint', { color: 0x7fa0a0 }, 1), out = { pz: stucco };
  w(-16, 1.55, 18, 20, std({ map: asphalt, roughness: 0.32 }), {}, -0.12, -0.02, 4);
  w(-8, -0.12, 9, 1.55, slab, {}, -0.1, 0, 2);
  // Front: office window, office door, room 5, room 6, room 7
  w(-6.72, -0.12, -6.2, 0, paper, out);
  w(-6.2, -0.12, -4.3, 0, paper, out, 0, 0.9);
  w(-6.2, -0.12, -4.3, 0, paper, out, 2.1);
  w(-4.3, -0.12, -3.9, 0, paper, out);
  w(-3.9, -0.12, -3, 0, paper, out, 2.1);
  w(-3, -0.12, 2.1, 0, paper, out);
  w(2.1, -0.12, 3, 0, paper, out, 2.1);
  w(3, -0.12, 8, 0, paper, out);
  // Office
  w(-6.72, -4, -6.6, -0.12, paper);
  w(-2.6, -4, -2.48, -0.12, paper);
  w(-6.72, -4.12, -2.48, -4, paper);
  w(-6.6, -4, -2.6, -0.1, M.floor, {}, -0.1, 0, 1.5);
  w(-6.72, -4.12, -2.48, 0, M.ceil, {}, 2.7, 2.8, 2.4);
  // Room 6 and its bathroom
  const tile = pbr('ceil', { color: 0xa9b3ac });
  w(1.58, -5.22, 1.7, -0.12, paper);
  w(5.9, -7.52, 6.02, -0.12, paper);
  w(1.58, -5.22, 4.6, -5.1, paper);
  w(5.3, -5.22, 5.9, -5.1, paper);
  w(4.6, -5.22, 5.3, -5.1, paper, {}, 2.1);
  w(3.78, -7.52, 3.9, -5.22, tile);
  w(3.78, -7.52, 6.02, -7.4, tile);
  w(1.7, -5.16, 5.9, -0.1, pbr('carpet', { color: 0x7d8a70 }), {}, -0.1, 0, 1.6);
  w(3.9, -7.4, 5.9, -5.16, std({ map: kit.tiles, roughness: 0.35 }), {}, -0.1, 0, 0.9);
  w(1.58, -5.22, 6.02, 0, M.ceil, {}, 2.7, 2.8, 2.4);
  w(3.78, -7.52, 6.02, -5.22, M.ceil, {}, 2.7, 2.8, 2.4);
  // Upper floor: a gallery that is the roof over the walk
  w(-8, -0.12, 9, 2, slab, {}, 2.62, 2.74, 2);
  w(-8, -0.2, 9, 0, stucco, {}, 2.74, 5.6);
  box(17.6, 0.12, 2.6, M.steelD, 0.5, 5.66, 0.9);
  for (let i = 0; i < 6; i++) {
    const x = -6.6 + i * 2.9;
    box(0.09, 2.66, 0.09, M.steelD, x, 1.3, 1.85);
    box(0.09, 2.9, 0.09, M.steelD, x, 4.2, 1.85);
    stop(x - 0.06, 1.79, x + 0.06, 1.91, 2.6, 0x5b6166);
    box(0.9, 2.05, 0.05, doorM, x + 0.7, 3.78, 0.02);
    box(1.15, 1.1, 0.03, M.black, x + 1.95, 3.95, 0.02);
  }
  for (const y of [3.05, 3.4, 3.72]) box(17, 0.035, 0.035, M.steelD, 0.5, y, 1.88, null, 0);
  for (let i = 0; i < 58; i++) box(0.018, 0.95, 0.018, M.steelD, -7.9 + i * 0.29, 3.22, 1.88, null, 0);
  // Yard: a board fence, bays, nothing but night behind it
  const board = pbr('wood', { color: 0x5b564e }, 1);
  for (const [x0, z0, x1, z1] of [[-8.1, 1.9, -8, 9], [9, 1.9, 9.1, 9], [-8.1, 9, 9.1, 9.1]]) {
    solid.push([X + x0, z0, X + x1, z1, 2]);
    walls.push([X + x0, 0, z0, X + x1, 1.8, z1]);
    const along = x1 - x0 > z1 - z0, long = along ? x1 - x0 : z1 - z0;
    for (let i = 0; i < long / 0.17; i++) { const h = 1.75 + rnd(-0.05, 0.05); box(along ? 0.155 : 0.03, h, along ? 0.03 : 0.155, board, along ? x0 + 0.09 + i * 0.17 : x0, h / 2, along ? z0 : z0 + 0.09 + i * 0.17, null, 0); }
    kit.blocker(X + x0, 0, z0, X + x1, 1.8, z1, 0x5b564e);
  }
  for (const [x0, x1] of [[-8, -7.9], [8.9, 9]]) { solid.push([X + x0, -0.2, X + x1, 2, 2]); box(0.06, 2.6, 1.9, stucco, (x0 + x1) / 2, 1.3, 0.95); }
  const line = std({ color: 0x8d8b80, roughness: 0.6 });
  for (let i = 0; i < 6; i++) flat(0.09, 4.6, line, -6 + i * 2.7, -0.012, 4.5);

  // ---- Doors and windows on the front
  leafAt('office', -3.9, -0.045, 0.9, doorM, 'OFFICE');
  leafAt('room', 2.1, -0.045, 0.9, doorM, '6');
  leafAt('bath', 4.6, -5.16, 0.7, M.woodL);
  kit.frame(X - 3.45, -0.06, 0.9, 'x', M.white);
  kit.frame(X + 2.55, -0.06, 0.9, 'x', M.white);
  kit.frame(X + 4.95, -5.16, 0.7, 'x', M.woodL);
  kit.shutDoor(X - 0.75, 0, 0, 0.9, doorM, '5');
  kit.shutDoor(X + 6.9, 0, 0, 0.9, doorM, '7');
  const blinds = (light, dark) => painted(128, 128, (g, a, b) => { for (let y = 0; y < b; y += 8) { const q = g.createLinearGradient(0, y, 0, y + 8); q.addColorStop(0, light); q.addColorStop(0.75, dark); q.addColorStop(1, '#0a0a0a'); g.fillStyle = q; g.fillRect(0, y, a, 8); } });
  function windowOut(x, y, width, h, light, dark) {
    plane(width, h, new T.MeshBasicMaterial({ map: blinds(light, dark) }), X + x, y, 0.006);
    for (const s of [-1, 1]) { box(0.07, h + 0.14, 0.06, M.white, x + s * (width / 2 + 0.03), y, 0.02); box(width + 0.2, 0.07, 0.07, M.white, x, y + s * (h / 2 + 0.035), 0.02); }
    box(0.03, h, 0.03, M.white, x, y, 0.02);
  }
  windowOut(-5.25, 1.5, 1.9, 1.2, '#8f7d52', '#4d4128');
  plane(1.9, 1.2, std({ map: blinds('#9c947c', '#5a5546') }), X - 5.25, 1.5, -0.125, Math.PI);
  windowOut(0.75, 1.5, 1.2, 1.15, '#17191c', '#0c0d0f');
  windowOut(4.6, 1.5, 1.2, 1.15, ...(truth === 'staged' ? ['#1a1c1f', '#0c0d0f'] : ['#7d5f38', '#3d2d1b']));
  kit.windowAt(X + 4.6, 1.55, -0.12, Math.PI, 1.9);
  for (const x of [2.55, -3.45]) {                                             // lamps over the two doors
    box(0.2, 0.09, 0.14, M.black, x, 2.4, 0.08);
    kit.ball(0.06, glowing(0xffdca0), X + x, 2.34, 0.12).castShadow = false;
  }
  // Drinks machine, humming to itself, and ice
  box(0.95, 1.85, 0.7, M.red, -1.9, 0.93, 0.38, null, 0.02);
  plane(0.62, 1.4, new T.MeshBasicMaterial({ map: painted(256, 512, g => {
    g.fillStyle = '#c9d6d8'; g.fillRect(0, 0, 256, 512); g.fillStyle = '#a3211c'; g.fillRect(0, 0, 256, 120); g.fillStyle = '#f2ead8'; g.font = `700 70px ${FONT}`; g.textAlign = 'center'; g.fillText('SODA', 128, 84);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) { g.fillStyle = ['#8f2620', '#2f5f8a', '#3f7a45', '#b98a2c', '#5b3f77'][(r * 2 + i) % 5]; g.fillRect(18 + i * 38, 150 + r * 88, 28, 60); g.fillStyle = '#5b6468'; g.fillRect(10, 214 + r * 88, 236, 6); }
  }), color: 0x5c5c5c }), X - 2, 1.02, 0.736);
  box(0.16, 0.5, 0.02, M.black, -1.54, 1.2, 0.735);
  stop(-2.4, 0, -1.4, 0.75, 1.85, 0x9c1f18);
  box(0.7, 1.2, 0.6, M.white, 7.95, 0.6, 0.32, null, 0.02);
  stop(7.55, 0, 8.35, 0.65, 1.2, 0xc9c5b6);

  // ---- The sign on its pole
  const pole = group(-6.6, 0, 5.6);
  cyl(0.08, 0.08, 5, M.steelD, 0, 2.5, 0, pole);
  stop(-6.7, 5.5, -6.5, 5.7, 3, 0x5b6166);
  box(0.16, 1.9, 3.3, M.black, 0, 4.6, 0, pole, 0.02);
  const neon = painted(512, 288, (g, a, b) => {
    g.fillStyle = '#0b0a0d'; g.fillRect(0, 0, a, b);
    g.textAlign = 'center';
    for (const [text, color, y, size] of [['STARLITE', '#ff6aa8', 112, 104], ['MOTEL', '#55d0ff', 194, 70], ['VACANCY', '#ffb04a', 256, 34]]) {
      g.font = `600 ${size}px ${FONT}`; g.shadowColor = color; g.shadowBlur = 22; g.strokeStyle = color; g.lineWidth = 6; g.strokeText(text, a / 2, y, a * 0.9); g.shadowBlur = 0; g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeText(text, a / 2, y, a * 0.9);
    }
  });
  for (const s of [-1, 1]) plane(3.2, 1.8, new T.MeshBasicMaterial({ map: neon }), 0.09 * s, 4.6, 0, s * Math.PI / 2, pole);

  patrolCar(0.75, 4.7, 0);

  // ---- Office
  box(3, 1.02, 0.55, M.woodD, -5.1, 0.51, -2.15, null, 0.01);
  box(3.1, 0.05, 0.68, M.wood, -5.1, 1.05, -2.12, null, 0.012);
  stop(-6.6, -2.46, -3.56, -1.78, 1.07, 0x6b5a48);
  box(0.36, 0.03, 0.26, M.cream, -5.45, 1.09, -2.05).rotation.y = 0.15;          // the register
  box(0.012, 0.012, 0.15, M.black, -5.35, 1.112, -2.02).rotation.y = 0.8;
  lathe([[0, 0.05], [0.03, 0.045], [0.045, 0.015], [0.05, 0]], M.brass, X - 4.45, 1.075, -2);
  box(0.3, 0.26, 0.28, M.black, -6.2, 1.21, -2.2, null, 0.03);                      // a small television turned to the clerk
  cyl(0.06, 0.08, 0.02, M.black, -3.9, 1.085, -2.2);
  cyl(0.008, 0.008, 0.3, M.brass, -3.9, 1.23, -2.2);
  lathe([[0.05, 0.12], [0.13, 0], [0.125, 0], [0.045, 0.12]], std({ color: 0x2f5a44, side: T.DoubleSide, roughness: 0.3 }), X - 3.9, 1.32, -2.2);
  box(1.1, 0.62, 0.03, M.woodL, -5.2, 1.62, -3.98);                                // keys, one hook for each room
  for (let i = 0; i < 12; i++) {
    const x = -5.63 + (i % 6) * 0.172, y = 1.76 - Math.floor(i / 6) * 0.28;
    box(0.012, 0.02, 0.03, M.brass, x, y, -3.955, null, 0);
    if (i !== 5) { box(0.03, 0.055, 0.008, M.red, x, y - 0.075, -3.945, null, 0); box(0.01, 0.05, 0.006, M.steel, x, y - 0.03, -3.945, null, 0); }
  }
  plane(0.5, 0.7, std({ map: painted(200, 280, g => { g.fillStyle = '#b9ad8d'; g.fillRect(0, 0, 200, 280); g.fillStyle = '#7a2a22'; g.font = `700 34px ${FONT}`; g.textAlign = 'center'; g.fillText('NO PETS', 100, 60); g.fillText('NO CHECKS', 100, 120); g.fillStyle = '#2b2a26'; g.font = `600 26px ${FONT}`; g.fillText('CHECK OUT 11', 100, 190); g.fillText('ICE IS FREE', 100, 235); }) }), X - 2.606, 1.6, -2.7, -Math.PI / 2);
  for (const z of [-0.75, -1.35]) {                                               // two chairs nobody sits on
    const g = group(-6.2, 0, z, Math.PI / 2);
    box(0.46, 0.05, 0.44, M.red, 0, 0.44, 0, g, 0.02, 3);
    box(0.46, 0.4, 0.05, M.red, 0, 0.72, -0.22, g, 0.02, 3).rotation.x = -0.12;
    for (const a of [-1, 1]) for (const b of [-1, 1]) cyl(0.011, 0.011, 0.44, M.steel, a * 0.2, 0.22, b * 0.19, g, 8);
  }
  stop(-6.5, -1.65, -5.9, -0.45, 0.8, 0x9c1f18);
  box(1.2, 0.05, 0.2, M.white, -4.6, 2.675, -1.7);
  box(1.1, 0.026, 0.05, glowing(0xf0ecd0), -4.6, 2.64, -1.7).castShadow = false;
  box(0.7, 0.035, 0.03, M.woodD, -3.15, 1.75, -3.975);
  const coat = (x, y, m, k) => { const g = new T.CylinderGeometry(0.08, 0.2, 0.9, 24, 6, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const f = 1 + Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 7) * 0.09; p.setXYZ(i, p.getX(i) * f, p.getY(i), p.getZ(i) * f * 0.45); } g.computeVertexNormals(); const o = kit.add(g, m, X + x, y, -3.87); o.scale.setScalar(k); for (const s of [-1, 1]) { const arm = kit.add(new T.CylinderGeometry(0.035 * k, 0.05 * k, 0.55 * k, 12), m, X + x + s * 0.14 * k, y + 0.08 * k, -3.86); arm.rotation.z = s * 0.2; } };
  coat(-3.38, 1.3, M.coat, 1);
  if (truth === 'staged') coat(-2.92, 1.48, std({ color: 0xc99a1e, roughness: 0.35, side: T.DoubleSide }), 0.56);

  // ---- Room 6
  const sheet = pbr('cloth', { color: 0xb9b3a2 }), spread = pbr('cloth', { color: 0x7a4a3a }), telly = std({ color: 0x15171a, roughness: 0.15 });
  const mess = truth === 'husband';
  box(2.0, 0.3, 1.5, M.woodD, 2.75, 0.17, -3.55, null, 0.01);
  box(0.06, 0.95, 1.64, M.woodD, 1.735, 0.62, -3.55, null, 0.014);
  soft(1.95, 0.24, 1.46, sheet, 2.78, 0.43, -3.55).rotation.y = mess ? 0.1 : 0;
  soft(1.35, 0.1, 1.54, spread, 3.12, 0.53, -3.55).rotation.y = mess ? 0.32 : 0;
  for (const z of [-3.9, -3.2]) soft(0.38, 0.14, 0.58, sheet, mess && z > -3.5 ? 3.9 : 2.02, mess && z > -3.5 ? 0.09 : 0.6, mess && z > -3.5 ? -2.4 : z).rotation.y = mess ? 0.6 : 0.05;
  stop(1.72, -4.34, 3.8, -2.76, 0.58, 0x7a4a3a);
  for (const z of [-2.4, -4.72]) { box(0.42, 0.5, 0.42, M.woodL, 1.93, 0.25, z, null, 0.01); box(0.012, 0.16, 0.34, M.wood, 2.145, 0.34, z); }
  stop(1.72, -2.63, 2.16, -2.17, 0.5, 0x8a6a48);
  stop(1.72, -4.95, 2.16, -4.5, 0.5, 0x8a6a48);
  box(0.17, 0.035, 0.23, std({ color: 0x3f1f1c }), 1.92, 0.52, -4.72).rotation.y = 0.2;  // the bible, as everywhere
  const lampAt = mess ? [2.45, 0.12, -2.05] : [1.93, 0.5, -2.4];
  {
    const g = group(...lampAt);
    if (mess) g.rotation.set(0, 0.7, 1.5);
    lathe([[0.075, 0], [0.08, 0.015], [0.03, 0.04], [0.055, 0.13], [0.045, 0.2], [0.012, 0.25], [0.012, 0.3]], M.china, 0, 0, 0, g);
    lathe([[0.085, 0.2], [0.15, 0], [0.146, 0], [0.081, 0.2]], M.cream, 0, 0.27, 0, g);
  }
  box(0.45, 0.72, 1.3, M.woodL, 5.66, 0.36, -3.2, null, 0.01);                        // drawers and a television
  for (const y of [0.18, 0.42, 0.63]) for (const z of [-3.52, -2.88]) { box(0.012, 0.19, 0.58, M.wood, 5.43, y, z); kit.ball(0.013, M.brass, X + 5.418, y, z); }
  stop(5.4, -3.88, 5.9, -2.54, 0.74, 0x8a6a48);
  box(0.42, 0.44, 0.56, M.black, 5.66, 0.95, -3.35, null, 0.03, 3);
  box(0.012, 0.34, 0.44, telly, 5.446, 0.97, -3.35, null, 0.004);
  for (const s of [-1, 1]) cyl(0.004, 0.004, 0.42, M.steel, 5.7, 1.35, -3.35 + s * 0.08, null, 6).rotation.x = s * 0.45;
  const chair = group(mess ? 3.9 : 4.1, mess ? 0.24 : 0, mess ? -1.5 : -0.85, 0.5);
  if (mess) chair.rotation.set(Math.PI / 2, 0, 0.9);
  box(0.44, 0.06, 0.42, M.woodD, 0, 0.44, 0, chair, 0.01);
  box(0.44, 0.5, 0.04, M.woodD, 0, 0.74, -0.2, chair, 0.01);
  for (const a of [-1, 1]) for (const b of [-1, 1]) box(0.04, 0.44, 0.04, M.woodD, a * 0.19, 0.22, b * 0.17, chair);
  stop(...(mess ? [3.55, -1.8, 4.3, -1.15] : [3.86, -1.1, 4.36, -0.6]), 0.8, 0x6b5a48);
  cyl(0.34, 0.34, 0.035, M.wood, 4.95, 0.72, -0.62, null, 32);
  cyl(0.03, 0.03, 0.7, M.black, 4.95, 0.35, -0.62);
  cyl(0.2, 0.22, 0.02, M.black, 4.95, 0.012, -0.62);
  stop(4.65, -0.95, 5.25, -0.3, 0.74, 0x6b5a48);
  {
    const art = painted(256, 160, (g, a, b) => { const q = g.createLinearGradient(0, 0, 0, b); q.addColorStop(0, '#c4794a'); q.addColorStop(0.55, '#d9b071'); q.addColorStop(0.56, '#3c5a62'); q.addColorStop(1, '#1e3238'); g.fillStyle = q; g.fillRect(0, 0, a, b); g.fillStyle = '#f0d9a0'; g.beginPath(); g.arc(180, 80, 14, 0, 7); g.fill(); g.fillStyle = '#20262a'; g.beginPath(); g.moveTo(60, 100); g.lineTo(110, 100); g.lineTo(100, 112); g.lineTo(70, 112); g.fill(); g.beginPath(); g.moveTo(84, 98); g.lineTo(84, 48); g.lineTo(112, 94); g.fill(); });
    const o = box(0.03, 0.62, 0.95, M.woodD, 1.72, 1.6, -3.55);
    if (mess) o.rotation.x = 0.12;
    const p = plane(0.86, 0.53, std({ map: art, roughness: 0.6 }), X + 1.738, 1.6, -3.55, Math.PI / 2);
    if (mess) p.rotation.set(0, Math.PI / 2, 0.12, 'YXZ');
  }
  // Bathroom
  const enamel = std({ color: 0xc4c1b2, roughness: 0.16 });
  box(1.96, 0.5, 0.05, enamel, 4.9, 0.3, -6.72, null, 0.015, 3);
  box(1.96, 0.05, 0.64, enamel, 4.9, 0.14, -7.06);
  box(1.96, 0.5, 0.05, enamel, 4.9, 0.3, -7.37, null, 0.015, 3);
  for (const x of [3.93, 5.87]) box(0.05, 0.5, 0.66, enamel, x, 0.3, -7.05, null, 0.015, 3);
  stop(3.9, -7.4, 5.9, -6.69, 0.56, 0xc4c1b2);
  cyl(0.009, 0.009, 1.1, M.steel, 5.86, 1.5, -7.05);
  lathe([[0.05, -0.05], [0.1, -0.03], [0.2, 0.05], [0.24, 0.145], [0.24, 0.165], [0.225, 0.16], [0.19, 0.09], [0.13, 0.03], [0, 0.02]], enamel, X + 4.15, 0.7, -6.2);
  cyl(0.055, 0.075, 0.66, enamel, 4.13, 0.33, -6.2);
  cyl(0.011, 0.011, 0.12, M.steel, 3.95, 0.93, -6.2);
  plane(0.42, 0.55, std({ color: 0x3a4246, roughness: 0.08, metalness: 0.5 }), X + 3.907, 1.55, -6.2, Math.PI / 2);
  stop(3.9, -6.45, 4.4, -5.95, 0.88, 0xc4c1b2);
  lathe([[0, 0], [0.12, 0], [0.11, 0.18], [0.17, 0.36], [0.2, 0.4], [0.15, 0.4], [0.1, 0.25], [0, 0.22]], enamel, X + 5.5, 0, -6.1).scale.x = 1.25;
  box(0.17, 0.36, 0.4, enamel, 5.8, 0.62, -6.1, null, 0.02, 3);
  stop(5.25, -6.32, 5.9, -5.88, 0.8, 0xc4c1b2);
  kit.ball(0.1, glowing(0xcfc9ae), X + 4.95, 2.66, -5.5).castShadow = false;

  // ---- What tonight has left here
  const clues = [];                                          // [id of case.js, x, y, z]
  const stain = (draw, a, b, size, x, z, turn) => { const o = flat(size, size * b / a, kit.drain(a, b, draw), x, 0.006, z, turn); return o; };
  if (truth === 'husband') {
    for (let i = 0; i < 9; i++) stain(g => { g.fillStyle = 'rgba(14,12,9,.85)'; g.beginPath(); g.ellipse(32, 40, 17, 32, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(32, 104, 14, 18, 0, 0, 7); g.fill(); g.globalCompositeOperation = 'destination-out'; for (let y = 8; y < 124; y += 11) g.fillRect(8, y, 48, 4); }, 64, 128, 0.13, 2.6 + i * 0.24 + (i % 2) * 0.05, -0.75 - i * 0.47 + (i % 2 ? 0.1 : 0), 0.45 + (i % 2) * 0.12);
    box(0.02, 0.32, 0.05, M.woodL, 3.02, 1.05, -0.17).rotation.z = 0.25;            // the splintered frame
    for (let i = 0; i < 9; i++) { const o = box(rnd(0.05, 0.13), 0.008, 0.014, M.woodL, 2.7 + rnd(-0.3, 0.45), 0.008, -0.5 - rnd(0.6)); o.rotation.y = rnd(3); }
    const p = flat(0.13, 0.09, std({ map: painted(260, 180, g => { g.fillStyle = '#d6d0c0'; g.fillRect(0, 0, 260, 180); g.fillStyle = '#6f8a8c'; g.fillRect(12, 12, 236, 156); g.fillStyle = '#c49a80'; g.beginPath(); g.arc(100, 74, 25, 0, 7); g.arc(164, 100, 19, 0, 7); g.fill(); g.fillStyle = '#4a2f22'; g.beginPath(); g.arc(100, 62, 27, 3.1, 6.3); g.arc(164, 92, 20, 3.1, 6.3); g.fill(); g.fillStyle = '#7d3a44'; g.fillRect(74, 100, 52, 68); g.fillStyle = '#c99a1e'; g.fillRect(145, 120, 38, 48); g.fillStyle = 'rgba(60,10,8,.75)'; g.beginPath(); g.ellipse(226, 146, 18, 26, 0.5, 0, 7); g.fill(); }) }), 3.45, 0.008, -2.2, 0.5);
    p.receiveShadow = true;
    flat(0.09, 0.17, std({ map: painted(120, 226, g => { g.fillStyle = '#cfcab8'; g.fillRect(0, 0, 120, 226); g.fillStyle = '#26241f'; g.textAlign = 'center'; g.font = `700 15px ${FONT}`; g.fillText('CANAL ST AUTO', 60, 28); g.font = `400 13px ${FONT}`; for (const [i, t] of ['brake pads  2', 'labour', 'cash', 'served by PAUL'].entries()) g.fillText(t, 60, 66 + i * 32); }) }), 4.75, 0.008, -4.55, -0.4);
    clues.push(['m_door', 3.02, 1.05, -0.12], ['m_prints', 3.15, 0, -1.75], ['m_photo', 3.45, 0, -2.2], ['m_receipt', 4.75, 0, -4.55]);
  } else if (truth === 'brother') {
    stain(g => { g.fillStyle = '#4a0a07'; for (let i = 0; i < 22; i++) { g.beginPath(); g.ellipse(20 + i * 11 + rnd(-5, 5), 32 + rnd(-14, 14), rnd(2, 5), rnd(2, 4), 0, 0, 7); g.fill(); } }, 260, 64, 1.9, 4.2, -4.1, -0.9);
    const red = pbr('cloth', { color: 0x7d1f18 });
    soft(0.42, 0.07, 0.3, red, 3.35, 0.6, -3.2).rotation.y = 0.4;
    soft(0.2, 0.06, 0.24, sheet, 3.6, 0.6, -3.1).rotation.y = 0.9;
    const knife = group(5.58, 0.735, -2.75, 0.7);
    box(0.02, 0.018, 0.12, M.black, 0, 0.002, 0.1, knife, 0.004);
    box(0.003, 0.03, 0.2, M.steel, 0, 0.002, -0.06, knife, 0).rotation.z = 1.5;
    flat(0.19, 0.26, std({ map: painted(200, 274, g => { g.fillStyle = '#cbc5b0'; g.fillRect(0, 0, 200, 274); g.fillStyle = '#27324f'; g.font = 'italic 21px Georgia, serif'; for (const [i, t] of ['Meg,', 'I am sorry.', 'I only wanted it', 'back for Mom.', 'Take Noah and go.', 'Don\'t open to him.', 'Don\'t open to me.', 'D.'].entries()) g.fillText(t, 14 + (i === 7 ? 130 : 0), 34 + i * 31); g.fillStyle = 'rgba(96,16,12,.7)'; g.beginPath(); g.ellipse(176, 224, 14, 22, 0.4, 0, 7); g.fill(); }) }), 4.95, 0.741, -0.6, 0.3);
    clues.push(['m_towel', 3.4, 0.62, -3.2], ['m_knife', 5.58, 0.74, -2.75], ['m_letter', 4.95, 0.74, -0.6]);
  } else {
    flat(0.3, 0.21, std({ map: painted(300, 210, g => {
      g.fillStyle = '#d6d0be'; g.fillRect(0, 0, 300, 210); g.lineWidth = 5; g.lineCap = 'round';
      g.strokeStyle = '#2f62b0'; g.strokeRect(90, 96, 120, 40); g.beginPath(); g.moveTo(112, 96); g.lineTo(128, 70); g.lineTo(176, 70); g.lineTo(192, 96); g.stroke(); g.fillStyle = '#2f62b0'; g.beginPath(); g.arc(118, 142, 13, 0, 7); g.arc(184, 142, 13, 0, 7); g.fill();
      g.strokeStyle = '#b03a2e'; g.beginPath(); g.moveTo(146, 64); g.lineTo(158, 64); g.stroke(); g.strokeStyle = '#4a4a4a'; g.strokeRect(226, 50, 56, 100); g.strokeStyle = '#c99a1e'; g.beginPath(); g.arc(250, 118, 7, 0, 7); g.moveTo(250, 125); g.lineTo(250, 146); g.stroke(); g.strokeStyle = '#8a5a3a'; g.beginPath(); g.moveTo(10, 172); g.lineTo(290, 170); g.stroke();
    }) }), 4.95, 0.741, -0.62, 0.2);
    for (const [i, c] of [0xb03a2e, 0x2f62b0, 0xc99a1e].entries()) cyl(0.004, 0.004, 0.09, std({ color: c }), 5.12 + i * 0.015, 0.745, -0.5 + i * 0.03, null, 8).rotation.set(Math.PI / 2, 0, i);
    for (let i = 0; i < 2; i++) flat(0.17, 0.075, std({ map: painted(270, 120, g => { g.fillStyle = '#d2b98a'; g.fillRect(0, 0, 270, 120); g.fillStyle = '#7a2a22'; g.fillRect(0, 0, 270, 28); g.fillStyle = '#26241f'; g.font = `700 24px ${FONT}`; g.fillText('NORTHBOUND  6:40', 16, 62); g.font = `400 20px ${FONT}`; g.fillText(i ? 'CHILD    ONE WAY' : 'ADULT    ONE WAY', 16, 98); }) }), 5.6, 0.727 + i * 0.002, -2.75 + i * 0.03, 1.2 + i * 0.3);
    soft(0.09, 0.02, 0.05, sheet, 1.9, 0.52, -2.27);
    box(0.1, 0.004, 0.035, std({ color: 0xc79a78 }), 2.02, 0.505, -2.28, null, 0).rotation.y = 0.5;
    for (const [x, z] of [[3.1, -3.75], [3.35, -3.35]]) soft(0.3, 0.08, 0.24, pbr('cloth', { color: x > 3.2 ? 0x4f6f8a : 0x8a7a6a }), x, 0.61, z).rotation.y = x;
    box(0.66, 0.012, 0.03, glowing(0xd8b87a), 4.95, 0.007, -5.125, null, 0).castShadow = false;     // light under the bathroom door
    clues.push(['m_drawing', 4.95, 0.74, -0.62], ['m_bus', 5.6, 0.74, -2.75], ['m_plaster', 1.97, 0.52, -2.27], ['m_coat', -2.92, 1.45, -3.85, 'office']);
  }

  // ---- Second part, after flat.js has merged the still pieces: lights, doors, things to use
  function wire({ pointLight, swingDoor, things, look, hear }) {
    const L = {
      walk: pointLight(0xffce96, 0.62, 9, X + 1.6, 2.3, 0.95), porch: pointLight(0xffce96, 0.55, 8, X - 3.4, 2.3, 0.95), neon: pointLight(0xff6aa0, 0.42, 14, X - 5.7, 3.9, 5.4), moon: pointLight(0x7f9bc8, 0.3, 26, X + 3, 7.5, 8.6),
      office: pointLight(0xe6e3c4, 0.55, 7, X - 4.6, 2.45, -1.6), room: pointLight(0xffb873, 0.62, 6.5, X + lampAt[0] + (mess ? 0.25 : 0), mess ? 0.75 : 0.98, lampAt[2] + (mess ? 0.1 : 0)), bath: pointLight(0xdfe6cf, 0.45, 5, X + 4.95, 2.42, -5.5)
    };
    L.room.on = truth !== 'staged';
    const door = (leaf, hinge, z, width) => doorOf(swingDoor, leaf, hinge, z, width);
    const doors = { office: door(leaves.office, -3.9, -0.045, 0.9), room: door(leaves.room, 2.1, -0.045, 0.9), bath: door(leaves.bath, 4.6, -5.16, 0.7) };
    things.push(doors.office.thing, doors.room.thing);
    if (truth === 'staged') things.push({ at: () => new T.Vector3(X + 4.95, 1.25, -5.1), text: () => 'Knock', use() { talk.knock('megan'); } });
    else things.push(doors.bath.thing);
    if (mess) { doors.room.want = true; doors.room.open = doors.room.max - 0.01; }
    things.push(
      { at: () => new T.Vector3(X + (body.x < X + 0.75 ? 0.05 : 1.45), 1.3, Math.max(3, Math.min(6.4, body.z))), reach: 2.2, text: () => 'Get in the car', use() { car.getIn(); } },
      { at: () => new T.Vector3(X + lampAt[0], lampAt[1] + 0.35, lampAt[2]), reach: 1.9, text: () => 'Lamp', use() { L.room.on = !L.room.on; hear(L.room.on ? 'switch_on' : 'switch_off', { volume: 0.8 }); } },
      { at: () => new T.Vector3(X - 5, 1.3, -2.9), reach: 2.4, seen: () => whereIs(body) === 'office', text: () => 'Talk', use() { talk.knock('clerk'); } },
      ...[['5', -0.75], ['7', 6.9]].map(([n, x]) => ({ at: () => new T.Vector3(X + x, 1.35, 0), text: () => 'Knock', use() { talk.knock('room' + n); } })));
    if (truth === 'brother') things.push({ at: () => new T.Vector3(X + 4.95, 1.25, -6.3), reach: 2.2, text: () => 'Talk', use() { talk.knock('danny'); } });
    for (const [id, x, y, z] of clues) look(id, X + x, y, z);

    const rain = rainOver(-11, 13, 2.15, 15, 900);

    function whereIs(p) { return p.z > -0.06 ? 'yard' : p.x < X - 1 ? 'office' : p.z < -5.16 ? 'bath6' : 'room6'; }
    return {
      doors, rain, lights: Object.values(L), moon: L.moon, whereIs,
      groups: [[L.walk, L.neon, L.moon], [L.office, L.room, L.bath], [L.porch, L.neon, L.moon]],
      choose(p) {
        const room = L.room.on && L.room, open = d => d.open > 0;
        return {
          yard: p.x < X - 1 ? [L.porch, open(doors.office) && L.office, L.neon, L.moon] : [L.walk, open(doors.room) && room, L.neon, L.moon],
          office: [L.office, open(doors.office) && L.porch, L.neon, L.moon],
          room6: [room, open(doors.bath) && L.bath, open(doors.room) && L.walk, L.neon, L.moon],
          bath6: [L.bath, open(doors.bath) && room, L.neon, L.moon]
        }[whereIs(p)];
      },
      see: p => ({ motel: true, office: whereIs(p) === 'office' || doors.office.open > 0, room6: /6/.test(whereIs(p)) || doors.room.open > 0 }),
      brightness: p => ({ yard: p.z < 2.4 ? 0.5 : 0.3, office: 0.66, room6: L.room.on ? 0.5 : 0, bath6: 0.6 })[whereIs(p)],
      dim() { if (!L.room.on) L.room.intensity = 0; }
    };
  }
  // People who are simply there: where they stand, which way they face, where the officer stops to talk to them.
  const folk = { clerk: { at: [X - 5, -2.85], turn: 0, stand: [X - 5, -1.42], seen: ['office', 'yard'] } };
  if (truth === 'brother') folk.danny = { at: [X + 4.95, -6.32], turn: 0, stand: [X + 4.95, -5.5], seen: ['room6', 'bath6'] };
  if (truth === 'brother') solid.push([X + 4.72, -6.5, X + 5.18, -6.14, 1.8]);
  const partOf = (min, max) => max.z > -0.09 ? 'motel' : max.x < X - 1 ? 'office' : 'room6';
  return { X, parts: ['motel', 'office', 'room6'], partOf, leaves: Object.values(leaves), folk, wire, arrive: [X + 2.4, 4.4] };
}
