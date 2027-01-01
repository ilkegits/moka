// node tests/suzhou.mjs : a ticket at the desk, the train to Suzhou, every place there on foot, the train back
import { sim, SAVE } from './sim.mjs';
const { G, S, Q, run, line, say, land, ok, goTo, click, done } = await sim({ ...SAVE, money: 50 });
await run(1); land(280.4, -253.6, 0); await run(.6); ok('ticket desk', S.near?.id === 'rail', S.near?.id); await click('#act'); await run(5);
const spot = id => G.spots.find(s => s.id === id);
await say('我要去苏州。', '扫码'); await run(8); ok('ticket to Suzhou, 10 yuan', Q.su === 1 && Q.money === 40, `${Q.su} ${Q.money}`);
land(272, -263.6, 0); await run(.5); ok('the train can be boarded', spot('train').when()); spot('train').act();
let far = 0; await run(20, () => S.mode === 'third', () => { far = Math.max(far, S.x + 200 * (S.z > 215)); }); ok('arrived in Suzhou', S.z > 215 && S.mode === 'third', `${S.x.toFixed(1)} ${S.z.toFixed(1)}`); ok('ticket used', !Q.su); await run(.5); ok('saved in Suzhou', Q.su2 === 1);
ok('the goal is the train back', G.target()?.id === 'trainback', G.target?.()?.id);
// a way on foot from the station to every place, and some of them really walked
land(0, 240, 0); await run(.3);
for (const [n, x, z] of [['street west', -63, 268], ['street east', 63, 268], ['Hanshan north gate', -35, 269.5], ['pagoda', -35, 276], ['west yard', -50, 291], ['hall terrace', -32, 309.8], ['Hanshan south gate', -35, 331], ['middle bridge', 0, 338.5], ['south quay west', -60, 345.6], ['west bridge', -63.5, 338.5], ['walk', 0, 318], ['Xiyuan gate', 27, 330], ['kings hall', 27, 303.4], ['terrace', 24, 286], ['garden door', 44.5, 295], ['pavilion', 52, 302], ['garden east', 58.6, 306], ['garden south', 52, 319], ['avenue', 27, 322], ['east bridge', 63.5, 338.5], ['station', 0, 240]]) { land(0, 241, 0); const job = G.way.navStart(x, z); G.way.navRun(job); const way = G.way.navPath(job, 0, 241); const e = way?.[way.length - 1]; ok('a way to ' + n, e && Math.hypot(e[0] - x, e[1] - z) < 1.6, e && e.map(v => v.toFixed(1)).join()); }
for (const [n, x0, z0, x, z] of [['the hall terrace', -35, 328, -32, 309.8], ['through the kings hall', 27, 318, 24, 286], ['the pavilion', 44.6, 295, 52, 302], ['over the bridge', 0, 326, 0, 345.6]]) { land(x0, z0, 0); ok('walk to ' + n, await goTo(x, z, 40, 1), `${S.x.toFixed(1)} ${S.z.toFixed(1)}`); }
land(0, 300, 0); const W = G.walkers.filter(w => w.z > 215), was = W.map(w => w.dist), last = [...was], still = W.map(() => 0), worst = W.map(() => 0);
for (let k = 0; k < 1600; k++) { G.step(.05); W.forEach((w, i) => { still[i] = w.dist - last[i] < .001 ? still[i] + 1 : 0; last[i] = w.dist; worst[i] = Math.max(worst[i], still[i]); }); }
const go = W.map((w, i) => [Math.round(w.dist - was[i]), Math.round(worst[i] / 20), +w.x.toFixed(1), +w.z.toFixed(1)]); console.log('metres, longest stop in s, where:', JSON.stringify(go)); ok('people live here', W.length >= 15, W.length); ok('walkers keep going', go.filter(r => r[0] > 0).length >= 12 && go.every(r => !r[0] || r[1] < 9));
land(0, 239.6, 0); await run(.5); spot('trainback').act(); await run(20, () => S.mode === 'third' && S.z < 215); ok('back in Shanghai', Number.isFinite(S.yaw) && S.z < -240 && S.x > 250, `${S.x.toFixed(1)} ${S.z.toFixed(1)}`); await run(.5); ok('saved in Shanghai', !Q.su2);
done();
