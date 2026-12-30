// every place on the map must put Lin down where he can walk away (2 m from where he lands)
import { sim, SAVE } from './sim.mjs';
const t = await sim(SAVE), { G, S, ok, done, run } = t;
const far = () => {
  const x0 = S.x, z0 = S.z, st = 0.1, seen = new Set(['0,0']), q = [[0, 0]];
  if (!G.walkable(x0, z0)) return false;
  while (q.length) {
    const [a, b] = q.pop();
    if (Math.hypot(a, b) * st > 2) return true;
    for (const [c, d] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]])
      if (!seen.has(c + ',' + d) && G.walkable(x0 + c * st, z0 + d * st)) (seen.add(c + ',' + d), q.push([c, d]));
  }
  return false;
};
const stuck = [];
for (const [name, , , a, z, yaw] of G.PLACES) {
  try { typeof a === 'string' ? G.go(G.PEOPLE.find((s) => s.id === a)) : G.land(a, z, yaw); } catch (e) { stuck.push(name + ' ERROR ' + e.message); continue; }
  await run(0.3);
  if (!far()) stuck.push(`${name} (${S.x.toFixed(2)}, ${S.z.toFixed(2)})`);
}
ok('every map place lets Lin walk away', !stuck.length, stuck.join(' | '));
done();
