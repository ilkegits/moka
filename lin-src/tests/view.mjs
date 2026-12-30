// node tests/view.mjs [seed] [streets|temples]: the street camera on walks all over Shanghai and through the temples of Suzhou.
// The lens stops in front of walls and roofs, never in or behind one, sees Lin, and goes in and out calmly
import { sim, SAVE } from './sim.mjs'; const { G, S, run, ok, done } = await sim({ ...SAVE, when: 'day' }); await run(.5); S.nextRing = 1e9;
const { air, deck, rc } = G.view, c = G.cam.position; let seed = +process.argv[2] || 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const blocked = () => { const y = deck(S.x, S.z) + (S.lie || 0), l = Math.hypot(c.x - S.x, c.y - y - 1, c.z - S.z); return [1.4, .8].some(h => { for (let t = .5; t < l; t += .1) { const q = t / l; if (air.full(S.x + (c.x - S.x) * q, y + h + (c.y - y - h) * q, S.z + (c.z - S.z) * q)) return true; } }); };
// walks there with the stick, the way a player does: the view is left alone
const go = async (x, z, sec, each) => { const job = G.way.navStart(x, z); G.way.navRun(job); let ox = 0, oz = 0, still = 0, dodge = 0, side = 1; G.stick.id = 1;
  await run(sec, () => Math.hypot(S.x - x, S.z - z) < 1, () => { const way = G.way.navPath(job, S.x, S.z) || [[S.x, S.z], [x, z]], p = way.slice(1).find(a => Math.hypot(a[0] - S.x, a[1] - S.z) > 1.2) || [x, z]; still = Math.hypot(S.x - ox, S.z - oz) < .012 ? still + 1 : 0; ox = S.x; oz = S.z; if (still > 8) { still = 0; dodge = 22; side = -side; }
    const a = Math.PI + S.yaw - Math.atan2(p[0] - S.x, p[1] - S.z) + (dodge-- > 0 ? side * 1.35 : 0); Object.assign(G.stick, { ox: 0, oy: 0, fx: Math.sin(a) * 50, fy: -Math.cos(a) * 50 }); each(); }); G.stick.id = null; G.stick.fx = undefined; };
const walk = async (name, points) => {
  let n = 0, hid = 0, row = 0, long = 0, inWall = 0, near = 0, tight = 0, sum = 0, flips = 0, dir = 0, tilt = 0, rise = 0, fast = 0, jump = 0, big = 0, last = null;
  const look = () => { if (S.mode !== 'third' || S.home || rc.k > 0 || S.up || S.cab || S.boat) return last = null; n++; const d = Math.hypot(c.x - S.x, c.y - deck(S.x, S.z) - 1.16, c.z - S.z); sum += d; near += d < 1.5; tight += d < 2.4; if (air.full(c.x, c.y, c.z)) inWall++;
    if (last) { const m = d - last[0], a = Math.atan2(Math.sin(S.yaw - last[1]), Math.cos(S.yaw - last[1])); jump = Math.max(jump, -m); big += -m > .4; rise = Math.max(rise, m * 30); const s = Math.abs(m) > .02 ? Math.sign(m) : 0; s && dir && s !== dir && flips++; s && (dir = s); fast = Math.max(fast, Math.abs(a) * 30); tilt = Math.max(tilt, Math.abs(G.view.arm.tilt - last[2]) * 30); } last = [d, S.yaw, G.view.arm.tilt];
    blocked() || S.d < .62 ? (hid++, long = Math.max(long, ++row)) : (row = 0); if (process.env.WHERE && S.d < .62) console.log(S.x.toFixed(2), S.z.toFixed(2), "yaw", S.yaw.toFixed(2), "tilt", G.view.arm.tilt.toFixed(2), G.view.arm.aim.toFixed(2), "d", S.d.toFixed(2), "side", G.view.arm.side); };
  for (const [x, z, X, Z] of points) { G.land(x, z, rnd() * 6.28); last = null; await run(.3); await go(X, Z, 12, look); await run(.6, null, look); }
  const min = n / 1800, p = (v) => (v / n * 100).toFixed(1) + '%';
  ok(name, n > 200 && !inWall && hid / n < .03 && long < 20 && near / n < .12 && fast < 2.8, `${n} pictures, in a wall ${inWall}, Lin hidden ${p(hid)} longest ${(long / 30).toFixed(2)} s, distance ${(sum / n).toFixed(2)} under 2.4 m ${p(tight)} under 1.5 m ${p(near)}, in and out ${(flips / min).toFixed(1)} a minute, biggest step in ${jump.toFixed(2)} m (${big} over 0.4), out ${rise.toFixed(1)} m/s, turn most ${fast.toFixed(2)}, tilt most ${tilt.toFixed(2)} rad/s`);
};
const spots = []; for (let k = 0; k < 9000 && spots.length < 6; k++) { const x = -130 + rnd() * 205, z = -28 + rnd() * 195, a = rnd() * 6.28, X = x + Math.sin(a) * 32, Z = z + Math.cos(a) * 32; G.walkable(x, z) && G.walkable(X, Z) && Z < 170 && spots.push([x, z, X, Z]); }
const part = process.argv[3] || 'streets temples';
if (part.includes('streets')) await walk('streets of Shanghai', spots);
if (part.includes('temples')) await walk('temples of Suzhou', [[27, 316, 27, 292], [27, 294, 27, 314], [-33, 309, -36, 302.6], [-36, 302.6, -32, 312], [-35, 332, -35, 316], [27, 302, 28, 303.5]]);
done();
