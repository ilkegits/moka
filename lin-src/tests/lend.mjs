// with no money at all, no shop leaves you stuck: what a mission needs is lent to you
import { sim, SAVE } from './sim.mjs'; const m = await sim({ ...SAVE, money: 0, active: ['uncle'], r: { uncle: 0 } }), { G, S, Q, run, land, ok, get, click } = m;
const open = async (id) => { const s = G.PEOPLE.find((p) => p.id === id), [x, z] = s.at(); Q.money = 0; G.meet(s); await run(2); return Q.money; };
await run(1); S.nextRing = 1e9; let got = await open('tea'); ok('a drink for the uncle: the tea shop', got >= 8, got); m.done();
