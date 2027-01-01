// node tests/temple.mjs : Jing'an Temple. Every floor can be reached on foot and left again, nothing is an edge to fall off, and a real
// walk from the street up to the pagoda and back. Places are written from the middle line of the temple, like in 39-jingan.js
import { sim, SAVE } from './sim.mjs';
const { G, S, Q, run, land, ok, click, done } = await sim(SAVE), { step, JA } = G.temple, at = (x, z) => [x + JA.X, z + JA.Z], A = 3.6, B = 7.2;
await run(1);
// 1. all he can reach from the street in front of the gate, in steps of 10 cm
const C = .1, key = (i, k, h) => (i + 400) * 4000 + (k + 500) * 4 + Math.round(h / 3.6 + .01) , seen = new Map(), todo = [[4, 330, 0]], inside = (x, z) => Math.abs(x) < 19 && z > -35 && z < 35;
const far = (x, z, h) => { const [X, Z] = at(x, z); return Math.abs(x) < 18.2 && z < 30.2 ? step(X, Z, h) : Math.abs(h) < .5 && G.walkable(X, Z) ? 0 : null; };
let ledge = 0, oneway = 0, worst = '';
seen.set(key(4, 330, 0), 0);
while (todo.length) { const [i, k, h] = todo.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = (i + a) * C, z = (k + b) * C; if (!inside(x, z)) continue; const q = far(x, z, h); if (q === null) continue;
  if (Math.abs(q - h) > .13) { ledge++; worst ||= `${x.toFixed(1)} ${z.toFixed(1)} ${h.toFixed(2)} to ${q.toFixed(2)}`; } const back = far(i * C, k * C, q); if (back === null || Math.abs(back - h) > .13) { oneway++; worst ||= `back ${x.toFixed(1)} ${z.toFixed(1)}`; }
  const n = key(i + a, k + b, q); if (!seen.has(n)) { seen.set(n, q); todo.push([i + a, k + b, q]); } } }
