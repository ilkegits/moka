// node tests/trees.mjs [1|2] (half of it; without a number everything) : Suzhou Creek's walkway and 1000 Trees (38-trees) on foot: along the water, over the bridge, up the steps,
// to the pier. Half 2 also looks that the water and the planters stop him and that one gets out of every spot
import { sim, SAVE } from './sim.mjs';
const { G, S, run, land, ok, goTo, done, line } = await sim({ ...SAVE, money: 50 });
await run(1); S.told = 1; const W = G.walkable, half = +process.argv[2] || 0, n = (u, v) => [u + 202, v - 349];
const walk = async (name, ...way) => { const t0 = Date.now(), [from, ...to] = way.map((p) => n(...p)); land(...from, 0); await run(.2); let stuck = W(...from) ? '' : 'starts in a wall'; for (const p of to) { if (stuck) break; S.bumps = []; const d = Math.hypot(p[0] - S.x, p[1] - S.z); (await goTo(...p, 5 + d, 1)) || (stuck = `never reaches ${p} (free: ${W(...p)}, ${line()})`); } ok(name, !stuck, `${stuck} ${(S.x - 202).toFixed(1)} ${(S.z + 349).toFixed(1)} ${((Date.now() - t0) / 1e3).toFixed(0)} s`); };
if (half !== 2) {
  await walk('along the whole walkway', [82.5, 2], [83, 14], [81.6, 27], [73.4, 39.6], [68, 44.2], [58.5, 47], [48, 46.6], [36, 47.6], [30.5, 51], [26, 56.5], [20.5, 64.5]);
  await walk('over the bridge and up the steps to the door', [58.5, 48], [58.4, 27], [63.5, 22], [62.6, 14.4], [54.6, 14.4], [54.6, 10], [62.6, 14.4]);
}
if (half !== 1) {
  await walk('along the other bank to the pier', [62, 25], [50, 29.3], [36, 29.2], [36, 33.1], [41.5, 33.3], [36, 33.2], [36, 29.2], [10, 31], [3, 38], [3, 50]);
  await walk('out of the lane behind the towers', [93, 3], [93, 52], [80, 64.6], [62.9, 64.6], [62.9, 50]);
  ok('the steps go up', G.view.deck(256.5, -334.8) > 1.1 && G.view.deck(264, -334.8) < 0.2, `${G.view.deck(256.5, -334.8)} ${G.view.deck(264, -334.8)}`);
  ok('the water stops him', ![[74, 12], [70, 31], [50, 37.4], [22, 46]].some((p) => W(...n(...p))));
  ok('mall and towers stop him', ![[30, 14], [48, 8], [36, 58], [74, 58], [86, 58]].some((p) => W(...n(...p))));
  const C = .5, x0 = 190, z0 = -355, nx = 240, nz = 170, seen = new Uint8Array(nx * nz), at = (c) => [x0 + (c % nx) * C, z0 + Math.floor(c / nx) * C], q = [Math.round((-302 - z0) / C) * nx + Math.round((260.5 - x0) / C)];
  while (q.length) { const c = q.pop(), i = c % nx; if (c < 0 || c >= nx * nz || seen[c] || !W(...at(c))) continue; seen[c] = 1; i && q.push(c - 1); i < nx - 1 && q.push(c + 1); q.push(c + nx, c - nx); }
  const lost = []; for (let c = 0; c < nx * nz; c++) { const [x, z] = at(c); if (!seen[c] && W(x, z) && x > 202 && x < 296 && z > -349 && z < -283) lost.push([x - 202, z + 349]); }
  ok('no closed corners', lost.length < 12, `${lost.length}: ${lost.slice(0, 14).map((p) => p.join()).join(' ')}`);
}
done();
