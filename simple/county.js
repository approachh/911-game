// Vesper County, an invented place: roads, water, towns and the addresses the officer can drive to. One source for the map on the
// laptop, for the drive (travel.js) and for the picture from above, which bake_county.py paints from the same numbers.
// The county is 1600 x 1000 units, north is up. Between the two marks there is plain JSON: the script reads it.
const COUNTY = /*json*/{
  "name": "Vesper County",
  "roads": [
    { "name": "HARBOR AVE", "label": [262, 868], "kind": "city", "points": [[250, 830], [360, 800], [480, 775], [600, 770], [720, 790], [800, 760]] },
    { "name": "CANAL ST", "label": [262, 636], "kind": "city", "points": [[300, 665], [390, 650], [470, 640], [590, 645], [700, 650], [800, 640]] },
    { "name": "ALDER ST", "label": [262, 492], "kind": "city", "points": [[330, 520], [450, 505], [560, 500], [680, 505], [770, 520]] },
    { "kind": "city", "points": [[360, 800], [375, 730], [390, 650], [415, 580], [450, 505]] },
    { "kind": "city", "points": [[600, 770], [592, 700], [590, 645], [575, 570], [560, 500]] },
    { "kind": "city", "points": [[720, 790], [708, 720], [700, 650], [690, 575], [680, 505]] },
    { "name": "MILL RD", "label": [655, 428], "kind": "suburb", "points": [[560, 500], [600, 430], [670, 370], [760, 320]] },
    { "kind": "country", "points": [[760, 320], [810, 300], [860, 285]] },
    { "name": "ROUTE 9", "label": [975, 292], "kind": "country", "points": [[1610, 430], [1400, 395], [1290, 360], [1180, 340], [1080, 322], [980, 320], [920, 300], [860, 285]] },
    { "name": "ROUTE 9", "label": [955, 120], "kind": "forest", "points": [[860, 285], [868, 258], [888, 228], [905, 185], [908, 150], [928, 118], [965, 60], [1010, -10]] },
    { "kind": "country", "points": [[-10, 930], [250, 900], [520, 880], [800, 860], [1100, 780], [1400, 640], [1610, 600]] },
    { "kind": "industrial", "points": [[720, 790], [760, 830], [800, 860]] },
    { "kind": "country", "points": [[800, 640], [950, 610], [1200, 520], [1450, 520], [1610, 500]] },
    { "kind": "country", "points": [[1180, 340], [1215, 430], [1200, 520], [1130, 660], [1100, 780]] },
    { "kind": "forest", "points": [[330, 520], [240, 450], [180, 360], [120, 260], [100, 130], [60, -10]] },
    { "kind": "forest", "points": [[905, 185], [850, 150], [790, 128], [700, 60], [640, -10]] }
  ],
  "water": [
    { "wide": 24, "points": [[1610, 700], [1480, 735], [1350, 745], [1230, 710], [1120, 692], [1010, 705], [900, 698], [800, 702], [690, 714], [560, 708], [450, 728], [320, 748], [200, 805], [90, 890], [-10, 965]] },
    { "wide": 5, "points": [[230, 215], [330, 300], [400, 330], [520, 330], [600, 380], [650, 470], [800, 560], [900, 698]] }
  ],
  "lakes": [[190, 190, 78, 40], [1330, 150, 46, 24]],
  "city": [290, 480, 815, 830],
  "places": { "patrol": [600, 430], "precinct": [360, 800], "4C": [560, 500], "garage": [700, 650], "bar": [590, 645], "motel": [1180, 340], "road": [905, 185],
    "alder west": [450, 505], "alder": [560, 500], "harbor": [600, 770], "hospital": [390, 650], "mills": [720, 790], "river": [1100, 780], "county6": [1215, 430] }
}/*end*/;

// Kinds of road. pace: how fast the unit moves on the map there. A new kind is a line here; bake_county.py draws it (ROADS).
const ROAD_KINDS = { city: { pace: 38 }, suburb: { pace: 50 }, industrial: { pace: 42 }, country: { pace: 66 }, forest: { pace: 48 } };

// The quickest way between two addresses: { points: [[x, y, seconds from the start], ...], time }.
COUNTY.way = (() => {
  const near = {}, key = p => p.join();
  // Between two points of a road it bends just as it is painted (curve() in bake_county.py).
  const bend = (p, i) => {
    const a = p[i - 2] || p[0], b = p[i - 1], c = p[i], d = p[i + 1] || p[i], out = [];
    for (let k = 0; k <= 12; k++) { const t = k / 12; out.push([0, 1].map(n => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t ** 3))); }
    return out;
  };
  for (const r of COUNTY.roads) r.points.forEach((p, i) => {
    if (!i) return;
    const q = r.points[i - 1], line = bend(r.points, i), time = Math.hypot(p[0] - q[0], p[1] - q[1]) / ROAD_KINDS[r.kind].pace;
    (near[key(p)] = near[key(p)] || []).push([q, time, line.slice().reverse()]);
    (near[key(q)] = near[key(q)] || []).push([p, time, line]);
  });
  const known = {};
  COUNTY.node = p => !!near[p[0] + ',' + p[1]];              // is this point of a way a point of a road, where a car can turn?
  return (from, to) => {
    const id = from + '>' + to;
    if (known[id]) return known[id];
    const a = Array.isArray(from) ? from : COUNTY.places[from], b = COUNTY.places[to], best = { [key(a)]: [0, null, [a], 0] }, open = [a], done = new Set();
    while (open.length) {
      open.sort((p, q) => best[key(p)][0] - best[key(q)][0]);
      const p = open.shift(), k = key(p);
      if (done.has(k)) continue;
      done.add(k);
      for (const [q, time, line] of near[k] || []) {
        const t = best[k][0] + time;
        if (!best[key(q)] || t < best[key(q)][0]) { best[key(q)] = [t, k, line, time]; open.push(q); }
      }
    }
    const points = [];
    for (let k = key(b); k && best[k]; k = best[k][1]) {
      const [end, , line, time] = best[k], n = line.length - 1;
      points.unshift(...line.map((p, i) => [...p, end - time * (n ? 1 - i / n : 0)]).slice(n ? 1 : 0));
    }
    return known[id] = { points, time: points.length ? points[points.length - 1][2] : 0 };
  };
})();
// The same way on the clock of the game. The only place that says how long a drive takes: the laptop shows it, car.js lets it pass.
const MINUTES = 0.9;                                         // of the game's clock for one second of `time` above
COUNTY.clock = time => time * MINUTES;                       // seconds of a way in minutes of the clock
COUNTY.minutes = (from, to) => Math.max(1, Math.round(COUNTY.clock(COUNTY.way(from, to).time)));
COUNTY.at = ({ points }, t) => {                             // where one is after t seconds
  const i = Math.max(1, points.findIndex(p => p[2] >= t)), p = points[i - 1], q = points[i] || p;
  const k = q[2] > p[2] ? Math.max(0, Math.min(1, (t - p[2]) / (q[2] - p[2]))) : 0;
  return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
};
COUNTY.picture = new Image();                                // fetched when the game has started, see index.html
COUNTY.fetch = () => assets.data('tex_county').then(src => { COUNTY.picture.src = src; assets.forget('tex_county'); return COUNTY.picture.decode(); });
