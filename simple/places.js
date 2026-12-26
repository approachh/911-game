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
  // The patrol car, waiting. Its nose points to -x, or with turn = 0 to -z.
  function patrolCar(x, z, turn = Math.PI / 2) {
    const g = group(x, 0, z, turn), white = std({ color: 0xb9bcbd, roughness: 0.3 }), dark = std({ color: 0x0d0e11, roughness: 0.22, metalness: 0.2 }), pane = std({ color: 0x06080b, roughness: 0.1 });
    const side = (points, width, m) => { const s = new T.ExtrudeGeometry(new T.Shape(points.map(p => new T.Vector2(...p))), { depth: width - 0.1, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 3 }); s.translate(0, 0, -(width - 0.1) / 2); s.rotateY(-Math.PI / 2); return kit.add(s, m, 0, 0, 0, g); };
    side([[-2.35, 0.32], [-2.38, 0.72], [-2.1, 0.86], [-1.05, 0.95], [1.5, 0.97], [2.25, 0.9], [2.36, 0.6], [2.32, 0.34]], 1.78, dark);
    side([[-1.05, 0.95], [-0.38, 1.4], [0.75, 1.42], [1.5, 0.97]], 1.5, pane);
    side([[-0.42, 1.38], [-0.34, 1.45], [0.72, 1.47], [0.82, 1.38]], 1.42, white);
    for (const s of [-1, 1]) {
      box(0.012, 0.5, 1.95, white, s * 0.892, 0.66, 0.1, g, 0);
      const word = plane(1.5, 0.3, std({ color: 0xffffff, transparent: true, map: painted(512, 100, c => { c.fillStyle = '#1c3f7d'; c.font = `700 84px ${FONT}`; c.textAlign = 'center'; c.fillText('POLICE', 256, 80); }) }), s * 0.901, 0.7, 0.1, s * Math.PI / 2, g);
      word.receiveShadow = true;
      for (const z of [-0.36, 0.55]) box(0.05, 0.42, 0.05, dark, s * 0.72, 1.18, z, g).rotation.z = s * 0.3;
      box(0.014, 0.025, 0.16, dark, s * 0.9, 0.86, -0.1, g, 0);
      for (const z of [-1.5, 1.42]) { const t = cyl(0.34, 0.34, 0.22, M.black, s * 0.8, 0.34, z, g, 28); t.rotation.z = Math.PI / 2; const hub = cyl(0.19, 0.19, 0.235, M.steelD, s * 0.8, 0.34, z, g, 20); hub.rotation.z = Math.PI / 2; }
      box(0.36, 0.13, 0.05, glowing(0xcfd6dd), s * 0.64, 0.68, -2.37, g, 0.01);
      box(0.32, 0.13, 0.05, glowing(0x6a0f0c), s * 0.66, 0.72, 2.35, g, 0.01);
      kit.ball(0.1, dark, s * 1, 0.99, -0.82, g).scale.set(1.1, 0.7, 0.6);
      box(0.56, 0.1, 0.24, std({ color: s < 0 ? 0x16389a : 0x8a1512, roughness: 0.15 }), s * 0.32, 1.55, 0.1, g, 0.02);
    }
    const [a, b] = turn ? [2.45, 0.95] : [0.95, 2.45];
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
