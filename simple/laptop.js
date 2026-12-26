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
  const TABS = [CHAPTER.old ? 'CASE' : 'CALL', 'MAP', 'SETTINGS', 'KEYS'];
  let tab = 0, row = 0, target = CHAPTER.goal, sure = false, host = null, signed = false, printed = '';
  let zones = [], under = -1;
  const cursor = { x: W * 0.62, y: H * 0.5 }, screens = [];
  const KEYS = [['W A S D', 'walk'], ['Shift / Alt', 'walk slowly / run'], ['Mouse', 'look around'], ['E', 'open, use, knock, talk'], ['N', 'notebook'], ['T', 'answer the radio'], ['V', 'body camera or plain view'], ['Esc', 'let go of the mouse'],
    ['1', 'pistol: draw, put away'], ['2', 'flashlight: take, put away'], ['F', 'light on, off'], ['Q', 'pistol ready, pistol down'], ['Right mouse', 'aim'], ['Left mouse', 'fire'], ['R', 'reload']];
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

  function drawRows(rows, y) {
    for (const [a, b] of rows) {
      write(a, 36, y, 17, '#8fb8f0', 600);
      y = lines(b, 176, y, 360, 21, '#dfe7ee', 27) + 14;
    }
    return y;
  }
  const SHADE = { 'AVAILABLE': '#6fce8a', 'ASSIGNED': '#ffd45e', 'EN ROUTE': '#ffd45e', 'ON SCENE': '#6fa8ff' };
  function drawCall() {                                      // what dispatch has for the officer
    const { call, status } = story;
    fill('#121c28', 16, 118, 540, 456);
    write(call ? 'ACTIVE CALL' : 'NO ACTIVE CALL', 36, 152, 19, '#8fb8f0', 600);
    write(call ? call.title : status, 36, 196, 34, call ? '#fff' : SHADE[status], 600);
    let y = drawRows(call ? [['LOCATION', call.location + ', ' + status.toLowerCase()]]
      : [['OFFICER', `${OFFICER.name}, ${OFFICER.badge}`], ['RANK', OFFICER.rank], ['UNIT', OFFICER.unit], ['ASSIGNMENT', OFFICER.duty], ['DEPARTMENT', OFFICER.house]], 246);
    fill('#22344a', 36, y - 12, 500, 2);
    if (!call) lines('On patrol. Dispatch will call you on the radio.', 36, y + 26, 500, 23, '#fff', 30);
    else {
      y = lines(call.text, 36, y + 20, 500, 20, '#dfe7ee', 26, 3) + 14;
      write('TASKS', 36, y, 19, '#8fb8f0', 600);
      const all = story.tasks, open = all.filter(t => !t.done), room = Math.floor((562 - y) / 31), past = all.filter(t => t.done).slice(-Math.max(0, room - open.length) || all.length);
      for (const t of [...open, ...past].slice(0, room)) {              // what is still to do first, then what was done last
        y += 31;
        g.strokeStyle = t.done ? '#4c6f5a' : '#ffd45e'; g.lineWidth = 2; g.strokeRect(37, y - 15, 16, 16);
        if (t.done) { g.strokeStyle = '#6fce8a'; g.beginPath(); g.moveTo(40, y - 8); g.lineTo(44, y - 3); g.lineTo(51, y - 14); g.stroke(); }
        write(t.text, 66, y, 21, t.done ? '#7f95a8' : '#fff', t.done ? 400 : 600, 'left', 470);
      }
    }
    drawNotes();
  }
  function drawCase() {
    const been = car.been;
    fill('#121c28', 16, 118, 540, 456);
    write('INCIDENT 0417', 36, 158, 30, '#fff', 600);
    write('OPEN', 536, 158, 24, '#ffd45e', 600, 'right');
    write('212 Alder Street, apartment 4C', 36, 190, 21, '#a9b8c6');
    const y = drawRows([['CALL', '03:02, from R. Kessler in 4A'], ['REPORTED', 'Shouting, a scream, then something heavy fell'], ['LIVES THERE', 'Megan Doyle, 33. Her son Noah, 7'], ['OFFICER', `${OFFICER.name}, ${OFFICER.badge}`]], 236);
    fill('#22344a', 36, y - 12, 500, 2);
    lines(been ? 'Megan and Noah are missing. Find out what happened to them.' : 'Nobody has been there yet. Go and knock.', 36, y + 28, 500, 23, '#fff', 30);
    drawNotes();
  }
  function drawNotes() {                                     // the right half of the first page
    const notes = talk.notes;
    write('LATEST NOTES', 580, 144, 19, '#8fb8f0', 600);
    write(notes.length ? `${notes.length} in the notebook, N` : '', W - 18, 144, 18, '#7f95a8', 400, 'right');
    let y = 178;
    for (const n of notes.slice(-5).reverse()) {
      if (y > 490) break;
      write(n.who || n.place || '', 580, y, 17, '#7f95a8');
      y = lines(n.text, 580, y + 24, 424, 20, '#dfe7ee', 25, 2) + 12;
    }
    if (!notes.length) lines('Nothing yet. What you see and hear is written down here.', 580, y, 420, 20, '#7f95a8', 26);
    button(sure ? 'ALL NOTES WILL BE LOST. SURE?' : CHAPTER.old ? 'START A NEW CASE' : 'START OVER', 580, 530, 426, restart, row === 1);
    button('WHERE TO GO', 580, 584, 426, () => open(1), row === 0);
  }

  function drawMap() {
    const { PLACES, at, to, from, spot } = car, list = car.listed(), mx = 16, my = 118, mw = 540, mh = 456, goal = to || target;
    // The county, from its western edge to the motel. All of it comes from county.js.
    const X0 = 225, Y0 = 62, scale = mw / 1050, P = p => [mx + (p[0] - X0) * scale, my + (p[1] - Y0) * scale];
    const trace = points => { g.beginPath(); points.forEach((p, i) => i ? g.lineTo(...P(p)) : g.moveTo(...P(p))); g.stroke(); };
    g.save();
    g.beginPath();
    g.rect(mx, my, mw, mh);
    g.clip();
    fill('#10181f', mx, my, mw, mh);
    if (COUNTY.picture.naturalWidth) g.drawImage(COUNTY.picture, ...P([0, 0]), 1600 * scale, 1000 * scale);
    g.lineJoin = g.lineCap = 'round';
    for (const r of COUNTY.roads) { g.strokeStyle = r.kind === 'city' ? 'rgba(130,155,180,.5)' : 'rgba(130,155,180,.38)'; g.lineWidth = r.name ? 4 : 2.5; trace(r.points); }
    for (const r of COUNTY.roads) if (r.name) write(r.name, ...P(r.label), 14, '#8fa5b8');
    if (goal !== at && !car.locked(goal)) { g.strokeStyle = '#4f93ff'; g.lineWidth = 6; trace(COUNTY.way(to ? from : at, goal).points); }
    for (const k of list) {
      const [x, y] = P(COUNTY.places[k]), on = k === goal, off = car.locked(k) && k !== at, side = x > 400;
      g.beginPath(); g.arc(x, y, on ? 12 : 9, 0, 7); g.fillStyle = off ? '#5d6b78' : on ? '#4f93ff' : '#c8d3dc'; g.fill();
      write(PLACES[k].name, x + (side ? -18 : 18), y + 6, 18, off ? '#8294a5' : on ? '#fff' : '#c8d3dc', 600, side ? 'right' : 'left');
      if (!to) zone(x - 24, y - 24, 48, 48, () => pick(k));
    }
    // The other units, each where it is at this minute, and the way of those that drive
    const TINT = { 'EN ROUTE': '#ffd45e', 'SEARCHING': '#c79bff', 'ON SCENE': '#6fa8ff', 'AVAILABLE': '#6fce8a', 'NO CONTACT': '#ff6a5a' };
    for (const u of units.list) {
      if (u.own || !u.spot) continue;
      const [ux, uy] = P(u.spot), tint = TINT[u.status] || '#a9b8c6', beside = Math.hypot(u.spot[0] - spot[0], u.spot[1] - spot[1]) < 12;
      if (u.to) { g.strokeStyle = tint; g.globalAlpha = 0.45; g.lineWidth = 2.5; g.setLineDash([3, 7]); trace([u.spot, ...u.way.points.filter(p => p[2] > u.gone)]); g.setLineDash([]); g.globalAlpha = 1; }
      const px = ux + (beside ? 18 : 0), py = uy + (beside ? 14 : 0);
      fill('rgba(8,14,21,.85)', px - 15, py - 11, 30, 22); g.strokeStyle = tint; g.lineWidth = 2; g.strokeRect(px - 15, py - 11, 30, 22);
      write(u.call, px, py + 6, 17, tint, 600, 'center');
    }
    const [cx, cy] = P(spot);
    g.beginPath(); g.moveTo(cx, cy - 14); g.lineTo(cx + 10, cy - 30); g.lineTo(cx - 10, cy - 30); g.closePath(); g.fillStyle = '#ffd45e'; g.fill();
    write(units.list.length ? OFFICER.unit : 'CAR', cx, cy - 36, 16, '#ffd45e', 600, 'center');
    g.restore();

    const x = 580, w = W - x - 18, tall = 62;
    list.forEach((k, i) => {
      const p = PLACES[k], y = 118 + i * (tall + 6), on = k === goal, hot = !to && zone(x, y, w, tall, () => pick(k));
      fill(on ? '#1d3f6b' : hot ? '#1a2c40' : '#121c28', x, y, w, tall);
      if (on) fill('#4f93ff', x, y, 6, tall);
      write(p.name, x + 20, y + 28, 24, '#fff', 600);
      write(p.address, x + 20, y + 52, 18, '#a9b8c6');
      write(k === at && !to ? 'HERE' : COUNTY.minutes(to ? from : at, k) + ' min', x + w - 14, y + 52, 19, '#ffd45e', 600, 'right');
    });
    const shut = goal !== at && !to && car.locked(goal);
    lines(shut ? story.may.why : PLACES[goal].why(), x, 118 + list.length * (tall + 6) + 24, w, 20, '#dfe7ee', 26, units.list.length ? units.list.length > 6 ? 2 : 3 : 4);
    const others = units.list.filter(u => !u.own), tall4 = others.length > 5 ? 30 : 36, top = 574 - others.length * tall4;
    if (others.length) write('OTHER UNITS', x, top - 12, 17, '#8fb8f0', 600);
    others.forEach((u, i) => {                               // call sign, officer, what they do, when they arrive
      const y = top + i * tall4, tint = TINT[u.status] || '#a9b8c6';
      fill('#121c28', x, y, w, tall4 - 4); fill(tint, x, y, 4, tall4 - 4);
      write(u.call, x + 16, y + tall4 / 2 + 4, 19, '#fff', 600); write(u.officer, x + 50, y + tall4 / 2 + 4, 18, '#dfe7ee');
      write(u.status + (u.to ? `  ${car.PLACES[u.to] ? car.PLACES[u.to].name + ', ' : ''}${Math.max(1, Math.ceil(u.left / 60))} min` : ''), x + w - 12, y + tall4 / 2 + 4, 16, tint, 600, 'right');
    });
    if (host && host.name === 'desk') button('GO OUT TO THE CAR', x, 584, w, () => host.go());
    else button(to ? 'ON THE WAY' : target === at ? 'YOU ARE HERE' : shut ? 'NOT NOW' : 'DRIVE THERE', x, 584, w, () => host.go(target), !to && target !== at && !shut);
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
      const x = i < 8 ? 16 : 520, y = 118 + i % 8 * 56;
      fill('#121c28', x, y, 486, 49);
      write(k, x + 20, y + 33, 24, '#8fb8f0', 600);
      write(what, x + 170, y + 33, 23, '#dfe7ee', 400, 'left', 306);
    });
  }

  function drawSign(ready) {                                 // before the first click
    fill('#0b121b', 0, 0, W, H);
    fill('#17304f', 0, 0, W, 8);
    write(GAME.title, W / 2, 158, 128, '#fff', 700, 'center');
    write(GAME.subtitle, W / 2, 212, 44, '#fff', 600, 'center');
    write(CHAPTER.title.join('  ·  '), W / 2, 268, 26, '#8fb8f0', 600, 'center');
    fill('#121c28', 292, 330, 440, 78);
    write(OFFICER.tag, 318, 380, 30, '#fff', 600);
    write(OFFICER.badge, 706, 380, 28, '#4f93ff', 600, 'right');
    fill(ready ? '#24548f' : '#1a2836', 292, 424, 440, 62);
    write(ready ? 'CLICK TO SIGN IN' : 'STARTING…', W / 2, 465, 28, '#fff', 600, 'center');
  }

  // Draws the page again if anything on it has changed.
  function draw(when) {
    const ready = warmed, list = car.listed();
    const state = [COUNTY.picture.naturalWidth, story.status, story.may.why, signed, ready, when, tab, row, target, sure, under, host && host.name, talk.notes.length, JSON.stringify(story.tasks), list, car.at, car.to, car.been, units.key, car.spot.map(v => v.toFixed(3)), ROWS.map(value)].join('|');
    if (state === printed) return;
    printed = state;
    zones = [];
    if (!signed) drawSign(ready);
    else {
      fill('#0b121b', 0, 0, W, H);
      fill('#17304f', 0, 0, W, 50);
      write('UNIT ' + OFFICER.unit, 22, 34, 25, '#fff', 600);
      write(OFFICER.tag, 130, 34, 21, '#a9c4e6');
      if (!CHAPTER.old) write(story.status, W / 2, 34, 23, SHADE[story.status], 600, 'center');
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
      [CHAPTER.old ? drawCase : drawCall, drawMap, drawSettings, drawKeys][tab]();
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
    detach(screen) { screen.material.map = null; screens.splice(screens.findIndex(s => s[0] === screen), 1); },
    // who: { name, screen, leave: words on the way out, close(), go(place) }
    show(who, n = tab) {
      if (n !== tab) open(n);
      host = who;
      pace.read(true);
    },
    hide() { host = null; under = -1; sure = false; pace.read(false); },
    pick(k) { target = k; },
    home() { if (!host) open(0); },                          // the first page, unless somebody is reading another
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
  const T = THREE;
  let sits = false, lean = 0;
  const from = new T.Vector3(), turn = new T.Quaternion(), near = new T.Vector3(), straight = new T.Quaternion(), way = new T.Vector3();
  const standing = new T.Euler(-0.12, Math.PI, 0, 'YXZ');
  const who = { name: 'desk', get screen() { return home.desk && home.desk.screen; }, leave: 'STAND UP', close: stand, go() { laptop.hide(); stand(); } };
  function sit() {
    const { seat } = home.desk;
    sits = true;
    from.copy(camera.position);
    turn.copy(camera.quaternion);
    body.set(seat[0], 0, seat[1]);
    belt.empty();
    for (const k in keys) keys[k] = false;
    laptop.show(who);
  }
  function stand() {
    const { seat } = home.desk;
    sits = false;
    from.set(seat[0], bodycam ? 1.5 : 1.65, seat[1]);
    turn.setFromEuler(standing);
  }
  return {
    sit,
    get busy() { return sits || lean > 0; },
    get lean() { return lean; },
    begin() { sit(); lean = 1; },
    // Every frame, after the camera has been placed as if the officer were standing.
    update(dt) {
      if (!sits && !lean) return;
      if (!home.desk) { sits = false; lean = 0; return; }
      const { screen } = home.desk;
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

