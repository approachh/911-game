// The duty belt: pistol or flashlight. Uses scene objects from index.html.
const belt = (() => {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  // Flashlight held in the right fist, lens forward.
  function flashlight() {
    const g = new THREE.Group();
    const mat = (color, roughness, metalness) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
    const body = mat(0x1c1d20, 0.42, 0.6), rubber = mat(0x0c0c0d, 0.9, 0), ring = mat(0x6a6e75, 0.35, 0.7);
    const tube = (r1, r2, length, material, z) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, length, 32), material);
      m.rotation.x = -Math.PI / 2;
      m.position.z = z;
      g.add(m);
    };
    tube(0.017, 0.017, 0.15, body, -0.005);
    for (let i = 0; i < 14; i++) tube(0.0178, 0.0178, 0.0026, rubber, -0.035 + i * 0.0055);   // knurled grip
    tube(0.028, 0.019, 0.035, body, -0.097);
    tube(0.0285, 0.0285, 0.016, body, -0.122);
    tube(0.0288, 0.0288, 0.003, ring, -0.131);
    tube(0.0185, 0.0185, 0.022, body, 0.081);
    tube(0.009, 0.009, 0.006, rubber, 0.095);                                                  // tail switch
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.025, 32), new THREE.MeshBasicMaterial({ color: 0xfff6da }));
    lens.position.z = -0.1335;
    lens.rotation.y = Math.PI;
    g.add(lens);
    // Police hold: fist up, forearm below it, the lens on the little finger's side.
    g.add(makeHand('R', {
      solid: p => Math.hypot(p.x, p.y) - 0.0175, knuckle: [0.0295, 0.008, 0.004], fingers: [-0.15, 1, 0], across: [0, 0, 1],
      thumb: [[-0.5, 0.62, 0.6], [-0.8, 0.6, -0.1], [-0.3, 0.95, -0.25]],
      elbow: [0.12, -0.32, 0.1], bulk: 1.17
    }));
    return { group: g, lens };
  }

  const items = [
    { id: 'pistol', name: 'Pistol', note: '' },
    { id: 'light', name: 'Flashlight', note: 'Click: on / off', make: flashlight, at: [0.14, -0.07, -0.4] }
  ];
  for (const item of items) {
    if (!item.make) continue;
    Object.assign(item, item.make());
    item.group.visible = false;
    camera.add(item.group);
  }

  // Things in hand are drawn over the world (drawWorld in index.html); room light reaches both layers, the flashlight only the world.
  for (const group of [gun, ...items.filter(it => it.group).map(it => it.group)]) group.traverse(o => o.layers.set(1));
  scene.traverse(o => { if (o.isLight && !o.isSpotLight) o.layers.enable(1); });   // the fill light is on the hands' layer alone (index.html)

  // Panel with the belt: shows for a moment after a change, or while Tab is on.
  const panel = document.createElement('div');
  panel.id = 'belt';
  panel.innerHTML = items.map((it, i) => `<div><b>${i + 1}</b>${it.name}<small>${it.note}</small></div>`).join('');
  document.body.append(panel);

  let wanted = null, held = null, raise = 1, pinned = false, showFor = 4;
  function choose(item) {
    wanted = wanted === item ? null : item;          // same key again puts it away
    showFor = 2.5;
  }

  addEventListener('keydown', e => {
    if (e.code === 'Tab') { e.preventDefault(); pinned = !pinned; }
    const n = /^Digit([1-9])$/.exec(e.code);
    if (n && items[n[1] - 1] && !e.repeat) choose(items[n[1] - 1]);
  });
  addEventListener('mousedown', e => {
    if (e.button !== 0 || document.pointerLockElement !== renderer.domElement || !held || raise < 0.9) return;
    if (held.id === 'light') lit = !lit;
  });

  return {
    get item() { return wanted && wanted.id; },
    get steady() { return held === items[0] && wanted === held && raise > 0.95; },   // pistol fully drawn
    show() { showFor = 2.5; },
    holster() { if (wanted === items[0]) choose(items[0]); },
    empty() { wanted = null; },
    get pistol() { return held === items[0] && wanted === held && raise > 0.6; },
    // Called every frame after the pistol has been placed.
    update(dt, walk, amount, time) {
      // Lower what is in hand, swap, raise the new thing.
      if (held !== wanted) {
        raise = Math.max(0, raise - dt * 4);
        if (!raise) held = wanted;
      } else raise = Math.min(1, raise + dt * (held === items[0] ? 1.8 : 3));   // the holster takes time
      const low = (1 - raise * raise * (3 - 2 * raise)) * 0.3;

      gun.visible = held === items[0];
      gun.position.y -= low;
      for (const item of items) {
        if (!item.group) continue;
        item.group.visible = item === held;
        if (item !== held) continue;
        item.group.position.set(...item.at);
        item.group.position.x += Math.cos(walk / 2) * 0.003 * amount;
        item.group.position.y += Math.sin(walk) * 0.003 * amount + Math.sin(time * 1.6) * 0.0008 - low;
        item.group.position.z += nearness * 0.13;
        item.group.rotation.set(lagY * 0.8, lagX, 0);
        if (item.lens) item.lens.visible = lit;
      }

      // Light comes only from what is in hand, and goes where that thing points.
      const kind = held && raise > 0.4 ? held.id : null, holder = kind === 'light' ? held.group : gun;
      const from = V(0, kind === 'light' ? 0 : -0.031, -0.145).applyEuler(holder.rotation).add(holder.position);
      from.z = Math.max(from.z, 0.12 - ahead);         // never start the beam inside a wall
      const along = (kind === 'light' ? V(-0.037, 0.033, -1) : V(0, 0, -1)).applyEuler(holder.rotation).normalize();
      beam(kind, from, along);
      gun.lamp.visible = lit;

      showFor -= dt;
      panel.children[0].querySelector('small').textContent = shooting.note;
      panel.classList.toggle('on', pinned || showFor > 0);
      [...panel.children].forEach((slot, i) => slot.classList.toggle('held', items[i] === wanted));
    }
  };
})();
