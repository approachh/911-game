// Cars seen from outside: the patrol car (every place) and the inside of the saloon that was left on Route 9.
// The patrol car the officer sits in is another one, in car.js. All cars point to -z in their own group; x = 0 is the middle, y = 0 the road.
function carKit(kit) {
  const { T, std, painted, glowing } = kit;
  // A sheet from rows of points. Every sheet faces away from the point mid (inner: towards it), or its shadow falls on itself.
  function shape(rows, uv) {
    const p = [], u = [], n = rows[0].length;
    rows.forEach((row, i) => row.forEach((v, j) => { p.push(...v); u.push(...(uv ? uv(i / (rows.length - 1), j / (n - 1)) : [0, 0])); }));
    const g = new T.BufferGeometry(), index = [];
    for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j + 1 < n; j++) { const a = i * n + j; index.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
  }
  function face(g, mid, inner = false) {
    const p = g.attributes.position, n = g.attributes.normal;
    let sum = 0;
    for (let i = 0; i < p.count; i++) sum += (p.getX(i) - mid[0]) * n.getX(i) + (p.getY(i) - mid[1]) * n.getY(i) + (p.getZ(i) - mid[2]) * n.getZ(i);
    if (sum < 0 !== inner) { const all = Array.from(g.index.array); for (let i = 0; i < all.length; i += 3) [all[i], all[i + 1]] = [all[i + 1], all[i]]; g.setIndex(all); g.computeVertexNormals(); }
    return g;
  }
  const sheet = (parent, rows, m, { mid = [0, 0.7, 0], inner, uv } = {}) => kit.add(face(shape(rows, uv), mid, inner), m, 0, 0, 0, parent);
  // A bar from one point to another: square (w by d), or round when d is missing.
  function bar(parent, a, b, w, d, m) {
    const p = new T.Vector3(...a), q = new T.Vector3(...b), l = p.distanceTo(q);
    const o = kit.add(d ? new T.BoxGeometry(w, l, d) : new T.CylinderGeometry(w / 2, w / 2, l, 10), m, 0, 0, 0, parent);
    o.position.copy(p).lerp(q, 0.5);
    o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), q.sub(p).normalize());
    return o;
  }
  // A side view, points [z, y], as wide as the car or a part of it.
  function slab(parent, points, width, m, x = 0, b = 0.012) {
    const g = new T.ExtrudeGeometry(new T.Shape(points.map(p => new T.Vector2(...p))), { depth: width - b * 2, bevelThickness: b, bevelSize: b * 0.8, bevelSegments: 2 });
    g.translate(0, 0, -(width - b * 2) / 2);
    g.rotateY(-Math.PI / 2);
    return kit.add(g, m, x, 0, 0, parent);
  }
  // A window cut from a picture of many small things: at is [x, y, w, h] in pixels.
  const cut = (g, at, size) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (at[0] + u.getX(i) * at[2]) / size[0], 1 - (at[1] + (1 - u.getY(i)) * at[3]) / size[1]); return g; };
  function wheel(parent, s, x, z, r, m) {
    // The tyre is turned from its cross-section: bulging sides, square shoulders, two grooves in the tread. Nothing here has a picture.
    const half = [[r - 0.135, 0.07], [r - 0.105, 0.098], [r - 0.06, 0.107], [r - 0.022, 0.1], [r - 0.004, 0.083], [r, 0.07], [r, 0.04], [r - 0.009, 0.037], [r - 0.009, 0.027], [r, 0.024]];
    const tyre = kit.add(new T.LatheGeometry([...half.map(([a, b]) => new T.Vector2(a, -b)), ...half.map(([a, b]) => new T.Vector2(a, b)).reverse()], 40), m.tyre, s * x, r - 0.01, z, parent); tyre.rotation.z = Math.PI / 2;
    const side = (a, b, h, mat, at, n) => { const o = kit.add(new T.CylinderGeometry(a, b, h, n), mat, s * at, r - 0.01, z, parent); o.rotation.z = -s * Math.PI / 2; return o; };
    side(r - 0.12, r - 0.12, 0.05, m.rim, x + 0.05, 28);
    side(0.055, 0.085, 0.05, m.cap, x + 0.085, 18);
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283, o = side(0.021, 0.021, 0.054, m.tyre, x + 0.052, 8); o.position.y += Math.sin(a) * 0.145; o.position.z += Math.cos(a) * 0.145; }
  }
  return { T, std, painted, glowing, sheet, bar, slab, cut, wheel, shape, face };
}

