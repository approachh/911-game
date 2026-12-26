// The patrol car: where the officer sits between places, and chooses on the laptop (laptop.js) where to go next. The way there is
// shown on the county map (travel.js). The car is a scene of its own with its own camera. Outside the windows is either the place it
// has been parked in (outside(), home.parked), or, for places without that, a city street that belongs to this scene; where Chapter 1
// begins it is the edge of the town (suburb.js).
const car = (() => {
  const T = THREE, street = new T.Scene(), eye = new T.PerspectiveCamera(82, 1, 0.03, 170);
  const rnd = (a, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const NIGHT = 0x05070c;
  const NIGHT4 = street.background = new T.Color(NIGHT);
  street.fog = new T.Fog(NIGHT, 14, 105);

  // ---- Where one can go. Where they are in the county, and how long a drive takes on the clock: county.js.
  // known: when the address appears; built: whether there is anything to walk into yet.
  const lead = (truth, note) => () => CASE.truth === truth && talk.known(note);
  const PLACES = {
    '4C': { name: 'Apartment 4C', address: '212 Alder Street', known: () => true, built: true,
      why: () => beenIn4C ? 'Megan Doyle and her son Noah are missing. Neighbours are still up.' : 'CALL 0417, 03:02. Shouting, a scream, something heavy fell. Caller: R. Kessler, 4A.' },
    garage: { name: 'Canal Street Auto', address: '40 Canal Street', known: () => lead('husband', 'leon_trace')() || talk.known('m_receipt'), why: () => talk.known('leon_trace') ? 'Leon Marsh: Paul Doyle works here, and sleeps here.' : 'Paul Doyle dropped a receipt from here in room 6.' },
    bar: { name: 'The Lock Bar', address: '71 Canal Street', built: true, known: () => talk.known('calls') || lead('brother', 'leon_trace')(), why: () => talk.known('calls') ? 'Megan\'s last call tonight, at 2:24, was to this bar.' : 'Leon Marsh: Danny Reyes is always in this bar.' },
    motel: { name: 'Starlite Motel', address: 'Route 9', built: true, known: () => talk.known('suitcase') || lead('staged', 'leon_case')(), why: () => talk.known('suitcase') ? 'Megan\'s suitcase: a receipt for room 6, two nights, paid in cash.' : 'A matchbook on Leon Marsh\'s shelf came from here.' },
    road: { name: 'Route 9', address: 'North of town, in the woods', built: true, known: () => story.knows('road'), why: () => 'Two lanes through the woods. Closed to traffic further north.' },
    county6: { name: 'County Road 6', address: 'East of town, open fields', built: true, known: () => story.knows('county6'), why: () => 'The search for Unit 23. Sergeant Whelan is in command.' },
    patrol: { name: 'Mill Road', address: 'Gas station, northern edge of town', known: () => false },       // only where a night on patrol begins
    precinct: { name: '4th Precinct', address: 'Harbor Avenue', built: true, known: () => true, why: () => 'Your desk, and coffee.' }
  };
  let at = START === 'car' ? CHAPTER.at : 'precinct', to = null, from = null, beenIn4C = false;
  const listed = () => Object.keys(PLACES).filter(k => home.onMap(k) && PLACES[k].known());

  // ---- Helpers
  const std = (color, roughness = 0.75, metalness = 0, more = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, ...more });
  function put(geometry, material, x, y, z, parent) {
    const m = new T.Mesh(geometry, material);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  const box = (w, h, d, m, x, y, z, parent) => put(new T.BoxGeometry(w, h, d), m, x, y, z, parent);
  const cyl = (a, b, h, m, x, y, z, parent, n = 20) => put(new T.CylinderGeometry(a, b, h, n), m, x, y, z, parent);
  function picture(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c);
    t.anisotropy = 4;
    return t;
  }
  const FONT = 'Bahnschrift, "Roboto Condensed", "Arial Narrow", Arial, sans-serif';
  const blob = picture(128, 128, g => {
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(255,255,255,1)');
    r.addColorStop(0.12, 'rgba(255,255,255,.55)');
    r.addColorStop(0.4, 'rgba(255,255,255,.12)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
  });
  function glowAt(color, size, x, y, z, parent, strength = 1) {
    const s = new T.Sprite(new T.SpriteMaterial({ map: blob, color, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: strength }));
    s.scale.set(size, size, 1);
    s.position.set(x, y, z);
    parent.add(s);
    return s;
  }
  // Light lying on the wet road, drawn out towards the car.
  function smear(color, w, length, x, z, parent, strength = 0.5) {
    const m = put(new T.PlaneGeometry(w, length), new T.MeshBasicMaterial({ map: blob, color, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: strength }), x, 0.02, z, parent);
    m.rotation.x = -Math.PI / 2;
    return m;
  }

  // ---- The street the car stands in, in PIECES pieces of SEG metres. Everything out there is in `town`.
  const town = new T.Group();
  street.add(town);
  const SEG = 30, PIECES = 5;
  const brick = ['#2b2422', '#26282b', '#2f2a24', '#232629'];
  function front(lampsAt) {                                  // a row of houses: what it looks like, what shines in it, and where the lamps light it (0..1)
    const glow4 = document.createElement('canvas');
    glow4.width = 1024;
    glow4.height = 512;
    const e = glow4.getContext('2d');
    e.fillStyle = '#000';
    e.fillRect(0, 0, 1024, 512);
    const face = picture(1024, 512, (g, w, h) => {
      let x = 0;
      while (x < w) {
        const wide = Math.min(w - x, pick([204, 256, 306])), last = w - x - wide < 120 ? w - x : wide;
        g.fillStyle = pick(brick);
        g.fillRect(x, 0, last, h);
        for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${pick(['0,0,0', '255,240,220'])},${rnd(0.05)})`; g.fillRect(x + rnd(last), rnd(h), rnd(4, 14), 3); }
        g.fillStyle = 'rgba(0,0,0,.45)';
        g.fillRect(x + last - 3, 0, 3, h);
        g.fillStyle = '#1b1a19';
        g.fillRect(x, 392, last, 8);
        const n = Math.floor(last / 50), gap = last / n;
        for (let row = 0; row < 5; row++) for (let i = 0; i < n; i++) {
          const wx = x + gap * (i + 0.5) - 12, wy = 18 + row * 75;
          g.fillStyle = '#4a4742';
          g.fillRect(wx - 3, wy - 3, 30, 49);
          g.fillStyle = '#0b0e13';
          g.fillRect(wx, wy, 24, 42);
          g.fillStyle = '#3b3834';
          g.fillRect(wx, wy + 20, 24, 2);
          g.fillStyle = '#54504a';
          g.fillRect(wx - 5, wy + 45, 34, 4);
          if (Math.random() < 0.13) {                        // somebody is up
            const c = pick(['#a8733a', '#8d6a3f', '#5f7686', '#b98a4c', '#39506e']);
            e.fillStyle = c;
            e.fillRect(wx, wy, 24, 42);
            e.fillStyle = 'rgba(0,0,0,.55)';
            const side = rnd(3, 9);
            e.fillRect(wx, wy, side, 42);
            e.fillRect(wx + 24 - side, wy, side, 42);
            e.fillRect(wx, wy + 20, 24, 2);
          }
        }
        // Shops, all shut
        const shops = Math.max(1, Math.round(last / 130)), sw = last / shops;
        for (let i = 0; i < shops; i++) {
          const sx = x + i * sw + 8;
          g.fillStyle = '#17181a';
          g.fillRect(sx, 404, sw - 16, 108);
          for (let y = 424; y < 512; y += 5) { g.fillStyle = y % 10 ? '#34363a' : '#25272a'; g.fillRect(sx + 6, y, sw - 60, 4); }
          g.fillStyle = '#0d0f12';
          g.fillRect(sx + sw - 48, 424, 24, 88);
          g.font = `600 17px ${FONT}`;
          g.textAlign = 'center';
          const name = pick(['LAUNDRY', 'PAWN', 'DELI', 'LIQUOR', 'NAILS', 'HARDWARE', 'CHECKS CASHED', 'KEYS & SHOES', 'PIZZA', 'FURNITURE']), open = Math.random() < 0.3;
          g.fillStyle = '#6d6a62';
          g.fillText(name, sx + sw / 2 - 8, 420, sw - 24);
          if (open) { e.fillStyle = pick(['#c2503a', '#3f8fae', '#b78a3c']); e.textAlign = 'center'; e.font = g.font; e.fillText(name, sx + sw / 2 - 8, 420, sw - 24); }
          if (Math.random() < 0.5) { g.strokeStyle = pick(['#58433f', '#3d5058', '#5a5a42']); g.lineWidth = 3; g.beginPath(); g.moveTo(sx + 15, 480); for (let k = 0; k < 6; k++) g.quadraticCurveTo(sx + 15 + k * 9, rnd(445, 505), sx + 22 + k * 9, rnd(455, 495)); g.stroke(); }
        }
        x += last;
      }
    });
    const pool = document.createElement('canvas'), q = pool.getContext('2d');
    pool.width = 1024;
    pool.height = 512;
    q.fillStyle = '#000';
    q.fillRect(0, 0, 1024, 512);
    for (const u of lampsAt) {
      const r = q.createRadialGradient(u * 1024, 330, 20, u * 1024, 330, 330);
      r.addColorStop(0, 'rgb(255,190,110)');
      r.addColorStop(0.35, 'rgba(210,140,75,.55)');
      r.addColorStop(1, 'rgba(120,80,50,0)');
      q.fillStyle = r;
      q.fillRect(0, 0, 1024, 512);
    }
    q.globalCompositeOperation = 'multiply';
    q.drawImage(face.image, 0, 0);
    e.globalCompositeOperation = 'lighter';
    e.drawImage(pool, 0, 0);
    e.drawImage(pool, 0, 0);
    const light = new T.CanvasTexture(glow4);
    return std(0xffffff, 0.9, 0, { map: face, emissiveMap: light, emissive: 0xffffff, emissiveIntensity: 0.75 });
  }
  const fronts = [front([0, 1]), front([0.5]), front([0, 1]), front([0.5])];
  const asphalt = picture(512, 1024, (g, w, h) => {
    g.fillStyle = '#212327';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${pick(['0,0,0', '190,200,215'])},${rnd(0.09)})`; g.fillRect(rnd(w), rnd(h), rnd(1, 3), rnd(1, 5)); }
    for (let i = 0; i < 7; i++) { g.fillStyle = 'rgba(8,9,11,.5)'; g.fillRect(rnd(w), rnd(h), rnd(30, 90), rnd(50, 160)); }      // patches
    g.strokeStyle = 'rgba(5,5,6,.7)';
    for (let i = 0; i < 9; i++) { g.beginPath(); let x = rnd(w), y = rnd(h); g.moveTo(x, y); for (let k = 0; k < 8; k++) g.lineTo(x += rnd(-22, 22), y += rnd(6, 30)); g.stroke(); }
    g.fillStyle = '#8a7a3a';                                 // double yellow line, and white marks by the parked cars
    g.fillRect(w * 0.405, 0, 6, h);
    g.fillRect(w * 0.43, 0, 6, h);
    g.fillStyle = '#6f7275';
    for (let y = 40; y < h; y += 171) { g.fillRect(w * 0.785, y, 5, 60); g.fillRect(w * 0.13, y, 5, 60); }
  });
  asphalt.wrapS = asphalt.wrapT = T.RepeatWrapping;
  asphalt.repeat.set(1, 170 / SEG);
  const road = put(new T.PlaneGeometry(12.5, 170), std(0xffffff, 0.42, 0.1, { map: asphalt }), -1.75, 0, -55, town);
  road.rotation.x = -Math.PI / 2;

  const paint = [0x191b20, 0x2a1214, 0x1b2430, 0x34363a, 0x23251f].map(c => std(c, 0.3, 0.3)), darkGlass = std(0x05070a, 0.12), rubber = std(0x0a0a0b, 0.9);
  const lens4 = new T.MeshBasicMaterial({ color: 0x4a0a08 });
  function parked(x, z, parent) {
    const side = new T.Shape([[-2.2, 0.35], [-2.25, 0.75], [-1.5, 0.92], [-0.75, 1.4], [0.8, 1.42], [1.55, 0.98], [2.2, 0.9], [2.25, 0.4]].map(p => new T.Vector2(...p)));
    const g = new T.ExtrudeGeometry(side, { depth: 1.55, bevelThickness: 0.09, bevelSize: 0.05, bevelSegments: 2 });
    g.translate(0, 0, -0.775);
    g.rotateY(-Math.PI / 2);
    put(g, pick(paint), x, 0, z, parent);
    box(1.74, 0.3, 1.5, darkGlass, x, 1.16, z, parent);
    box(1.3, 0.3, 0.05, darkGlass, x, 1.17, z + 1.22, parent).rotation.x = -0.95;
    for (const s of [-1, 1]) {
      box(0.3, 0.12, 0.04, lens4, x + s * 0.62, 0.78, z + 2.27, parent);
      for (const w of [-1.4, 1.4]) cyl(0.32, 0.32, 0.2, rubber, x + s * 0.76, 0.32, z + w, parent, 14).rotation.z = Math.PI / 2;
    }
  }
  const pavement = std(0x2c2d2f, 0.6), kerb = std(0x44464a, 0.6), iron = std(0x16181b, 0.6, 0.4), lampGlass = new T.MeshBasicMaterial({ color: 0xffcf8a });
  const pieces = [], atKerb = [];                            // atKerb: cars parked on the right; those in the way of the patrol car are not shown
  for (let i = 0; i < PIECES; i++) {
    const p = new T.Group();
    town.add(p);
    pieces.push(p);
    for (const s of [-1, 1]) {
      const x = s < 0 ? -11.5 : 8;
      const wall = put(new T.PlaneGeometry(SEG, 15), fronts[(i * 2 + (s > 0 ? 1 : 0)) % 4], x, 7.5, 0, p);
      wall.rotation.y = -s * Math.PI / 2;
      box(0.5, 0.4, SEG, pavement, x - s * 0.1, 15.1, 0, p);
      box(3.6, 0.14, SEG, pavement, s < 0 ? -9.8 : 6.25, 0.05, 0, p);
      box(0.16, 0.16, SEG, kerb, s < 0 ? -8 : 4.47, 0.05, 0, p);
      // A street lamp: on the right in the middle of the piece, on the left at its end.
      const lx = s < 0 ? -8.3 : 4.9, lz = s < 0 ? 15 : 0, reach = -s * 1.5;
      cyl(0.05, 0.09, 6.6, iron, lx, 3.3, lz, p, 10);
      box(1.5, 0.06, 0.07, iron, lx + reach / 2, 6.55, lz, p);
      box(0.6, 0.1, 0.22, iron, lx + reach, 6.52, lz, p);
      box(0.5, 0.03, 0.17, lampGlass, lx + reach, 6.455, lz, p);
      glowAt(0xffb765, 3.4, lx + reach, 6.4, lz, p, 0.8);
      smear(0xffa852, 1.5, 13, lx + reach * 1.2, lz + 3.5, p, 0.42);
      for (let z = -12; z < 14; z += 5.4) if (Math.random() < 0.55) {
        const it = new T.Group(), z4 = z + rnd(0.6);
        p.add(it);
        parked(s < 0 ? -7 : 3.45, z4, it);
        if (s > 0) atKerb.push({ it, p, z: z4 });
      }
      if (Math.random() < 0.7) { const bz = rnd(-12, 12); cyl(0.26, 0.22, 0.85, iron, s < 0 ? -9 : 5.6, 0.55, bz, p, 12); }
    }
  }
  const signal = new T.Group();                              // the glow of the city above the roofs
  town.add(signal);
  glowAt(0x3a3340, 130, 10, 8, -160, signal, 0.5).material.fog = false;

  // ---- What stands at each place, on the right side of the road.
  const signs = [];
  function sign(text, color, w, h, x, y, z, parent, { back = null, flicker = 0, outline = false } = {}) {
    const m = put(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ transparent: true, map: picture(512, Math.round(512 * h / w), (g, cw, ch) => {
      if (back) { g.fillStyle = back; g.fillRect(0, 0, cw, ch); }
      g.font = `600 ${ch * 0.66}px ${FONT}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const tint = '#' + new T.Color(color).getHexString();
      if (outline) { g.shadowColor = tint; g.shadowBlur = 26; g.strokeStyle = tint; g.lineWidth = 7; g.strokeText(text, cw / 2, ch * 0.53, cw * 0.88); g.shadowBlur = 0; g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeText(text, cw / 2, ch * 0.53, cw * 0.88); }
      else { g.fillStyle = tint; g.fillText(text, cw / 2, ch * 0.53, cw * 0.92); }
    }) }), x, y, z, parent);
    if (flicker) signs.push({ m, flicker });
    return m;
  }
  const HERE = -10.5;                                        // where the door of a place is when the car has stopped
  const dark = std(0x1d1c1c, 0.9), steel = std(0x3b3f45, 0.5, 0.5);
  const houses = {};
  function house(name, build) {
    const g = new T.Group(), inner = new T.Group();
    inner.position.set(7.6, 0, HERE);
    inner.rotation.y = -Math.PI / 2;                         // inside: x along the street, z out to the road
    g.add(inner);
    g.visible = false;
    town.add(g);
    houses[name] = g;
    build(inner);
  }
  function plainFront(g, w, h, color, windows) {
    const lit4 = document.createElement('canvas');
    lit4.width = lit4.height = 512;
    const e = lit4.getContext('2d');
    e.fillRect(0, 0, 512, 512);
    const map = picture(512, 512, (c, cw, ch) => {
      c.fillStyle = color;
      c.fillRect(0, 0, cw, ch);
      for (let y = 0; y < ch; y += 7) for (let x = (y / 7 % 2) * 9; x < cw; x += 18) { c.fillStyle = `rgba(${pick(['0,0,0', '255,235,215'])},${rnd(0.12)})`; c.fillRect(x, y, 17, 6); }
      const grime = c.createLinearGradient(0, ch * 0.7, 0, ch);
      grime.addColorStop(0, 'rgba(0,0,0,0)');
      grime.addColorStop(1, 'rgba(0,0,0,.5)');
      c.fillStyle = grime;
      c.fillRect(0, 0, cw, ch);
      if (windows) windows(c, e);
    });
    const body4 = box(w, h, 0.4, std(0xffffff, 0.9, 0, { map, emissiveMap: new T.CanvasTexture(lit4), emissive: 0xffffff, emissiveIntensity: 0.8 }), 0, h / 2, -0.2, g);
    return body4;
  }
  const window4 = (c, e, x, y, w, h, light) => {
    c.fillStyle = '#57534c'; c.fillRect(x - 4, y - 4, w + 8, h + 10);
    c.fillStyle = '#0a0d12'; c.fillRect(x, y, w, h);
    c.fillStyle = '#403c37'; c.fillRect(x, y + h / 2 - 1, w, 3);
    if (!light) return;
    e.fillStyle = light; e.fillRect(x, y, w, h);
    e.fillStyle = 'rgba(0,0,0,.6)'; e.fillRect(x, y, w * 0.24, h); e.fillRect(x + w * 0.76, y, w * 0.24, h); e.fillRect(x, y + h / 2 - 1, w, 3);
  };
  const hallway = picture(128, 256, g => {
    const r = g.createLinearGradient(0, 0, 0, 256);
    r.addColorStop(0, '#c9c9c0'); r.addColorStop(0.25, '#8f8f86'); r.addColorStop(0.75, '#5c5b54'); r.addColorStop(1, '#2d2c29');
    g.fillStyle = r; g.fillRect(0, 0, 128, 256);
    g.fillStyle = 'rgba(20,20,20,.55)'; g.fillRect(12, 70, 34, 130); g.fillRect(84, 100, 30, 100);
    g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(30, 18, 70, 8);
    g.strokeStyle = 'rgba(15,15,15,.6)'; g.lineWidth = 4; g.strokeRect(0, 0, 128, 256); g.beginPath(); g.moveTo(0, 170); g.lineTo(128, 170); g.stroke();
  });
  const doorway = (g, x, w, h, color) => {
    box(w + 0.3, h + 0.2, 0.1, dark, x, h / 2, 0.02, g);
    for (const s of [-1, 1]) {
      box(w / 2 - 0.05, h - 0.1, 0.06, steel, x + s * w / 4, h / 2, 0.06, g);
      box(w / 2 - 0.25, h * 0.6, 0.02, new T.MeshBasicMaterial({ color, map: hallway }), x + s * w / 4, h * 0.58, 0.1, g);
      cyl(0.015, 0.015, 0.4, steel, x + s * 0.09, h * 0.5, 0.13, g, 8);
    }
  };
  house('4C', g => {
    plainFront(g, 17, 15, '#3a2a26', (c, e) => {
      for (let row = 0; row < 5; row++) for (let i = 0; i < 6; i++) if (row < 4 || (i !== 2 && i !== 3)) window4(c, e, 28 + i * 80, 26 + row * 100, 40, 62, row === 1 && i === 1 ? '#b98548' : row === 1 && i === 4 ? '#7d6a48' : row === 3 && i === 5 ? '#4a6076' : null);
    });
    doorway(g, 0, 1.9, 2.4, 0x8d8a68);
    box(3, 0.14, 1.3, dark, 0, 2.75, 0.65, g);
    sign('212', 0xe8dfc4, 0.9, 0.34, 0, 3.02, 0.72, g, { back: '#23211f' });
    for (let i = 0; i < 3; i++) box(3 + i * 0.3, 0.15, 0.4, pavement, 0, 0.3 - i * 0.12, 0.4 + i * 0.35, g);
    glowAt(0xffd9a0, 2.2, 0, 2.55, 0.8, g, 0.7);
    for (let f = 0; f < 4; f++) {                            // fire escape
      box(3.4, 0.05, 0.9, iron, -5.2, 3.6 + f * 2.93, 0.5, g);
      box(3.4, 0.04, 0.04, iron, -5.2, 4.5 + f * 2.93, 0.93, g);
      for (let i = 0; i < 9; i++) box(0.025, 0.9, 0.025, iron, -6.9 + i * 0.425, 4.05 + f * 2.93, 0.93, g);
      if (f < 3) { const l = box(0.5, 3.5, 0.05, iron, -5.2 + (f % 2 ? 0.8 : -0.8), 5.07 + f * 2.93, 0.6, g); l.rotation.z = f % 2 ? 0.55 : -0.55; }
    }
  });
  house('precinct', g => {
    plainFront(g, 18, 11, '#2f3236', (c, e) => { for (let row = 0; row < 3; row++) for (let i = 0; i < 7; i++) window4(c, e, 22 + i * 70, 40 + row * 130, 42, 76, row === 2 ? (i % 3 ? '#93a0a0' : null) : i === 4 && !row ? '#8d8a68' : null); });
    doorway(g, 0, 2.2, 2.5, 0xa9b8b8);
    sign('4TH PRECINCT', 0xdfe6ea, 4.6, 0.5, 0, 3.25, 0.12, g, { back: '#1c2530' });
    sign('POLICE  DEPARTMENT', 0xcfd9e2, 7.4, 0.62, 0, 6.0, 0.12, g);
    for (const s of [-1, 1]) { const c = put(new T.CylinderGeometry(0.17, 0.2, 3, 20), new T.MeshStandardMaterial({ color: 0x8f8f89, roughness: 0.9 }), s * 1.45, 1.5, 0.35, g); c.castShadow = false; }
    for (const s of [-1, 1]) { put(new T.SphereGeometry(0.19, 16, 12), new T.MeshBasicMaterial({ color: 0x5b9bff }), s * 1.8, 2.5, 0.35, g); glowAt(0x3f7fff, 2.4, s * 1.8, 2.5, 0.45, g, 0.7); }
    glowAt(0xd8ecff, 3, 0, 2.2, 0.8, g, 0.35);
  });
  house('garage', g => {
    plainFront(g, 19, 6.5, '#33312d');
    for (const x of [-4.8, 0]) { box(4, 3.6, 0.1, steel, x, 1.8, 0.05, g); for (let y = 0.2; y < 3.6; y += 0.22) box(4, 0.03, 0.05, dark, x, y, 0.11, g); }
    doorway(g, 4.6, 1, 2.1, 0x1a1d1f);
    sign('CANAL STREET AUTO', 0xe6c06a, 8.5, 0.8, -2, 4.7, 0.12, g, { back: '#2a1d16' });
    sign('BRAKES · TIRES · 24H TOW', 0x9a9484, 5, 0.32, -2, 4, 0.12, g);
    glowAt(0xffb060, 2.6, 4.6, 2.7, 0.6, g, 0.7);
    box(0.6, 0.35, 0.03, new T.MeshBasicMaterial({ color: 0x9a7436 }), 6.8, 2.3, 0.03, g);                 // light in the back room
    for (let i = 0; i < 4; i++) { const tyre = put(new T.TorusGeometry(0.27, 0.1, 8, 20), rubber, 7.3, 0.2 + i * 0.2, 0.6, g); tyre.rotation.x = Math.PI / 2; }
  });
  house('bar', g => {
    plainFront(g, 15, 9, '#2c211e', (c, e) => { for (let i = 0; i < 6; i++) window4(c, e, 24 + i * 82, 50, 40, 70, i === 3 ? '#8d6a3f' : null); });
    box(11, 3, 0.12, dark, 0, 1.6, 0.03, g);
    doorway(g, 3.6, 1.2, 2.3, 0x5a2a18);
    for (const x of [-3.4, 0]) { box(2.6, 1.5, 0.04, new T.MeshBasicMaterial({ color: 0x3a1c10 }), x, 1.75, 0.11, g); box(2.6, 0.05, 0.06, iron, x, 1.75, 0.13, g); }
    sign('THE LOCK', 0xff5a3c, 4.6, 0.9, -1.7, 3.6, 0.2, g, { outline: true, flicker: 0.86 });
    sign('BAR', 0x4aa8ff, 1.1, 0.5, -3.4, 1.8, 0.18, g, { outline: true });
    glowAt(0xff4a2c, 6, -1.7, 3.6, 0.5, g, 0.35);
    smear(0xff4a2c, 9, 5, -1.7, 4.4, g, 0.3);
  });
  house('motel', g => {
    plainFront(g, 24, 6.4, '#39372f');
    box(24, 0.12, 1.6, dark, 0, 3.1, 0.8, g);
    box(24, 0.05, 0.05, iron, 0, 4.1, 1.55, g);
    for (let i = 0; i < 7; i++) for (const y of [0, 3.16]) {
      const x = -10 + i * 3.3, up = !y && i === 5;
      box(0.95, 2.1, 0.06, std(0x4d2b27, 0.6), x, y + 1.05, 0.03, g);
      box(1.3, 1.1, 0.04, up ? new T.MeshBasicMaterial({ color: 0x8a6433 }) : darkGlass, x + 1.4, y + 1.4, 0.03, g);
      if (i % 2) glowAt(0xffc27a, 1, x, y + 2.35, 0.25, g, 0.6);
    }
    cyl(0.09, 0.09, 7, iron, -2.5, 3.5, 2.6, g, 10);
    const board = new T.Group();                             // turned to the road
    board.position.set(-2.5, 6.4, 2.6);
    board.rotation.y = Math.PI / 2;
    g.add(board);
    box(3.6, 1.9, 0.18, dark, 0, 0, 0, board);
    sign('STARLITE', 0xff6aa8, 3.4, 0.85, 0, 0.42, 0.11, board, { outline: true, flicker: 0.8 });
    sign('MOTEL', 0x55d0ff, 1.9, 0.55, 0, -0.32, 0.11, board, { outline: true });
    sign('VACANCY', 0xffb04a, 1.1, 0.24, 0, -0.76, 0.11, board);
    glowAt(0xff5a9a, 6, 0, 0, 0.5, board, 0.35);
    smear(0xff5a9a, 6, 4.5, -2.5, 4.6, g, 0.3);
  });

  // ---- Rain in the air
  const drops = 700, rainAt = new Float32Array(drops * 6), end4 = new Float32Array(drops * 2);
  for (let i = 0; i < drops; i++) {
    const x = rnd(-9, 8), y = rnd(7), z = rnd(-22, -2.6);
    rainAt.set([x, y, z, x, y, z], i * 6);
    end4[i * 2 + 1] = 1;
  }
  const rainShape = new T.BufferGeometry();
  rainShape.setAttribute('position', new T.BufferAttribute(rainAt, 3));
  rainShape.setAttribute('end4', new T.BufferAttribute(end4, 1));
  const rain = new T.LineSegments(rainShape, new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { time: { value: 0 } },
    vertexShader: `attribute float end4; uniform float time; varying float a;
      void main() { vec3 p = position; float h = fract(p.x * 7.31 + p.z * 3.17);
        p.y = mod(p.y - time * (7.0 + 2.0 * h), 7.0); 
        p.y += end4 * 0.22; p.x += end4 * 0.02;
        a = (0.07 + 0.2 * smoothstep(3.0, 0.5, p.y) * smoothstep(4.0, 1.0, abs(p.x))) * (0.5 + h);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: 'varying float a; void main() { gl_FragColor = vec4(vec3(0.75, 0.8, 0.9) * a, 1.0); }'
  }));
  rain.frustumCulled = false;
  street.add(rain);

  // Where Chapter 1 begins: the edge of the town instead of the city street. Built only when the game starts there.
  let suburb = at === 'patrol' ? buildSuburb({ T, std, put, box, cyl, picture, glowAt, smear, sign, parked, window4, FONT }) : null;
  if (suburb) street.add(suburb.view);

  // ---- The car itself. The officer sits on the left; the nose points to -z.
  const cabin = new T.Group();
  street.add(cabin);
  // Grain of moulded plastic and weave of cloth, as fine bumps.
  const grain = picture(256, 256, g => { g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 5200; i++) { g.fillStyle = `rgba(${pick(['0,0,0', '255,255,255'])},${rnd(0.1, 0.4)})`; g.beginPath(); g.arc(rnd(256), rnd(256), rnd(0.6, 2), 0, 7); g.fill(); } });
  grain.wrapS = grain.wrapT = T.RepeatWrapping;
  grain.repeat.set(7, 7);
  const rough4 = { bumpMap: grain, bumpScale: 0.0009 };
  const plastic = std(0x1d1f22, 0.62, 0, rough4), soft = std(0x25272b, 0.8, 0, rough4), black = std(0x0b0c0e, 0.55), metal = std(0x5a5f66, 0.35, 0.7), cloth = std(0x1c1e23, 0.95, 0, { bumpMap: grain, bumpScale: 0.002 }), skin = std(0x0d0e11, 0.22, 0.2);
  function outline(points, w, m, x, bevel = 0.012) {         // a shape given from the side as [z, y], w metres wide
    const g = new T.ExtrudeGeometry(new T.Shape(points.map(([z, y]) => new T.Vector2(z, y))), { depth: w - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3 });
    g.translate(0, 0, -(w - bevel * 2) / 2);
    g.rotateY(-Math.PI / 2);
    return put(g, m, x, 0, 0, cabin);
  }
  // A box with round edges.
  function pad(w, h, d, m, x, y, z, parent = cabin, r = 0.02) {
    const a = w / 2 - r, b = h / 2 - r, q = Math.min(r, a, b), shape = new T.Shape();
    shape.moveTo(-a + q, -b); shape.lineTo(a - q, -b); shape.quadraticCurveTo(a, -b, a, -b + q); shape.lineTo(a, b - q); shape.quadraticCurveTo(a, b, a - q, b);
    shape.lineTo(-a + q, b); shape.quadraticCurveTo(-a, b, -a, b - q); shape.lineTo(-a, -b + q); shape.quadraticCurveTo(-a, -b, -a + q, -b);
    const g = new T.ExtrudeGeometry(shape, { depth: Math.max(0.001, d - r * 2), bevelThickness: r, bevelSize: r, bevelSegments: 4, curveSegments: 5 });
    g.translate(0, 0, -Math.max(0.001, d - r * 2) / 2);
    return put(g, m, x, y, z, parent);
  }
  const bar = (a, b, w, d, m) => {                           // a beam from point to point
    const p = new T.Vector3(...a), q = new T.Vector3(...b), o = box(w, d, p.distanceTo(q), m, 0, 0, 0, cabin);
    o.position.copy(p).add(q).multiplyScalar(0.5);
    o.lookAt(q);
    return o;
  };
  // What a mirror on this side shows: the street behind, lamps in a row.
  const mirrors = [];                                        // they show lamps of the town: almost dark where there are none
  const behind = s => picture(256, 256, g => {
    const sky = g.createLinearGradient(0, 40, 0, 220);
    sky.addColorStop(0, '#0b0f18'); sky.addColorStop(0.5, '#141620'); sky.addColorStop(0.52, '#0d0e11'); sky.addColorStop(1, '#17181b');
    g.fillStyle = sky; g.fillRect(0, 0, 256, 256);
    const far = s < 0 ? 150 : 106;
    g.fillStyle = '#0c0b0c'; g.beginPath(); g.moveTo(s < 0 ? 0 : 256, 20); g.lineTo(far, 118); g.lineTo(far, 134); g.lineTo(s < 0 ? 0 : 256, 190); g.fill();
    g.fillStyle = '#101216'; g.fillRect(s < 0 ? 214 : 0, 0, 42, 256);                                 // the car's own side
    for (let i = 1; i < 7; i++) { const x = far + (s < 0 ? -1 : 1) * 118 / i, y = 128 - 78 / i, q = 26 / i + 3, c = g.createRadialGradient(x, y, 0, x, y, q); c.addColorStop(0, 'rgba(255,205,130,1)'); c.addColorStop(0.3, 'rgba(220,150,80,.5)'); c.addColorStop(1, 'rgba(220,150,80,0)'); g.fillStyle = c; g.fillRect(0, 0, 256, 256); }
  });
  const NOSE = -1.02, TOP = -0.34;                           // bottom and top edge of the windscreen
  const FACE = -0.635;                                       // the side of the dashboard turned to the seats; the laptop stands clear of it
  outline([[NOSE - 0.02, 0.55], [NOSE - 0.02, 0.915], [-0.86, 0.94], [-0.74, 0.94], [-0.685, 0.922], [-0.645, 0.885], [FACE, 0.85], [FACE - 0.005, 0.835], [FACE - 0.02, 0.82], [FACE - 0.02, 0.72], [-0.7, 0.62], [-0.72, 0.55]], 1.72, soft, 0, 0.012);   // dashboard
  outline([[-0.88, 0.92], [-0.85, 1.0], [-0.8, 1.027], [-0.68, 1.034], [-0.632, 1.022], [-0.628, 1.01], [-0.7, 0.985], [-0.72, 0.9]], 0.43, plastic, -0.38, 0.014);              // hood over the gauges
  for (const s of [-1, 1]) outline([[-0.8, 0.9], [-0.78, 1.0], [-0.65, 1.015], [-0.635, 0.98], [-0.64, 0.875], [-0.7, 0.87]], 0.03, plastic, -0.38 + s * 0.2, 0.008);
  pad(1.7, 0.012, 0.014, metal, 0, 0.822, FACE - 0.008, cabin, 0.004);                                                              // bright strip
  for (const x of [-0.72, 0.21, 0.4, 0.71]) {                                                                                       // air vents
    pad(0.15, 0.072, 0.03, black, x, 0.775, FACE - 0.014, cabin, 0.008);
    for (let i = 0; i < 5; i++) box(0.128, 0.0035, 0.02, plastic, x, 0.751 + i * 0.012, FACE + 0.001, cabin).rotation.x = 0.5;
    box(0.008, 0.02, 0.012, metal, x, 0.775, FACE + 0.008, cabin);
  }
  pad(0.5, 0.15, 0.03, plastic, 0.52, 0.65, -0.675, cabin, 0.012).rotation.x = -0.45;                                                  // glove box
  pad(0.09, 0.018, 0.016, metal, 0.52, 0.7, -0.645, cabin, 0.005);
  for (let i = 0; i < 38; i++) if (Math.abs(i - 18.5) > 1) box(0.026, 0.003, 0.03, black, -0.72 + i * 0.039, 0.93, -0.94, cabin).rotation.x = 0.14;   // warm air for the glass
  const badge = (text, x, y, w) => { const b = put(new T.PlaneGeometry(w, w * 0.22), new T.MeshBasicMaterial({ transparent: true, map: picture(256, 56, g => { g.fillStyle = '#7d858c'; g.font = `600 34px ${FONT}`; g.textAlign = 'center'; g.fillText(text, 128, 40); }) }), x, y, FACE + 0.001, cabin); return b; };
  badge('AIRBAG', 0.62, 0.845, 0.07).rotation.x = -0.5;
  outline([[NOSE - 0.03, 0.915], [-1.9, 0.86], [-2.25, 0.76], [-2.3, 0.5], [NOSE - 0.03, 0.5]], 1.66, skin, 0, 0.04);              // bonnet
  for (const x of [-0.45, 0.45]) bar([x, 0.93, NOSE - 0.1], [x * 0.9, 0.865, -1.9], 0.05, 0.02, skin);
  for (const s of [-1, 1]) {
    bar([s * 0.8, 0.92, NOSE], [s * 0.63, 1.43, TOP], 0.07, 0.05, plastic);
    bar([s * 0.63, 1.43, TOP], [s * 0.63, 1.44, 0.9], 0.08, 0.05, plastic);
    bar([s * 0.79, 0.95, 0.22], [s * 0.64, 1.43, 0.22], 0.05, 0.12, plastic);
    // Door: a sill, a padded panel, the armrest with its switches, handle, speaker, pocket
    box(0.09, 0.62, 2, plastic, s * 0.86, 0.6, -0.05, cabin);
    pad(0.075, 0.05, 1.32, soft, s * 0.815, 0.915, -0.32, cabin, 0.018);
    pad(0.04, 0.22, 0.86, cloth, s * 0.805, 0.77, -0.12, cabin, 0.018);
    pad(0.1, 0.055, 0.56, soft, s * 0.765, 0.7, -0.06, cabin, 0.022);
    pad(0.07, 0.016, 0.17, black, s * 0.765, 0.732, -0.2, cabin, 0.006);
    for (let i = 0; i < 4; i++) box(0.018, 0.012, 0.028, metal, s * 0.765 + (i % 2 ? 0.014 : -0.014), 0.744, -0.24 + Math.floor(i / 2) * 0.05, cabin).rotation.x = 0.15;
    pad(0.02, 0.06, 0.15, black, s * 0.782, 0.835, -0.42, cabin, 0.009);
    pad(0.016, 0.022, 0.11, metal, s * 0.77, 0.838, -0.42, cabin, 0.007);
    const grille = put(new T.CylinderGeometry(0.085, 0.085, 0.012, 36), black, s * 0.813, 0.56, -0.5, cabin);
    grille.rotation.z = Math.PI / 2;
    for (let q = 1; q < 5; q++) { const ring4 = put(new T.TorusGeometry(q * 0.018, 0.0022, 6, 32), plastic, s * 0.806, 0.56, -0.5, cabin); ring4.rotation.y = Math.PI / 2; }
    pad(0.05, 0.13, 0.6, plastic, s * 0.8, 0.42, -0.05, cabin, 0.015);
    // Mirror outside
    const out = new T.Group();
    out.position.set(s * 1.0, 0.985, -0.79);
    out.rotation.y = s * -0.2 + (s < 0 ? 0.16 : -0.3);
    cabin.add(out);
    const shell = put(new T.SphereGeometry(0.1, 28, 18), skin, 0, 0, -0.012, out);
    shell.scale.set(1.12, 0.72, 0.6);
    const face4 = put(new T.CircleGeometry(0.09, 36), new T.MeshBasicMaterial({ map: behind(s) }), 0, 0, 0.0515, out);
    face4.scale.set(1.06, 0.66, 1);
    mirrors.push(face4);
    put(new T.TorusGeometry(0.0915, 0.006, 8, 40), black, 0, 0, 0.048, out).scale.set(1.06, 0.68, 1);
    bar([s * 0.8, 0.94, -0.83], [s * 0.94, 0.965, -0.8], 0.05, 0.028, skin);
  }
  box(1.34, 0.03, 1.4, cloth, 0, 1.465, 0.33, cabin);                                                                               // roof
  box(1.28, 0.05, 0.05, plastic, 0, 1.44, TOP, cabin);
  for (const x of [-0.34, 0.34]) box(0.5, 0.016, 0.15, soft, x, 1.42, TOP + 0.1, cabin).rotation.x = 0.12;                              // visors
  bar([0, 1.43, TOP - 0.02], [0, 1.375, TOP - 0.06], 0.015, 0.015, black);
  box(0.25, 0.065, 0.025, black, 0, 1.36, TOP - 0.06, cabin).rotation.set(0.1, -0.25, 0);
  const inMirror = put(new T.PlaneGeometry(0.235, 0.052), new T.MeshBasicMaterial({ map: picture(256, 56, g => {
    g.fillStyle = '#07090d'; g.fillRect(0, 0, 256, 56);
    for (const [x, y, r, c] of [[60, 20, 9, '200,130,60'], [96, 24, 6, '200,130,60'], [122, 26, 4, '180,120,60'], [190, 18, 10, '200,130,60'], [160, 25, 5, '200,130,60']]) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},.8)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(0, 0, 256, 56); }
    g.fillStyle = '#030405'; for (let x = 0; x < 256; x += 9) g.fillRect(x, 0, 2, 56);                                                // the cage behind the seats
  }) }), 0, 1.36, TOP - 0.045, cabin);
  inMirror.rotation.set(0.1, -0.25, 0);
  mirrors.push(inMirror);
  box(0.07, 0.05, 0.06, black, 0.2, 1.39, TOP - 0.08, cabin);                                                                        // the car's own camera
  put(new T.CircleGeometry(0.003, 8), new T.MeshBasicMaterial({ color: 0xff3020 }), 0.215, 1.39, TOP - 0.049, cabin);

  // Seats, tunnel, and the cage between the officer and whoever sits in the back
  for (const x of [-0.38, 0.4]) {
    pad(0.5, 0.15, 0.52, cloth, x, 0.47, 0.0, cabin, 0.045);
    for (const s of [-1, 1]) { pad(0.09, 0.17, 0.5, cloth, x + s * 0.215, 0.485, 0.0, cabin, 0.04); const w = pad(0.09, 0.56, 0.15, cloth, x + s * 0.205, 0.82, 0.33, cabin, 0.04); w.rotation.x = 0.2; }
    pad(0.46, 0.62, 0.13, cloth, x, 0.82, 0.36, cabin, 0.045).rotation.x = 0.2;
    pad(0.26, 0.17, 0.09, cloth, x, 1.2, 0.42, cabin, 0.035);
    for (const s of [-1, 1]) cyl(0.006, 0.006, 0.1, metal, x + s * 0.06, 1.1, 0.41, cabin, 8);
  }
  box(1.5, 1, 0.02, std(0x101114, 0.6, 0.4), 0, 0.95, 0.56, cabin);
  pad(0.25, 0.3, 1.1, plastic, 0.02, 0.5, -0.12, cabin, 0.025);
  pad(0.2, 0.07, 0.34, soft, 0.02, 0.67, 0.2, cabin, 0.025);                                                                          // arm rest between the seats
  for (const x of [-0.05, 0.07]) { put(new T.TorusGeometry(0.044, 0.005, 8, 32), metal, x, 0.652, -0.12, cabin).rotation.x = Math.PI / 2; const hole = put(new T.CircleGeometry(0.043, 32), std(0x040405, 1), x, 0.6515, -0.12, cabin); hole.rotation.x = -Math.PI / 2; }
  box(1.6, 0.02, 1.6, cloth, 0, 0.3, -0.2, cabin);

  // Gauges
  const dials = document.createElement('canvas');
  dials.width = 512;
  dials.height = 200;
  const dialPicture = new T.CanvasTexture(dials);
  const cluster = put(new T.PlaneGeometry(0.335, 0.125), new T.MeshBasicMaterial({ map: dialPicture }), -0.38, 0.95, -0.672, cabin);
  cluster.rotation.x = -0.35;
  let shownSpeed = -1;
  function drawDials(mph) {
    if (Math.abs(mph - shownSpeed) < 0.5) return;
    shownSpeed = mph;
    const g = dials.getContext('2d');
    g.fillStyle = '#050607';
    g.fillRect(0, 0, 512, 200);
    for (const [x, max, value, name] of [[140, 120, mph, 'MPH'], [372, 7, 0.8 + mph / 22, 'x1000']]) {
      g.strokeStyle = '#6f8da8';
      g.fillStyle = '#9fb6c8';
      g.font = `400 15px ${FONT}`;
      g.textAlign = 'center';
      const turn = v => Math.PI * (0.78 + 1.44 * v / max);
      for (let i = 0; i <= 14; i++) { const a = turn(max * i / 14); g.lineWidth = i % 2 ? 2 : 3; g.beginPath(); g.moveTo(x + Math.cos(a) * 80, 104 + Math.sin(a) * 80); g.lineTo(x + Math.cos(a) * 70, 104 + Math.sin(a) * 70); g.stroke(); if (!(i % 2)) g.fillText(Math.round(max * i / 14), x + Math.cos(a) * 56, 109 + Math.sin(a) * 56); }
      g.fillText(name, x, 150);
      const a = turn(value);
      g.strokeStyle = '#e8503a';
      g.lineWidth = 4;
      g.beginPath(); g.moveTo(x, 104); g.lineTo(x + Math.cos(a) * 72, 104 + Math.sin(a) * 72); g.stroke();
      g.beginPath(); g.arc(x, 104, 9, 0, 7); g.fillStyle = '#22262a'; g.fill();
    }
    g.fillStyle = '#4fae5a';
    g.fillRect(250, 30, 12, 8);
    dialPicture.needsUpdate = true;
  }

  // Steering wheel
  const wheel = new T.Group(), column = new T.Group();
  column.position.set(-0.38, 0.79, -0.43);
  column.rotation.x = -0.42;
  column.add(wheel);
  cabin.add(column);
  const RIM = 0.182;
  put(new T.TorusGeometry(RIM, 0.0155, 16, 72), black, 0, 0, 0, wheel);
  for (const a of [0.35, 0.95, Math.PI - 0.35, Math.PI - 0.95]) { const seam = put(new T.TorusGeometry(0.0159, 0.0009, 6, 24), plastic, Math.cos(a) * RIM, Math.sin(a) * RIM, 0, wheel); seam.rotation.set(Math.PI / 2, a, 0); }
  const hub = new T.Shape();                                 // the pad over the airbag
  hub.moveTo(-0.075, 0.042); hub.quadraticCurveTo(0, 0.062, 0.075, 0.042); hub.quadraticCurveTo(0.082, 0, 0.05, -0.045); hub.quadraticCurveTo(0, -0.066, -0.05, -0.045); hub.quadraticCurveTo(-0.082, 0, -0.075, 0.042);
  put(new T.ExtrudeGeometry(hub, { depth: 0.014, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 5, curveSegments: 16 }), soft, 0, -0.004, -0.016, wheel);
  for (const [a, w] of [[0.06, 0.036], [Math.PI - 0.06, 0.036], [-Math.PI / 2 - 0.32, 0.024], [-Math.PI / 2 + 0.32, 0.024]]) { const o = pad(0.115, w, 0.018, plastic, Math.cos(a) * 0.125, Math.sin(a) * 0.125, -0.008, wheel, 0.006); o.rotation.z = a; }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) pad(0.013, 0.01, 0.006, black, s * (0.098 + i * 0.016), 0.007, 0.004, wheel, 0.0025);
  put(new T.CircleGeometry(0.014, 6), metal, 0, 0.004, 0.0115, wheel);
  pad(0.1, 0.085, 0.24, plastic, 0, -0.005, -0.15, column, 0.02);
  for (const s of [-1, 1]) { const l = cyl(0.006, 0.008, 0.16, black, s * 0.11, 0.016, -0.06, column, 10); l.rotation.z = s * -1.35; pad(0.03, 0.02, 0.014, plastic, s * 0.185, 0.034, -0.06, column, 0.006); }
  // Gloved hands at ten and two: palms on the outside of the rim, fingers round behind it, thumbs along it.
  // Seen from the rim: x out of the wheel, y away from the officer, z up along the rim. The left hand is the mirror image.
  const limbs = [];
  // Cloth round a line of points [x, y, z, radius, radius across if other], with folds.
  function limb(points, material, fold = 0.003, folds = 9) {
    const line = new T.CatmullRomCurve3(points.map(p => new T.Vector3(p[0], p[1], p[2]))), rings = 64, sides = 36, pos = [], uv = [], index = [];
    const thick4 = (t, k) => { const x = t * (points.length - 1), i = Math.min(points.length - 2, Math.floor(x)), f = x - i, e = f * f * (3 - 2 * f), r = p => p[k] || p[3]; return r(points[i]) + (r(points[i + 1]) - r(points[i])) * e; };
    for (let i = 0; i <= rings; i++) {
      const t = i / rings, c = line.getPoint(t), way = line.getTangent(t), x = new T.Vector3(1, 0, 0).addScaledVector(way, -way.x).normalize(), z = new T.Vector3().crossVectors(x, way);
      for (let j = 0; j <= sides; j++) {
        const a = j / sides * Math.PI * 2, f = fold * (Math.sin(t * folds * 6.3 + Math.sin(a * 2 + t * 8) * 1.6) * 0.6 + Math.sin(a * 3 - t * folds * 2.7) * 0.4);
        const p = c.clone().addScaledVector(x, Math.cos(a) * (thick4(t, 4) + f)).addScaledVector(z, Math.sin(a) * (thick4(t, 3) + f));
        pos.push(p.x, p.y, p.z);
        uv.push(j / sides * 2, t * 1.5);
        if (i < rings && j < sides) { const o = i * (sides + 1) + j; index.push(o, o + sides + 1, o + 1, o + 1, o + sides + 1, o + sides + 2); }
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(index);
    g.computeVertexNormals();
    return put(g, material, 0, 0, 0, cabin);
  }
  for (const s of [-1, 1]) {
    const at4 = new T.Group(), hold = new T.Group(), side = v => [v[0] * s, v[1], v[2]], bulk = 1.04, forearm = 0.014, thick = (0.0495 + forearm) * bulk + 0.0055;
    at4.rotation.z = s * 0.5;
    hold.position.set(s * RIM, 0, 0);
    hold.rotation.x = -Math.PI / 2;
    at4.add(hold);
    wheel.add(at4);
    column.updateMatrixWorld(true);
    const elbow = hold.worldToLocal(new T.Vector3(-0.38 + s * 0.28, 0.69, -0.09));
    const hand = makeHand(s < 0 ? 'L' : 'R', {
      solid: p => Math.hypot(p.x, p.y) - 0.0165, knuckle: side([0.0295, 0.008, 0.004]), fingers: side([-0.05, 1, 0.3]), across: [0, -0.3, 1],
      thumb: [[-0.6, 0.45, 0.65], [-0.45, 0.45, 0.75], [-0.2, 0.35, 0.9]].map(side), elbow: elbow.toArray(), bulk, forearm
    }), sleeve = hand.children[hand.children.length - 1].material;
    hold.add(hand);
    limbs.push({ hold, elbow, shoulder: new T.Vector3(-0.38 + s * 0.195, 0.925, 0.2), upper: limb([[0, -0.5, 0, thick], [0, -0.2, 0, thick * 1.08], [0, 0.2, 0, thick * 1.18], [0, 0.5, 0, thick * 1.12]], sleeve, 0.003), ball: put(new T.SphereGeometry(thick, 24, 16), sleeve, 0, 0, 0, cabin) });
  }
  // The officer's own body, seen when looking down: shirt, belt, trousers, boots, and the seat belt over it all.
  {
    const X = -0.38, shirt = limbs[0].ball.material, trousers = shirt.clone(), web = std(0x15161a, 0.7), leather = std(0x0c0c0e, 0.65);
    trousers.color.setHex(0x1b2238);
    for (const l of limbs) put(new T.SphereGeometry(0.079, 24, 16), shirt, l.shoulder.x, l.shoulder.y - 0.006, l.shoulder.z, cabin);      // shoulders
    // [height, how far back, half the depth, half the width]
    const trunk = [[0.56, 0.19, 0.125, 0.18], [0.65, 0.18, 0.13, 0.178], [0.76, 0.17, 0.132, 0.176], [0.87, 0.172, 0.13, 0.192], [0.95, 0.19, 0.11, 0.19], [1.0, 0.205, 0.075, 0.12], [1.04, 0.21, 0.055, 0.062]];
    limb(trunk.map(([y, z, d, w]) => [X, y, z, d, w]), shirt, 0.0035, 5);
    const at = y => { let i = 0; while (i < trunk.length - 2 && trunk[i + 1][0] < y) i++; const f = (y - trunk[i][0]) / (trunk[i + 1][0] - trunk[i][0]); return trunk[i].map((v, k) => v + (trunk[i + 1][k] - v) * f); };
    const front = (x, y, out = 0) => { const [, z, d, w] = at(y); return new T.Vector3(X + x, y, z - (d + out) * Math.sqrt(Math.max(0, 1 - (x / w) ** 2))); };
    limb([[X, 0.615, 0.185, 0.137, 0.188], [X, 0.63, 0.184, 0.139, 0.19], [X, 0.655, 0.18, 0.139, 0.19]], leather, 0);          // duty belt
    pad(0.05, 0.036, 0.008, metal, X, 0.637, 0.041, cabin, 0.003);
    for (const [x, w] of [[-0.125, 0.05], [0.11, 0.04]]) { const p = front(x, 0.635, 0.012), pouch = pad(w, 0.075, 0.032, leather, p.x, p.y, p.z, cabin, 0.007); pouch.rotation.y = x * 4; }
    const strip = (points, w, material, thick = 0.002) => { for (let i = 1; i < points.length; i++) { const a = points[i - 1], b = points[i], m = box(w, a.distanceTo(b) * 1.06, thick, material, 0, 0, 0, cabin); m.position.addVectors(a, b).multiplyScalar(0.5); const up = b.clone().sub(a).normalize(), out = new T.Vector3((m.position.x - X) * 0.9, 0, -0.12), side = new T.Vector3().crossVectors(up, out).normalize(); m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(side, up, new T.Vector3().crossVectors(side, up))); } };
    const run4 = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
    strip(run4(10, t => front(0, 0.665 + t * 0.29, 0.003)), 0.03, shirt, 0.003);                                                       // button strip
    for (let i = 0; i < 4; i++) { const p = front(0, 0.71 + i * 0.07, 0.0055), b = cyl(0.005, 0.005, 0.002, black, p.x, p.y, p.z, cabin, 12); b.rotation.x = Math.PI / 2; }
    for (const s of [-1, 1]) { const p = front(s * 0.09, 0.87, 0.004), flap = pad(0.075, 0.03, 0.006, shirt, p.x, p.y, p.z, cabin, 0.002); flap.rotation.y = s * -0.42; }
    const pin = front(-0.09, 0.915, 0.008), badge = put(new T.CylinderGeometry(0.02, 0.014, 0.004, 6), std(0xb9a25c, 0.35, 0.8), pin.x, pin.y, pin.z, cabin);
    badge.rotation.set(Math.PI / 2, 0, 0.42);
    strip(run4(16, t => front(-0.15 + t * 0.29, 0.96 - t * 0.27, 0.011)), 0.046, web);                                                   // seat belt over the chest
    strip(run4(12, t => front(-0.165 + t * 0.33, 0.6 + Math.abs(t - 0.5) * 0.02, 0.02)), 0.046, web);                                    // and over the lap
    for (const s of [-1, 1]) {
      limb([[X + s * 0.09, 0.625, 0.2, 0.088, 0.095], [X + s * 0.105, 0.625, 0.04, 0.086, 0.09], [X + s * 0.135, 0.605, -0.16, 0.076, 0.08], [X + s * 0.155, 0.575, -0.33, 0.066, 0.068], [X + s * 0.155, 0.5, -0.43, 0.06, 0.062], [X + s * 0.145, 0.4, -0.54, 0.055], [X + s * 0.14, 0.345, -0.6, 0.05]], trousers, 0.0045, 7);
      pad(0.09, 0.085, 0.26, leather, X + s * 0.14, 0.36, -0.68, cabin, 0.035).rotation.x = 0.3;
    }
  }
  // The elbow goes with the wheel, the shoulder stays: the upper arm is laid between them.
  const bend = new T.Vector3(), reach4 = new T.Vector3(), UPWARD = new T.Vector3(0, 1, 0);
  function moveArms() {
    for (const l of limbs) {
      bend.copy(l.elbow);
      for (let o = l.hold; o !== cabin; o = o.parent) { o.updateMatrix(); bend.applyMatrix4(o.matrix); }
      reach4.copy(l.shoulder).sub(bend);
      l.ball.position.copy(bend);
      l.upper.position.copy(bend).addScaledVector(reach4, 0.5);
      l.upper.scale.y = reach4.length();
      l.upper.quaternion.setFromUnitVectors(UPWARD, reach4.normalize());
    }
  }
  moveArms();

  // Radio and its handset, siren box, a paper cup, the clipboard on the other seat
  pad(0.25, 0.19, 0.1, black, 0.02, 0.73, -0.635, cabin, 0.012);
  put(new T.PlaneGeometry(0.19, 0.035), new T.MeshBasicMaterial({ map: picture(256, 48, g => { g.fillStyle = '#0a1410'; g.fillRect(0, 0, 256, 48); g.fillStyle = '#6fce8a'; g.font = `400 26px ${FONT}`; g.fillText('CH 4  DISPATCH   ▂▄▆', 10, 33); }) }), 0.02, 0.795, -0.5835, cabin);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) box(0.028, 0.016, 0.008, plastic, -0.058 + i * 0.039, 0.755 - j * 0.03, -0.583, cabin);
  for (let i = 0; i < 3; i++) put(new T.CircleGeometry(0.0025, 8), new T.MeshBasicMaterial({ color: [0x4a8cff, 0xff4030, 0x50d070][i] }), -0.058 + i * 0.039, 0.7, -0.5835, cabin);
  const mike = pad(0.045, 0.072, 0.03, plastic, -0.135, 0.71, -0.6, cabin, 0.01);
  mike.rotation.z = 0.15;
  const coil = [];
  for (let i = 0; i <= 150; i++) { const t = i / 150, a = i * 0.75; coil.push(new T.Vector3(-0.135 + 0.13 * t + Math.cos(a) * 0.007, 0.67 - Math.sin(t * Math.PI) * 0.13 - 0.03 * t, -0.575 + Math.sin(a) * 0.007)); }
  put(new T.TubeGeometry(new T.CatmullRomCurve3(coil), 300, 0.002, 5), black, 0, 0, 0, cabin);
  cyl(0.037, 0.028, 0.1, std(0xb8ad96, 0.8), -0.05, 0.69, -0.12, cabin);
  cyl(0.039, 0.039, 0.01, std(0x2a221d, 0.5), -0.05, 0.744, -0.12, cabin);
  const papers = new T.Group();
  papers.position.set(0.42, 0.555, -0.02);
  papers.rotation.y = 0.35;
  cabin.add(papers);
  box(0.23, 0.006, 0.32, std(0x5b4630, 0.8), 0, 0, 0, papers);
  const sheet = put(new T.PlaneGeometry(0.21, 0.28), std(0xffffff, 0.9, 0, { map: picture(256, 340, g => { g.fillStyle = '#b9b6aa'; g.fillRect(0, 0, 256, 340); g.fillStyle = '#33363a'; g.font = `600 20px ${FONT}`; g.fillText('INCIDENT REPORT', 14, 30); g.strokeStyle = '#77746a'; for (let y = 52; y < 330; y += 19) { g.beginPath(); g.moveTo(14, y); g.lineTo(242, y); g.stroke(); } g.strokeStyle = '#27324f'; for (let y = 48; y < 130; y += 19) { g.beginPath(); g.moveTo(18, y); for (let x = 18; x < rnd(120, 235); x += 5) g.lineTo(x, y - rnd(9)); g.stroke(); } }) }), 0, 0.005, 0.01, papers);
  sheet.rotation.x = -Math.PI / 2;
  box(0.09, 0.012, 0.02, metal, 0, 0.008, -0.145, papers);

  // ---- Laptop on its stand, turned to the officer
  const W = 1024, H = 640;
  const stand = new T.Group();
  stand.position.set(0.13, 0.865, -0.375);
  stand.rotation.y = -0.55;
  cabin.add(stand);
  cyl(0.016, 0.016, 0.3, metal, 0, -0.17, 0, stand);
  cyl(0.03, 0.034, 0.03, black, 0, -0.045, 0, stand);
  pad(0.24, 0.014, 0.17, metal, 0, -0.022, 0.02, stand, 0.004);                                                                       // tray
  pad(0.335, 0.026, 0.235, black, 0, -0.003, 0.02, stand, 0.007);
  const keysPicture = picture(512, 300, g => { g.fillStyle = '#0c0d0f'; g.fillRect(0, 0, 512, 300); for (let r = 0; r < 5; r++) for (let i = 0; i < 14; i++) { g.fillStyle = '#25282c'; g.fillRect(12 + i * 35, 12 + r * 34, 31, 29); g.fillStyle = '#8a9aa8'; g.font = '12px Arial'; g.fillText(String.fromCharCode(65 + (r * 14 + i) % 26), 22 + i * 35, 32 + r * 34); } g.fillStyle = '#1a1c1f'; g.fillRect(180, 200, 150, 86); });
  put(new T.PlaneGeometry(0.31, 0.2), std(0xffffff, 0.6, 0, { map: keysPicture }), 0, 0.0105, 0.025, stand).rotation.x = -Math.PI / 2;
  const lid = new T.Group();
  lid.position.set(0, 0.012, -0.095);
  lid.rotation.x = -0.24;
  stand.add(lid);
  pad(0.335, 0.226, 0.014, black, 0, 0.111, -0.0075, lid, 0.006);
  for (const x of [-0.11, 0.11]) cyl(0.007, 0.007, 0.05, plastic, x, 0.001, -0.002, lid, 12).rotation.z = Math.PI / 2;
  const page4 = put(new T.PlaneGeometry(0.31, 0.31 * H / W), new T.MeshBasicMaterial({ color: 0xb4b4b4 }), 0, 0.111, 0.0005, lid);
  laptop.attach(page4);
  let carOnMap = [...COUNTY.places[at]], setOut = 0;       // setOut: what the clock showed when the drive began
  // ---- Rain on the glass. Drops gather where the wipers have not just passed.
  const wipe = { period: 5, sweep: 1.5, angle: 1.75 }, arms = [[-0.62, 0.62], [0.06, 0.6]];       // arms: where they turn, how long they are
  const wet = [];
  function glass(corners, wipers) {
    const g = new T.BufferGeometry(), [a, b, c, d] = corners;                                      // bottom left, bottom right, top right, top left
    const tall = new T.Vector3(...d).distanceTo(new T.Vector3(...a)), wide = new T.Vector3(...b).distanceTo(new T.Vector3(...a));
    const wideTop = new T.Vector3(...c).distanceTo(new T.Vector3(...d));
    g.setAttribute('position', new T.BufferAttribute(new Float32Array([a, b, c, a, c, d].flat()), 3));
    g.setAttribute('uv', new T.BufferAttribute(new Float32Array([-wide / 2, 0, wide / 2, 0, wideTop / 2, tall, -wide / 2, 0, wideTop / 2, tall, -wideTop / 2, tall]), 2));
    const m = new T.ShaderMaterial({
      transparent: true, depthWrite: false, side: T.DoubleSide,
      uniforms: { time: { value: 0 }, phase: { value: 0 }, period: { value: 5 }, shine: { value: 1 } },
      vertexShader: 'varying vec2 at; void main() { at = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float time, phase, period, shine; varying vec2 at;
        vec3 rnd(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yxz + 33.33); return fract((q.xxy + q.yzz) * q.zyx); }
        float since(vec2 pivot, float reach) {                      // seconds since this arm went over the point
          vec2 d = at - pivot; float far = length(d), a = atan(d.y, -d.x), full = ${wipe.angle.toFixed(2)}, long4 = ${wipe.sweep.toFixed(2)};
          a = 3.14159 - a - 0.06;
          if (far > reach || far < 0.12 || a > full || a < 0.0) return 99.0;
          float one = a / full * long4 * 0.5, two = long4 - one;
          return phase < one ? phase + period - two : phase < two ? phase - one : phase - two;
        }
        void main() {
          float age = 99.0;
          ${wipers ? arms.map(([x, r]) => `age = min(age, since(vec2(${x.toFixed(2)}, 0.0), ${r.toFixed(2)}));`).join('\n') : ''}
          float light = 0.0, body4 = 0.0, r9 = 1.0;
          for (int k = 0; k < 3; k++) {
            float size = k == 0 ? 0.041 : k == 1 ? 0.023 : 0.013;
            vec2 p = mat2(0.8, 0.6, -0.6, 0.8) * at / size; p.x += 0.37 * sin(p.y * 1.7 + float(k));      // each layer askew, so no rows show
            vec2 cell = floor(p); vec3 r = rnd(cell + float(k) * 57.0); vec3 r2 = rnd(cell * 1.7 + 31.0);
            float born = r.z * (k == 0 ? 14.0 : 7.0) + 0.15, there = smoothstep(born, born + 0.3, age);
            there *= step(k == 0 ? 0.6 : 0.5, r2.x);
            vec2 q = p - cell - 0.2 - 0.6 * r.xy;
            float radius = 0.05 + 0.15 * r2.y * r2.y, inside = smoothstep(radius, radius * 0.6, length(q)) * there;
            body4 = max(body4, inside);
            if (inside > 0.0) r9 = r2.z;
            light = max(light, inside * smoothstep(radius * 0.8, 0.0, length(q - vec2(-0.3, -0.35) * radius)));   // a drop shows the street upside down
          }
          float film = 0.018 * smoothstep(0.5, 6.0, age);
          gl_FragColor = vec4(vec3(0.42, 0.38, 0.33) * light * (0.35 + 0.65 * r9) * shine + vec3(0.012, 0.014, 0.018) * body4, max(body4 * (0.25 + 0.4 * light), film));
        }`
    });
    const mesh = put(g, m, 0, 0, 0, cabin);
    mesh.renderOrder = 5;
    wet.push(m);
    return mesh;
  }
  glass([[-0.78, 0.94, NOSE], [0.78, 0.94, NOSE], [0.62, 1.43, TOP], [-0.62, 1.43, TOP]], true);
  for (const s of [-1, 1]) glass([[s * 0.8, 0.93, 0.2], [s * 0.8, 0.93, -0.98], [s * 0.64, 1.42, -0.32], [s * 0.64, 1.42, 0.2]], false);
  const pane = new T.Group();                                // lies in the windscreen: x across, y up along the glass
  pane.position.set(0, 0.94, NOSE);
  pane.rotation.x = Math.PI / 2 - Math.atan2(1.43 - 0.94, TOP - NOSE);
  cabin.add(pane);
  const wipers = arms.map(([x, r]) => {
    const arm = new T.Group();
    arm.position.set(x, 0, -0.012);
    pane.add(arm);
    box(r, 0.009, 0.006, black, r / 2, 0, 0, arm);
    box(r * 0.82, 0.005, 0.014, rubber, r * 0.57, -0.006, 0.002, arm);
    return arm;
  });

  // ---- Light. The lamp that is being passed shines in from above; its shadows run through the car.
  const sky = new T.HemisphereLight(0x465470, 0x1c1814, 0.5);
  street.add(sky);
  const lampLight = new T.SpotLight(0xffb464, 0, 26, 0.75, 0.7, 1);
  lampLight.castShadow = true;
  lampLight.shadow.mapSize.set(1024, 1024);
  lampLight.shadow.camera.near = 2;
  lampLight.shadow.bias = -0.0006;
  lampLight.shadow.normalBias = 0.01;
  lampLight.target.position.set(0, 0.8, -0.5);
  const beams = new T.SpotLight(0xe8eeff, 1.5, 45, 0.62, 0.85, 1.1);
  beams.position.set(0, 0.95, -2.5);
  beams.target.position.set(0.3, -0.4, -16);
  const pageLight = new T.PointLight(0x7fa6d8, 0.32, 1.3, 1.6);
  pageLight.position.set(-0.02, 1.0, -0.3);
  const beacon = new T.PointLight(0x2f62ff, 0, 34, 1.2);
  beacon.position.set(0.5, 3.6, -7);
  street.add(lampLight);
  street.add(beacon);                                       // not in `town`: with one light less every material would be made anew
  cabin.add(lampLight.target, beams, beams.target, pageLight);
  cabin.traverse(o => { if (o.isMesh && !o.material.isShaderMaterial && !o.material.transparent) o.castShadow = o.receiveShadow = true; });
  page4.castShadow = false;

  // ---- What happens
  let active = START === 'car', mode = 'seat', leaning = 0, yaw = -0.12, pitch = -0.08;
  let wipeTime = 0, lampZ = 0;
  const KERB = 3.2, leads = new Set(['4C', 'precinct', 'road', 'county6']);     // KERB: how far to the right it parks
  const caption = Object.assign(document.createElement('div'), { id: 'where' }), curtain = Object.assign(document.createElement('div'), { id: 'curtain' });
  document.body.append(caption, curtain);
  let captionFor = 0, busy = false;
  function tell(big, small, seconds = 5) {
    caption.replaceChildren(Object.assign(document.createElement('b'), { textContent: big }), small);
    captionFor = seconds;
  }
  function blackout(then) {                                  // the picture goes dark, something changes, perhaps after a wait, it comes back
    if (busy) return;
    busy = true;
    curtain.classList.add('on');
    setTimeout(async () => {
      try { await then(); } catch (e) { console.error(e); tell('This place did not load', e.message, 8); }
      setTimeout(() => { curtain.classList.remove('on'); busy = false; }, 250);
    }, 550);
  }
  const hear = (name, options) => { if (sound && sound.play) sound.play(name, options); };
  function stopKeys() { for (const k in keys) keys[k] = false; aiming = false; }

  const who = { name: 'car', screen: page4, leave: 'SIT BACK', close() { mode = 'seat'; }, go(place) { if (place !== at) drive(place); } };
  // The game begins here: close to the laptop, as at the desk. Once the officer has signed in, back into the seat.
  let opening = 0;
  function begin() {
    mode = 'laptop';
    leaning = 1;
    opening = 1.8;
    laptop.show(who, 0);
  }
  function settleIn(dt) {
    if (opening <= 0 || !laptop.signed || (opening -= dt) > 0) return;
    if (mode !== 'laptop' || laptop.tab !== 0) return;       // already busy with it
    laptop.hide();
    mode = 'seat';
  }
  const locked = place => !story.may.drive(place);          // the story does not let the officer go there now
  function drive(place) {
    if (busy || locked(place)) return;
    laptop.pick(place);
    laptop.show(who, 1);
    blackout(async () => {
      laptop.hide();
      mode = 'drive';
      from = at;
      to = place;
      setOut = running();
      travel.begin(from, to, PLACES[to].name);
      home.sit(false);
      stopKeys();
      setTimeout(load, 900);                                 // when the map can be seen: building a place takes a moment
    });
  }
  // The clock follows the unit on the map: a drive takes exactly the minutes the laptop has promised, the seconds of watching it included.
  const onClock = share => passTime(COUNTY.minutes(from, to) * share - (running() - setOut) / 60000);
  async function load() {
    try {
      if (PLACES[to].built) { await home.enter(to); home.sit(!!home.parked); await kindle([scene, camera], [near, camera, 1]); if (home.place.fresh) warmPlace(); }
      travel.ready = true;
    } catch (e) {
      console.error(e);
      tell('This place did not load', e.message, 8);
      blackout(() => { travel.end(); to = from = null; mode = 'seat'; });
    }
  }
  function arrive() {
    blackout(() => {
      onClock(1);
      travel.end();
      at = to;
      to = from = null;
      sitDown();
      carOnMap = [...COUNTY.places[at]];
      tell(PLACES[at].name, PLACES[at].built ? PLACES[at].address : 'You can only look at it from outside: this place is still being made.', PLACES[at].built ? 5 : 9);
    });
  }
  // Is the car parked in the place itself, so that this is what the windows show?
  const outside = () => mode !== 'drive' && home.at === at && home.parked;
  function sitDown() {
    mode = 'seat';
    yaw = -0.12;
    pitch = -0.08;
    if (home.at === at) home.sit(!!home.parked);
    if (outside()) body.set(home.parked.x, 0, home.parked.z);
    lens.uniforms.exposure.value = outside() ? 3 : 2;
  }
  function getOut() {
    hear('car_open', { volume: 0.7, room: false });
    blackout(async () => {
      home.sit(false);
      await home.arriveAt(at);
      hear('car_shut', { volume: 0.7, room: false });
      active = false;
      lens.uniforms.reading.value = 0;
      stopKeys();
      talk.forgetShots();
      prompt.classList.remove('on');
      if (at === '4C') beenIn4C = true;
    });
  }
  function getIn() {
    if (home.at !== at) { at = home.at; carOnMap = [...COUNTY.places[at]]; }      // the game began somewhere else: ?start=
    blackout(() => {
      hear('car_open', { volume: 0.7, room: false });
      hear('car_shut', { volume: 0.7, room: false, delay: 0.9 });
      stopKeys();
      active = true;
      sitDown();
      pace.ceiling = 1;                                      // the car is lighter to draw than the building: full sharpness again
      pace.set(1);
    });
  }
  const toPage = new T.Vector3(), looking = new T.Vector3();
  function atPage() {
    page4.getWorldPosition(toPage).sub(eye.position).normalize();
    return eye.getWorldDirection(looking).dot(toPage) > 0.86;
  }
  const canLeave = () => PLACES[at].built && story.may.leave;
  function use() {
    if (busy) return;
    if (mode === 'drive') travel.skip();
    else if (canLeave() && !atPage()) getOut();
    else { mode = 'laptop'; laptop.show(who, CHAPTER.old ? 1 : 0); }
  }

  // In the car the keys and the mouse belong to it, so this listens before everybody else (but after the notebook and the laptop).
  addEventListener('keydown', e => {
    if (!active || talk.reading || /^(KeyN|Escape|F\d+)$/.test(e.code)) return;
    e.stopImmediatePropagation();
    if (/^(Arrow|Space|Tab)/.test(e.code)) e.preventDefault();
    if (e.repeat) return;
    if (e.code === 'KeyE' || e.code === 'Enter') use();
  }, true);
  addEventListener('mousedown', e => {
    if (!active || document.pointerLockElement !== renderer.domElement) return;
    e.stopImmediatePropagation();
    if (e.button === 0 && !talk.reading) use();
  }, true);

  const seat = new T.Vector3(), near4 = new T.Vector3(), look4 = new T.Quaternion(), seatLook = new T.Quaternion(), turn4 = new T.Euler(0, 0, 0, 'YXZ');
  // The place as the officer in the seat sees it: the same eye, put where the car stands.
  const view = new T.PerspectiveCamera(80, 1, 0.05, 50), around = new T.Quaternion(), UP4 = new T.Vector3(0, 1, 0);
  function lookOut() {
    const { x, z, turn } = home.parked;
    around.setFromAxisAngle(UP4, turn);
    view.position.copy(eye.position).applyQuaternion(around).add(looking.set(x, 0, z));
    view.quaternion.copy(around).multiply(eye.quaternion);
    Object.assign(view, { fov: eye.fov, aspect: eye.aspect, far: camera.far });
    view.updateProjectionMatrix();
    return view;
  }
  return {
    lookOut,
    scene: street, eye, getIn, begin, PLACES, listed, locked, tell,
    get outside() { return active && !!outside(); },
    get travels() { return active && travel.on; },
    get to() { return to; },
    get from() { return from; },
    get left() { return to ? Math.max(0, COUNTY.minutes(from, to) * 60 - (running() - setOut) / 1000) : 0; },      // seconds of the clock
    get spot() { return carOnMap; },                         // on the laptop's map
    get been() { return beenIn4C; },
    get active() { return active; },
    get mode() { return mode; },
    get at() { return at; },
    get speed() { return !travel.on ? 0 : travel.ready ? 0.75 : 0.25; },              // for the sound of the engine
    turn(x, y) {
      if (mode !== 'seat') return;
      yaw = Math.max(-1.45, Math.min(1.35, yaw - x * 0.002));
      pitch = Math.max(-1.2, Math.min(0.45, pitch - y * 0.002));
    },
    // Every frame, in the car or not: captions, and new addresses the neighbours have given away.
    always(dt) {
      captionFor -= dt;
      caption.classList.toggle('on', captionFor > 0);
      const list = listed();
      const fresh = list.find(k => !leads.has(k));
      if (!fresh) return;
      leads.add(fresh);
      laptop.pick(fresh);
      tell('New address: ' + PLACES[fresh].name, 'It is on the laptop in your car.', 8);
    },
    update(dt, time) {
      settleIn(dt);
      if (travel.on) {
        const over = travel.update(dt, clockNow()), share = travel.share;
        if (over && !busy) arrive();
        onClock(share);
        carOnMap = travel.spot;
        prompt.classList.remove('on');
        return;                                              // the map covers everything
      }
      const there = outside();
      if (suburb && at !== 'patrol') { suburb.free([...paint, darkGlass, rubber, lens4, blob]); suburb = null; }
      town.visible = !there && !suburb;
      rain.visible = !there;
      if (suburb) suburb.update(time);
      for (const m of mirrors) m.material.color.setScalar(there && there.wild ? 0.06 : suburb ? 0.4 : 1);
      street.background = there ? null : NIGHT4;
      sky.intensity = there ? 0.4 : 0.5;
      pieces.forEach((p, i) => { p.position.z = 30 - i * SEG; });
      for (const name in houses) houses[name].visible = name === at;
      for (const c of atKerb) { const z = c.p.position.z + c.z; c.it.visible = !(z > -19 && z < 7); }
      rain.material.uniforms.time.value = time;
      for (const s of signs) s.m.material.opacity = Math.sin(time * 31) * Math.sin(time * 4.7) * Math.sin(time * 0.9) > s.flicker * 0.75 ? 0.25 : 1;

      cabin.position.x = there ? 0 : KERB;
      moveArms();

      // Lamps on the right stand in the middle of each piece
      lampZ = pieces.map(p => p.position.z).reduce((a, b) => Math.abs(b + 7) < Math.abs(a + 7) ? b : a);
      lampLight.position.set(...(suburb ? suburb.lamp : [3.4, 6.4, lampZ]));
      const passing = there ? 0 : suburb ? 0.7 : Math.max(0, 1 - Math.abs(lampZ + 7) / 15);
      lampLight.intensity = 1.5 * passing * passing * (3 - 2 * passing);
      const flash = (time * 1.6) % 1, call = at === '4C' && !beenIn4C;
      beacon.color.setHex(flash < 0.5 ? 0x2f62ff : 0xff2a20);
      beacon.intensity = call ? 1.5 * Math.max(0, Math.sin(flash * Math.PI * 4)) ** 2 : 0;
      beacon.position.set(...(suburb ? suburb.canopy : [0.5, 3.6, -7]));
      const blue = there && home.place.flash;                // a light bar behind the car: it fills the cabin and the mirrors
      if (blue) { beacon.color.setHex(blue.color); beacon.intensity = 1.1 * blue.power; beacon.position.set(-0.5, 1.7, 7); for (const m of mirrors) m.material.color.setHex(blue.color).multiplyScalar(0.06 + 0.9 * blue.power); }
      if (suburb) { beacon.color.setHex(0xdce8ee); beacon.intensity = 1.6; }        // the light under the canopy

      // Wipers: slow while standing
      wipeTime += dt;
      const period = 5.5;
      if (wipeTime > wipe.period) { wipeTime -= wipe.period; wipe.period = period; }
      const half = wipe.sweep / 2, bent = wipeTime < half ? wipeTime / half : wipeTime < wipe.sweep ? 2 - wipeTime / half : 0;
      for (const arm of wipers) arm.rotation.z = 0.06 + bent * wipe.angle;
      for (const m of wet) Object.assign(m.uniforms.time, { value: time }) && (m.uniforms.phase.value = wipeTime, m.uniforms.period.value = wipe.period, m.uniforms.shine.value = 0.5 + 0.9 * passing);

      drawDials(0);

      // The officer: in the seat, or bent over the laptop
      leaning += ((mode === 'laptop' ? 1 : 0) - leaning) * Math.min(1, dt * 7);
      seat.set(-0.38, 1.16 + Math.sin(time * 1.5) * 0.002, 0.02);
      turn4.set(pitch, yaw, 0);
      cabin.updateMatrixWorld();
      cabin.localToWorld(seat);
      seatLook.setFromEuler(turn4).premultiply(cabin.quaternion);
      page4.getWorldQuaternion(look4);
      page4.getWorldPosition(near4).add(looking.set(0, 0, 0.268).applyQuaternion(look4));
      eye.position.lerpVectors(seat, near4, leaning);
      eye.quaternion.slerpQuaternions(seatLook, look4, leaning);
      lens.uniforms.reading.value = leaning;
      eye.fov = (bodycam ? 80 : 70) + (46 - (bodycam ? 80 : 70)) * leaning;
      eye.aspect = innerWidth / innerHeight;
      eye.updateProjectionMatrix();
      eye.updateMatrixWorld();

      const text = busy || mode === 'laptop' || document.pointerLockElement !== renderer.domElement ? '' : canLeave() && !atPage() ? 'Get out' : 'Use laptop';
      prompt.classList.toggle('on', !!text);
      if (text) prompt.lastChild.textContent = text;
    }
  };
})();
