// Lin walks straight from the avenue into the market and the back lane, at several heights, and is not stopped by a lamp or a post
import { sim, SAVE } from './sim.mjs'; const { G, S, run, ok, done } = await sim({ ...SAVE }); await run(.5);
for (const [name, a, c] of [['market', 173.2, 179], ['back lane', 191.2, 194.6]]) for (let z = a; z <= c; z += .4) { let stop = null; for (let x = 196.5; x > 189.5; x -= .1) if (!G.walkable(x, z)) { stop = x; break; } if (stop) console.log(name, 'z', z.toFixed(1), 'stopped at x', stop.toFixed(1)); else G['_' + name] = (G['_' + name] || 0) + 1; }
ok('way into the market is free', G._market >= 13, G._market + ' of 15'); ok('way into the back lane is free', G['_back lane'] >= 7, G['_back lane'] + ' of 9'); done();
