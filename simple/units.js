// PoliceUnitManager: every patrol car of the night, the officer's own included. Each has a call sign, an officer, a place, a task, a
// status and a time of arrival, and lives by the clock of the game whether anybody looks or not. It is only logic: numbers and roads
// (county.js). What can be seen of a unit where the officer is, is made by the place itself (arrival.js asks `coming`).
//
// Who is out tonight: `units` in the chapter. Orders come from the story: a step { order: '12', to: 'road', task, status } in an event.
// The laptop's map and the picture of a drive (travel.js) show `list`; events ask s.unit('12').
// Statuses: AVAILABLE, EN ROUTE, SEARCHING, ON SCENE, BUSY, NO CONTACT, or whatever an order says.
// Every patrol car has a number plate of its own, for good: those that are out tonight and those that only stand about.
const FLEET = { 17: '4P 2817', 12: '4P 3062', 21: '4P 1945', 7: '4P 2230', 9: '4P 3391', 23: '4P 2756', '08': '4P 1178', 14: '4P 2604', 31: '4P 3527', 40: '4P 1007' };

class PoliceUnitManager {
  constructor(chapter, clock) {
    this.clock = clock;                                      // milliseconds of the game: real ones and those a drive has skipped
    this.units = new Map();
    for (const u of chapter.units || []) this.add(u);
    this.first = chapter.orders || [];                       // orders given before the game begins: ?start=
    const wait = new URLSearchParams(location.search).get('backup');                    // ?start=road&backup=15: the second car is there after 15 seconds
    if (wait) for (const [, o] of this.first) if (o.to === 'road') o.seconds = +wait || 0;
  }
  add({ call, officer, plate = FLEET[call], at = null, status = 'AVAILABLE', task = '', says = '', own = null }) {
    const manager = this;
    const unit = {
      call, officer, plate, at, status, task, says, to: null, way: null, since: 0, due: 0, then: 'ON SCENE',
      // Where it is now, [x, y] in the county; null when nobody knows.
      get spot() { return own ? own.spot : !this.to ? this.at && COUNTY.places[this.at] : COUNTY.at(this.way, this.gone); },
      get gone() { return this.way.time * Math.max(0, Math.min(1, (manager.clock() - this.since) / Math.max(1, this.due - this.since))); },   // seconds of its way (county.js) behind it
      get left() { return this.to ? Math.max(0, (this.due - manager.clock()) / 1000) : 0; }                 // seconds of the game's clock until it arrives
    };
    if (own) for (const k of ['at', 'to', 'status', 'task', 'left']) Object.defineProperty(unit, k, { get: () => own[k] });     // the player's car: car.js and story.js know
    unit.own = !!own;
    this.units.set(call, unit);
    return unit;
  }
  get(call) { return this.units.get(call); }
  // What is written on the car of this unit (cars.js), wherever it is seen.
  car(call) { const u = this.get(call); return { unit: call, plate: u && u.plate || FLEET[call] || '4P ' + (4000 + parseInt(call, 10)) }; }
  get list() { return [...this.units.values()]; }
  // Sends a unit somewhere. status: what it does once it is there; seconds: how long it takes, when the roads are not to decide.
  order(call, { to, task = '', status = 'ON SCENE', seconds }) {
    const u = this.get(call), now = this.clock();
    if (!u || u.own) return;
    const from = u.to ? this.ahead(u) : { node: COUNTY.places[u.at], points: [], time: 0 }, on = COUNTY.way(from.node, to);
    const points = [...from.points, ...on.points.map(([x, y, t]) => [x, y, t + from.time])], time = from.time + on.time;
    Object.assign(u, { task, then: status });
    if (!time) return Object.assign(u, { at: to, to: null, status });
    Object.assign(u, { to, at: null, way: { points, time }, since: now, due: now + (seconds !== undefined ? seconds * 1000 : COUNTY.clock(time) * 60000), status: 'EN ROUTE' });
    if (seconds !== undefined) {                             // it is already most of the way there
      const share = 1 - Math.min(1, seconds / 60 / COUNTY.clock(time));
      u.since = u.due - (u.due - now) / Math.max(0.02, 1 - share);
    }
  }
  // A unit on the road can turn only at the next crossing: the rest of its way up to there.
  ahead(u) {
    const t = u.gone, rest = u.way.points.filter(p => p[2] >= t), k = rest.findIndex(p => COUNTY.node(p)), points = [[...u.spot, 0], ...rest.slice(0, k + 1).map(([x, y, s]) => [x, y, s - t])];
    return { node: rest[k].slice(0, 2), points, time: rest[k][2] - t };
  }
  // Which unit is at this place or will be next, the officer's own left out.
  coming(place) { return this.list.filter(u => !u.own && (u.at === place || u.to === place)).sort((a, b) => a.left - b.left)[0]; }
  update() {
    for (const [call, order] of this.first.splice(0)) this.order(call, order);
    for (const u of this.units.values()) if (!u.own && u.to && this.clock() >= u.due) Object.assign(u, { at: u.to, to: null, way: null, status: u.then });
  }
  // Changes when a map that shows the units has to be drawn again.
  get key() { return this.list.map(u => [u.call, u.status, u.task, Math.ceil(u.left / 60), ...(u.spot || []).map(v => Math.round(v / 2))].join()).join(';'); }
}
const units = new PoliceUnitManager(CHAPTER, () => running());
if (units.list.length) units.add({ call: OFFICER.unit, officer: OFFICER.name.split(' ')[1], own: {
  get spot() { return car.active ? car.spot : COUNTY.places[home.at] || car.spot; }, get at() { return car.active ? car.at : home.at; }, get to() { return car.to; },
  get status() { return story.status; }, get task() { return story.call ? story.call.title : OFFICER.duty; }, get left() { return car.left; }
} });
