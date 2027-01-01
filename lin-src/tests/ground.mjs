// Is there ground that looks open but stops Lin? Compares everything drawn (AIRMAP) with `walkable`, in cells of 25 cm,
// and also finds things he could walk through at the places that were opened on 31 December 2026.
import fs from 'fs'; import { sim, SAVE } from './sim.mjs'; const { G, run, ok, done } = await sim({ ...SAVE, when: 'day' }); await run(.3);
const A = G.view.air, C = .25, X0 = -182, Z0 = -454, NX = 2040, NZ = 3200, N = NX * NZ, seen = new Uint8Array(N), walk = new Uint8Array(N), conn = new Uint8Array(N);
// (what he can see over and walk around, up to 3 m wide, is left out: the stone rings of the trees)
// x0, x1, z0, z1, why he stops there although nothing stands in the way
const FINE = [[73, 77, -318.25, -312.25, 'crack between two houses'], [245, 251, -53, -7, 'bridge railing'], [92, 94, -17, -11, 'pond'], [87, 88, -19, -15, 'pond'], [184, 190, -35, -32, 'taxi stand'], [169, 172, -109, -73, 'shop front'], [256, 286, -266, -265, 'platform edge'], [205, 221, -22, -14, 'ferry piers'], [39, 46, -34, -27, 'wall behind a bench'], [243, 250, 44, 52, 'hedge at a gate'], [194, 202, 51, 57, 'corner of the court'], [188, 196, 116, 129, 'round tower'], [246, 258, 14, 28, 'ferry piers'],
  [139, 140, -35, -27, 'tunnel'], [142, 143, 75, 81, 'tunnel'], [212, 219, 34, 35, 'back of a house'], [-15, 15, 238, 239, 'platform edge'], [-104, -100, 264, 299, 'bridge over the canal'], [-12, 12, 269, 330, 'roped lawn'], [-99, -97, 323, 327, 'steps to the boat'], [286, 289, -257, -256, 'fence of the tracks']];
// Suzhou Creek and the river have a railing that this comparison does not know
const { water } = new Function(fs.readFileSync(new URL('../src/06-city.js', import.meta.url), 'utf8') + ';return CITYPLAN')(), wet = (x, z) => water.some(w => x > w[0] - 2.4 && x < w[1] + 2.4 && z > w[2] - 2.4 && z < w[3] + 2.4);
const at = (i, k) => [X0 + (i + .5) * C, Z0 + (k + .5) * C];
for (let k = 0; k < NZ; k++) for (let i = 0; i < NX; i++) { const [x, z] = at(i, k), c = k * NX + i; walk[c] = G.walkable(x, z) ? 1 : 0; }
const q = [[0, 0], [271, -248.5], [215, 40], [0, 262]].map(([x, z]) => Math.floor((z - Z0) / C) * NX + Math.floor((x - X0) / C));
while (q.length) { const c = q.pop(); if (c < NX || c >= N - NX || conn[c] || !walk[c]) continue; conn[c] = 1; q.push(c + 1, c - 1, c + NX, c - NX); }
// 1: something is drawn there, 2: nothing
const look = (c) => { if (!seen[c]) { const [x, z] = at(c % NX, c / NX | 0); seen[c] = 2; for (let y = .3; y < 1.7; y += .25) if (A.full(x, y, z) || A.full(x, y, z, A.slim)) { seen[c] = 1; break; } } return seen[c] === 1; };
const near = (c) => { for (const a of [0, 1, -1]) for (const b of [0, NX, -NX]) if (look(c + a + b)) return true; return false; }, bad = {};
let through = 0;
for (let k = 9; k < NZ - 9; k++) for (let i = 9; i < NX - 9; i++) { const c = k * NX + i; if (!conn[c]) continue; const [x, z] = at(i, k);
  for (const d of [1, -1, NX, -NX]) { let n = 0; while (n < 3 && !walk[c + d * (n + 1)] && !near(c + d * (n + 1))) n++; let over = 0; for (let m = n; m < 12; m++) over |= conn[c + d * m]; if (n < 3 || over || FINE.some(f => x > f[0] && x < f[1] && z > f[2] && z < f[3]) || wet(x, z)) continue; (bad[[Math.round(x / 6) * 6, Math.round(z / 6) * 6]] ||= []).push(1); } }
// one metre of free ground behind an edge of a metre and a half: that feels like an invisible wall
const list = Object.entries(bad).filter(([, v]) => v.length >= 6); ok('nothing invisible stops him', !list.length, list.map(([p, v]) => `near ${p}: ${(v.length / 4).toFixed(1)} m`).join('; '));
// spots that were closed: he really walks there. And what stands there still stops him
for (const [n, x, z] of [['between the street bench and the wall', 60.5, 283], ['beside the pagoda', -43, 291], ['the other side', -26.5, 291], ['steps of the pagoda', -35, 289.5], ['grass along the yellow wall', -60, 300], ['up to the northern wall', 30, -28.5], ['Pearl park', 226, 43], ['beside the station', 287, -252], ['Anfu Road, new half', -41.15, -402.5], ['Wukang crossing', -81, -379], ['Huaihai Road', 20, -204.05], ['shopping square', -10, -195.25], ['old lanes', 36, -197.25], ['back of the square', 20, -188.65], ['way to Madang Road', 50.2, -110], ['other way to it', 28, -110], ['Madang Road', 24, -96], ['the glass arcade', 36, -80], ['cafe lane', 34, -61.8], ['west lane', 1, -77], ['corner street', 74, -73], ['Century Avenue', 212, 113.6], ['between the towers', 169.8, 116], ['garden in Pudong', 219, 94], ['path behind the towers', 218, 128.4]]) ok(n, G.walkable(x, z) && conn[Math.floor((z - Z0) / C) * NX + Math.floor((x - X0) / C)]);
for (const [n, x, z] of [['Pearl Tower', 199, 38], ['its foot', 199, 46.3], ['temple gate', 0, -28], ['the round tower', 221, 38], ['hedge at the street end', 63, 263.8], ['Wukang Mansion', -101, -378.4], ['the glass ball', 218, 122], ['the gabled house', 50, -90.2], ['the red waves', 10, -66.6], ['the red cart', 38, -75.8]]) ok(n + ' stops him', !G.walkable(x, z));
done();
