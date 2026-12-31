// node tests/look.mjs: two fingers look freely, everywhere (ilkem, 31 December 2026): up to the corners of a hall and down again,
// exactly as far as the fingers go, and nothing moves by itself afterwards. Small things that stand free never move the camera
import * as THREE from 'three'; import { sim, SAVE } from './sim.mjs'; const { G, S, run, ok, done } = await sim({ ...SAVE, when: 'day' }); await run(.5); S.nextRing = 1e9;
const { arm, air, lookFingers } = G.view, c = G.cam, up = () => Math.asin(c.getWorldDirection(new THREE.Vector3()).y);
const slide = async (by, sec) => { const n = Math.round(sec * 30); for (let k = 0; k < n; k++) { S.look_ = .8; lookFingers(by / n); await run(.03); } };
for (const [name, x, z, yaws] of [['hall of the kings', 27, 302, [0, .8, 1.57, 3.14, -2]], ['hall of the Buddha', -34.5, 303.2, [0, .7, -.8]], ['yard of the temple', 27, 316, [0, 2]], ['Shanghai', 0, 12, [0, 1.5, 3.1]]]) {
  let worst = 0, drift = 0, high = 9, low = -9, zoom = 0, near1 = 9;
  for (const yaw of yaws) { G.land(x, z, yaw); Object.assign(S, { x, z, yaw, el: .37, zoom: 1.5 }); arm.hall = .5; await run(1); await slide(-2, .8); const top = up(); near1 = Math.min(near1, S.d); high = Math.min(high, top);
    const d = S.d, y = S.yaw; await run(2); drift = Math.max(drift, Math.abs(up() - top), Math.abs(S.yaw - y)); zoom = Math.max(zoom, Math.abs(S.d - d));
    const a = up(); await slide(.4, .4); worst = Math.max(worst, Math.abs(a - up() - .4)); await slide(2.4, 1); low = Math.max(low, up()); }
  ok(name, high > .6 && zoom < .5 && low < -1.2 && worst < .06 && drift < .02, `up to ${high.toFixed(2)}, down to ${low.toFixed(2)}, off by ${worst.toFixed(3)}, moves by itself ${drift.toFixed(3)}, nearest looking up ${near1.toFixed(1)}, distance changes ${zoom.toFixed(2)} m`);
}
ok('free things', air.props.length > 50, air.props.length + ' small things fade instead of pushing the camera');
// round the burners, lanterns and benches of both temples: the distance stays the same
const near = air.props.filter(p => p.z > 285 && p.z < 335 && Math.abs(p.x) < 62 && p.h > .9); let pushed = 0, n = 0;
for (const p of near) for (const a of [0, 1.57, 3.14, 4.71]) { const x = p.x - Math.sin(a) * (p.w + .9), z = p.z - Math.cos(a) * (p.w + .9); if (!G.walkable(x, z)) continue; const f = { x, y: 1.16 + G.view.deck(x, z), z }; n++; const l = p.w + 1; pushed += G.view.freeWay(f, a, .2, l) < l; }
ok('nothing small pushes', pushed / n < .12, `${pushed} of ${n} places in the temples`);
done();
