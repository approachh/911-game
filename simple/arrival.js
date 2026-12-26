// A second patrol car arrives at a place: lamps far down the road, the light bar, it brakes and stops, the officer gets out, shuts the
// door and walks up. Which unit and when is known to units.js; this only shows it, and only in the place where the officer is.
// A place makes it in its build function, gives its `leaves` to world.js, and calls the rest from wire() (road.js is the example).
//   way(r): where the car is with r metres left, { x, y, z, turn }, x from the place's corner;  steps: where the officer walks then, [x, z];
//   person: who it is, in CASE.neighbours (chapter1.js);  posts: where they go about afterwards (officer.js, Round), first `cars`;
//   round, beam: the picture of a glow and the material of light in wet air.
function buildArrival(kit, X, { place, unit, person, way, steps, posts, round, beam }) {
  const { T, glowing } = kit, V = (x, y, z) => new T.Vector3(x, y, z), stage = kit.scene;
  const shell = new T.Group(), door = new T.Group(), axles = [new T.Group(), new T.Group()], bar = [], all = [shell, door, ...axles];
  for (const g of all) stage.add(g);
  buildCruiser(kit, shell, { unit, lit: true, door, axles, bar });
  const hinge = door.position.clone(), hubs = axles.map(a => a.position.clone());
  const soft = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
  const START = 12, SPEED = 19, BRAKE = 3.2, STOP = SPEED / BRAKE;                      // seconds before the arrival when it comes into view; m/s; m/s2
  const farAt = left => left < STOP ? BRAKE * left * left / 2 : BRAKE * STOP * STOP / 2 + SPEED * (left - STOP);

  // Glows: two lamps, two red ones, the two halves of the light bar, and the wet air round it
  const glow = (color, size, x, y, z) => { const s = new T.Sprite(new T.SpriteMaterial({ color, map: round, blending: T.AdditiveBlending, depthWrite: false, opacity: 0, fog: false })); s.position.set(x, y, z); s.scale.setScalar(size); s.userData.size = size; shell.add(s); return s; };
  const shine = [];
  for (const s of [-1, 1]) for (const [[x, y, z], color, size, power] of [[CRUISER.front, 0xf2f5ff, 1.2, 1], [CRUISER.back, 0xff2414, 0.5, 0.5]]) shine.push({ o: glow(color, size, s * (x - 0.05), y, z + Math.sign(z) * 0.14), way: Math.sign(z), power, size });
  const flashes = [glow(0x3f6dff, 2.6, -0.375, 1.6, 0.2), glow(0xff2a1c, 2.6, 0.375, 1.6, 0.2)], air = glow(0xffffff, 12, 0, 1.9, 0.2);
  for (const s of [-1, 1]) { const g = new T.ConeGeometry(2.6, 17, 28, 1, true); g.translate(0, -8.5, 0); const o = new T.Mesh(g, beam); o.scale.z = 0.45; o.rotation.x = Math.PI / 2 - 0.02; o.position.set(s * 0.57, CRUISER.front[1], CRUISER.front[2]); o.userData.keep = true; shell.add(o); }
  const pool = new T.Mesh(new T.PlaneGeometry(7, 17), new T.MeshBasicMaterial({ color: 0x8d949c, map: round, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.5 }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.03, -9); pool.userData.keep = true; shell.add(pool);
  const stop = [1e5, 1e5, 1e5, 1e5, 1.4], stand = [1e5, 1e5, 1e5, 1e5, 1.8];
  kit.solid.push(stop, stand);
  kit.blocker(-0.92, 0.2, -2.45, 0.92, 1.4, 2.45, 0x0d0e11, shell);

  const who = people.make(CASE.neighbours[person].figure, stage);
  officers.equip(who, person);
  const light = officers.torch(who, beam, round);
  people.done(who);
  let shades = null;
  const shadow = yes => { if (!shades) { shades = []; who.group.traverse(o => { if (o.isMesh && o.castShadow && o.material !== beam) shades.push(o); }); } for (const o of shades) o.castShadow = yes; home.redraw(); };
  const duty = new officers.Round(who, X, posts.cars);
  const seatDrop = 0.44 + 0.085 - who.joints[who.index.thighL].y;

  let phase = 'away', left = 0, r = 0, v = 0, t = 0, held = 0, fade = 0, turned = 0, next = 0, told = null, L = null;
  let pulse = 0, red = false;
  const at = { x: 0, y: 0, z: 0, turn: 0 }, p = V(0, 0, 0);
  const local = (x, z) => [at.x + x * Math.cos(at.turn) + z * Math.sin(at.turn), at.z - x * Math.sin(at.turn) + z * Math.cos(at.turn)];
  const heard = (name, volume, options = {}) => home.hear(name, { volume: volume / (1 + camera.position.distanceTo(p) * 0.22), room: false, ...options });
  function drop4() {                                         // puts the car where it is now
    Object.assign(at, way(r));
    at.x += X;
    p.set(at.x, 1, at.z);
    shell.position.set(at.x, at.y, at.z);
    shell.rotation.set(Math.min(0.02, phase === 'drive' ? v * 0.0012 : 0) * -1, at.turn, 0);      // it dips while it brakes
    const s = Math.abs(Math.sin(at.turn)) * 1.6;
    Object.assign(stop, [at.x - 0.95 - s, at.z - 2.5, at.x + 0.95 + s, at.z + 2.5]);
    for (const a of axles) a.rotation.x = turned;
  }
  function show(yes) { for (const g of all) g.visible = yes; who.group.visible = yes; }
  function sitIn() { who.sits = true; who.pose = 'torch'; who.rise = 0; const [x, z] = local(-0.4, 0.02); who.group.position.set(x, at.y + seatDrop, z); who.group.rotation.y = at.turn + Math.PI; }
  function rest() {                                          // everything has happened: he goes about his work
    const [x, z] = posts.cars[0];
    if (phase !== 'out') who.group.position.set(X + x, 0, z);
    who.sits = false; who.rise = who.lean = 0; who.pose = 'torch';
    door.rotation.y = 0;
    light.show(true);
    shadow(true);
    duty.at = phase === 'out' ? -1 : 0;
    duty.left = phase === 'out' ? 0.4 : 5;
    phase = 'there';
  }
  function getOut(dt) {
    t += dt;
    const once = (when, act) => { if (t >= when && t - dt < when) act(); }, k = soft((t - 1.9) / 1.2);
    once(1.0, () => heard('car_open', 0.9));
    if (next < 1) door.rotation.y = -1.15 * soft((t - 1.0) / 0.8);
    if (t < 3.7) {
      who.rise = soft((t - 2.5) / 1.1);
      const [x, z] = local(-0.4 - 0.78 * k, 0.02 + 0.06 * k);
      who.group.position.set(x, at.y + seatDrop * (1 - who.rise), z);
      who.group.rotation.y = at.turn + Math.PI + k * Math.PI / 2;
      who.lean = 0.38 * Math.sin(Math.PI * soft((t - 1.9) / 1.6));
      return;
    }
    if (who.sits) { who.sits = false; who.rise = who.lean = 0; who.pose = 'torch'; light.show(true); }
    if (next === 0) { if (officers.walk(who, ...local(-1.85, 0.75), dt)) { next = 1; t = 10; } return; }
    if (t < 11) { door.rotation.y = -1.15 * (1 - soft((t - 10.1) / 0.55)); once(10.6, () => { heard('car_shut', 0.9); home.redraw(); }); officers.halt(who, dt); return; }
    const goal = steps[next - 1];
    if (officers.walk(who, X + goal[0], goal[1], dt) && ++next > steps.length) rest();
  }
  return {
    leaves: all,
    // Called by wire(), when everything has been merged: the parts that move are put together, and the two lamps made.
    begin(pointLight, things) {
      door.position.copy(hinge); shell.add(door);
      axles.forEach((a, i) => { a.position.copy(hubs[i]); shell.add(a); });
      L = { beacon: pointLight(0xff2a1c, 0, 48, X, 2.15, 400), head: pointLight(0xf4f3ea, 0, 60, X, 0.86, 400) };
      L.beacon.decay = 1.2;
      L.head.decay = LOW_BEAM;
      L.free = L.beacon.shadow.bias;
      shell.position.set(X, -60, 400); who.group.position.set(X, -60, 400);
      show(false);
      light.show(false);
      things.push({ at: () => V(who.group.position.x, 1.4, who.group.position.z), reach: 2.6, seen: () => phase === 'there' && !story.busy, text: () => 'Talk to ' + CASE.neighbours[person].name, use() { talk.knock(person); } });
      return [L.beacon, L.head];
    },
    // For conversations (talk.js): he is here already, and whoever speaks to him stops an arm's length and a half away.
    folk: { [person]: { made: who, get stand() { const g = who.group.position, x = body.x - g.x, z = body.z - g.z, far = Math.hypot(x, z) || 1; return [g.x + x / far * 1.25, g.z + z / far * 1.25]; } } },
    send(where) { duty.set(posts[where]); this.sent = where; },
    sent: 'cars',
    get active() { return phase !== 'away'; },
    get inSight() { return phase !== 'away' && r < 170; },     // of the officer, if he is here
    get fade() { return fade; },                             // 0 to 1: the moon gives way, because only three lamps burn at once
    // Which of its lamps want to burn now, most important first.
    get lamps() { return fade < 1 ? [] : phase === 'drive' && r > 2 ? [L.beacon, L.head] : [L.beacon]; },
    // For the inside of the car the officer may be sitting in: colour, and how strong here.
    get flash() { return phase === 'away' ? null : { color: red ? 0xff2a1c : 0x3f6dff, power: pulse / (1 + r / 18) }; },
    update(dt, time) {
      const own = units.get(unit), u = own && (own.at === place || own.to === place) ? own : null;
      if (phase === 'away') {
        if (!u || u.left > START + 3) return;
        told = u;
        left = u.left;
        if (u.at === place) { fade = 1; r = 0; show(true); drop4(); rest(); }           // it has come while nobody was here
        else {
          fade = Math.min(1, fade + dt / 2.5);
          if (left > START || fade < 1 && left > 4) return;
          fade = 1; r = farAt(left); v = left > STOP ? SPEED : BRAKE * left;
          phase = 'drive';
          show(true); shadow(false);
          L.beacon.shadow.bias = L.head.shadow.bias = -10;   // on the move they throw no shadows: six more pictures of the woods for every frame
        }
      }
      if (phase === 'drive') {
        // It does not run anybody over: whoever stands on its way is waited for.
        const ahead = at.z - 2.5 - 1.2 - body.z, onWay = !car.active && ahead > -1 && Math.abs(body.x - X - way(Math.max(0, r - ahead - 3.7)).x) < 1.5, room = onWay ? Math.min(r, Math.max(0, ahead)) : r;
        v = Math.min(v + 2.5 * dt, SPEED, Math.sqrt(2 * BRAKE * room));
        r = Math.max(0, r - v * dt);
        turned -= v * dt / 0.33;
        held = v < 0.15 ? held + dt : 0;
        if (r < 0.04 || held > 3 && r < 6) { v = 0; phase = 'out'; t = next = 0; }
        drop4();
        sitIn();
        L.head.position.set(at.x, at.y + 0.86, at.z - 2.75);
        L.head.power4 = 5 * soft((r - 2) / 16);
        if (phase === 'out') { shadow(true); L.waits = true; }
      } else if (phase === 'out') getOut(dt);
      else if (phase === 'there') duty.update(dt);
      L.beacon.position.set(at.x, at.y + 2.15, at.z + 0.2);
      const g = who.group.position, out = phase === 'there' || phase === 'out' && next > 0;
      Object.assign(stand, out ? [g.x - 0.2, g.z - 0.2, g.x + 0.2, g.z + 0.2] : [1e5, 1e5, 1e5, 1e5]);
      who.update(dt, camera.getWorldPosition(V(0, 0, 0)));
      if (phase === 'out' || phase === 'there') home.walker(who.group.position, { wide: phase === 'out' && t < 12 ? 1.5 : 0.45, still: phase === 'there' && !(who.speed > 0.05) });      // his shadow goes with him
      light.update();

      // The light bar: twice blue, twice red
      const f = time * 1.25 % 1;
      red = f >= 0.5;
      pulse = Math.max(0, Math.sin(f * 8 * Math.PI)) ** 0.6;
      L.beacon.color.setHex(red ? 0xff2a1c : 0x3f6dff);
      L.beacon.power4 = 0.03 + 1.5 * pulse;
      if (L.waits && pulse < 0.02) { L.waits = false; L.beacon.shadow.bias = L.free; home.redraw(); }       // the light bar throws shadows from now on; it begins while it is dark
      bar.forEach((m, i) => m.material.color.setHex(i ? 0xff2a1c : 0x3f6dff).multiplyScalar(0.16 + ((i === 1) === red ? 1.5 * pulse : 0)));
      flashes.forEach((o, i) => { o.material.opacity = (i === 1) === red ? pulse : 0; });
      air.material.color.setHex(red ? 0xff2a1c : 0x3f6dff);
      air.material.opacity = 0.2 * pulse;
      for (const { o, way: side, power, size } of shine) {
        const e = shell.worldToLocal(camera.position.clone()).sub(o.position), k = soft((side * e.z / e.length() - 0.35) / 0.55);
        o.material.opacity = power * k;
        o.scale.setScalar(size * (0.4 + 0.6 * k) * (1 + Math.min(2.5, e.length() / 45)));      // far lamps bleed in the wet air
      }
      if (sound && sound.passing) sound.passing(phase === 'drive' ? 0.75 / (1 + camera.position.distanceTo(p) * 0.09) : 0.12 / (1 + camera.position.distanceTo(p) * 0.25), 0.75 + v * 0.028);
    }
  };
}
