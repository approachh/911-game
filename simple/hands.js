// The pistol, and gloved hands that close round whatever they hold.
// Sight line: the tops of both sights are at y = SIGHT, so aiming puts them on the screen centre.
const SIGHT = 0.052;
// Pistol lowered: still in both hands, across the body, muzzle to the floor and aside.
// right, left: elbows as the camera sees them; palm: slant of the right palm on the grip.
const LOWERED = { at: [0.09, -0.215, -0.42], tilt: -1, turn: 0.4, roll: 0.3, palm: [0, 1, 0.9], right: [0.26, -0.27, 0.03], bulk: 0.86, left: [-0.16, -0.4, -0.02] };

function buildGun() {
  const gun = new THREE.Group();
  gun.rotation.order = 'YXZ';
  // A point given as the camera sees it, in the space of the lowered pistol.
  const whenLowered = (x, y, z) => new THREE.Vector3(x, y, z).sub(new THREE.Vector3(...LOWERED.at))
    .applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(LOWERED.tilt, LOWERED.turn, LOWERED.roll, 'YXZ')).invert()).toArray();
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const mat = (color, roughness, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const steel = mat(0x33363b, 0.38, 0.65), polymer = mat(0x1b1c1f, 0.7), black = mat(0x050506, 0.9);
  const dot = new THREE.MeshBasicMaterial({ color: 0x9dff7a });

  // Moving parts: the slide runs back with every shot, the magazine leaves the grip on a reload.
  gun.slide = new THREE.Group();
  gun.magazine = new THREE.Group();
  gun.add(gun.slide, gun.magazine);
  let part = gun;                                       // what add() puts new pieces on
  function add(geometry, material, x = 0, y = 0, z = 0) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    part.add(mesh);
    return mesh;
  }
  const box = (w, h, d, material, x, y, z) => add(new THREE.BoxGeometry(w, h, d), material, x, y, z);

  // A part cut from its side outline (z along the barrel, y up) with bevelled edges.
  function profile(points, width, material, bevel = 0.0025) {
    const shape = new THREE.Shape(points.map(([z, y]) => new THREE.Vector2(z, y)));
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: width - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2
    });
    geometry.translate(0, 0, -(width - bevel * 2) / 2);
    geometry.rotateY(-Math.PI / 2);
    return add(geometry, material);
  }

  part = gun.slide;
  profile([[-0.152, 0.006], [-0.152, 0.032], [-0.142, 0.04], [0.05, 0.04], [0.052, 0.006]], 0.031, steel);  // slide
  part = gun;
  profile([[-0.14, -0.012], [-0.14, 0.008], [0.056, 0.008], [0.064, -0.012], [0.04, -0.02], [-0.045, -0.02]], 0.028, polymer);  // frame
  profile([[0.008, -0.01], [0.052, -0.01], [0.066, -0.108], [0.022, -0.114]], 0.029, polymer, 0.005);      // grip
  part = gun.magazine;
  profile([[0.018, -0.108], [0.07, -0.102], [0.072, -0.118], [0.02, -0.126]], 0.032, black);                // magazine base
  profile([[0.016, -0.012], [0.045, -0.012], [0.059, -0.11], [0.03, -0.112]], 0.019, steel);                // and its body, inside the grip
  part = gun;
  const guard = add(new THREE.TorusGeometry(0.019, 0.003, 8, 24, Math.PI * 1.25), polymer, 0, -0.022, -0.012);
  guard.rotation.set(0, Math.PI / 2, Math.PI * 0.88);
  box(0.005, 0.018, 0.005, steel, 0, -0.026, -0.01).rotation.x = 0.3;                                        // trigger
  part = gun.slide;
  for (let i = 0; i < 6; i++) box(0.0318, 0.024, 0.0022, black, 0, 0.024, 0.012 + i * 0.006);               // serrations
  box(0.002, 0.013, 0.036, black, 0.0151, 0.029, -0.04);                                                    // ejection port
  part = gun;
  const barrel = add(new THREE.CylinderGeometry(0.0078, 0.0078, 0.09, 16), steel, 0, 0.022, -0.106);         // seen when the slide is back
  barrel.rotation.x = Math.PI / 2;
  const muzzle = add(new THREE.CylinderGeometry(0.0065, 0.0065, 0.004, 16), black, 0, 0.022, -0.152);
  muzzle.rotation.x = Math.PI / 2;

  // Small lamp on the rail under the barrel: it lights only what the muzzle points at.
  profile([[-0.138, -0.04], [-0.138, -0.021], [-0.075, -0.021], [-0.075, -0.033], [-0.085, -0.04]], 0.024, polymer);
  gun.lamp = add(new THREE.CircleGeometry(0.0075, 20), new THREE.MeshBasicMaterial({ color: 0xfff6da }), 0, -0.031, -0.1405);
  gun.lamp.rotation.y = Math.PI;

  part = gun.slide;
  // Sights: one front post, a rear notch with a gap, and dots to line up.
  box(0.0045, SIGHT - 0.039, 0.007, black, 0, (SIGHT + 0.039) / 2, -0.141);
  for (const s of [-1, 1]) box(0.008, SIGHT - 0.039, 0.008, black, s * 0.0095, (SIGHT + 0.039) / 2, 0.042);
  add(new THREE.CircleGeometry(0.0016, 12), dot, 0, SIGHT - 0.0035, -0.137);
  for (const s of [-1, 1]) add(new THREE.CircleGeometry(0.0016, 12), dot, s * 0.0095, SIGHT - 0.0035, 0.0465);
  part = gun;

  // The grip as a solid the fingers can feel: a slanted block with rounded edges.
  const grip = extra => p => {
    const y = p.y + 0.06, z = p.z - 0.037 + y * 0.14;
    const dx = Math.abs(p.x) - 0.0085, dy = Math.abs(y) - 0.055, dz = Math.abs(z) - 0.016;
    return Math.hypot(Math.max(dx, 0), Math.max(dy, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dy, dz), 0) - 0.006 - extra;
  };
  const right = {
    solid: grip(0), knuckle: [0.029, -0.047, 0.02], fingers: [0.14, 0, -1], across: [0, 1, -0.14],
    index: [0.12, 0.1, 0.1], thumb: [[-0.55, 0.35, -0.75], [-0.35, 0.12, -1], [0.05, -0.02, -1]],
    elbow: [0.19, -0.34, 0.26], bulk: 1
  };
  const left = {
    solid: grip(0.0185), knuckle: [-0.036, -0.062, 0.004], fingers: [-0.12, -0.12, -1], across: [0, 1, -0.2],
    thumb: [[0.1, 0.45, -0.85], [0.12, 0.1, -1], [0.08, 0, -1]],
    elbow: [-0.23, -0.35, 0.22]
  };
  // Lowered, the left palm slides round to the front of the right fist, in line with its own forearm.
  gun.add(makeHand('R', right, { ...right, across: LOWERED.palm, bulk: LOWERED.bulk, elbow: whenLowered(...LOWERED.right) },
    { ...right, index: [0.3, 1.0, 0.75] }));             // finger on the trigger, only while firing
  gun.leftHand = makeHand('L', left, {
    ...left, knuckle: [-0.026, -0.054, -0.014], fingers: [0.5, 0.3, -0.8], across: [-0.1, 1, 0.3],
    thumb: [[0, 0.55, -0.6], [0.12, 0.22, -1], [0.08, 0, -1]],
    elbow: whenLowered(...LOWERED.left)
  });
  gun.add(gun.leftHand);
  return gun;
}

