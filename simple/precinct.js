// The 4th Precinct: the squad room, where the game begins at the officer's desk, the hall, and the kerb outside where the patrol car
// stands. Built like the motel, at x = PRECINCT_X.
const PRECINCT_X = 300;
function buildPrecinct(kit) {
  const { T, M, std, pbr, glowing, rnd, plane, painted, solid, lathe, scene } = kit, X = PRECINCT_X;
  const { w, box, soft, cyl, flat, stop, group, FONT, asphalt, leaves, leafAt, patrolCar, rainOver, doorOf } = placeKit(kit, X);

  // ---- Street
  const slab = pbr('ceil', { color: 0x6b6a66 });
  const plaster = painted(256, 256, g => { g.fillStyle = '#c4c4bc'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '60,60,50' : '255,255,245'},${rnd(0.05)})`; g.fillRect(rnd(256), rnd(256), rnd(1, 5), rnd(1, 5)); } });
  plaster.wrapS = plaster.wrapT = T.RepeatWrapping;
  const stone = std({ map: plaster, color: 0x8d8778, roughness: 0.9 });
  const wallM = std({ map: plaster, color: 0xa3ab98, roughness: 0.85 }), dado = std({ color: 0x34424c, roughness: 0.55 }), rail = std({ color: 0x20282e, roughness: 0.4 });
  const out = { pz: stone };
  w(-18, 2.05, 18, 9.2, std({ map: asphalt, roughness: 0.28 }), {}, -0.16, -0.08, 4);
  w(-18, 0, 18, 2.05, slab, {}, -0.12, 0, 2);
  w(-18, 9.2, 18, 11, slab, {}, -0.12, 0, 2);
  w(-18, -0.12, 0, 0, wallM, out);
  w(0, -0.12, 0.9, 0, wallM, out, 2.1);
  w(0.9, -0.12, 18, 0, wallM, out);
  w(-18, -0.12, 18, 0, stone, {}, 2.7, 9);
  const night = painted(1024, 384, g => {
    g.fillStyle = '#0b0c0f'; g.fillRect(0, 0, 1024, 384);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(60,66,76,${rnd(0.14)})`; g.fillRect(rnd(1024), rnd(384), 13, 5); }
    for (let r = 0; r < 3; r++) for (let i = 0; i < 16; i++) { const x = 18 + i * 64, y = 22 + r * 88, on = Math.random() < 0.1; g.fillStyle = '#1b1c20'; g.fillRect(x - 3, y - 3, 38, 60); g.fillStyle = on ? ['#7d5a30', '#4a5c68'][i % 2] : '#050608'; g.fillRect(x, y, 32, 52); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(x, y + 25, 32, 3); }
    for (let i = 0; i < 6; i++) { g.fillStyle = '#17181a'; g.fillRect(8 + i * 171, 296, 150, 88); for (let y = 306; y < 384; y += 6) { g.fillStyle = '#25272a'; g.fillRect(12 + i * 171, y, 142, 4); } g.fillStyle = '#4a463e'; g.font = `600 17px ${FONT}`; g.fillText(['BAIL BONDS', 'COFFEE', 'PRINTING', 'LAWYER', 'PARKING', 'BAIL BONDS'][i], 22 + i * 171, 290); }
  });
  plane(36, 13.5, new T.MeshBasicMaterial({ map: night }), X, 6.7, 11, Math.PI);
  for (const [x0, z0, x1, z1] of [[-9.1, 0, -9, 9], [9, 0, 9.1, 9], [-9.1, 7.6, 9.1, 7.7]]) solid.push([X + x0, z0, X + x1, z1, 2]);
  const lit = painted(64, 96, (g, a, b) => { for (let y = 0; y < b; y += 6) { const q = g.createLinearGradient(0, y, 0, y + 6); q.addColorStop(0, '#a3a68c'); q.addColorStop(0.75, '#5a5c4c'); q.addColorStop(1, '#15161a'); g.fillStyle = q; g.fillRect(0, y, a, 6); } });
  for (const x of [-7.4, -4.6, -1.8, 2.7, 5.5, 8.3]) for (const y of [1.65, 4.4, 7.6]) {
    if (y < 2 && (x === -1.8 || x === 2.7) || x === -7.4 && y < 2 || y === 4.4 && (x === -1.8 || x === 2.7)) continue;
    const on = y < 2 && x < 7 || x === 5.5 && y === 4.4 || x === -4.6 && y > 7;
    box(1.2, 1.5, 0.05, M.black, x, y, 0.02);
    if (on) plane(1.14, 1.44, new T.MeshBasicMaterial({ map: lit, color: 0x8f8f86 }), X + x, y, 0.047);
    box(1.44, 0.1, 0.18, slab, x, y - 0.82, 0.07);
    box(1.44, 0.14, 0.12, slab, x, y + 0.82, 0.05);
    if (y < 2) for (let i = 0; i < 7; i++) box(0.018, 1.5, 0.018, M.steelD, x - 0.51 + i * 0.17, y, 0.1, null, 0);      // bars
  }
  box(36, 0.3, 0.12, slab, 0, 0.15, 0.05);
  box(36, 0.22, 0.2, slab, 0, 3.2, 0.08);
  // The portal: steps of dark stone round the door, columns, the name of the house, flags, blue lamps
  const pale = std({ map: plaster, color: 0xb0aa9a, roughness: 0.85 }), glowGlass = new T.MeshBasicMaterial({ map: painted(128, 256, (g, a, b) => { const q = g.createLinearGradient(0, 0, 0, b); q.addColorStop(0, '#a9b29a'); q.addColorStop(0.55, '#7b826f'); q.addColorStop(1, '#3d433b'); g.fillStyle = q; g.fillRect(0, 0, a, b); g.fillStyle = 'rgba(20,26,30,.55)'; g.fillRect(0, 168, a, 88); g.fillRect(58, 0, 5, b); }) }), letters = (text, a, b, size, color) => new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: painted(a, b, g => { g.font = `700 ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(0,0,0,.75)'; g.fillText(text, a / 2 + 4, b / 2 + 6, a * 0.97); g.fillStyle = color; g.fillText(text, a / 2, b / 2, a * 0.97); }) });
  // The shield of the department, drawn once and used on the front, in the hall and on the floor
  const shield = painted(512, 600, g => {
    const edge = k => { g.beginPath(); g.moveTo(256, 24 + k); g.quadraticCurveTo(150 + k * 0.4, 92 + k * 0.6, 40 + k, 70 + k); g.quadraticCurveTo(28 + k, 400 - k * 0.4, 256, 582 - k * 1.2); g.quadraticCurveTo(484 - k, 400 - k * 0.4, 472 - k, 70 + k); g.quadraticCurveTo(362 - k * 0.4, 92 + k * 0.6, 256, 24 + k); g.closePath(); };
    g.clearRect(0, 0, 512, 600);
    edge(0); g.fillStyle = '#b08d3e'; g.fill(); edge(12); g.fillStyle = '#16233c'; g.fill(); edge(22); g.strokeStyle = '#c9a552'; g.lineWidth = 4; g.stroke();
    g.fillStyle = '#d8b65f'; g.textAlign = 'center'; g.font = `700 66px ${FONT}`; g.fillText('POLICE', 256, 168); g.font = `600 30px ${FONT}`; g.fillText('DEPARTMENT', 256, 206);
    g.strokeStyle = '#d8b65f'; g.lineWidth = 7; g.beginPath(); g.arc(256, 318, 84, 0, 7); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(256, 318, 72, 0, 7); g.stroke();
    g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 26 : 62; g.lineTo(256 + Math.cos(a) * r, 318 + Math.sin(a) * r); } g.closePath(); g.fill();
    g.font = `600 34px ${FONT}`; g.fillText('4TH PRECINCT', 256, 452); g.font = `400 21px ${FONT}`; g.fillText('SINCE 1911', 256, 484);
  });
  const PORTAL = 0.45;
  for (const s of [-1, 1]) {
    const x = PORTAL + s * 1.72;
    box(0.62, 0.5, 0.62, slab, x, 0.25, 0.34, null, 0.02);
    lathe([[0, 0], [0.25, 0], [0.25, 0.06], [0.2, 0.1], [0.2, 0.14], [0.185, 1.3], [0.165, 2.5], [0.2, 2.54], [0.24, 2.62], [0.24, 2.68], [0, 2.68]], pale, X + x, 0.5, 0.34);
    stop(x - 0.31, 0, x + 0.31, 0.65, 2.6, 0x8a8a86);
    box(0.62, 2.12, 0.05, M.steelD, PORTAL + s * 0.84, 1.06, 0.02, null, 0.004);       // glass beside the door, with the lit hall behind it
    plane(0.5, 1.98, glowGlass, X + PORTAL + s * 0.84, 1.08, 0.048);
    box(0.62, 0.05, 0.03, M.steel, PORTAL + s * 0.84, 1.02, 0.06, null, 0);
    cyl(0.03, 0.03, 0.34, M.black, PORTAL + s * 2.32, 2.28, 0.12);
    kit.ball(0.17, glowing(0x5b9bff), X + PORTAL + s * 2.32, 2.55, 0.24).castShadow = false;
    { const f = group(PORTAL + s * 2.85, 4.15, 0.05); f.rotation.x = 0.75; cyl(0.022, 0.028, 2.1, M.steel, 0, 1.05, 0, f); kit.ball(0.05, M.brass, 0, 2.12, 0, f); }
    const flag = soft(0.13, 1.25, 0.62, std({ color: s < 0 ? 0x1d2f63 : 0x7a1f22, roughness: 0.95 }), PORTAL + s * 2.85, 4.75, 1.18); flag.rotation.x = -0.1;
  }
  box(2.4, 0.5, 0.05, M.steelD, PORTAL, 2.42, 0.02, null, 0.004);
  plane(2.28, 0.4, glowGlass, X + PORTAL, 2.42, 0.048);
  plane(0.42, 0.34, letters('4', 128, 104, 96, '#10161c'), X + PORTAL, 2.42, 0.052);
  box(4.5, 0.5, 0.86, pale, PORTAL, 3.43, 0.4, null, 0.02); box(4.76, 0.12, 1.0, slab, PORTAL, 3.74, 0.44, null, 0.02);
  box(1.5, 0.04, 0.18, glowing(0xffe6c0), PORTAL, 3.165, 0.42, null, 0).castShadow = false;           // light under the porch
  plane(4.1, 0.36, new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: painted(1024, 90, g => { g.font = `700 76px ${FONT}`; g.textAlign = 'center'; g.fillStyle = '#12161c'; g.fillText('4TH PRECINCT', 512, 72); }) }), X + PORTAL, 3.43, 0.842);
  plane(7.4, 0.62, letters('POLICE  DEPARTMENT', 1536, 128, 112, '#cfd9e2'), X + PORTAL, 6.02, 0.06);
  { const p = plane(1.35, 1.58, std({ map: shield, transparent: true, alphaTest: 0.4, roughness: 0.4 }), X + PORTAL, 4.78, 0.09); p.castShadow = false; box(1.0, 1.1, 0.06, pale, PORTAL, 4.82, 0.03, null, 0.02); }
  for (let y = 0.62; y < 3; y += 0.42) box(36, 0.022, 0.03, M.black, 0, y, 0.0, null, 0);                // courses of the stone below
  for (const x of [-4.05, 4.05]) { box(0.34, 9, 0.12, pale, x, 4.5, 0.03, null, 0.01); }
  for (const s of [-1, 1]) { box(0.09, 0.09, 0.24, M.cream, PORTAL + s * 2.42, 3.2, 0.16, null, 0.015).rotation.x = 0.35; cyl(0.03, 0.03, 0.03, M.black, PORTAL + s * 2.42, 3.155, 0.29).rotation.x = 1.92; }   // cameras
  { box(0.9, 1.15, 0.1, M.steelD, -6, 1.55, 0.08, null, 0.01); const p = plane(0.8, 1.05, std({ roughness: 0.6, map: painted(320, 420, g => { g.fillStyle = '#b9b6a6'; g.fillRect(0, 0, 320, 420); g.fillStyle = '#1c2f55'; g.fillRect(0, 0, 320, 54); g.fillStyle = '#e8e4d4'; g.font = `700 30px ${FONT}`; g.textAlign = 'center'; g.fillText('OPEN DAY AND NIGHT', 160, 38, 300); g.fillStyle = '#23262b'; g.font = `400 21px ${FONT}`; ['If somebody hurts you at home,', 'come in. Any hour.', 'Ask to speak to us alone.', '', 'Lost property: Mon to Fri, 9 to 5', '', 'NO PARKING ON THIS SIDE'].forEach((t, i) => g.fillText(t, 160, 104 + i * 38, 300)); }) }), X - 6, 1.55, 0.135); p.receiveShadow = true; }
  for (const x of [-7.4, -5.9, -4.6, 4.9, 6.3, 7.7]) { cyl(0.085, 0.095, 0.82, M.steelD, x, 0.41, 1.72, null, 18); cyl(0.089, 0.089, 0.07, M.cream, x, 0.7, 1.72, null, 18); stop(x - 0.1, 1.62, x + 0.1, 1.82, 0.85, 0x5b6166); }
  leafAt('main', 0, -0.045, 0.9, pbr('paint', { color: 0x4a6a86 }, 1), '4');
  kit.frame(X + 0.45, -0.06, 0.9, 'x', M.steelD);
  cyl(0.05, 0.08, 5.6, M.steelD, -3.3, 2.8, 1.75);                                 // street lamp
  box(0.06, 0.05, 0.9, M.steelD, -3.3, 5.55, 2.15);
  box(0.18, 0.08, 0.4, glowing(0xffcf8a), -3.3, 5.5, 2.55).castShadow = false;
  stop(-3.4, 1.65, -3.2, 1.85, 3, 0x5b6166);
  { const sign = group(3.9, 0, 1.8); cyl(0.025, 0.025, 2.3, M.steel, 0, 1.15, 0, sign, 10); const p = plane(0.42, 0.56, std({ map: painted(150, 200, g => { g.fillStyle = '#c9c5b6'; g.fillRect(0, 0, 150, 200); g.fillStyle = '#9c1f18'; g.font = `700 32px ${FONT}`; g.textAlign = 'center'; g.fillText('POLICE', 75, 60); g.fillText('CARS', 75, 98); g.fillText('ONLY', 75, 136); g.fillRect(20, 160, 110, 8); }) }), 0, 2.0, 0.03, 0, sign); p.receiveShadow = true; box(0.44, 0.58, 0.02, M.steelD, 0, 2.0, 0.012, sign, 0); }
  stop(3.84, 1.74, 3.96, 1.86, 2.2, 0xa9afb4);
  const white = std({ color: 0x8d8b80, roughness: 0.6 });
  for (const x of [-5.9, -2.75, 3.15, 9.3]) flat(0.09, 2, white, x, -0.074, 3.1);   // each car in its own place at the kerb
  patrolCar(0.2, 3.2);
  patrolCar(-8.6, 3.25); patrolCar(6.6, 3.25);
  patrolCar(-4.2, 8.35, -Math.PI / 2);

  // ---- Shell: hall, then the squad room behind it
  const LEFT = -6.4, RIGHT = 6, BACK = -13.2, WINDOWS = [-2.1, 0.9];
  const panel = (x0, z0, x1, z1) => {                                                // darker paint below, with a rail
    const along = x1 - x0 > z1 - z0;
    box(x1 - x0, 1.05, z1 - z0, dado, (x0 + x1) / 2, 0.525, (z0 + z1) / 2, null, 0);
    box(x1 - x0 + (along ? 0 : 0.02), 0.05, z1 - z0 + (along ? 0.02 : 0), rail, (x0 + x1) / 2, 1.07, (z0 + z1) / 2, null, 0.004);
  };
  w(LEFT - 0.12, -4.5, LEFT, -0.12, wallM); w(RIGHT, -4.5, RIGHT + 0.12, -0.12, wallM);
  w(LEFT - 0.12, -4.62, 0, -4.5, wallM);
  w(0.8, -4.62, RIGHT + 0.12, -4.5, wallM);
  w(0, -4.62, 0.8, -4.5, wallM, {}, 2.1);
  w(LEFT - 0.12, BACK - 0.12, LEFT, -4.62, wallM); w(RIGHT, BACK - 0.12, RIGHT + 0.12, -4.62, wallM);
  let from4 = LEFT;
  for (const x of WINDOWS) { w(from4, BACK - 0.12, x - 0.8, BACK, wallM); w(x - 0.8, BACK - 0.12, x + 0.8, BACK, wallM, {}, 0, 0.95); w(x - 0.8, BACK - 0.12, x + 0.8, BACK, wallM, {}, 2.15); from4 = x + 0.8; }
  w(from4, BACK - 0.12, RIGHT, BACK, wallM);
  w(LEFT, -4.56, RIGHT, -0.1, std({ map: kit.tiles, color: 0xb9c4c0, roughness: 0.4 }), {}, -0.1, 0, 1.2);
  w(LEFT, BACK, RIGHT, -4.56, std({ map: kit.tiles, color: 0x8f9a98, roughness: 0.62 }), {}, -0.1, 0, 1.2);
  w(LEFT - 0.12, -4.5, RIGHT + 0.12, -0.1, M.ceil, {}, 2.7, 2.8, 1.2);
  w(LEFT - 0.12, BACK - 0.12, RIGHT + 0.12, -4.62, M.ceil, {}, 2.7, 2.8, 1.2);
  panel(LEFT, -4.5, LEFT + 0.02, -0.12); panel(RIGHT - 0.02, -4.5, RIGHT, -0.12);
  panel(LEFT, BACK, LEFT + 0.02, -4.62); panel(RIGHT - 0.02, BACK, RIGHT, -4.62);
  panel(LEFT, -0.14, -0.1, -0.12); panel(1, -0.14, RIGHT, -0.12);
  panel(LEFT, -4.5, -0.1, -4.48); panel(0.9, -4.5, RIGHT, -4.48);
  panel(LEFT, -4.64, -0.1, -4.62); panel(0.9, -4.64, RIGHT, -4.62);
  panel(LEFT, BACK, WINDOWS[0] - 0.85, BACK + 0.02); panel(WINDOWS[0] + 0.85, BACK, WINDOWS[1] - 0.85, BACK + 0.02); panel(WINDOWS[1] + 0.85, BACK, RIGHT, BACK + 0.02);
  leafAt('own', 0, -4.56, 0.8, pbr('paint', { color: 0x9a8a70 }, 1), 'PATROL');
  kit.frame(X + 0.4, -4.56, 0.8, 'x', M.wood);

  // ---- The hall: the shield on the wall and in the floor, the gate everybody walks through, the front desk where the
  // duty officer stands, radio and screens behind her, chairs for those who wait
  const paper = (x, y, z, turn, a, b, W4, draw) => { const p = plane(W4, W4 * b / a, std({ map: painted(a, b, draw), roughness: 0.9 }), X + x, y, z, turn); p.receiveShadow = true; return p; };
  const notice = (title, rows) => g => { g.fillStyle = '#c9c4b2'; g.fillRect(0, 0, 200, 260); g.fillStyle = '#7a1f1a'; g.font = `700 27px ${FONT}`; g.textAlign = 'center'; g.fillText(title, 100, 38, 184); g.fillStyle = '#26282b'; g.font = `400 18px ${FONT}`; rows.forEach((t, i) => g.fillText(t, 100, 76 + i * 26, 184)); };
  { const o = flat(1.9, 1.9, std({ transparent: true, depthWrite: false, roughness: 0.4, map: painted(512, 512, g => { g.clearRect(0, 0, 512, 512); g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fillStyle = '#16233c'; g.fill(); g.lineWidth = 9; g.strokeStyle = '#a8863a'; g.beginPath(); g.arc(256, 256, 240, 0, 7); g.stroke(); g.lineWidth = 4; g.beginPath(); g.arc(256, 256, 176, 0, 7); g.stroke(); g.fillStyle = '#c4a04c'; g.font = `700 38px ${FONT}`; g.textAlign = 'center'; const t = 'POLICE DEPARTMENT  ·  4TH PRECINCT  ·  '; for (let i = 0; i < t.length; i++) { g.save(); g.translate(256, 256); g.rotate(i / t.length * Math.PI * 2 - 1.1); g.fillText(t[i], 0, -196); g.restore(); } g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 54 : 138; g.lineTo(256 + Math.cos(a) * r, 256 + Math.sin(a) * r); } g.closePath(); g.fill(); }) }), 0.45, 0.004, -2.75, Math.PI); o.castShadow = false; o.rotation.z = 0; }
  // Beside the door to the squad room
  { const p = plane(1.25, 1.46, std({ map: shield, transparent: true, alphaTest: 0.4, roughness: 0.4 }), X + 3.1, 1.78, -4.462); p.receiveShadow = true; }
  box(4.2, 0.03, 0.03, M.brass, 3.4, 2.56, -4.47, null, 0.004);
  for (const [x, c] of [[1.75, 0x1d2f63], [4.45, 0x7a1f22]]) { cyl(0.018, 0.018, 2.3, M.brass, x, 1.15, -4.2); cyl(0.15, 0.17, 0.05, M.brass, x, 0.025, -4.2, null, 28); kit.ball(0.035, M.brass, X + x, 2.32, -4.2); const f = soft(0.24, 1.25, 0.2, std({ color: c, roughness: 0.95 }), x + 0.05, 1.58, -4.19); f.rotation.z = 0.05; stop(x - 0.14, -4.34, x + 0.14, -4.06, 2, c); }
  // Those who did not come home
  paper(5.35, 2.12, -4.468, 0, 420, 70, 0.96, g => { g.fillStyle = '#5a4322'; g.fillRect(0, 0, 420, 70); g.fillStyle = '#d8b65f'; g.font = `600 36px ${FONT}`; g.textAlign = 'center'; g.fillText('WE REMEMBER', 210, 48); });
  for (let i = 0; i < 6; i++) { const x = 5.03 + i % 3 * 0.32, y = 1.82 - Math.floor(i / 3) * 0.42; box(0.26, 0.34, 0.02, M.woodD, x, y, -4.47, null, 0.003); paper(x, y, -4.458, 0, 120, 160, 0.21, g => { g.fillStyle = '#77808a'; g.fillRect(0, 0, 120, 160); g.fillStyle = '#1c2436'; g.beginPath(); g.ellipse(60, 160, 46, 58, 0, Math.PI, 0); g.fill(); g.fillStyle = ['#b58c72', '#7a553f', '#c49a80', '#a87f62', '#c9a288', '#8a6148'][i]; g.beginPath(); g.ellipse(60, 72, 20, 26, 0, 0, 7); g.fill(); g.fillStyle = '#141b2a'; g.fillRect(36, 38, 48, 15); g.fillRect(32, 50, 56, 5); g.fillStyle = '#a89868'; g.fillRect(20, 142, 80, 12); }); }
  // The gate
  for (const x of [-0.13, 1.03]) { box(0.13, 2.12, 0.55, std({ color: 0x737d83, roughness: 0.45 }), x, 1.06, -1.5, null, 0.02); box(0.012, 1.7, 0.4, M.black, x + (x < 0 ? 0.068 : -0.068), 1.1, -1.5, null, 0); stop(x - 0.07, -1.78, x + 0.07, -1.22, 2.1, 0x737d83); }
  box(1.29, 0.2, 0.55, std({ color: 0x737d83, roughness: 0.45 }), 0.45, 2.21, -1.5, null, 0.02);
  for (const [x, c] of [[0.3, 0x3f9a52], [0.45, 0x2a1512]]) box(0.07, 0.03, 0.01, glowing(c), x, 2.21, -1.22, null, 0).castShadow = false;
  // Front desk
  box(0.55, 1.08, 2.55, dado, -1.75, 0.54, -3.2, null, 0.01); box(0.74, 0.05, 2.62, M.wood, -1.72, 1.1, -3.2, null, 0.015);
  box(4.4, 1.08, 0.5, dado, -4.2, 0.54, -2.15, null, 0.01); box(4.46, 0.05, 0.66, M.wood, -4.17, 1.1, -2.13, null, 0.015);
  for (let i = 0; i < 3; i++) box(0.012, 0.72, 0.66, M.wood, -1.468, 0.55, -3.98 + i * 0.78, null, 0.004);
  for (let i = 0; i < 5; i++) box(0.72, 0.72, 0.012, M.wood, -5.9 + i * 0.86, 0.55, -1.893, null, 0.004);
  stop(-2.05, -4.5, -1.38, -1.82, 1.12, 0x34424c); stop(-6.4, -2.42, -1.4, -1.82, 1.12, 0x34424c);
  { const s = group(-1.72, 2.28, -3.2, Math.PI / 2); box(1.5, 0.3, 0.05, M.steelD, 0, 0, 0, s, 0.01); for (const k of [-1, 1]) cyl(0.006, 0.006, 0.3, M.steel, k * 0.6, 0.29, 0, s, 6); for (const k of [0, 1]) plane(1.42, 0.24, letters('FRONT DESK', 568, 96, 70, '#dfe6ea'), 0, 0, k ? -0.028 : 0.028, k * Math.PI, s); }
  box(0.03, 0.3, 0.42, M.black, -1.92, 1.32, -3.95, null, 0.008); box(0.12, 0.02, 0.2, M.black, -1.92, 1.135, -3.95);
  { const g = group(-1.72, 0.365, -2.62); box(0.2, 0.05, 0.2, M.black, 0, 0.785, 0, g, 0.014); box(0.05, 0.036, 0.21, M.black, -0.06, 0.825, 0, g, 0.014); }

  box(0.3, 0.02, 0.24, std({ color: 0xc6c2b4, roughness: 0.9 }), -1.62, 1.136, -3.5, null, 0.002).rotation.y = 0.2;                 // the book of the night
  cyl(0.035, 0.035, 0.015, M.brass, -1.6, 1.13, -2.95); kit.ball(0.03, M.brass, X - 1.6, 1.145, -2.95);                          // a bell
  // Behind it: the radio desk under three screens, keys on hooks, pigeonholes
  box(3.1, 0.05, 0.62, M.wood, -4.6, 0.76, -4.16, null, 0.01); for (const x of [-6.05, -4.6, -3.15]) box(0.05, 0.74, 0.56, dado, x, 0.37, -4.16);
  stop(-6.2, -4.5, -3.05, -3.84, 0.8, 0x34424c);
  const mapPage = new T.MeshBasicMaterial({ map: painted(320, 200, g => { g.fillStyle = '#0c141c'; g.fillRect(0, 0, 320, 200); g.strokeStyle = '#2a4256'; g.lineWidth = 3; for (const y of [30, 72, 120, 156]) { g.beginPath(); g.moveTo(0, y); g.lineTo(320, y); g.stroke(); } for (const x of [64, 134, 192, 237, 275]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 200); g.stroke(); } g.fillStyle = '#4f93ff'; g.font = `600 15px ${FONT}`; for (const [x, y, t] of [[64, 156, '17'], [180, 150, '7'], [237, 40, '9']]) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); g.fillText(t, x + 9, y - 6); } g.fillStyle = '#e8503a'; g.beginPath(); g.arc(134, 72, 7, 0, 7); g.fill(); }) });
  const callPage = new T.MeshBasicMaterial({ map: painted(320, 200, g => { g.fillStyle = '#10181f'; g.fillRect(0, 0, 320, 200); g.fillStyle = '#24548f'; g.fillRect(0, 0, 320, 20); g.fillStyle = '#dfe7ee'; g.font = `600 13px ${FONT}`; g.fillText('OPEN CALLS', 8, 15); [['03:02', 'ALDER ST 212, 4C', 'NOISE', '#ffd45e'], ['02:41', 'HARBOR AVE', 'CRASH', '#6fce8a'], ['01:55', 'ST. MARY', 'PRISONER', '#6fce8a'], ['00:20', 'CANAL ST', 'CLOSED', '#5b6a78']].forEach(([a, b, c, k], i) => { g.fillStyle = i % 2 ? '#141f28' : '#18242e'; g.fillRect(4, 26 + i * 30, 312, 27); g.fillStyle = k; g.font = `400 15px ${FONT}`; g.fillText(a, 10, 45 + i * 30); g.fillText(b, 66, 45 + i * 30); g.fillText(c, 232, 45 + i * 30); }); }) });
  const cams = new T.MeshBasicMaterial({ map: painted(320, 200, g => { for (let i = 0; i < 4; i++) { const x = i % 2 * 160, y = Math.floor(i / 2) * 100; const q = g.createLinearGradient(x, y, x, y + 100); q.addColorStop(0, '#1b2220'); q.addColorStop(1, '#39423c'); g.fillStyle = q; g.fillRect(x + 1, y + 1, 158, 98); g.fillStyle = '#0c0f0e'; if (i === 0) { g.fillRect(x + 20, y + 52, 90, 26); g.fillRect(x + 40, y + 38, 48, 16); } if (i === 1) for (let k = 0; k < 14; k++) g.fillRect(x + 10 + k * 11, y + 12, 3, 80); if (i === 2) g.fillRect(x + 60, y + 20, 34, 70); if (i === 3) { g.fillRect(x + 8, y + 50, 60, 34); g.fillRect(x + 88, y + 50, 60, 34); } g.fillStyle = '#9fb0a6'; g.font = '10px Arial'; g.fillText(['STREET', 'CELL', 'HALL', 'SQUAD'][i], x + 6, y + 14); } }) });
  [callPage, mapPage, cams].forEach((m, i) => { const x = -5.5 + i * 0.72; box(0.64, 0.42, 0.035, M.black, x, 1.16, -4.28, null, 0.008); box(0.05, 0.2, 0.04, M.black, x, 0.88, -4.31); plane(0.6, 0.375, m, X + x, 1.16, -4.2615); });
  box(0.5, 0.2, 0.34, M.black, -3.42, 0.89, -4.2, null, 0.012); for (let i = 0; i < 6; i++) box(0.045, 0.03, 0.008, std({ color: 0x737d83, roughness: 0.45 }), -3.6 + i * 0.07, 0.85, -4.027); box(0.2, 0.05, 0.004, glowing(0x4f9a5e), -3.5, 0.94, -4.028, null, 0).castShadow = false;
  { const m = group(-3.75, 0.785, -4.02); cyl(0.04, 0.045, 0.02, M.black, 0, 0.01, 0, m); const n = cyl(0.005, 0.005, 0.24, M.steel, 0, 0.12, 0.02, m, 8); n.rotation.x = 0.2; kit.ball(0.018, M.black, 0, 0.245, 0.045, m); }
  box(0.42, 0.02, 0.15, M.black, -4.85, 0.795, -4.0, null, 0.005);
  box(0.9, 0.6, 0.025, M.woodL, -2.6, 1.7, -4.47); for (let i = 0; i < 12; i++) { const x = -2.95 + i % 6 * 0.14, y = 1.86 - Math.floor(i / 6) * 0.27; box(0.015, 0.015, 0.03, M.brass, x, y, -4.445, null, 0); if (i % 5) { box(0.03, 0.05, 0.006, [M.red, M.cream, M.brass][i % 3], x, y - 0.05, -4.435, null, 0.002); box(0.008, 0.07, 0.004, M.steel, x, y - 0.1, -4.435, null, 0); } }
  box(0.06, 0.8, 1.5, M.woodD, -6.36, 1.75, -3.3); for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) { box(0.02, 0.17, 0.22, M.black, -6.325, 1.45 + r * 0.195, -3.93 + i * 0.25, null, 0); if ((r * 5 + i * 3) % 4) box(0.03, 0.05, 0.19, std({ color: 0xc6c2b4, roughness: 0.9 }), -6.312, 1.39 + r * 0.195, -3.93 + i * 0.25, null, 0); }
  // Chairs for those who wait, a table with coffee, the machine that eats coins
  for (let i = 0; i < 4; i++) { const g = group(5.62, 0, -3.35 + i * 0.6, -Math.PI / 2), seat = std({ color: 0x2a4a72, roughness: 0.45 }); kit.box(0.48, 0.05, 0.44, seat, 0, 0.44, 0.02, g, 0.02, 3); const b = kit.box(0.48, 0.42, 0.04, seat, 0, 0.7, -0.22, g, 0.018, 3); b.rotation.x = -0.15; kit.box(0.04, 0.42, 0.04, M.steelD, 0, 0.21, -0.02, g); kit.box(0.42, 0.03, 0.05, M.steelD, 0, 0.015, 0, g); }
  box(0.05, 0.05, 2.3, M.steelD, 5.64, 0.38, -2.45); stop(5.36, -3.65, 6, -1.28, 0.8, 0x2a4a72);
  { const x = 4.5, z = -0.52; box(0.95, 1.85, 0.72, std({ color: 0x6e1f1c, roughness: 0.4 }), x, 0.93, z, null, 0.025); box(0.62, 1.2, 0.02, M.black, x + 0.1, 1.12, z - 0.362, null, 0); plane(0.58, 1.14, new T.MeshBasicMaterial({ map: painted(232, 456, g => { const q = g.createLinearGradient(0, 0, 0, 456); q.addColorStop(0, '#a7a893'); q.addColorStop(1, '#6e6f61'); g.fillStyle = q; g.fillRect(0, 0, 232, 456); for (let r = 0; r < 5; r++) { for (let i = 0; i < 6; i++) { if ((r * 3 + i) % 7 === 2) continue; g.fillStyle = ['#8a2a22', '#2a5a8a', '#b8862a', '#3a6a3a', '#5a3a6a', '#a89a78'][(r * 2 + i) % 6]; g.fillRect(12 + i * 36, 24 + r * 88, 28, 50); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(15 + i * 36, 36 + r * 88, 22, 8); } g.fillStyle = '#2b2d2a'; g.fillRect(0, 76 + r * 88, 232, 9); } }) }), X + x + 0.1, 1.12, z - 0.374, Math.PI); box(0.16, 0.3, 0.02, M.black, x - 0.34, 1.2, z - 0.362); box(0.1, 0.04, 0.01, glowing(0xd0503a), x - 0.34, 1.28, z - 0.373, null, 0).castShadow = false; box(0.6, 0.18, 0.02, M.black, x + 0.1, 0.28, z - 0.362); stop(x - 0.48, z - 0.38, x + 0.48, z + 0.38, 1.85, 0x6e1f1c); }
  box(0.6, 0.9, 0.5, dado, -2.65, 0.45, -0.42, null, 0.01);
  box(0.28, 0.36, 0.26, M.black, -2.7, 1.08, -0.42, null, 0.02);
  cyl(0.07, 0.08, 0.13, std({ color: 0x1c0f08, roughness: 0.1 }), -2.65, 0.97, -0.62);
  for (let i = 0; i < 3; i++) cyl(0.036, 0.028, 0.09, M.cream, -2.44, 0.945 + i * 0.012, -0.36);
  stop(-2.95, -0.67, -2.35, -0.14, 0.9, 0x34424c);
  box(1.5, 1, 0.03, M.woodL, -1.35, 1.7, -0.14);
  box(1.4, 0.9, 0.01, pbr('cloth', { color: 0x9a7448 }), -1.35, 1.7, -0.158, null, 0);
  paper(-1.82, 1.78, -0.166, Math.PI, 200, 260, 0.36, notice('WANTED', ['Copper pipe thefts', 'Canal Street', '', 'Ask the garages', 'and the scrap yards']));
  paper(-1.35, 1.65, -0.166, Math.PI, 200, 260, 0.36, notice('NIGHT WATCH', ['Sergeant Hale', '', 'Car 17  Hale', 'Car 7  Ortiz', 'Car 9  Brandt', 'Car 12 in repair']));
  paper(-0.92, 1.8, -0.166, Math.PI, 200, 260, 0.34, notice('REMEMBER', ['Family calls:', 'speak to each', 'person alone.', '', 'Always.', 'Sgt. Hale']));
  for (const [x, t] of [[-5.4, ['LOST AND FOUND', ['Ask at the desk.', '', 'Yes, we have', 'your umbrella.']]], [2.3, ['VISITORS', ['Sign the book.', 'Wear the pass.', '', 'No exceptions.']]], [3.0, ['HELP LINE', ['You are not', 'alone.', '', 'Day and night.', 'Free of charge.']]]]) { box(0.5, 0.64, 0.02, M.woodD, x, 1.62, -0.135, null, 0.003); paper(x, 1.62, -0.148, Math.PI, 200, 260, 0.44, notice(...t)); }
  box(1.5, 0.46, 0.42, M.wood, -4.6, 0.23, -0.42, null, 0.02); stop(-5.36, -0.65, -3.84, -0.14, 0.5, 0x7a5a40);                       // a bench
  for (const x of [-4.4, -0.3, 3.6]) { box(1.26, 0.03, 0.66, M.white, x, 2.69, -2.6, null, 0.004).castShadow = false; for (const s of [-1, 1]) box(1.16, 0.02, 0.22, glowing(0xdfe4d0), x, 2.668, -2.6 + s * 0.15, null, 0).castShadow = false; }

  // ---- The squad room: two blocks of four desks with partitions between them, the captain's glass office, the cell
  const MID = -8.8, BLOCKS = [-3, 1.4], HALF = 1.68, D = [BLOCKS[1] - 0.83, MID - 0.43];             // D: middle of the officer's own desk
  const grey = std({ color: 0x5d666c, roughness: 0.45, metalness: 0.2 }), greyL = std({ color: 0x737d83, roughness: 0.45, metalness: 0.2 }), top4 = pbr('wood', { color: 0xb59a7c }, 1);
  const felt = std({ color: 0x5c717e, roughness: 0.95 }), hide = std({ color: 0x1b1c20, roughness: 0.45 }), paperM = std({ color: 0xc6c2b4, roughness: 0.9 });
  const glassM = std({ color: 0x9fb3b8, transparent: true, opacity: 0.16, roughness: 0.05, depthWrite: false });
  function chair4(x, z, turn, taken) {
    const c = group(x, 0, z, turn);
    kit.box(0.5, 0.09, 0.46, hide, 0, 0.47, 0, c, 0.035, 4); const back = kit.box(0.46, 0.6, 0.09, hide, 0, 0.86, -0.22, c, 0.035, 4); back.rotation.x = -0.12;
    kit.cyl(0.03, 0.03, 0.34, M.steelD, 0, 0.26, 0, c); for (let i = 0; i < 5; i++) { const a = i * 1.257, l = kit.box(0.05, 0.03, 0.28, M.black, Math.sin(a) * 0.14, 0.08, Math.cos(a) * 0.14, c); l.rotation.y = a; kit.ball(0.03, M.black, Math.sin(a) * 0.27, 0.035, Math.cos(a) * 0.27, c); }
    stop(x - 0.25, z - 0.25, x + 0.25, z + 0.25, taken ? 1.3 : 0.9, 0x1b1c20);
  }
  function screen4(x0, z0, x1, z1) {                                                 // a partition: felt in a metal frame
    const along = x1 - x0 > z1 - z0, a = Math.max(x1 - x0, z1 - z0), x = (x0 + x1) / 2, z = (z0 + z1) / 2, size = (l, t) => along ? [l, t] : [t, l];
    const [w1, d1] = size(a - 0.04, 0.045), [w2, d2] = size(a, 0.06), [ex, ez] = size(a / 2 - 0.02, 0);
    box(w1, 1.08, d1, felt, x, 0.66, z, null, 0.004);
    box(w2, 0.035, d2, greyL, x, 1.215, z, null, 0.006);
    box(w2, 0.05, d2, greyL, x, 0.11, z, null, 0.004);
    for (const s of [-1, 1]) box(0.05, 1.22, 0.05, greyL, x + s * ex, 0.61, z + s * ez, null, 0.006);
    stop(x - w2 / 2, z - d2 / 2, x + w2 / 2, z + d2 / 2, 1.23, 0x51646f);
  }
  const locked = new T.MeshBasicMaterial({ map: painted(256, 160, g => { g.fillStyle = '#0c1826'; g.fillRect(0, 0, 256, 160); g.fillStyle = '#17304f'; g.fillRect(0, 0, 256, 16); g.fillStyle = '#7f9bb8'; g.textAlign = 'center'; g.font = `600 26px ${FONT}`; g.fillText('4TH PRECINCT', 128, 78); g.font = `400 16px ${FONT}`; g.fillText('locked', 128, 104); }) });
  const table = new T.MeshBasicMaterial({ map: painted(256, 160, g => { g.fillStyle = '#18222c'; g.fillRect(0, 0, 256, 160); g.fillStyle = '#24548f'; g.fillRect(0, 0, 256, 16); for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#1f2c38' : '#26343f'; g.fillRect(8, 24 + i * 15, 240, 13); g.fillStyle = '#8fa6ba'; for (const x of [14, 70, 150]) g.fillRect(x, 28 + i * 15, rnd(20, x === 150 ? 88 : 48), 4); } }) });
  // A desk. The person sits on its -z side; turned by PI, on the other.
  function desk4(x, z, turn) {
    const g = group(x, 0, z, turn);
    box(1.6, 0.04, 0.8, top4, 0, 0.74, 0, g, 0.01, 2);
    box(1.5, 0.45, 0.02, grey, 0, 0.49, 0.36, g, 0.003);
    for (const s of [-1, 1]) { box(0.4, 0.7, 0.72, grey, s * 0.58, 0.36, 0, g, 0.008); for (let i = 0; i < 3; i++) { box(0.36, 0.2, 0.014, greyL, s * 0.58, 0.16 + i * 0.215, -0.366, g, 0.004); box(0.11, 0.014, 0.02, M.steel, s * 0.58, 0.2 + i * 0.215, -0.378, g); } }
    stop(x - 0.8, z - 0.4, x + 0.8, z + 0.4, 0.77, 0x8a7a66);
    return g;
  }
  function phone(g, x, z) { box(0.2, 0.05, 0.2, M.black, x, 0.785, z, g, 0.014); box(0.05, 0.036, 0.21, M.black, x - 0.06, 0.825, z, g, 0.014); }
  function work(g, n, page) {                                                          // what colleagues have left on theirs
    const side = n % 2 ? 1 : -1;
    box(0.24, 0.016, 0.17, M.black, 0.02, 0.768, 0.2, g, 0.005);
    box(0.05, 0.14, 0.03, M.black, 0.02, 0.84, 0.23, g);
    box(0.5, 0.32, 0.035, M.black, 0.02, 1.03, 0.21, g, 0.008);
    plane(0.47, 0.29, page, 0.02, 1.03, 0.1915, Math.PI, g);
    box(0.42, 0.018, 0.14, M.black, 0, 0.77, -0.12, g, 0.005);
    for (let i = 0; i < 4; i++) box(0.4, 0.004, 0.018, hide, 0, 0.781, -0.168 + i * 0.03, g, 0);
    box(0.06, 0.025, 0.1, M.black, 0.3 * side, 0.772, -0.12, g, 0.01);
    phone(g, -0.56 * side, 0.18);
    for (let k = 0; k < 2; k++) { box(0.25, 0.012, 0.33, M.black, 0.58 * side, 0.768 + k * 0.075, 0.17, g, 0.003); box(0.22, 0.02 + 0.014 * ((n + k) % 3), 0.29, paperM, 0.58 * side, 0.787 + k * 0.075, 0.17, g, 0.002); for (const a of [-1, 1]) box(0.008, 0.075, 0.008, M.black, 0.58 * side + a * 0.12, 0.8 + k * 0.075, 0.33, g, 0); }
    for (let k = 0; k < 3; k++) { const p = box(0.21, 0.003, 0.28, [paperM, std({ color: 0xb89a62, roughness: 0.9 }), paperM][(k + n) % 3], -0.42 * side + k * 0.03, 0.762 + k * 0.003, -0.2 + k * 0.02, g, 0); p.rotation.y = (k - 1) * 0.3 + n; }
    if (n % 3) cyl(0.036, 0.03, 0.095, M.cream, 0.42 * side, 0.81, -0.24, g);
    if (n % 2) { box(0.13, 0.17, 0.012, M.woodD, -0.34 * side, 0.845, 0.3, g, 0.003).rotation.x = 0.2; const p = plane(0.105, 0.145, std({ color: 0x8c9aa0, roughness: 0.85 }), -0.34 * side, 0.846, 0.2925, Math.PI, g); p.rotation.x = -0.2; }
    else { cyl(0.035, 0.035, 0.1, M.steelD, -0.3 * side, 0.81, 0.3, g); for (let k = 0; k < 4; k++) cyl(0.004, 0.004, 0.15, [M.red, M.black, M.woodL, M.black][k], -0.3 * side + (k - 1.5) * 0.012, 0.86, 0.3, g, 6).rotation.z = (k - 1.5) * 0.14; }
  }
  BLOCKS.forEach((x, b) => {
    screen4(x - HALF, MID - 0.03, x + HALF, MID + 0.03);
    for (const s of [-1, 0, 1]) for (const f of [-1, 1]) screen4(x + s * (HALF - 0.03) - 0.03, f < 0 ? MID - 0.98 : MID + 0.03, x + s * (HALF - 0.03) + 0.03, f < 0 ? MID - 0.03 : MID + 0.98);
    for (const s of [-1, 1]) for (const f of [-1, 1]) {
      const n = b * 4 + (s + 1) + (f + 1) / 2, g = desk4(x + s * 0.83, MID + f * 0.43, f < 0 ? 0 : Math.PI);
      if (b === 1 && s < 0 && f < 0) continue;                                       // his own: below
      work(g, n, n === 3 || n === 7 ? table : locked);
      if (n === 3 || n === 7) chair4(x + s * 0.83, MID + 1.2, Math.PI, true);               // Park and Osei are sitting here
      else chair4(x + s * 0.83 + rnd(-0.12, 0.12), MID + f * 1.16, (f < 0 ? 0 : Math.PI) + rnd(-0.5, 0.5));
    }
  });
  // Name plates at the ends of the blocks, towards the middle aisle, and notes on the felt
  const tag = (name, x, z, turn) => { const p = plane(0.34, 0.075, std({ map: painted(340, 75, g => { g.fillStyle = '#1c2632'; g.fillRect(0, 0, 340, 75); g.fillStyle = '#d3dae0'; g.font = `600 42px ${FONT}`; g.textAlign = 'center'; g.fillText(name, 170, 53); }), roughness: 0.6 }), X + x, 1.1, z, turn); p.receiveShadow = true; };
  tag('SGT. HALE', BLOCKS[1] - HALF - 0.003, MID - 0.5, -Math.PI / 2); tag('W. OSEI', BLOCKS[1] - HALF - 0.003, MID + 0.5, -Math.PI / 2);
  tag('K. BRANDT', BLOCKS[0] + HALF + 0.003, MID - 0.5, Math.PI / 2); tag('J. PARK', BLOCKS[0] + HALF + 0.003, MID + 0.5, Math.PI / 2);
  const pinned = (x, y, z, turn, a, b, W4, draw, tilt = 0) => { const p = paper(x, y, z, turn, a, b, W4, draw); p.rotation.z = tilt; return p; };

  // Laptop: base, keys, lid. The page itself is hung on it by laptop.js.
  const base = group(D[0], 0.763, D[1] - 0.02, Math.PI), lid = new T.Group();
  kit.box(0.335, 0.02, 0.235, M.black, 0, 0.01, 0.02, base, 0.005);
  { const keys4 = plane(0.31, 0.2, std({ roughness: 0.6, map: painted(512, 300, g => { g.fillStyle = '#0c0d0f'; g.fillRect(0, 0, 512, 300); for (let r = 0; r < 5; r++) for (let i = 0; i < 14; i++) { g.fillStyle = '#25282c'; g.fillRect(12 + i * 35, 12 + r * 34, 31, 29); } g.fillStyle = '#1a1c1f'; g.fillRect(180, 200, 150, 86); }) }), 0, 0.0206, 0.025, 0, base); keys4.rotation.set(-Math.PI / 2, 0, 0); }
  lid.position.set(0, 0.02, -0.095);
  lid.rotation.x = -0.24;
  base.add(lid);
  kit.box(0.335, 0.226, 0.012, M.black, 0, 0.111, -0.0075, lid, 0.005);
  const screen = new T.Mesh(new T.PlaneGeometry(0.31, 0.31 * 640 / 1024), new T.MeshBasicMaterial({ color: 0xb4b4b4 }));
  base.updateMatrixWorld(true);
  screen.position.copy(lid.localToWorld(new T.Vector3(0, 0.111, 0.0012)));
  lid.getWorldQuaternion(screen.quaternion);
  screen.userData.keep = true;
  scene.add(screen);

  // On his desk: a lamp, a mug, papers, the telephone; on the felt in front of him, his own things
  const lampAt = [D[0] - 0.6, D[1] + 0.14];
  cyl(0.085, 0.095, 0.022, M.brass, lampAt[0], 0.775, lampAt[1], null, 28);
  cyl(0.008, 0.008, 0.34, M.brass, lampAt[0], 0.94, lampAt[1]);
  { const shade = new T.CylinderGeometry(0.055, 0.075, 0.27, 24, 1, true, 0, Math.PI); shade.rotateZ(Math.PI / 2); kit.add(shade, std({ color: 0x1d5a40, roughness: 0.2, side: T.DoubleSide }), X + lampAt[0], 1.1, lampAt[1]); }
  box(0.2, 0.018, 0.03, glowing(0xffe2b0), lampAt[0], 1.1, lampAt[1]).castShadow = false;
  lathe([[0, 0], [0.036, 0], [0.04, 0.09], [0.036, 0.09], [0.032, 0.012], [0, 0.012]], M.china, X + D[0] + 0.33, 0.763, D[1] - 0.22);
  { const ear = kit.add(new T.TorusGeometry(0.024, 0.006, 8, 20), M.china, X + D[0] + 0.378, 0.81, D[1] - 0.22); ear.rotation.y = 0.4; }
  cyl(0.034, 0.034, 0.004, std({ color: 0x1a0f0a, roughness: 0.15 }), D[0] + 0.33, 0.838, D[1] - 0.22);
  const sheet = (x, z, turn, draw, y = 0.7645) => { const o = flat(0.2, 0.27, std({ map: painted(200, 270, draw), roughness: 0.9 }), x, y, z, turn); o.receiveShadow = true; return o; };
  const form = title => g => { g.fillStyle = '#c6c2b4'; g.fillRect(0, 0, 200, 270); g.fillStyle = '#2a2d31'; g.font = `600 17px ${FONT}`; g.fillText(title, 14, 28); g.strokeStyle = '#8b887c'; for (let y = 46; y < 260; y += 17) { g.beginPath(); g.moveTo(14, y); g.lineTo(rnd(110, 188), y); g.stroke(); } };
  sheet(D[0] - 0.38, D[1] - 0.2, 0.25, form('SHIFT REPORT'));
  sheet(D[0] - 0.4, D[1] - 0.17, -0.1, form('NOISE COMPLAINT'), 0.7665);
  sheet(D[0] + 0.56, D[1] - 0.2, -0.2, form('MISSING BICYCLE'));
  cyl(0.004, 0.004, 0.14, M.black, D[0] - 0.33, 0.771, D[1] - 0.22, null, 8).rotation.set(Math.PI / 2, 0, 0.6);
  { const g = group(D[0], 0, D[1]); phone(g, 0.6, 0.18); }
  const FELT = MID - 0.034;                                                          // his side of the partition
  pinned(D[0] - 0.42, 0.97, FELT, Math.PI, 200, 240, 0.17, g => { g.fillStyle = '#d2cdbd'; g.fillRect(0, 0, 200, 240); g.fillStyle = '#7f97a5'; g.fillRect(12, 12, 176, 176); g.fillStyle = '#2b3546'; g.beginPath(); g.ellipse(70, 176, 34, 60, 0, Math.PI, 0); g.ellipse(134, 184, 30, 50, 0, Math.PI, 0); g.fill(); g.fillStyle = '#c49a80'; g.beginPath(); g.arc(70, 92, 22, 0, 7); g.arc(134, 112, 19, 0, 7); g.fill(); g.fillStyle = '#2f62b0'; g.font = 'italic 20px Georgia, serif'; g.fillText('academy, 2009', 34, 220); }, 0.05);
  pinned(D[0] + 0.32, 1.0, FELT, Math.PI, 200, 260, 0.2, notice('SHIFTS', ['Mon  night', 'Tue  night', 'Wed  night', 'Thu  night', 'Fri  night', 'Sat  off?']), -0.03);
  pinned(D[0] + 0.58, 1.08, FELT, Math.PI, 200, 120, 0.17, g => { g.fillStyle = '#c9b45a'; g.fillRect(0, 0, 200, 120); g.fillStyle = '#23304a'; g.font = 'italic 25px Georgia, serif'; g.fillText('fix the radio', 18, 46); g.fillText('call Mom', 18, 86); }, -0.06);
  chair4(D[0] + 0.05, D[1] - 1.26, 0.25);
  lathe([[0, 0], [0.11, 0], [0.14, 0.3], [0.132, 0.3], [0.105, 0.01], [0, 0.01]], M.steelD, X + D[0] - 0.62, 0, D[1] - 0.68);

  // The wall with the door: his jacket and cap, the map of the city, who is out tonight
  box(0.6, 0.07, 0.03, M.wood, 1.45, 1.72, -4.65);
  for (const x of [1.25, 1.45, 1.65]) cyl(0.009, 0.009, 0.08, M.brass, x, 1.72, -4.7).rotation.x = Math.PI / 2;
  { const j = group(1.25, 0, -4.75), blue = pbr('cloth', { color: 0x1f2c44 }); kit.cushion(0.36, 0.72, 0.13, blue, 0, 1.32, 0, j); for (const s of [-1, 1]) { const a = kit.cushion(0.12, 0.62, 0.11, blue, s * 0.2, 1.3, 0, j); a.rotation.z = s * 0.08; } }
  { const c = group(1.65, 1.72, -4.77); kit.cyl(0.14, 0.12, 0.07, std({ color: 0x141c2c, roughness: 0.6 }), 0, 0.03, 0, c, 30); kit.cyl(0.125, 0.13, 0.03, M.black, 0, -0.01, 0, c, 30); kit.box(0.16, 0.01, 0.07, M.black, 0, -0.025, -0.13, c, 0.003); }
  box(1.86, 1.42, 0.03, M.woodL, -1.75, 1.72, -4.64);
  paper(-1.75, 1.72, -4.658, Math.PI, 800, 600, 1.74, g => {
    g.scale(2, 2);
    g.fillStyle = '#b9b59f'; g.fillRect(0, 0, 400, 300); g.strokeStyle = '#6f93a8'; g.lineWidth = 20; g.beginPath(); g.moveTo(408, 132); g.bezierCurveTo(320, 150, 288, 204, 200, 207); g.bezierCurveTo(120, 210, 120, 285, 32, 315); g.stroke();
    g.strokeStyle = '#e3dfcc'; g.lineWidth = 7; for (const y of [48, 108, 180, 234]) { g.beginPath(); g.moveTo(0, y); g.lineTo(400, y); g.stroke(); } for (const x of [80, 168, 240, 296, 344]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 300); g.stroke(); }
    g.strokeStyle = '#a08f7a'; g.lineWidth = 1; for (let i = 0; i < 20; i++) { g.beginPath(); g.moveTo(i * 21, 0); g.lineTo(i * 21, 300); g.stroke(); } g.fillStyle = '#33363a'; g.font = `600 13px ${FONT}`; for (const [t, x, y] of [['ALDER ST', 12, 102], ['CANAL ST', 12, 174], ['HARBOR AVE', 180, 252], ['ROUTE 9', 12, 42]]) g.fillText(t, x, y);
    g.strokeStyle = '#9c1f18'; g.lineWidth = 3; g.beginPath(); g.arc(80, 234, 13, 0, 7); g.stroke();
  });
  for (const [x, y, m] of [[-2.1, 1.9, M.red], [-1.5, 1.5, M.red], [-1.28, 2.05, M.brass], [-1.95, 1.4, M.brass], [-1.1, 1.62, M.red]]) kit.ball(0.012, m, X + x, y, -4.67);
  const white4 = (g, a, b, title) => { g.fillStyle = '#b9bfc0'; g.fillRect(0, 0, a, b); g.fillStyle = 'rgba(90,100,110,.12)'; for (let i = 0; i < 9; i++) g.fillRect(rnd(a), rnd(b), rnd(60, 240), rnd(6, 26)); g.fillStyle = '#1d2f55'; g.font = `700 44px ${FONT}`; g.fillText(title, 30, 58); g.fillRect(30, 70, a - 60, 3); };
  const HANDS = '"Segoe Print", "Comic Sans MS", cursive';
  box(2.16, 1.26, 0.03, M.steel, 3.6, 1.68, -4.64);
  paper(3.6, 1.68, -4.658, Math.PI, 840, 480, 2.1, g => { white4(g, 840, 480, 'TONIGHT          SHIFT SERGEANT: HALE'); g.font = `25px ${HANDS}`; [['17', 'Hale', 'free'], ['7', 'Ortiz', 'Harbor Ave., crash, waiting for the tow'], ['9', 'Brandt', 'St. Mary hospital, with a prisoner'], ['12', '', 'IN REPAIR. AGAIN.'], ['', 'Diaz', 'front desk'], ['', 'Park, Nowak', 'in the house']].forEach(([a, b, c], i) => { g.fillStyle = i === 3 ? '#a02018' : '#23262b'; g.fillText(a, 40, 122 + i * 48); g.fillText(b, 100, 122 + i * 48); g.fillText(c, 290, 122 + i * 48, 520); }); g.fillStyle = '#a02018'; g.fillText('Who took the good stapler??', 40, 448); });
  box(1.2, 0.03, 0.07, M.steel, 3.6, 1.03, -4.68);
  // The left wall: an old case that nobody has wiped off, a bench of radiators under the paper
  box(0.03, 1.36, 3.06, M.steel, -6.385, 1.7, -7.9);
  { const p = paper(-6.367, 1.7, -7.9, Math.PI / 2, 1200, 520, 3.0, g => {
    white4(g, 1200, 520, 'HARBOR AVE. BURGLARIES');
    const spots = [[90, 130], [330, 110], [585, 150], [860, 105], [220, 330], [500, 345], [800, 320]];
    g.strokeStyle = '#a02018'; g.lineWidth = 3; for (const [a, b] of [[0, 1], [1, 2], [2, 3], [1, 4], [4, 5], [2, 5], [5, 6], [3, 6]]) { g.beginPath(); g.moveTo(spots[a][0] + 60, spots[a][1] + 50); g.lineTo(spots[b][0] + 60, spots[b][1] + 50); g.stroke(); }
    spots.forEach(([x, y], i) => { g.fillStyle = '#d6d2c4'; g.fillRect(x - 6, y - 6, 132, 118); g.fillStyle = ['#4a5560', '#5b5348', '#3d4a45', '#584a4a', '#46505c', '#5a5a4c', '#3c4450'][i]; g.fillRect(x, y, 120, 86); g.fillStyle = 'rgba(0,0,0,.4)'; if (i % 2) { g.fillRect(x + 20, y + 30, 80, 56); g.fillRect(x + 46, y + 14, 30, 20); } else { g.beginPath(); g.arc(x + 60, y + 36, 19, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + 60, y + 88, 38, 34, 0, Math.PI, 0); g.fill(); } g.fillStyle = '#a02018'; g.beginPath(); g.arc(x + 60, y - 2, 6, 0, 7); g.fill(); });
    g.fillStyle = '#23262b'; g.font = `24px ${HANDS}`; for (const [t, x, y] of [['back door again', 60, 275], ['white van?', 470, 125], ['shop closed in May', 990, 160], ['lock not broken', 985, 200], ['same shoes', 350, 480], ['ask the brother-in-law', 930, 400], ['plate ends 88', 640, 480]]) g.fillText(t, x, y);
  }); }
  for (const z of [-8.9, -7.9, -6.9]) { for (let i = 0; i < 9; i++) box(0.1, 0.62, 0.07, M.cream, -6.31, 0.42, z - 0.36 + i * 0.09, null, 0.02, 2); }
  stop(-6.4, -9.3, -6.24, -6.5, 0.75, 0xb8b2a0);
  // Water, a bin for paper, the flag
  { const x = -5.95, z = -5.0; box(0.32, 0.95, 0.32, M.cream, x, 0.475, z, null, 0.02); cyl(0.13, 0.13, 0.32, std({ color: 0x5b87a6, roughness: 0.05, transparent: true, opacity: 0.16, depthWrite: false }), x, 1.17, z, null, 28); cyl(0.13, 0.05, 0.08, std({ color: 0x5b87a6, roughness: 0.05, transparent: true, opacity: 0.16, depthWrite: false }), x, 0.98, z, null, 28); for (const s of [-1, 1]) box(0.03, 0.04, 0.05, s < 0 ? M.red : std({ color: 0x24548f, roughness: 0.45 }), x + s * 0.06, 0.78, z - 0.175); box(0.24, 0.02, 0.1, M.black, x, 0.62, z - 0.18); stop(x - 0.17, z - 0.2, x + 0.17, z + 0.17, 1.3, 0xb8b2a0); }

  // The right wall: the copier, filing cabinets, a shelf of binders
  { const x = 5.62, z = -5.55; box(0.62, 0.86, 0.9, M.cream, x, 0.46, z, null, 0.02); box(0.6, 0.1, 0.86, grey, x, 0.96, z, null, 0.015); box(0.56, 0.05, 0.6, M.black, x, 1.03, z - 0.08, null, 0.012); for (let i = 0; i < 3; i++) { box(0.012, 0.17, 0.78, greyL, x - 0.316, 0.17 + i * 0.2, z, null, 0.003); box(0.02, 0.02, 0.2, M.black, x - 0.325, 0.22 + i * 0.2, z, null, 0); } box(0.18, 0.02, 0.24, M.black, x - 0.22, 1.02, z + 0.3); box(0.06, 0.004, 0.09, glowing(0x4f9a5e), x - 0.24, 1.032, z + 0.3, null, 0).castShadow = false; box(0.22, 0.02, 0.3, paperM, x - 0.42, 0.8, z - 0.05, null, 0); box(0.26, 0.012, 0.36, grey, x - 0.42, 0.785, z - 0.05, null, 0.002); stop(5.18, -6.02, 6, -5.08, 1.05, 0xb8b2a0); }
  for (let k = 0; k < 6; k++) { const z = -6.5 - k * 0.49; box(0.5, 1.32, 0.47, grey, 5.74, 0.66, z, null, 0.008); for (let i = 0; i < 4; i++) { box(0.012, 0.29, 0.43, greyL, 5.485, 0.19 + i * 0.32, z, null, 0.004); box(0.02, 0.02, 0.12, M.steel, 5.47, 0.22 + i * 0.32, z); box(0.006, 0.05, 0.1, M.cream, 5.476, 0.29 + i * 0.32, z, null, 0); } }
  stop(5.47, -9.2, 6, -6.25, 1.32, 0x5d666c);
  const carton = pbr('wood', { color: 0xc9a27a });
  for (const [z, y, t] of [[-6.6, 1.46, 0.1], [-7.1, 1.46, -0.12], [-6.8, 1.73, 0.3], [-8.7, 1.46, 0.06]]) { const g = group(5.72, y, z, t); box(0.34, 0.27, 0.42, carton, 0, 0, 0, g, 0.006); box(0.36, 0.05, 0.44, carton, 0, 0.12, 0, g, 0.004); box(0.004, 0.08, 0.16, M.cream, -0.172, -0.01, 0, g, 0); }
  paper(5.985, 1.95, -7.95, -Math.PI / 2, 200, 260, 0.42, notice('WANTED', ['Copper pipe thefts', 'Canal Street', '', 'Ask the garages', 'and the scrap yards']));
  paper(5.985, 1.75, -5.5, -Math.PI / 2, 200, 260, 0.34, notice('COPIER', ['It is not broken.', 'It is tired.', '', 'One page', 'at a time.']));

  // The back wall: two windows with blinds, half open to the lamp behind the house, and what has piled up under them
  const view = new T.MeshBasicMaterial({ map: painted(256, 192, g => { const q = g.createLinearGradient(0, 0, 0, 192); q.addColorStop(0, '#0c1018'); q.addColorStop(1, '#1d2029'); g.fillStyle = q; g.fillRect(0, 0, 256, 192); g.fillStyle = '#08090c'; for (let i = 0; i < 6; i++) g.fillRect(i * 46, 60 + (i * 37) % 60, 44, 192); g.fillStyle = '#6b5230'; for (const [x, y] of [[20, 120], [112, 134], [208, 150]]) g.fillRect(x, y, 9, 13); const r = g.createRadialGradient(190, 84, 1, 190, 84, 50); r.addColorStop(0, 'rgba(255,200,130,.9)'); r.addColorStop(0.15, 'rgba(210,150,80,.4)'); r.addColorStop(1, 'rgba(200,140,70,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 192); }) });
  for (const x of WINDOWS) {
    plane(1.6, 1.2, view, X + x, 1.55, BACK - 0.09);
    for (let i = 0; i < 24; i++) box(1.56, 0.003, 0.032, M.white, x, 0.99 + i * 0.048, BACK - 0.03, null, 0).rotation.x = 0.55;
    for (const s of [-1, 1]) box(0.07, 1.34, 0.05, M.wood, x + s * 0.83, 1.55, BACK + 0.015);
    box(1.8, 0.07, 0.05, M.wood, x, 2.19, BACK + 0.015);
    box(1.8, 0.05, 0.14, M.wood, x, 0.93, BACK + 0.05);
    box(1.5, 0.62, 0.36, grey, x, 0.31, BACK + 0.2, null, 0.008);
    box(0.012, 0.56, 0.01, M.black, x, 0.31, BACK + 0.383, null, 0);
    stop(x - 0.75, BACK, x + 0.75, BACK + 0.38, 0.62, 0x5d666c);
  }
  for (const [x, w4, h4, c] of [[-2.55, 0.24, 0.1, 0xb89a62], [-2.5, 0.22, 0.06, 0xc6c2b4], [-1.8, 0.24, 0.16, 0xb89a62], [0.55, 0.24, 0.12, 0xc6c2b4]]) box(w4, h4, 0.3, std({ color: c, roughness: 0.9 }), x, 0.62 + h4 / 2 + (x === -2.5 ? 0.1 : 0), BACK + 0.2, null, 0.003).rotation.y = x;
  box(0.44, 0.24, 0.32, M.black, 1.25, 0.74, BACK + 0.2, null, 0.02);                // printer
  cyl(0.13, 0.1, 0.24, std({ color: 0x7a4a34 }), -0.62, 0.12, BACK + 0.3, null, 24);
  for (let i = 0; i < 11; i++) { const a = i * 2.4, l = kit.add(new T.ConeGeometry(0.035, 0.55 + (i % 3) * 0.12, 5), std({ color: i % 4 ? 0x2f4a2a : 0x6b5a2e, roughness: 0.7 }), X - 0.62 + Math.sin(a) * 0.09, 0.5, BACK + 0.3 + Math.cos(a) * 0.09); l.rotation.set(Math.cos(a) * 0.35, 0, -Math.sin(a) * 0.35); }
  stop(-0.76, BACK + 0.16, -0.48, BACK + 0.44, 0.5, 0x7a4a34);

  // The cell: bars from floor to a steel beam, the gate shut, Mr. Dunn asleep on the bench
  const CX = -3.9, CZ = -11.1, bars = (x, z) => cyl(0.012, 0.012, 2.28, M.steel, x, 1.14, z, null, 10);
  for (let x = -6.34; x < -4.88; x += 0.115) bars(x, CZ);
  for (let z = BACK + 0.06; z < CZ; z += 0.115) bars(CX, z);
  for (let x = -4.79; x < CX - 0.05; x += 0.115) bars(x, CZ + 0.02);                 // the gate
  for (const y of [0.05, 1.1, 2.26]) { box(1.52, 0.05, 0.035, M.steelD, -5.64, y, CZ); box(0.035, 0.05, CZ - BACK, M.steelD, CX, y, (CZ + BACK) / 2); box(0.9, 0.05, 0.035, M.steelD, -4.39, y, CZ + 0.02); }
  for (const x of [-4.88, CX]) box(0.07, 2.3, 0.07, M.steelD, x, 1.15, CZ);
  box(0.13, 0.2, 0.07, M.steelD, -4.02, 1.1, CZ + 0.02, null, 0.008); box(0.02, 0.03, 0.01, M.black, -4.02, 1.08, CZ + 0.058, null, 0);
  box(2.5, 0.42, 0.07, wallM, -5.15, 2.49, CZ, null, 0); box(0.07, 0.42, CZ - BACK, wallM, CX, 2.49, (CZ + BACK) / 2, null, 0);
  stop(-6.4, CZ - 0.04, CX + 0.04, CZ + 0.06, 0.1, 0x5b6166); stop(CX - 0.04, BACK, CX + 0.04, CZ + 0.04, 0.1, 0x5b6166);
  box(2.4, 0.07, 0.55, grey, -5.18, 0.46, BACK + 0.29, null, 0.01); for (const x of [-6.1, -5.18, -4.2]) box(0.05, 0.43, 0.45, M.steelD, x, 0.215, BACK + 0.27);
  soft(1.0, 0.1, 0.5, std({ color: 0x3d4a45, roughness: 0.95 }), -5.75, 0.54, BACK + 0.29); soft(0.42, 0.1, 0.36, M.cream, -6.05, 0.62, BACK + 0.29);
  stop(-6.4, BACK, -3.98, BACK + 0.57, 0.6, 0x5d666c);
  paper(-5.15, 2.49, CZ + 0.038, 0, 480, 90, 0.9, g => { g.fillStyle = '#1c2632'; g.fillRect(0, 0, 480, 90); g.fillStyle = '#d3dae0'; g.font = `600 56px ${FONT}`; g.textAlign = 'center'; g.fillText('HOLDING', 240, 66); });

  // The captain's office: wood below, glass above, dark at this hour
  const PX = 2.7, PZ = -10.6;
  const glazed = (x0, z0, x1, z1) => {
    const along = x1 - x0 > z1 - z0, a = Math.max(x1 - x0, z1 - z0), x = (x0 + x1) / 2, z = (z0 + z1) / 2, put = (l, h, t, m, y, r = 0.004) => box(along ? l : t, h, along ? t : l, m, x, y, z, null, r);
    put(a, 0.9, 0.07, M.wood, 0.45); put(a, 0.05, 0.1, M.wood, 0.92); put(a, 0.06, 0.09, M.wood, 2.12); put(a, 1.16, 0.012, glassM, 1.52, 0).castShadow = false; put(a, 0.56, 0.07, wallM, 2.42, 0);
    const n = Math.max(1, Math.round(a / 0.9)); for (let i = 0; i <= n; i++) { const o = -a / 2 + a * i / n; box(0.055, 1.2, 0.055, M.wood, x + (along ? o : 0), 1.52, z + (along ? 0 : o)); }
    stop(x0 - (along ? 0 : 0.04), z0 - (along ? 0.04 : 0), x1 + (along ? 0 : 0.04), z1 + (along ? 0.04 : 0), 0.92, 0x7a5a40);
    for (let i = 0; i < 9; i++) box(along ? a - 0.08 : 0.03, 0.003, along ? 0.03 : a - 0.08, M.white, x + (along ? 0 : 0.06), 2.07 - i * 0.045, z - (along ? 0.06 : 0), null, 0);   // blinds, a little way down
  };
  glazed(PX, PZ, 4.7, PZ); glazed(PX, BACK, PX, PZ); glazed(5.62, PZ, 6, PZ);
  box(0.92, 0.56, 0.07, wallM, 5.16, 2.42, PZ, null, 0); box(0.92, 0.06, 0.09, M.wood, 5.16, 2.12, PZ);
  { const d = group(5.6, 0, PZ - 0.04, Math.PI / 2 - 0.08); box(0.86, 0.9, 0.04, M.wood, 0.43, 0.46, 0, d); box(0.86, 0.1, 0.04, M.wood, 0.43, 2.03, 0, d); for (const x of [0.05, 0.81]) box(0.1, 1.1, 0.04, M.wood, x, 1.46, 0, d); box(0.7, 1.08, 0.01, glassM, 0.43, 1.45, 0, d, 0).castShadow = false; cyl(0.014, 0.014, 0.12, M.brass, 0.8, 1.02, 0, d).rotation.x = Math.PI / 2; stop(5.5, PZ - 0.9, 5.66, PZ, 0.92, 0x7a5a40); }
  { const p = plane(0.9, 0.24, std({ transparent: true, depthWrite: false, roughness: 0.61, map: painted(450, 120, g => { g.clearRect(0, 0, 450, 120); g.fillStyle = '#c9b478'; g.textAlign = 'center'; g.font = `600 52px ${FONT}`; g.fillText('CAPT. L. MORROW', 225, 52); g.font = `400 30px ${FONT}`; g.fillText('PLEASE KNOCK', 225, 98); }) }), X + 3.7, 1.42, PZ + 0.012); p.castShadow = false; }
  { const x = 4.1, z = -12.05, wood4 = pbr('wood', { color: 0x8a6a50 }, 1);
    box(1.7, 0.05, 0.85, wood4, x, 0.75, z, null, 0.012, 2); for (const s of [-1, 1]) box(0.42, 0.71, 0.74, wood4, x + s * 0.6, 0.36, z, null, 0.008); box(0.8, 0.5, 0.03, wood4, x, 0.47, z + 0.33);
    stop(x - 0.86, z - 0.43, x + 0.86, z + 0.43, 0.78, 0x8a6a50); chair4(x + 0.1, z - 0.7, 0.3);
    const g = group(x, 0.015, z); phone(g, -0.6, -0.1); box(0.5, 0.004, 0.36, M.black, 0, 0.763, -0.15, g, 0.001); box(0.21, 0.04, 0.28, paperM, 0.5, 0.782, 0.05, g, 0.002); cyl(0.036, 0.036, 0.09, M.china, 0.28, 0.806, 0.12, g);
    box(0.3, 0.07, 0.05, M.woodD, x, 0.81, z + 0.33, null, 0.008);
    for (const [cx, t] of [[3.6, 2.9], [4.5, 3.35]]) { const c = group(cx, 0, -11.2, t); kit.box(0.42, 0.05, 0.42, M.wood, 0, 0.45, 0, c, 0.012); kit.box(0.42, 0.38, 0.035, M.wood, 0, 0.76, -0.2, c, 0.012); for (const a of [-1, 1]) for (const b of [-1, 1]) kit.box(0.032, 0.45, 0.032, M.woodD, a * 0.18, 0.225, b * 0.18, c); stop(cx - 0.22, -11.42, cx + 0.22, -10.98, 0.8, 0x7a5a40); }
    box(0.3, 1.9, 1.1, M.woodD, 5.84, 0.95, -12.4, null, 0.008);
    for (let r = 0; r < 4; r++) { box(0.012, 0.4, 1.0, M.black, 5.684, 0.32 + r * 0.45, -12.4, null, 0); for (let i = 0; i < 12; i++) { if ((i * 7 + r * 5) % 9 === 0) continue; box(0.03, 0.3 + (i % 3) * 0.02, 0.065, std({ color: [0x3a4a5a, 0x6b2a26, 0x2f4636, 0x7a6a48][(i + r) % 4], roughness: 0.6 }), 5.668, 0.285 + r * 0.45, -12.85 + i * 0.08, null, 0.004); } }
    stop(5.65, -12.96, 6, -11.84, 1.9, 0x5a4634);
    cyl(0.016, 0.016, 2.2, M.brass, 2.98, 1.1, -12.9); cyl(0.13, 0.15, 0.04, M.brass, 2.98, 0.02, -12.9); soft(0.16, 1.0, 0.14, std({ color: 0x5a1c1e, roughness: 0.95 }), 3.04, 1.55, -12.88);
    for (const [px, w4, c] of [[3.7, 0.42, 0x8c9aa0], [4.3, 0.3, 0xc6c2b4], [4.72, 0.3, 0xc6c2b4]]) { box(w4, 0.34, 0.02, M.woodD, px, 1.72, BACK + 0.012); plane(w4 - 0.05, 0.29, std({ color: c, roughness: 0.85 }), X + px, 1.72, BACK + 0.0235); } }

  // Tubes in the ceiling: at night only some of them are on
  const on4 = glowing(0xdfe4d0), off4 = std({ color: 0x8b8f88, roughness: 0.5 });
  for (const x of [-4.6, -1.2, 1.4, 4.4]) for (const z of [-6.1, -8.8, -11.9]) {
    if (x === -1.2 && z < -11) continue;
    const on = x === -1.2 && z === -8.8 || x === 4.4 && z === -6.1 || x === -4.6 && z === -6.1;
    box(0.66, 0.03, 1.26, M.white, x, 2.69, z, null, 0.004).castShadow = false;
    for (const s of [-1, 1]) box(0.22, 0.02, 1.16, on ? on4 : off4, x + s * 0.15, 2.668, z, null, 0).castShadow = false;
  }

  function wire({ pointLight, swingDoor, things }) {
    const L = {
      desk: pointLight(0xffc682, 0.72, 7, X + lampAt[0], 1.07, lampAt[1]), top: pointLight(0xe6ebd6, 0.85, 17, X - 1.2, 2.45, -8.6), side3: pointLight(0xe6ebd6, 0.42, 14, X - 4.6, 2.45, -6.3), side4: pointLight(0xe6ebd6, 0.65, 14, X + 4.4, 2.45, -6.3), hall: pointLight(0xe6ebd6, 0.8, 14, X - 0.3, 2.45, -3),
      door: pointLight(0xcfdcf2, 1.15, 15, X + 0.45, 3.0, 2.3), lamp: pointLight(0xffc07a, 1.1, 19, X - 3.3, 5.2, 2.6), moon: pointLight(0x7f9bc8, 0.22, 26, X + 5, 7.5, 6.5)
    };
    const doors = { main: doorOf(swingDoor, leaves.main, 0, -0.045, 0.9), own: doorOf(swingDoor, leaves.own, 0, -4.56, 0.8) };
    const spot = p => p.z > -0.06 ? 'street' : p.z > -4.56 ? 'hall4' : 'office4';
    const open = d => d.open > 0;
    const p4 = () => body.z < BACK + 2.6 && (body.x > X + 2.7 || body.x < X - 3.9);       // in the captain's office or the cell: dark
    things.push(doors.main.thing, doors.own.thing,
      ...Object.keys(folk).map(k => ({ at: () => new T.Vector3(folk[k].at[0], folk[k].high, folk[k].at[1]), reach: k === 'dunn' ? 2.9 : 2.1, seen: () => folk[k].seen[0] === spot(body), text: () => 'Talk', use() { talk.knock(k); } })),
      { at: () => new T.Vector3(X + D[0], 0.95, D[1]), reach: 1.9, seen: () => body.z < MID && Math.abs(body.x - X - D[0]) < 1 && !desk.busy, text: () => 'Sit down', use() { desk.sit(); } },
      { at: () => new T.Vector3(Math.max(X - 1.9, Math.min(X + 2.3, body.x)), 1.3, 2.35), reach: 2.2, seen: () => spot(body) === 'street', text: () => 'Get in the car', use() { car.getIn(); } });
    return {
      doors, rain: rainOver(-12, 12, 0.6, 10, 800), lights: Object.values(L), moon: L.moon, whereIs: spot, also: [['room4', screen]],
      groups: [[L.desk, L.top, L.side3, L.side4, L.hall], [L.door, L.lamp, L.moon]],
      choose: p => ({ street: [L.door, L.lamp, open(doors.main) && L.hall, L.moon], hall4: [L.hall, open(doors.own) && L.top, open(doors.main) && L.door, open(doors.own) && L.side4, L.moon], office4: [L.top, L.side4, p.x < X - 1.5 ? L.side3 : L.desk] })[spot(p)],
      see: p => ({ shell4: true, front4: spot(p) === 'street' || open(doors.main), hall4: spot(p) === 'hall4' || open(doors.main) || open(doors.own), room4: spot(p) === 'office4' || open(doors.own) }),
      brightness: p => ({ street: 0.42, hall4: 0.62, office4: p4() ? 0.15 : 0.6 })[spot(p)],
      // Many pale walls and tubes: here the light comes back from everywhere, so no corner is quite black.
      dim() {
        const haze = scene.getObjectByName('ambient');
        if (!haze) return;
        const goal = car.active || Math.abs(body.x - X) > 50 ? 0.014 : spot(body) === 'street' ? 0.05 : p4() ? 0.03 : 0.08;
        if (Math.abs(haze.intensity - goal) > 0.0005) haze.intensity += (goal - haze.intensity) * 0.12;
      }
    };
  }
  // The night shift. at: where they are; stand: where the sergeant stops; high: where their face is, about.
  const officer = f => f.equip(f.group.children.length ? { diaz: 'diaz_female_casualsuit01', nowak: 'nowak_female_casualsuit01', park: 'park_male_casualsuit04' }[f.kind] : '');
  const mug4 = f => { const m = new T.Mesh(new T.CylinderGeometry(0.038, 0.034, 0.095, 24), new T.MeshStandardMaterial({ color: 0xc9c4b4, roughness: 0.3 })); m.castShadow = true; m.position.set(-0.075, f.joints[25].y - 0.15, 0.31); f.group.add(m); };
  const phone4 = f => { const g = new T.Group(), dark = new T.MeshStandardMaterial({ color: 0x0c0c0e, roughness: 0.4 }); for (const [w, h, d, y] of [[0.03, 0.2, 0.028, 0], [0.042, 0.045, 0.05, 0.085], [0.042, 0.045, 0.05, -0.085]]) { const o = new T.Mesh(new T.BoxGeometry(w, h, d), dark); o.position.y = y; o.position.x = y ? -0.012 : 0; g.add(o); } const head = f.joints[4]; g.position.set(0.105, f.height - 0.055 - head.y, 0.045 - head.z); g.rotation.set(-0.35, 0, 0.1); f.bone('head').add(g); };
  const folk = {
    diaz: { at: [X - 2.38, -3.2], turn: Math.PI / 2, stand: [X - 0.95, -3.2], seen: ['hall4', 'street'], high: 1.45, prepare(f) { f.pose = 'counter'; f.watch = new T.Vector3(0.3, -0.25, 2); officer(f); } },
    park: { at: [X + BLOCKS[0] + 0.83, MID + 1.16], turn: Math.PI, stand: [X + BLOCKS[0] + 1.85, MID + 1.4], seen: ['office4', 'hall4'], high: 1.2, prepare(f) { f.sit(0.5); f.pose = 'type'; f.watch = new T.Vector3(0, -0.28, 1); officer(f); } },
    osei: { at: [X + BLOCKS[1] + 0.83, MID + 1.16], turn: Math.PI, stand: [X + BLOCKS[1] + 1.85, MID + 1.4], seen: ['office4', 'hall4'], high: 1.2, prepare(f) { f.sit(0.5); f.pose = 'phone'; f.watch = new T.Vector3(-0.4, -0.12, 1); phone4(f); } },
    nowak: { at: [X - 5.35, -7.6], turn: -Math.PI / 2, stand: [X - 5.1, -6.3], seen: ['office4', 'hall4'], high: 1.5, turns: true, prepare(f) { f.pose = 'mug'; f.watch = new T.Vector3(0.1, 0.05, 1); officer(f); mug4(f); } },
    dunn: { at: [X - 4.75, BACK + 0.36], turn: 0.1, stand: [X - 4.75, CZ + 0.55], seen: ['office4', 'hall4'], high: 1.2, prepare(f) { f.sit(0.5); f.pose = 'doze'; } }
  };
  for (const [x, z] of [[-2.38, -3.2], [-5.35, -7.6]]) solid.push([X + x - 0.2, z - 0.2, X + x + 0.2, z + 0.2, 1.8]);
  const partOf = (min, max) => min.z < -0.05 && max.z > -0.09 && max.z < 0.06 || min.z < -4.52 && max.z > -4.58 ? 'shell4' : max.z > -0.09 ? 'front4' : max.z < -4.55 ? 'room4' : 'hall4';
  return { X, parts: ['front4', 'shell4', 'hall4', 'room4'], partOf, leaves: Object.values(leaves), folk, wire, arrive: [X + 0.45, 1.4], desk: { seat: [X + D[0], D[1] - 0.72], screen } };
}
