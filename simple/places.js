// What every place outside the flat is made of: the same pieces as the flat (kit, from flat.js), but with x counted from
// the place's own corner of the world; the patrol car, wet asphalt, rain, doors.
function placeKit(kit, X) {
  const { T, M, std, pbr, glowing, rnd, root, wall, plane, painted, makeDoor, block, scene } = kit;
  const w = (x0, z0, x1, z1, ...rest) => wall(X + x0, z0, X + x1, z1, ...rest);
  const box = (a, b, c, m, x, y, z, parent, ...rest) => kit.box(a, b, c, m, parent ? x : X + x, y, z, parent || root, ...rest);
  const soft = (a, b, c, m, x, y, z, parent) => kit.cushion(a, b, c, m, parent ? x : X + x, y, z, parent || root);
  const cyl = (a, b, h, m, x, y, z, parent, n) => kit.cyl(a, b, h, m, parent ? x : X + x, y, z, parent || root, n);
  const flat = (a, b, m, x, y, z, turn = 0) => { const o = plane(a, b, m, X + x, y, z); o.rotation.set(-Math.PI / 2, 0, turn); return o; };
  const stop = (x0, z0, x1, z1, h, color) => block(X + x0, z0, X + x1, z1, h, color);
  const group = (x, y, z, turn = 0) => { const g = new T.Group(); g.position.set(X + x, y, z); g.rotation.y = turn; root.add(g); return g; };
  const FONT = 'Bahnschrift, "Arial Narrow", Arial, sans-serif';
  const asphalt = painted(512, 512, g => {
    g.fillStyle = '#3a3c3f'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 7000; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '200,205,215'},${rnd(0.1)})`; g.fillRect(rnd(512), rnd(512), rnd(1, 4), rnd(1, 4)); }
    for (let i = 0; i < 9; i++) { const x = rnd(512), y = rnd(512), r = rnd(30, 90), q = g.createRadialGradient(x, y, 2, x, y, r); q.addColorStop(0, 'rgba(8,10,14,.75)'); q.addColorStop(0.8, 'rgba(8,10,14,.5)'); q.addColorStop(1, 'rgba(8,10,14,0)'); g.fillStyle = q; g.fillRect(0, 0, 512, 512); }
    g.strokeStyle = 'rgba(8,8,9,.8)'; g.lineWidth = 2;
    for (let i = 0; i < 6; i++) { let x = rnd(512), y = rnd(512); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 10; k++) g.lineTo(x += rnd(-30, 30), y += rnd(-6, 34)); g.stroke(); }
  });
  asphalt.wrapS = asphalt.wrapT = T.RepeatWrapping;
  const leaves = {};
  function leafAt(name, hinge, z, width, m, label) {
    const g = makeDoor(width, m, label);
    g.position.set(X + hinge, 0, z);
    scene.add(g);
    kit.blocker(0, 0, -0.03, width, 2.08, 0.03, 0x7fa0a0, g);
    leaves[name] = g;
  }
  // The patrol car, waiting (cars.js). Its nose points to -x, or with turn = 0 to -z. lit: its lamps are on; unit: '17', '08', '14' or '31'.
  function patrolCar(x, z, turn = Math.PI / 2, look) {
    buildCruiser(kit, group(x, 0, z, turn), look);
    const [a, b] = turn ? [2.52, 0.95] : [0.95, 2.52];
    stop(x - a, z - b, x + a, z + b, 1.4, 0x0d0e11);
  }
  // Rain over a yard or a street, between these edges.
  function rainOver(x0, x1, z0, z1, n) {
    const at = new Float32Array(n * 6), end = new Float32Array(n * 2), g = new T.BufferGeometry();
    for (let i = 0; i < n; i++) { const x = X + rnd(x0, x1), y = rnd(7), z = rnd(z0, z1); at.set([x, y, z, x, y, z], i * 6); end[i * 2 + 1] = 1; }
    g.setAttribute('position', new T.BufferAttribute(at, 3));
    g.setAttribute('end', new T.BufferAttribute(end, 1));
    const rain = new T.LineSegments(g, new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { time: { value: 0 } },
      vertexShader: 'attribute float end; uniform float time; varying float a; void main() { vec3 p = position; float h = fract(p.x * 7.31 + p.z * 3.17); p.y = mod(p.y - time * (7.0 + 2.0 * h), 7.0) + end * 0.24; p.x += end * 0.02; a = 0.05 + 0.08 * h; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
      fragmentShader: 'varying float a; void main() { gl_FragColor = vec4(vec3(0.75, 0.78, 0.9) * a, 1.0); }'
    }));
    rain.frustumCulled = false;
    scene.add(rain);
    return rain;
  }
  const doorOf = (swingDoor, leaf, hinge, z, width) => swingDoor(leaf, width - 0.22, width < 0.8 ? 1.5 : 1.62, open => open, [X + hinge, z - 0.05, X + hinge + width, z + 0.05, 2.1], [X + hinge - 0.05, z - width - 0.04, X + hinge + 0.06, z - 0.02, 2.1], [X + hinge - 0.4, z - 1.35, X + hinge + width + 0.4, z + 0.4]);
  return { w, box, soft, cyl, flat, stop, group, FONT, asphalt, leaves, leafAt, patrolCar, rainOver, doorOf };
}

// What places in the open country are made of (road.js, county6.js): ground, plants, glows. night: the group for all that is not merged
// with the building; rnd: the place's own row of chance numbers, so that it looks the same every time.
function landKit(kit, night, rnd) {
  const { T, painted } = kit;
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
  const tiled = (w, h, draw) => { const t = painted(w, h, draw); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; };
  const speck = (g, w, h, n, colors, most) => { for (let i = 0; i < n; i++) { g.fillStyle = colors[Math.floor(rnd(colors.length))]; const s = rnd(1, most); g.fillRect(rnd(w), rnd(h), s, s * rnd(0.6, 1.2)); } };
  // Leaves take light as if they faced whoever looks: a flashlight always finds them, a lamp behind them leaves them black.
  function leafMaterial(leafy) {
    const leafM = new T.MeshPhongMaterial({ map: leafy, alphaTest: 0.35, side: T.DoubleSide, specular: 0x000000, shininess: 1 });
  leafM.onBeforeCompile = s => {
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', 'normal = normalize(normalize(vViewPosition) + 0.45 * (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);');
  };
    return leafM;
  }
  // Flat cards standing or lying, [cell, width, height, x, y, z, turn, lying].
  const cardsOf = CELL => function cards(list) {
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
  };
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
  const round = painted(128, 128, g => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.12, 'rgba(255,255,255,.55)'); q.addColorStop(0.4, 'rgba(255,255,255,.12)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });
  function glow(color, size, x, y, z, power = 1, fog = true) {
    const s = new T.Sprite(new T.SpriteMaterial({ color, map: round, blending: T.AdditiveBlending, depthWrite: false, opacity: power, fog: false }));
    s.position.set(x, y, z);
    s.scale.setScalar(size);
    night.add(s);
    return s;
  }
  // The light hanging in the wet air
  const beamM = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
    vertexShader: 'varying float along; varying vec3 n, eye; void main() { along = uv.y; n = normalMatrix * normal; vec4 p = modelViewMatrix * vec4(position, 1.0); eye = -p.xyz; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'varying float along; varying vec3 n, eye; void main() { float soft = pow(abs(dot(normalize(n), normalize(eye))), 2.5); gl_FragColor = vec4(0.9, 0.95, 1.0, 0.05 * soft * along * along); }' });
  return { surface, line, tiled, speck, leafMaterial, cardsOf, many, round, glow, beamM };
}
