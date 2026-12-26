// Runs the story of a chapter: its events, the radio, the active call. What happens and what is said is in the chapter's own file
// (chapter1.js). The rest of the game only asks: story.call, story.status, story.busy.
const GAME = { title: '911', subtitle: 'LAST SEEN ALIVE' };
const OFFICER = { name: 'Ryan Hale', tag: 'OFC. R. HALE', rank: 'Police Officer', badge: '#2291', unit: '17', duty: 'Night Patrol', house: '4th Precinct' };

// The case of Apartment 4C, as the game was before the chapters: ?chapter=4c. It has no events and all its places on the map.
const CASE_4C = { old: true, may: () => ({ leave: true }), title: ['THE CASE', 'APARTMENT 4C'], clock: [3, 7], start: 'desk', at: 'precinct', goal: '4C', calls: {}, events: [] };
const CHAPTER = (() => {
  const asked = new URLSearchParams(location.search);
  return asked.get('chapter') === '4c' || asked.has('case') || /^(flat|4C|motel|bar)$/.test(asked.get('start')) ? CASE_4C : CHAPTER1;
})();

const story = (() => {
  const box = Object.assign(document.createElement('div'), { id: 'radio' });
  document.body.append(box);
  const done = new Set(), waited = {}, heard4 = new Set();     // done: events and reports, each happens once; heard4: lines, too
  let now4 = null, saying = 0, event = null, step = 0, left = 0, spoken = null, idle = 0, call = null;
  const start = new URLSearchParams(location.search).get('start');
  if (start && CHAPTER.direct) {                             // begun in the middle: what comes before counts as done
    const then = CHAPTER.direct[start] || CHAPTER.direct.other;
    then.done.forEach(id => done.add(id));
    call = CHAPTER.calls[then.call];
    CHAPTER.clock = then.clock;
    CHAPTER.goal = call.place;
    CHAPTER.orders = then.orders;                            // where the others are by then (units.js)
  }
  const state = () => ({ inCar: car.active, at: car.active ? car.at : home.at, driving: !!car.to, done: id => done.has(id), told: id => done.has(id), seen: id => talk.known(id), found: () => Object.keys(CHAPTER.clues || {}).filter(id => talk.known(id)).length, looked: () => Object.keys(CHAPTER.clues || {}).filter(id => id.startsWith('r_') && talk.known(id)).length, met: who => talk.met(who), asked: id => talk.asked(id), unit: name => units.get(name) || {},
    // How far the officer is from his own car, and whether this unit can be seen from where he is
    fromCar: car.active ? 0 : home.parked ? Math.hypot(body.x - home.parked.x, body.z - home.parked.z) : Infinity,
    sees: name => !car.to && !!(home.place && home.place.guest === name) });

  let offer = null;                                          // what the officer could tell dispatch now, by himself
  function show(name, text, key) {
    offer = null;
    const row = document.createElement('div');
    if (name) row.append(Object.assign(document.createElement(key ? 'kbd' : 'b'), { textContent: name }));
    row.append(text);
    box.replaceChildren(row);
  }
  function speak(line) {
    show(line.who, line.text);
    const ready = sound && sound.play, long = ready && line.voice && sound.play(line.voice, { spread: 0, room: false });
    if (ready && !long) sound.play('switch_on', { volume: 0.3, rate: 1.5, room: false });          // the button of the radio
    left = (long || 1.3 + line.text.length * 0.055) + 0.5;
  }
  function begin() {                                         // the step that has come up
    let s = event.steps[step];
    idle = 0;
    if (s && s.either) s = s.either.find(l => !l.when || l.when(state()));             // what is true at this moment
    now4 = s;
    if (event.steps[step] && (!s || s.text && !s.again && !s.answer && heard4.has(s.voice || s.text))) return next();       // nothing fits, or it has been said
    if (s && s.text && !s.answer) heard4.add(s.voice || s.text);
    if (!s) { done.add(event.id); event = null; box.replaceChildren(); return; }
    if (s.answer) { left = Infinity; show('T', s.answer, true); return; }
    if (s.text) { spoken = s; return speak(s); }
    box.replaceChildren();
    left = s.pause || 0;
    if (s.order) units.order(s.order, s);
    if (s.note) talk.note(s.note.id, s.note.text, s.note.who, s.note.place);
    if (s.call) take(s.call);
  }
  function next() { step++; begin(); }
  function take(id) {
    call = CHAPTER.calls[id];
    laptop.pick(call.place);
    laptop.home();
    car.tell('New call: ' + call.title, call.location + '. It is on your laptop.', 8);
    if (sound && sound.beep) sound.beep(1);
  }

  // Listens before the laptop, the car and conversations, so that the radio can be answered from everywhere.
  addEventListener('keydown', e => {
    if (e.code === 'KeyT' && !e.repeat && !event && offer && !talk.active && !talk.reading) {
      e.stopImmediatePropagation();
      event = offer; offer = null; step = 0;
      return begin();
    }
    const s = event && event.steps[step];
    if (e.code !== 'KeyT' || e.repeat || !s || !s.answer || left !== Infinity) return;
    e.stopImmediatePropagation();
    speak(s);
  }, true);

  return {
    get call() { return call; },
    get status() { return !call ? 'AVAILABLE' : car.to === call.place ? 'EN ROUTE' : !car.to && (car.active ? car.at : home.at) === call.place ? 'ON SCENE' : 'ASSIGNED'; },
    get busy() { return !!event; },
    get tasks() { const s = state(), say = t => typeof t === 'function' ? t(s) : t; return (CHAPTER.tasks || []).filter(t => t.when(s)).map(t => ({ text: say(t.text), done: !!t.done(s) })); },      // for the laptop
    get facts() { return state(); },                         // what conversations may depend on (talk.js)
    get quiet() { const s = now4; return !!event && !(event.chatter && !(s && s.voice && sound && sound.has && sound.has(s.voice))); },      // no chance chatter now
    // What the story lets the officer do at this moment: may.leave the car, may.drive(place). The rules: `may` in the chapter.
    get may() {
      const rule = CHAPTER.may({ ...state(), call });
      return { leave: rule.leave, drive: place => !rule.places || rule.places.includes(place), why: rule.why || '' };
    },
    // Is this place on the way of the story yet? An address in `calls` appears with its call.
    say(who, text) { show(who, text); saying = 1.5 + text.length * 0.06; },      // somebody next to the officer
    knows: place => !Object.values(CHAPTER.calls).some(c => c.place === place) || !!call && call.place === place,
    update(dt) {
      box.classList.toggle('up', laptop.open || talk.speaking);               // out of the way of its buttons
      box.classList.toggle('off', talk.active);
      if (saying > 0 && (saying -= dt) <= 0 && !event) box.replaceChildren();
      if (!warmed || !laptop.signed || talk.active) return;  // nothing can be seen yet; nobody talks over a conversation
      if (event) {
        left -= dt;
        if (left === Infinity) {
          const s = event.steps[step];
          if (s.again && (idle += dt) > s.again) { idle = 0; speak(spoken); step--; }          // asked once more, then the answer is waited for again
        } else if (left <= 0) next();
        return;
      }
      const s = state();
      if (!s.at && !s.driving) return;                       // the first place is still on its way
      let best = null;
      for (const e of CHAPTER.events) {
        if (done.has(e.id)) continue;
        if (e.late && e.late(s)) { done.add(e.id); continue; }                              // its moment has passed
        if (!e.when(s)) { waited[e.id] = 0; continue; }
        waited[e.id] = (waited[e.id] || 0) + dt;
        if (waited[e.id] >= e.after && (!best || (e.first || 0) > (best.first || 0))) best = e;
      }
      if (best) { event = best; step = 0; begin(); return; }
      const can = saying > 0 ? null : (CHAPTER.reports || []).find(r => !done.has(r.id) && r.when(s)) || null;
      if (can === offer) return;
      if (can) { show('T', can.ask, true); offer = can; } else if (offer) { offer = null; box.replaceChildren(); }
    }
  };
})();
