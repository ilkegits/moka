// node tests/corner.mjs [seed] [mine,loan,blue,walk] [zoom]: real ways through the streets, round every corner on them, the way a
// thumb steers. Lin is never behind a house for long, and the lens does not go in and out for nothing
import { sim, SAVE } from './sim.mjs'; const { G, S, run, ok, done } = await sim({ ...SAVE, when: 'day' }); await run(.5); S.nextRing = 1e9;
const c = G.cam.position, { deck, air, rc, arm } = G.view; let seed = +process.argv[2] || 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const zoom = +process.argv[4] || 1.3, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// working out the ways to a goal takes long in a big town, so one goal serves many starts
const GOALS = [[-20, 60], [-60, 20]].map(([x, z]) => { for (let r = 0; r < 20; r += .5) for (let a = 0; a < 6.3; a += .4) if (G.walkable(x + Math.sin(a) * r, z + Math.cos(a) * r)) return [x + Math.sin(a) * r, z + Math.cos(a) * r]; }), [X, Z] = GOALS[seed % 2], t0 = process.hrtime.bigint();
const job = G.way.navStart(X, Z, true); G.way.navRun(job); console.log('ways ready after', Number((process.hrtime.bigint() - t0) / 1000000n), 'ms, to', X, Z);
for (const which of (process.argv[3] || 'mine,loan,walk').split(',')) {
const bike = G.BIKES.find(b => b.color === which) || null, t1 = Date.now();
let n = 0, hid = 0, row = 0, long = 0, sum = 0, near = 0, dives = 0, low = 0, path = 0, big = 0, wall = 0, turn = 0, acc = 0, trips = 0, aside = 0;
for (let k = 0; k < 20000 && trips < 8; k++) {
  const x = -130 + rnd() * 205, z = -28 + rnd() * 195; if (!G.walkable(x, z) || Math.hypot(x - X, z - Z) < 25) continue;
  const way = G.way.navPath(job, x, z); if (!way || way.length < 3) continue; trips++;
  const a0 = Math.atan2(way[1][0] - x, way[1][1] - z); G.land(x, z, a0 + Math.PI); S.zoom = zoom; S.bike = bike; S.r = a0; S.v = 0; await run(.5); G.stick.id = 1; let tick = 0, w, last = null, ox = 0, oz = 0, still = 0, dodge = 0, side = 1, head = a0;
  await run(11, () => Math.hypot(S.x - X, S.z - Z) < 2, () => {
    if (tick++ % 5 == 0) w = G.way.navPath(job, S.x, S.z) || [[S.x, S.z], [X, Z]]; const p = w.slice(1).find(q => Math.hypot(q[0] - S.x, q[1] - S.z) > 1.2) || [X, Z];
    still = Math.hypot(S.x - ox, S.z - oz) < .012 ? still + 1 : 0; ox = S.x; oz = S.z; if (still > 8) { still = 0; dodge = 22; side = -side; }
    const to = Math.atan2(p[0] - S.x, p[1] - S.z) + (dodge-- > 0 ? side * 1.35 : 0); head += Math.max(-.25, Math.min(.25, wrap(to - head))); const s = Math.PI + S.yaw - head;
    Object.assign(G.stick, { ox: 0, oy: 0, fx: Math.sin(s) * 60, fy: -Math.cos(s) * 60, push: 0 });
    if (S.mode !== 'third' || S.home || S.boat || S.up || rc.k > 0) return last = null;
    const y = deck(S.x, S.z), d = Math.hypot(c.x - S.x, c.y - y - 1.16, c.z - S.z), q = d / (3.4 * S.zoom); n++; sum += q; near += q < .6; wall += air.full(c.x, c.y, c.z);
    low ? q > .8 && (low = 0) : q < .55 && (low = 1, dives++);
    let blk = 0; for (const h of [1.4, .9]) for (let t = .1; t < .95; t += .03) if (air.full(S.x + (c.x - S.x) * t, y + h + (c.y - y - h) * t, S.z + (c.z - S.z) * t)) { blk++; break; }
    blk > 1 ? (hid++, long = Math.max(long, ++row)) : (row = 0);
    if (process.env.WHERE && (blk > 1 && row % 8 == 1 || q < .5 && n % 15 == 0)) console.log(blk > 1 ? 'HID' : 'LOW', S.x.toFixed(1), S.z.toFixed(1), 'q', q.toFixed(2), 'behind', wrap(head - Math.PI - S.yaw).toFixed(2), 'turn', (S.turn || 0).toFixed(2), 'tilt', arm.tilt.toFixed(2));
    if (last) { const m = Math.abs(d - last[0]), v = wrap(S.yaw - last[1]) * 30; path += m; big += m > .35; turn = Math.max(turn, Math.abs(v)); acc = Math.max(acc, Math.abs(v - last[2])); last = [d, S.yaw, v]; } else last = [d, S.yaw, 0];
  }); G.stick.id = null; G.stick.fx = undefined; S.bike = null; }
const p = v => (v / n * 100).toFixed(1) + '%', min = n / 1800;
ok('corners, ' + which + ' x' + zoom, hid / n < .01 && long < 8 && !wall && near / n < .12, `${trips} ways, ${n} pictures · Lin behind a house ${p(hid)}, longest ${(long / 30).toFixed(2)} s · distance ${p(sum)} of full, under 60% ${p(near)} · dives ${(dives / min).toFixed(1)} a minute · zoom moves ${(path / min).toFixed(0)} m a minute, steps over 35 cm ${(big / min).toFixed(1)} a minute · turn most ${turn.toFixed(2)}, jerk ${acc.toFixed(2)} · in a wall ${wall}`);
console.log(which, 'took', Date.now() - t1, 'ms'); }
done();