// ---- The patrol car: a big black and white saloon, 4.8 m long. Returns where its lamps are, [x, y, z] of the right one.
const CRUISER = { front: [0.63, 0.625, -2.43], back: [0.66, 0.76, 2.43] };
// door, axles, bar: for a car that moves (arrival.js): the group that becomes the driver's door, the groups of the two axles, and a list
// for the two halves of the light bar. Without them everything is one solid piece.
function buildCruiser(kit, g, { unit = OFFICER.unit, lit = false, door, axles, bar: flashing } = {}) {
  const { T, std, painted, glowing, sheet, bar, slab, cut, wheel, shape, face } = carKit(kit), box = (...a) => kit.box(...a);
  const black = std({ color: 0x0d0e11, roughness: 0.32, metalness: 0.25, side: T.DoubleSide }), white = std({ color: 0xb4b7b8, roughness: 0.32, metalness: 0.25, side: T.DoubleSide });
  const trim = std({ color: 0x0b0c0d, roughness: 0.6 }), grey = std({ color: 0x2a2c2f, roughness: 0.6 }), chrome = std({ color: 0x9aa0a4, roughness: 0.25, metalness: 0.4 }), steel = std({ color: 0x3a3d40, roughness: 0.6 });
  const lamp = (color, on, off) => on ? glowing(color) : std({ color: off, roughness: 0.25, metalness: 0.4 });
  const pane = kit.cruiserPane = kit.cruiserPane || std({ color: 0x07090b, roughness: 0.09, transparent: true, opacity: 0.66, side: T.DoubleSide, depthWrite: false });

  // The body, station after station along z: half its width and the height of its upper edge.
  const FORM = [[-2.4, 0.8, 0.7], [-2.37, 0.86, 0.735], [-2.28, 0.895, 0.76], [-2.1, 0.915, 0.785], [-1.5, 0.93, 0.85], [-0.95, 0.935, 0.915], [0, 0.94, 0.945], [1, 0.935, 0.965], [1.5, 0.93, 0.975], [2.1, 0.915, 0.97], [2.28, 0.895, 0.95], [2.37, 0.87, 0.91], [2.4, 0.83, 0.87]];
  const WHEELS = [-1.48, 1.42], R = 0.33, ARCH = 0.392;
  const between = (list, v, k) => { let i = 1; while (i < list.length - 1 && list[i][0] < v) i++; const [a, b] = [list[i - 1], list[i]], t = Math.max(0, Math.min(1, (v - a[0]) / (b[0] - a[0]))); return a[k] + (b[k] - a[k]) * t; };
  const low = z => WHEELS.reduce((y, w) => Math.abs(z - w) < ARCH + 0.001 ? Math.max(y, R + Math.sqrt(Math.max(0, ARCH ** 2 - (z - w) ** 2))) : y, 0.21);
  const curve = z => { const top = between(FORM, z, 2); return [[0.2, 0.93], [0.31, 0.975], [0.47, 1], [Math.min(0.64, top - 0.13), 0.995], [top - 0.1, 0.978], [top - 0.025, 0.935], [top, 0.85]]; };
  const wide = (z, y) => between(FORM, z, 1) * between(curve(z), y, 1);
  const DOORS = [-0.82, 0.13, 1.0];
  const within = (outer, x, y, z) => { const inner = new T.Group(); outer.position.set(x, y, z); inner.position.set(-x, -y, -z); outer.add(inner); return inner; };      // so that parts are given as points of the car
  const leaf = door ? within(door, -0.93, 0, DOORS[0]) : g, of = (s, front) => s < 0 && front ? leaf : g;
  const at = [-2.4, -2.37, -2.28, -2.1, -0.95, -0.35, 0.55, 1.5, 1.95, 2.1, 2.28, 2.37, 2.4, ...DOORS];
  for (const w of WHEELS) at.push(w - ARCH - 0.002, w + ARCH + 0.002);                      // just outside the arch the body reaches down again
  for (const w of WHEELS) for (let k = 0; k <= 12; k++) at.push(w - Math.cos(k / 12 * Math.PI) * ARCH);
  at.sort((a, b) => a - b);
  const rows = at.map(z => {
    const l = low(z), top = between(FORM, z, 2), one = curve(z).map(([y]) => { const h = Math.max(y, l); return [wide(z, h), h, z]; });
    return [...one.map(([x, y]) => [-x, y, z]), [0, top + (z < -0.9 || z > 1.45 ? 0.035 : 0), z], ...one.reverse()];
  });
  // White doors in a black body: one skin with one set of normals, handed out to two colours.
  const skin = face(shape(rows), [0, 0.55, 0]), N = rows[0].length, quads = { black: [], white: [], leaf: [] };
  for (let i = 0, q = 0; i + 1 < rows.length; i++) for (let j = 0; j + 1 < N; j++, q += 6) {
    const z = (at[i] + at[i + 1]) / 2, side = z > DOORS[0] && z < DOORS[2] && j !== 6 && j !== 7;
    if (z > -0.95 && z < 1.5 && (j === 6 || j === 7)) continue;                            // open under the windows
    quads[side ? door && z < DOORS[1] && j < 6 ? 'leaf' : 'white' : 'black'].push(...Array.from(skin.index.array.slice(q, q + 6)));
  }
  for (const [name, m, to] of [['black', black, g], ['white', white, g], ['leaf', white, leaf]]) if (quads[name].length) { const part4 = skin.clone(); part4.setIndex(quads[name]); kit.add(part4, m, 0, 0, 0, to); }
  for (const s of [-1, 1]) for (const [a, b, to] of [[DOORS[0], DOORS[1], of(s, true)], [DOORS[1], DOORS[2], g]]) sheet(to, at.filter(z => z >= a && z <= b).map(z => [0.25, 0.47, 0.64, 0.84, 0.92].map(y => [s * (wide(z, y) - 0.05), y, z])), std({ color: 0x1b1c1e, roughness: 0.6, side: T.DoubleSide }), { inner: true });
  for (const e of [rows[0], rows[rows.length - 1]]) sheet(g, [e.slice(0, 8), e.slice(7).reverse()], black);
  box(1.66, 0.05, 4.5, trim, 0, 0.235, 0, g, 0).scale.x = 0.62;                             // underneath, between the wheels
  box(1.7, 0.05, 1.9, trim, 0, 0.235, 0, g, 0);
  const hubs = WHEELS.map((z, i) => axles ? within(axles[i], 0, R - 0.01, z) : g);
  for (const s of [-1, 1]) for (const z of WHEELS) {
    const well = kit.add(new T.CylinderGeometry(ARCH + 0.01, ARCH + 0.01, 0.2, 18, 1, false, 0, Math.PI), trim, s * 0.6, R, z, g); well.rotation.z = Math.PI / 2;
    const lip = kit.add(new T.CylinderGeometry(ARCH + 0.004, ARCH + 0.004, 0.24, 18, 1, true, 0, Math.PI), std({ color: 0x0b0c0d, roughness: 0.6, side: T.DoubleSide }), s * 0.79, R, z, g); lip.rotation.z = Math.PI / 2;
    wheel(hubs[WHEELS.indexOf(z)], s, 0.815, z, R, { tyre: trim, rim: steel, cap: chrome });
  }

  // Roof, pillars, windows
  const roof = [[-0.22, 1.385, 0.6], [0.05, 1.432, 0.625], [0.42, 1.446, 0.63], [0.82, 1.428, 0.625], [1.02, 1.385, 0.6]].map(([z, h, w]) => [[-w - 0.035, h - 0.07, z], [-w, h - 0.02, z], [-w * 0.6, h, z], [0, h + 0.008, z], [w * 0.6, h, z], [w, h - 0.02, z], [w + 0.035, h - 0.07, z]]);
  sheet(g, roof, white);
  sheet(g, roof.map(r => r.map(([x, y, z]) => [x * 0.98, y - 0.03, z])), grey, { inner: true });
  const glass = (...p) => { sheet(p[4] || g, [[p[0], p[1]], [p[2], p[3]]], pane).castShadow = false; };
  glass([-0.74, 0.925, -0.95], [0.74, 0.925, -0.95], [-0.58, 1.38, -0.22], [0.58, 1.38, -0.22]);
  glass([-0.74, 0.985, 1.5], [0.74, 0.985, 1.5], [-0.57, 1.38, 1.02], [0.57, 1.38, 1.02]);
  for (const s of [-1, 1]) {
    sheet(g, [[[s * 0.86, 0.92, -0.87], [s * 0.8, 0.935, -0.95], [s * 0.73, 0.925, -0.97]], [[s * 0.652, 1.37, -0.13], [s * 0.62, 1.39, -0.18], [s * 0.57, 1.385, -0.23]]], black);
    sheet(g, [[[s * 0.86, 0.955, 1.14], [s * 0.85, 0.97, 1.42], [s * 0.73, 0.985, 1.52]], [[s * 0.655, 1.365, 0.87], [s * 0.625, 1.375, 0.99], [s * 0.56, 1.385, 1.03]]], black);
    bar(g, [s * 0.845, 0.94, 0.14], [s * 0.65, 1.38, 0.2], 0.03, 0.08, trim);
    glass([s * 0.85, 0.925, -0.86], [s * 0.85, 0.94, 0.11], [s * 0.645, 1.37, -0.18], [s * 0.65, 1.375, 0.18], of(s, true));
    glass([s * 0.85, 0.94, 0.17], [s * 0.85, 0.955, 1.14], [s * 0.65, 1.375, 0.23], [s * 0.65, 1.368, 0.87]);
    bar(g, [s * 0.862, 0.947, 0.15], [s * 0.862, 0.962, 1.14], 0.014, 0.02, chrome); bar(of(s, true), [s * 0.862, 0.932, -0.82], [s * 0.862, 0.947, 0.12], 0.014, 0.02, chrome);         // strip under the windows
    if (door && s < 0) for (const [a, b] of [[[-0.85, 0.93, -0.8], [-0.655, 1.37, -0.16]], [[-0.655, 1.37, -0.16], [-0.655, 1.378, 0.13]], [[-0.85, 0.94, 0.1], [-0.655, 1.378, 0.15]]]) bar(leaf, a, b, 0.03, 0.035, trim);      // the frame of its window
    // Doors: gaps, handles, a rubbing strip
    for (const z of DOORS) for (const [a, b] of [[0.25, 0.47], [0.47, 0.64], [0.64, 0.84], [0.84, 0.925]]) bar(g, [s * (wide(z, a) + 0.001), a, z], [s * (wide(z, b) + 0.001), b, z], 0.005, 0.007, trim);
    for (const z of [0.0, 0.83]) { box(0.012, 0.045, 0.17, trim, s * (wide(z, 0.81) + 0.002), 0.81, z, of(s, !z), 0.004); box(0.02, 0.02, 0.14, chrome, s * (wide(z, 0.81) + 0.012), 0.815, z, of(s, !z), 0.006); }
    box(0.018, 0.04, 0.92, trim, s * (wide(0, 0.47) + 0.004), 0.45, -0.34, of(s, true), 0.005); box(0.018, 0.04, 0.84, trim, s * (wide(0, 0.47) + 0.004), 0.45, 0.56, g, 0.005);
    box(0.05, 0.07, 1.9, trim, s * 0.875, 0.23, 0, g, 0.015);                              // sill
    // Mirror, spotlight on the pillar
    box(0.09, 0.05, 0.06, trim, s * 0.88, 0.955, -0.7, of(s, true), 0.01); box(0.2, 0.13, 0.1, black, s * 1.0, 1.0, -0.7, of(s, true), 0.035, 3);
    kit.plane(0.165, 0.095, std({ color: 0x4a5257, roughness: 0.07 }), s * 1.0, 1.0, -0.648, 0, of(s, true));
    { const o = kit.cyl(0.075, 0.05, 0.12, trim, s * 0.87, 1.1, -0.86, g, 18); o.rotation.x = -Math.PI / 2; const l = kit.cyl(0.066, 0.066, 0.01, chrome, s * 0.87, 1.1, -0.925, g, 18); l.rotation.x = Math.PI / 2; bar(g, [s * 0.87, 1.05, -0.85], [s * 0.8, 1.02, -0.8], 0.02, 0, chrome); }
    // Lamps: a dark housing, a bowl, the lens; an amber corner; behind, red over white
    const [fx, fy] = CRUISER.front, [bx, by] = CRUISER.back;
    { const o = box(0.4, 0.165, 0.08, trim, s * fx, fy, -2.385, g, 0.02, 2), i = box(0.25, 0.125, 0.05, chrome, s * (fx - 0.06), fy, -2.41, g, 0.02, 2), l = box(0.17, 0.095, 0.03, lamp(0xe9edf2, lit, 0x7d858a), s * (fx - 0.06), fy, -2.43, g, 0.02, 2), c = box(0.1, 0.125, 0.06, std({ color: 0x8a4a10, roughness: 0.25, metalness: 0.4 }), s * (fx + 0.135), fy, -2.395, g, 0.015); if (lit) l.castShadow = false; o.rotation.y = i.rotation.y = l.rotation.y = 0; c.rotation.y = -s * 0.25; }
    { box(0.42, 0.2, 0.05, trim, s * bx, by, 2.395, g, 0.015); const l = box(0.38, 0.105, 0.04, lamp(0x7a100c, lit, 0x4a0a08), s * bx, by + 0.035, 2.415, g, 0.012); if (lit) l.castShadow = false; box(0.38, 0.05, 0.036, std({ color: 0x5c0d0a, roughness: 0.25, metalness: 0.4 }), s * bx, by - 0.052, 2.415, g, 0.01); box(0.12, 0.045, 0.04, chrome, s * (bx - 0.1), by - 0.052, 2.418, g, 0.01); }
    bar(g, [s * 0.42, 0.24, 2.3], [s * 0.42, 0.235, 2.47], 0.055, 0, steel);                 // exhaust
    bar(g, [s * 0.08, 0.955, -0.985], [s * 0.08 + 0.46 * (s < 0 ? -1 : 1), 0.965, -0.915], 0.014, 0.012, trim);
  }
  // Nose: grille, bumper, push bar. Tail: bumper, plate.
  box(0.74, 0.17, 0.05, trim, 0, 0.625, -2.395, g, 0.015);
  for (let k = 0; k < 5; k++) box(0.7, 0.011, 0.03, chrome, 0, 0.565 + k * 0.03, -2.418, g, 0);
  box(1.76, 0.17, 0.16, black, 0, 0.44, -2.39, g, 0.045, 3); box(1.5, 0.12, 0.1, trim, 0, 0.3, -2.38, g, 0.03); box(1.3, 0.03, 0.02, trim, 0, 0.47, -2.475, g, 0);
  box(1.8, 0.19, 0.16, black, 0, 0.45, 2.39, g, 0.045, 3); box(1.5, 0.1, 0.1, trim, 0, 0.31, 2.38, g, 0.03); box(1.4, 0.03, 0.02, trim, 0, 0.49, 2.475, g, 0);
  for (const s of [-1, 1]) { box(0.05, 0.42, 0.06, trim, s * 0.27, 0.54, -2.52, g, 0.012); bar(g, [s * 0.27, 0.42, -2.5], [s * 0.27, 0.42, -2.4], 0.05, 0, trim); }
  for (const y of [0.4, 0.7]) box(0.62, 0.055, 0.045, trim, 0, y, -2.525, g, 0.012);
  // Seams of the hood and the trunk lid
  for (const s of [-1, 1]) for (const [a, b] of [[-2.3, -1.5], [-1.5, -0.98], [1.54, 2.3]]) { const y = z => between(FORM, z, 2) + 0.007; bar(g, [s * 0.75, y(a), a], [s * 0.76, y(b), b], 0.006, 0.005, trim); }
  bar(g, [-0.35, 0.99, 2.0], [-0.42, 1.55, 2.12], 0.006, 0, trim); kit.cyl(0.02, 0.03, 0.03, trim, -0.35, 1.0, 2.0, g, 10);

  // Light bar on its feet
  for (const s of [-1, 1]) {
    box(0.05, 0.06, 0.16, trim, s * 0.52, 1.445, 0.2, g, 0.008);
    const lens = box(0.4, 0.085, 0.25, flashing ? new T.MeshBasicMaterial() : std({ color: s < 0 ? 0x14307e : 0x7a1310, roughness: 0.25, metalness: 0.4 }), s * 0.375, 1.53, 0.2, g, 0.025, 2);
    if (flashing) { lens.userData.keep = true; lens.castShadow = false; flashing.push(lens); }
    box(0.03, 0.08, 0.24, grey, s * 0.59, 1.528, 0.2, g, 0.012);
  }
  box(1.2, 0.03, 0.27, trim, 0, 1.475, 0.2, g, 0.008); box(0.34, 0.075, 0.23, std({ color: 0x8f9598, roughness: 0.25, metalness: 0.4 }), 0, 1.527, 0.2, g, 0.015);

  // Inside, seen through dark glass: seats, the partition, wheel, dashboard, the laptop on its arm
  box(1.6, 0.04, 2.4, trim, 0, 0.3, 0.25, g, 0); box(1.52, 0.2, 0.34, trim, 0, 0.83, -0.76, g, 0.04, 2); box(1.46, 0.05, 0.5, trim, 0, 0.95, 1.28, g, 0);
  for (const s of [-1, 1]) { box(0.5, 0.16, 0.5, grey, s * 0.4, 0.5, -0.02, g, 0.05, 3); box(0.48, 0.6, 0.13, grey, s * 0.4, 0.84, 0.27, g, 0.05, 3).rotation.x = 0.2; box(0.26, 0.17, 0.09, grey, s * 0.4, 1.2, 0.34, g, 0.03, 2); }
  box(1.4, 0.5, 0.14, grey, 0, 0.8, 1.12, g, 0.05, 3).rotation.x = 0.25;
  for (let k = 0; k < 9; k++) bar(g, [-0.6 + k * 0.15, 0.9, 0.44], [-0.56 + k * 0.14, 1.38, 0.42], 0.01, 0, steel);
  box(1.3, 0.025, 0.02, steel, 0, 0.93, 0.44, g, 0); box(1.44, 0.6, 0.02, trim, 0, 0.62, 0.45, g, 0);
  kit.add(new T.TorusGeometry(0.18, 0.014, 8, 26), trim, -0.4, 0.93, -0.5, g).rotation.x = -0.42;
  { const o = box(0.3, 0.2, 0.015, trim, 0.05, 0.98, -0.46, g, 0.004); o.rotation.set(-0.25, -0.35, 0); }

  // Lettering: one picture for all patrol cars of a place
  const SIZE = [1024, 640], own = units.car(unit), cars4 = kit.cruiserCars = kit.cruiserCars || [];      // units.js knows what is written on whose car; cars4: those drawn already, five at the most
  const letters = kit.cruiserLetters = kit.cruiserLetters || std({ color: 0xffffff, roughness: 0.41, transparent: true, depthWrite: false, map: painted(...SIZE, c => {
    const F = 'Bahnschrift, "Arial Narrow", Arial, sans-serif', put = (t, x, y, px, color, wide4) => { c.font = `700 ${px}px ${F}`; c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y, wide4); };
    c.clearRect(0, 0, ...SIZE);
    put('POLICE', 320, 70, 128, '#17335f', 610);
    c.fillStyle = '#17335f'; c.fillRect(0, 144, 1024, 20); c.fillStyle = '#8c7a3e'; c.fillRect(0, 170, 1024, 6);
    c.save(); c.translate(64, 320); c.fillStyle = '#8c7a3e'; c.beginPath(); c.moveTo(0, -60); c.quadraticCurveTo(30, -48, 50, -50); c.quadraticCurveTo(56, 26, 0, 60); c.quadraticCurveTo(-56, 26, -50, -50); c.quadraticCurveTo(-30, -48, 0, -60); c.fill(); c.fillStyle = '#17335f'; c.beginPath(); c.arc(0, -4, 34, 0, 7); c.fill(); c.fillStyle = '#c9ccce'; c.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283 - 1.571, r = k % 2 ? 11 : 27; c.lineTo(Math.cos(a) * r, Math.sin(a) * r - 4); } c.fill(); c.restore();
    put('EMERGENCY 911', 384, 290, 58, '#c9ccce', 480);
    put('POLICE', 256, 440, 92, '#c9ccce', 500);
  }) });
  // On the bent side of the car: from z0 to z1 and y0 to y1, read from outside
  function onSide(s, z0, z1, y0, y1, [px, py, pw, ph], to = g) {
    const grid = Array.from({ length: 9 }, (_, i) => { const z = z0 + (z1 - z0) * i / 8; return Array.from({ length: 5 }, (_, j) => { const y = y0 + (y1 - y0) * j / 4; return [s * (wide(z, y) + 0.004), y, z]; }); });
    const part4 = [px, py, pw, ph], o = sheet(to, grid, letters, { uv: (a, b) => [s < 0 ? a : 1 - a, b] });
    cut(o.geometry, part4, SIZE);
    o.castShadow = false;
  }
  let n = cars4.indexOf(unit);
  if (n < 0) {
    n = cars4.push(unit) - 1;
    const c = letters.map.image.getContext('2d'), put = (t, x, y, px, color, wide4) => { c.font = `700 ${px}px Bahnschrift, "Arial Narrow", Arial, sans-serif`; c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y, wide4); };
    put(own.unit, n < 4 ? 688 + n * 96 : 960, n < 4 ? 66 : 314, 84, '#c9ccce');
    c.fillStyle = '#c4c6bf'; c.fillRect(2 + n * 204, 522, 200, 100); put('VESPER POLICE', 102 + n * 204, 538, 19, '#17335f'); put(own.plate, 102 + n * 204, 582, 54, '#17335f', 186);
    letters.map.needsUpdate = true;
  }
  const number = n < 4 ? [640 + n * 96, 8, 96, 112] : [912, 256, 96, 112];
  // Lettering across both doors, cut where they meet
  const across = (s, z0, z1, y0, y1, [px, py, pw, ph]) => { const k = (DOORS[1] - z0) / (z1 - z0) * pw, front = s < 0 ? [px, py, k, ph] : [px + pw - k, py, k, ph], rear = s < 0 ? [px + k, py, pw - k, ph] : [px, py, pw - k, ph]; onSide(s, z0, DOORS[1], y0, y1, front, of(s, true)); onSide(s, DOORS[1], z1, y0, y1, rear); };
  for (const s of [-1, 1]) {
    across(s, -0.74, 0.94, 0.51, 0.71, [0, 0, 640, 140]);
    across(s, DOORS[0] + 0.01, DOORS[2] - 0.01, 0.74, 0.775, [0, 142, 1024, 36]);
    onSide(s, 1.86, 2.24, 0.6, 0.7, [128, 256, 512, 68]);
    onSide(s, -1.03, -0.87, 0.67, 0.8, number);
  }
  const flat4 = (part4, w, h, x, y, z) => { const o = kit.plane(w, h, letters, x, y, z, 0, g); cut(o.geometry, part4, SIZE); return o; };
  flat4([0, 392, 512, 96], 0.5, 0.094, 0, 0.83, 2.404);
  flat4([2 + n * 204, 522, 200, 100], 0.305, 0.152, 0, 0.67, 2.408);
}