// Small repeating patterns painted on a canvas, used as bumps.
function pattern(size, draw, rx, ry) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 4;
  return t;
}
const weave = (rx, ry) => pattern(128, (g, n) => {
  for (let y = 0; y < n; y += 4)
    for (let x = 0; x < n; x += 4) {
      g.fillStyle = `hsl(0,0%,${((x + y) / 4) % 3 ? 45 : 65 + Math.random() * 15}%)`;
      g.fillRect(x, y, 4, 4);
    }
}, rx, ry);
const cloth = new THREE.MeshStandardMaterial({ color: 0x33436a, roughness: 0.95, bumpMap: weave(14, 26), bumpScale: 0.0005, side: THREE.DoubleSide });
const knit = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, side: THREE.DoubleSide, roughness: 0.72, bumpMap: weave(16, 16), bumpScale: 0.0005 });
const strapMaterial = new THREE.MeshStandardMaterial({ color: 0x2c2e33, roughness: 0.6, side: THREE.DoubleSide });

// A gloved hand. The palm is placed by hand, the fingers then bend until they touch "solid".
// knuckle: middle finger's knuckle; fingers: wrist-to-knuckle direction; across: little finger
// to index; index: fixed bends for a finger kept off the trigger; thumb: direction of its three bones;
// bulk: thickness of the wrist and forearm (1 is normal); forearm: metres added to its radius at the elbow.
// With a second pose the hand can move into it: moveHand(group, 0..1). The steps between are real
// poses too, so fingers swing round the grip instead of shrinking straight through it.
const STEPS = 4;
function makeHand(side, pose, second, extra) {
  const group = shapeHand(side, pose);
  if (!second) return group;
  const addShape = shape => shapeHand(side, shape).children.forEach((other, i) => {
    const morph = group.children[i].geometry.morphAttributes;
    (morph.position = morph.position || []).push(other.geometry.attributes.position);
    (morph.normal = morph.normal || []).push(other.geometry.attributes.normal);
  });
  const mix = (a, b, t) => Array.isArray(a) ? a.map((v, i) => mix(v, b[i], t)) : typeof a === 'number' ? a + (b - a) * t : a;
  for (let step = 1; step <= STEPS; step++) {
    const between = {};
    for (const key in pose) between[key] = mix(pose[key], second[key], step / STEPS);
    addShape(between);
  }
  if (extra) addShape(extra);                           // one more shape, blended in by moveHand's third argument
  for (const mesh of group.children) {
    mesh.material = mesh.material.clone();
    mesh.material.morphTargets = mesh.material.morphNormals = true;
    mesh.updateMorphTargets();
  }
  return group;
}
function moveHand(mesh, t, extra = 0) {
  const at = t * STEPS;
  for (let step = 1; step <= STEPS; step++) mesh.morphTargetInfluences[step - 1] = Math.max(0, 1 - Math.abs(at - step));
  if (mesh.morphTargetInfluences.length > STEPS) mesh.morphTargetInfluences[STEPS] = extra * Math.max(0, 1 - at);
}

