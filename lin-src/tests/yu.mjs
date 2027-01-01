// node tests/yu.mjs [1|2] (half of the walks; without a number all of them) : the Yu quarter (38-yu) on foot: the temple up to the god and back, the crooked bridge, the garden through both of its
// doors, the lanes of the bazaar. And from every spot one gets out again
import { sim, SAVE } from './sim.mjs';
const { G, S, Q, run, land, ok, goTo, done, line } = await sim({ ...SAVE, money: 50 });
await run(1); S.told = 1; const W = G.walkable, here = () => `${S.x.toFixed(1)} ${S.z.toFixed(1)}`;
const half = +process.argv[2] || 0; let nr = 0;
const walk = async (name, from, ...way) => { if (half && (++nr & 1) !== (half & 1)) return; const t0 = Date.now(); land(...from, 0); await run(.2); let stuck = W(...from) ? '' : 'starts in a wall'; for (const p of way) { if (stuck) break; S.bumps = []; /* who walks into three people gets a fine: not what this is about */ const d = Math.hypot(p[0] - S.x, p[1] - S.z); (await goTo(...p, 5 + d, 1)) || (stuck = `never reaches ${p} (free: ${W(...p)}, ${line()})`); } ok(name, !stuck, `${stuck} ${here()} ${((Date.now() - t0) / 1e3).toFixed(0)} s`); };
await walk('from the river to the City God and out again', [69.5, 59], [69.5, 49.6], [67, 46.5], [67, 43], [69.5, 41], [69.5, 30.5], [67, 27], [67, 23], [69.5, 20.5], [69.5, 14.6], [69.5, 20.5], [72, 24], [72, 27.5], [69.5, 31], [69.5, 41], [72, 46], [69.5, 49], [69.5, 58]);
await walk('over the crooked bridge to the garden gate', [83, 12.5], [87, 12.5], [87, 16.5], [90, 16.5], [90, 12.7], [98.6, 12.7], [98.6, 19], [100.5, 19], [100.5, 23], [96.5, 23], [96.5, 29.6]);
await walk('round the teahouse', [90, 16.5], [90, 20.9], [98.6, 20.9], [98.6, 12.8], [90, 12.8]);
await walk('through the garden, both doors', [96.5, 29.6], [96.5, 32.8], [99, 34], [99, 44], [95.4, 45], [95.4, 47.5], [100, 47.8], [108, 48.1], [109.5, 48.1]);
await walk('over the pond to the red house', [97.6, 32.4], [91, 33.6], [91, 46.2], [84, 46], [91, 46.2], [91, 33.6]);
await walk('the covered lane and the food street', [106.5, -57.4], [106.5, -43], [122.5, -43], [122.5, -58], [133.5, -58], [92, -58]);
ok('the water stops him', !W(103, 24) && !W(86, 24)); ok('the god stops him', !W(69.5, 10)); ok('no bike in the temple', G.bans.some((b) => b.id === 'citygod'));
// every free spot of the quarter belongs to the town
const C = .5, x0 = 55, z0 = -80, nx = 170, nz = 290, seen = new Uint8Array(nx * nz), at = (c) => [x0 + (c % nx) * C, z0 + Math.floor(c / nx) * C], q = [Math.round((57 - z0) / C) * nx + Math.round((69.5 - x0) / C)];
while (q.length) { const c = q.pop(), i = c % nx; if (c < 0 || c >= nx * nz || seen[c] || !W(...at(c))) continue; seen[c] = 1; i && q.push(c - 1); i < nx - 1 && q.push(c + 1); q.push(c + nx, c - nx); }
const lost = []; for (let c = 0; c < nx * nz; c++) { const [x, z] = at(c); if (!seen[c] && W(x, z) && ((x > 59 && x < 107 && z > 5 && z < 55) || (x > 93 && x < 133 && z > -76 && z < -44))) lost.push([x, z]); }
ok('no closed corners', lost.length < 12, `${lost.length}: ${lost.slice(0, 12).map((p) => p.join()).join(' ')}`);
done();
