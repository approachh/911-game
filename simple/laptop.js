// The officer's laptop. It is the only menu of the game: the case, the map, the settings and the keys are pages on it.
// The same page is shown on two screens, on the desk in the precinct (precinct.js) and in the patrol car (car.js).
const laptop = (() => {
  const T = THREE, W = 1024, H = 640, FONT = 'Bahnschrift, "Roboto Condensed", "Arial Narrow", Arial, sans-serif';
  const page = document.createElement('canvas');
  page.width = W * 1.5;                                      // drawn finer than it is counted
  page.height = H * 1.5;
  const picture = new T.CanvasTexture(page);
  picture.minFilter = T.LinearMipmapLinearFilter;
  picture.anisotropy = 4;

  // ---- Settings, kept by the browser between games
  const NORMAL = { mouse: 5, bright: 5, sound: 10, music: 7, bodycam: 1, picture: 0 };
  const set = { ...NORMAL };
  try { Object.assign(set, JSON.parse(localStorage.getItem('4c-settings'))); } catch (e) { /* kept only until the page is closed */ }
  const ROWS = [
    { id: 'mouse', name: 'Mouse speed', least: 1, most: 10 },
    { id: 'bright', name: 'Brightness', least: 1, most: 10 },
    { id: 'sound', name: 'Sounds', least: 0, most: 10 },
    { id: 'music', name: 'Music', least: 0, most: 10 },
    { id: 'bodycam', name: 'Body camera look', words: ['Off', 'On'] },
    { id: 'picture', name: 'Picture', words: ['Automatic', 'Fast', 'Sharp'] },
    { id: 'full', name: 'Full screen', words: ['Off', 'On'] }
  ];
  const value = r => r.id === 'full' ? (document.fullscreenElement ? 1 : 0) : set[r.id];
  function apply() {
    if (bodycam !== !!set.bodycam) { bodycam = !!set.bodycam; fit(); }
    lens.uniforms.bright.value = 2 ** ((set.bright - 5) * 0.16);
    pace.fix([0, 0.65, 1][set.picture]);
    if (sound && sound.volume) sound.volume(set.sound / 10);
    music.volume = set.music / 7;
  }
  function change(r, to) {
    to = Math.max(r.least || 0, Math.min(r.words ? r.words.length - 1 : r.most, to));
    if (r.id === 'full') {
      if (to && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
      else if (!to && document.fullscreenElement) document.exitFullscreen();
      return;
    }
    set[r.id] = to;
    try { localStorage.setItem('4c-settings', JSON.stringify(set)); } catch (e) { /* as above */ }
    apply();
  }

  // ---- What is on the screen
  const TABS = ['CASE', 'MAP', 'SETTINGS', 'KEYS'];
  let tab = 0, row = 0, target = '4C', sure = false, host = null, signed = false, printed = '';
  let zones = [], under = -1;
  const cursor = { x: W * 0.62, y: H * 0.5 }, screens = [];
  const KEYS = [['W A S D', 'walk'], ['Shift / Alt', 'walk slowly / run'], ['Mouse', 'look around'], ['E', 'open, use, knock, talk'], ['N', 'notebook'], ['V', 'body camera or plain view'], ['Esc', 'let go of the mouse'],
    ['1', 'pistol: draw, put away'], ['2', 'flashlight: take, put away'], ['F', 'light on, off'], ['Q', 'pistol ready, pistol down'], ['Right mouse', 'aim'], ['Left mouse', 'fire'], ['R', 'reload']];
  const streets = [[0, 0.36, 1, 0.36], [0, 0.6, 1, 0.6], [0, 0.78, 1, 0.78], [0, 0.16, 1, 0.16], [0.2, 0, 0.2, 1], [0.42, 0, 0.42, 1], [0.6, 0, 0.6, 1], [0.74, 0, 0.74, 1], [0.86, 0, 0.86, 1]];
  const route = (a, b) => [a, [b[0], a[1]], b];
  const g = page.getContext('2d');
  g.scale(1.5, 1.5);
  const write = (text, x, y, size, color = '#dfe7ee', weight = 400, align = 'left', most) => { g.font = `${weight} ${size}px ${FONT}`; g.textAlign = align; g.fillStyle = color; g.fillText(text, x, y, most); };
  const fill = (color, x, y, w, h) => { g.fillStyle = color; g.fillRect(x, y, w, h); };
  function lines(text, x, y, w, size, color, step, most = 99) {            // returns where the next line would be
    g.font = `400 ${size}px ${FONT}`;
    const all = [''];
    for (const word of text.split(' ')) { if (g.measureText(all[all.length - 1] + word).width > w) all.push(''); all[all.length - 1] += word + ' '; }
    all.slice(0, most).forEach((l, i) => write(i === most - 1 && all.length > most ? l.trim() + '…' : l, x, y + i * step, size, color));
    return y + Math.min(all.length, most) * step;
  }
  // Something that can be clicked. Says whether the pointer is on it.
  function zone(x, y, w, h, go) {
    zones.push({ x, y, w, h, go });
    return !!host && zones.length - 1 === under;
  }
  function button(text, x, y, w, go, on = true) {
    const hot = zone(x, y, w, 44, go);
    fill(hot ? '#3b7be0' : on ? '#24548f' : '#1a2836', x, y, w, 44);
    write(text, x + w / 2, y + 30, 21, on || hot ? '#fff' : '#a9b8c6', 600, 'center');
  }

  function main() {                                          // what E does
    if (tab === 0) return row ? restart() : open(1);
    if (tab === 1) return host.go(target);
    if (tab === 2 && ROWS[row].words) change(ROWS[row], (value(ROWS[row]) + 1) % ROWS[row].words.length);
  }
  function restart() {
    if (!sure) { sure = true; return; }
    location.reload();
  }
  function open(n) {
    tab = (n + TABS.length) % TABS.length;
    row = 0;
    sure = false;
  }

  function drawCase() {
    const been = car.been, notes = talk.notes;
    fill('#121c28', 16, 118, 540, 456);
    write('INCIDENT 0417', 36, 158, 30, '#fff', 600);
    write('OPEN', 536, 158, 24, '#ffd45e', 600, 'right');
    write('212 Alder Street, apartment 4C', 36, 190, 21, '#a9b8c6');
    let y = 236;
    for (const [a, b] of [['CALL', '03:02, from R. Kessler in 4A'], ['REPORTED', 'Shouting, a scream, then something heavy fell'], ['LIVES THERE', 'Megan Doyle, 33. Her son Noah, 7'], ['OFFICER', 'Sgt. Ryan Hale, #2291']]) {
      write(a, 36, y, 17, '#8fb8f0', 600);
      y = lines(b, 176, y, 360, 21, '#dfe7ee', 27) + 14;
    }
    fill('#22344a', 36, y - 12, 500, 2);
    lines(been ? 'Megan and Noah are missing. Find out what happened to them.' : 'Nobody has been there yet. Go and knock.', 36, y + 28, 500, 23, '#fff', 30);
    write('LATEST NOTES', 580, 144, 19, '#8fb8f0', 600);
    write(notes.length ? `${notes.length} in the notebook, N` : '', W - 18, 144, 18, '#7f95a8', 400, 'right');
    y = 178;
    for (const n of notes.slice(-5).reverse()) {
      if (y > 490) break;
      write(n.who || n.place || '', 580, y, 17, '#7f95a8');
      y = lines(n.text, 580, y + 24, 424, 20, '#dfe7ee', 25, 2) + 12;
    }
    if (!notes.length) lines('Nothing yet. What you see and hear is written down here.', 580, y, 420, 20, '#7f95a8', 26);
    button(sure ? 'ALL NOTES WILL BE LOST. SURE?' : 'START A NEW CASE', 580, 530, 426, restart, row === 1);
    button('WHERE TO GO', 580, 584, 426, () => open(1), row === 0);
  }

  function drawMap() {
    const { PLACES, at, to, from, spot } = car, list = car.listed(), mx = 16, my = 118, mw = 540, mh = 456, P = p => [mx + p[0] * mw, my + p[1] * mh];
    const goal = to || target;
    g.save();
    g.beginPath();
    g.rect(mx, my, mw, mh);
    g.clip();
    fill('#16202b', mx, my, mw, mh);
    g.strokeStyle = '#1f2d3b';
    g.lineWidth = 3;
    for (let i = 1; i < 14; i++) { g.beginPath(); g.moveTo(mx + i * 41, my); g.lineTo(mx + i * 41, my + mh); g.moveTo(mx, my + i * 41); g.lineTo(mx + mw, my + i * 41); g.stroke(); }
    g.strokeStyle = '#1d4a6b';                               // the river
    g.lineWidth = 28;
    g.beginPath(); g.moveTo(...P([1.02, 0.44])); g.bezierCurveTo(...P([0.8, 0.5]), ...P([0.72, 0.68]), ...P([0.5, 0.69])); g.bezierCurveTo(...P([0.3, 0.7]), ...P([0.3, 0.95]), ...P([0.08, 1.05])); g.stroke();
    for (const [w, c] of [[13, '#0f1720'], [9, '#3b4c5d']]) { g.strokeStyle = c; g.lineWidth = w; for (const [a, b, c4, d] of streets) { g.beginPath(); g.moveTo(...P([a, b])); g.lineTo(...P([c4, d])); g.stroke(); } }
    write('ALDER ST', ...P([0.03, 0.342]), 15, '#7f95a8');
    write('CANAL ST', ...P([0.03, 0.582]), 15, '#7f95a8');
    write('HARBOR AVE', ...P([0.44, 0.84]), 15, '#7f95a8');
    write('ROUTE 9', ...P([0.03, 0.142]), 15, '#7f95a8');
    if (goal !== at) {
      g.strokeStyle = '#4f93ff';
      g.lineWidth = 7;
      g.lineJoin = 'round';
      g.beginPath();
      route(PLACES[to ? from : at].map, PLACES[goal].map).forEach((p, i) => i ? g.lineTo(...P(p)) : g.moveTo(...P(p)));
      g.stroke();
    }
    for (const k of list) {
      const [x, y] = P(PLACES[k].map), on = k === goal;
      g.beginPath(); g.arc(x, y, on ? 15 : 11, 0, 7); g.fillStyle = on ? '#4f93ff' : '#c8d3dc'; g.fill();
      write(PLACES[k].name, x + (x > 400 ? -20 : 20), y + 6, 18, on ? '#fff' : '#c8d3dc', 600, x > 400 ? 'right' : 'left');
      if (!to) zone(x - 24, y - 24, 48, 48, () => pick(k));
    }
    const [cx, cy] = P(spot);
    g.beginPath(); g.moveTo(cx, cy - 18); g.lineTo(cx + 11, cy - 36); g.lineTo(cx - 11, cy - 36); g.closePath(); g.fillStyle = '#ffd45e'; g.fill();
    write('CAR', cx, cy - 42, 16, '#ffd45e', 600, 'center');
    g.restore();

    const x = 580, w = W - x - 18, tall = 62;
    list.forEach((k, i) => {
      const p = PLACES[k], y = 118 + i * (tall + 6), on = k === goal, hot = !to && zone(x, y, w, tall, () => pick(k));
      fill(on ? '#1d3f6b' : hot ? '#1a2c40' : '#121c28', x, y, w, tall);
      if (on) fill('#4f93ff', x, y, 6, tall);
      write(p.name, x + 20, y + 28, 24, '#fff', 600);
      write(p.address, x + 20, y + 52, 18, '#a9b8c6');
      write(k === at && !to ? 'HERE' : p.minutes + ' min', x + w - 14, y + 52, 19, '#ffd45e', 600, 'right');
    });
    lines(PLACES[goal].why(), x, 118 + list.length * (tall + 6) + 24, w, 20, '#dfe7ee', 26, 4);
    if (host && host.name === 'desk') button('GO OUT TO THE CAR', x, 584, w, () => host.go());
    else button(to ? 'ON THE WAY' : target === at ? 'YOU ARE HERE' : 'DRIVE THERE', x, 584, w, () => host.go(target), !to && target !== at);
  }
  function pick(k) {                                         // the second click on an address goes there
    if (k === target && host.name === 'car') return host.go(k);
    target = k;
  }

  function drawSettings() {
    ROWS.forEach((r, i) => {
      const y = 118 + i * 65, on = i === row, v = value(r);
      const hot = zone(16, y, W - 34, 58, () => { row = i; if (r.words) main(); });
      fill(on ? '#1d3f6b' : hot ? '#1a2c40' : '#121c28', 16, y, W - 34, 58);
      if (on) fill('#4f93ff', 16, y, 6, 58);
      write(r.name, 42, y + 38, 26, '#fff', 600);
      const x = 470, w = 420, n = r.words ? r.words.length : r.most - r.least + 1, one = w / n;
      for (const [s, text, at4] of [[-1, '−', x - 34], [1, '+', x + w + 34]]) {
        if (r.words) continue;
        const near = zone(at4 - 24, y + 5, 48, 48, () => { row = i; change(r, v + s); });
        write(text, at4, y + 41, 38, near ? '#fff' : '#8fb8f0', 600, 'center');
      }
      for (let k = 0; k < n; k++) {
        const full = r.words ? k === v : k + r.least <= v, off = !r.words && !r.least && !v;
        const near = zone(x + k * one, y + 9, one, 40, () => { row = i; change(r, k + (r.least || 0)); });
        fill(full && !off ? (near ? '#6fa8ff' : '#4f93ff') : near ? '#36506d' : '#22344a', x + k * one + 2, r.words ? y + 11 : y + 19, one - 4, r.words ? 36 : 20);
        if (r.words) write(r.words[k], x + (k + 0.5) * one, y + 36, 20, full ? '#fff' : '#a9b8c6', 600, 'center');
      }
      if (!r.words) write(v || 'Off', W - 26, y + 37, 22, '#dfe7ee', 600, 'right');
    });
    button('BACK TO NORMAL', 580, 584, 426, () => { Object.assign(set, NORMAL); change(ROWS[0], NORMAL.mouse); }, false);
  }

  function drawKeys() {
    KEYS.forEach(([k, what], i) => {
      const x = i < 7 ? 16 : 520, y = 118 + i % 7 * 64;
      fill('#121c28', x, y, 486, 56);
      write(k, x + 20, y + 37, 24, '#8fb8f0', 600);
      write(what, x + 170, y + 37, 23, '#dfe7ee', 400, 'left', 306);
    });
  }

  function drawSign(ready) {                                 // before the first click
    fill('#0b121b', 0, 0, W, H);
    fill('#17304f', 0, 0, W, 8);
    write('APARTMENT 4C', W / 2, 210, 84, '#fff', 700, 'center');
    write('4TH PRECINCT  ·  SHIFT SERGEANT', W / 2, 262, 26, '#8fb8f0', 600, 'center');
    fill('#121c28', 292, 330, 440, 78);
    write('SGT. R. HALE', 318, 380, 30, '#fff', 600);
    write('#2291', 706, 380, 28, '#4f93ff', 600, 'right');
    fill(ready ? '#24548f' : '#1a2836', 292, 424, 440, 62);
    write(ready ? 'CLICK TO SIGN IN' : 'STARTING…', W / 2, 465, 28, '#fff', 600, 'center');
  }

  // Draws the page again if anything on it has changed.
  function draw(when) {
    const ready = warmed, list = car.listed();
    const state = [signed, ready, when, tab, row, target, sure, under, host && host.name, talk.notes.length, list, car.at, car.to, car.been, car.spot.map(v => v.toFixed(3)), ROWS.map(value)].join('|');
    if (state === printed) return;
    printed = state;
    zones = [];
    if (!signed) drawSign(ready);
    else {
      fill('#0b121b', 0, 0, W, H);
      fill('#17304f', 0, 0, W, 50);
      write('UNIT 4-17', 22, 34, 25, '#fff', 600);
      write('SGT. R. HALE', 170, 34, 21, '#a9c4e6');
      write(when, W - 22, 35, 27, '#fff', 600, 'right');
      TABS.forEach((name, i) => {
        const x = 16 + i * 178, hot = zone(x, 56, 172, 48, () => open(i));
        fill(i === tab ? '#24548f' : hot ? '#1f3a5a' : '#121c28', x, 56, 172, 48);
        write(i + 1, x + 14, 88, 18, '#8fb8f0', 600);
        write(name, x + 94, 88, 22, i === tab ? '#fff' : '#c8d3dc', 600, 'center');
      });
      if (host) {
        const hot = zone(W - 182, 56, 164, 48, () => close());
        fill(hot ? '#6b2a26' : '#2a1d20', W - 182, 56, 164, 48);
        write('Q', W - 166, 88, 18, '#e0a09a', 600);
        write(host.leave, W - 92, 88, 21, '#fff', 600, 'center');
      }
      [drawCase, drawMap, drawSettings, drawKeys][tab]();
      write(tab === 2 ? 'Mouse, or  W S  choose   A D  change' : tab === 3 ? 'Mouse, or  1 2 3 4  pages' : 'Mouse, or  W S  choose   E  go on', 18, 613, 19, '#7f95a8');
    }
    picture.minFilter = host ? T.LinearFilter : T.LinearMipmapLinearFilter;                     // sharp up close, calm from afar
    picture.needsUpdate = true;
  }

  // ---- Using it
  const arrow = (() => {
    const c = document.createElement('canvas'), a = c.getContext('2d');
    c.width = c.height = 64;
    a.fillStyle = '#fff'; a.strokeStyle = '#000'; a.lineWidth = 4;
    a.beginPath(); a.moveTo(4, 4); a.lineTo(4, 50); a.lineTo(16, 39); a.lineTo(25, 59); a.lineTo(34, 55); a.lineTo(25, 36); a.lineTo(42, 36); a.closePath(); a.fill(); a.stroke();
    return new T.CanvasTexture(c);
  })();
  const click = () => { if (sound && sound.play) sound.play('switch_on', { volume: 0.12, rate: 2.1, room: false }); };
  function touch() {                                         // what the pointer is on
    const now = zones.map((z, i) => [z, i]).filter(([z]) => cursor.x >= z.x && cursor.x < z.x + z.w && cursor.y >= z.y && cursor.y < z.y + z.h).pop();
    under = now ? now[1] : -1;
  }
  function close() {
    const h = host;
    host = null;
    under = -1;
    sure = false;
    pace.read(false);
    if (h) h.close();
  }
  function key(code) {
    click();
    const digit = /^Digit([1-4])$/.exec(code), step = { KeyW: -1, ArrowUp: -1, KeyS: 1, ArrowDown: 1 }[code], side = { KeyA: -1, ArrowLeft: -1, KeyD: 1, ArrowRight: 1 }[code];
    if (code === 'KeyQ') return close();
    if (digit) return open(digit[1] - 1);
    if (code === 'Tab') return open(tab + 1);
    if (code === 'KeyE' || code === 'Enter' || code === 'Space') return main();
    if (step) return go(step);
    if (!side) return;
    if (tab !== 2) return open(tab + side);
    change(ROWS[row], value(ROWS[row]) + side);
  }
  function go(step) {
    if (tab === 0) { row = row ? 0 : 1; sure = false; }
    if (tab === 1) { const list = car.listed(); target = list[(list.indexOf(target) + step + list.length) % list.length]; }
    if (tab === 2) row = (row + step + ROWS.length) % ROWS.length;
  }
  const locked = () => document.pointerLockElement === renderer.domElement;
  // This listens before the car and the rest of the game, but after the notebook (talk.js).
  addEventListener('keydown', e => {
    if (!host && !desk.busy || talk.reading || /^(KeyN|Escape|F\d+)$/.test(e.code)) return;
    e.stopImmediatePropagation();
    if (/^(Arrow|Space|Tab)/.test(e.code)) e.preventDefault();
    if (!e.repeat && host && signed) key(e.code);
  }, true);
  addEventListener('mousedown', e => {
    if (!host && !desk.busy || !locked()) return;
    e.stopImmediatePropagation();
    if (!host || talk.reading) return;
    if (e.button === 2) return close();
    if (e.button !== 0) return;
    click();
    touch();
    if (under >= 0) zones[under].go();
  }, true);
  addEventListener('wheel', e => { if (host && locked()) go(Math.sign(e.deltaY)); });
  document.addEventListener('pointerlockchange', () => { if (locked()) signed = true; });

  return {
    draw, apply,
    flipView() { change(ROWS.find(r => r.id === 'bodycam'), set.bodycam ? 0 : 1); },
    get open() { return !!host; },
    get signed() { return signed; },
    get tab() { return tab; },
    get cursor() { return cursor; },
    get mouse() { return 1.25 ** (set.mouse - 5); },        // how fast the officer turns, 1 is normal
    get zones() { return zones; },
    // screen: a plane that is to show the page, 0.31 wide.
    attach(screen) {
      screen.material.map = picture;
      screen.material.needsUpdate = true;
      const hand = new T.Mesh(new T.PlaneGeometry(0.0125, 0.0125), new T.MeshBasicMaterial({ map: arrow, transparent: true, depthWrite: false, color: 0xd0d0d0 }));
      hand.userData.keep = true;
      hand.visible = false;
      hand.renderOrder = 3;
      screen.add(hand);
      screens.push([screen, hand]);
    },
    // who: { name, screen, leave: words on the way out, close(), go(place) }
    show(who, n = tab) {
      if (n !== tab) open(n);
      host = who;
      pace.read(true);
    },
    hide() { host = null; under = -1; sure = false; pace.read(false); },
    pick(k) { target = k; },
    move(x, y) {
      cursor.x = Math.max(2, Math.min(W - 8, cursor.x + x * 1.15));
      cursor.y = Math.max(2, Math.min(H - 8, cursor.y + y * 1.15));
      touch();
      const z = zones[under];
      if (z && tab === 2 && z.y >= 118 && z.y < 118 + ROWS.length * 65) row = Math.floor((z.y - 118) / 65);
    },
    update(when) {
      draw(when);
      for (const [screen, hand] of screens) {
        hand.visible = !!host && host.screen === screen && locked();
        hand.position.set((cursor.x / W - 0.5) * 0.31 + 0.0055, (0.5 - cursor.y / H) * 0.31 * H / W - 0.0055, 0.0012);
      }
    }
  };
})();

// Sitting at the desk in the precinct: here the game begins.
const desk = (() => {
  const T = THREE, { seat, screen } = home.desk;
  let sits = false, lean = 0;
  const from = new T.Vector3(), turn = new T.Quaternion(), near = new T.Vector3(), straight = new T.Quaternion(), way = new T.Vector3();
  const standing = new T.Euler(-0.12, Math.PI, 0, 'YXZ');
  const who = { name: 'desk', screen, leave: 'STAND UP', close: stand, go() { laptop.hide(); stand(); } };
  function sit() {
    sits = true;
    from.copy(camera.position);
    turn.copy(camera.quaternion);
    body.set(seat[0], 0, seat[1]);
    belt.empty();
    for (const k in keys) keys[k] = false;
    laptop.show(who);
  }
  function stand() {
    sits = false;
    from.set(seat[0], bodycam ? 1.5 : 1.65, seat[1]);
    turn.setFromEuler(standing);
  }
  laptop.attach(screen);
  return {
    sit,
    get busy() { return sits || lean > 0; },
    get lean() { return lean; },
    begin() { sit(); lean = 1; },
    // Every frame, after the camera has been placed as if the officer were standing.
    update(dt) {
      if (!sits && !lean) return;
      lean = Math.max(0, Math.min(1, lean + (sits ? dt : -dt) / 0.75));
      const k = lean * lean * (3 - 2 * lean);
      lens.uniforms.reading.value = k;
      if (!sits && !lean) { camera.rotation.copy(standing); return; }
      screen.getWorldQuaternion(straight);
      screen.getWorldPosition(near).add(way.set(0, 0, 0.268).applyQuaternion(straight));
      camera.position.lerpVectors(from, near, k);
      camera.quaternion.slerpQuaternions(turn, straight, k);
      camera.fov += (46 - camera.fov) * k;
      camera.updateProjectionMatrix();
    }
  };
})();
laptop.apply();
if (START === 'desk') desk.begin();
if (START === 'road') home.arriveAt('road');
