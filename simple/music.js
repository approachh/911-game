// Music: four songs from music/, each with its own moment, and silence in between.
//   opening: from the first click until the flat.  flat: inside 4C, once through, then a long quiet.
//   notebook: while it is open.  lie: a neighbour has just been caught lying.
// Played as plain files, not through sounds.js: the camera's microphone does not hear music.
const music = (() => {
  // volume: 0 to 1.  fadeIn, fadeOut: seconds; tail: how long the end of a part fades.  parts: from and to in seconds; one is played each time, in turn.
  const TRACKS = {
    opening: { volume: 0.2, fadeIn: 1.5, fadeOut: 5, tail: 15, parts: [[0, CHAPTER.old ? 119 : 25]] },       // in the chapter it is gone before the radio calls
    flat: { volume: 0.5, fadeIn: 4, fadeOut: 4, parts: [[0, 179]] },
    notebook: { volume: 0.18, fadeIn: 1.5, fadeOut: 1.5, parts: [[0, 88]] },
    lie: { volume: 0.35, fadeIn: 0.6, fadeOut: 3, parts: [[20, 67], [74, 118]] }
  };
  const QUIET = [60, 130];                                   // seconds of silence in the flat before its song comes back
  const UNDER_TALK = 0.35, AFTER_SHOT = 9;                    // share of volume under a conversation; seconds of silence after a shot

  for (const name in TRACKS) {
    const t = TRACKS[name];
    Object.assign(t, { audio: new Audio(`music/${name}.mp3`), level: 0, part: 0, done: true });
    t.audio.preload = 'auto';
  }
  function start(t) {                                        // from the top of its next part
    const [from] = t.parts[t.part % t.parts.length];
    t.end = t.parts[t.part++ % t.parts.length][1];
    t.audio.currentTime = from;
    t.level = 0;
    t.done = false;
  }

  let loud = 1, begun = false, shots = 0, lies = 0, silent = 0, rest = 2, under = 1, now = '';
  document.addEventListener('visibilitychange', () => { if (document.hidden) for (const name in TRACKS) TRACKS[name].audio.pause(); });

  // Which song belongs to this moment.
  function choose(s, dt) {
    const { opening, flat, notebook, lie } = TRACKS, inside = !['landing', 'car', 'yard', 'office', 'street', 'bar', 'hall4', 'office4'].includes(s.place);
    if (s.place === 'road' || s.place === 'field') return '';                       // only the night there
    if (!begun) { begun = true; start(opening); }
    if (inside) opening.left = true;                         // it does not come back
    if (s.lies > lies) start(lie);
    lies = s.lies;
    if (s.shots > shots) silent = AFTER_SHOT;
    shots = s.shots;
    if (silent > 0) { silent -= dt; return ''; }
    if (!lie.done) return 'lie';
    if (s.reading) { if (notebook.done) start(notebook); return 'notebook'; }
    if (!opening.done && !opening.left) return 'opening';
    if (!inside) return '';
    if (flat.done && (rest -= dt) <= 0) {
      start(flat);
      rest = QUIET[0] + Math.random() * (QUIET[1] - QUIET[0]);
    }
    return flat.done ? '' : 'flat';
  }

  return {
    get now() { return now; },
    tracks: TRACKS,
    set volume(v) { loud = v; },                             // 1 is normal, from the laptop's settings
    update(dt, s) {                                          // s: { place, talking, reading, lies, shots }
      now = choose(s, dt);
      under += ((s.talking ? UNDER_TALK : 1) - under) * Math.min(1, dt * 2);
      for (const name in TRACKS) {
        const t = TRACKS[name], a = t.audio, wanted = name === now;
        const slow = wanted ? t.fadeIn : silent > 0 ? 0.25 : t.fadeOut;            // a shot cuts it off
        t.level = Math.max(0, Math.min(1, t.level + (wanted ? dt : -dt) / slow));
        const left = t.done ? 0 : t.end - a.currentTime;
        if (left <= 0 || a.ended) { t.done = true; t.level = 0; }
        a.volume = Math.min(1, loud * t.volume * t.level * under * Math.max(0, Math.min(1, left / (t.tail || 3))));
        if (t.level > 0 && a.paused && !a.error) a.play().catch(() => {});
        else if (t.level === 0 && !a.paused) a.pause();
      }
    }
  };
})();
