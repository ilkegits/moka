// a bun is in his hand for a moment, then in the bag; Eat brings it back and eats it
import { sim, SAVE } from './sim.mjs'; const m = await sim(SAVE), { S, Q, run, ok, click, get } = m;
// the bag is filled after loading: the pretend clock stands still while the page loads
Q.bag.push({ item: 'meat', n: 2 }); S.cup = 1; await run(.5); ok('in his hand at first', S.cup === 1, S.cup); await run(6); ok('put away', !S.cup, S.cup); ok('still in the bag', Q.bag[0]?.n === 2);
ok('Eat is offered', !get('#eat').hidden); await click('#eat'); await run(1); ok('in his hand to eat', S.cup === 1 && !!S.eat); await run(3); ok('one is eaten', Q.bag[0]?.n === 1, JSON.stringify(Q.bag)); await run(6); ok('put away again', !S.cup); await click('#eat'); await run(4); ok('all eaten, empty hand', !Q.bag.length && !S.cup); m.done();
