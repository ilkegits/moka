// node tests/spot.mjs [street|home|suzhou|old|moved|sea] : the game opens where you last left off
import { sim, SAVE } from './sim.mjs';
const way = process.argv[2] || 'street';
const AT = { street: [0, 0.5, 1.2, 0.7, ''], home: [140.5, 0.4, 3, 0.2, 'lin'], suzhou: [0, 240, 0.5, 2, ''], old: null, moved: [18, 63.4, 1.2, 0.7, ''], sea: [199, 2, 1.2, 0.7, ''] }[way];
const { G, S, Q, run, land, ok, done } = await sim({ ...SAVE, ...(way === 'sea' ? { map: 2 } : {}), ...(AT ? { at: AT } : {}), su2: way === 'suzhou' || way === 'old' ? 1 : 0 });
await run(1);
if (way === 'moved') ok('a spot from before the town moved: on the Bund', Math.hypot(S.x - 191, S.z + 24.6) < 1 && G.walkable(S.x, S.z), `${S.x.toFixed(1)} ${S.z.toFixed(1)}`);
else if (way === 'sea') {
  ok('a saved spot in the river: on dry ground', G.walkable(S.x, S.z) && Math.hypot(S.x - 199, S.z - 2) < 40, `${S.x.toFixed(1)} ${S.z.toFixed(1)}`);
  const from = [S.x, S.z], far = [0, 1, 2, 3].some((k) => { const a = (k * Math.PI) / 2; return [1, 2, 3].every((r) => G.walkable(from[0] + Math.sin(a) * r, from[1] + Math.cos(a) * r)); });
  ok('and he can walk away', far);
}
else if (AT) { ok('same spot', Math.hypot(S.x - AT[0], S.z - AT[1]) < 0.6, `${S.x.toFixed(2)} ${S.z.toFixed(2)}`); way === 'home' || ok('same way of looking', Math.abs(S.yaw - AT[3]) < 0.05, S.yaw.toFixed(2)); ok('same home', (S.home || '') === AT[4], S.home); ok('on your feet', /third|first/.test(S.mode), S.mode); }
else ok('an old game starts at the station as before', S.z > 215, S.z.toFixed(1));
if (way === 'street') { land(0, -6, 0); await run(2); ok('the new spot is saved', Math.abs(JSON.parse(globalThis.localStorage.getItem('lin-game-2')).at[1] + 6) < 1, JSON.stringify(Q.at)); }
done();
