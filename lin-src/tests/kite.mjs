// The kite on the roof, from the first word to the reward: ladder, two floors, the ridge, and both films
import { sim, SAVE } from './sim.mjs'; const m = await sim({ ...SAVE, money: 0 }), { G, S, Q, run, line, land, ok, get, click, goTo, say } = m;
const at = (x, z) => Object.assign(S, { x, z }), walk = async (x, z) => { at(x, z); await run(.4); };
const climb = async (id) => { ok(id + ' is offered', S.near?.id === id, S.near?.id); await click('#act'); await run(12, () => !S.climb); await run(.4); };
await run(1); S.nextRing = 1e9; land(-76, 15.8, 0); await run(.5); ok('the girl is there', S.near?.id === 'kt_girl', S.near?.id);
await click('#act'); await run(2); G.tell('好'); await run(2); ok('film before', S.mode === 'film', S.mode); await run(60, () => !S.film); await run(.5); ok('step 1', Q.kt.s === 1 && S.mode === 'third', Q.kt.s + ' ' + S.mode); console.log(line());
ok('girl stands on free ground', G.walkable(-76, 16.6)); ok('man stands on free ground', G.walkable(-59, 15.9));
await walk(-59, 16.4); ok('the old man', S.near?.id === 'kt_man', S.near?.id); await click('#act'); await run(2); G.tell('好'); await run(6, () => Q.kt.s === 2 && S.mode === 'third'); ok('ladder borrowed', Q.kt.s === 2 && S.mode === 'third', Q.kt.s + ' ' + S.mode);
ok('foot of the ladder is free', G.walkable(-60, 20.9)); await walk(-60, 20.4); ok('put up', S.near?.id === 'kt_up0', S.near?.id); await click('#act'); await run(.6); await climb('kt_up0'); ok('first floor', S.up === 1 && S.ky === 3.3, S.up + ' ' + S.ky);
// walk the balcony with the keys' way of walking: it stops at the ends and at the rail
ok('to the far end', await goWalk(-80.6)); await climb('kt_up1'); ok('second floor', S.up === 2, S.up);
ok('to the roof ladder', await goWalk(-72)); await climb('kt_up2'); ok('on the roof', S.up === 3, S.up);
ok('along the ridge', await goWalk(-79.8)); ok('kite is offered', S.near?.id === 'kt_take', S.near?.id); console.log(line());
await click('#act'); await run(1); ok('film after', S.mode === 'film', S.mode); await run(60, () => !S.film); await run(3); ok('done and paid', Q.kt.s === 3 && Q.money === 40 && !S.up && S.ky == null && S.mode === 'third' && G.walkable(S.x, S.z), `${Q.kt.s} ${Q.money} ${S.up} ${S.mode}`);
m.done();
async function goWalk(x) {
  // a finger slid to the left or right: upstairs the camera looks from the street, so screen right is west
  Object.assign(G.stick, { id: 1, ox: 0, oy: 0, fx: x < S.x ? 90 : -90, fy: 0, push: 1 });
  const r = await run(30, () => Math.abs(S.x - x) < .25); Object.assign(G.stick, { id: null, push: 0, fx: undefined }); await run(.5); return r;
}
