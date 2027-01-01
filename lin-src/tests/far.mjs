// the far view: where a wall stops the lens, a pinch out takes it further, from every side; in again, or away, ends it
import { sim, SAVE } from './sim.mjs'; const { G, S, run, ok, done } = await sim({ ...SAVE, when: 'day' }); await run(.5); S.nextRing = 1e9;
const { wide, zoomBy, rc, halls } = G.view, c = G.cam.position, far = () => Math.hypot(c.x - S.x, c.z - S.z, c.y - (S.ky || 0) - 1.16);
const pinch = async (k, n) => { for (let i = 0; i < n; i++) { zoomBy(k); await run(.15); } await run(1.5); };
const round = async () => { let least = 99; for (let a = 0; a < 6.28; a += .8) { S.yaw = a; S.look_ = .8; await run(.4); least = Math.min(least, far()); } return least; };
const places = [...[['temple hall', 0, -8, 3.6], ['temple gate', 0, 27, 0], ['temple, behind the hall', 2, -14.8, 3.6], ['temple gallery', 4, -20.6, 3.6]].map(([n, x, z, k]) => [n, () => { G.land(x + 56, z - 319, 0); S.ky = k || null; }]), ...halls.map((h, i) => ['hall ' + i, () => G.land((h.x0 + h.x1) / 2, (h.z0 + h.z1) / 2, 0)]), ['supermarket', () => G.land(25, 5, -1.57)], ...Object.keys(G.HOME).slice(0, 3).map((id) => ['home ' + id, () => G.enter(id)])];
for (const [name, go] of places) {
  S.zoom = 1.5; S.el = .36; go(); await run(1.5);
  const before = wide.on, near = await round(); S.yaw = 0; await run(1);
  await pinch(1.15, 18); const on = wide.on, least = await round();
  await pinch(.85, 30); const off = wide.on;
  ok(name, !before && on && least > 14 && !off, `nearest before ${near.toFixed(1)} m, far view nearest ${least.toFixed(1)} m, ${before}/${on}/${off}`);
}
S.zoom = 1.5; G.land((halls[0].x0 + halls[0].x1) / 2, (halls[0].z0 + halls[0].z1) / 2, 0); await run(1.5); await pinch(1.15, 18); const was = wide.on; G.land(25, 5, 0); await run(.5);
ok('gone after a jump', was && !wide.on && S.zoom < 2, `${was} ${wide.on} zoom ${S.zoom.toFixed(2)}`);
done();
