// All sound. Files named name_1, name_2... are variants of "name"; one is picked at random.
function createSound(ctx) {
  const buffers = {};
  const ready = assets.script('sounds-data.js').then(() => Promise.all(Object.entries(SOUND_DATA).map(async ([name, text]) => {
    SOUND_DATA[name] = '';                                   // unpacked now: the text is not needed twice
    const bytes = Uint8Array.from(atob(text), c => c.charCodeAt(0));
    buffers[name] = await ctx.decodeAudioData(bytes.buffer);
  })));

  // Everything is heard through the camera's small microphone; without the bodycam it is clean.
  const bus = ctx.createGain(), low = ctx.createBiquadFilter(), high = ctx.createBiquadFilter();
  const squeeze = ctx.createDynamicsCompressor(), master = ctx.createGain();
  low.type = 'highpass';
  high.type = 'lowpass';
  squeeze.threshold.value = -22;
  squeeze.ratio.value = 5;
  bus.connect(low).connect(high).connect(squeeze).connect(master).connect(ctx.destination);
  function microphone(on) {
    low.frequency.setTargetAtTime(on ? 130 : 20, ctx.currentTime, 0.05);
    high.frequency.setTargetAtTime(on ? 7000 : 19000, ctx.currentTime, 0.05);
  }
  microphone(true);

  // Echo of a small bare room.
  const echo = ctx.createConvolver(), wet = ctx.createGain();
  const tail = ctx.createBuffer(2, ctx.sampleRate * 0.55, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = tail.getChannelData(c);
    let soft = 0;
    for (let i = 0; i < d.length; i++) {
      soft += (Math.random() * 2 - 1 - soft) * 0.45;
      d[i] = soft * Math.exp(-i / ctx.sampleRate * 11);
    }
  }
  echo.buffer = tail;
  wet.gain.value = 0.3;
  echo.connect(wet).connect(bus);

  const last = {};
  function play(name, { volume = 1, rate = 1, spread = 0.05, delay = 0, room = true } = {}) {
    const options = Object.keys(buffers).filter(k => k === name || k.replace(/_\d+$/, '') === name);
    const fresh = options.filter(k => options.length < 2 || k !== last[name]);
    if (!fresh.length) return;
    const pick = last[name] = fresh[Math.floor(Math.random() * fresh.length)];
    const source = ctx.createBufferSource(), gain = ctx.createGain();
    source.buffer = buffers[pick];
    source.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * spread);
    gain.gain.value = volume * (0.9 + Math.random() * 0.2);
    source.connect(gain).connect(bus);
    if (room) gain.connect(echo);
    source.start(ctx.currentTime + delay);
    return source.buffer.duration;
  }

  // A shot overloads the little microphone: everything else drops away and creeps back.
  const quiet = ctx.createGain();
  bus.disconnect();
  bus.connect(quiet).connect(low);
  // The shot: a finished recording with its own echo, so it goes straight out, past the microphone filter.
  const SHOT_VOLUME = 0.9;
  function shot() {
    const names = Object.keys(buffers).filter(k => /^shot_/.test(k) && k !== last.shot);
    const pick = last.shot = names[Math.floor(Math.random() * names.length)], t = ctx.currentTime;
    const source = ctx.createBufferSource(), gain = ctx.createGain();
    source.buffer = buffers[pick];
    source.playbackRate.value = 0.98 + Math.random() * 0.04;
    gain.gain.value = SHOT_VOLUME;
    source.connect(gain).connect(master);
    source.start(t);
    // It overloads the camera: everything else drops away and creeps back.
    quiet.gain.cancelScheduledValues(t);
    quiet.gain.setValueAtTime(0.12, t);
    quiet.gain.setValueAtTime(0.12, t + 0.35);
    quiet.gain.linearRampToValueAtTime(1, t + 1.8);
  }

  function ding() {
    for (const [delay, f, v] of [[0, 880, 0.13], [0.28, 660, 0.12]]) for (const [k, part] of [[1, 1], [2.76, 0.25]]) {
      const t = ctx.currentTime + delay, note = ctx.createOscillator(), gain = ctx.createGain();
      note.frequency.value = f * k;
      gain.gain.setValueAtTime(v * part, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.2 / k);
      note.connect(gain).connect(bus);
      gain.connect(echo);
      note.start(t);
      note.stop(t + 1.2 / k);
    }
  }

  // Something heavy and soft hits the floor.
  function thud(volume) {
    const t = ctx.currentTime, low1 = ctx.createOscillator(), gain = ctx.createGain();
    low1.frequency.setValueAtTime(120, t);
    low1.frequency.exponentialRampToValueAtTime(48, t + 0.12);
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    low1.connect(gain).connect(low);
    low1.start(t);
    low1.stop(t + 0.3);
    play('step', { volume, rate: 0.6 });
  }

  // Knuckles on a wooden door.
  function knock() {
    for (const [delay, v] of [[0, 0.8], [0.17, 1], [0.36, 0.85]]) {
      const t = ctx.currentTime + delay, tone = ctx.createOscillator(), gain = ctx.createGain();
      tone.frequency.setValueAtTime(230, t);
      tone.frequency.exponentialRampToValueAtTime(105, t + 0.05);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.5 * v, t + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      tone.connect(gain).connect(bus);
      gain.connect(echo);
      tone.start(t);
      tone.stop(t + 0.13);
      play('grip_1', { volume: 0.25 * v, rate: 1.9, delay });
    }
  }

  function beep(times) {
    for (let i = 0; i < times; i++) {
      const tone = ctx.createOscillator(), gain = ctx.createGain(), t = ctx.currentTime + 0.05 + i * 0.19;
      tone.frequency.value = 2300;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.09, t + 0.005);
      gain.gain.setValueAtTime(0.09, t + 0.09);
      gain.gain.linearRampToValueAtTime(0, t + 0.1);
      tone.connect(gain).connect(bus);
      tone.start(t);
      tone.stop(t + 0.12);
    }
  }

  // Steady sounds: rain behind the wall, and the lamp's mains hum, louder close to it.
  const around = ctx.createGain();                           // rain and engine: they give way while somebody speaks on the radio
  around.connect(bus);
  let radioUntil = 0;
  const hum = ctx.createGain(), liftHum = ctx.createGain(), rainWall = ctx.createBiquadFilter(), rainGain = ctx.createGain(), engineGain = ctx.createGain();
  let engine = null, other = null;
  liftHum.gain.value = 0;
  hum.gain.value = 0;
  function startAmbience() {
    engine = ctx.createBufferSource();                       // the patrol car
    engine.buffer = buffers.car_engine;
    engine.loop = true;
    engineGain.gain.value = 0;
    engine.connect(engineGain).connect(around);
    engine.start();
    const rain = ctx.createBufferSource(), wall = rainWall, gain = rainGain;
    rain.buffer = buffers.rain;
    rain.loop = true;
    wall.type = 'lowpass';
    wall.frequency.value = 900;
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 2);
    rain.connect(wall).connect(gain).connect(around);
    rain.start();
    for (const [f, v] of [[120, 0.5], [240, 0.3], [360, 0.12], [600, 0.05]]) {
      const tone = ctx.createOscillator(), part = ctx.createGain();
      tone.frequency.value = f;
      part.gain.value = v;
      tone.connect(part).connect(hum);
      tone.start();
    }
    hum.connect(bus);
    for (const [f, v] of [[49, 0.5], [73.5, 0.35], [98.6, 0.3], [197, 0.1]]) {   // the lift's motor
      const tone = ctx.createOscillator(), part = ctx.createGain(), soft = ctx.createBiquadFilter();
      tone.type = 'sawtooth';
      tone.frequency.value = f;
      soft.type = 'lowpass';
      soft.frequency.value = 420;
      part.gain.value = v;
      tone.connect(soft).connect(part).connect(liftHum);
      tone.start();
    }
    liftHum.connect(bus);
  }

  // ---- The noises of an old house at night, and water dripping in the bathroom.
  const HOUSE = { volume: 1, drip: 0.1, pause: [9, 32] };  // pause: seconds between noises
  let drip = null;
  function startDrip() {
    const source = ctx.createBufferSource();
    drip = ctx.createGain();
    drip.gain.value = 0;
    source.buffer = buffers.drip;
    source.loop = true;
    source.connect(drip).connect(bus);
    source.start();
  }
  // A sound from another room: dull, from one side.
  function far(name, { volume, rate = 1, delay = 0, cut = 900, side = Math.random() * 1.6 - 0.8 }) {
    const options = Object.keys(buffers).filter(k => k.replace(/_\d+$/, '') === name);
    const source = ctx.createBufferSource(), wall = ctx.createBiquadFilter(), gain = ctx.createGain(), pan = ctx.createStereoPanner();
    source.buffer = buffers[options[Math.floor(Math.random() * options.length)]];
    source.playbackRate.value = rate * (0.94 + Math.random() * 0.12);
    wall.type = 'lowpass';
    wall.frequency.value = cut;
    pan.pan.value = side;
    gain.gain.value = volume * HOUSE.volume;
    source.connect(wall).connect(gain).connect(pan).connect(bus);
    pan.connect(echo);
    source.start(ctx.currentTime + delay);
  }
  let nextNoise = 12, lastNoise = '';
  function moveHouse(now) {
    const inside = !['landing', 'car', 'yard', 'street', 'road', 'field'].includes(now.place);
    const near = now.place === 'bath' ? 1 : inside && now.doors.bathroom ? 0.7 / (1 + now.bathDistance) : 0;     // not through a shut door
    if (drip) drip.gain.setTargetAtTime(HOUSE.drip * near, ctx.currentTime, 0.2);
    nextNoise -= now.dt;
    if (nextNoise > 0 || now.lift || now.place === 'car') return;
    nextNoise = HOUSE.pause[0] + Math.random() * (HOUSE.pause[1] - HOUSE.pause[0]);
    if (now.talking) return;
    const outside = now.place === 'yard' || now.place === 'street' || now.place === 'road' || now.place === 'field';
    const kinds = outside ? ['thunder', 'quiet'] : ['creak', 'creak', 'thunder', 'above', ...(inside ? ['knock'] : [])].filter(k => k !== lastNoise);
    const kind = lastNoise = kinds[Math.floor(Math.random() * kinds.length)];
    if (kind === 'quiet') return;
    if (kind === 'creak') far('creak', { volume: 0.5, rate: 0.62, cut: 1500 });
    else if (kind === 'knock') far('grip', { volume: 0.55, rate: 0.55, cut: 700 });
    else if (kind === 'above') {                           // somebody walks about upstairs
      const steps = 3 + Math.floor(Math.random() * 4), side = Math.random() * 1.2 - 0.6;
      for (let i = 0; i < steps; i++) far('step', { volume: 0.6, rate: 0.62, delay: i * 0.62 + Math.random() * 0.06, cut: 380, side: side + i * 0.08 });
    } else {
      home.lightning();
      far('thunder', { volume: 0.5, delay: 1.2 + Math.random() * 2.5, cut: 500 + Math.random() * 900, side: Math.random() - 0.5 });
    }
  }

  // Steps out of doors: how loud each ground is (home.surface). Six recordings of each, step_asphalt_1 and so on; indoors it is step_1 to step_6.
  const STEPS = { asphalt: 0.6, gravel: 0.7, grass: 0.75 };

  // Watches the game and plays whatever has just changed.
  let before = null, foot = 0;
  // The radio on the shoulder: mostly long conversations (talk_*), now and then one short call (radio_*).
  // pause: seconds of silence in between, never the same twice; talks: share of long ones.
  const RADIO = { volume: 0.55, pause: [3, 22], talks: 0.8 };
  let nextCall = 3 + Math.random() * 5;
  function update(now) {
    if (!before) before = { ...now, place: '' };
    const changed = key => now[key] !== before[key];
    if (changed('lit')) play('switch_on', { volume: 0.4, rate: now.lit ? 1.7 : 1.5 });
    if (changed('lamp')) play(now.lamp ? 'switch_on' : 'switch_off', { volume: 0.8 });
    if (changed('bodycam')) {
      microphone(now.bodycam);
      beep(now.bodycam ? 2 : 1);
    }
    if (changed('item')) {
      let delay = 0.05;
      if (before.item === 'pistol') {                      // pushed into a hard holster
        play('grip_1', { volume: 0.22, rate: 0.75, delay });
        delay += 0.25;
      }
      if (now.item === 'pistol') {                         // holster lock released, pistol gripped
        play('metal_3', { volume: 0.5, rate: 1.05, delay: delay + 0.15 });
        play('grip_1', { volume: 0.4, rate: 1.15, delay: delay + 0.35 });
      } else if (now.item && now.lit) play('switch_on', { volume: 0.4, rate: 1.7, delay });   // flashlight button
    } else if (changed('aiming') || changed('lowReady')) {
      play('metal', { volume: now.aiming ? 0.2 : 0.14, delay: 0.08 });
    }
    // One foot lands each time the camera is at the bottom of its bounce.
    const step = Math.floor(now.walk / (Math.PI * 2));
    if (step !== foot && now.speed > 0.2) {
      const effort = Math.min(1, now.speed / 3.4);
      const under = STEPS[now.surface], left = step % 2;       // the two boots do not sound quite the same
      if (under) play('step_' + now.surface, { volume: (0.22 + effort * 0.6) * under * (left ? 1 : 0.9), rate: (0.94 + effort * 0.08) * (left ? 1 : 0.97), spread: 0.09, room: false });
      else play('step', { volume: 0.22 + effort * 0.6, rate: 0.92 + effort * 0.1, spread: 0.06 });
    }
    foot = step;
    moveHouse(now);
    nextCall -= now.dt;
    if (now.quiet) nextCall = Math.max(nextCall, 6);           // dispatch is talking to the officer: no chatter in between
    if (nextCall <= 0) {
      const kind = Math.random() < RADIO.talks ? 'talk' : 'radio', [least, most] = RADIO.pause;
      const length = play(kind, { volume: RADIO.volume, spread: 0, room: false }) || 0;
      radioUntil = ctx.currentTime + length;
      nextCall = length + least + Math.random() * (most - least);
    }
    liftHum.gain.setTargetAtTime(now.lift ? 0.2 : 0, ctx.currentTime, now.lift ? 0.25 : 0.12);
    const inCar = now.place === 'car';
    around.gain.setTargetAtTime(now.quiet || ctx.currentTime < radioUntil ? 0.4 : 1, ctx.currentTime, 0.35);
    if (engine && changed('place')) {                          // rain drums on the roof of the car
      rainWall.frequency.setTargetAtTime(inCar ? 2600 : now.place === 'field' ? 420 : /yard|street|road/.test(now.place) ? 5200 : 900, ctx.currentTime, 0.2);
      rainGain.gain.cancelScheduledValues(ctx.currentTime);
      rainGain.gain.setTargetAtTime(inCar ? (home.place && home.place.dry ? 0.06 : 0.42) : now.place === 'field' ? 0.13 : /yard|street|road/.test(now.place) ? 0.45 : 0.3, ctx.currentTime, 0.2);
    }
    if (engine) {
      engineGain.gain.setTargetAtTime(inCar ? 0.1 + 0.2 * now.drive : 0, ctx.currentTime, 0.25);
      engine.playbackRate.setTargetAtTime(0.7 + 0.5 * (now.drive || 0), ctx.currentTime, 0.3);
    }
    hum.gain.setTargetAtTime(now.lamp ? 0.016 / Math.max(0.6, now.lampDistance) : 0, ctx.currentTime, 0.05);
    before = { ...now };
  }

  let loud = 1;
  return {
    has: name => name in buffers,
    get radio() { return ctx.currentTime < radioUntil; },
    ready, play, beep, shot, thud, knock, ding, startAmbience, startDrip, update,
    // Another car that comes and stands: how loud it is here, and how fast its engine turns.
    passing(level, rate) {
      if (!other && !buffers.car_engine) return;
      if (!other) { other = { source: ctx.createBufferSource(), gain: ctx.createGain() }; other.source.buffer = buffers.car_engine; other.source.loop = true; other.gain.gain.value = 0; other.source.connect(other.gain).connect(around); other.source.start(); }
      const now = ctx.currentTime, g = other.gain.gain;
      g.cancelScheduledValues(now); g.setTargetAtTime(level, now, 0.15); g.setTargetAtTime(0, now + 0.6, 0.3);      // asked for in every frame: silent by itself when the place is left
      other.source.playbackRate.setTargetAtTime(rate, ctx.currentTime, 0.2);
    },
    volume(v) {                                              // 0 to 1, from the laptop's settings
      loud = v;
      master.gain.setTargetAtTime(loud * loud, ctx.currentTime, 0.03);
    }
  };
}

// Browsers allow sound only after a click, so it starts with the first one.
let sound = null;
addEventListener('mousedown', () => {
  if (sound) return;
  const ctx = new AudioContext(), made = createSound(ctx);
  sound = { update() {} };
  made.ready.then(() => {
    sound = made;
    laptop.apply();
    made.beep(2);
    made.startAmbience();
    made.startDrip();
  });
});
