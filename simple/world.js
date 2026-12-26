// The world: a list of places, of which only the one the officer is in is updated and drawn. A place is fetched and built when it
// is first needed; the one before it is kept for the way back, older ones are thrown away. A new place needs three things:
// its own file with a build function (see road.js or precinct.js), a line in REGISTRY, and an address in car.js (PLACES).
//   file, build: the script and the function in it.  people: whose models to fetch ahead, during the drive.
const REGISTRY = {
  precinct: { file: 'precinct.js', build: 'buildPrecinct', people: ['diaz', 'park', 'osei', 'nowak', 'drunk'] },
  road: { file: 'road.js', build: 'buildRoad', people: ['cole'] },
  county6: { file: 'county6.js', build: 'buildCounty6', people: ['boyd', 'whelan', 'tran'] },
  '4C': { file: 'flat.js', build: 'buildFlat', people: ['neighbor', 'hale'] },
  motel: { file: 'motel.js', build: 'buildMotel', people: ['cop', 'gun2'] },
  bar: { file: 'bar.js', build: 'buildBar', people: ['hall', 'gun1'] }
};
// Places on the officer's map. The others stay in the project and are never fetched; ?places=all brings them back for a test.
const ON_MAP = ['precinct', 'road', 'county6'];
const KEPT = 2;                                              // how many places stay in memory: this one and the last one

