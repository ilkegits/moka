// the main road round the station and 1000 Trees (39-traffic): cars use it, none gets stuck, none touch
import { sim, SAVE } from './sim.mjs'; const { G, S, run, ok, done } = await sim({ ...SAVE, when: 'day' }); const C = G.cars || G.traffic?.CARS || G.CARS; if (!C) { console.log('no cars', Object.keys(G).join()); process.exit(1); }
G.land(0, 0, 0); S.nextRing = 1e9; const on = new Set(), hit = new Map(); let held = 0, who = ''; const loop = c => c.x > 172 && c.z < -224;
await run(260, null, () => { for (const c of C) { if (loop(c)) { on.add(c); if (c.held > held) { held = c.held; who = [c.x | 0, c.z | 0].join(); } for (const o of C) if (o !== c && Math.hypot(o.x - c.x, o.z - c.z) < 1.3) hit.set([c.x | 0, c.z | 0].join(), 1); } } });
ok('cars use the new round', on.size >= 4, on.size); ok('none is stuck there', held < 25, `${held.toFixed(1)} s at ${who}`); ok('none touch', !hit.size, [...hit.keys()].slice(0, 5).join(' ')); done();
