// The way from one place to another: Vesper County from above at night, and the unit moving along its roads. No street is driven
// through; meanwhile the place itself is fetched and built, so that the officer looks at it through the windscreen on arrival.
// The county and its roads: county.js. When a drive begins and what follows it: car.js.
const travel = (() => {
  const page = Object.assign(document.createElement('canvas'), { id: 'travel' }), g = page.getContext('2d', { alpha: false });
  document.body.append(page);
  const FONT = 'Bahnschrift, "Roboto Condensed", "Arial Narrow", Arial, sans-serif';
  const LEAST = 11, MOST = 16, HOLD = 1.6, REST = 1.8;       // seconds: the shortest and longest ride; standing before and after it
  const soft = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }, mix = (a, b, k) => a + (b - a) * k;
  let ride = null;

  function draw(when) {
    const w = innerWidth, h = innerHeight, { way, from, to, t, long, name } = ride;
    if (page.width !== w || page.height !== h) { page.width = w; page.height = h; }
    const k = soft((t - HOLD) / long), [x, y] = COUNTY.at(way, k * way.time), done = t > HOLD + long;
    // The eye: near the unit, then far enough up to see where it goes, then down to the end.
    const wide = Math.min(w * 0.62 / Math.max(150, Math.abs(to[0] - from[0])), h * 0.56 / Math.max(150, Math.abs(to[1] - from[1])));
    const base = Math.max(w / 1600, h / 1000), near = Math.max(base * 1.25, h / 330), far = Math.max(base * 1.08, Math.min(near, wide));
    const up = soft(t / (HOLD + long * 0.42)) * (1 - soft((t - HOLD - long * 0.62) / (long * 0.38 + REST)));
    const zoom = Math.exp(mix(Math.log(near), Math.log(far), up));
    let cx = mix(x, (from[0] + to[0]) / 2, up * 0.75), cy = mix(y, (from[1] + to[1]) / 2, up * 0.75);
    cx = Math.max(w / 2 / zoom, Math.min(1600 - w / 2 / zoom, cx));
    cy = Math.max(h / 2 / zoom, Math.min(1000 - h / 2 / zoom, cy));
    const at = (px, py) => [(px - cx) * zoom + w / 2, (py - cy) * zoom + h / 2], u = h / 1000;
    g.fillStyle = '#06090b';
    g.fillRect(0, 0, w, h);
    const [ox, oy] = at(0, 0);
    if (COUNTY.picture.naturalWidth) g.drawImage(COUNTY.picture, ox, oy, 1600 * zoom, 1000 * zoom);

    // The way ahead, faint; the way behind, lit
    const trace = (points, color, wide4) => { g.strokeStyle = color; g.lineWidth = wide4 * u; g.beginPath(); points.forEach((p, i) => i ? g.lineTo(...at(...p)) : g.moveTo(...at(...p))); g.stroke(); };
    const gone = [...way.points.filter(p => p[2] < k * way.time), [x, y]];
    g.lineJoin = g.lineCap = 'round';
    trace(way.points, 'rgba(190,210,230,.2)', 2);
    trace(gone, 'rgba(79,147,255,.16)', 11);
    trace(gone, 'rgba(120,175,255,.9)', 2.4);
    // Where it goes: a ring that closes on arrival
    const [tx, ty] = at(...to), [mx, my] = at(x, y);
    g.lineWidth = 1.6 * u;
    g.strokeStyle = 'rgba(230,236,242,.75)';
    g.beginPath(); g.arc(tx, ty, mix(15, 10, k) * u, 0, 7); g.stroke();
    // The others, each about its own business
    for (const o of units.list) {
      if (o.own || !o.spot) continue;
      const [ax, ay] = at(...o.spot), tint = o.to ? 'rgba(214,190,120,' : 'rgba(170,184,198,';
      g.fillStyle = tint + '.75)'; g.beginPath(); g.arc(ax, ay, 3 * u, 0, 7); g.fill();
      g.font = `600 ${13 * u}px ${FONT}`; g.textAlign = 'left'; g.fillStyle = tint + '.6)'; g.fillText(o.call, ax + 8 * u, ay + 14 * u);
    }
    // The unit
    const beat = (t * 0.55) % 1;
    g.strokeStyle = `rgba(120,175,255,${0.55 * (1 - beat)})`;
    g.beginPath(); g.arc(mx, my, (6 + 30 * beat) * u, 0, 7); g.stroke();
    g.fillStyle = '#eaf2ff';
    g.beginPath(); g.arc(mx, my, 4.6 * u, 0, 7); g.fill();
    const write = (text, px, py, size, color, align = 'left', weight = 400, gap = 0) => { g.font = `${weight} ${size * u}px ${FONT}`; g.textAlign = align; g.fillStyle = color; if ('letterSpacing' in g) g.letterSpacing = gap * u + 'px'; g.fillText(text, px, py); };
    g.shadowColor = 'rgba(0,0,0,.9)';
    g.shadowBlur = 8 * u;
    const left = tx < mx;                                    // the two names never lie on each other
    if (k < 0.93) write(OFFICER.unit, mx + (left ? 14 : -14) * u, my - 12 * u, 19, '#bcd6ff', left ? 'left' : 'right', 600);
    write(name.toUpperCase(), tx + (left ? -24 : 24) * u, ty + 6 * u, 18, 'rgba(230,236,242,.9)', left ? 'right' : 'left', 600, 2);
    g.shadowBlur = 0;

    // Dark towards the edges, and the few words there are
    const edge = g.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, Math.hypot(w, h) * 0.56);
    edge.addColorStop(0, 'rgba(2,4,6,0)');
    edge.addColorStop(1, 'rgba(2,4,6,.86)');
    g.fillStyle = edge;
    g.fillRect(0, 0, w, h);
    const bar = Math.round(h * 0.085), m = w * 0.045;
    g.fillStyle = '#000';
    g.fillRect(0, 0, w, bar);
    g.fillRect(0, h - bar, w, bar);
    const show = soft(t / 1.2);
    g.globalAlpha = show;
    write(when, m, h - bar - 62 * u, 62, '#eef2f5', 'left', 300);
    write(`UNIT ${OFFICER.unit}`, m, h - bar - 28 * u, 17, 'rgba(238,242,245,.7)', 'left', 600, 3);
    const after = g.measureText(`UNIT ${OFFICER.unit}`).width;
    write(done ? 'ARRIVED' : 'EN ROUTE', m + after + 18 * u, h - bar - 28 * u, 17, done ? '#dfe7ee' : '#78afff', 'left', 600, 3);
    write(COUNTY.name.toUpperCase(), w - m, h - bar - 28 * u, 15, 'rgba(238,242,245,.42)', 'right', 400, 4);
    if (ride.ready && t > HOLD + 1 && !done) write('E   SKIP', w - m, h - bar * 0.38, 14, 'rgba(238,242,245,.35)', 'right', 400, 2);
    g.globalAlpha = 1;
  }

  return {
    get on() { return !!ride; },
    get share() { return ride ? soft((ride.t - HOLD) / ride.long) : 0; },      // how much of the way lies behind, 0 to 1
    get spot() { return COUNTY.at(ride.way, this.share * ride.way.time); },
    begin(a, b, name) {
      const way = COUNTY.way(a, b);
      ride = { way, from: COUNTY.places[a], to: COUNTY.places[b], name, t: 0, long: Math.max(LEAST, Math.min(MOST, way.time)), ready: false };
      page.classList.add('on');
    },
    set ready(v) { if (ride) ride.ready = v; },              // the place has been built: the unit may set off
    get ready() { return !!ride && ride.ready; },
    skip() { if (ride && ride.ready) ride.t = Math.max(ride.t, HOLD + ride.long + REST); },
    // Every frame. Says when it is over.
    update(dt, when) {
      ride.t = ride.ready ? ride.t + dt : Math.min(ride.t + dt, HOLD * 0.75);
      draw(when);
      return ride.t >= HOLD + ride.long + REST;
    },
    end() { ride = null; page.classList.remove('on'); }
  };
})();
