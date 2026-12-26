// The northern edge of the town on Mill Road, where Chapter 1 begins: the officer's car stands on the parking of a small gas station.
// It can only be looked at from the seat, so it is not a place (world.js) but a view: car.js shows it instead of its city street while
// the car is at 'patrol', and frees it when the officer has arrived somewhere else. It has no lamps of its own; car.js moves two that
// it has anyway to `lamp` and `canopy`. kit: the helpers of car.js. The nose points to -z, which is north; the car stands at x = 3.2.
function buildSuburb(kit) {
  const { T, std, put, box, cyl, picture, glowAt, smear, sign, parked, window4, FONT } = kit;
  let seed = 11;                                             // the same view every time
  const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = seed / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
  const view = new T.Group(), dots = (g, w, h, n, colors, most) => { for (let i = 0; i < n; i++) { g.fillStyle = colors[Math.floor(rnd(colors.length))]; const s = rnd(1, most); g.fillRect(rnd(w), rnd(h), s, s * rnd(0.6, 1.5)); } };
  const flat = (w, h, m, x, y, z, parent = view) => { const o = put(new T.PlaneGeometry(w, h), m, x, y, z, parent); o.rotation.x = -Math.PI / 2; return o; };
  const tiled = (w, h, a, b, draw) => { const t = picture(w, h, draw); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(a, b); return t; };
  const iron = std(0x1b1d20, 0.6, 0.4), wood = std(0x2e261f, 0.95), pale = std(0x8b8b84, 0.7), concrete = std(0x4c4c49, 0.8), shingle = std(0x1d1b1b, 0.95), white = std(0x9a9a92, 0.6), black = std(0x0d0e10, 0.6);

  // ---- Ground: grass, the road with its two lanes, the parking
  const ROAD = -5.9, NORTH = -150;
  flat(260, 260, std(0xffffff, 0.98, 0, { map: tiled(512, 512, 40, 40, g => {
    g.fillStyle = '#1d2117'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 5200; i++) { const x = rnd(512), y = rnd(512); g.strokeStyle = ['#2c3220', '#171a12', '#38381f', '#23281a'][Math.floor(rnd(4))]; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-5, 5), y - rnd(3, 11)); g.stroke(); }
  }) }), 0, -0.05, -60);
  const cracks = (g, w, h, n) => { g.strokeStyle = 'rgba(8,8,9,.75)'; for (let i = 0; i < n; i++) { g.lineWidth = rnd(1, 3); let x = rnd(w), y = rnd(h); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) g.lineTo(x += rnd(-22, 22), y += rnd(4, 30)); g.stroke(); } };
  flat(7.4, 190, std(0xffffff, 0.4, 0.1, { map: tiled(512, 1024, 1, 13, (g, w, h) => {
    g.fillStyle = '#25272a'; g.fillRect(0, 0, w, h);
    dots(g, w, h, 9000, ['rgba(0,0,0,.09)', 'rgba(190,200,215,.08)'], 4);
    cracks(g, w, h, 6);
    g.fillStyle = '#8a7a3a'; g.fillRect(w / 2 - 11, 0, 7, h); g.fillRect(w / 2 + 4, 0, 7, h);
    g.fillStyle = '#74777a'; g.fillRect(16, 0, 7, h); g.fillRect(w - 23, 0, 7, h);
  }) }), ROAD, 0, -58);
  for (const s of [-1, 1]) flat(1.1, 190, std(0x37342e, 0.95), ROAD + s * 4.2, -0.02, -58);
  const lotMap = tiled(1024, 1024, 2, 3, (g, w, h) => {
    g.fillStyle = '#2a2b2d'; g.fillRect(0, 0, w, h);
    dots(g, w, h, 15000, ['rgba(0,0,0,.1)', 'rgba(190,200,215,.08)'], 4);
    cracks(g, w, h, 9);
    for (let i = 0; i < 16; i++) { const x = rnd(w), y = rnd(h), r = rnd(20, 70), q = g.createRadialGradient(x, y, 2, x, y, r); q.addColorStop(0, 'rgba(6,6,8,.6)'); q.addColorStop(1, 'rgba(6,6,8,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
  });
  flat(26, 50, std(0xffffff, 0.62, 0, { map: lotMap }), 12.4, 0.005, -12);
  for (const z of [-7, -28]) flat(3.4, 7, std(0x292a2c, 0.42, 0.1), -1.6, 0.003, z);         // two ways in from the road
  for (const [z, l] of [[4, 14], [-17.5, 13.4], [-34, 4.4]]) { box(0.16, 0.16, l, concrete, -0.55, 0.05, z, view); }
  // Bays: the patrol car in one, somebody's car in the next but one
  const line = new T.MeshStandardMaterial({ color: 0x83857f, roughness: 0.6 });
  for (let i = 0; i < 5; i++) { flat(0.1, 5, line, 1.85 + i * 2.75, 0.012, -0.1); if (i < 4) box(1.7, 0.12, 0.16, concrete, 3.22 + i * 2.75, 0.07, -3.25, view); }
  parked(8.75, -0.2, view);

  // ---- The gas station: a canopy over two pumps, the shop behind it, the sign by the road
  const CANOPY = [12.6, -19], glow = (color, k = 1) => new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(k) });
  {
    const g = new T.Group(); g.position.set(CANOPY[0], 0, CANOPY[1]); view.add(g);
    box(8.4, 0.62, 7.2, white, 0, 4.75, 0, g); box(8.46, 0.2, 7.26, glow(0x8f2a20), 0, 4.72, 0, g); box(8, 0.05, 6.8, pale, 0, 4.42, 0, g);
    for (const x of [-2.4, 2.4]) for (const z of [-1.9, 1.9]) { box(0.9, 0.03, 0.9, glow(0xe9f2f4), x, 4.385, z, g); glowAt(0xcfe2ea, 2.8, x, 4.3, z, g, 0.45); smear(0xc6dbe6, 3.4, 5.5, x, z + 1.4, g, 0.3); }
    for (const z of [-2.1, 2.1]) box(0.28, 4.4, 0.28, white, 0, 2.2, z, g);
    box(1.15, 0.17, 5.9, concrete, 0, 0.085, 0, g);
    const front = new T.MeshBasicMaterial({ map: picture(256, 512, (c, w, h) => {
      c.fillStyle = '#5b5e5f'; c.fillRect(0, 0, w, h); c.fillStyle = '#7c241c'; c.fillRect(0, 0, w, 84); c.fillStyle = '#d6d2c4'; c.font = `700 40px ${FONT}`; c.textAlign = 'center'; c.fillText('FUEL STOP', w / 2, 56, 220);
      c.fillStyle = '#101514'; c.fillRect(36, 110, 184, 110); c.fillStyle = '#9fc2a6'; c.font = `600 40px ${FONT}`; c.fillText('00.00', w / 2, 158); c.fillText('0.000', w / 2, 204);
      for (let i = 0; i < 3; i++) { c.fillStyle = ['#b7b3a4', '#9b7f34', '#39506b'][i]; c.fillRect(30 + i * 68, 250, 58, 70); } c.fillStyle = '#26282a'; c.fillRect(40, 350, 176, 130);
    }), color: 0x9a9a9a });
    for (const z of [-0.95, 0.95]) {
      box(0.52, 1.65, 0.8, black, 0, 0.98, z, g);
      for (const s of [-1, 1]) { const o = put(new T.PlaneGeometry(0.72, 1.55), front, s * 0.27, 1.0, z, g); o.rotation.y = s * Math.PI / 2; }
      const o = put(new T.PlaneGeometry(0.5, 1.55), front, 0, 1.0, z + 0.405, g);
      for (const s of [-1, 1]) { const hose = put(new T.TorusGeometry(0.3, 0.018, 6, 14, Math.PI), black, s * 0.3, 0.85, z + 0.3, g); hose.rotation.set(0, Math.PI / 2, Math.PI); }
    }
    for (const z of [-3.15, 3.15]) for (const x of [-0.4, 0.4]) cyl(0.07, 0.07, 0.9, std(0x8a7420, 0.6), x, 0.45, z, g, 10);
    cyl(0.25, 0.22, 0.85, iron, 0, 0.6, 2.6, g, 12);
  }
  {
    const g = new T.Group(), W = 13, H = 3.9, bright = document.createElement('canvas'); g.position.set(20.5, 0, -19.5); g.rotation.y = -Math.PI / 2; view.add(g);      // inside: x along the wall, z out to the road
    bright.width = 1024; bright.height = 307;
    const e = bright.getContext('2d'); e.fillRect(0, 0, 1024, 307);
    const map = picture(1024, 307, (c, w, h) => {
      c.fillStyle = '#6a665c'; c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 14) { c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(0, y, w, 1.5); for (let x = (y / 14 % 2) * 20; x < w; x += 40) c.fillRect(x, y, 1.5, 14); }
      c.fillStyle = '#7c241c'; c.fillRect(0, 50, w, 16);
      const pane = (x, wide) => {                            // a shop window: shelves, a lit ceiling, posters
        c.fillStyle = '#1a1b1c'; c.fillRect(x - 6, 92, wide + 12, 158);
        const l = e.createLinearGradient(0, 98, 0, 244); l.addColorStop(0, '#c9cfc4'); l.addColorStop(0.3, '#8d9188'); l.addColorStop(1, '#45453f'); e.fillStyle = l; e.fillRect(x, 98, wide, 146);
        for (let y = 150; y < 240; y += 26) { e.fillStyle = 'rgba(20,20,18,.7)'; e.fillRect(x, y + 18, wide, 5); for (let i = x + 3; i < x + wide - 8; i += 9) { e.fillStyle = ['#8a3a2c', '#a08a3e', '#3f6176', '#5e7048', '#a59f8e', '#513a5a'][Math.floor(rnd(6))]; e.fillRect(i, y + rnd(5), 7, 18); } }
        e.fillStyle = 'rgba(12,12,12,.85)'; for (let i = x; i < x + wide; i += wide / 2) e.fillRect(i - 2, 98, 4, 146);
      };
      pane(60, 250); pane(332, 190); pane(660, 150);
      c.fillStyle = '#1a1b1c'; c.fillRect(546, 88, 88, 219); const d = e.createLinearGradient(0, 94, 0, 300); d.addColorStop(0, '#b7bdb3'); d.addColorStop(1, '#4b4b45'); e.fillStyle = d; e.fillRect(552, 94, 76, 206); e.fillStyle = 'rgba(15,15,15,.85)'; e.fillRect(588, 94, 4, 206); e.fillRect(552, 196, 76, 7);
      e.fillStyle = '#6d6a55'; e.font = `700 22px ${FONT}`; e.textAlign = 'center'; e.fillStyle = '#7d2019'; e.fillRect(90, 108, 74, 48); e.fillStyle = '#d8d2bd'; e.fillText('ICE', 127, 140);
    });
    box(W, H, 8, std(0x4f4c45, 0.9), 0, H / 2, -4.02, g);
    put(new T.PlaneGeometry(W, H), std(0xffffff, 0.9, 0, { map, emissiveMap: new T.CanvasTexture(bright), emissive: 0xffffff, emissiveIntensity: 0.85 }), 0, H / 2, 0.01, g);
    box(W + 0.5, 0.3, 8.6, black, 0, H + 0.1, -4, g); box(W + 0.2, 0.1, 1.5, black, 0, 3.05, 0.75, g);
    sign('FUEL STOP  ·  FOOD  ·  COFFEE', 0xe0d8bf, 7.6, 0.5, 0, 3.48, 0.06, g, { back: '#5a1d17' });
    sign('OPEN', 0xff5038, 0.9, 0.36, -2.6, 2.35, 0.05, g, { outline: true, flicker: 0.9 });
    glowAt(0xd9e4d6, 7, -1, 1.7, 0.8, g, 0.16); smear(0xcfd8c8, 9, 4, -1, 2.4, g, 0.22);
    box(1.5, 1.7, 0.75, white, 4.9, 0.87, 0.5, g); sign('ICE', 0x2f6fa8, 1.2, 0.5, 4.9, 1.25, 0.89, g, { back: '#a9b4b8' });         // ice, drinks, gas bottles
    box(0.95, 1.85, 0.75, std(0x6a1a16, 0.5), -5.7, 0.94, 0.5, g); box(0.72, 1.2, 0.02, glow(0x9b4a3a), -5.7, 1.15, 0.89, g); glowAt(0xff6a50, 2.4, -5.7, 1.2, 1, g, 0.3);
    cyl(0.28, 0.25, 0.9, iron, 1.9, 0.45, 0.55, g, 12);
  }
  {                                                          // the board with the prices
    const g = new T.Group(); g.position.set(0.55, 0, -14.6); g.rotation.y = 0.12; view.add(g);
    for (const x of [-0.95, 0.95]) box(0.14, 6, 0.14, iron, x, 3, 0, g);
    box(2.5, 2.9, 0.3, black, 0, 5, 0, g);
    put(new T.PlaneGeometry(2.36, 2.76), new T.MeshBasicMaterial({ color: 0xb8b8b8, map: picture(512, 600, (c, w, h) => {
      c.fillStyle = '#c4beab'; c.fillRect(0, 0, w, h); c.fillStyle = '#8a2a1f'; c.fillRect(0, 0, w, 214); c.textAlign = 'center'; c.fillStyle = '#e6dfca'; c.font = `700 104px ${FONT}`; c.fillText('FUEL', w / 2, 100); c.fillText('STOP', w / 2, 194);
      [['REGULAR', '3.19'], ['PLUS', '3.49'], ['DIESEL', '3.85']].forEach(([a, b], i) => { const y = 300 + i * 118; c.fillStyle = '#23211d'; c.fillRect(20, y - 66, w - 40, 100); c.fillStyle = '#c9c3b0'; c.font = `600 42px ${FONT}`; c.textAlign = 'left'; c.fillText(a, 40, y); c.fillStyle = '#e2a53a'; c.font = `700 78px ${FONT}`; c.textAlign = 'right'; c.fillText(b, w - 40, y + 14); });
    }) }), 0, 5, 0.16, g);
    glowAt(0xffd9b0, 6, 0, 5, 0.5, g, 0.2); smear(0xe8b690, 2.4, 7, 0, 3.5, g, 0.25);
  }
  // A lamp of the parking, which lights the patrol car
  const lamp = [7.6, 6.3, -4.4], post = lamp[0] + 1.65;
  cyl(0.06, 0.1, 6.5, iron, post, 3.25, lamp[2], view, 10); box(1.7, 0.06, 0.07, iron, post - 0.8, 6.42, lamp[2], view); box(0.6, 0.1, 0.24, iron, lamp[0], 6.4, lamp[2], view); box(0.5, 0.03, 0.18, glow(0xffcf8a), lamp[0], 6.335, lamp[2], view); cyl(0.26, 0.26, 0.5, concrete, post, 0.25, lamp[2], view, 12);
  glowAt(0xffb765, 3.2, lamp[0], 6.25, lamp[2], view, 0.75); smear(0xffa852, 1.6, 9, lamp[0], -7, view, 0.25);

  // ---- Along the road: wooden poles with wires, a lamp on every other one, fewer towards the woods
  const wires = [], POLES = [38, 12, -14, -40, -66, -92, -118];
  const pole = ROAD - 5.3;
  POLES.forEach((z, i) => {
    cyl(0.12, 0.16, 9.4, wood, pole, 4.7, z, view, 8); box(2, 0.12, 0.1, wood, pole, 8.7, z, view);
    if (i < 5) {
      const x = pole + 2.1; box(2.1, 0.06, 0.06, iron, pole + 1.05, 6.95, z, view); box(0.6, 0.1, 0.22, iron, x, 6.9, z, view); box(0.48, 0.03, 0.17, glow(0xffcf8a), x, 6.84, z, view);
      glowAt(0xffb765, 3.6, x, 6.75, z, view, 0.8); smear(0xffa852, 2.2, 14, x + 1.4, z + 3, view, 0.42);
    }
    if (!i) return;
    for (const [dx, y] of [[-0.85, 8.78], [0.1, 8.78], [0.85, 8.78], [0.1, 7.5]]) for (let k = 0; k < 8; k++) for (const t of [k / 8, (k + 1) / 8]) wires.push(pole + dx, y - 2.6 * t * (1 - t), POLES[i - 1] + (z - POLES[i - 1]) * t);
  });
  const wire = new T.BufferGeometry(); wire.setAttribute('position', new T.Float32BufferAttribute(wires, 3));
  view.add(new T.LineSegments(wire, new T.LineBasicMaterial({ color: 0x0a0b0d })));

  // Signs that the lamps of the car find
  function plate(w, h, x, y, z, draw) {
    const map = picture(Math.round(w * 220), Math.round(h * 220), draw);
    for (const s of w > 1.2 ? [-w * 0.35, w * 0.35] : [0]) box(0.07, y + h / 2, 0.05, iron, x + s, (y + h / 2) / 2, z - 0.04, view);
    put(new T.PlaneGeometry(w, h), std(0xffffff, 0.5, 0, { map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.22 }), x, y, z, view);
  }
  const words = (g, t, x, y, px, color = '#d5d6d0', align = 'center') => { g.font = `700 ${px}px ${FONT}`; g.textAlign = align; g.fillStyle = color; g.fillText(t, x, y); };
  plate(2.5, 1.15, -1.25, 2.35, -23, (g, w, h) => { g.fillStyle = '#1d4a35'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9ccc4'; g.lineWidth = 6; g.strokeRect(9, 9, w - 18, h - 18); g.fillStyle = '#d5d6d0'; g.beginPath(); g.ellipse(98, h / 2, 62, 62, 0, 0, 7); g.fill(); words(g, '9', 98, h / 2 + 32, 92, '#111'); words(g, 'ROUTE 9', 190, 112, 74, undefined, 'left'); words(g, 'NORTH   ↑', 190, 194, 58, undefined, 'left'); });
  plate(0.62, 0.78, ROAD - 4.6, 2.1, -29, (g, w, h) => { g.fillStyle = '#c9c9c1'; g.fillRect(0, 0, w, h); g.strokeStyle = '#111'; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12); words(g, 'SPEED', w / 2, 42, 34, '#111'); words(g, 'LIMIT', w / 2, 74, 34, '#111'); words(g, '35', w / 2, 152, 84, '#111'); });
  plate(1.25, 0.24, -0.6, 3.0, -10.8, (g, w, h) => { g.fillStyle = '#1d4a35'; g.fillRect(0, 0, w, h); words(g, 'MILL RD', w / 2, h * 0.78, 44); });

  // ---- Houses: one floor, a pitched roof, a porch, most of the windows dark
  function house(x, z, turn, { wide = 11, tint, lit = [], porch = true, car = false }) {
    const g = new T.Group(), H = 2.9, D = 7.5, bright = document.createElement('canvas'), PX = 48; g.position.set(x, 0, z); g.rotation.y = turn; view.add(g);
    bright.width = wide * PX; bright.height = 144;
    const e = bright.getContext('2d'), w4 = bright.width; e.fillRect(0, 0, w4, 144);
    const garage = w4 - 170, door = w4 * 0.42, map = picture(w4, 144, c => {
      c.fillStyle = tint; c.fillRect(0, 0, w4, 144);
      for (let y = 0; y < 144; y += 8) { c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(0, y, w4, 1.6); }
      [30, 105, door + 62].forEach((wx, i) => window4(c, e, wx, 36, 44, 52, lit.includes(i) ? ['#a8773e', '#54708c', '#96713f'][i] : null));
      c.fillStyle = '#3c2a22'; c.fillRect(door, 38, 42, 106); c.strokeStyle = '#8b877c'; c.lineWidth = 4; c.strokeRect(door - 2, 36, 46, 110);
      c.fillStyle = '#6b6a64'; c.fillRect(garage, 34, 140, 110); for (let y = 34; y < 144; y += 22) { c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(garage, y, 140, 2); }
    });
    if (porch) { const p = document.createElement('canvas'); p.width = w4; p.height = 144; const q = p.getContext('2d'); q.fillRect(0, 0, w4, 144); const r = q.createRadialGradient(door + 21, 30, 6, door + 21, 40, 150); r.addColorStop(0, 'rgb(255,205,130)'); r.addColorStop(0.35, 'rgba(200,140,80,.55)'); r.addColorStop(1, 'rgba(90,60,40,0)'); q.fillStyle = r; q.fillRect(0, 0, w4, 144); q.globalCompositeOperation = 'multiply'; q.drawImage(map.image, 0, 0); e.globalCompositeOperation = 'lighter'; e.drawImage(p, 0, 0); }
    box(wide, H, D, std(new T.Color(tint).multiplyScalar(0.8).getHex(), 0.95), 0, H / 2, -D / 2 - 0.02, g);
    put(new T.PlaneGeometry(wide, H), std(0xffffff, 0.95, 0, { map, emissiveMap: new T.CanvasTexture(bright), emissive: 0xffffff, emissiveIntensity: 0.85 }), 0, H / 2, 0, g);
    const roof = new T.ExtrudeGeometry(new T.Shape([[-D / 2 - 0.55, 0], [D / 2 + 0.55, 0], [0, 2.1]].map(p => new T.Vector2(...p))), { depth: wide + 0.9, bevelEnabled: false }); roof.translate(0, 0, -(wide + 0.9) / 2); roof.rotateY(Math.PI / 2);
    put(roof, shingle, 0, H, -D / 2, g); box(wide + 0.9, 0.16, 0.05, pale, 0, H, 0.57, g); box(0.7, 1.6, 0.7, std(0x3a2a25, 0.95), -wide * 0.28, H + 1.9, -D / 2 - 0.9, g);
    const dx = (door + 21) / PX - wide / 2, gx = (garage + 70) / PX - wide / 2;
    box(3, 0.22, 1.5, concrete, dx, 0.11, 0.75, g); box(3.2, 0.1, 1.7, shingle, dx, 2.62, 0.85, g); for (const s of [-1.4, 1.4]) box(0.11, 2.45, 0.11, pale, dx + s, 1.33, 1.5, g);
    if (porch) glowAt(0xffc888, 2.4, dx, 2.3, 0.5, g, 0.6);
    flat(3.1, 8, concrete, gx, 0.0, 4, g); flat(1, 6.5, concrete, dx, 0.0, 4.6, g);
    if (car) { const c = new T.Group(); c.position.set(gx, 0, 3.3); g.add(c); parked(0, 0, c); }
    for (const bx of [-wide / 2 + 0.8, -wide / 2 + 2.3, dx + 2.4]) { const b = put(new T.SphereGeometry(0.6, 9, 6), std(0x141a11, 1), bx, 0.35, 0.8, g); b.scale.set(1.2, 0.9, 0.8); }
    box(0.1, 1.05, 0.1, wood, gx - 2.2, 0.52, 7.6, g); box(0.2, 0.22, 0.45, pale, gx - 2.2, 1.12, 7.6, g);      // mailbox
  }
  const WEST = Math.PI / 2;
  house(-20, 14, WEST, { tint: '#6b6f70', lit: [], porch: false });
  house(-20.5, -9, WEST, { tint: '#77705d', lit: [1], car: true });
  house(-21.5, -34, WEST, { tint: '#5a666c', lit: [0], wide: 12 });
  house(-20.5, -63, WEST, { tint: '#6e6257', lit: [], car: true });
  house(16.5, -55, -WEST, { tint: '#646a5c', lit: [2] });
  for (let i = 0; i < 17; i++) { box(0.09, 1, 0.09, pale, -13.6, 0.5, -17.6 - i * 0.75, view); if (i < 16) for (const y of [0.35, 0.75]) box(0.04, 0.09, 0.75, pale, -13.6, y, -17.97 - i * 0.75, view); }     // a fence

  // ---- Trees: a few by the houses, then the edge of the woods, where the road goes in; behind all of it the sky
  const pine = picture(256, 512, (g, w, h) => {
    for (let y = 14; y < 500; y += 7) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const reach = (10 + 112 * (y / 500) ** 0.9) * rnd(0.45, 1); g.strokeStyle = ['#1b2418', '#131a11', '#26301f'][k]; g.lineWidth = rnd(3, 7); g.beginPath(); g.moveTo(128, y - 6); g.quadraticCurveTo(128 + s * reach * 0.6, y, 128 + s * reach, y + reach * 0.3); g.stroke(); }
    g.fillStyle = '#15100c'; g.fillRect(122, 420, 12, 92);
  });
  {
    const p = [], u = [], index = [], tree = (x, z, h) => { const turn = rnd(3), w = h * rnd(0.3, 0.56); for (const a of [turn, turn + 1.57]) { const at = p.length / 3, c = Math.cos(a) * w / 2, s = Math.sin(a) * w / 2; p.push(x - c, -0.2, z - s, x + c, -0.2, z + s, x - c, h, z - s, x + c, h, z + s); u.push(0, 0, 1, 0, 0, 1, 1, 1); index.push(at, at + 1, at + 2, at + 2, at + 1, at + 3); } };
    for (const [x, z, h] of [[-15.5, 2, 9], [-28, -22, 13], [-30, -4, 12], [-29, 4, 14], [-15.8, -47, 10], [-31, -48, 14], [27, -34, 12], [30, -8, 13], [31, -22, 15], [9, -43, 11], [29, 4, 12], [25, -44, 14], [5, -66, 12]]) tree(x, z, h);
    for (let i = 0; i < 210; i++) { const z = -78 - 62 * rnd() ** 1.4, s = i % 2 ? 1 : -1; tree(ROAD + s * (6.5 + 60 * rnd() ** 1.3), z, rnd(10, 18)); }
    for (let i = 0; i < 90; i++) tree((i % 2 ? 1 : -1) * rnd(36, 60), rnd(-85, 40), rnd(10, 17));
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(index);
    view.add(new T.Mesh(g, new T.MeshBasicMaterial({ map: pine, alphaTest: 0.5, side: T.DoubleSide, color: 0x4c4a50 })));
  }
  const sky = put(new T.CylinderGeometry(155, 155, 100, 48, 1, true), new T.MeshBasicMaterial({ side: T.BackSide, fog: false, depthWrite: false, map: picture(2048, 512, (g, w, h) => {
    const base = h * 0.9, s = g.createLinearGradient(0, 0, 0, base); s.addColorStop(0, '#05070b'); s.addColorStop(0.55, '#0b0f16'); s.addColorStop(1, '#171c25'); g.fillStyle = s; g.fillRect(0, 0, w, h);
    const puff = (x, y, rx, ry, c) => { for (const a of [0, w, -w]) { g.save(); g.translate(x + a, y); g.scale(1, ry / rx); const q = g.createRadialGradient(0, 0, 1, 0, 0, rx); q.addColorStop(0, c); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore(); } };
    puff(0, base, 620, 190, 'rgba(120,78,48,.55)');         // the town behind the car, on the clouds
    for (let i = 0; i < 80; i++) { const r = rnd(60, 230); puff(rnd(w), rnd(base * 0.9), r, r * 0.22, i % 3 ? 'rgba(4,6,9,.35)' : 'rgba(48,56,70,.2)'); }
    for (const [color, high, n] of [['#0a0e14', 44, 260], ['#05080b', 30, 420]]) { g.fillStyle = color; g.fillRect(0, base - high * 0.45, w, h); for (let i = 0; i < n; i++) { const x = rnd(w), t = base - high * rnd(0.55, 1.1), b = rnd(5, 10); for (const a of [0, w, -w]) { g.beginPath(); g.moveTo(x + a, t); g.lineTo(x + a + b, base); g.lineTo(x + a - b, base); g.fill(); } } }
  }) }), 0, 40, 0, view);
  sky.renderOrder = -1;
  const warning = glowAt(0xffa020, 2.2, ROAD + 5, 4.4, -74, view, 0);      // a lamp that blinks where the woods begin
  cyl(0.06, 0.06, 4.3, iron, ROAD + 5, 2.15, -74, view, 8);

  // Everything that shares a material becomes one mesh: a few dozen things to draw instead of several hundred.
  view.updateMatrixWorld(true);
  const lots = new Map();
  view.traverse(o => { if (o.isMesh && !o.material.transparent && o !== sky) { if (!lots.has(o.material)) lots.set(o.material, []); lots.get(o.material).push(o); } });
  for (const [m, list] of lots) {
    if (list.length < 2) continue;
    const parts = list.map(o => { const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld); o.parent.remove(o); o.geometry.dispose(); return g; }), one = new T.BufferGeometry();
    for (const [name, size] of [['position', 3], ['normal', 3], ['uv', 2]]) { const all = new Float32Array(parts.reduce((n, g) => n + g.attributes.position.count, 0) * size); let at = 0; for (const g of parts) { all.set(g.attributes[name].array, at); at += g.attributes[name].array.length; } one.setAttribute(name, new T.BufferAttribute(all, size)); }
    view.add(new T.Mesh(one, m));
  }
  return {
    view, lamp, canopy: [CANOPY[0], 4.1, CANOPY[1]],
    update(time) { warning.material.opacity = time * 0.8 % 1 < 0.45 ? 0.8 : 0.05; },
    free(shared) {                                           // shared: materials that go on being used
      view.parent.remove(view);
      view.traverse(o => { if (o.geometry && !o.isSprite) o.geometry.dispose(); if (o.material && !shared.includes(o.material)) { for (const k of ['map', 'emissiveMap']) if (o.material[k] && !shared.includes(o.material[k])) o.material[k].dispose(); o.material.dispose(); } });
    }
  };
}
