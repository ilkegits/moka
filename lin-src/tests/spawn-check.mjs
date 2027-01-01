import { sim, SAVE } from './sim.mjs'; const { G, S, run, ok, done, land } = await sim({ ...SAVE }); await run(.5);
// drop him on a grid over the whole town, sea and roofs included: everywhere he must be able to walk off
let n = 0; const bad = [];
for (let x = -140; x <= 300; x += 9) for (let z = -430; z <= 340; z += 9) { land(x, z, 0); n++; const a = [0, 1, 2, 3].some((k) => G.walkable(S.x + Math.sin(k * 1.5708) * .4, S.z + Math.cos(k * 1.5708) * .4)); if (!G.walkable(S.x, S.z) || !a) bad.push([x, z]); }
ok(`${n} drops, nowhere stuck`, !bad.length, JSON.stringify(bad.slice(0, 10)));
done();
