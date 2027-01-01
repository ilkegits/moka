// node tests/ride.mjs [seed]: bike and scooter, corners and U-turns: how much the camera comes in and moves
import { sim, SAVE } from './sim.mjs'; const { G, S, run, ok, done } = await sim({ ...SAVE, when: 'day' }); await run(.5); S.nextRing = 1e9;
const c = G.cam.position, { deck } = G.view; let seed = +process.argv[2] || 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const spots = []; for (let k = 0; k < 20000 && spots.length < 30; k++) { const x = -130 + rnd() * 205, z = -28 + rnd() * 195; if (G.walkable(x, z)) spots.push([x, z, rnd() * 6.28]); }
// straight, a corner to the right, straight, a U-turn, straight: the finger is steered the way a thumb does it
const MOVES = [[1.5, 0], [.6, -Math.PI / 2], [1.5, null], [.6, Math.PI], [2, null]];
let n = 0, sum = 0, under = [0, 0, 0], path = 0, worst = 0, jumps = 0, frames = 0, low = 99, els = 0, turn = 0, tilt = 0, hid = 0, inWall = 0, row = 0, long = 0;
const which = process.argv[3] || 'mine', bike = G.BIKES.find(b => b.color === which);
for (const [x, z, yaw] of spots) { G.land(x, z, yaw); S.bike = bike; S.r = yaw + Math.PI; S.v = 0; await run(.5); let head = S.r, last = null; G.stick.id = 1;
  for (const [sec, by] of MOVES) { if (by !== null) head += by; await run(sec, null, () => {
      const a = Math.PI + S.yaw - head; Object.assign(G.stick, { ox: 0, oy: 0, fx: Math.sin(a) * 60, fy: -Math.cos(a) * 60, push: 0 });
      if (S.mode !== 'third' || S.home || S.boat || !S.bike) return last = null; const d = Math.hypot(c.x - S.x, c.y - deck(S.x, S.z) - 1.16, c.z - S.z), full = 3.4 * S.zoom, e = Math.asin((c.y - deck(S.x, S.z) - 1.16) / d);
      n++; sum += d / full; low = Math.min(low, d); [.85, .6, .4].forEach((k, j) => under[j] += d < full * k); els += e;
      { const y = deck(S.x, S.z) + 1.16; if (G.view.air.full(c.x, c.y, c.z)) inWall++; let blk = 0; for (let t = .1; t < .95; t += .03) if (G.view.air.full(S.x + (c.x - S.x) * t, y + (c.y - y) * t, S.z + (c.z - S.z) * t)) { blk = 1; break; } hid += blk; row = blk ? row + 1 : 0; long = Math.max(long, row); } if (last) { const m = Math.abs(d - last[0]); path += m; worst = Math.max(worst, m); jumps += m > .25; turn = Math.max(turn, Math.abs(Math.atan2(Math.sin(S.yaw - last[1]), Math.cos(S.yaw - last[1]))) * 30); tilt = Math.max(tilt, Math.abs(e - last[2]) * 30); } last = [d, S.yaw, e]; if (process.env.WHERE && d < full * .6 && n % 40 == 0) { const q = G.view.air; let col = []; for (let h = .25; h < 16; h += .25) q.full(S.x, h, S.z) && col.push(h); console.log("LOW", S.x.toFixed(1), S.z.toFixed(1), "d", d.toFixed(2), "Sd", S.d.toFixed(2), "full", full.toFixed(1), "el", e.toFixed(2), "v", S.v.toFixed(1), "deck", deck(S.x, S.z).toFixed(1), "up", S.up, "rc", G.view.rc.k, "above", col.slice(0, 4).join(",")); } }); }
  G.stick.id = null; G.stick.fx = undefined; S.bike = null; }
const p = v => (v / n * 100).toFixed(1) + '%', min = n / 1800;
console.log(which, `${n} pictures · distance ${p(sum)} of full · under 85% ${p(under[0])} · under 60% ${p(under[1])} · under 40% ${p(under[2])} · nearest ${low.toFixed(2)} m · zoom moves ${(path / min).toFixed(1)} m a minute · biggest step ${worst.toFixed(2)} · mean height angle ${(els / n).toFixed(2)} · tilt fastest ${tilt.toFixed(2)} · turn fastest ${turn.toFixed(2)} · lens in a wall ${inWall} · Lin covered ${p(hid)} longest ${(long / 30).toFixed(1)} s`); ok('calm on the ' + which, sum / n > 0.9 && under[1] / n < 0.12 && hid / n < 0.04);
done();
