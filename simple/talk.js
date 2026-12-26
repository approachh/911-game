// Talking to the neighbours, looking at things, and the notebook where all of it is written down. What they say: case.js.
const talk = (() => {
  const add = id => { const d = document.createElement('div'); d.id = id; document.body.append(d); return d; };
  const box = add('talk'), noted = add('noted'), book = add('book');

  // ---- Notebook
  const notes = [];                                          // { id, text, who, against }
  const known = id => notes.some(n => n.id === id);
  let notedFor = 0, open = false;
  function write(id, text, who, against, place) {
    if (!text || known(id)) return;
    notes.push({ id, text, who, against, place });
    noted.innerHTML = `Written down &nbsp;<b>N</b> notebook (${notes.length})`;
    notedFor = 3;
    if (sound && sound.play) sound.play('grip_1', { volume: 0.15, rate: 1.6 });
    if (open) drawBook();
  }
  function drawBook() {
    const element = (tag, text, name = '') => Object.assign(document.createElement(tag), { textContent: text, className: name });
    const seen = element('div', ''), said = element('div', '');
    seen.append(element('h2', 'Seen'));
    said.append(element('h2', 'Said'));
    for (const place of new Set(notes.filter(n => !n.who).map(n => n.place))) {
      seen.append(element('h3', place));
      for (const n of notes.filter(n => !n.who && n.place === place)) seen.append(element('p', n.text));
    }
    for (const who of new Set(notes.filter(n => n.who).map(n => n.who))) {
      said.append(element('h3', who));
      for (const n of notes.filter(n => n.who === who)) {
        said.append(element('p', n.text));
        const other = notes.find(o => o.id === n.against);
        if (other) said.append(element('p', other.who === who ? 'Not what he told me before.' : 'Somebody is lying: ' + other.who + ' told me something else.', 'clash'));
      }
    }
    if (!seen.children[1]) seen.append(element('p', 'Nothing yet.', 'none'));
    if (!said.children[1]) said.append(element('p', 'Nobody yet.', 'none'));
    book.replaceChildren(seen, said);
  }

  // ---- Lines on the screen, one after another. Each: { who, text }
  let lines = [], left = 0, after = null, close = null, closer = 0;     // close: what the officer bends down to, [point, seconds]
  function say(list, name, then = null) {
    lines = list.map(text => text[0] === '>' ? { who: 'You', text: text.slice(2) } : text[0] === '(' ? { who: '', text: text.slice(1, -1) } : { who: name, text });
    after = then;
    showLine();
  }
  function showLine() {
    const l = lines[0];
    if (!l) {
      box.replaceChildren();
      const next = after;
      after = null;
      if (next) next();
      return;
    }
    const row = document.createElement('div');
    row.className = 'line' + (l.who ? '' : ' seen');
    if (l.who) row.append(Object.assign(document.createElement('b'), { textContent: l.who }));
    row.append(l.text);
    box.replaceChildren(row);
    left = 1.1 + l.text.length * 0.052;
  }
  function skip() { lines.shift(); showLine(); }

  // ---- Conversation
  // figures: people of the places in memory. spots: where each of them stands and where the officer stops. Neighbours come to
  // their doors; folk of the other places are simply there.
  const figures = {}, spots = {};
  function settle(place) {                                   // world.js has built a place: its people move in
    const { folk, homes = {} } = place, mine = { ...folk };
    for (const at in homes) mine[at] = Object.assign(homes[at], { at: [homes[at].x - 0.17, 2.74], turn: Math.PI + 0.08, stand: [homes[at].x - 0.17, 1.72] });
    for (const at in mine) {
      const h = spots[at] = mine[at], f = figures[at] = h.made || people.make(CASE.neighbours[at].figure, place.stage);
      h.place = place;
      if (h.made) continue;                                  // the place moves them by itself (arrival.js)
      f.group.position.set(h.at[0], 0, h.at[1]);
      f.group.rotation.y = h.turn;
      if (h.prepare) h.prepare(f);
      f.group.visible = false;
    }
    if (mine.danny) bandage();
    if (mine['4A']) figures['4A'].pose = 'held';
    if (mine['4E']) homes['4E'].squeak = true;
    for (const at in mine) people.done(figures[at]);
  }
  function unsettle(place) {
    for (const at in spots) if (spots[at].place === place) { delete spots[at]; delete figures[at]; }
  }
  function bandage() {                                       // Danny's right hand, in a towel
    figures.danny.pose = 'held';
    const wrap = new THREE.SphereGeometry(0.062, 40, 28), p = wrap.attributes.position, high = figures.danny.bone('uarmR').getWorldPosition(new THREE.Vector3()).y;
    for (let i = 0; i < p.count; i++) {                       // folds going round
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.07 * Math.sin(x * 150 + y * 40) + 0.05 * Math.sin(y * 90 + z * 70 + x * 30);
      p.setXYZ(i, x * 1.45, y * k * 0.72, z * k * 0.78);
    }
    wrap.computeVertexNormals();
    const towel = new THREE.Mesh(wrap, new THREE.MeshStandardMaterial({ color: 0x7d2a22, roughness: 0.95 }));
    towel.rotation.z = 0.33;
    towel.castShadow = towel.receiveShadow = true;
    towel.position.set(0.075, high - 0.105, 0.205);
    figures.danny.group.add(towel);
  }

  const met = {}, asked = new Set();
  let calmFrom = 0;                                          // shots fired before this many were fired somewhere else
  let who = null, label = '', waiting = 0, stage = '';        // stage: '' none, 'wait' after a knock, 'talk', 'leave'
  let options = [], chosen = 0;
  const face = new THREE.Vector3();
  const armed = () => belt.item === 'pistol';
  const now4 = v => typeof v === 'function' ? v(story.facts) : v;      // what people say may depend on what has happened: a function of story.facts

  const walking4 = () => ['KeyW', 'KeyA', 'KeyS', 'KeyD'].some(k => keys[k]);

  function knock(at) {
    if (stage) return;
    label = at;
    who = CASE.neighbours[at];
    stage = 'wait';
    const here = !!home.folk[at];                            // face to face: nobody knocks
    waiting = here ? 0 : who.nobody ? 2.2 : 1.6 + Math.random() * 1.2;
    lowReady = true;                                         // nobody knocks with a pistol up
    aiming = false;
    for (const k in keys) keys[k] = false;
    if (here) return begin();
    if (sound && sound.knock) sound.knock();
    if (!who.nobody && !who.still && sound && sound.play) for (let i = 0; i < 3; i++) sound.play('step', { volume: 0.1 + i * 0.03, rate: 0.8, delay: waiting - 1.2 + i * 0.42 });
  }
  function begin() {
    if (who.nobody) { stage = 'leave'; return say(['(' + who.nobody + ')'], '', end); }
    stage = 'talk';
    if (home.homes[label]) {
      home.homes[label].want = true;
      figures[label].group.visible = true;
    }
    const first = !met[label];
    met[label] = true;
    say(shooting.fired > calmFrom ? [...(who.shots || ['I heard shooting! What is going on out there?']), ...(armed() ? who.scared : [])] : armed() ? who.scared : now4(first ? who.hello : who.again), who.name, offer);
  }
  function offer() {
    options = who.topics.filter(t => !asked.has(t.id) && (!t.when || t.when(story.facts)) && (t.needs || []).every(known) && !(t.not || []).some(known)).map(t => ({ text: t.ask, pick: () => ask(t) }));
    if (armed()) options.unshift({ text: '(Put the pistol away)', pick() { belt.holster(); say(['(You holster the pistol.)', met[label + 'calm'] ? 'Thank you.' : 'All right. What do you want to know?'], who.name, offer); met[label + 'calm'] = true; } });
    options.push({ text: '(Leave)', pick: leave });
    chosen = 0;
    drawOptions();
  }
  function ask(t) {
    if (t.calm && armed()) return say(['> ' + t.ask, ...t.afraid], who.name, offer);
    if (t.armed && !armed()) return say(['> ' + t.ask, ...t.refuse], who.name, offer);      // only a drawn pistol helps
    if (!t.often) asked.add(t.id);
    if (t.then) t.then(home.place);
    say(['> ' + t.ask, ...now4(t.say)], who.name, () => { write(t.id, t.note, who.name + ', ' + (who.place || label), t.against); offer(); });
  }
  function leave() {
    options = [];
    stage = 'leave';
    say(now4(who.bye), who.name, end);
  }
  function end() {
    if (home.homes[label]) home.homes[label].want = false;
    if (who.after) who.after(home.place);
    who = null;
    stage = '';
    options = [];
  }
  function drawOptions() {
    box.replaceChildren(...options.map((o, i) => {
      const d = document.createElement('div');
      d.className = 'ask' + (i === chosen ? ' on' : '');
      d.append(Object.assign(document.createElement('b'), { textContent: i + 1 }), o.text);
      return d;
    }));
  }
  function choose(i) {
    const o = options[i];
    if (!o) return;
    options = [];
    o.pick();
  }

  // While somebody is talking the keys belong to the conversation, so this listens before everybody else.
  addEventListener('keydown', e => {
    if (e.code === 'KeyN' && !e.repeat && !stage && laptop.signed) {
      open = !open;
      if (open) drawBook();
      book.classList.toggle('on', open);
      return;
    }
    if (open && e.code !== 'Escape') { if (e.code === 'KeyE') { open = false; book.classList.remove('on'); } return; }
    if (!stage || /^(KeyF|Escape|F\d+)$/.test(e.code)) return;
    e.stopImmediatePropagation();
    if (e.code === 'ArrowUp' || e.code === 'ArrowDown' || e.code === 'Space') e.preventDefault();
    if (e.repeat) return;
    const go = e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space';
    if (lines.length) { if (go) skip(); return; }
    if (!options.length) return;
    const step = { KeyW: -1, ArrowUp: -1, KeyS: 1, ArrowDown: 1 }[e.code], digit = /^Digit([1-9])$/.exec(e.code);
    if (step) { chosen = (chosen + step + options.length) % options.length; drawOptions(); }
    else if (digit) choose(digit[1] - 1);
    else if (go) choose(chosen);
  }, true);
  addEventListener('mousedown', e => {
    if (!stage || document.pointerLockElement !== renderer.domElement) return;
    e.stopImmediatePropagation();
    if (e.button !== 0) return;
    if (lines.length) skip();
    else if (options.length) choose(chosen);
  }, true);
  addEventListener('wheel', e => {
    if (!options.length) return;
    chosen = (chosen + Math.sign(e.deltaY) + options.length) % options.length;
    drawOptions();
  });

  return {
    knock, notes, known, settle, unsettle,
    forgetShots() { calmFrom = shooting.fired; },
    get active() { return !!stage; },
    get speaking() { return lines.length > 0; },
    get closer() { return closer; },                         // 0 to 1: how far the officer has bent down to look at something
    asked: id => asked.has(id),
    met: at => !!met[at],
    note(id, text, name, place) { write(id, text, name, undefined, place); },
    get reading() { return open; },
    get lies() { return notes.filter(n => n.against && known(n.against)).length; },   // contradictions found so far
    look(id, point) {
      const c = CASE.clues[id];
      close = point && [point, 0];
      say([].concat(c.say), 'You');
      write(id, c.note, undefined, undefined, c.place || 'Apartment 4C');
    },
    // Every frame, after the camera has been placed.
    update(dt) {
      notedFor -= dt;
      noted.classList.toggle('on', notedFor > 0);
      if (lines.length && (left -= dt) <= 0) skip();
      if (close && (!lines.length || stage || walking4())) close = null;
      closer += ((close ? 1 : 0) - closer) * Math.min(1, dt * (close ? 2.6 : 4));
      if (stage === 'wait' && (waiting -= dt) <= 0) begin();
      const eye = camera.getWorldPosition(face.clone());
      for (const at in figures) {
        const f = figures[at], h = spots[at];
        if (h.place !== home.place) continue;
        if (h.made) { f.called = stage !== '' && at === label; f.talking = f.called && lines.length > 0 && lines[0].who === who.name; continue; }
        if (h.seen) f.group.visible = h.seen.includes(home.whereIs(body)) && !car.active;
        else if (!h.open && !h.want) f.group.visible = false;
        if (h.aside && !(stage && at === label && lines.length) && h.aside.when()) {       // he has agreed to step aside
          const k = Math.min(1, dt * 2.5);
          f.group.position.x += (h.aside.at[0] - f.group.position.x) * k;
          f.group.position.z += (h.aside.at[1] - f.group.position.z) * k;
          h.stand = h.aside.stand;
          h.aside.clear();
        }
        f.called = stage !== '' && at === label;               // the officer has turned to them
        if (h.turns) {                                         // stands free: turns round to whoever speaks, and back again
          const goal = f.called ? Math.atan2(body.x - f.group.position.x, body.z - f.group.position.z) : h.turn, d = goal - f.group.rotation.y;
          f.group.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 4);
        }
        f.talking = stage !== '' && at === label && lines.length > 0 && lines[0].who === who.name;
        f.update(dt, eye);
        const pose = f.group.rotation.y + f.twist;             // whoever turns takes the shadow along
        if (f.group.visible && Math.abs(pose - (f.shaded || 0)) > 0.04) { f.shaded = pose; home.redraw(); }
      }
      if (close && (close[1] += dt) < 1.1) {                 // the eyes go to it; after that they are free again
        const to = close[0].clone().sub(eye), k = Math.min(1, dt * 5), d = Math.atan2(-to.x, -to.z) - camera.rotation.y;
        camera.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * k;
        camera.rotation.x += (Math.atan2(to.y, Math.hypot(to.x, to.z)) - camera.rotation.x) * k;
      }
      if (!stage || !spots[label]) return;
      // Step up to the door and look them in the face.
      const h = spots[label], f = figures[label], soft = Math.min(1, dt * 4);
      body.x += (h.stand[0] - body.x) * soft;
      body.z += (h.stand[1] - body.z) * soft;
      face.set(f.group.position.x, f.height + f.drop - 0.06, f.group.position.z).sub(eye);
      let turn = Math.atan2(-face.x, -face.z) - camera.rotation.y;
      turn = Math.atan2(Math.sin(turn), Math.cos(turn));
      if (Math.abs(turn) > 0.12) camera.rotation.y += turn * soft;
      const tilt = Math.atan2(face.y, Math.hypot(face.x, face.z)) - camera.rotation.x;
      if (Math.abs(tilt) > 0.08) camera.rotation.x += tilt * soft;
    }
  };
})();
