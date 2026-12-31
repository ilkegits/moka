// Is there ground that looks open but stops Lin? Compares everything drawn (AIRMAP) with `walkable`, in cells of 25 cm,
// and also finds things he could walk through at the places that were opened on 31 December 2026.
import { sim, SAVE } from './sim.mjs'; const { G, run, ok, done } = await sim({ ...SAVE, when: 'day' }); await run(.3);
const A = G.view.air, C = .25, X0 = -160, Z0 = -70, NX = A.nx, NZ = A.nz, N = NX * NZ, seen = new Uint8Array(N), walk = new Uint8Array(N), conn = new Uint8Array(N);
// (what he can see over and walk around, up to 3 m wide, is left out: the stone rings of the trees)
// x0, x1, z0, z1, why he stops there although nothing stands in the way
const FINE = [[-32, -28, 9, 15, 'crack between two houses'], [-49, -43, 64, 110, 'bridge railing'], [-79, -77, 34, 40, 'pond'], [-84, -83, 32, 36, 'pond'], [11, 17, 53, 56, 'taxi stand'], [68, 71, -21, 15, 'shop front'], [-130, -100, 33, 34, 'platform edge'], [36, 44, 69, 108, 'ferry piers'],
  [-131, -130, 53, 61, 'tunnel'], [-70, -69, 161, 167, 'tunnel'], [0, 7, 120, 121, 'back of a house'], [-15, 15, 238, 239, 'platform edge'], [-104, -100, 264, 299, 'bridge over the canal'], [-12, 12, 269, 330, 'roped lawn'], [-99, -97, 323, 327, 'steps to the boat'], [-100, -97, 42, 43, 'fence of the tracks']];
const at = (i, k) => [X0 + (i + .5) * C, Z0 + (k + .5) * C];
for (let k = 0; k < NZ; k++) for (let i = 0; i < NX; i++) { const [x, z] = at(i, k), c = k * NX + i; for (let y = .3; y < 1.7 && !seen[c]; y += .25) if (A.full(x, y, z) || A.full(x, y, z, A.slim)) seen[c] = 1; walk[c] = G.walkable(x, z) ? 1 : 0; }
const q = [[0, 0], [-115, 50.5], [0, 262]].map(([x, z]) => Math.floor((z - Z0) / C) * NX + Math.floor((x - X0) / C));
while (q.length) { const c = q.pop(); if (c < NX || c >= N - NX || conn[c] || !walk[c]) continue; conn[c] = 1; q.push(c + 1, c - 1, c + NX, c - NX); }
const near = (c) => { for (const a of [0, 1, -1]) for (const b of [0, NX, -NX]) if (seen[c + a + b]) return true; return false; }, bad = {};
let through = 0;
for (let k = 9; k < NZ - 9; k++) for (let i = 9; i < NX - 9; i++) { const c = k * NX + i; if (!conn[c]) continue; const [x, z] = at(i, k);
  for (const d of [1, -1, NX, -NX]) { let n = 0; while (n < 3 && !walk[c + d * (n + 1)] && !near(c + d * (n + 1))) n++; let over = 0; for (let m = n; m < 12; m++) over |= conn[c + d * m]; if (n < 3 || over || FINE.some(f => x > f[0] && x < f[1] && z > f[2] && z < f[3])) continue; (bad[[Math.round(x / 6) * 6, Math.round(z / 6) * 6]] ||= []).push(1); } }
// one metre of free ground behind an edge of a metre and a half: that feels like an invisible wall
const list = Object.entries(bad).filter(([, v]) => v.length >= 6); ok('nothing invisible stops him', !list.length, list.map(([p, v]) => `near ${p}: ${(v.length / 4).toFixed(1)} m`).join('; '));
// spots that were closed: he really walks there. And what stands there still stops him
for (const [n, x, z] of [['between the street bench and the wall', 60.5, 283], ['beside the pagoda', -43, 291], ['the other side', -26.5, 291], ['steps of the pagoda', -35, 289.5], ['grass along the yellow wall', -60, 300], ['up to the northern wall', 30, -28.5], ['Pearl park', 14, 129], ['beside the station', -99, 47], ['Anfu Road, new half', 130, 31.6], ['Wukang crossing', 180, 47], ['Huaihai Road', 140, 63.2], ['shopping square', 110, 72], ['old lanes', 156, 70], ['back of the square', 140, 78.6], ['way to Madang Road', 156.2, 92], ['other way to it', 134, 92], ['Madang Road', 130, 106], ['the glass arcade', 142, 122], ['cafe lane', 140, 140.2], ['west lane', 107, 125], ['corner street', 180, 129], ['Century Avenue', 0, 199.6], ['between the towers', -42.2, 202], ['garden in Pudong', 7, 180], ['path behind the towers', 6, 214.4]]) ok(n, G.walkable(x, z) && conn[Math.floor((z - Z0) / C) * NX + Math.floor((x - X0) / C)]);
for (const [n, x, z] of [['Pearl Tower', -13, 124], ['its foot', -13, 132.3], ['temple gate', 0, -28], ['the round tower', 9, 124], ['hedge at the street end', 63, 263.8], ['Wukang Mansion', 160, 47.6], ['the glass ball', 6, 208], ['the gabled house', 156, 111.8], ['the red waves', 116, 135.4], ['the red cart', 144, 126.2]]) ok(n + ' stops him', !G.walkable(x, z));
done();
