// Firing the pistol: recoil, flash, casings, bullet holes, reloading, and what a hit does.
// Uses scene objects from index.html; the pistol itself is built in hands.js.
const shooting = (() => {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const FULL = 15, RELOAD = 2.1, GAP = 0.13;           // rounds in a magazine, seconds to reload, between shots
  let chambered = true, rounds = FULL, spare = 2;      // rounds: in the magazine; spare: magazines on the belt
  let hasMagazine = true;
  let since = 1, reload = 0, finger = 0, slideBack = 0, locked = false, flashed = 0;
  const play = (name, options) => { if (sound && sound.play) sound.play(name, options); };

  // A value that is pushed away from zero and swings back.
  const spring = (stiff, damp) => ({
    at: 0, speed: 0,
    step(dt) {
      for (let i = 0; i < 4; i++) {
        this.speed += (-stiff * stiff * this.at - 2 * damp * stiff * this.speed) * dt / 4;
        this.at += this.speed * dt / 4;
      }
    }
  });
  const rise = spring(21, 0.62), push = spring(26, 0.7), twist = spring(20, 0.5), jolt = spring(30, 0.4);

  // ---- Pictures painted on a canvas
  function picture(draw) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    draw(c.getContext('2d'));
    return new THREE.CanvasTexture(c);
  }
  const blob = (g, x, y, r, stops) => {
    const fade = g.createRadialGradient(x, y, 0, x, y, r);
    stops.forEach(([at, color]) => fade.addColorStop(at, color));
    g.fillStyle = fade;
    g.fillRect(0, 0, 128, 128);
  };
  const flame = picture(g => {
    g.globalCompositeOperation = 'lighter';
    blob(g, 64, 64, 60, [[0, 'rgba(255,240,200,1)'], [0.18, 'rgba(255,190,90,.9)'], [0.5, 'rgba(255,110,30,.25)'], [1, 'rgba(255,80,0,0)']]);
    for (let i = 0; i < 11; i++) {
      const a = Math.random() * 7, r = 26 + Math.random() * 36;
      g.fillStyle = 'rgba(255,170,80,.35)';
      g.beginPath();
      g.moveTo(64 + Math.cos(a + 1.5) * 7, 64 + Math.sin(a + 1.5) * 7);
      g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r);
      g.lineTo(64 + Math.cos(a - 1.5) * 7, 64 + Math.sin(a - 1.5) * 7);
      g.fill();
    }
  });
  const puff = picture(g => blob(g, 64, 64, 62, [[0, 'rgba(255,255,255,.8)'], [0.5, 'rgba(255,255,255,.3)'], [1, 'rgba(255,255,255,0)']]));
  const wallHole = picture(g => {                       // crumbled plaster round a dark hole
    g.fillStyle = 'rgba(205,200,188,.95)';
    g.beginPath();
    for (let i = 0; i < 18; i++) {
      const a = i / 18 * Math.PI * 2, r = 24 + Math.random() * 20;
      g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r);
    }
    g.fill();
    blob(g, 64, 64, 26, [[0, '#000'], [0.6, '#0b0908'], [1, 'rgba(40,34,28,0)']]);
  });
  const bodyHole = picture(g => blob(g, 64, 64, 50, [[0, '#050000'], [0.3, '#1a0202'], [0.6, 'rgba(50,4,4,.85)'], [1, 'rgba(50,4,4,0)']]));

  // ---- Flash: a burst at the muzzle and one instant of light on the whole room
  const burst = new THREE.Group();
  burst.position.set(0, 0.022, -0.165);
  const fire = new THREE.MeshBasicMaterial({ map: flame, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const front = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.17), fire);
  front.position.z = -0.02;
  burst.add(front);
  for (const turn of [0, Math.PI / 2]) {
    const tongue = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.07), fire);
    tongue.rotation.set(turn, Math.PI / 2, 0, 'YXZ');
    tongue.position.z = -0.07;
    burst.add(tongue);
  }
  burst.visible = false;
  gun.add(burst);

  // ---- Loose things in the room: casings, dropped magazines, smoke and dust
  // The lamps of the building and the flashlight are all the graphics card can carry, so the flash has no light of its own:
  // for its instant it borrows the one that stands for light thrown back by the walls.
  let flashing = false;
  const loose = [], clouds = [];
  const casingShape = new THREE.CylinderGeometry(0.0048, 0.0048, 0.019, 10);
  const brass = new THREE.MeshStandardMaterial({ color: 0xc79a45, roughness: 0.35, metalness: 0.5 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x25272b, roughness: 0.6 });

  const holeMaterial = map => new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
  const wallMark = holeMaterial(wallHole), bodyMark = holeMaterial(bodyHole);
  // One of each thing that a shot makes, under the floor: drawn once while the game loads, so the first shot is not a stutter.
  const samples = new THREE.Group();
  samples.position.y = -3;
  for (const m of [brass, dark, wallMark, bodyMark]) {
    const mesh = new THREE.Mesh(casingShape, m);
    mesh.castShadow = m === brass || m === dark;
    mesh.receiveShadow = !mesh.castShadow;
    samples.add(mesh);
  }
  samples.add(new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, color: 0x8d8a84, transparent: true, depthWrite: false, opacity: 0 })));
  scene.add(samples);

  function drop(geometry, material, from, speed, thick, kind) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.copy(from);
    mesh.rotation.set(Math.random() * 6, Math.random() * 6, 0);
    mesh.castShadow = true;
    scene.add(mesh);
    loose.push({ mesh, speed, thick, kind, spin: V(Math.random() * 30 - 15, Math.random() * 30 - 15, 0), hits: 0, still: false });
    if (loose.length > 60) scene.remove(loose.shift().mesh);
  }
  function cloud(at, speed, size, strength, life) {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, color: 0x8d8a84, transparent: true, depthWrite: false, opacity: 0 }));
    sprite.position.copy(at);
    sprite.material.rotation = Math.random() * 6;
    scene.add(sprite);
    clouds.push({ sprite, speed, size, strength, life, age: 0 });
  }

  function moveLoose(dt) {
    for (const o of loose) {
      if (o.still) continue;
      const p = o.mesh.position;
      o.speed.y -= 9.8 * dt;
      p.addScaledVector(o.speed, dt);
      o.mesh.rotation.x += o.spin.x * dt;
      o.mesh.rotation.y += o.spin.y * dt;
      for (const axis of ['x', 'z']) {                    // bounces off walls and furniture
        const other = axis === 'x' ? home.inside(p.x, p.y, p.z - o.speed.z * dt) : home.inside(p.x, p.y, p.z);
        if (!other) continue;
        p[axis] -= o.speed[axis] * dt * 1.2;
        o.speed[axis] *= -0.4;
      }
      if (p.y > o.thick) continue;
      p.y = o.thick;
      const force = Math.min(1, -o.speed.y / 4);
      if (force > 0.08 && sound) {
        if (o.kind === 'casing') { if (!o.hits) play('casing', { volume: 0.16, spread: 0.08 }); }
        else if (o.kind === 'magazine') play('grip_1', { volume: 0.7 * force, rate: 0.8 });
      }
      o.speed.y *= o.kind === 'casing' ? -0.42 : -0.15;
      o.speed.x *= 0.6;
      o.speed.z *= 0.6;
      o.spin.multiplyScalar(0.6);
      if (++o.hits > 6 || Math.abs(o.speed.y) < 0.25) {  // comes to rest lying on its side
        o.still = true;
        o.mesh.rotation.set(Math.PI / 2, 0, o.mesh.rotation.y);
      }
    }
    for (let i = clouds.length - 1; i >= 0; i--) {
      const c = clouds[i], t = (c.age += dt) / c.life;
      if (t >= 1) {
        scene.remove(c.sprite);
        c.sprite.material.dispose();
        clouds.splice(i, 1);
        continue;
      }
      c.speed.multiplyScalar(Math.exp(-dt * 3));
      c.sprite.position.addScaledVector(c.speed, dt);
      c.sprite.scale.setScalar(c.size * (0.3 + Math.sqrt(t)));
      // Smoke has no light of its own: it shows only as much as the lamp or the flash lights it.
      const light = Math.min(1, glow * 0.8 + home.brightness(body) * 0.6 + (flashed > 0 ? 1 : 0));
      c.sprite.material.opacity = c.strength * light * (1 - t) * (1 - t);
    }
  }

  // ---- The person: a hit in the head or body drops them, a limb takes two
  let hurt = 0, fall = 0, landed = false, flinch = 0;
  const fallAxis = V(1, 0, 0), upright = person.quaternion.clone();
  function hitPerson(mesh, way) {
    if (!standing) return;
    const vital = mesh.position.y > 0.9 && Math.abs(mesh.position.x) < 0.2;
    hurt += vital ? 2 : 1;
    flinch = 1;
    fallAxis.set(way.z, 0, -way.x).normalize();        // away from the shot
    if (hurt >= 2) standing = false;
  }
  function movePerson(dt) {
    if (!person.children.length) return;
    flinch = Math.max(0, flinch - dt * 4);
    if (!standing && fall < Math.PI / 2) {
      fall = Math.min(Math.PI / 2, fall + dt * (0.7 + fall * 5.5));   // slow at first, then all at once
      if (fall === Math.PI / 2 && !landed) {
        landed = true;
        if (sound && sound.thud) sound.thud(0.9);
      }
    }
    const angle = standing ? Math.sin(flinch * Math.PI) * 0.09 : fall;
    if (!angle && standing) return;
    person.quaternion.setFromAxisAngle(fallAxis, angle).multiply(upright);
    home.redraw();                                     // his shadow from the building's lamps
    // Lying on the back takes less height than lying on the side.
    person.position.y = (0.13 * Math.abs(fallAxis.x) + 0.35 * Math.abs(fallAxis.z)) * Math.sin(standing ? 0 : fall);
  }

  // ---- The shot
  const ray = new THREE.Raycaster();
  function bullet() {
    // Along the sights, from about where the officer's eye is, so nothing close is skipped.
    const along = V(0, 0, -1).applyEuler(gun.rotation);
    const from = V(0, SIGHT, 0).applyEuler(gun.rotation).add(gun.position).addScaledVector(along, -0.4);
    camera.updateMatrixWorld();
    ray.set(camera.localToWorld(from), along.transformDirection(camera.matrixWorld));
    const hit = ray.intersectObjects(targets, true)[0];
    if (!hit) return;
    const onPerson = hit.object.parent === person;
    const normal = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
    const size = onPerson ? 0.05 : 0.055 + Math.random() * 0.02;
    const mark = new THREE.Mesh(new THREE.PlaneGeometry(size, size), onPerson ? bodyMark : wallMark);
    mark.position.copy(hit.point).addScaledVector(normal, 0.002);
    mark.lookAt(mark.position.clone().add(normal));
    mark.rotateZ(Math.random() * 6);
    mark.receiveShadow = true;
    mark.raycast = () => {};                           // later bullets go through to the wall itself
    scene.add(mark);
    hit.object.attach(mark);
    if (onPerson) hitPerson(hit.object, ray.ray.direction);
    else for (let i = 0; i < 4; i++)
      cloud(hit.point.clone().addScaledVector(normal, 0.03), normal.clone().multiplyScalar(0.4 + Math.random()).add(V(Math.random() - 0.5, Math.random() * 0.5, Math.random() - 0.5)), 0.3, 0.3, 0.9 + Math.random() * 0.6);
  }

  let fired = 0;
  function fireOnce() {
    fired++;
    since = 0;
    finger = 1;
    bullet();
    chambered = hasMagazine && rounds > 0;
    if (chambered) rounds--;
    else locked = true;                                // empty: the slide stays back
    slideBack = 1;
    flashed = 0.045;
    burst.rotation.z = Math.random() * 6;
    burst.scale.setScalar(0.8 + Math.random() * 0.5);
    rise.speed += 6.8 + Math.random() * 0.8;
    push.speed += 1.5;
    twist.speed += (Math.random() - 0.35) * 2.2;
    jolt.speed += 0.9;
    camera.rotation.x = Math.min(1.4, camera.rotation.x + 0.007);          // the view climbs a little; the player brings it back
    camera.rotation.y += (Math.random() - 0.5) * 0.008;
    lens.uniforms.exposure.value *= 0.6;               // blinded for a moment
    if (sound && sound.shot) sound.shot();

    const turn = camera.quaternion;
    const port = camera.localToWorld(V(0.02, 0.035, -0.04).applyEuler(gun.rotation).add(gun.position));
    drop(casingShape, brass, port, V(1.3 + Math.random() * 0.7, 1.4 + Math.random() * 0.7, 0.5 + Math.random() * 0.4).applyQuaternion(turn), 0.005, 'casing');
    const muzzle = camera.localToWorld(V(0, 0.022, -0.2).applyEuler(gun.rotation).add(gun.position));
    for (let i = 0; i < 2; i++) cloud(muzzle, V((Math.random() - 0.5) * 0.3, 0.25, -0.7 - i * 0.5).applyQuaternion(turn), 0.32, 0.1, 1.1);
  }

  function pull() {
    if (!belt.steady || reload || since < GAP) return;
    if (lowReady && !aiming) { lowReady = false; return; }   // first click only brings the pistol up
    if (settled > 0.35) return;                              // muzzle still on its way up
    if (chambered) return fireOnce();
    since = 0;
    finger = 1;
    play('switch_off', { volume: 0.35, rate: 1.6 });         // dead trigger
    belt.show();
  }

  function startReload() {
    if (!belt.steady || reload || !spare || (hasMagazine && rounds === FULL)) return;
    reload = 0.0001;
    aiming = false;
  }
  addEventListener('mousedown', e => {
    if (e.button === 0 && document.pointerLockElement === renderer.domElement) pull();
  });
  addEventListener('keydown', e => { if (e.code === 'KeyR' && !e.repeat) startReload(); });

  const ease = (a, b, x) => THREE.MathUtils.smoothstep(x, a, b);
  let settled = 1;
  function moveReload(dt) {
    const before = reload, passed = t => before < t && reload >= t;
    if (reload && !belt.pistol) reload = 0;                  // put away half way: whatever is out stays out
    if (reload) {
      reload += dt;
      if (passed(0.3) && hasMagazine) {
        hasMagazine = false;
        rounds = 0;
        play('metal_2', { volume: 0.45 });
        const from = camera.localToWorld(V(0, -0.15, 0.05).applyEuler(gun.rotation).add(gun.position));
        drop(new THREE.BoxGeometry(0.022, 0.11, 0.034), dark, from, V(0, -1, 0), 0.012, 'magazine');
      }
      if (passed(1.35)) {
        hasMagazine = true;
        rounds = FULL;
        spare--;
        play('magazine_in', { volume: 0.7, spread: 0.02 });
        belt.show();
      }
      if (passed(1.56) && locked) play('slide', { volume: 0.7, spread: 0 });   // pulled back, then slams shut at 1.75
      if (passed(1.75) && locked) {
        locked = false;
        chambered = true;
        rounds--;
      }
      if (reload >= RELOAD) reload = 0;
    }
    const t = reload;
    const tipped = t ? ease(0, 0.25, t) * (1 - ease(1.6, RELOAD, t)) : 0;
    const away = t ? ease(0.15, 0.55, t) * (1 - ease(0.95, 1.35, t)) : 0;     // left hand at the belt and back
    gun.rotation.x += 0.14 * tipped;
    gun.rotation.z += 0.45 * tipped;
    gun.position.y += 0.03 * tipped;
    gun.leftHand.position.set(-0.05 * away, -0.34 * away, 0.12 * away);
    const coming = t > 0.75 && t < 1.35;
    gun.magazine.visible = hasMagazine || coming;
    gun.magazine.position.set(-0.05, -0.34, 0.08).multiplyScalar(coming ? away : 0);
  }

  return {
    get fired() { return fired; },                        // shots so far: the neighbours hear them
    warmed() { samples.visible = false; },
    // After the beam has been set for this frame.
    light() {
      if (!flashing) return;
      bounce.position.copy(camera.localToWorld(V(0, 0.022, -0.3).applyEuler(gun.rotation).add(gun.position)));
      bounce.color.set(0xffc27a);
      bounce.intensity = 1.1;
      bounce.distance = 14;
      bounce.decay = 1.2;
    },
    get busy() { return reload > 0; },
    get finger() { return finger; },
    get note() {
      if (!hasMagazine || (!chambered && !rounds)) return spare ? 'EMPTY · R: reload' : 'EMPTY';
      return `R: reload · ${spare} spare mag${spare === 1 ? '' : 's'}`;
    },
    // Every frame, after the pistol has been placed; down: 1 while it points at the floor.
    update(dt, down) {
      settled = down;
      since += dt;
      finger = Math.max(0, finger - (since > 0.25 ? dt * 5 : 0));
      slideBack = Math.max(locked ? 0.85 : 0, slideBack - dt * 14);
      gun.slide.position.z = 0.042 * slideBack;
      for (const s of [rise, push, twist, jolt]) s.step(dt);
      const calm = 1 - 0.35 * aim;                     // the kick is better held on the sights
      gun.rotation.x += rise.at * calm;
      gun.rotation.z += twist.at;
      gun.rotation.y -= twist.at * 0.3;
      gun.position.z += push.at;
      gun.position.y += rise.at * 0.06;
      camera.position.z += Math.cos(camera.rotation.y) * jolt.at * 0.3;
      camera.position.x += Math.sin(camera.rotation.y) * jolt.at * 0.3;
      camera.rotation.z += jolt.at * (bodycam ? 0.35 : 0.15);
      moveReload(dt);
      burst.visible = flashed > 0;
      flashing = flashed > 0;
      moveLoose(dt);
      movePerson(dt);
      flashed -= dt;                                   // last, so even a slow computer shows it once
    }
  };
})();
