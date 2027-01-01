// takes a taxi to the places that came on 31 December 2026: is he let out close to them, and can he walk the rest? (No cars on Nanjing Road: to People's Square he walks up from Anfu Road.)
import { sim, SAVE } from './sim.mjs'; const { G, S, run, say, ok, land, line, done } = await sim({ ...SAVE, when: 'day', money: 400 });
for (const [zh, name] of [['淮海路', 'Huaihai Road'], ['武康大楼', 'Wukang Mansion'], ['陆家嘴', 'Skyscrapers'], ['人民广场', "People's Square"]]) {
  land(185.5, -34, 0); await run(2); G.spots.find(s => s.id === 'cab').act(); await say('我去' + zh); await run(60, () => S.mode !== 'talk'); await run(150, () => !S.cab);
  const [, , , x, z] = G.PLACES.find(p => p[0] === name), d = Math.hypot(S.x - x, S.z - z); ok(name, d < (name === "People's Square" ? 70 : 30) && G.walkable(S.x, S.z), `${d.toFixed(0)} m from it | ${line()}`);
  await say('我扫码'); await run(12, () => S.mode !== 'talk'); G.onward();
}
done();
