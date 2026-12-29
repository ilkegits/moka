import { sim, SAVE } from './sim.mjs'; const m = await sim({ ...SAVE, fined: 1 }), { G, S, Q, run, line, say, land, ok, goTo, get, click } = m; await run(1);
const lap = async (pts, sec) => { const t = m.now(); for (const [x, z] of pts) { if (!S.heat || S.heat.got) break; await goTo(x, z, 40, 1.5, () => !S.heat || S.heat.got || m.now() - t > sec * 1000); } return ((m.now() - t) / 1000).toFixed(0) + ' s, cops ' + (S.heat?.cops.length ?? '-') + (S.heat?.got ? ', caught' : ''); };
land(-12, 18, 0); await run(1); G.heat.start('bump'); console.log(await lap([[-54, 17], [-54, -20], [0, -22], [19.5, 0], [19.5, 36], [-19, 36]], 100)); ok('away on foot, on the run', !S.heat && Q.away === 1, line()); if (S.heat) { await run(9, () => S.heat?.got); await say('微信支付'); await run(5, () => !S.heat); }
// a bike into Yu Garden
land(-60, 38.4, -1.57); await run(1); G.S.near = null; const b = G.bikes?.() ; await click('#act'); console.log(line(), 'near', S.near?.id); 
{ const bike = m.G.PEOPLE.find(s => s.id === 'bike'); land(...(() => { const [x, z] = bike.at(); return [x + .6, z]; })()); await run(.5); console.log('near', S.near?.id); await click('#act'); ok('on a bike', !!S.bike); }
{ S.calm = 0; await goTo(-62, 37.5, 60, 1.5); await goTo(-69, 37.5, 12, 1, () => S.heat); } ok('garden with a bike: chase', S.heat?.why === 'yard', line()); await lap([[-69, 46], [-80, 46], [-69, 38], [-60, 38], [0, 37], [40, 37]], 80); await run(12, () => !S.heat || S.heat.got); ok('over (away or caught)', !S.heat || S.heat.got, line() + ' bike ' + !!S.bike); if (S.heat) { await say('微信支付'); await run(5, () => !S.heat); }
// indoors
land(-.36, 19.6, 0); await run(8); G.heat.start('bump', [3, 18]); await run(.5); G.want.enter('lin'); ok('door shut while they see you', !S.home); S.heat.cops.forEach(c => { c.w.x = -40; c.w.z = 18; }); S.heat.eye = 0; G.heat.sees(S.heat.cops[0].w); G.want.enter('lin'); ok('door open when nobody sees', S.home === 'lin'); await run(12, () => !S.heat); ok('hidden indoors: over', !S.heat, line());
// clothes
land(-12, 18, 0); await run(1); G.want.enter('lin'); await run(1);
// a taxi not paid
land(-12, 18, 0); await run(2); S.owe = 12; S.owed = 'taxi'; await run(.3); ok('taxi not paid: chase and debt', S.heat?.why === 'fare' && Q.debt === 1, line()); G.heat.end(); Q.debt = 1; await run(1); G.taxi.who = 'driver'; G.meet(G.PEOPLE.find(s => s.id === 'cab')); await say('对不起', '微信支付'); ok('the next driver wants 20 first', Q.debt === 0, line()); await say('豫园'); await run(40, () => S.mode === 'talk' || S.mode === 'third'); console.log(line()); G.onward(); m.done();