function buildWorld(scene) {
  const T = THREE;
  const rnd = (a, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
  const all = new URLSearchParams(location.search).get('places') === 'all' || CHAPTER.old;
  const tex = name => assets.picture(name, { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, anisotropy: 8 });
  const std = o => new T.MeshStandardMaterial({ roughness: 0.7, metalness: 0, ...o });
  const pbr = (name, o = {}, rough) => std({ map: tex(name), normalMap: tex(name + '_n'), ...(rough ? { roughnessMap: tex(name + '_r'), roughness: 1 } : { roughness: 0.92 }), ...o });
  const glowing = color => new T.MeshBasicMaterial({ color });
  // Made when first asked for, so that a place fetches only the pictures it uses.
  const recipes = {
    corr: () => pbr('wallC'), wall: () => pbr('wallA'), carpet: () => pbr('carpet'), floor: () => pbr('floor', {}, 1), ceil: () => pbr('ceil'),
    door: () => pbr('paint', {}, 1), wood: () => pbr('wood', {}, 1), woodD: () => pbr('wood', { color: 0x8a8078 }, 1), woodL: () => pbr('wood', { color: 0xffe2c0 }, 1),
    cab: () => pbr('paint', { color: 0x9fb8a6, map: tex('ceil') }, 1),
    brass: () => std({ color: 0xb08d4a, metalness: 0.35, roughness: 0.35 }), steel: () => std({ color: 0xa9afb4, metalness: 0.3, roughness: 0.35 }),
    steelD: () => std({ color: 0x5b6166, metalness: 0.3, roughness: 0.45 }), black: () => std({ color: 0x0e0f11, roughness: 0.5 }),
    white: () => std({ color: 0xc9c5b6, roughness: 0.5 }), china: () => std({ color: 0xb5b1a4, roughness: 0.2 }), red: () => std({ color: 0x9c1f18, roughness: 0.35 }),
    sofa: () => pbr('cloth', { color: 0x59654f }), pillow: () => pbr('cloth', { color: 0x94593c }), curtain: () => pbr('cloth', { color: 0x6d2f2c, side: T.DoubleSide }),
    coat: () => pbr('cloth', { color: 0x5a554c, side: T.DoubleSide }), coat2: () => pbr('cloth', { color: 0x5b3530, side: T.DoubleSide }),
    rug: () => pbr('carpet', { color: 0x9a6a5c }), shade: () => std({ color: 0x5d2a24, roughness: 0.3, side: T.DoubleSide }), cream: () => std({ color: 0xb8a27a, roughness: 0.9, side: T.DoubleSide })
  }, M = {};
  for (const name in recipes) Object.defineProperty(M, name, { get() { const m = recipes[name](); Object.defineProperty(this, name, { value: m }); return m; }, configurable: true });

  // ---- What one place is built with. stage holds everything of it; root is the part of it that gets merged.
  function makeKit() {
    const stage = new T.Group(), root = new T.Group(), lights = [], things = [];
    stage.add(root);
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

    let tiles4 = null;
    const tiles = () => {
      if (tiles4) return tiles4;
      tiles4 = painted(256, 256, g => {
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
      tiles4.wrapS = tiles4.wrapT = T.RepeatWrapping;
      return tiles4;
    };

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
    const wetGlass = () => { if (!rainPicture.image.width || rainPicture.fresh) return; rainPicture.fresh = true; rain(0); };
    const glass = new T.MeshBasicMaterial({ map: rainPicture, color: 0x777777 });
    function windowAt(x, y, z, ry, curtains) {
      wetGlass();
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
    const drain = (w, h, draw) => new T.MeshStandardMaterial({ map: painted(w, h, draw), transparent: true, depthWrite: false, roughness: 0.25, polygonOffset: true, polygonOffsetFactor: -2 });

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
      l.power4 = power;
      l.dirty = false;
      l.visible = false;
      l.presence = 0;
      stage.add(l);
      lights.push(l);
      return l;
    }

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

    // Things to look at: where, and which clue of case.js.
    const look = (id, x, y, z, seen = () => true) => things.push({ at: () => new T.Vector3(x, y, z), reach: 2.3, seen: () => seen() && (glow > 0 || brightness(body) > 0.2), text: () => CASE.clues[id].name, use() { talk.look(id, new T.Vector3(x, y, z)); } });
    return { T, M, std, pbr, glowing, rnd, root, scene: stage, fog: scene.fog, wall, blocker, block, solid, blockers, walls, add, box, cushion, cyl, ball, lathe, plane, painted, drain, get tiles() { return tiles(); }, frame, makeDoor, shutDoor, windowAt, glass, rain, lights, things, swinging, pointLight, swingDoor, look, hear, redraw };
  }
  const hear = (name, options) => { if (sound && sound.play) sound.play(name, options); };

  // ---- Fewer, bigger meshes: everything fixed is merged by material, separately for each part of a place,
  // so that a part behind a shut door need not be drawn. The part 'all' is always drawn.
  function merger(root, partOf, parts) {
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
    return merge;
  }

  // ---- Fetching, building, entering and throwing away
  const built = {};                                          // name: promise of a place
  let now = null, recent = [];
  const fetch = name => built[name] || Promise.all([assets.script(REGISTRY[name].file), ...REGISTRY[name].people.map(k => people.fetch(k))]);
  function build(name) {
    const kit = makeKit(), place = (0, eval)(REGISTRY[name].build)(kit), stage = kit.scene, parts = { all: [], own: [] };                     // own: the officer's car, not drawn while they sit in it
    for (const part of place.parts) parts[part] = [];
    const merge = merger(kit.root, g => { g.computeBoundingBox(); const { min, max } = g.boundingBox, own = place.parked && place.parked.box; return own && min.x > own[0] && max.x < own[2] && min.z > own[1] && max.z < own[3] ? 'own' : place.partOf(min, max); }, parts);
    const shootable = [...merge(kit.root), ...place.leaves.flatMap(g => merge(g)), ...(place.hits || [])];
    Object.assign(place, { name, kit, stage, partMeshes: parts, shootable, shown: '', fresh: true });
    Object.defineProperties(place, Object.getOwnPropertyDescriptors(place.wire(kit)));
    for (const o of [place.rain, ...(place.kept || [])]) if (o) parts[place.parts[0]].push(o);     // kept: what a place has built outside the merged map
    for (const [part, o] of place.also || []) parts[part].push(o);
    stage.visible = false;
    stage.userData.asleep = true;
    scene.add(stage);
    talk.settle(place);
    if (place.desk) laptop.attach(place.desk.screen);
    return place;
  }
  function prepare(name) {
    if (!built[name]) {
      built[name] = fetch(name).then(() => build(name));
      built[name].catch(() => { delete built[name]; });
    }
    return built[name].then(place => assets.ready().then(() => place));
  }
  // Frees everything only this place uses. A picture that somebody else still shows stays.
  function drop(place) {
    const inUse = new Set(), eachMap = (o, tell) => { for (const m of [].concat(o.material || [])) for (const k in m) if (m[k] && m[k].isTexture) tell(m[k]); };
    scene.remove(place.stage);
    scene.traverse(o => { eachMap(o, t => inUse.add(t)); for (const m of [].concat(o.material || [])) inUse.add(m); });
    talk.unsettle(place);
    if (place.desk) laptop.detach(place.desk.screen);
    place.stage.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.isInstancedMesh) o.dispose();
      if (o.skeleton) o.skeleton.dispose();
      eachMap(o, t => { if (!inUse.has(t)) t.dispose(); });
      for (const m of [].concat(o.material || [])) if (!inUse.has(m)) m.dispose();
    });
    delete built[place.name];
  }
  function sleep(place, yes) { place.stage.visible = !yes; place.stage.userData.asleep = yes; }
  // Lays a place round the officer. The three lamps that burn in it take over the shadow maps of the last three.
  function wake(place) {
    if (now === place) return;
    if (now) sleep(now, true);
    now = place;
    sleep(place, false);
    const maps = burning.map(l => { const m = l.shadow.map; l.shadow.map = null; l.visible = false; l.presence = 0; return m; });
    burning = chooseLights(body);
    burning.forEach((l, i) => { Object.assign(l, { visible: true, presence: 1, dirty: false }); l.shadow.map = maps[i] || null; l.shadow.needsUpdate = true; });
    place.shown = '';
    showParts(body);
    const air = place.air || { far: 50, near: 1e5, thick: 2e5 };                  // far: how far the camera draws; near, thick: where fog begins and ends
    camera.far = air.far;
    camera.updateProjectionMatrix();
    Object.assign(scene.fog, { near: air.near, far: air.thick });
    world.changed(place);
    recent = [place, ...recent.filter(p => p !== place)];
    for (const old of recent.splice(KEPT)) drop(old);
  }

  // ---- Every frame, for the place the officer is in
  let burning = [];
  const redraw = () => { for (const l of burning) l.dirty = true; };
  // The first three that apply, most important first: the room's own, then whatever shines in through open doors.
  const chooseLights = officer => [...new Set([...now.choose(officer), ...now.lights].filter(Boolean))].slice(0, 3);
  // Somebody who walks: their shadow moves in every frame. A lamp's shadow is six pictures, one to each side of it; only the one or two
  // they are seen in are drawn anew, so nothing else of the place has to be drawn for the other sides.
  let walkers = [];
  const SIDES = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0]];
  function oneSide(shadow, side) {                           // side: only this one of the six; -1: all
    if (!shadow.sides) {
      const matrices = shadow.updateMatrices, count = shadow.getViewportCount, port = shadow.getViewport;
      shadow.sides = true;
      shadow.getViewportCount = () => shadow.only < 0 ? count.call(shadow) : 1;
      shadow.getViewport = i => port.call(shadow, shadow.only < 0 ? i : shadow.only);
      shadow.updateMatrices = (light, i) => matrices.call(shadow, light, shadow.only < 0 ? i : shadow.only);
    }
    shadow.only = side;
    if (!shadow.map) return;
    shadow.map.scissorTest = side >= 0;                      // or the other five would be wiped
    if (side < 0) return;
    const v = shadow._viewports[side], w = shadow.mapSize.x, h = shadow.mapSize.y;
    shadow.map.scissor.set(v.x * w, v.y * h, w, h);
  }
  // One picture a frame for all the lamps together. The lamp that matters most to the walker and has waited longest goes first; a lamp that is
  // dark at the moment (the light bar between two flashes) waits, and for somebody who stands still now and then is enough.
  let frame4 = 0;
  function walkingShadows() {
    frame4++;
    let best = null, most = 0;
    for (const l of burning) {
      if (l.shadow.needsUpdate || !l.shadow.map) { oneSide(l.shadow, -1); l.drawn4 = frame4; most = Infinity; continue; }     // a whole one is drawn in this frame: enough
      const seen = new Set();
      let near = 0;
      for (const [p, wide, high, still] of walkers) {
        const far = Math.hypot(p.x - l.position.x, p.z - l.position.z);
        if (far > Math.min(45, l.distance)) continue;
        near = Math.max(near, (still ? 0.15 : 1) * l.intensity / (1 + far) ** l.decay);
        for (const x of [-wide, wide]) for (const z of [-wide, wide]) for (const y of [0, high]) {
          const d = [p.x + x - l.position.x, p.y + y - l.position.y, p.z + z - l.position.z], a = d.map(Math.abs), k = a.indexOf(Math.max(...a));
          seen.add(k === 0 ? (d[0] > 0 ? 0 : 1) : k === 1 ? (d[1] > 0 ? 4 : 5) : d[2] > 0 ? 2 : 3);
        }
      }
      l.now4 = [...seen];
      l.all4 = [...new Set([...l.now4, ...(l.sides4 || [])])];                                 // also the one they have just left
      if (!l.all4.length) continue;
      const wait = frame4 - (l.drawn4 || 0), moving = walkers.some(w => !w[3]);
      if (wait < (moving ? 2 : 8)) continue;
      const weight = wait * Math.sqrt(near) + (wait > 40 ? 1 : 0);
      if (weight > most) { most = weight; best = l; }
    }
    walkers = [];
    if (!best || most === Infinity) return;
    best.drawn4 = frame4;
    best.turn4 = ((best.turn4 || 0) + 1) % best.all4.length;
    if (!best.turn4) best.sides4 = best.now4;
    oneSide(best.shadow, best.all4[best.turn4]);
    best.shadow.needsUpdate = true;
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
    if (now.moon) now.moon.intensity *= 1 + 9 * flash;
    if (now.dim) now.dim(flash, time, dt);
    const stale = burning.find(l => l.dirty);
    if (stale) {
      stale.dirty = false;
      stale.shadow.needsUpdate = true;
      burning.push(burning.splice(burning.indexOf(stale), 1)[0]);              // the others first next time
    }
    walkingShadows();
  }
  function moveDoors(dt) {
    const { swinging, solid } = now.kit;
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
  }
  function showParts(officer) {
    const see = now.see(officer), key = Object.values(see).join();
    if (key === now.shown) return;
    now.shown = key;
    for (const name in now.partMeshes) if (name !== 'all' && name !== 'own') for (const o of now.partMeshes[name]) o.visible = !!see[name];
    redraw();
  }
  // How much building light there is where the officer stands, 0..1. In the dark nothing can be found without a flashlight.
  const brightness = p => now ? now.brightness(p) : 0;

  // Is there a wall or a shut door between the eye and a thing? The last few centimetres do not count: things hang on walls.
  function hidden(eye, way, far) {
    const { swinging, walls } = now.kit, shut = swinging.filter(d => d.open < 0.6).map(d => d.held).concat(now.closed ? now.closed() : []);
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
    if (!now) return best;
    for (const t of now.kit.things) {
      const to = t.at().sub(eye), far = to.length();
      if (far > (t.reach || 1.7) || t.seen && !t.seen()) continue;
      const s = to.divideScalar(far).dot(way);
      if (s > score && !hidden(eye, to, far)) { score = s; best = t; }
    }
    return best;
  }

  function nearest(box, x, z) { return [Math.max(box[0], Math.min(box[2], x)), Math.max(box[1], Math.min(box[3], z))]; }

  const noLamp = { on: false, position: new T.Vector3() }, nobody = {};
  const world = {
    fetch, prepare, redraw, lookedAt, brightness, hear,
    changed() {},                                            // index.html: what the flashlight and bullets can hit is new
    onMap: name => all || ON_MAP.includes(name),
    get at() { return now ? now.name : ''; },
    get place() { return now; },
    get resident() { return recent.map(p => p.name); },
    get stage() { return now && now.stage; },
    get lamp() { return now && now.lamp || noLamp; },
    get homes() { return now && now.homes || nobody; },
    get folk() { return now && now.folk || nobody; },
    get desk() { return now && now.desk; },
    get doors() { return now && now.doors || nobody; },
    get riding() { return !!(now && now.riding); },
    get sway() { return !now ? 0 : now.ground ? now.ground(body) : now.sway || 0; },     // how much higher or lower the officer's eyes are
    whereIs: p => now ? now.whereIs(p) : 'street',
    // What the officer walks on, for the sound of the steps: 'asphalt', 'gravel', 'grass', or '' for the floor of a house.
    surface: p => !now ? '' : now.surface ? now.surface(p) : /yard|street/.test(now.whereIs(p)) ? 'asphalt' : '',
    lightning() { bolt = 0.5; },
    // Asked for in every frame by whoever moves: a point on the ground, how wide and how high they are.
    walker(p, { wide = 0.45, high = 1.9, still = false } = {}) { walkers.push([p, wide, high, still]); },
    // Calls draw once with the three lamps that burn, every shadow drawn anew.
    allShadows(draw) {
      for (const l of burning) { oneSide(l.shadow, -1); l.shadow.needsUpdate = true; }
      draw();
    },
    // Moves a standing body out of walls and furniture.
    push(p, radius) {
      if (!now) return;
      for (let pass = 0; pass < 2; pass++) for (const box of now.kit.solid) {
        const [x, z] = nearest(box, p.x, p.z), dx = p.x - x, dz = p.z - z, far = Math.hypot(dx, dz);
        if (far >= radius) continue;
        if (far > 1e-5) { p.x = x + dx / far * radius; p.z = z + dz / far * radius; continue; }
        const out = [[p.x - box[0], -1, 0], [box[2] - p.x, 1, 0], [p.z - box[1], 0, -1], [box[3] - p.z, 0, 1]].sort((a, b) => a[0] - b[0])[0];
        p.x += out[1] * (out[0] + radius);
        p.z += out[2] * (out[0] + radius);
      }
    },
    inside: (x, y, z) => !!now && now.kit.solid.some(b => y < b[4] && x > b[0] && x < b[2] && z > b[1] && z < b[3]),
    // Lays the place round the officer's car without anybody getting out: on the way there.
    async enter(name) {
      const place = await prepare(name), [x, z] = place.parked ? [place.parked.x, place.parked.z] : place.arrive;
      body.set(x, 0, z);
      wake(place);
    },
    get parked() { return now && now.parked; },              // where the car stands, if the officer can sit in it there: { x, z, turn, box }
    sit(yes) {                                               // in the car now: from inside there is no outside of it
      if (!now || !now.parked || now.sits === yes) return;
      now.sits = yes;
      for (const o of now.partMeshes.own) o.visible = !yes;
      if (now.seated) now.seated(yes);
      redraw();
    },
    // The officer is there from now on: beside the car, or, in 4C, in the lift.
    async arriveAt(name) {
      const place = await prepare(name);
      body.set(place.arrive[0], 0, place.arrive[1]);
      camera.rotation.set(0, place.facing || 0, 0);
      wake(place);
      belt.show();
      redraw();
      if (place.arrived) place.arrived();
    },
    update(dt, time, officer) {
      if (!now) return;
      if (now.rain) now.rain.material.uniforms.time.value = time;
      if (now.update) now.update(dt, time, officer);
      moveDoors(dt);
      showParts(officer);
      moveLights(dt, time, officer);
      const haze = scene.getObjectByName('ambient'), goal = now.haze ? now.haze(officer) : 0.014;      // light from nowhere
      haze.intensity += (goal - haze.intensity) * 0.12;
    }
  };
  return world;
}
