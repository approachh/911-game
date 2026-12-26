// The map: lift, landing, the door of 4C, hall, kitchen, living room, bedroom, bathroom, and the
// doorways of the neighbours in 4A and 4E. More rooms are added here part by part.
// Metres; x to the right, z towards the landing, so the flat lies at z < 0. Much of the furniture comes from the first
// browser version (js/world.js).
function buildFlat(scene) {
  const T = THREE, root = new T.Group();
  scene.add(root);
  const rnd = (a, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);

  // ---- Materials
  const pictures = {};
  let loading = 0;
  function tex(name) {
    if (pictures[name]) return pictures[name];
    const image = new Image(), t = new T.Texture(image);
    loading++;
    image.onload = () => { t.needsUpdate = true; loading--; };
    image.onerror = () => { loading--; };
    image.src = FLAT_DATA[name];
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.anisotropy = 8;
    return pictures[name] = t;
  }
  const std = o => new T.MeshStandardMaterial({ roughness: 0.7, metalness: 0, ...o });
  const pbr = (name, o = {}, rough) => std({ map: tex(name), normalMap: tex(name + '_n'), ...(rough ? { roughnessMap: tex(name + '_r'), roughness: 1 } : { roughness: 0.92 }), ...o });
  const glowing = color => new T.MeshBasicMaterial({ color });
  const M = {
    corr: pbr('wallC'), wall: pbr('wallA'), carpet: pbr('carpet'), floor: pbr('floor', {}, 1), ceil: pbr('ceil'),
    door: pbr('paint', {}, 1), wood: pbr('wood', {}, 1), woodD: pbr('wood', { color: 0x8a8078 }, 1), woodL: pbr('wood', { color: 0xffe2c0 }, 1),
    cab: pbr('paint', { color: 0x9fb8a6, map: tex('ceil') }, 1),
    brass: std({ color: 0xb08d4a, metalness: 0.35, roughness: 0.35 }), steel: std({ color: 0xa9afb4, metalness: 0.3, roughness: 0.35 }),
    steelD: std({ color: 0x5b6166, metalness: 0.3, roughness: 0.45 }), black: std({ color: 0x0e0f11, roughness: 0.5 }),
    white: std({ color: 0xc9c5b6, roughness: 0.5 }), china: std({ color: 0xb5b1a4, roughness: 0.2 }), red: std({ color: 0x9c1f18, roughness: 0.35 }),
    sofa: pbr('cloth', { color: 0x59654f }), pillow: pbr('cloth', { color: 0x94593c }), curtain: pbr('cloth', { color: 0x6d2f2c, side: T.DoubleSide }),
    coat: pbr('cloth', { color: 0x5a554c, side: T.DoubleSide }), coat2: pbr('cloth', { color: 0x5b3530, side: T.DoubleSide }),
    rug: pbr('carpet', { color: 0x9a6a5c }), shade: std({ color: 0x5d2a24, roughness: 0.3, side: T.DoubleSide }), cream: std({ color: 0xb8a27a, roughness: 0.9, side: T.DoubleSide })
  };

  // ---- Pieces
  // solid: what stops the officer, [x0, z0, x1, z1, height]. blockers: the same as rough boxes, for the beam and the arms.
  const solid = [], blockers = [], walls = [];                                // walls: [x0, y0, z0, x1, y1, z1], nothing is seen or used through them
  function blocker(x0, y0, z0, x1, y1, z1, color = 0x9a968a, parent = root) {
    const m = new T.Mesh(new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), new T.MeshBasicMaterial({ color }));
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    m.visible = false;
    m.userData.keep = true;
    parent.add(m);
    blockers.push(m);
    return m;
  }
  function block(x0, z0, x1, z1, h, color) {
    solid.push([x0, z0, x1, z1, h]);
    blocker(x0, 0, z0, x1, h, z1, color);
  }
  function add(geometry, material, x, y, z, parent = root) {
    const o = new T.Mesh(geometry, material);
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = true;
    parent.add(o);
    return o;
  }
  function wall(x0, z0, x1, z1, m, face = {}, y0 = 0, y1 = 2.7, size = 1.2) {
    const x = (x0 + x1) / 2, y = (y0 + y1) / 2, z = (z0 + z1) / 2, g = new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
    const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const a = p.getX(i) + x, b = p.getY(i) + y, c = p.getZ(i) + z;
      if (Math.abs(n.getY(i)) > 0.5) u.setXY(i, a / size, c / size); else u.setXY(i, (Math.abs(n.getX(i)) > 0.5 ? c : a) / 2, b / 2.7);
    }
    add(g, ['px', 'nx', 'py', 'ny', 'pz', 'nz'].map(k => face[k] || m), x, y, z);
    blocker(x0, y0, z0, x1, y1, z1);
    walls.push([x0, y0, z0, x1, y1, z1]);
    if (y0 < 1.5 && y1 > 0.2) {
      solid.push([x0, z0, x1, z1, y1]);
      const high = 0.1 + solid.length * 0.0005;                              // never two at one height: they would flicker where they meet
      box(x1 - x0 + 0.026, high, z1 - z0 + 0.026, M.wood, x, high / 2, z);   // skirting on every side
    }
  }
  function scaleUV(g, k) {
    const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const a = Math.abs(n.getX(i)), b = Math.abs(n.getY(i));
      if (b > 0.6) u.setXY(i, p.getX(i) * k, p.getZ(i) * k); else if (a > 0.6) u.setXY(i, p.getZ(i) * k, p.getY(i) * k); else u.setXY(i, p.getX(i) * k, p.getY(i) * k);
    }
  }
  // A box with bevelled edges; soft: rounded like upholstery.
  function box(w, h, d, m, x, y, z, parent, b = 0.006, soft = 1) {
    b = Math.min(b, w * 0.3, h * 0.3, d * 0.3);
    let g;
    if (b > 0.002) {
      const s = new T.Shape(), a = w / 2 - b, c = h / 2 - b;
      s.moveTo(-a, -c); s.lineTo(a, -c); s.lineTo(a, c); s.lineTo(-a, c);
      g = new T.ExtrudeGeometry(s, { depth: d - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: soft });
      g.translate(0, 0, -(d - b * 2) / 2);
    } else g = new T.BoxGeometry(w, h, d);
    scaleUV(g, 0.8);
    return add(g, m, x, y, z, parent);
  }
  const cushion = (w, h, d, m, x, y, z, parent) => box(w, h, d, m, x, y, z, parent, 0.05, 5);
  const cyl = (a, b, h, m, x, y, z, parent, n = 20) => add(new T.CylinderGeometry(a, b, h, n), m, x, y, z, parent);
  const ball = (r, m, x, y, z, parent) => add(new T.SphereGeometry(r, 18, 12), m, x, y, z, parent);
  const lathe = (points, m, x, y, z, parent) => add(new T.LatheGeometry(points.map(p => new T.Vector2(...p)), 28), m, x, y, z, parent);
  function plane(w, h, m, x, y, z, ry = 0, parent = root) {
    const o = add(new T.PlaneGeometry(w, h), m, x, y, z, parent);
    o.rotation.y = ry;
    o.castShadow = false;
    return o;
  }
  function painted(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    draw(g, w, h);
    const t = new T.CanvasTexture(c);
    t.anisotropy = 4;
    t.pen = g;
    return t;
  }

  // ---- Walls. Doorways are gaps with a lintel above.
  const a = M.wall, c = M.corr;
  wall(-5.74, -0.12, -0.5, 0, a, { pz: c });                                   // between landing and flat
  wall(0.5, -0.12, 4.94, 0, a, { pz: c });
  wall(-0.5, -0.12, 0.5, 0, a, { pz: c }, 2.1);
  for (const [x0, x1] of [[-4.6, -2.05], [-1.15, 1.55], [2.45, 4.6]]) wall(x0, 2.2, x1, 2.32, c);   // landing, with 4A and 4E
  for (const x of [-1.6, 2]) {
    wall(x - 0.45, 2.2, x + 0.45, 2.32, c, {}, 2.1);
    solid.push([x - 0.45, 2.2, x + 0.45, 2.32, 2.1]);                          // nobody walks into a neighbour's home
    wall(x - 1.1, 2.32, x - 1, 3.7, a);                                       // the bit of it that shows
    wall(x + 1, 2.32, x + 1.1, 3.7, a);
    wall(x - 1.1, 3.7, x + 1.1, 3.8, a);
    wall(x - 1.1, 2.3, x + 1.1, 3.8, M.floor, {}, -0.1, 0, 1.5);
    wall(x - 1.1, 2.32, x + 1.1, 3.8, M.ceil, {}, 2.7, 2.8, 2.4);
  }
  wall(-4.6, 0, -4.5, 2.2, c);
  wall(4.5, 0, 4.6, 0.6, M.steelD, { nx: c, px: M.wood });                                   // round the lift doors
  wall(4.5, 1.6, 4.6, 2.2, M.steelD, { nx: c, px: M.wood });
  wall(4.5, 0.6, 4.6, 1.6, M.steelD, { nx: c, px: M.wood }, 2.1);
  wall(4.6, 0.3, 6.2, 0.4, M.wood);                                            // lift car
  wall(4.6, 1.8, 6.2, 1.9, M.wood);
  wall(6.1, 0.4, 6.2, 1.8, M.wood);
  wall(4.5, 0.4, 6.2, 1.8, M.steelD, {}, -0.1, 0);
  wall(4.6, 0.3, 6.2, 1.9, M.steelD, {}, 2.4, 2.5);
  wall(-1.04, -1.9, -0.9, -0.12, a);                                           // hall | living room
  wall(-1.04, -5.32, -0.9, -3.2, a);
  wall(-1.04, -3.2, -0.9, -1.9, a, {}, 2.1);
  wall(0.9, -1.3, 1.04, -0.12, a);                                             // hall | kitchen
  wall(0.9, -5.32, 1.04, -5.1, a);                                             // hall | bathroom
  wall(0.9, -4.4, 1.04, -2.4, a);
  wall(0.9, -5.1, 1.04, -4.4, a, {}, 2.1);
  wall(1.04, -6.82, 3.36, -6.7, a);
  wall(3.24, -6.7, 3.36, -4.32, a);
  wall(0.9, -2.4, 1.04, -1.3, a, {}, 2.1);
  wall(-0.9, -5.32, -0.45, -5.2, a);                                           // end of the hall, with the bedroom door
  wall(0.45, -5.32, 0.9, -5.2, a);
  wall(-0.45, -5.32, 0.45, -5.2, a, {}, 2.1);
  wall(-3.34, -9.2, -3.2, -5.32, a);                                           // bedroom
  wall(0.9, -9.2, 1.04, -5.32, a);
  wall(-3.2, -9.2, 0.9, -9.08, a);
  wall(-5.74, -5.32, -5.6, -0.12, a);                                          // living room
  wall(-5.6, -5.32, -1.04, -5.2, a);
  wall(4.82, -4.32, 4.94, -0.12, a);                                           // kitchen
  wall(1.04, -4.32, 4.82, -4.2, a);
  const tiles = painted(256, 256, g => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const s = (i + j) % 2 ? 150 : 84, v = s + rnd(-8, 8);
      g.fillStyle = `rgb(${v},${v - 5},${v - 18})`;
      g.fillRect(i * 64, j * 64, 64, 64);
      g.fillStyle = 'rgba(20,16,10,.5)';
      g.fillRect(i * 64, j * 64, 64, 2);
      g.fillRect(i * 64, j * 64, 2, 64);
    }
    for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(30,22,10,${rnd(0.12)})`; g.fillRect(rnd(256), rnd(256), rnd(1, 5), rnd(1, 4)); }
  });
  tiles.wrapS = tiles.wrapT = T.RepeatWrapping;
  const flatPiece = (x0, z0, x1, z1, m, y0, y1, size) => { wall(x0, z0, x1, z1, m, {}, y0, y1, size); };
  flatPiece(-4.6, 0, 4.5, 2.3, M.carpet, -0.1, 0, 1.6);
  flatPiece(-5.7, -5.3, 0.97, 0, M.floor, -0.1, 0, 1.5);
  flatPiece(-3.3, -9.2, 0.97, -5.3, M.floor, -0.1, 0, 1.5);
  flatPiece(0.97, -4.3, 4.9, 0, std({ map: tiles, roughness: 0.45 }), -0.1, 0, 1.3);
  flatPiece(-5.74, -5.32, 4.94, 2.32, M.ceil, 2.7, 2.8, 2.4);
  flatPiece(-3.34, -9.2, 1.04, -5.32, M.ceil, 2.7, 2.8, 2.4);

  flatPiece(0.97, -6.82, 3.36, -4.3, std({ map: tiles, roughness: 0.35 }), -0.1, 0, 0.9);
  flatPiece(1.04, -6.82, 3.36, -5.32, M.ceil, 2.7, 2.8, 2.4);

  // Frames round doorways. axis: the way the wall runs.
  function frame(x, z, w, axis, m = M.wood, depth = 0.072) {
    const t = 0.085, turn = new T.Group();
    turn.position.set(x, 0, z);
    if (axis === 'z') turn.rotation.y = Math.PI / 2;
    root.add(turn);
    for (const k of [-1, 1]) {
      for (const s of [-1, 1]) box(t, 2.16, 0.03, m, s * (w / 2 + t / 2 - 0.012), 1.08, k * depth, turn);
      box(w + t * 2, t, 0.034, m, 0, 2.14, k * (depth + 0.001), turn);
      box(0.02, 2.1, depth * 2, m, k * (w / 2 - 0.004), 1.05, 0, turn);
    }
    box(w, 0.02, depth * 2, m, 0, 2.095, 0, turn);
  }
  frame(0, -0.06, 1, 'x');
  frame(-0.97, -2.55, 1.3, 'z', M.woodL, 0.082);
  frame(0.97, -1.85, 1.1, 'z', M.woodL, 0.082);
  frame(0, -5.26, 0.9, 'x', M.woodL);
  frame(0.97, -4.75, 0.7, 'z', M.woodL, 0.082);
  frame(-1.6, 2.26, 0.9, 'x');
  frame(2, 2.26, 0.9, 'x');

  // ---- Doors: panelled leaf, hinge at zero, front towards +z
  const plate = (text, name) => painted(256, 128, (g, w, h) => {
    const q = g.createLinearGradient(0, 0, w, h);
    q.addColorStop(0, '#c9a65c'); q.addColorStop(0.5, '#8d6d31'); q.addColorStop(1, '#b8954d');
    g.fillStyle = q; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#4a3512'; g.lineWidth = 4; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#1d1406'; g.textAlign = 'center';
    g.font = '800 76px "Arial Narrow", sans-serif';
    g.fillText(text, 128, name ? 74 : 90);
    if (name) { g.font = '600 28px sans-serif'; g.fillText(name, 128, 106); }
  });
  function makeDoor(w, m, label, name) {
    const g = new T.Group(), d = 0.045;
    box(w, 2.08, d, m, w / 2, 1.045, 0, g, 0.004);
    for (const k of [-1, 1]) {
      for (const [y, h] of [[0.52, 0.7], [1.5, 0.86]]) for (const cx of [0.28, 0.72]) {
        const pw = w * 0.34;
        for (const s of [-1, 1]) {
          box(0.022, h, 0.014, m, w * cx + s * pw / 2, y, k * (d / 2 + 0.004), g, 0.005);
          box(pw + 0.022, 0.022, 0.014, m, w * cx, y + s * h / 2, k * (d / 2 + 0.004), g, 0.005);
        }
        box(pw - 0.09, h - 0.09, 0.012, m, w * cx, y, k * (d / 2 + 0.002), g, 0.005);
      }
      box(0.055, 0.2, 0.007, M.brass, w - 0.075, 1.02, k * (d / 2 + 0.004), g, 0.002);
      const knob = lathe([[0, 0], [0.012, 0], [0.011, 0.028], [0.027, 0.036], [0.031, 0.052], [0.024, 0.066], [0, 0.07]], M.brass, w - 0.075, 1.05, k * (d / 2 + 0.006), g);
      knob.rotation.x = k * Math.PI / 2;
      cyl(0.017, 0.017, 0.012, M.brass, w - 0.075, 1.2, k * (d / 2 + 0.005), g).rotation.x = Math.PI / 2;
    }
    if (label) {
      plane(0.19, 0.095, std({ map: plate(label, name), roughness: 0.4 }), w / 2, 1.72, d / 2 + 0.0125, 0, g);
      cyl(0.011, 0.011, 0.012, M.brass, w / 2, 1.56, d / 2 + 0.006, g).rotation.x = Math.PI / 2;
      cyl(0.006, 0.006, 0.014, M.black, w / 2, 1.56, d / 2 + 0.007, g).rotation.x = Math.PI / 2;
    }
    return g;
  }
  // Doors that move: 4C and the bedroom.
  const leaf = makeDoor(1, M.door, '4C', 'M. Doyle');
  leaf.position.set(-0.5, 0, -0.045);
  scene.add(leaf);
  const leafBlocker = blocker(0, 0, -0.03, 1, 2.08, 0.03, 0x6b5a48, leaf);
  const bedLeaf = makeDoor(0.9, M.woodL);
  bedLeaf.position.set(0.45, 0, -5.26);
  bedLeaf.rotation.y = Math.PI;
  scene.add(bedLeaf);
  blocker(0, 0, -0.03, 0.9, 2.08, 0.03, 0x8a6a48, bedLeaf);
  const bathLeaf = makeDoor(0.7, M.woodL);
  bathLeaf.position.set(0.97, 0, -4.4);
  bathLeaf.rotation.y = Math.PI / 2;
  scene.add(bathLeaf);
  blocker(0, 0, -0.03, 0.7, 2.08, 0.03, 0x8a6a48, bathLeaf);
  // The neighbours' doors: opened by whoever lives there (talk.js).
  const homes = {};
  for (const [label, x] of [['4A', -1.6], ['4E', 2]]) {
    const g = makeDoor(0.9, M.wood, label);
    g.position.set(x + 0.45, 0, 2.25);
    g.rotation.y = Math.PI;
    scene.add(g);
    blocker(0, 0, -0.03, 0.9, 2.08, 0.03, 0x6b5a48, g);
    homes[label] = { x, leaf: g, open: 0, want: false };
  }
  // Doors that only stand in the wall: x, z of the middle, turn: which way they face.
  function shutDoor(x, z, turn, w, m, label) {
    const g = new T.Group(), t = 0.085, leaf = makeDoor(w, m, label);
    g.position.set(x, 0, z);
    g.rotation.y = turn;
    leaf.position.set(-w / 2, 0, 0.012);
    g.add(leaf);
    for (const k of [-1, 1]) box(t, 2.16, 0.05, m, k * (w / 2 + t / 2), 1.08, 0.015, g);
    box(w + t * 2, t, 0.054, m, 0, 2.14, 0.015, g);
    root.add(g);
  }
  shutDoor(-3, 0, 0, 0.9, M.wood, '4B');
  shutDoor(3.1, 0, 0, 0.9, M.wood, '4D');

  // ---- Windows with rain running down the glass
  const drops = Array.from({ length: 70 }, () => [rnd(256), rnd(320), rnd(0.5, 1.6)]);
  const rainPicture = painted(256, 320, () => {});
  function rain(t) {
    const g = rainPicture.pen, q = g.createLinearGradient(0, 0, 0, 320);
    q.addColorStop(0, '#04070b'); q.addColorStop(1, '#0d161c');
    g.fillStyle = q; g.fillRect(0, 0, 256, 320);
    for (const [x, y, r, color] of [[30, 200, 34, '90,74,40'], [88, 150, 26, '60,72,84'], [170, 215, 40, '98,72,34'], [222, 130, 22, '54,66,80'], [130, 262, 30, '80,40,32']]) {
      const b = g.createRadialGradient(x, y, 1, x, y, r);
      b.addColorStop(0, `rgba(${color},.6)`); b.addColorStop(0.35, `rgba(${color},.25)`); b.addColorStop(1, `rgba(${color},0)`);
      g.fillStyle = b; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (const [x, y, v] of drops) {
      const b = (y + t * 70 * v) % 345 - 15, side = h => x + Math.sin(h * 0.05 + x) * 1.5;
      g.strokeStyle = `rgba(150,176,188,${0.08 + v * 0.1})`; g.lineWidth = v;
      g.beginPath(); g.moveTo(side(b), b); g.lineTo(side(b + 14 * v), b + 14 * v); g.stroke();
    }
    rainPicture.needsUpdate = true;
  }
  rain(0);
  const glass = new T.MeshBasicMaterial({ map: rainPicture, color: 0x777777 });
  function windowAt(x, y, z, ry, curtains) {
    const g = new T.Group();
    g.position.set(x, y, z);
    g.rotation.y = ry;
    root.add(g);
    plane(1.1, 1.3, glass, 0, 0, 0.012, 0, g);
    for (const k of [-0.58, 0.58]) box(0.08, 1.42, 0.07, M.white, k, 0, 0.025, g);
    box(0.035, 1.3, 0.05, M.white, 0, 0, 0.02, g);
    for (const k of [-0.68, 0.68]) box(1.24, 0.08, 0.07, M.white, 0, k, 0.025, g);
    box(1.1, 0.03, 0.045, M.white, 0, 0.1, 0.02, g);
    box(1.36, 0.035, 0.2, M.white, 0, -0.73, 0.1, g);
    if (!curtains) return;
    for (const s of [-1, 1]) {
      const cloth = new T.PlaneGeometry(0.46, curtains, 30, 1), p = cloth.attributes.position;
      for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 58) * 0.028);
      cloth.computeVertexNormals();
      add(cloth, M.curtain, s * 0.76, 0.78 - curtains / 2, 0.15, g);
    }
    cyl(0.012, 0.012, 2.1, M.brass, 0, 0.8, 0.15, g).rotation.z = Math.PI / 2;
  }
  windowAt(3.22, 1.66, -4.2, 0, 0);
  windowAt(-5.6, 1.55, -2.7, Math.PI / 2, 2.2);
  windowAt(-3.2, 1.55, -8.1, Math.PI / 2, 2.2);

  // ---- Landing
  box(1.24, 0.05, 0.2, M.white, 1.5, 2.675, 1.1);
  for (const k of [-1, 1]) box(1.16, 0.026, 0.028, glowing(0xf4efcf), 1.5, 2.64, 1.1 + k * 0.05).castShadow = false;
  cyl(0.065, 0.065, 0.4, M.red, -1.4, 0.55, 0.11);                              // extinguisher
  ball(0.065, M.red, -1.4, 0.75, 0.11).scale.y = 0.55;
  cyl(0.018, 0.022, 0.07, M.black, -1.4, 0.82, 0.11);
  box(0.03, 0.02, 0.11, M.black, -1.4, 0.86, 0.13);
  for (const y of [2.5, 2.57]) cyl(0.022, 0.022, 9, M.steelD, 0, y, 2.14).rotation.z = Math.PI / 2;
  const bin = std({ color: 0x15161a, roughness: 0.3 });
  for (const [x, z, s] of [[-4.1, 1.85, 1], [-3.75, 1.95, 0.8], [-4.05, 1.5, 0.7]]) {
    const g = new T.IcosahedronGeometry(0.24 * s, 4), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i), v = p.getY(i), w = p.getZ(i), n = 1 + Math.sin(u * 31 + v * 17) * 0.05 + Math.sin(w * 27 + v * 23) * 0.06;
      p.setXYZ(i, u * n, v * n * (v > 0 ? 1.25 : 0.85), w * n);
    }
    g.computeVertexNormals();
    add(g, bin, x, 0.2 * s, z);
  }
  block(-4.5, 1.3, -3.5, 2.2, 0.5, 0x15161a);
  const mat = plane(0.9, 0.55, pbr('cloth', { color: 0x4d4532 }), 0, 0.006, 0.42);
  mat.rotation.x = -Math.PI / 2;

  // ---- Lift: frame, rails, light panel, buttons
  for (const z of [0.55, 1.65]) box(0.03, 2.2, 0.1, M.steel, 4.49, 1.1, z);
  box(0.03, 0.12, 1.2, M.steel, 4.49, 2.16, 1.1);
  box(0.02, 0.18, 0.09, M.steel, 4.495, 1.15, 1.87);                           // call button outside
  cyl(0.017, 0.017, 0.012, glowing(0xc8602d), 4.48, 1.17, 1.87).rotation.z = Math.PI / 2;
  box(0.02, 0.62, 0.13, M.steel, 4.612, 1.25, 0.5);                            // panel inside
  for (let i = 0; i < 6; i++) cyl(0.017, 0.017, 0.012, i === 3 ? glowing(0xffc060) : M.white, 4.625, 1.03 + i * 0.075, 0.5).rotation.z = Math.PI / 2;
  for (const z of [0.44, 1.76]) cyl(0.017, 0.017, 1.3, M.steel, 5.4, 0.95, z).rotation.z = Math.PI / 2;
  cyl(0.017, 0.017, 1.25, M.steel, 6.05, 0.95, 1.1).rotation.x = Math.PI / 2;
  plane(1.1, 0.75, std({ color: 0x3b4246, roughness: 0.15, metalness: 0.4 }), 6.094, 1.5, 1.1, -Math.PI / 2);
  box(0.8, 0.02, 0.5, glowing(0xe9e4cc), 5.4, 2.39, 1.1).castShadow = false;
  const floorPicture = painted(96, 56, () => {});
  function showFloor(text) {
    const g = floorPicture.pen;
    g.fillStyle = '#0c0303';
    g.fillRect(0, 0, 96, 56);
    g.fillStyle = '#ff5a3c';
    g.font = 'bold 44px monospace';
    g.textAlign = 'center';
    g.fillText(text, 48, 44);
    floorPicture.needsUpdate = true;
  }
  const digits = new T.MeshBasicMaterial({ map: floorPicture });
  plane(0.17, 0.1, digits, 4.473, 2.16, 1.1, -Math.PI / 2);
  plane(0.17, 0.1, digits, 4.603, 2.25, 1.1, Math.PI / 2);
  plane(0.1, 0.058, digits, 4.6235, 1.505, 0.5, Math.PI / 2);
  // Two leaves that slide into the walls.
  const liftLeaves = [-1, 1].map(side => {
    const g = new T.Group();
    g.position.set(4.55, 0, 1.1 + side * 0.25);
    box(0.035, 2.08, 0.495, M.steel, 0, 1.045, side * 0.0025, g, 0.002);       // a thin slit stays between the two
    box(0.041, 1.9, 0.02, M.steelD, 0, 1.045, side * -0.235, g, 0.002);
    g.userData.side = side;
    scene.add(g);
    blocker(-0.018, 0, -0.25, 0.018, 2.08, 0.25, 0xa9afb4, g);
    return g;
  });

  // The shaft, seen through that slit on the way up: landing doors with light behind them, then a dark floor slab.
  const shaftPicture = painted(128, 346, (g, w, h) => {
    g.fillStyle = '#0b0a09';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#1b1d1f';
    g.fillRect(0, 77, w, h - 77);
    g.fillStyle = '#d9d2b0';
    g.fillRect(58, 80, 12, h - 82);
    g.fillStyle = '#4a463a';
    g.fillRect(0, h - 3, w, 3);
  });
  shaftPicture.wrapS = shaftPicture.wrapT = T.RepeatWrapping;
  shaftPicture.repeat.set(1, 2.1 / 2.7);
  const shaft = plane(1, 2.1, new T.MeshBasicMaterial({ map: shaftPicture }), 4.515, 1.05, 1.1, Math.PI / 2, scene);
  shaft.receiveShadow = false;

  // ---- Hall
  const runner = plane(0.85, 3.4, M.rug, 0, 0.005, -2.9);
  runner.rotation.x = -Math.PI / 2;
  box(0.03, 0.05, 1, M.wood, -0.885, 1.75, -0.95);                              // coats behind the door
  for (const [z, m] of [[-1.15, M.coat], [-1.45, M.coat2]]) {
    const g = new T.CylinderGeometry(0.09, 0.21, 0.95, 28, 10, true), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const k = 1 + Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 7) * 0.09;
      p.setX(i, p.getX(i) * k * 0.42);
      p.setZ(i, p.getZ(i) * k);
    }
    g.computeVertexNormals();
    add(g, m, -0.8, 1.22, z);
  }
  for (const z of [-1.2, -1.32, -1.5]) box(0.27, 0.08, 0.09, M.black, -0.74, 0.05, z, root, 0.03, 3);
  box(0.3, 0.76, 0.8, M.wood, 0.74, 0.38, -3.15, root, 0.01);                   // chest of drawers with a phone
  for (const y of [0.2, 0.44, 0.66]) { box(0.012, 0.19, 0.72, M.woodL, 0.586, y, -3.15); ball(0.012, M.brass, 0.572, y, -3.15); }
  block(0.58, -3.56, 0.9, -2.74, 0.77, 0x6b5a48);
  box(0.16, 0.05, 0.2, M.black, 0.74, 0.79, -3.3, root, 0.012, 2);
  box(0.05, 0.035, 0.22, M.black, 0.74, 0.835, -3.3, root, 0.014, 3);
  lathe([[0, 0], [0.05, 0], [0.085, 0.03], [0.08, 0.03], [0.048, 0.006], [0, 0.005]], M.china, 0.74, 0.765, -2.95);
  box(0.022, 0.95, 0.5, M.woodD, 0.888, 1.55, -3.15);                           // mirror frame, blind old glass
  plane(0.42, 0.87, std({ color: 0x30363a, roughness: 0.12, metalness: 0.4 }), 0.875, 1.55, -3.15, -Math.PI / 2);

  // ---- Kitchen
  {
    const x = 3.02, z = -2.2;
    cyl(0.004, 0.004, 0.72, M.black, x, 2.34, z);
    lathe([[0.03, 0.13], [0.05, 0.13], [0.12, 0.09], [0.19, 0], [0.186, 0], [0.115, 0.084], [0.03, 0.12]], M.shade, x, 1.86, z).castShadow = false;
    box(1.5, 0.04, 0.9, M.woodL, x, 0.76, z, root, 0.012);
    box(1.36, 0.09, 0.76, M.wood, x, 0.7, z);
    for (const i of [-1, 1]) for (const j of [-1, 1]) cyl(0.032, 0.022, 0.7, M.wood, x + i * 0.66, 0.35, z + j * 0.36);
    block(x - 0.75, z - 0.45, x + 0.75, z + 0.45, 0.78, 0x8a6a48);
    const chair = (x, z, turn, fallen) => {
      const g = new T.Group();
      g.position.set(x, 0, z);
      g.rotation.y = turn;
      root.add(g);
      const s = new T.Group();
      g.add(s);
      if (fallen) { s.rotation.x = -Math.PI / 2; s.position.set(0, 0.22, 0.1); }
      box(0.42, 0.035, 0.42, M.woodL, 0, 0.45, 0, s, 0.012);
      for (const i of [-1, 1]) {
        cyl(0.018, 0.013, 0.44, M.wood, i * 0.17, 0.22, 0.17, s);
        cyl(0.018, 0.014, 0.98, M.wood, i * 0.18, 0.49, -0.18, s).rotation.x = -0.06;
        box(0.012, 0.02, 0.32, M.wood, i * 0.17, 0.18, 0, s);
      }
      for (const y of [0.6, 0.72, 0.92]) box(0.36, y > 0.9 ? 0.08 : 0.035, 0.016, M.wood, 0, y, -0.2, s);
    };
    chair(3.95, -2.25, -Math.PI / 2 + 0.15);
    chair(3.0, -1.2, 0.5, true);                                               // knocked over
    block(2.75, -1.55, 3.35, -0.85, 0.42, 0x8a6a48);
    block(3.75, -2.45, 4.17, -2.05, 0.95, 0x8a6a48);
    const cup = (x, z) => lathe([[0, 0], [0.032, 0], [0.04, 0.085], [0.036, 0.085], [0.029, 0.006], [0, 0.006]], M.china, x, 0.78, z);
    cup(2.62, -2.2);                                                           // two cups: he had company
    cup(3.45, -2.05);
    lathe([[0, 0.004], [0.07, 0.004], [0.135, 0.02], [0.138, 0.024], [0.07, 0.009], [0, 0.009]], M.china, 2.9, 0.782, -2.35);

    const q = M.cab;                                                           // units along the back wall
    box(3.3, 0.8, 0.58, q, x, 0.47, -3.9);
    box(3.3, 0.08, 0.5, M.black, x, 0.04, -3.93);
    box(3.4, 0.04, 0.64, std({ color: 0x8b8578, roughness: 0.25 }), x, 0.89, -3.88, root, 0.01);
    for (let i = 0; i < 5; i++) {
      const u = 1.7 + i * 0.66;
      box(0.62, 0.56, 0.018, q, u, 0.38, -3.6);
      box(0.5, 0.44, 0.01, q, u, 0.38, -3.59);
      box(0.62, 0.14, 0.018, q, u, 0.76, -3.6);
      for (const y of [0.6, 0.76]) cyl(0.005, 0.005, 0.1, M.brass, u, y, -3.57).rotation.z = Math.PI / 2;
    }
    block(1.32, -4.2, 4.72, -3.55, 0.92, 0x7a8478);
    const wallTiles = painted(256, 256, g => {
      g.fillStyle = '#8f8b7d'; g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const s = Math.round(200 + rnd(-14, 14)); g.fillStyle = `rgb(${s},${s - 4},${s - 20})`; g.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); }
    });
    wallTiles.wrapS = wallTiles.wrapT = T.RepeatWrapping;
    wallTiles.repeat.set(7, 1);
    plane(3.4, 0.45, std({ map: wallTiles, roughness: 0.2 }), x, 1.13, -4.195);
    box(0.5, 0.012, 0.36, M.steelD, 3.22, 0.912, -3.9);                        // sink
    box(0.4, 0.01, 0.27, M.black, 3.22, 0.914, -3.88);
    cyl(0.012, 0.012, 0.22, M.steel, 3.22, 1.02, -4.1);
    add(new T.TorusGeometry(0.055, 0.011, 8, 16, Math.PI), M.steel, 3.22, 1.13, -4.045).rotation.y = Math.PI / 2;
    for (const u of [1.6, 4.37]) { box(0.72, 0.62, 0.34, q, u, 1.95, -4.02); box(0.64, 0.54, 0.014, q, u, 1.95, -3.845); }
    box(0.56, 0.02, 0.5, M.black, 2.02, 0.92, -3.88);                          // stove
    for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(new T.TorusGeometry(0.075, 0.007, 6, 20), M.steelD, 2.02 + i * 0.13, 0.934, -3.88 + j * 0.11).rotation.x = Math.PI / 2;
    lathe([[0, 0], [0.1, 0], [0.108, 0.02], [0.1, 0.1], [0.06, 0.135], [0.02, 0.145], [0.018, 0.165], [0, 0.17]], std({ color: 0x7b2420, roughness: 0.2 }), 1.89, 0.945, -3.99);
    add(new T.TorusGeometry(0.075, 0.008, 8, 18, Math.PI), M.black, 1.89, 1.07, -3.99);
    const clock = plane(0.13, 0.05, new T.MeshBasicMaterial({ map: painted(104, 40, (g, w, h) => { g.fillStyle = '#020403'; g.fillRect(0, 0, w, h); g.fillStyle = '#2f8f5a'; g.font = 'bold 34px monospace'; g.textAlign = 'center'; g.fillText('3:07', 52, 32); }) }), 2.02, 0.76, -3.585);
    clock.castShadow = false;
    box(0.12, 0.2, 0.09, M.woodL, 4.47, 1.01, -4);                              // knife block with one slot empty
    for (const i of [0, 1, 3]) box(0.016, 0.09, 0.022, M.black, 4.43 + i * 0.027, 1.14, -4, root, 0.002);
    const fridge = std({ color: 0xc6c5b6, roughness: 0.28 });
    box(0.66, 1.72, 0.62, fridge, 4.46, 0.9, -0.48, root, 0.02);
    box(0.05, 1.68, 0.61, fridge, 4.1, 0.9, -0.48, root, 0.018);
    box(0.022, 0.34, 0.03, M.steel, 4.06, 1.15, -0.25);
    block(4.05, -0.82, 4.82, -0.12, 1.8, 0xb0afa2);
    const dial = painted(256, 256, g => {
      g.fillStyle = '#d6cfb8'; g.beginPath(); g.arc(128, 128, 127, 0, 7); g.fill();
      g.fillStyle = '#1d1810'; g.font = '600 26px sans-serif'; g.textAlign = 'center';
      for (let i = 1; i < 13; i++) g.fillText(i, 128 + Math.sin(i * Math.PI / 6) * 98, 137 - Math.cos(i * Math.PI / 6) * 98);
      g.strokeStyle = '#15120d'; g.lineCap = 'round';
      for (const [turn, length, thick] of [[(3 + 7 / 60) * Math.PI / 6, 56, 9], [7 * Math.PI / 30, 86, 6]]) { g.lineWidth = thick; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(turn) * length, 128 - Math.cos(turn) * length); g.stroke(); }
    });
    add(new T.TorusGeometry(0.19, 0.022, 10, 40), M.wood, 2.5, 1.95, -0.145);
    add(new T.CircleGeometry(0.185, 40), std({ map: dial, roughness: 0.3 }), 2.5, 1.95, -0.14).rotation.y = Math.PI;
    box(0.012, 0.12, 0.075, M.white, 1.048, 1.25, -1.08);                       // light switch
    box(0.01, 0.03, 0.016, M.white, 1.057, 1.25, -1.08);
  }

  // ---- Living room
  {
    const rug = plane(2.6, 1.9, M.rug, -3.4, 0.005, -3.1);
    rug.rotation.x = -Math.PI / 2;
    // Sofa against the far wall, facing the landing side
    box(2.1, 0.2, 0.86, M.sofa, -3.4, 0.2, -4.68, root, 0.03, 3);
    for (const x of [-3.89, -2.91]) cushion(0.95, 0.19, 0.72, M.sofa, x, 0.39, -4.6);
    for (const x of [-3.89, -2.91]) cushion(0.95, 0.5, 0.2, M.sofa, x, 0.68, -4.98).rotation.x = -0.14;
    for (const x of [-4.52, -2.28]) cushion(0.2, 0.52, 0.88, M.sofa, x, 0.36, -4.67);
    const thrown = cushion(0.42, 0.42, 0.13, M.pillow, -4.15, 0.68, -4.72);
    thrown.rotation.set(-0.35, 0.3, 0.2);
    cushion(0.42, 0.13, 0.42, M.pillow, -2.55, 0.07, -3.95).rotation.y = 0.6;  // one on the floor
    block(-4.62, -5.12, -2.18, -4.22, 0.85, 0x59654f);
    // Coffee table
    box(1.1, 0.035, 0.6, M.woodL, -3.4, 0.42, -3.3, root, 0.01);
    box(1, 0.03, 0.5, M.wood, -3.4, 0.16, -3.3);
    for (const i of [-1, 1]) for (const j of [-1, 1]) box(0.045, 0.4, 0.045, M.wood, -3.4 + i * 0.5, 0.2, -3.3 + j * 0.25);
    block(-3.95, -3.6, -2.85, -3, 0.44, 0x8a6a48);
    for (const [x, z, r, color] of [[-3.65, -3.3, 0.3, 0x7d7a70], [-3.62, -3.28, 0.1, 0x5c3a34]]) { const m = box(0.21, 0.008, 0.28, std({ color, roughness: 0.5 }), x, 0.443 + (r < 0.2 ? 0.008 : 0), z, root, 0); m.rotation.y = r; }
    lathe([[0, 0], [0.055, 0], [0.065, 0.03], [0.06, 0.03], [0.05, 0.008], [0, 0.008]], std({ color: 0x33404a, roughness: 0.2 }), -3.1, 0.438, -3.15);
    cyl(0.031, 0.034, 0.2, std({ color: 0x2c3d22, roughness: 0.15 }), -3.05, 0.54, -3.42);
    cyl(0.012, 0.022, 0.09, std({ color: 0x2c3d22, roughness: 0.15 }), -3.05, 0.685, -3.42);
    // TV on a low cabinet against the landing wall
    box(1.5, 0.42, 0.4, M.wood, -3.4, 0.25, -0.36, root, 0.01);
    for (const x of [-3.9, -3.4, -2.9]) box(0.47, 0.34, 0.014, M.woodL, x, 0.25, -0.565);
    box(1.05, 0.62, 0.05, M.black, -3.4, 0.83, -0.33, root, 0.01);
    plane(0.99, 0.55, std({ color: 0x07080a, roughness: 0.08 }), -3.4, 0.835, -0.357, Math.PI);
    box(0.36, 0.03, 0.2, M.black, -3.4, 0.475, -0.33);
    box(0.012, 0.006, 0.004, glowing(0xb01810), -2.95, 0.545, -0.358, root, 0);  // standby light
    block(-4.16, -0.58, -2.64, -0.12, 0.47, 0x6b5a48);
    solid.push([-3.95, -0.4, -2.85, -0.12, 1.15]);
    // Bookcase
    const covers = [0x5a2a22, 0x2f3d4a, 0x6b5a33, 0x3c4a35, 0x77705f, 0x2a2622, 0x4a3350].map(color => std({ color, roughness: 0.75 }));
    const shelf = (x0, x1, zb) => {
      const w = x1 - x0, x = (x0 + x1) / 2;
      for (const y of [0.06, 0.45, 0.84, 1.23, 1.62, 1.99]) box(w, 0.025, 0.3, M.wood, x, y, zb);
      for (const y of [0.075, 0.465, 0.855, 1.245, 1.635]) {
        let u = x0 + 0.03;
        while (u < x1 - 0.07) {
          const t = rnd(0.018, 0.045), h = rnd(0.19, 0.29);
          if (Math.random() < 0.88) {
            const b = box(t, h, rnd(0.15, 0.2), covers[Math.floor(rnd(7))], u + t / 2, y + h / 2, zb + rnd(0.02, 0.05), root, 0);
            if (Math.random() < 0.08) b.rotation.z = 0.12;
          } else u += 0.05;
          u += t + 0.002;
        }
      }
    };
    shelf(-2.05, -1.12, -5.03);
    for (const x of [-2.06, -1.11]) box(0.025, 2, 0.32, M.wood, x, 1, -5.03);
    block(-2.08, -5.2, -1.04, -4.86, 2, 0x5c4a3a);
    // Armchair by the window
    const seat = new T.Group();
    seat.position.set(-4.95, 0, -1.35);
    seat.rotation.y = 2.2;
    root.add(seat);
    box(0.78, 0.2, 0.78, M.sofa, 0, 0.2, 0, seat, 0.03, 3);
    cushion(0.58, 0.18, 0.62, M.sofa, 0, 0.38, 0.05, seat);
    cushion(0.62, 0.6, 0.19, M.sofa, 0, 0.7, -0.32, seat).rotation.x = -0.14;
    for (const s of [-1, 1]) cushion(0.17, 0.46, 0.78, M.sofa, s * 0.37, 0.36, 0, seat);
    block(-5.4, -1.8, -4.5, -0.9, 0.9, 0x59654f);
    // Standing lamp, off
    cyl(0.14, 0.15, 0.03, M.black, -4.95, 0.015, -4.8);
    cyl(0.011, 0.011, 1.5, M.brass, -4.95, 0.76, -4.8);
    lathe([[0.12, 0.27], [0.2, 0], [0.196, 0], [0.116, 0.27]], M.cream, -4.95, 1.42, -4.8);
    block(-5.1, -4.95, -4.8, -4.65, 1.7, 0xb8a27a);
    // Radiator under the window, picture over the sofa, plant
    for (let i = 0; i < 12; i++) box(0.09, 0.56, 0.055, M.white, -5.52, 0.42, -3.1 + i * 0.073, root, 0.015, 2);
    const view = painted(256, 160, (g, w, h) => {
      const q = g.createLinearGradient(0, 0, 0, h);
      q.addColorStop(0, '#6d7f86'); q.addColorStop(0.55, '#b3a58a'); q.addColorStop(0.56, '#3f4c4c'); q.addColorStop(1, '#23302f');
      g.fillStyle = q; g.fillRect(0, 0, w, h);
      g.fillStyle = '#2b2a26'; g.fillRect(150, 62, 34, 28); g.beginPath(); g.moveTo(146, 62); g.lineTo(167, 46); g.lineTo(188, 62); g.fill();
      for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '20,20,16' : '230,220,190'},.08)`; g.fillRect(rnd(w), rnd(h), rnd(3, 16), 2); }
    });
    const art = new T.Group();
    art.position.set(-3.4, 1.62, -5.18);
    art.rotation.z = -0.035;                                                  // knocked slightly crooked
    root.add(art);
    box(1, 0.66, 0.03, M.woodD, 0, 0, 0, art);
    plane(0.9, 0.56, std({ map: view, roughness: 0.6 }), 0, 0, 0.018, 0, art);
    lathe([[0, 0], [0.13, 0], [0.17, 0.3], [0.155, 0.3], [0.12, 0.03], [0, 0.03]], std({ color: 0x7a4a34, roughness: 0.8 }), -1.45, 0, -0.5);
    const leafM = std({ color: 0x2f4a28, roughness: 0.6, side: T.DoubleSide });
    for (let i = 0; i < 16; i++) {
      const g = new T.PlaneGeometry(0.09, 0.62, 2, 6), p = g.attributes.position;
      for (let k = 0; k < p.count; k++) { const t = p.getY(k) / 0.62 + 0.5; p.setX(k, p.getX(k) * Math.sin(Math.PI * Math.min(0.97, t * 0.9 + 0.08))); p.setY(k, t * 0.62); p.setZ(k, t * t * 0.32); }
      g.computeVertexNormals();
      const o = add(g, leafM, -1.45, 0.26, -0.5);
      o.rotation.set(rnd(-0.1, 0.35), i * 2.4, 0, 'YXZ');
      o.scale.setScalar(rnd(0.8, 1.25));
    }
    block(-1.62, -0.67, -1.28, -0.33, 0.9, 0x2f4a28);
  }

  // ---- Bedroom. She was packing to leave; and somebody small has been sleeping in the wardrobe.
  const closet = { open: 0, want: false, ajar: 0.16, leaves: [] };             // open: angle in radians
  {
    const cloth = color => pbr('cloth', { color }), sheet = cloth(0xb9b3a2), cover = cloth(0x4a5668), grey = cloth(0x6e6a62);
    // Bed, head against the far wall
    const bx = -1.25;
    box(1.62, 0.12, 2.02, M.wood, bx, 0.3, -8.04, root, 0.01);
    for (const i of [-1, 1]) for (const z of [-9, -7.09]) box(0.07, 0.3, 0.07, M.wood, bx + i * 0.76, 0.15, z);
    box(1.7, 1.02, 0.06, M.wood, bx, 0.56, -9.04, root, 0.014);
    box(1.5, 0.5, 0.02, M.woodL, bx, 0.74, -9.005, root, 0.01);
    cushion(1.56, 0.22, 1.94, sheet, bx, 0.46, -8.03);
    for (const [x, turn] of [[bx - 0.38, 0.08], [bx + 0.36, -0.2]]) cushion(0.62, 0.15, 0.4, sheet, x, 0.62, -8.74).rotation.set(0.18, turn, 0);
    // The blanket thrown back in folds, hanging over the window side
    const fold = new T.PlaneGeometry(1.15, 1.5, 40, 40), fp = fold.attributes.position;
    for (let i = 0; i < fp.count; i++) {
      const x = fp.getX(i), z = fp.getY(i), over = Math.max(0, -0.3 - x);
      const wave = 0.026 * Math.sin(x * 13 + z * 5) + 0.02 * Math.sin(z * 17 - x * 6) + 0.012 * Math.sin(x * 31 + z * 23);
      const hem = 0.05 * Math.max(0, 1 - Math.abs(z - 0.75) * 7);
      fp.setXYZ(i, over ? -0.3 - over * 0.12 - wave * 0.6 : x, 0.64 + wave + hem - over * 1.15, z);
    }
    fold.computeVertexNormals();
    cover.side = T.DoubleSide;
    add(fold, cover, bx - 0.48, 0, -7.85);
    block(bx - 0.85, -9.08, bx + 0.85, -7.02, 0.6, 0x9a978c);

    // A suitcase open on the bed, half packed
    const bag = new T.Group(), bagM = std({ color: 0x4a2b1c, roughness: 0.55 });
    bag.position.set(bx + 0.4, 0.575, -7.62);
    bag.rotation.y = -0.16;
    root.add(bag);
    box(0.64, 0.02, 0.44, bagM, 0, 0.012, 0, bag);
    for (const k of [-1, 1]) { box(0.64, 0.15, 0.018, bagM, 0, 0.08, k * 0.215, bag); box(0.018, 0.15, 0.42, bagM, k * 0.312, 0.08, 0, bag); }
    const lid = new T.Group();
    lid.position.set(0, 0.155, -0.225);
    lid.rotation.x = -0.28;
    bag.add(lid);
    box(0.64, 0.44, 0.018, bagM, 0, 0.22, -0.05, lid);
    for (const k of [-1, 1]) box(0.018, 0.44, 0.06, bagM, k * 0.312, 0.22, -0.02, lid);
    box(0.64, 0.018, 0.06, bagM, 0, 0.432, -0.02, lid);
    for (const [x, y, z, w, d, color] of [[-0.16, 0.05, 0, 0.27, 0.36, 0x5d6b74], [-0.15, 0.1, 0.01, 0.25, 0.33, 0x8f7f66], [-0.16, 0.145, 0, 0.26, 0.3, 0x7a3b3f], [0.15, 0.05, -0.06, 0.27, 0.24, 0x3c4a5c], [0.15, 0.09, -0.05, 0.22, 0.2, 0xc2a24a]])
      cushion(w, 0.05, d, cloth(color), x, y, z, bag).rotation.y = rnd(-0.06, 0.06);     // the last two are a child's
    for (const k of [-0.2, 0.2]) box(0.05, 0.03, 0.012, M.brass, k, 0.13, 0.228, bag, 0.002);

    // Night tables; the lamp has been knocked to the floor and still burns
    for (const x of [bx - 1.1, bx + 1.1]) {
      box(0.42, 0.5, 0.38, M.wood, x, 0.27, -8.87, root, 0.01);
      box(0.36, 0.16, 0.014, M.woodL, x, 0.4, -8.673);
      ball(0.012, M.brass, x, 0.4, -8.66);
      block(x - 0.21, -9.08, x + 0.21, -8.67, 0.53, 0x6b5a48);
    }
    lathe([[0, 0], [0.032, 0], [0.036, 0.11], [0.032, 0.11], [0.028, 0.006], [0, 0.006]], std({ color: 0x7f8c8e, roughness: 0.1 }), bx - 1.05, 0.52, -8.82);
    box(0.13, 0.024, 0.19, std({ color: 0x6b2d2a }), bx - 1.18, 0.533, -8.9).rotation.y = 0.3;
    const fallen = new T.Group();
    fallen.position.set(0.12, 0.13, -8.02);
    fallen.rotation.set(0, 0.75, Math.PI / 2 - 0.12, 'YXZ');
    root.add(fallen);
    lathe([[0, -0.2], [0.075, -0.2], [0.08, -0.185], [0.03, -0.165], [0.045, -0.08], [0.02, 0], [0.012, 0.04]], M.china, 0, 0, 0, fallen);
    const shade = lathe([[0.13, 0.03], [0.085, 0.2]], new T.MeshBasicMaterial({ color: 0xc98f4e, side: T.DoubleSide }), 0, 0, 0, fallen);
    shade.castShadow = false;
    ball(0.028, glowing(0xffe2b0), 0, 0.08, 0, fallen).castShadow = false;

    // Chest of drawers with a mirror, searched or emptied in a hurry
    box(0.44, 0.86, 1, M.wood, 0.67, 0.44, -7.3, root, 0.012);
    for (const [y, out] of [[0.18, 0], [0.44, 0.13], [0.7, 0.05]]) {
      box(0.016, 0.23, 0.92, M.woodL, 0.442 - out, y, -7.3);
      if (out) { box(out, 0.012, 0.86, M.wood, 0.45 - out / 2, y - 0.09, -7.3); for (const k of [-1, 1]) box(out, 0.18, 0.012, M.wood, 0.45 - out / 2, y - 0.01, -7.3 + k * 0.43); }
      for (const k of [-0.25, 0.25]) ball(0.014, M.brass, 0.428 - out, y, -7.3 + k);
    }
    cushion(0.1, 0.07, 0.4, sheet, 0.38, 0.53, -7.15).rotation.z = 0.3;
    block(0.44, -7.81, 0.9, -6.79, 0.87, 0x6b5a48);
    box(0.03, 0.8, 0.74, M.woodD, 0.882, 1.4, -7.3, root, 0.01);
    plane(0.64, 0.7, std({ color: 0x30363a, roughness: 0.1, metalness: 0.45 }), 0.865, 1.4, -7.3, -Math.PI / 2);
    box(0.18, 0.014, 0.23, M.brass, 0.62, 0.878, -7.05).rotation.y = 0.25;     // a photo lying on its face
    for (const [z, h, color] of [[-7.55, 0.09, 0x6d4a5c], [-7.62, 0.13, 0x8a7a4a], [-7.48, 0.06, 0x3f5a5c]]) cyl(0.02, 0.022, h, std({ color, roughness: 0.15 }), 0.76, 0.87 + h / 2, z);

    // Clothes on the floor
    const rag = (x, z, size, color, turn) => {
      const g = new T.PlaneGeometry(size, size * 0.8, 18, 18), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const u = p.getX(i) / size, v = p.getY(i) / size, edge = Math.max(0, 1 - 4.4 * (u * u + v * v));
        p.setXYZ(i, p.getX(i) * (1 + 0.16 * Math.sin(v * 19)), 0.012 + edge * (0.045 + 0.035 * Math.sin(u * 21 + v * 9) + 0.025 * Math.sin(v * 27)), -p.getY(i) * (1 + 0.14 * Math.sin(u * 17)));
      }
      g.computeVertexNormals();
      const m = cloth(color);
      m.side = T.DoubleSide;
      add(g, m, x, 0, z).rotation.y = turn;
    };
    rag(-0.05, -6.55, 0.55, 0x74705f, 0.4);
    rag(-1.35, -6.62, 0.5, 0x5b3b45, 1.9);
    rag(-2.45, -7.55, 0.45, 0x3f4d5a, 2.7);
    const bedRug = plane(2.3, 1.3, M.rug, -1.25, 0.006, -6.75);
    bedRug.rotation.x = -Math.PI / 2;

    // Wardrobe on the window wall, beside the door: seen only once you are inside
    const x0 = -3.19, x1 = -2.62, z0 = -6.86, z1 = -5.46, zc = (z0 + z1) / 2, xc = (x0 + x1) / 2;
    box(0.02, 2.1, 1.4, M.woodD, x0 + 0.01, 1.05, zc);
    for (const z of [z0 + 0.014, z1 - 0.014]) box(x1 - x0, 2.1, 0.028, M.wood, xc, 1.05, z);
    box(x1 - x0 + 0.03, 0.05, 1.46, M.wood, xc + 0.01, 2.12, zc, root, 0.012);
    box(x1 - x0, 0.09, 1.38, M.wood, xc, 0.045, zc);
    solid.push([x0, z0, x1, z1, 2.12]);
    blocker(x0, 0, z0, x0 + 0.04, 2.1, z1, 0x5c4a3a);
    for (const z of [z0, z1 - 0.03]) blocker(x0, 0, z, x1, 2.1, z + 0.03, 0x5c4a3a);
    cyl(0.012, 0.012, 1.34, M.brass, xc, 1.88, zc).rotation.x = Math.PI / 2;
    for (const [z, color, long] of [[-6.72, 0x6d2f3a, 1.05], [-6.6, 0x39465a, 0.85], [-6.49, 0x7c7462, 0.95], [-5.82, 0x4c5a48, 0.9], [-5.7, 0x86604a, 1.1], [-5.58, 0x2f2f36, 1]]) {
      const g = new T.CylinderGeometry(0.05, 0.2, long, 26, 8, true), p = g.attributes.position, m = cloth(color);
      for (let i = 0; i < p.count; i++) {
        const k = 1 + Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 6 + z * 9) * 0.1;
        p.setX(i, p.getX(i) * k);
        p.setZ(i, p.getZ(i) * k * 0.28);
      }
      g.computeVertexNormals();
      m.side = T.DoubleSide;
      add(g, m, xc, 1.78 - long / 2, z);
      cyl(0.004, 0.004, 0.1, M.steel, xc, 1.83, z);
    }
    for (const z of [-6.2, -6.08]) {                                           // two bare hangers in the gap
      for (const k of [-1, 1]) cyl(0.004, 0.004, 0.23, M.steel, xc + k * 0.1, 1.76, z).rotation.z = k * 1.2;
      cyl(0.004, 0.004, 0.4, M.steel, xc, 1.72, z).rotation.z = Math.PI / 2;
      cyl(0.004, 0.004, 0.08, M.steel, xc, 1.84, z);
    }
    // The place on the wardrobe floor: a blanket, a pillow, a bear, a small torch, a drawing
    cushion(0.46, 0.08, 0.8, cloth(0x9a7f42), xc, 0.13, -6.2).rotation.y = 0.05;
    cushion(0.36, 0.11, 0.26, sheet, xc - 0.03, 0.2, -6.56).rotation.set(-0.35, 0.1, 0);
    const fur = std({ color: 0x7a5636, roughness: 1 }), bear = new T.Group();
    bear.position.set(xc + 0.05, 0.17, -5.93);
    bear.rotation.set(0, 1.3, 0.12);
    root.add(bear);
    ball(0.062, fur, 0, 0.06, 0, bear).scale.y = 1.15;
    ball(0.048, fur, 0, 0.165, 0.005, bear);
    for (const k of [-1, 1]) {
      ball(0.018, fur, k * 0.036, 0.205, 0, bear);
      ball(0.026, fur, k * 0.066, 0.085, 0.02, bear).scale.y = 1.5;
      ball(0.028, fur, k * 0.04, 0.015, 0.055, bear).scale.z = 1.6;
      ball(0.005, M.black, k * 0.018, 0.175, 0.05, bear);
    }
    ball(0.018, M.cream, 0, 0.155, 0.046, bear);
    cyl(0.014, 0.014, 0.11, std({ color: 0x9c2a22, roughness: 0.4 }), xc + 0.16, 0.185, -6.33).rotation.set(Math.PI / 2, 0, 0.5);
    const drawing = painted(256, 192, (g, w, h) => {
      g.fillStyle = '#d8d2bf'; g.fillRect(0, 0, w, h);
      g.lineCap = g.lineJoin = 'round';
      const line = (color, thick, ...points) => {
        g.strokeStyle = color; g.lineWidth = thick; g.beginPath();
        points.forEach(([x, y], i) => i ? g.lineTo(x + rnd(-2, 2), y + rnd(-2, 2)) : g.moveTo(x, y));
        g.stroke();
      };
      const who = (x, y, size, color) => {
        g.strokeStyle = color; g.lineWidth = 4; g.beginPath(); g.arc(x, y, size * 0.22, 0, 7); g.stroke();
        line(color, 4, [x, y + size * 0.22], [x, y + size * 0.75]);
        line(color, 4, [x - size * 0.25, y + size * 0.4], [x + size * 0.25, y + size * 0.4]);
        line(color, 4, [x - size * 0.2, y + size * 1.1], [x, y + size * 0.75], [x + size * 0.2, y + size * 1.1]);
      };
      line('#6a5a45', 5, [14, 170], [14, 74], [62, 30], [112, 74], [112, 170], [14, 170]);            // home, two people in it
      who(42, 100, 46, '#a03a5a');
      who(76, 122, 28, '#c08a20');
      line('#2c4f9c', 6, [150, 158], [150, 134], [168, 132], [178, 112], [214, 112], [224, 132], [244, 134], [244, 158], [150, 158]);   // police car, driving away
      for (const x of [172, 222]) { g.strokeStyle = '#26262a'; g.lineWidth = 5; g.beginPath(); g.arc(x, 162, 10, 0, 7); g.stroke(); }
      line('#b8281e', 8, [186, 105], [196, 105]);
      line('#2c4f9c', 8, [198, 105], [208, 105]);
      for (let y = 6; y < 26; y += 5) line('#3a3f52', 3, [120, y], [250, y + rnd(-3, 3)]);
    });
    const paper = plane(0.3, 0.225, std({ map: drawing, roughness: 0.9 }), x0 + 0.024, 0.62, -6.2, Math.PI / 2);
    paper.rotation.z = 0.06;

    // Two slatted leaves; one never shuts by itself
    for (const side of [1, -1]) {
      const g = new T.Group(), w = 0.695;
      g.position.set(x1 + 0.012, 0.1, side > 0 ? z1 : z0);
      for (const x of [0.03, w - 0.03]) box(0.06, 1.98, 0.026, M.wood, x, 0.99, 0, g, 0.004);
      for (const y of [0.04, 0.99, 1.94]) box(w - 0.12, 0.08, 0.024, M.wood, w / 2, y, 0, g, 0.004);
      for (let i = 0; i < 40; i++) {
        const y = 0.112 + i * 0.0435 + (i > 19 ? 0.085 : 0);
        box(w - 0.12, 0.042, 0.007, M.wood, w / 2, y, 0, g, 0).rotation.x = side * 0.62;
      }
      ball(0.017, M.brass, w - 0.035, 1, side * 0.03, g);
      scene.add(g);
      blocker(0, 0, -0.014, w, 1.98, 0.014, 0x6b5a48, g);
      g.userData.side = side;
      closet.leaves.push(g);
    }
  }
  function placeCloset() {
    for (const g of closet.leaves) {
      const s = g.userData.side;
      g.rotation.y = s * (Math.PI / 2 - Math.max(closet.open, s > 0 ? 0 : closet.ajar));
      g.updateMatrixWorld(true);
    }
  }
  placeCloset();

  // ---- Bathroom. Somebody cleaned themselves up here.
  const drape = { open: 0, want: false };                                      // the curtain round the bath
  const drapeCloth = new T.Group();
  const drain = (w, h, draw) => new T.MeshStandardMaterial({ map: painted(w, h, draw), transparent: true, depthWrite: false, roughness: 0.25, polygonOffset: true, polygonOffsetFactor: -2 });
  const jacket = new T.Group();
  {
    const wet = painted(256, 256, g => {
      g.fillStyle = '#77766a'; g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = Math.round(172 + rnd(-16, 12)); g.fillStyle = `rgb(${v - 8},${v},${v - 8})`; g.fillRect(i * 64 + 1.5, j * 64 + 1.5, 61, 61); }
      for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(60,58,40,${rnd(0.1)})`; g.fillRect(rnd(256), rnd(256), rnd(2, 9), rnd(8, 40)); }
    });
    wet.wrapS = wet.wrapT = T.RepeatWrapping;
    const tiled = (w, x, z, ry) => {                                           // tiles up to the shoulder
      const o = plane(w, 1.5, std({ map: wet, roughness: 0.22 }), x, 0.76, z, ry), u = o.geometry.attributes.uv;
      for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w / 0.6, u.getY(i) * 2.5);
    };
    tiled(2.2, 2.14, -6.694, 0);
    tiled(2.38, 3.234, -5.51, -Math.PI / 2);
    tiled(1.51, 1.046, -5.945, Math.PI / 2);
    tiled(1.45, 2.51, -4.326, Math.PI);

    // Bath
    const tub = std({ color: 0xc4c1b2, roughness: 0.16 });
    box(1.7, 0.5, 0.05, tub, 2.38, 0.3, -5.99, root, 0.015, 3);
    box(1.7, 0.5, 0.05, tub, 2.38, 0.3, -6.66, root, 0.015, 3);
    for (const x of [1.555, 3.205]) box(0.05, 0.5, 0.72, tub, x, 0.3, -6.325, root, 0.015, 3);
    box(1.64, 0.05, 0.66, tub, 2.38, 0.14, -6.325);
    box(1.76, 0.03, 0.09, tub, 2.38, 0.555, -5.985, root, 0.012, 3);
    block(1.52, -6.7, 3.24, -5.94, 0.57, 0xc4c1b2);
    cyl(0.014, 0.014, 0.16, M.steel, 3.16, 0.85, -6.32).rotation.z = Math.PI / 2;
    for (const z of [-6.42, -6.22]) cyl(0.022, 0.026, 0.05, M.steel, 3.19, 0.92, z).rotation.z = Math.PI / 2;
    cyl(0.009, 0.009, 1.1, M.steel, 3.2, 1.5, -6.32);
    cyl(0.05, 0.02, 0.05, M.steel, 3.12, 2.05, -6.32).rotation.z = 0.5;
    cyl(0.011, 0.011, 2.2, M.steel, 2.14, 1.98, -5.88).rotation.z = Math.PI / 2;
    const film = new T.PlaneGeometry(1.72, 1.7, 90, 4), fp = film.attributes.position;
    for (let i = 0; i < fp.count; i++) { const u = fp.getX(i); fp.setX(i, u - 0.86); fp.setZ(i, Math.sin(u * 27) * 0.03 + Math.sin(u * 61 + fp.getY(i)) * 0.008); }
    film.computeVertexNormals();
    drapeCloth.position.set(3.24, 1.12, -5.88);
    scene.add(drapeCloth);
    add(film, std({ color: 0xa9ac9c, roughness: 0.5, side: T.DoubleSide }), 0, 0, 0, drapeCloth);

    // Washbasin, cabinet with a mirror, bin
    const sx = 2.35;
    lathe([[0.05, -0.05], [0.1, -0.03], [0.2, 0.05], [0.25, 0.145], [0.25, 0.165], [0.235, 0.16], [0.2, 0.09], [0.13, 0.03], [0, 0.02]], tub, sx, 0.7, -4.58);
    cyl(0.055, 0.075, 0.66, tub, sx, 0.33, -4.55);
    box(0.42, 0.06, 0.1, tub, sx, 0.845, -4.38, root, 0.015, 3);
    cyl(0.011, 0.011, 0.13, M.steel, sx, 0.93, -4.4);
    box(0.02, 0.018, 0.13, M.steel, sx, 0.985, -4.45);
    block(sx - 0.25, -4.84, sx + 0.25, -4.32, 0.88, 0xc4c1b2);
    const pink = plane(0.3, 0.3, drain(128, 128, g => {
      for (let i = 0; i < 26; i++) { const t = rnd(6.3), q = rnd(10, 58); g.strokeStyle = `rgba(${Math.round(rnd(96, 140))},24,20,${rnd(0.12, 0.5)})`; g.lineWidth = rnd(1, 6); g.beginPath(); g.moveTo(64 + Math.cos(t) * q, 64 + Math.sin(t) * q); g.quadraticCurveTo(64 + Math.cos(t + 0.3) * q * 0.6, 64 + Math.sin(t + 0.3) * q * 0.6, 64, 64); g.stroke(); }
    }), sx, 0.755, -4.58);
    pink.rotation.x = -Math.PI / 2;
    box(0.5, 0.62, 0.13, M.white, sx, 1.56, -4.39, root, 0.01);
    const mirror = std({ color: 0x3a4246, roughness: 0.08, metalness: 0.5 });
    plane(0.46, 0.58, mirror, sx, 1.56, -4.457, Math.PI);
    for (const [x, m] of [[sx - 0.13, 0x8d3f34], [sx + 0.15, 0x4f6f7c]]) cyl(0.006, 0.006, 0.15, std({ color: m }), x, 0.94, -4.37).rotation.z = 0.25;
    lathe([[0, 0], [0.03, 0], [0.036, 0.09], [0.031, 0.09], [0.026, 0.006], [0, 0.006]], M.china, sx + 0.15, 0.876, -4.375);
    const binAt = [2.82, -4.52];
    lathe([[0, 0], [0.108, 0], [0.132, 0.28], [0.125, 0.28], [0.1, 0.008], [0, 0.008]], M.steelD, binAt[0], 0, binAt[1]);
    block(binAt[0] - 0.13, binAt[1] - 0.13, binAt[0] + 0.13, binAt[1] + 0.13, 0.28, 0x5b6166);

    // Toilet, towel, mat, light
    lathe([[0, 0], [0.12, 0], [0.11, 0.18], [0.17, 0.36], [0.2, 0.4], [0.15, 0.4], [0.1, 0.25], [0, 0.22]], tub, 2.83, 0, -5.3).scale.x = 1.25;
    box(0.17, 0.36, 0.4, tub, 3.14, 0.62, -5.3, root, 0.02, 3);
    const seat = add(new T.TorusGeometry(0.17, 0.028, 8, 28), M.white, 2.83, 0.42, -5.3);
    seat.rotation.x = Math.PI / 2;
    seat.scale.x = 1.25;
    block(2.58, -5.52, 3.24, -5.08, 0.8, 0xc4c1b2);
    cyl(0.009, 0.009, 0.5, M.steel, 1.1, 1.25, -5.75).rotation.x = Math.PI / 2;
    const towel = new T.PlaneGeometry(0.38, 0.72, 16, 16), tp = towel.attributes.position;
    for (let i = 0; i < tp.count; i++) tp.setZ(i, Math.sin(tp.getX(i) * 26 + tp.getY(i) * 3) * 0.012);
    towel.computeVertexNormals();
    add(towel, pbr('cloth', { color: 0x9b9886, side: T.DoubleSide }), 1.115, 0.9, -5.75).rotation.y = Math.PI / 2;
    const stain = plane(0.3, 0.4, drain(128, 160, (g, w, h) => {
      for (let i = 0; i < 9; i++) { const x = rnd(34, 94), y = rnd(40, 120), q = rnd(10, 32), b = g.createRadialGradient(x, y, 1, x, y, q); b.addColorStop(0, 'rgba(88,16,12,.75)'); b.addColorStop(0.7, 'rgba(96,24,18,.45)'); b.addColorStop(1, 'rgba(96,24,18,0)'); g.fillStyle = b; g.fillRect(0, 0, w, h); }
    }), 1.134, 0.8, -5.75, Math.PI / 2);
    stain.castShadow = false;
    const bathMat = plane(0.8, 0.5, pbr('cloth', { color: 0x5f7a78 }), 2.1, 0.006, -5.62);
    bathMat.rotation.x = -Math.PI / 2;
    ball(0.1, new T.MeshBasicMaterial({ color: 0xcfc9ae }), 2.15, 2.66, -5.35).castShadow = false;
    box(0.012, 0.12, 0.075, M.white, 1.048, 1.25, -5.28);
    box(0.01, 0.03, 0.016, M.white, 1.057, 1.25, -5.28);

    // What was left here depends on what happened (case.js)
    if (CASE.truth === 'husband') {
      const g = new T.PlaneGeometry(0.95, 0.5, 40, 24), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const u = p.getX(i), v = p.getY(i), edge = Math.max(0, 1 - 5 * u * u - 14 * v * v);
        p.setXYZ(i, u + 0.03 * Math.sin(v * 21), 0.18 + 0.1 * edge + edge * (0.035 * Math.sin(u * 17 + v * 9) + 0.025 * Math.sin(v * 31 - u * 6)), v + 0.02 * Math.sin(u * 23));
      }
      g.setIndex(Array.from({ length: g.index.count / 3 }, (_, i) => [g.index.array[i * 3], g.index.array[i * 3 + 1], g.index.array[i * 3 + 2]]).flat());
      g.computeVertexNormals();
      add(g, pbr('cloth', { color: 0x3f4f66, side: T.DoubleSide, roughness: 0.5 }), 2.35, 0, -6.33);
      const tag = plane(0.12, 0.05, std({ map: painted(128, 52, (g, w, h) => { g.fillStyle = '#d8d3c2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a2b22'; g.lineWidth = 5; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = '#8a2b22'; g.font = 'bold 32px sans-serif'; g.textAlign = 'center'; g.fillText('PAUL', w / 2, 37); }) }), 2.25, 0.315, -6.26);
      tag.rotation.set(-1.25, 0, 0.15);
    } else if (CASE.truth === 'brother') {
      const slip = plane(0.1, 0.15, std({ map: painted(100, 150, (g, w, h) => {
        g.fillStyle = '#d6c98a'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a2418'; g.textAlign = 'center';
        g.font = 'bold 20px sans-serif'; g.fillText('PAWN', 50, 26); g.font = '13px sans-serif'; g.fillText('1 ring, gold', 50, 56); g.fillText('$ 40.00', 50, 78); g.font = 'italic 18px serif'; g.fillText('D. Reyes', 50, 122);
      }) }), 1.95, 0.012, -5.1);
      slip.rotation.set(-Math.PI / 2, 0, 0.5);
    } else {
      const [bx, bz] = binAt;
      cushion(0.13, 0.05, 0.11, std({ color: 0xc9c7bd, roughness: 0.9 }), bx, 0.25, bz);
      add(new T.TorusGeometry(0.045, 0.004, 6, 24), std({ color: 0x8d2a22, roughness: 0.2 }), bx + 0.01, 0.285, bz).rotation.x = Math.PI / 2;
      cyl(0.006, 0.006, 0.09, std({ color: 0xb9c4c6, roughness: 0.1 }), bx - 0.02, 0.29, bz + 0.03).rotation.set(Math.PI / 2, 0, 0.7);
      box(0.03, 0.012, 0.012, std({ color: 0x3f7f9c }), bx - 0.045, 0.292, bz + 0.055);
    }
  }

  // ---- Blood on the kitchen floor
  {
    const pool = plane(0.7, 0.7, drain(256, 256, g => {
      g.fillStyle = '#3a0705';
      for (let i = 0; i < 16; i++) { g.beginPath(); g.ellipse(128 + rnd(-34, 34), 128 + rnd(-26, 26), rnd(12, 34), rnd(9, 24), rnd(3), 0, 7); g.fill(); }
      for (let i = 0; i < 34; i++) { const t = rnd(6.3), q = rnd(50, 120); g.beginPath(); g.ellipse(128 + Math.cos(t) * q, 128 + Math.sin(t) * q, rnd(1, 5), rnd(1, 4), t, 0, 7); g.fill(); }
    }), 2.42, 0.004, -0.95);
    pool.rotation.x = -Math.PI / 2;
    const drops4 = plane(1.5, 0.3, drain(384, 80, g => { g.fillStyle = '#3a0705'; for (let i = 0; i < 13; i++) { g.beginPath(); g.ellipse(14 + i * 28 + rnd(-6, 6), 40 + rnd(-16, 16), rnd(2, 5), rnd(2, 4), 0, 0, 7); g.fill(); } }), 1.3, 0.004, -1.35);
    drops4.rotation.set(-Math.PI / 2, 0, 0.42);
  }

  // ---- What shows of the neighbours' homes
  for (const [x, coat, rugColor] of [[-1.6, M.coat2, 0x7a5a4a], [2, M.coat, 0x4a5058]]) {
    box(0.62, 0.8, 0.3, M.wood, x + 0.4, 0.4, 3.53, root, 0.01);
    box(0.36, 0.46, 0.02, M.woodD, x + 0.4, 1.5, 3.69);
    plane(0.3, 0.4, std({ color: 0x6b6250 }), x + 0.4, 1.5, 3.677, Math.PI);
    lathe([[0.05, 0], [0.03, 0.08], [0.06, 0.16], [0.03, 0.24]], M.china, x + 0.28, 0.8, 3.5);
    box(0.06, 0.012, 0.045, M.red, x + 0.52, 0.807, 3.46, root, 0);             // a matchbook
    const g = new T.CylinderGeometry(0.08, 0.18, 0.9, 20, 4, true);
    g.scale(0.5, 1, 1);
    add(g, coat, x - 0.86, 1.3, 3.25);
    const m = plane(1.1, 0.7, pbr('carpet', { color: rugColor }), x, 0.005, 3);
    m.rotation.x = -Math.PI / 2;
  }

  // ---- Other places, far off to the side (motel.js, bar.js)
  const kit = { T, M, std, pbr, glowing, rnd, root, scene, wall, blocker, block, solid, walls, add, box, cushion, cyl, ball, lathe, plane, painted, drain, tiles, frame, makeDoor, shutDoor, windowAt };
  const places = { motel: buildMotel(kit), bar: buildBar(kit), precinct: buildPrecinct(kit), road: buildRoad(kit) };
  const away = p => Object.values(places).find(q => Math.abs(p.x - q.X) < 50);          // the place this point belongs to, if it is not the building of 4C

  // ---- Lights that belong to the building. Their shadows are drawn only when something moves, one light a frame.
  // Only three of them burn at a time, those that can be seen from where the officer is: every lamp costs time on every pixel,
  // and a changing number of them would make the graphics card stop and prepare all materials again.
  function pointLight(color, power, reach, x, y, z) {
    const l = new T.PointLight(color, power, reach, 1.5);
    l.position.set(x, y, z);
    l.castShadow = true;
    l.shadow.mapSize.set(1024, 1024);
    l.shadow.bias = -0.002;
    l.shadow.normalBias = 0.035;                       // or surfaces lit at a low angle get stripes
    l.shadow.autoUpdate = false;
    l.shadow.needsUpdate = true;
    l.power4 = power;
    l.presence = 1;                                    // fades to 0 while another light takes its place
    l.dirty = false;
    scene.add(l);
    return l;
  }
  const tube = pointLight(0xe3e8c8, 0.5, 8, 1.5, 2.45, 1.1);
  const lamp = pointLight(0xffc98a, 0, 7, 3.02, 1.78, -2.2);                    // over the kitchen table
  const street = pointLight(0x7f9bc8, 0.07, 6, -5.25, 1.75, -2.7);             // what comes in through the window
  const carLight = pointLight(0xf3ead0, 0.42, 5, 5.4, 2.2, 1.1);
  const yard = pointLight(0x7f9bc8, 0.07, 6, -2.8, 1.75, -8.1);                 // the bedroom window
  const bedLamp = pointLight(0xffb873, 0.42, 5.5, 0.05, 0.2, -7.92);            // the lamp on the bedroom floor
  const bathLamp = pointLight(0xdfe6cf, 0.45, 5, 2.15, 2.5, -5.35);
  bathLamp.on = false;
  const visitor = pointLight(0xffd2a0, 0.8, 4.5, 0, 1.98, 2.27);                   // in the doorway of a neighbour who has opened
  const lights = [tube, lamp, street, carLight, yard, bedLamp, bathLamp, visitor], burning = [tube, carLight, street];
  lamp.power4 = 0.85;
  for (const l of lights) if (!burning.includes(l)) { l.visible = false; l.presence = 0; }
  const redraw = () => { for (const l of lights) l.dirty = true; };
  function chooseLights(officer) {
    // The first three that apply, most important first: the room's own, then whatever shines in through open doors.
    const far = away(officer);
    if (far) return far.choose(officer).concat(far.lights).filter((l, i, all) => l && all.indexOf(l) === i).slice(0, 3);
    const at = whereIs(officer), out = front.open > 0;
    const kitchen = lamp.on && lamp, bed = bedroom.open > 0 && bedLamp, bath = bathroom.open > 0 && bathLamp.on && bathLamp;
    const list = {
      landing: [tube, homeOpen() && visitor, (officer.x > 4.5 || lift.slide > 0) && carLight, out && kitchen, out && bed, out && bath],
      bedroom: [bedLamp, ...(bed ? [out && tube, kitchen, bath] : []), yard],
      bath: [bathLamp.on && bathLamp, ...(bathroom.open > 0 ? [kitchen, bed, out && tube] : [])],
      flat: officer.x < -0.97 ? [out && tube, kitchen, bed, street] : [out && tube, kitchen, bed, bath, street]
    }[at];
    return [...new Set([...list, street, yard, tube, bedLamp].filter(Boolean))].slice(0, 3);
  }
  let bolt = 0;
  function moveLights(dt, time, officer) {
    const wanted = chooseLights(officer);
    burning.forEach((l, i) => {
      if (wanted.includes(l)) { l.presence = Math.min(1, l.presence + dt * 8); return; }
      l.presence -= dt * 8;
      if (l.presence > 0) return;
      const next = wanted.find(w => !burning.includes(w));
      l.visible = false;
      l.presence = 0;
      next.visible = true;
      // It takes over the shadow map too, and draws its own shadows into it: a map for every lamp would fill the graphics memory.
      next.shadow.map = l.shadow.map;
      l.shadow.map = null;
      next.shadow.needsUpdate = true;
      next.dirty = false;
      burning[i] = next;
    });
    for (const l of burning) l.intensity = l.power4 * l.presence;
    // Lightning: two quick flashes in the windows.
    bolt = Math.max(0, bolt - dt);
    const flash = bolt > 0.4 || (bolt > 0.06 && bolt < 0.28) ? Math.min(1, bolt * 3) : 0;
    street.intensity *= 1 + 13 * flash;
    yard.intensity *= 1 + 13 * flash;
    for (const name in places) { places[name].moon.intensity *= 1 + 9 * flash; places[name].dim(); }
    glass.color.setScalar(0.47 + 1.6 * flash);
    if (!lamp.on) lamp.intensity = 0;
    if (!bathLamp.on) bathLamp.intensity = 0;
    if (Math.sin(time * 37) * Math.sin(time * 5.3) * Math.sin(time * 0.71) > 0.72) tube.intensity *= 0.45;     // a tired tube
    const stale = burning.find(l => l.dirty);
    if (stale) {
      stale.dirty = false;
      stale.shadow.needsUpdate = true;
      burning.push(burning.splice(burning.indexOf(stale), 1)[0]);              // the others first next time
    }
  }
  setTimeout(redraw, 500);

  // ---- Fewer, bigger meshes: everything fixed is merged by material, separately for each part of the map,
  // so that a part behind a shut door need not be drawn. What stands on a border belongs to 'all'.
  const parts = { landing: [], flat: [], bedroom: [], bath: [], homes: [], all: [] };
  for (const name in places) for (const part of places[name].parts) parts[part] = [];
  function partOf(g) {
    g.computeBoundingBox();
    const { min, max } = g.boundingBox;
    const far = away(min);
    if (far) return far.partOf(min, max);
    if (min.z > 2.25) return 'homes';
    if (min.x > 0.95 && max.z < -4.25) return 'bath';
    return min.z > -0.05 ? 'landing' : max.z < -5.28 && max.x < 0.98 ? 'bedroom' : min.z > -5.25 && max.z < -0.1 ? 'flat' : 'all';
  }
  // Materials that differ only in colour become one, with the colour kept in the geometry: fewer separate things to draw.
  const shared = new Map();
  function share(m) {
    if (!m.isMeshStandardMaterial) return m;
    const key = [m.map, m.normalMap, m.roughnessMap].map(t => t ? t.uuid : '').concat(m.roughness, m.metalness, m.side).join();
    if (!shared.has(key)) {
      const one = m.clone();
      one.color.set(0xffffff);
      one.vertexColors = true;
      one.shadowSide = T.DoubleSide;                    // walls stop light at the side it comes from, or it leaks out along the corners
      shared.set(key, one);
    }
    return shared.get(key);
  }
  function merge(group) {
    group.updateMatrixWorld(true);
    const back = group.matrixWorld.clone().invert(), lots = new Map(), gone = [];
    group.traverse(o => {
      if (!o.isMesh || o.userData.keep) return;
      const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      g.applyMatrix4(back.clone().multiply(o.matrixWorld));
      const part4 = group === root ? partOf(g) : 'all';
      const many = Array.isArray(o.material), pieces = many ? o.geometry.groups : [{ start: 0, count: g.attributes.position.count, materialIndex: 0 }];
      for (const part of pieces) {
        const own = many ? o.material[part.materialIndex] : o.material, m = share(own), key = m.uuid + o.castShadow + part4;
        if (!lots.has(key)) lots.set(key, { m, part4, shadow: o.castShadow, list: [] });
        lots.get(key).list.push([g, part.start, part.count, own.color]);
      }
      gone.push(o);
    });
    for (const o of gone) o.parent.remove(o);
    const made = [];
    for (const { m, part4, shadow, list } of lots.values()) {
      const total = list.reduce((n, l) => n + l[2], 0), g = new T.BufferGeometry();
      for (const [name, size] of [['position', 3], ['normal', 3], ['uv', 2]]) {
        const data = new Float32Array(total * size);
        let at = 0;
        for (const [from, start, count] of list) { data.set(from.attributes[name].array.subarray(start * size, (start + count) * size), at); at += count * size; }
        g.setAttribute(name, new T.BufferAttribute(data, size));
      }
      if (m.vertexColors) {
        const data = new Float32Array(total * 3);
        let at = 0;
        for (const [, , count, color] of list) for (let i = 0; i < count; i++, at += 3) color.toArray(data, at);
        g.setAttribute('color', new T.BufferAttribute(data, 3));
      }
      const mesh = new T.Mesh(g, m);
      mesh.castShadow = shadow;
      mesh.receiveShadow = true;
      group.add(mesh);
      made.push(mesh);
      parts[part4].push(mesh);
    }
    return made;
  }
  const shootable = [...merge(root), ...merge(leaf), ...merge(bedLeaf), ...merge(bathLeaf), ...Object.values(homes).flatMap(h => merge(h.leaf)), ...merge(drapeCloth), ...closet.leaves.flatMap(merge), ...Object.values(places).flatMap(q => q.leaves).flatMap(merge), ...liftLeaves.flatMap(merge), ...Object.values(places).flatMap(q => q.hits || [])];

  // ---- Doors that move
  const hear = (name, options) => { if (sound && sound.play) sound.play(name, options); };
  // held, aside: what stops the officer with the door shut and open; way: where nobody may stand while it shuts.
  const swinging = [];
  function swingDoor(leaf, knob, max, turn, held, aside, way) {
    const d = { open: 0, want: false, leaf, max, turn, held, aside, at4: solid.push(held) - 1, moving: false };
    d.thing = { at: () => leaf.localToWorld(new T.Vector3(knob, 1.15, 0)), text: () => d.want ? 'Close' : 'Open', use(officer) {
      if (d.want && officer.x > way[0] && officer.x < way[2] && officer.z > way[1] && officer.z < way[3]) return;
      d.want = !d.want;
      if (d.want) hear('door_open', { volume: 0.5 });
      hear('hinge', { volume: d.want ? 0.22 : 0.12, delay: 0.2 });
    } };
    swinging.push(d);
    return d;
  }
  const front = swingDoor(leaf, 0.75, 1.62, open => open, [-0.5, -0.09, 0.5, 0, 2.1], [-0.55, -1.08, -0.44, -0.06, 2.1], [-0.9, -1.4, 0.9, 0.35]);
  const bedroom = swingDoor(bedLeaf, 0.68, 1.85, open => Math.PI - open, [-0.45, -5.31, 0.45, -5.21, 2.1], [0.42, -6.16, 0.78, -5.32, 2.1], [-0.9, -6.6, 0.9, -4.85]);
  const bathroom = swingDoor(bathLeaf, 0.5, 1.5, open => Math.PI / 2 - open, [0.92, -5.1, 1.02, -4.4, 2.1], [1.04, -4.5, 1.72, -4.33, 2.1], [0.2, -5.4, 1.85, -4]);
  const homeOpen = () => Object.values(homes).some(h => h.open > 0);
  function whereIs(p) { const far = away(p); return far ? far.whereIs(p) : p.z > 0 ? 'landing' : p.x > 0.97 && p.z < -4.26 ? 'bath' : p.z < -5.26 ? 'bedroom' : 'flat'; }
  function moveDoors(dt) {
    for (const h of Object.values(homes)) {
      const goal = h.want ? 1.15 : 0;
      if (h.open === goal) continue;
      if (h.want && !h.open) { visitor.position.x = h.x - 0.3; hear('door_open', { volume: 0.45 }); hear('hinge', { volume: h.squeak ? 0.35 : 0.12, delay: 0.15 }); }
      h.open += Math.sign(goal - h.open) * Math.min(Math.abs(goal - h.open), dt * (h.want ? 0.9 : 1.8));
      h.leaf.rotation.y = Math.PI + h.open;
      h.leaf.updateMatrixWorld(true);
      if (!h.open) hear('door_close', { volume: 0.5 });
      redraw();
    }
    const spread = drape.want ? 1 : 0;
    if (drape.open !== spread) {
      drape.open += Math.sign(spread - drape.open) * Math.min(Math.abs(spread - drape.open), dt * 1.9);
      const k = drape.open * drape.open * (3 - 2 * drape.open);
      drapeCloth.scale.set(1 - 0.78 * k, 1, 1 + k * 0.9);
      redraw();
    }
    for (const d of swinging) {
      const goal = d.want ? d.max : 0;
      if (d.open === goal) continue;
      d.open += Math.sign(goal - d.open) * Math.min(Math.abs(goal - d.open), dt * (d.want ? 0.5 + 1.3 * Math.sin(Math.min(1, d.open / d.max) * Math.PI) : 2.2));
      d.leaf.rotation.y = d.turn(d.open);
      if (!d.open) hear('door_close', { volume: 0.6 });
      d.leaf.updateMatrixWorld(true);
      solid[d.at4] = d.open < 1.15 ? d.held : d.aside;
      redraw();
    }
    const goal = closet.want ? 1.5 : 0;
    if (closet.open !== goal) {
      closet.open += Math.sign(goal - closet.open) * Math.min(Math.abs(goal - closet.open), dt * (closet.want ? 0.35 + 1.5 * Math.sin(Math.min(1, closet.open / 1.5) * Math.PI) : 2));
      if (!closet.want) closet.ajar = Math.min(closet.ajar, closet.open);
      placeCloset();
      redraw();
    }
  }
  parts.bedroom.push(...closet.leaves);
  parts.bath.push(drapeCloth);
  let shown = '';
  function showParts(officer) {
    const at = whereIs(officer);
    const far = away(officer), see = far ? far.see(officer) : {
      landing: at === 'landing' || front.open > 0,
      flat: at === 'flat' || (at === 'landing' ? front : at === 'bath' ? bathroom : bedroom).open > 0,
      bath: at === 'bath' || bathroom.open > 0,
      homes: at === 'landing' && homeOpen(),
      bedroom: at === 'bedroom' || (bedroom.open > 0 && (at === 'flat' || at === 'bath' || front.open > 0))
    };
    const now = Object.values(see).join();
    if (now === shown) return;
    shown = now;
    for (const name in parts) if (name !== 'all') for (const o of parts[name]) o.visible = !!see[name];
    redraw();
  }
  const things = [
    front.thing, bedroom.thing,
    { at: () => closet.want ? new T.Vector3(-2.05, 1.15, -5.5) : new T.Vector3(-2.6, 1.15, -6.16), text: () => closet.want ? 'Close wardrobe' : 'Open wardrobe', use() {
      closet.want = !closet.want;
      hear('hinge', { volume: closet.want ? 0.3 : 0.15 });
    } },
    { at: () => new T.Vector3(1.05, 1.25, -1.08), text: () => 'Light switch', use() { switchLamp(); } },
    bathroom.thing,
    { at: () => new T.Vector3(1.05, 1.25, -5.28), text: () => 'Light switch', use() { bathLamp.on = !bathLamp.on; hear(bathLamp.on ? 'switch_on' : 'switch_off', { volume: 0.8 }); } },
    { at: () => new T.Vector3(drape.want ? 3.05 : 2.35, 1.2, -5.93), text: () => drape.want ? 'Close curtain' : 'Open curtain', use() { drape.want = !drape.want; hear('grip_1', { volume: 0.5, rate: 0.7 }); hear('hinge', { volume: 0.06, rate: 1.8 }); } },
    ...[['4A', -1.6, 2.2], ['4E', 2, 2.2], ['4B', -3, 0], ['4D', 3.1, 0]].map(([label, x, z]) => ({ at: () => new T.Vector3(x, 1.35, z), text: () => 'Knock', use() { talk.knock(label); } }))
  ];
  // How much building light there is where the officer stands, 0..1. In the dark nothing can be found without a flashlight.
  function brightness(p) {
    const far = away(p);
    if (far) return far.brightness(p);
    const at = whereIs(p);
    if (at === 'bath') return bathLamp.on ? 0.6 : 0;
    if (at === 'bedroom') return 0.3;
    if (at === 'landing') return p.x > 4.55 ? 0.68 : 0.62;
    if (p.x > 1) return lamp.on ? 0.6 : 0;
    return p.x < -0.9 ? 0 : (lamp.on ? 0.25 : 0) + (front.open > 0.8 && p.z > -2.5 ? 0.2 : 0);
  }

  // Things to look at: where, and which clue of case.js.
  const look = (id, x, y, z, seen = () => true) => things.push({ at: () => new T.Vector3(x, y, z), reach: 2.3, seen: () => seen() && (glow > 0 || brightness(body) > 0.2), text: () => CASE.clues[id].name, use() { talk.look(id); } });
  look('blood', 2.42, 0, -0.95);
  look('cups', 2.75, 0.84, -2.15);
  look('knife', 4.47, 1.05, -4);
  look('calls', 0.74, 0.82, -3.3);
  look('suitcase', -0.85, 0.7, -7.62);
  look('photo', 0.62, 0.88, -7.05);
  look('nest', -2.9, 0.3, -6.2, () => closet.open > 0.8);
  look('sink', 2.35, 0.8, -4.58);
  if (CASE.truth === 'husband') look('trace', 2.35, 0.25, -6.33, () => drape.open > 0.7);
  else if (CASE.truth === 'brother') look('trace', 1.95, 0, -5.1);
  else look('trace', 2.82, 0.28, -4.52);

  for (const name in places) {
    const q = Object.assign(places[name], places[name].wire({ pointLight, swingDoor, things, look, hear }));
    lights.push(...q.lights);
    for (const l of q.lights) { l.visible = false; l.presence = 0; }
    parts[q.parts[0]].push(q.rain, ...(q.kept || []));     // kept: what a place has built outside the merged map
    for (const [part, o] of q.also || []) parts[part].push(o);
  }

  // ---- The lift. It brings the officer up once, then waits on this floor; the doors close behind him.
  const liftShut = [4.5, 0.6, 4.6, 1.6, 2.1], nowhere = [99, 99, 99, 99, 0], liftAt = solid.push(liftShut) - 1;
  const lift = { slide: 0, want: false, ride: -1, idle: 0, floor: 1, way: 1, leaving: false };   // ride: seconds under way, -1 standing; way: 1 up, -1 down
  const RIDE = 7.2;                                                           // seconds, with a soft start and stop
  showFloor('1');
  function moveLift(dt, officer) {
    if (lift.ride >= 0) {
      lift.ride += dt;
      const t = Math.min(1, lift.ride / (RIDE - 0.7)), soft = 0.16;
      const way = t < soft ? t * t / (2 * soft) : t > 1 - soft ? 1 - soft - (1 - t) * (1 - t) / (2 * soft) : t - soft / 2;
      const height = 3 * way / (1 - soft);                                    // floors climbed
      shaftPicture.offset.y = lift.way > 0 ? height % 1 : (3 - height) % 1;
      const floor = lift.way > 0 ? Math.min(4, 1 + Math.floor(height + 0.2)) : Math.max(1, 4 - Math.floor(height + 0.2));
      if (floor !== lift.floor) showFloor(String(lift.floor = floor));
      if (lift.ride > RIDE) {
        lift.ride = -1;
        if (sound && sound.ding) sound.ding();
        if (lift.way < 0) { lift.way = 1; car.getIn(); return; }
        shaft.visible = false;
        setLift(true);
      }
    }
    if (lift.leaving && !lift.slide) {                       // shut: down to the street
      lift.leaving = false;
      Object.assign(lift, { ride: 0, way: -1 });
      shaft.visible = true;
    }
    const near = officer.x > 3.7 && officer.x < 4.95;
    lift.idle = lift.want && !near && officer.x < 4.5 ? lift.idle + dt : 0;
    if (lift.idle > 4) setLift(false);
    if (!lift.leaving && !lift.want && lift.slide > 0 && near && officer.z > 0.4 && officer.z < 1.8) setLift(true);    // somebody in the way
    const goal = lift.want ? 1 : 0;
    if (lift.slide === goal) return;
    lift.slide += Math.sign(goal - lift.slide) * Math.min(Math.abs(goal - lift.slide), dt / 2);
    const s = lift.slide * lift.slide * (3 - 2 * lift.slide);
    for (const g of liftLeaves) g.position.z = 1.1 + g.userData.side * (0.25 + 0.47 * s);
    solid[liftAt] = lift.slide > 0.85 ? nowhere : liftShut;
    redraw();
  }
  function setLift(open) {
    if (lift.want === open) return;
    lift.want = open;
    lift.idle = 0;
    hear('lift_door', { volume: 0.5 });
  }
  things.push(
    { at: () => new T.Vector3(4.48, 1.17, 1.87), text: () => 'Call lift', use() { setLift(true); } },
    { at: () => new T.Vector3(4.63, 1.2, 0.5), text: () => lift.ride >= 0 ? (lift.way > 0 ? 'Going up' : 'Going down') : 'Down to the car', use(officer) {
      if (lift.ride >= 0 || lift.leaving) return;
      officer.x = Math.max(officer.x, 4.95);                 // clear of the doors
      lift.leaving = true;
      setLift(false);
    } });

  function switchLamp() {
    lamp.on = !lamp.on;
  }
  lamp.on = false;

  // Is there a wall or a shut door between the eye and a thing? The last few centimetres do not count: things hang on walls.
  function hidden(eye, way, far) {
    const shut = swinging.filter(d => d.open < 0.6).map(d => d.held);
    if (lift.slide < 0.5) shut.push(liftShut);
    const from = eye.toArray(), step = way.toArray(), end = far - 0.08;
    return [...walls, ...shut.map(b => [b[0], 0, b[1], b[2], b[4], b[3]])].some(b => {
      let near = 0, last = end;
      for (let i = 0; i < 3; i++) {
        if (Math.abs(step[i]) < 1e-6) { if (from[i] < b[i] || from[i] > b[i + 3]) return false; continue; }
        const p = (b[i] - from[i]) / step[i], q = (b[i + 3] - from[i]) / step[i];
        near = Math.max(near, Math.min(p, q));
        last = Math.min(last, Math.max(p, q));
      }
      return near < last;
    });
  }

  // What the officer is looking at within arm's reach.
  function lookedAt(eye, way) {
    let best = null, score = 0.88;
    for (const t of things) {
      const to = t.at().sub(eye), far = to.length();
      if (far > (t.reach || 1.7) || t.seen && !t.seen()) continue;
      const s = to.divideScalar(far).dot(way);
      if (s > score && !hidden(eye, to, far)) { score = s; best = t; }
    }
    return best;
  }

  function nearest(box, x, z) { return [Math.max(box[0], Math.min(box[2], x)), Math.max(box[1], Math.min(box[3], z))]; }
  let nextRain = 0;
  return {
    shootable, blockers, lamp, homes, whereIs, folk: Object.assign({}, ...Object.values(places).map(q => q.folk)),
    get doors() { return { front: front.open > 0, bedroom: bedroom.open > 0, bathroom: bathroom.open > 0, closet: closet.want, drape: drape.want }; },
    lightning() { bolt = 0.5; },
    redraw, switchLamp, lookedAt, desk: places.precinct.desk,
    get loaded() { return !loading; },                  // all pictures are in
    // Calls draw once with the three lamps that burn, every shadow drawn anew.
    allShadows(draw) {
      for (const l of burning) l.shadow.needsUpdate = true;
      draw();
    },
    // Moves a standing body out of walls and furniture.
    push(p, radius) {
      for (let pass = 0; pass < 2; pass++) for (const box of solid) {
        const [x, z] = nearest(box, p.x, p.z), dx = p.x - x, dz = p.z - z, far = Math.hypot(dx, dz);
        if (far >= radius) continue;
        if (far > 1e-5) { p.x = x + dx / far * radius; p.z = z + dz / far * radius; continue; }
        const out = [[p.x - box[0], -1, 0], [box[2] - p.x, 1, 0], [p.z - box[1], 0, -1], [box[3] - p.z, 0, 1]].sort((a, b) => a[0] - b[0])[0];
        p.x += out[1] * (out[0] + radius);
        p.z += out[2] * (out[0] + radius);
      }
    },
    inside: (x, y, z) => solid.some(b => y < b[4] && x > b[0] && x < b[2] && z > b[1] && z < b[3]),
    brightness,
    get riding() { return lift.ride >= 0 && lift.ride < RIDE - 0.7; },
    // How far the ride pushes the officer down or up, in metres: heavier at the start, lighter at the stop.
    get sway() {
      const far = away(body);
      if (far) return far.ground ? far.ground(body) : 0;
      if (lift.ride < 0) return 0;
      const hit = (at, size) => { const t = lift.ride - at; return t > 0 ? size * Math.sin(Math.min(1, t / 0.9) * Math.PI) : 0; };
      return lift.way * (hit(0.05, -0.022) + hit(RIDE - 1.6, 0.02)) + (this.riding ? Math.sin(lift.ride * 13) * 0.0006 : 0);
    },
    // From the street: the officer stands in the lift, facing its doors, and it goes up.
    ride() {
      if (lift.ride >= 0 || lift.floor !== 1) return;
      Object.assign(lift, { ride: 0, way: 1 });
      shaft.visible = true;
      body.set(5.45, 0, 1.1);
      camera.rotation.set(0, Math.PI / 2, 0);
      belt.show();
    },
    // From the car: the officer stands beside it.
    arriveAt(name) {
      body.set(places[name].arrive[0], 0, places[name].arrive[1]);
      camera.rotation.set(0, 0, 0);
      belt.show();
      redraw();
    },
    update(dt, time, officer) {
      for (const name in places) places[name].rain.material.uniforms.time.value = time;
      moveLift(dt, officer);
      moveDoors(dt);
      showParts(officer);
      moveLights(dt, time, officer);
      if (time > nextRain && officer.z < 1.2 && (front.open > 0 || officer.z < 0)) { rain(time); nextRain = time + 0.11; }
    }
  };
}