function shapeHand(side, pose) {
  const d = HAND_DATA, mirror = side === 'L' ? -1 : 1, bulk = pose.bulk || 1;
  const V = a => new THREE.Vector3(a[0], a[1], a[2]);
  // Everything is worked out for a right hand; a left one is its mirror image.
  const W = a => V(a).multiply(new THREE.Vector3(mirror, 1, 1));
  const solid = p => pose.solid(new THREE.Vector3(p.x * mirror, p.y, p.z));
  const J = {};
  for (const n in d.joints) J[n] = V(d.joints[n]);

  const frame = (main, other) => {
    const y = main.clone().normalize(), z = other.clone().addScaledVector(y, -other.dot(y)).normalize();
    return new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(y, z), y, z);
  };
  const middle = J['middle-finger-phalanx-proximal'];
  const across = J['index-finger-phalanx-proximal'].clone().sub(J['ring-finger-phalanx-proximal']);
  const palm = frame(W(pose.across), W(pose.fingers)).multiply(frame(across, middle.clone().sub(J.wrist)).transpose());
  const turn = new THREE.Quaternion().setFromRotationMatrix(palm);
  palm.setPosition(W(pose.knuckle).sub(middle.clone().applyQuaternion(turn)));

  const bones = d.names.map(() => palm);
  const set = (name, m) => { bones[d.names.indexOf(name)] = m; };
  const spin = (joint, q) => new THREE.Matrix4().makeTranslation(joint.x, joint.y, joint.z)
    .multiply(new THREE.Matrix4().makeRotationFromQuaternion(q))
    .multiply(new THREE.Matrix4().makeTranslation(-joint.x, -joint.y, -joint.z));

  for (const finger of ['index', 'middle', 'ring', 'pinky']) {
    const chain = ['phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal', 'tip'].map(n => `${finger}-finger-${n}`);
    const radius = finger === 'pinky' ? 0.007 : 0.0082;
    let m = palm;
    for (let k = 0; k < 3; k++) {
      const from = J[chain[k]], to = J[chain[k + 1]].clone();
      if (k === 2) to.sub(from).setLength(0.02).add(from);
      const along = to.clone().sub(from).normalize();
      const axis = across.clone().addScaledVector(along, -across.dot(along)).normalize();
      const bent = angle => m.clone().multiply(spin(from, new THREE.Quaternion().setFromAxisAngle(axis, angle)));
      const fixed = finger === 'index' && pose.index;
      let angle = fixed ? pose.index[k] : 0;
      if (!fixed) {
        const limit = [1.55, 1.75, 1.1][k];
        for (; angle < limit; angle += 0.02) {
          const test = bent(angle + 0.02);
          let touch = false;
          for (let t = 0.35; t <= 1; t += 0.13) touch = touch || solid(from.clone().lerp(to, t).applyMatrix4(test)) < radius;
          if (touch) break;
        }
      }
      m = bent(angle);
      set(chain[k], m);
    }
    set(chain[3], m);
  }

  // Thumb: each bone is swung to a given direction.
  const thumb = ['thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip'];
  let m = palm;
  for (let k = 0; k < 3; k++) {
    const along = J[thumb[k + 1]].clone().sub(J[thumb[k]]).normalize();
    const back = new THREE.Quaternion().setFromRotationMatrix(m).invert();
    m = m.clone().multiply(spin(J[thumb[k]], new THREE.Quaternion().setFromUnitVectors(along, W(pose.thumb[k]).normalize().applyQuaternion(back))));
    set(thumb[k], m);
  }
  set(thumb[3], m);

  // Glove: slightly thicker than the hand, with a hard guard over the knuckles.
  const count = d.p.length / 3, p = new Float32Array(count * 3), n = new Float32Array(count * 3), color = new Float32Array(count * 3);
  const alongHand = middle.clone().sub(J.wrist).normalize();
  const outward = new THREE.Vector3().crossVectors(alongHand, across).normalize();   // out of the back of the hand
  const v = new THREE.Vector3(), nv = new THREE.Vector3(), a = new THREE.Vector3(), sum = new THREE.Vector3(), sumN = new THREE.Vector3();
  const knuckles = ['index', 'middle', 'ring', 'pinky'].map(f => J[`${f}-finger-phalanx-proximal`]);
  for (let i = 0; i < count; i++) {
    v.fromArray(d.p, i * 3);
    nv.fromArray(d.n, i * 3);
    const near = Math.min(...knuckles.map(k => a.copy(v).sub(k).addScaledVector(outward, -a.dot(outward)).length()));
    const guard = nv.dot(outward) > 0.35 ? THREE.MathUtils.smoothstep(0.0135 - near, 0, 0.003) : 0;
    // The model narrows a lot at the wrist; fill it out so it meets a grown man's forearm.
    const heel = 1 - THREE.MathUtils.smoothstep(a.copy(v).sub(J.wrist).dot(alongHand), -0.005, 0.055);
    v.addScaledVector(nv, 0.0011 + guard * 0.0032 + heel * (0.0065 + (bulk - 1) * 0.034));
    sum.set(0, 0, 0);
    sumN.set(0, 0, 0);
    for (let k = 0; k < 4; k++) {
      const w = d.w[i * 4 + k];
      if (!w) continue;
      const b = bones[d.j[i * 4 + k]];
      sum.addScaledVector(a.copy(v).applyMatrix4(b), w);
      sumN.addScaledVector(a.copy(nv).transformDirection(b), w);
    }
    p.set([sum.x * mirror, sum.y, sum.z], i * 3);
    sumN.normalize();
    n.set([sumN.x * mirror, sumN.y, sumN.z], i * 3);
    const shade = 0.15 - guard * 0.035;
    color.set([shade, shade * 1.03, shade * 1.1], i * 3);
  }
  const index = d.i.slice();
  if (mirror < 0) for (let i = 0; i < index.length; i += 3) [index[i], index[i + 1]] = [index[i + 1], index[i]];
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(p, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(n, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(color, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(d.u), 2));
  geometry.setIndex(index);
  const group = new THREE.Group();
  group.add(new THREE.Mesh(geometry, knit));

  // The sleeve leaves the wrist along the hand and curves towards the elbow.
  const wrist = J.wrist.clone().applyMatrix4(palm).multiply(new THREE.Vector3(mirror, 1, 1));
  const back = V(pose.fingers).normalize().negate(), wide = V(pose.across).normalize();
  const curve = new THREE.QuadraticBezierCurve3(
    wrist.clone().addScaledVector(back, 0.004), wrist.clone().addScaledVector(back, 0.05), V(pose.elbow));
  function tube(t0, t1, size, material) {
    const rings = 60, sides = 40, pos = [], uv = [], idx = [];
    for (let r = 0; r <= rings; r++) {
      const t = t0 + (t1 - t0) * r / rings, c = curve.getPoint(t), dir = curve.getTangent(t);
      const x = wide.clone().addScaledVector(dir, -wide.dot(dir)).normalize(), y = new THREE.Vector3().crossVectors(dir, x);
      for (let q = 0; q <= sides; q++) {
        const angle = q / sides * Math.PI * 2, [rx, ry] = size(t, angle, r / rings);
        pos.push(...c.clone().addScaledVector(x, Math.cos(angle) * rx).addScaledVector(y, Math.sin(angle) * ry).toArray());
        uv.push(q / sides, t);
        if (r < rings && q < sides) {
          const o = r * (sides + 1) + q;
          idx.push(o, o + 1, o + sides + 1, o + 1, o + sides + 2, o + sides + 1);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    group.add(new THREE.Mesh(g, material));
  }
  const more = pose.forearm || 0;                       // how much thicker than usual the arm is at the elbow
  const width = t => (0.0365 + t * (0.013 + more)) * bulk, depth = t => (0.0325 + t * (0.016 + more)) * bulk;
  tube(0, 0.3, (t, angle, r) => {                                                 // glove cuff, gathered at the wrist
    const k = 0.86 + 0.14 * THREE.MathUtils.smoothstep(r, 0, 0.3) + (r > 0.35 && r < 0.62 ? 0.05 : 0);
    return [width(t) * k, depth(t) * k];
  }, strapMaterial);
  tube(0.22, 1, (t, angle, r) => {                                                 // uniform sleeve
    const fold = Math.sin(t * 38 + Math.sin(angle * 2 + t * 9) * 1.3) * 0.0016 * Math.min(1, r * 5)
      + Math.sin(angle * 3 - t * 21) * 0.0011;
    const hem = r < 0.05 ? 0.0012 : 0;
    return [width(t) + 0.006 + hem + fold, depth(t) + 0.006 + hem + fold];
  }, cloth);
  return group;
}
