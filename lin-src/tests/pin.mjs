// node tests/pin.mjs : a tap on the map drops a pin and never moves you; the blue way leads there, also to the other town
import { sim, SAVE } from './sim.mjs';
const { G, S, Q, run, line, land, ok, goTo, click, get, done } = await sim({ ...SAVE, money: 50 });
const M = G.pin.MAP, here = () => `${S.x.toFixed(1)} ${S.z.toFixed(1)}`;
// a tap on the big map at a place in the town (the pretend page is 390 by 844)
const tap = (x, z) => G.pin.tap({ target: { closest: () => null }, clientX: ((x - M.x0) / (M.x1 - M.x0)) * 390, clientY: ((z - M.z0) / (M.z1 - M.z0)) * 844 });
await run(1); land(280.4, -253.6, 0); await run(.6); S.told = 1;
const was = here(); G.map(); await run(.3); ok('the map is open', S.mode === 'map', S.mode); ok('it asks for a pin', /drop a pin/.test(get('#mapsay').textContent), get('#mapsay').textContent);
tap(0, 0); ok('a pin is there', !!Q.pin && Math.hypot(Q.pin[0], Q.pin[1]) < 8, JSON.stringify(Q.pin)); ok('you did not move', here() === was, here()); ok('the map stays open', S.mode === 'map');
ok('the map shows the pin', /<em /.test(get('#pins').innerHTML)); ok('a blue line', /class="pin"/.test(get('#pins').innerHTML)); ok('metres', /m to your pin/.test(get('#mapsay').textContent), get('#mapsay').textContent);
ok('saved', JSON.parse(globalThis.localStorage.getItem('lin-game-2')).pin?.length === 2);
get('#close').onclick?.(); await run(2); ok('walking again', S.mode === 'third', S.mode); ok('the way leads to the pin', G.nav.pin && G.nav.goal && Math.hypot(G.nav.goal.x - Q.pin[0], G.nav.goal.z - Q.pin[1]) < 1, line()); ok('a blue line at the top', get('#far').innerHTML.length > 0 && S.blue, get('#far').innerHTML.slice(-40));
const [px, pz] = Q.pin; ok('walk there', await goTo(px, pz, 200, 1.5, () => { if (S.heat) G.heat.end(); }), here()); await run(.5); ok('the pin is gone on arrival', !Q.pin, JSON.stringify(Q.pin)); ok('and the blue with it', !S.blue && !G.nav.pin);
// the other town: in the corner of the map
if (S.heat) G.heat.end(); await run(.5); G.map(1); await run(.3); ok('the Suzhou map', M.z0 > 215, M.z0 + ' ' + S.mode); ok('you are not on it', !/<s /.test(get('#pins').innerHTML));
tap(0, 250); ok('a pin in Suzhou', Q.pin && Q.pin[1] > 215, JSON.stringify(Q.pin)); ok('it says the train', /in Suzhou/.test(get('#mapsay').textContent), get('#mapsay').textContent);
get('#close').onclick?.(); await run(2); ok('first to buy a ticket', G.pin.goal()?.id === 'rail', G.pin.goal()?.id);
Q.su = 1; G.pin.set(Q.pin); ok('with a ticket, to the train', G.pin.goal()?.id === 'train', G.pin.goal()?.id);
land(0, 240, 0); await run(1); ok('in Suzhou the way is to the pin itself', G.pin.goal()?.id === 'pin');
G.map(0); await run(.3); tap(0, 0); ok('a pin in Shanghai from Suzhou', Q.pin && Q.pin[1] < 215); get('#close').onclick?.(); await run(2); ok('first the train back', G.pin.goal()?.id === 'trainback', G.pin.goal()?.id); ok('a way to it', !!G.nav.goal && G.nav.goal.z > 215);
// a tap on the pin takes it away
G.map(); await run(.3); G.pin.tap({ target: { closest: s => s === 'em' ? {} : null } }); ok('tap on the pin removes it', !Q.pin);
done();