const can = (x, z, h) => { for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) { const q = seen.get(key(Math.round(x / C) + a, Math.round(z / C) + b, h)); if (q !== undefined && Math.abs(q - h) < .3) return true; } return false; };
console.log('squares reached', seen.size); ok('no ledges', !ledge, `${ledge} ${worst}`); ok('no one-way steps', !oneway, oneway);
const both = l => l.flatMap(([n, x, z, h]) => x ? [[n + ' east', x, z, h], [n + ' west', -x, z, h]] : [[n, x, z, h]]);
for (const [n, x, z, h] of both([['middle arch', 0, 27, 0], ['side arch', 5.6, 27, 0], ['yard', 3, 12, 0], ['arcade', 12.4, 10, 0], ['alley', 10.2, -5, 0], ['round gate', 10.2, -1, 0], ['back yard', 0, -17.3, 0], ['back arcade', 5, -21.6, 0], ['in front of the hall', 0, 0, A], ['inside the hall', 0, -7, A], ['beside the hall', 8, -8, A], ['behind the hall', 4, -15, A], ['over the gate', 0, 29.2, A], ['behind the gate hall', 0, 24.6, A], ['corner over the gate', 17, 29, A], ['wing', 12.5, 10, A], ['roof garden', 16, 2.4, A], ['bridge', 10.2, -1, A], ['back bridge', 10.2, -12.6, A], ['first gallery', 4, -20.9, A], ['tower, first floor', 17.4, -23.5, A], ['behind the tower', 14.6, -26.2, A], ['second gallery', 4, -20.9, B], ['tower, second floor', 17.4, -23.5, B], ['behind the tower up', 14.6, -26.2, B]])) ok(n, can(x, z, h));
for (const [n, x, z] of [['north of the pagoda', -11.3, -34], ['west of the pagoda', -14.2, -31], ['east of the pagoda', -8.4, -31]]) ok(n, can(x, z, B));
ok('not into the air', !can(0, 12, A) && !can(0, -18, B) && !can(5, 29, B) && !can(19, 10, A));
// walls stop him: nowhere he can stand may something thick be drawn through his body
{ const air = G.view.air, bad = {}; let n = 0; for (const [k, q] of seen) { const i = Math.floor(k / 4000) - 400, kk = Math.floor((k % 4000) / 4) - 500, [X, Z] = at(i * C, kk * C); if ([[0, 0], [.3, 0], [-.3, 0], [0, .3], [0, -.3]].every(([e, f]) => air.full(X + e, q + .9, Z + f) && air.full(X + e, q + 1.3, Z + f))) { n++; bad[`${Math.round(i * C)},${Math.round(kk * C)} height ${q.toFixed(1)}`] = 1; } } ok('nobody walks through a wall', n < 1, n + ' ' + Object.keys(bad).slice(0, 12).join('; ')); }
for (const [n, x, z, X, Z] of [['side of the hall', 8, -8, 5, -8], ['back of the hall', 3, -15, 3, -12], ['front of the hall', 4, -2, 4, -5], ['west side of the hall', -8, -8, -5, -8]]) { land(...at(x, z), 0); S.ky = A; await run(.2); await run(2.5, null, () => { G.stick.id = 1; S.yaw = Math.atan2(S.x - at(X, Z)[0], S.z - at(X, Z)[1]); Object.assign(G.stick, { ox: 0, oy: 0, fx: 0, fy: -40, push: 1 }); }); G.stick.id = null; const a = S.x - JA.X, b = S.z - JA.Z; ok(n + ' is a wall', !(Math.abs(a) < 6.9 && b < -3.1 && b > -13.9), `${a.toFixed(1)} ${b.toFixed(1)}`); }
// 2. a real walk, with the running game
const walk = async (name, ...way) => { for (const [x, z] of way) { const [X, Z] = at(x, z); const r = await run(25, () => Math.hypot(S.x - X, S.z - Z) < .35, () => { G.stick.id = 1; S.yaw = Math.atan2(S.x - X, S.z - Z); Object.assign(G.stick, { ox: 0, oy: 0, fx: 0, fy: -40, push: 0 }); }); if (!r) { G.stick.id = null; return ok(name, 0, `stuck at ${(S.x - JA.X).toFixed(1)} ${(S.z - JA.Z).toFixed(1)} ${S.ky} on the way to ${x} ${z}`); } } G.stick.id = null; await run(.2); ok(name, 1, `${(S.x - JA.X).toFixed(1)} ${(S.z - JA.Z).toFixed(1)} height ${(S.ky || 0).toFixed(2)}`); };
const up = h => ok('  height ' + h, Math.abs((S.ky || 0) - h) < .05 && Math.abs(G.folk.lin.position.y - h) < .1, `${S.ky} ${G.folk.lin.position.y}`);
land(...at(.4, 32), 0); await run(.5);
await walk('in through the gate', [.4, 22], [-2.9, 18], [-2.9, 10], [-2, 8]); up(0);
await walk('up the great stair', [-2, 0], [0, -.4]); up(A);
await walk('into the hall and out', [0, -7], [0, -.2]); up(A);
await walk('over the bridge to the east wing', [8.2, -.3], [10.2, -1], [12.6, -1]); up(A);
await walk('round over the gate', [12.6, 24.9], [9.2, 24.6], [9.2, 29.3], [0, 29.3], [-9.2, 29.3], [-9.2, 24.6], [-12.6, 24.9]); up(A);
await walk('west wing to the gallery', [-12.6, -20], [-11, -20.9], [-.5, -20.9]); up(A);
await walk('up inside the gallery', [-.8, -22.5], [-8.6, -22.5]); up(B);
await walk('round the tower to the pagoda', [-9, -21], [-17.2, -20.9], [-17.2, -26], [-14.2, -26.1], [-14.2, -34], [-8.4, -34], [-8.4, -27.6]); up(B);
await walk('back and down', [-12, -27.3], [-14.2, -26.1], [-17.2, -26], [-17.2, -20.9], [-8.7, -20.9], [-8.7, -22.5], [-1.5, -22.5]); up(A);
await walk('down into the back yard', [-1.5, -20.9], [-7.6, -20.9], [-7.6, -19.2], [-.7, -19.2], [0, -17.3]); up(0);
await walk('round the hall on the ground', [10.2, -17.2], [10.2, 2], [6, 11], [.5, 21], [.5, 32]); up(0); ok('not upstairs any more', S.ky == null && !JA.on, `${S.ky} ${JA.on}`);
// 3. places upstairs are not saved, and a taxi or a map trip from up there lands on the street
land(...at(0, 29.3), 0); S.ky = A; await run(2); ok('upstairs stays upstairs', JA.on === 1); const was = String(Q.at); await run(3); ok('not saved upstairs', String(Q.at) === was); land(0, 5, 0); await run(.5); ok('away from there on the ground', !S.ky && !JA.on && Math.abs(G.folk.lin.position.y) < .05);
done();
