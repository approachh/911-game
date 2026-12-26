// What every police officer in the game shares: the things that hang on the uniform, the flashlight in the hand, walking, and a round
// of places to look at. The uniform itself is part of the model (tools/uniform.py); how people stand, breathe and look: people.js.
//   officers.equip(figure, name)           badge, name plate, radio, body camera, belt. Before people.done(figure).
//   officers.torch(figure, beam, round)    a flashlight in the right hand; figure.pose = 'torch' holds it
//   officers.walk(figure, x, z, dt)        one step on the way there; true when there. officers.halt(figure, dt) lets them come to a stand
//   new officers.Round(figure, X, posts)   goes from post to post and looks about; turns to the officer who talks to them
const officers = (() => {
  const T = THREE, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), UP = V(0, 1, 0);
  const BLACK = 0x0d0d0f, RUBBER = 0x17181b, SILVER = 0xa7abb0, GOLD = 0xb9964e;

  // Small parts become one mesh, coloured by their points. at: a matrix; part4: a piece of the picture [x, y, w, h], else plain.
  const W = 256, H = 128, PIC = { name: [0, 60, 150, 34], badge: [160, 0, 64, 76], lens: [0, 0, 56, 56] };
  function gather() {
    const p = [], n = [], u = [], c = [], color = new T.Color();
    return {
      add(geometry, hex, at, part4) {
        const g = geometry.index ? geometry.toNonIndexed() : geometry;
        g.applyMatrix4(at);
        p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array);
        color.setHex(hex);
        for (let i = 0; i < g.attributes.position.count; i++) {
          c.push(color.r, color.g, color.b);
          if (part4) u.push((part4[0] + g.attributes.uv.getX(i) * part4[2]) / W, 1 - (part4[1] + (1 - g.attributes.uv.getY(i)) * part4[3]) / H); else u.push(0.97, 0.03);
        }
      },
      mesh(material) {
        const g = new T.BufferGeometry();
        for (const [k, a, size] of [['position', p, 3], ['normal', n, 3], ['uv', u, 2], ['color', c, 3]]) g.setAttribute(k, new T.Float32BufferAttribute(a, size));
        const o = new T.Mesh(g, material);
        o.castShadow = o.receiveShadow = true;
        return o;
      }
    };
  }
  function print(name) {                                     // the only things with something written on them
    const canvas = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = canvas.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#c3c6ca'; g.fillRect(...PIC.name); g.strokeStyle = '#6d7075'; g.lineWidth = 3; g.strokeRect(2, 62, 146, 30);
    g.fillStyle = '#15171c'; g.font = '600 24px Bahnschrift, Arial, sans-serif'; g.textAlign = 'center'; g.fillText(name.toUpperCase(), 75, 85, 136);
    g.fillStyle = '#d9b566'; g.fillRect(...PIC.badge); g.fillStyle = '#7a5c22'; g.font = '700 11px Bahnschrift, Arial, sans-serif'; g.fillText('POLICE', 192, 20); g.fillText('VESPER', 192, 60);
    g.fillStyle = '#26365c'; g.beginPath(); g.arc(192, 37, 12, 0, 7); g.fill(); g.strokeStyle = '#7a5c22'; g.stroke();
    g.fillStyle = '#141518'; g.fillRect(...PIC.lens); g.fillStyle = '#2f3238'; g.beginPath(); g.arc(28, 24, 17, 0, 7); g.fill(); g.fillStyle = '#06080c'; g.beginPath(); g.arc(28, 24, 11, 0, 7); g.fill();
    g.fillStyle = '#5c7a9c'; g.beginPath(); g.arc(24, 20, 3, 0, 7); g.fill(); g.fillStyle = '#d2301f'; g.beginPath(); g.arc(47, 47, 3.4, 0, 7); g.fill();
    const t = new T.CanvasTexture(canvas);
    t.anisotropy = 4;
    return t;
  }
  function equip(figure, name) {
    const { part, bytes } = figure.data, cloth = Object.keys(part).find(k => /_uniform_/.test(k)), g = part[cloth], packed = new Uint16Array(bytes, g.p[0], g.p[1]), turned = new Int8Array(bytes, g.n[0], g.n[1]);
    const points = [], j = k => figure.joints[figure.index[k]], hip = j('pelvis'), neck = j('neck'), tall = neck.y - hip.y, wide = /_f$/.test(cloth) ? 0.86 : 1;
    for (let i = 0; i < packed.length; i += 3) points.push([...[0, 1, 2].map(k => g.lo[k] + packed[i + k] / 65535 * (g.hi[k] - g.lo[k])), turned[i] / 127, turned[i + 1] / 127, turned[i + 2] / 127]);
    // Where the cloth is at this spot of the chest, and a matrix that lays something on it. lift: how far off it.
    function on(x, y, lift = 0, up = UP) {
      const at = V(), n = V();
      let sum = 0;
      for (const q of points) if (q[5] > 0.2 && Math.abs(q[0] - x) < 0.06 && Math.abs(q[1] - y) < 0.06) { const w = Math.exp(-((q[0] - x) ** 2 + (q[1] - y) ** 2) / 0.0005); sum += w; at.z += q[2] * w; n.x += q[3] * w; n.y += q[4] * w; n.z += q[5] * w; }
      at.set(x, y, at.z / sum); n.normalize();
      const right = V().crossVectors(up, n).normalize(), m = new T.Matrix4().makeBasis(right, V().crossVectors(n, right), n);
      return m.setPosition(at.addScaledVector(n, lift));
    }
    const material = new T.MeshStandardMaterial({ vertexColors: true, map: print(name), roughness: 0.42, metalness: 0.2 });
    const box = (...s) => new T.BoxGeometry(...s), move = (x, y, z) => new T.Matrix4().makeTranslation(x, y, z);

    // On the shirt: badge over the left pocket, name over the right one, camera in the middle, the radio's microphone on the shoulder
    const chest = gather(), high = t => hip.y + tall * t, side = 0.092 * wide, home4 = move(...j('chest').clone().negate().toArray());
    const lay = (geometry, color, at, part4) => chest.add(geometry, color, home4.clone().multiply(at), part4);
    const shield = new T.Shape([[-0.024, 0.026], [0, 0.034], [0.024, 0.026], [0.023, -0.006], [0, -0.034], [-0.023, -0.006]].map(p => new T.Vector2(...p)));
    { const s = new T.ShapeGeometry(shield), q = s.attributes.position, uv = s.attributes.uv; for (let i = 0; i < q.count; i++) uv.setXY(i, q.getX(i) / 0.05 + 0.5, q.getY(i) / 0.07 + 0.5); lay(s, 0xffffff, on(side * 0.94, high(0.765), 0.0105), PIC.badge); lay(new T.ExtrudeGeometry(shield, { depth: 0.006, bevelEnabled: false }), GOLD, on(side * 0.94, high(0.765), 0.004)); }
    lay(box(0.068, 0.016, 0.004), SILVER, on(-side, high(0.735), 0.005)); lay(new T.PlaneGeometry(0.068, 0.016), 0xffffff, on(-side, high(0.735), 0.0076), PIC.name);
    lay(box(0.056, 0.082, 0.022), RUBBER, on(0.004, high(0.62), 0.015)); lay(new T.PlaneGeometry(0.05, 0.05), 0xffffff, on(0.004, high(0.635), 0.0268), PIC.lens); lay(box(0.03, 0.012, 0.004), 0x3a3d43, on(0.004, high(0.56), 0.027));
    const mic = V(0.136 * wide, j('uarmL').y + 0.012), tilted = V(-0.25, 1, 0);
    lay(box(0.046, 0.07, 0.03), RUBBER, on(mic.x, mic.y, 0.02, tilted)); lay(box(0.034, 0.03, 0.004), 0x2c2f34, on(mic.x - 0.002, mic.y + 0.008, 0.036, tilted)); lay(box(0.01, 0.026, 0.02), BLACK, on(mic.x - 0.026, mic.y + 0.006, 0.02, tilted)); lay(box(0.03, 0.014, 0.012), 0x3a3d43, on(mic.x + 0.008, mic.y + 0.044, 0.012, tilted));
    const cord = [[mic.x + 0.004, mic.y - 0.036], [mic.x + 0.018, high(0.72)], [0.142 * wide, high(0.52)], [0.15 * wide, high(0.3)], [0.146 * wide, high(0.12)]].map(([x, y], i) => V().setFromMatrixPosition(on(x, y, i ? 0.007 : 0.02)));
    lay(new T.TubeGeometry(new T.CatmullRomCurve3(cord), 18, 0.0036, 5), BLACK, new T.Matrix4());
    figure.bone('chest').add(chest.mesh(material));

    // On the belt, which is fitted round whatever they wear. turn: 0 is the buckle, to the left it grows.
    const y0 = hip.y + 0.035, belt = gather();
    let far = 0, front = -9, back = 9;
    for (const [x, y, z] of points) if (Math.abs(y - y0) < 0.03 && Math.abs(x) < 0.3) { far = Math.max(far, Math.abs(x)); front = Math.max(front, z); back = Math.min(back, z); }
    const a = far + 0.009, b = (front - back) / 2 + 0.009, middle = move(0, y0 - hip.y, (front + back) / 2 - hip.z);
    const hang = (geometry, color, turn, up = 0, out = 0, along = 0, lean = 0) => {
      const n = V(Math.sin(turn) / a, 0, Math.cos(turn) / b).normalize(), m = new T.Matrix4().makeBasis(V().crossVectors(UP, n), UP, n).setPosition(Math.sin(turn) * a + n.x * out, up, Math.cos(turn) * b + n.z * out);
      belt.add(geometry, color, middle.clone().multiply(m).multiply(move(along, 0, 0)).multiply(new T.Matrix4().makeRotationZ(lean)));
    };
    belt.add(new T.CylinderGeometry(1, 1, 0.052, 32, 1, true), BLACK, middle.clone().scale(V(a, 1, b)));
    hang(box(0.056, 0.042, 0.01), SILVER, 0, 0, 0.004); hang(box(0.036, 0.024, 0.004), BLACK, 0, 0, 0.01);
    for (const turn of [0.3, -0.32, -2.6, 2.7]) hang(box(0.016, 0.062, 0.008), 0x1d1e21, turn, 0, 0.004);        // keepers
    // Right hip: the holster, the pistol's grip out of it
    hang(box(0.062, 0.13, 0.036), BLACK, -1.6, -0.075, 0.024); hang(box(0.05, 0.075, 0.032), BLACK, -1.6, -0.165, 0.023); hang(box(0.066, 0.02, 0.042), 0x1d1e21, -1.6, -0.022, 0.025); hang(box(0.034, 0.1, 0.026), 0x131417, -1.6, 0.035, 0.026, -0.016, 0.3); hang(box(0.075, 0.022, 0.024), 0x131417, -1.6, 0.004, 0.026, 0.004);
    // Two magazines, a pouch for gloves, handcuffs, the radio with its antenna, a baton
    for (const turn of [0.58, 0.82]) { hang(box(0.038, 0.088, 0.028), BLACK, turn, -0.012, 0.018); hang(box(0.04, 0.03, 0.032), 0x1d1e21, turn, 0.024, 0.018); }
    hang(box(0.056, 0.062, 0.024), BLACK, -0.8, -0.006, 0.015); hang(box(0.058, 0.026, 0.028), 0x1d1e21, -0.8, 0.016, 0.015);
    hang(box(0.064, 0.074, 0.034), BLACK, -2.25, -0.006, 0.02); hang(box(0.066, 0.034, 0.038), 0x1d1e21, -2.25, 0.02, 0.02);
    hang(box(0.058, 0.115, 0.036), RUBBER, 1.75, 0.018, 0.022); hang(box(0.046, 0.02, 0.026), 0x2c2f34, 1.75, 0.084, 0.022); hang(new T.CylinderGeometry(0.0045, 0.006, 0.13, 7), BLACK, 1.75, 0.15, 0.022, 0.015); hang(new T.CylinderGeometry(0.008, 0.008, 0.02, 8), 0x2c2f34, 1.75, 0.1, 0.022, -0.012);
    hang(new T.CylinderGeometry(0.0135, 0.0135, 0.2, 10), BLACK, 1.3, -0.07, 0.02);
    figure.bone('pelvis').add(belt.mesh(material));
  }

  // ---- The flashlight: across the closed hand, out of it on the side of the thumb. Its light is only painted: a beam in the wet air
  // and a bright spot on the ground, because no lamp may be added.
  function torch(figure, beam, round) {
    const r = figure.rest.R, h = r.hand.clone().normalize(), a = r.across.clone().normalize(), palm = V().crossVectors(a, h).normalize(), body4 = gather(), group = new T.Group(), I = y => new T.Matrix4().makeTranslation(0, y, 0);
    body4.add(new T.CylinderGeometry(0.0135, 0.0135, 0.15, 12), BLACK, I(0)); body4.add(new T.CylinderGeometry(0.021, 0.0145, 0.045, 14), RUBBER, I(0.095)); body4.add(new T.CylinderGeometry(0.0145, 0.0145, 0.012, 12), 0x2c2f34, I(-0.05));
    group.add(body4.mesh(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.2 })));
    const lens = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 0.003, 14), new T.MeshBasicMaterial({ color: 0xf4f1e4 }));
    lens.position.y = 0.119;
    const cone = new T.ConeGeometry(0.8, 6.5, 22, 1, true);
    cone.rotateX(Math.PI); cone.translate(0, 3.25, 0);
    const ray = new T.Mesh(cone, beam);
    ray.position.y = 0.11;
    const spot = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: 0xb9b6a6, map: round, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.5 }));
    spot.userData.keep = true;
    group.add(lens, ray);
    figure.group.parent.add(spot);
    group.quaternion.setFromUnitVectors(UP, a);
    group.position.copy(h).multiplyScalar(r.hand.length() * 0.86).addScaledVector(palm, 0.026).addScaledVector(a, 0.012);
    figure.bone('handR').add(group);
    const from = V(), way = V(), all = [group, spot];
    let lit = false;
    return {
      show(yes) { lit = yes; for (const o of all) o.visible = yes; },
      update() {
        if (!lit) return;
        group.updateWorldMatrix(true, false);
        from.setFromMatrixPosition(group.matrixWorld);
        way.setFromMatrixColumn(group.matrixWorld, 1).normalize();
        const far = way.y < -0.02 ? from.y / -way.y : 99, flat = Math.hypot(way.x, way.z);
        spot.visible = far < 14;
        if (!spot.visible) return;
        spot.position.set(from.x + way.x * far, 0.035, from.z + way.z * far);
        if (home.inside(spot.position.x, 0.3, spot.position.z)) spot.visible = false;
        const w = 0.35 + far * 0.3;
        spot.rotation.set(-Math.PI / 2, 0, Math.atan2(-way.x, -way.z), 'XYZ');
        spot.scale.set(w, Math.min(6, w / Math.max(0.12, -way.y / Math.hypot(flat, way.y))), 1);
        spot.material.opacity = 0.55 / (1 + far * 0.16);
      }
    };
  }

  // ---- Walking. Only the body is moved here, with a speed that grows and falls away; the feet follow by themselves (people.js, gait).
  const near = (x, z, r) => !car.active && Math.hypot(body.x - x, body.z - z) < r;
  function turnTo(figure, goal, dt, most) {                  // turns with a soft beginning and end; most: radians a second. How far it still is
    const d = goal - figure.group.rotation.y, t = Math.atan2(Math.sin(d), Math.cos(d)), want = Math.sign(t) * Math.min(most, Math.abs(t) * 3.2);
    figure.spin = (figure.spin || 0) + (want - (figure.spin || 0)) * Math.min(1, dt * 7);
    figure.group.rotation.y += figure.spin * dt;
    return Math.abs(t);
  }
  const stepping = (figure, loud) => { const g = figure.group.position, on = home.surface(g); home.hear(on ? 'step_' + on : 'step', { volume: 0.5 * loud / (1 + camera.position.distanceTo(g) * 0.3), room: false, spread: 0.09 }); };
  function walk(figure, x, z, dt, speed = 0.95) {
    figure.onStep = figure.onStep || (loud => stepping(figure, loud));
    const g = figure.group.position, dx = x - g.x, dz = z - g.z, far = Math.hypot(dx, dz) || 1e-6, off = far > 0.12 ? turnTo(figure, Math.atan2(dx, dz), dt, 1.9) : 0;
    const blocked = near(g.x + dx / far * 0.7, g.z + dz / far * 0.7, 0.75), want = blocked || off > 0.7 ? 0 : Math.min(speed, Math.sqrt(2 * 0.9 * far)) * Math.cos(off);
    figure.pace = Math.max(0, (figure.pace || 0) + Math.max(-1.9 * dt, Math.min(1.3 * dt, want - (figure.pace || 0))));
    const move = Math.min(far, figure.pace * dt);
    g.x += dx / far * move; g.z += dz / far * move; g.y = 0;
    figure.way4 = [dx / far, dz / far];
    return far < 0.06;
  }
  function halt(figure, dt) {                                // runs out in half a step
    figure.pace = Math.max(0, (figure.pace || 0) - 2.2 * dt);
    if (figure.pace && figure.way4) { const g = figure.group.position; g.x += figure.way4[0] * figure.pace * dt; g.z += figure.way4[1] * figure.pace * dt; }
  }

  // ---- A round. posts: a list of [x, z, places to look at [[x, y, z], ...], how far they bend down, pose there], x from the place's corner.
  // Without places to look at it is only a corner on the way.
  class Round {
    constructor(figure, X, posts) { Object.assign(this, { figure, X, posts, at: 0, left: 5, sight: 0, going: false, usual: 'torch' }); }
    set(posts) {
      if (posts === this.posts) return;
      this.back = [];                                        // something is in between: first the way he came, until the line is free
      const g = this.figure.group.position;
      if (!this.free(g.x, g.z, posts[0])) for (let i = this.at - (this.going ? 1 : 0); i >= 0; i--) { this.back.push(this.posts[i]); if (this.free(this.X + this.posts[i][0], this.posts[i][1], posts[0])) break; }
      this.posts = posts; this.at = -1; this.left = 1.5; this.going = this.again = false;
    }
    free(x0, z0, [x, z]) {                                   // can one walk straight from here to this post?
      const dx = this.X + x - x0, dz = z - z0, far = Math.hypot(dx, dz) || 1;
      for (let d = 0.6; d < far; d += 0.2) for (const s of [-0.32, 0, 0.32]) if (home.inside(x0 + dx / far * d - dz / far * s, 0.3, z0 + dz / far * d + dx / far * s)) return false;
      return true;
    }
    update(dt) {
      const f = this.figure, g = f.group.position, post4 = this.posts[Math.max(0, this.at)];
      f.lean += ((f.called || this.going || this.at < 0 ? 0 : post4[3] || 0) - f.lean) * Math.min(1, dt * 1.8);      // bends down to what he looks at
      f.pose = !f.called && !this.going && this.at >= 0 && post4[4] || this.usual;
      if (f.called) {                                        // spoken to: stops, turns round, lowers the light
        halt(f, dt);
        turnTo(f, Math.atan2(body.x - g.x, body.z - g.z), dt, 2.6);
        if (this.going) { this.going = false; this.again = true; }
        return;
      }
      if (this.again) { this.again = false; this.going = true; }
      if (this.going) {
        const way4 = this.back && this.back[0], [x, z, sights4] = way4 || this.posts[this.at], there = walk(f, this.X + x, z, dt);
        f.watch = V(Math.sin(f.time * 0.7) * 1.4, -0.75, 3);                                  // the ground before their feet
        if (way4) { if (there || Math.hypot(this.X + x - g.x, z - g.z) < 0.3) this.back.shift(); }
        else if (!sights4) { if (there || Math.hypot(this.X + x - g.x, z - g.z) < 0.3) this.at = (this.at + 1) % this.posts.length; }      // only passed
        else if (there) { this.going = false; this.left = 9 + Math.random() * 7; this.look = 0; }
        return;
      }
      halt(f, dt);
      this.left -= dt;
      if ((this.look = (this.look || 0) - dt) <= 0) { this.look = 2.4 + Math.random() * 2.8; this.sight++; }
      const sights = this.posts[Math.max(0, this.at)][2], [x, y, z] = sights[this.sight % sights.length], to = V(this.X + x - g.x, 0, z - g.z), goal = Math.atan2(to.x, to.z), off = Math.atan2(Math.sin(goal - f.group.rotation.y), Math.cos(goal - f.group.rotation.y));
      if (Math.abs(off) > 0.55 || this.round4) { this.round4 = turnTo(f, goal, dt, 1.4) > 0.06; }      // the head goes first, the feet follow only when they must
      f.watch = f.group.worldToLocal(V(this.X + x, y, z)).sub(V(0, f.height, 0.05));
      if (this.left <= 0) { this.at = (this.at + 1) % this.posts.length; this.going = true; }
    }
  }

  // ---- Somebody who is on duty in a place from the start. usual: the pose between posts; light: { beam, round } for a flashlight.
  // begin(things): from wire(), makes them somebody to talk to. folk: for the place's `folk`.
  function crew(kit, X, { person, posts, usual = 'torch', light = null }) {
    const who = people.make(CASE.neighbours[person].figure, kit.scene), g = who.group.position, [x, z, [[sx, , sz]]] = posts[0], stand = [0, 0, 0, 0, 1.8];
    equip(who, person);
    const lamp = light && torch(who, light.beam, light.round);
    people.done(who);
    g.set(X + x, 0, z);
    who.group.rotation.y = Math.atan2(sx - x, sz - z);
    who.pose = usual;
    const duty = new Round(who, X, posts);
    duty.usual = usual;
    duty.left = 6 + Math.random() * 8;
    if (lamp) lamp.show(true);
    kit.solid.push(stand);
    return {
      who,
      folk: { made: who, get stand() { const dx = body.x - g.x, dz = body.z - g.z, far = Math.hypot(dx, dz) || 1; return [g.x + dx / far * 1.25, g.z + dz / far * 1.25]; } },
      begin(things) { things.push({ at: () => V(g.x, 1.4, g.z), reach: 2.6, seen: () => !story.busy, text: () => 'Talk to ' + CASE.neighbours[person].name, use() { talk.knock(person); } }); },
      update(dt) {
        duty.update(dt);
        stand.splice(0, 4, g.x - 0.2, g.z - 0.2, g.x + 0.2, g.z + 0.2);
        who.update(dt, camera.getWorldPosition(V()));
        home.walker(g, { still: !(who.speed > 0.05) });
        if (lamp) lamp.update();
      }
    };
  }
  return { equip, torch, walk, halt, turnTo, Round, crew };
})();