// ---- Inside the saloon on Route 9. old: its group; door: the group of the open driver's door, hinged at (-0.9, 0, -0.78);
// hull: its rows of points (7 on each side and one in the middle), from which the door panels take their shape.
function saloonInside(kit, old, door, hull) {
  const { T, std, painted, glowing, sheet, bar, slab, cut } = carKit(kit), box = (...a) => kit.box(...a), DS = T.DoubleSide;
  // Everything rough shares one roughness, so the whole inside is three or four things to draw.
  const rough = color => std({ color, roughness: 0.95 }), hard = color => std({ color, roughness: 0.6 });
  const carpet = rough(0x1f1c19), cloth = rough(0x4b463e), edge = rough(0x2d2a27), pad = hard(0x191817), plastic = hard(0x2b2926), light4 = hard(0x5d574c), dark = hard(0x0e0e0f), metal = std({ color: 0x9aa0a4, roughness: 0.25, metalness: 0.4 }), web = rough(0x17171a);

  // One picture for all small printed things
  const SIZE = [1024, 1024], PIC = { gauges: [0, 0, 640, 170], radio: [640, 0, 384, 150], heat: [640, 150, 384, 110], vent: [0, 180, 200, 110], gate: [210, 180, 90, 200], keys: [310, 180, 200, 90], mat: [0, 390, 400, 500], grille: [410, 390, 200, 200], map: [620, 270, 260, 350], slip: [890, 270, 120, 300], cup: [410, 600, 200, 200], can: [410, 810, 200, 200], tissue: [620, 640, 300, 160], tree: [930, 580, 90, 130], label: [620, 810, 300, 100], news: [620, 920, 300, 100] };
  const print = std({ color: 0xffffff, roughness: 0.7, side: DS, map: painted(...SIZE, c => {
    let seed = 5;
    const rnd = (a, b = 0) => { seed = (seed * 16807) % 2147483647; return b + (a - b) * seed / 2147483647; }, F = 'Bahnschrift, Arial, sans-serif';
    const fill = (k, color) => { c.fillStyle = color; c.fillRect(...PIC[k]); }, text = (t, x, y, px, color = '#b9b6a8', align = 'center') => { c.font = `600 ${px}px ${F}`; c.fillStyle = color; c.textAlign = align; c.fillText(t, x, y); };
    c.fillStyle = '#222'; c.fillRect(0, 0, ...SIZE);
    fill('gauges', '#0b0b0c');
    const dial = (x, y, r, n, names, hand) => { c.strokeStyle = '#8f8d82'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, 2.36, 7.07); c.stroke(); for (let i = 0; i <= n; i++) { const a = 2.36 + 4.71 * i / n, long = i % 2 ? 7 : 13; c.lineWidth = i % 2 ? 1.5 : 3; c.beginPath(); c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineTo(x + Math.cos(a) * (r - long), y + Math.sin(a) * (r - long)); c.stroke(); if (names[i]) text(names[i], x + Math.cos(a) * (r - 24), y + Math.sin(a) * (r - 24) + 5, 13); } const a = 2.36 + 4.71 * hand; c.strokeStyle = '#c4481d'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * (r - 14), y + Math.sin(a) * (r - 14)); c.stroke(); c.fillStyle = '#1c1c1d'; c.beginPath(); c.arc(x, y, 10, 0, 7); c.fill(); };
    dial(320, 88, 76, 12, { 0: '0', 2: '20', 4: '40', 6: '60', 8: '80', 10: '100', 12: '120' }, 0); text('MPH', 320, 66, 12); c.fillStyle = '#1a1a17'; c.fillRect(280, 118, 80, 18); text('148 206', 320, 133, 15);
    dial(120, 88, 66, 8, { 0: '0', 2: '2', 4: '4', 6: '6', 8: '8' }, 0); text('RPM', 120, 118, 11); dial(500, 50, 40, 4, { 0: 'E', 4: 'F' }, 0.4); dial(585, 118, 40, 4, { 0: 'C', 4: 'H' }, 0);
    fill('radio', '#101011'); c.fillStyle = '#131a16'; c.fillRect(730, 20, 200, 44); text('--:--', 830, 53, 32, '#2c3a31'); c.fillStyle = '#060607'; c.fillRect(726, 76, 208, 12); for (let i = 0; i < 6; i++) { c.fillStyle = '#26262a'; c.fillRect(700 + i * 45, 104, 40, 26); text(String(i + 1), 720 + i * 45, 123, 16); } for (const x of [676, 988]) { c.fillStyle = '#29292c'; c.beginPath(); c.arc(x, 56, 23, 0, 7); c.fill(); c.strokeStyle = '#77756c'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 56); c.lineTo(x - 9, 38); c.stroke(); }
    fill('heat', '#161617'); for (const [x, t] of [[700, 'TEMP'], [832, 'FAN'], [964, 'MODE']]) { c.strokeStyle = x === 700 ? '#6b2f22' : '#77756c'; c.lineWidth = 4; c.beginPath(); c.arc(x, 204, 38, 2.4, 7); c.stroke(); c.fillStyle = '#2b2b2e'; c.beginPath(); c.arc(x, 204, 27, 0, 7); c.fill(); c.strokeStyle = '#b9b6a8'; c.beginPath(); c.moveTo(x, 200); c.lineTo(x + 10, 182); c.stroke(); text(t, x, 254, 12); }
    fill('vent', '#0a0a0b'); for (let i = 0; i < 8; i++) { c.fillStyle = '#2c2a28'; c.fillRect(6, 186 + i * 13, 188, 5); } c.fillStyle = '#3a3835'; c.fillRect(92, 180, 14, 110);
    fill('gate', '#141414'); c.fillStyle = '#050505'; c.fillRect(222, 192, 22, 176); 'PRND21'.split('').forEach((l, i) => text(l, 272, 214 + i * 30, 22, i ? '#b9b6a8' : '#d0602c'));
    fill('keys', '#1b1a19'); for (let i = 0; i < 4; i++) { c.fillStyle = '#0c0c0c'; c.fillRect(320 + i * 47, 194, 40, 62); c.fillStyle = '#3a3936'; c.fillRect(324 + i * 47, 198, 32, 26); }
    fill('mat', '#191919'); for (let i = 0; i < 24; i++) { c.fillStyle = i % 2 ? '#26262a' : '#121213'; c.fillRect(24, 414 + i * 19, 352, 10); } for (let i = 0; i < 900; i++) { const r = rnd(1), x = 200 + (rnd(1) + rnd(1) - 1) * 190, y = 640 + (rnd(1) + rnd(1) - 1) * 240; c.fillStyle = ['rgba(104,88,64,.5)', 'rgba(70,58,42,.6)', 'rgba(130,118,96,.4)'][Math.floor(r * 3)]; c.fillRect(x, y, rnd(9, 2), rnd(6, 2)); }
    fill('grille', '#1c1b1a'); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (Math.hypot(x - 7.5, y - 7.5) < 7.6) { c.fillStyle = '#060606'; c.beginPath(); c.arc(420 + x * 12, 400 + y * 12, 3.6, 0, 7); c.fill(); }
    fill('map', '#8f957f'); for (let i = 0; i < 16; i++) { c.strokeStyle = ['#a5503a', '#d1c9a4', '#5c7f93'][i % 3]; c.lineWidth = rnd(5, 1); c.beginPath(); let x = 620 + rnd(260), y = 270; c.moveTo(x, y); for (let k = 0; k < 8; k++) c.lineTo(x = Math.max(622, Math.min(878, x + rnd(50, -50))), y += 43); c.stroke(); } c.fillStyle = '#27466b'; c.fillRect(620, 270, 260, 62); text('STATE ROAD MAP', 750, 311, 28, '#d8d3bf');
    fill('slip', '#c9c6ba'); text('GAS & GO', 950, 300, 20, '#333'); for (let i = 0; i < 15; i++) { c.fillStyle = '#77746c'; c.fillRect(900, 318 + i * 15, rnd(66, 30), 4); c.fillRect(980, 318 + i * 15, 20, 4); }
    fill('cup', '#c7c0ae'); c.fillStyle = '#6b4327'; c.fillRect(410, 650, 200, 90); for (const x of [460, 560]) { text('COFFEE', x, 704, 24, '#d8cdb4'); } c.fillStyle = '#8a5a34'; c.fillRect(470, 604, 5, 40);
    fill('can', '#8e1d1a'); for (const x of [460, 560]) text('COLA', x, 920, 40, '#d5d0c4'); c.fillStyle = '#a7abad'; c.fillRect(410, 810, 200, 14); c.fillRect(410, 996, 200, 14);
    fill('tissue', '#64808c'); for (let i = 0; i < 40; i++) { c.fillStyle = ['#8aa3a8', '#b3b9a8', '#4d6673'][i % 3]; c.beginPath(); c.ellipse(620 + rnd(290, 10), 640 + rnd(150, 10), 9, 4, rnd(3), 0, 7); c.fill(); } text('soft tissues', 770, 734, 38, '#dcdccf');
    fill('tree', '#2d5a38'); text('PINE', 975, 672, 24, '#c9c9ae');
    fill('label', '#3d6f93'); text('SPRING WATER', 770, 872, 36, '#d3dbdc'); fill('news', '#aaa598'); text('VESPER COUNTY', 770, 958, 32, '#2a2927'); for (let i = 0; i < 6; i++) { c.fillStyle = '#66635b'; c.fillRect(630, 970 + i * 8, 280, 3); }
  }) });
  const flat4 = (k, w, h, x, y, z, parent = old, rx = 0, ry = 0, rz = 0) => { const o = kit.plane(w, h, print, x, y, z, 0, parent); cut(o.geometry, PIC[k], SIZE); o.rotation.set(rx, ry, rz); return o; };
  const roll = (k, a, b, h, x, y, z, parent = old) => { const o = kit.add(new T.CylinderGeometry(a, b, h, 20, 1, true), print, x, y, z, parent); cut(o.geometry, PIC[k], SIZE); return o; };
  const LAY = -Math.PI / 2;

  // Floor, toe board, sills, tunnel, mats
  box(1.66, 0.05, 2.5, carpet, 0, 0.265, 0.2, old, 0);
  box(1.6, 0.02, 0.42, carpet, 0, 0.41, -0.86, old, 0).rotation.x = 0.85;
  box(0.24, 0.15, 1.95, carpet, 0, 0.35, 0.1, old, 0.03, 2);
  for (const s of [-1, 1]) { box(0.07, 0.07, 1.95, plastic, s * 0.8, 0.31, 0.2, old, 0.012); box(0.045, 0.012, 0.85, metal, s * 0.805, 0.35, -0.24, old, 0.003); }
  for (const [x, z, w, h, turn] of [[-0.41, -0.43, 0.42, 0.44, 0.05], [0.42, -0.43, 0.42, 0.46, -0.03], [-0.42, 0.63, 0.4, 0.26, 0.04], [0.42, 0.63, 0.4, 0.26, -0.06]]) { box(w + 0.02, 0.01, h + 0.02, dark, x, 0.297, z, old, 0).rotation.y = turn; flat4('mat', w, h, x, 0.304, z, old, LAY, 0, turn); }

  // Dashboard: a padded top, a face, the hood over the instruments
  slab(old, [[-0.94, 0.9], [-0.64, 0.915], [-0.57, 0.89], [-0.555, 0.85], [-0.58, 0.835], [-0.94, 0.8]], 1.5, pad);
  slab(old, [[-0.94, 0.84], [-0.585, 0.84], [-0.578, 0.72], [-0.62, 0.65], [-0.7, 0.6], [-0.94, 0.58]], 1.56, plastic);
  slab(old, [[-0.8, 0.9], [-0.76, 0.99], [-0.6, 0.998], [-0.585, 0.985], [-0.6, 0.972], [-0.74, 0.96], [-0.76, 0.9]], 0.46, pad, -0.39);
  for (const s of [-1, 1]) slab(old, [[-0.78, 0.9], [-0.76, 0.985], [-0.6, 0.99], [-0.64, 0.9]], 0.022, pad, -0.39 + s * 0.222, 0.004);
  flat4('gauges', 0.42, 0.105, -0.39, 0.94, -0.7, old, -0.22);
  for (const x of [-0.68, 0.68]) { box(0.15, 0.08, 0.02, dark, x, 0.785, -0.578, old, 0.006); flat4('vent', 0.13, 0.06, x, 0.785, -0.566); }
  // Middle: vents, radio, heating, an ashtray
  box(0.29, 0.29, 0.05, dark, 0, 0.735, -0.578, old, 0.012);
  for (const x of [-0.068, 0.068]) flat4('vent', 0.115, 0.052, x, 0.84, -0.551);
  flat4('radio', 0.25, 0.092, 0, 0.757, -0.551); flat4('heat', 0.25, 0.07, 0, 0.667, -0.551);
  for (const x of [-0.101, 0.101]) kit.cyl(0.014, 0.016, 0.018, dark, x, 0.769, -0.545, old, 14).rotation.x = Math.PI / 2;
  for (const x of [-0.086, 0, 0.086]) kit.cyl(0.016, 0.019, 0.02, dark, x, 0.668, -0.544, old, 14).rotation.x = Math.PI / 2;
  // Glove box: a lid with a gap round it and a latch
  box(0.47, 0.17, 0.02, dark, 0.42, 0.745, -0.577, old, 0.004); box(0.455, 0.155, 0.024, plastic, 0.42, 0.745, -0.571, old, 0.008, 2); box(0.09, 0.024, 0.014, metal, 0.42, 0.797, -0.556, old, 0.005);
  // Steering wheel on its column, two stalks, the lock
  bar(old, [-0.39, 0.775, -0.68], [-0.39, 0.852, -0.515], 0.085, 0, plastic);
  bar(old, [-0.43, 0.84, -0.565], [-0.6, 0.865, -0.55], 0.014, 0, dark); bar(old, [-0.35, 0.84, -0.565], [-0.19, 0.86, -0.55], 0.014, 0, dark);
  kit.cyl(0.013, 0.013, 0.012, metal, -0.34, 0.8, -0.578, old, 12).rotation.x = Math.PI / 2;
  { const w = new T.Group(); w.position.set(-0.39, 0.86, -0.5); w.rotation.set(-0.42, 0, 0.12, 'XYZ'); old.add(w);
    kit.add(new T.TorusGeometry(0.183, 0.0155, 10, 36), dark, 0, 0, 0, w);
    box(0.15, 0.105, 0.045, pad, 0, -0.008, -0.004, w, 0.018, 3); box(0.05, 0.018, 0.006, metal, 0, 0, 0.021, w, 0.002);
    for (const s of [-1, 1]) bar(w, [s * 0.06, 0.005, -0.006], [s * 0.178, 0.02, 0], 0.034, 0.016, pad);
    bar(w, [0, -0.05, -0.006], [0, -0.178, 0], 0.036, 0.016, pad); }
  // Pedals: brake and gas, and a rest for the left foot
  for (const [x, y, w, h, top] of [[-0.37, 0.41, 0.115, 0.065, 0.62], [-0.245, 0.385, 0.05, 0.13, 0.6]]) { bar(old, [x, y, -0.715], [x, top, -0.77], 0.014, 0.02, metal); const p = box(w, h, 0.018, dark, x, y, -0.7, old, 0.005); p.rotation.x = -0.5; for (let k = -1; k <= 1; k++) { const r = box(w * 0.86, 0.006, 0.005, plastic, x, y + k * h * 0.25 + 0.005, -0.689 - k * h * 0.13, old, 0); r.rotation.x = -0.5; } }
  box(0.08, 0.2, 0.025, plastic, -0.68, 0.4, -0.74, old, 0.008).rotation.x = -0.7;

  // Console: gear lever, two cup holders, parking brake, a box with a padded lid
  box(0.225, 0.12, 0.98, plastic, 0, 0.45, -0.1, old, 0.015, 2); slab(old, [[-0.58, 0.44], [-0.46, 0.44], [-0.5, 0.52], [-0.56, 0.62]], 0.225, plastic);
  box(0.12, 0.012, 0.2, dark, 0, 0.513, -0.33, old, 0.004); flat4('gate', 0.085, 0.18, 0.004, 0.5205, -0.33, old, LAY);
  bar(old, [-0.021, 0.51, -0.385], [-0.021, 0.655, -0.365], 0.013, 0, metal); box(0.045, 0.075, 0.05, dark, -0.021, 0.675, -0.362, old, 0.014, 3); box(0.008, 0.02, 0.022, metal, -0.046, 0.685, -0.362, old, 0.002);
  for (const z of [-0.155, -0.06]) { const o = kit.add(new T.TorusGeometry(0.04, 0.005, 6, 22), metal, -0.05, 0.514, z, old); o.rotation.x = LAY; const h = kit.cyl(0.037, 0.037, 0.004, dark, -0.05, 0.512, z, old, 20); h.castShadow = false; }
  box(0.045, 0.012, 0.26, dark, 0.062, 0.513, 0.0, old, 0.004); bar(old, [0.062, 0.505, 0.11], [0.062, 0.565, -0.04], 0.018, 0.02, metal); bar(old, [0.062, 0.545, 0.02], [0.062, 0.588, -0.095], 0.03, 0, dark); kit.cyl(0.008, 0.008, 0.012, metal, 0.062, 0.592, -0.104, old, 8).rotation.x = 1.2;
  box(0.215, 0.1, 0.24, pad, 0, 0.55, 0.27, old, 0.022, 3); box(0.05, 0.015, 0.012, metal, 0, 0.53, 0.147, old, 0.003);

  // Front seats: cushion and back between raised edges, a plastic side, rails, headrest on two rods, belts
  for (const s of [-1, 1]) {
    const x = s * 0.39, seat = new T.Group(); seat.position.set(x, 0, s < 0 ? 0.04 : 0.0); old.add(seat);
    box(0.34, 0.13, 0.5, cloth, 0, 0.475, 0.02, seat, 0.045, 4); for (const k of [-1, 1]) { box(0.085, 0.165, 0.5, edge, k * 0.2, 0.475, 0.02, seat, 0.035, 4); box(0.03, 0.03, 0.56, metal, k * 0.17, 0.315, 0.05, seat, 0); }
    box(0.47, 0.1, 0.46, plastic, 0, 0.385, 0.04, seat, 0.02);
    const back = new T.Group(); back.position.set(0, 0.5, 0.27); back.rotation.x = s < 0 ? 0.27 : 0.2; seat.add(back);
    box(0.33, 0.6, 0.11, cloth, 0, 0.31, 0, back, 0.045, 4); for (const k of [-1, 1]) { box(0.085, 0.58, 0.15, edge, k * 0.195, 0.29, -0.01, back, 0.04, 4); bar(back, [k * 0.06, 0.55, 0.01], [k * 0.06, 0.71, 0.015], 0.011, 0, metal); }
    for (const y of [0.2, 0.4]) box(0.3, 0.006, 0.012, edge, 0, y, -0.054, back, 0);
    box(0.42, 0.55, 0.02, edge, 0, 0.3, 0.062, back, 0.006); box(0.36, 0.2, 0.012, web, 0, 0.18, 0.076, back, 0.004);         // the back of it, with a pocket
    box(0.25, 0.17, 0.095, cloth, 0, 0.75, 0.005, back, 0.04, 4);
    box(0.015, 0.03, 0.12, dark, s * 0.247, 0.41, 0.14, seat, 0.004);
    // The belt hangs from the pillar, its tongue half way; the buckle stands between the seats
    const px = y => s * (0.775 - 0.17 * Math.max(0, (y - 0.94) / 0.44));
    box(0.03, 0.09, 0.035, dark, px(1.2), 1.2, 0.325, old, 0.008); box(0.03, 0.14, 0.09, plastic, s * 0.8, 0.42, 0.35, old, 0.01);
    bar(old, [px(1.2) - s * 0.02, 1.2, 0.32], [s * 0.755, 0.94, 0.325], 0.004, 0.046, web); bar(old, [s * 0.755, 0.94, 0.325], [s * 0.775, 0.45, 0.33], 0.004, 0.046, web);
    box(0.012, 0.055, 0.03, metal, s * 0.757, 0.78, 0.328, old, 0.003); box(0.016, 0.03, 0.05, dark, s * 0.757, 0.812, 0.328, old, 0.003);
    bar(old, [s * 0.135, 0.42, 0.2], [s * 0.14, 0.56, 0.16], 0.01, 0.026, web); box(0.022, 0.07, 0.034, dark, s * 0.14, 0.585, 0.154, old, 0.005); box(0.014, 0.004, 0.02, std({ color: 0x8c1a14, roughness: 0.6 }), s * 0.14, 0.621, 0.148, old, 0);
  }
  // Back seat, its belts, the shelf behind it
  box(1.36, 0.1, 0.46, plastic, 0, 0.36, 0.99, old, 0.01);
  for (const s of [-1, 1]) {
    box(0.6, 0.15, 0.5, cloth, s * 0.35, 0.48, 0.98, old, 0.055, 4); const b = box(0.6, 0.55, 0.14, cloth, s * 0.35, 0.79, 1.28, old, 0.05, 4); b.rotation.x = 0.28; const r = box(0.26, 0.13, 0.09, edge, s * 0.38, 1.085, 1.37, old, 0.035, 4); r.rotation.x = 0.2;
    bar(old, [s * 0.6, 0.98, 1.42], [s * 0.62, 0.58, 1.18], 0.046, 0.004, web); bar(old, [s * 0.12, 0.55, 1.18], [s * 0.13, 0.575, 1.08], 0.026, 0.01, web); box(0.034, 0.022, 0.06, dark, s * 0.13, 0.58, 1.06, old, 0.005);
  }
  box(0.09, 0.13, 0.48, edge, 0, 0.475, 0.98, old, 0.03, 3); { const b = box(0.09, 0.53, 0.12, edge, 0, 0.78, 1.285, old, 0.03, 3); b.rotation.x = 0.28; }
  box(1.4, 0.025, 0.42, edge, 0, 0.955, 1.5, old, 0); for (const s of [-1, 1]) flat4('grille', 0.17, 0.17, s * 0.5, 0.97, 1.53, old, LAY);

  // Door panels. ox, oz: what is added to a point of the car to get into the group they hang in.
  const dark4 = std({ color: 0x2b2926, roughness: 0.6, side: DS });
  function card(parent, ox, oz, s, z0, z1, front) {
    const long = z1 - z0, mid = (z0 + z1) / 2, B = (w, h, d, m, x, y, z, ...r) => box(w, h, d, m, s * x + ox, y, z + oz, parent, ...r), P = (x, y, z) => [s * x + ox, y, z + oz];
    B(0.022, 0.19, long * 0.8, cloth, 0.817, 0.77, mid, 0.008, 2);                              // cloth above, plastic below
    B(0.075, 0.045, long * 0.62, pad, 0.79, 0.665, mid + 0.03, 0.015, 3); B(0.04, 0.03, long * 0.6, light4, 0.812, 0.63, mid + 0.03, 0.01);
    B(0.018, 0.045, 0.12, dark, 0.806, 0.8, z0 + long * 0.2, 0.005); bar(parent, P(0.79, 0.805, z0 + long * 0.2 - 0.04), P(0.785, 0.8, z0 + long * 0.2 + 0.045), 0.016, 0.012, metal);     // opens the door
    { const o = flat4('keys', front ? 0.1 : 0.05, 0.045, s * 0.79 + ox, 0.6895, mid - long * 0.17 + oz, parent, LAY); o.rotation.z = Math.PI / 2; }             // window switches
    B(0.012, 0.018, 0.014, metal, 0.79, 0.9, z1 - 0.12, 0.003);                               // lock knob
    B(0.035, 0.11, long * 0.6, plastic, 0.815, 0.4, mid, 0.012); B(0.01, 0.012, long * 0.58, dark, 0.795, 0.455, mid, 0.002);   // pocket
    if (front) flat4('grille', 0.16, 0.16, s * 0.828 + ox, 0.53, z0 + 0.17 + oz, parent, 0, -s * Math.PI / 2);
  }
  const lining = (s, from, to) => sheet(old, hull.slice(from, to + 1).map(r => (s < 0 ? r.slice(0, 6) : r.slice(9, 15).reverse()).map(([x, y, z]) => [x - s * 0.06, y, z])), dark4, { inner: true });
  lining(1, 6, 9); lining(-1, 8, 9);
  card(old, 0, 0, 1, -0.76, 0.28, true); card(old, 0, 0, 1, 0.34, 0.94, false); card(old, 0, 0, -1, 0.34, 0.94, false);
  card(door, 0.9, 0.78, -1, -0.74, 0.26, true);
  // The far edge of the open door: latch and rubber
  box(0.05, 0.06, 0.012, metal, 0.035, 0.68, 1.085, door, 0.003);
  for (const z of [-0.05, 0.6]) bar(old, [0.655, 1.33, z], [0.655, 1.33, z + 0.17], 0.018, 0, light4);   // handles over the windows

  // Overhead: the mirror, two visors, the lamp in its frame
  const silver = std({ color: 0x59636a, roughness: 0.07 });
  bar(old, [0, 1.37, -0.235], [0, 1.31, -0.27], 0.014, 0, dark); box(0.22, 0.062, 0.025, dark, 0, 1.285, -0.285, old, 0.01, 2).rotation.set(0.15, -0.25, 0); { const o = kit.plane(0.2, 0.046, silver, -0.003, 1.283, -0.271, 0, old); o.rotation.set(0.15, -0.25, 0); }
  for (const s of [-1, 1]) { const v = box(0.4, 0.016, 0.15, light4, s * 0.31, 1.352, -0.1, old, 0.006, 2); v.rotation.x = -0.16; bar(old, [s * 0.52, 1.357, -0.17], [s * 0.12, 1.357, -0.17], 0.009, 0, metal); }
  box(0.19, 0.016, 0.13, light4, 0, 1.402, 0.2, old, 0.005); box(0.14, 0.02, 0.09, glowing(0xffe0a8), 0, 1.396, 0.2, old, 0).castShadow = false;
  kit.plane(0.14, 0.085, silver, 0.98, 0.98, -0.612, 0, old); kit.plane(0.14, 0.085, silver, -0.09, 0.98, 0.148, 0, door);

  // ---- What people leave in a car. Nothing here means anything.
  const paper = rough(0xb9b3a2), glassy = std({ color: 0x9fb4bb, roughness: 0.25, metalness: 0.4 });
  roll('cup', 0.038, 0.029, 0.115, -0.05, 0.572, -0.06); kit.cyl(0.036, 0.04, 0.012, dark, -0.05, 0.635, -0.06, old, 20);
  roll('can', 0.03, 0.03, 0.115, -0.05, 0.57, -0.155); kit.cyl(0.027, 0.03, 0.006, metal, -0.05, 0.629, -0.155, old, 18);
  { const t = new T.Group(); t.position.set(0.3, 0.967, 1.46); t.rotation.y = 0.2; old.add(t); box(0.23, 0.085, 0.12, paper, 0, 0.043, 0, t, 0.002); flat4('tissue', 0.226, 0.082, 0, 0.043, -0.0615, t, 0, Math.PI); flat4('tissue', 0.226, 0.116, 0, 0.0865, 0, t, LAY); const p = kit.add(new T.ConeGeometry(0.035, 0.07, 5, 1), paper, 0.01, 0.115, 0, t); p.rotation.set(0.2, 0.4, 2.8); }
  { const j = new T.Group(); j.position.set(-0.38, 0.555, 1.0); j.rotation.y = 0.35; old.add(j); const navy = rough(0x232c3b); box(0.42, 0.06, 0.32, navy, 0, 0.03, 0, j, 0.03, 4); box(0.34, 0.055, 0.25, navy, -0.03, 0.075, 0.02, j, 0.028, 4).rotation.set(0.05, 0.3, 0.06); box(0.1, 0.05, 0.36, navy, 0.2, 0.045, -0.05, j, 0.025, 4).rotation.set(0.1, -0.5, -0.15); box(0.3, 0.02, 0.06, rough(0x3b4657), -0.02, 0.108, -0.09, j, 0.01, 2).rotation.y = 0.3; }     // a jacket
  { const o = flat4('map', 0.13, 0.2, 0.47, 0.5445, -0.02, old, LAY, 0, 0.5); o.position.y = 0.546; box(0.13, 0.006, 0.2, paper, 0.47, 0.541, -0.02, old, 0).rotation.y = 0.5; }
  flat4('slip', 0.06, 0.15, 0.3, 0.546, 0.1, old, LAY + 0.05, 0, -0.7); flat4('slip', 0.05, 0.11, 0.55, 0.307, -0.32, old, LAY, 0, 1.1);
  { const b = new T.Group(); b.position.set(0.33, 0.337, -0.5); b.rotation.set(0, 0.7, Math.PI / 2); old.add(b); kit.cyl(0.031, 0.031, 0.15, glassy, 0, 0, 0, b, 16); roll('label', 0.032, 0.032, 0.05, 0, 0, 0, b); kit.cyl(0.013, 0.03, 0.035, glassy, 0, 0.092, 0, b, 14); kit.cyl(0.014, 0.014, 0.014, std({ color: 0x2c5c88, roughness: 0.6 }), 0, 0.115, 0, b, 12); }     // water, on the floor
  bar(old, [0.2, 0.325, 0.62], [0.72, 0.325, 0.68], 0.045, 0, std({ color: 0x24322c, roughness: 0.95 })); bar(old, [0.12, 0.325, 0.611], [0.2, 0.325, 0.62], 0.024, 0, light4);     // umbrella
  { const c = [[0.02, 0.6, -0.545], [0.03, 0.55, -0.47], [0.075, 0.518, -0.44], [0.08, 0.515, -0.3], [0.06, 0.516, -0.2], [0.09, 0.516, -0.13]]; kit.add(new T.TubeGeometry(new T.CatmullRomCurve3(c.map(p => new T.Vector3(...p))), 24, 0.0024, 6), std({ color: 0xa8a69c, roughness: 0.6 }), 0, 0, 0, old); kit.cyl(0.011, 0.009, 0.035, dark, 0.02, 0.607, -0.552, old, 10).rotation.x = 1.2; }     // charger
  { const o = flat4('tree', 0.045, 0.07, 0, 1.18, -0.262, old, 0, 0.5); bar(old, [0, 1.215, -0.262], [0, 1.262, -0.272], 0.002, 0, paper); }     // air freshener
  flat4('news', 0.24, 0.08, 0.812, 0.465, -0.2, old, 0, -Math.PI / 2); for (const [x, z] of [[-0.015, -0.2], [0.0, -0.225], [0.012, -0.19]]) kit.cyl(0.0105, 0.0105, 0.0025, metal, x, 0.513, z, old, 12);
  box(0.075, 0.012, 0.022, std({ color: 0x3f7a5a, roughness: 0.6 }), -0.6, 0.922, -0.72, old, 0.002).rotation.y = 0.4;                             // chewing gum
}
