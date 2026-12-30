// the camera in rooms: Lin walks in, all around and out again. The lens stays inside under the ceiling, sees him, and is calm
import { sim, SAVE } from './sim.mjs'; const { G, S, run, ok, done } = await sim({ ...SAVE, when: 'day' }); await run(.5); S.nextRing = 1e9;
const { rc, rooms, air } = G.view, c = G.cam.position; let seed = +process.env.SEED || 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const doors = { cafe: [-13, 74.5], super: [21, 5], wear: [21, -9], station: [-115, 50.5], sustation: [0, rooms.find((r) => r.id === "sustation").z1 + 3.5], buddha: [-35, 307.6], kings: [27, 308.4] };
const all = [...rooms.map(r => [r.id, r]), ...Object.keys(G.HOME).map(id => [id, null])];
const to = async (x, z, sec, each) => { G.stick.id = 1; const r = await run(sec, () => Math.hypot(S.x - x, S.z - z) < .35, () => { const a = Math.PI + S.yaw - Math.atan2(x - S.x, z - S.z); Object.assign(G.stick, { ox: 0, oy: 0, fx: Math.sin(a) * 50, fy: -Math.cos(a) * 50 }); each?.(); }); G.stick.id = null; G.stick.fx = undefined; return r; };
// node tests/rooms.mjs [names]: only these rooms. SEED=n walks another route, WHERE=1 prints where he is hidden
const only = process.argv.slice(2);
for (const [id, town] of all) {
  if (only.length && !only.includes(id)) continue;
  let n = 0, out = 0, row = 0, long = 0, hid = 0, turn = 0, jump = 0, last = null, high = 0, near = 9; const at = town ? doors[id] : null;
  const look = () => { const r = rc.room; if (last) { jump = Math.max(jump, Math.hypot(c.x - last[0], c.y - last[1], c.z - last[2])); turn += Math.abs(Math.atan2(Math.sin(S.yaw - last[3]), Math.cos(S.yaw - last[3]))); } last = [c.x, c.y, c.z, S.yaw]; if (!r || rc.k < 1) return; n++; if (c.x < r.x0 || c.x > r.x1 || c.z < r.z0 - (r.out > 1 ? 3.4 : 0) || c.z > r.z1 + (r.front || 0) + (r.out ? 3.4 : 0) || c.y > r.h) out++; high += c.y; near = Math.min(near, Math.hypot(c.x - S.x, c.z - S.z));
    if (town) { let b = 0; const L = Math.hypot(c.x - S.x, c.z - S.z), u = (c.x - S.x) / L, w = (c.z - S.z) / L; for (const [px, pz, pw] of r.columns || []) { if (G.view.gone.value.some((v) => v.x === px && v.y === pz && v.z <= -30)) continue; const t = (px - S.x) * u + (pz - S.z) * w; if (t > .4 && t < L && Math.abs((px - S.x) * w - (pz - S.z) * u) < pw + .05) b++; } for (const h of [1.4, 1.05]) for (let l = Math.hypot(c.x - S.x, c.z - S.z), t = .3 / l; t < .97; t += .03) if (air.full(S.x + (c.x - S.x) * t, G.view.deck(S.x, S.z) + h + (c.y - G.view.deck(S.x, S.z) - h) * t, S.z + (c.z - S.z) * t)) { b++; break; } b ? (row++, long = Math.max(long, row)) : (row = 0); b && (hid++, process.env.WHERE && console.log(S.x.toFixed(2), S.z.toFixed(2), c.x.toFixed(2), c.z.toFixed(2), S.go, rc.d.toFixed(1), rc.side)); } };
  if (at) { G.land(...at, at[1] > 215 || id === 'cafe' || id === 'station' ? 0 : -Math.PI / 2); await run(1); } else { G.enter(id); await run(.3); }
  const r = town || rc.room; if (!r) { ok(id + ' is a room', false); continue; }
  const spots = []; for (let k = 0; k < 900 && spots.length < 9; k++) { const x = r.x0 + rnd() * (r.x1 - r.x0), z = r.z0 + rnd() * (r.z1 - r.z0); if ((id !== 'station' || Math.abs(x + 115) < 9) && G.walkable(x, z)) spots.push([x, z]); }
  at && await to(r.out ? at[0] : id === 'cafe' ? -13 : id === 'sustation' ? 0 : r.x0 < -100 ? -115 : 24, r.out ? at[1] - 4.8 : id === 'cafe' ? 70.5 : id === 'station' ? 45 : id === 'sustation' ? r.z1 - 3 : at[1], 5, look); const inside = rc.room?.id === id;
  for (const [x, z] of spots) await to(x, z, 3.2, look); await run(r.look ? 4.5 : 1.5, null, look); const still = [c.x, c.y, c.z]; await run(1.5); const moved = Math.hypot(c.x - still[0], c.y - still[1], c.z - still[2]);
  const el = S.el, zoom = S.zoom; let back = true; if (town) { G.land(...at, 0); await run(1.5); back = !rc.room && rc.k === 0; } else { G.goOut(); await run(1); back = !rc.room && rc.k === 0; }
  const s = `out ${out}/${n} hidden ${(hid / n * 100).toFixed(1)}% longest ${(long / 30).toFixed(2)} s, nearest ${near.toFixed(2)} height ${(high / n).toFixed(2)} turn ${(turn / (n / 30)).toFixed(2)} rad/s biggest step ${jump.toFixed(2)} m, standing ${moved.toFixed(3)}`;
  ok(id, inside && n > 100 && !out && hid / n < .08 && long < 27 && jump < .75 && moved < .02 && back, s + ` ${inside} ${back}`);
}
done();
