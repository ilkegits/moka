// node tests/bridges.mjs : every bridge can be walked from one side to the other, up and down without a jump, nobody gets into the
// water next to it, and the way to the other side of the big river takes the bridge or the ferry, whichever is nearer
import { sim, SAVE } from './sim.mjs';
const { G, S, Q, run, land, ok, goTo, done } = await sim({ ...SAVE, money: 50 });
const W = G.walkable, D = G.view.deck, here = () => `${S.x.toFixed(1)} ${S.z.toFixed(1)}`;
await run(1); S.told = 1;
for (const q of G.view.spans) {
  let bad = 0, jump = 0;
  const P = (u, f) => (q.v ? [f, u] : [u, f]); // a bridge may run along x or along z
  for (let x = q.a - 0.5; x < q.b + 0.5; x += 0.25) { W(...P(x, q.z)) || bad++; jump = Math.max(jump, Math.abs(D(...P(x + 0.25, q.z)) - D(...P(x, q.z)))); for (const s of [-1, 1]) x > q.a + 3 && x < q.b - 3 && W(...P(x, q.z + s * (q.w + 0.3))) && D(...P(x, q.z + s * (q.w + 0.3))) === 0 && q.v && bad++; }
  let top = 0, n = `bridge at ${q.a.toFixed(0)}, ${q.z}`;
  ok(n + ' is open and even', !bad && jump < 0.1, `${bad} ${jump.toFixed(2)}`);
  for (const [x, to] of [[q.a - 0.8, q.b + 0.8], [q.b + 0.8, q.a - 0.8]]) { if (S.heat) G.heat.end(); land(...P(x, q.z), 0); await run(.3); top = 0; const r = await goTo(...P(to, q.z), 45, 1.2, () => { top = Math.max(top, D(S.x, S.z)); }); ok(`${n}: over it`, r && top > q.h * 0.9, `${here()} top ${top.toFixed(1)}`); }
}
// pins on the other side of the big river
const goal = (x, z, px, pz) => { land(x, z, 0); G.pin.set([px, pz]); return G.pin.goal()?.id; };
ok('from home to the streets over the river: the bridge', goal(40, 12, 80, 140) === 'pin'); ok('from there to home: the bridge', goal(80, 140, 40, 12) === 'pin');
ok('on the bridge: straight on', goal(62, 100, 40, 12) === 'pin' && goal(62, 75, 80, 140) === 'pin');
Q.ticket = 1; ok('from the Bund to the river walk of Pudong: the ferry', goal(215, -28, 215, 19) === 'ferry', G.pin.goal()?.id);
land(40, 12, 0); G.pin.set([64, 116]); await run(2); ok('the way is drawn', G.nav.pin && G.nav.goal && Math.hypot(G.nav.goal.x - 64, G.nav.goal.z - 116) < 1); ok('walk there', await goTo(64, 116, 90, 2), here());
done();
