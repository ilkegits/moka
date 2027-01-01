// The kite on the roof, from the first word to the reward: ladder, two floors, the ridge, and both films
import { sim, SAVE } from './sim.mjs'; const m = await sim({ ...SAVE, money: 0 }), { G, S, Q, run, line, land, ok, get, click, goTo, say } = m;
const at = (x, z) => Object.assign(S, { x, z }), walk = async (x, z) => { at(x, z); await run(.4); };
const climb = async (id) => { ok(id + ' is offered', S.near?.id === id, S.near?.id); await click('#act'); await run(12, () => !S.climb); await run(.4); };
await run(1); S.nextRing = 1e9; land(95, -34.9, 0); await run(.5); ok('the girl is there', S.near?.id === 'kt_girl', S.near?.id);
await click('#act'); await run(2); G.tell('好'); await run(2); ok('film before', S.mode === 'film', S.mode); await run(60, () => !S.film); await run(.5); ok('step 1', Q.kt.s === 1 && S.mode === 'third', Q.kt.s + ' ' + S.mode); console.log(line());
ok('girl stands on free ground', G.walkable(95, -34.4)); ok('man stands on free ground', G.walkable(112, -35.1));
await walk(112, -34.6); ok('the old man', S.near?.id === 'kt_man', S.near?.id); await click('#act'); await run(2); G.tell('好'); await run(12, () => Q.kt.s === 2 && S.mode === 'third'); ok('ladder borrowed', Q.kt.s === 2 && S.mode === 'third', Q.kt.s + ' ' + S.mode);
ok('foot of the ladder is free', G.walkable(104.8, -30.1)); await walk(104.8, -30.5); await climb('kt_up0'); ok('first floor', S.up === 1 && S.ky === 3.3, S.up + ' ' + S.ky);
// the floor is a room: in to the back, never through the railing or a table, through to the houses on both sides
ok('into the room', await goTo2(104.8, -26.6)); await push(0, -1, 3); ok('the railing holds', S.z >= -28.95 && S.up === 1 && S.ky === 3.3, S.z.toFixed(2));
ok('to the silk end', await goTo2(112.8, -28)); ok('through to the last house', await goTo2(100.8, -28) && await goTo2(88.8, -28) && await goTo2(79.2, -28));
await goTo2(92, -28); await push(0, 1, 3); ok('the table holds', S.z < -26.9, S.z.toFixed(2));
ok('to the next ladder', await goTo2(90.5, -28.5)); await climb('kt_up1'); ok('second floor', S.up === 2 && S.ky === 6.1, S.up);
ok('to the back wall', await goTo2(95, -27)); await goTo2(95, -28.2); ok('to the roof ladder', await goTo2(99, -28.5)); await climb('kt_up2'); ok('on the roof', S.up === 3 && S.ky > 9 && S.ky < 10, S.ky.toFixed(2));
ok('up to the ridge', await goTo2(98, -27.25) && S.ky > 10.4, S.ky.toFixed(2)); ok('down the back a little', await goTo2(96, -26.2) && S.ky < 10.6 && S.ky > 9.2, S.ky.toFixed(2)); await goTo2(95, -27.25);
await push(0, -1, 5); ok('over the edge: in the street', !S.up && S.ky == null && !S.fall && G.walkable(S.x, S.z) && S.z < -29, [S.x, S.z].map((v) => v.toFixed(1)).join(' ')); await run(.5);
// and up again, this time over the back
const again = async () => { await walk(104.8, -30.5); await climb('kt_up0'); await goTo2(90.5, -28.5); await climb('kt_up1'); await goTo2(99, -28.5); await climb('kt_up2'); await goTo2(98, -27.25); };
await again(); await push(0, 1, 5); ok('over the back: in the street too', !S.up && G.walkable(S.x, S.z) && S.z < -29, S.z.toFixed(1));
await again(); await push(1, 0, 6); ok('off the end: onto the lower roof', S.up === 3 && S.ky > 5.9 && S.ky < 8.3, S.ky?.toFixed(2)); await push(0, -1, 5); ok('and down', !S.up, S.up);
await again(); ok('along the ridge', await goTo2(91.2, -27.25)); ok('kite is offered', S.near?.id === 'kt_take', S.near?.id); console.log(line());
await click('#act'); await run(1); ok('film after', S.mode === 'film', S.mode); await run(60, () => !S.film); await run(3); ok('done and paid', Q.kt.s === 3 && Q.money === 40 && !S.up && S.ky == null && S.mode === 'third' && G.walkable(S.x, S.z), `${Q.kt.s} ${Q.money} ${S.up} ${S.mode}`);
m.done();
function stick(dx, dz) { const a = Math.PI + S.yaw - Math.atan2(dx, dz); Object.assign(G.stick, { id: 1, ox: 0, oy: 0, fx: Math.sin(a) * 60, fy: -Math.cos(a) * 60, push: 0 }); }
function free() { Object.assign(G.stick, { id: null, push: 0, fx: undefined }); }
async function goTo2(x, z) { const r = await run(25, () => Math.hypot(S.x - x, S.z - z) < .3 || S.fall, () => stick(x - S.x, z - S.z)); free(); await run(.3); return r && !S.fall; }
async function push(dx, dz, sec) { await run(sec, () => !S.up, () => stick(dx, dz)); free(); await run(1.5); }
