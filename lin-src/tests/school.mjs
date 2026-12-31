// node tests/school.mjs [home|school] : the school run in Suzhou from the phone call to the drawing.
// home: buys the bun, goes back for the homework, finds Lele by the arrow of his bag, says yes. school: says no to everything.
import { sim, SAVE } from './sim.mjs';
const way = process.argv[2] || 'home', nice = way === 'home';
const { G, S, Q, run, line, say, land, ok, goTo, click, get, done } = await sim({ ...SAVE, money: 20, su2: 1 });
const must = (n, v, m) => { ok(n, v, m); v || done(); }; const Z = 230, spot = id => G.PEOPLE.find(s => s.id === id), at = () => `${S.x.toFixed(1)} ${(S.z - Z).toFixed(1)}`, near = async (id, sec = 1) => { await run(sec, () => S.near?.id === id); return S.near?.id === id; };
const talkTo = async (id, ...zs) => { must(`${id} is offered`, await near(id), `${S.near?.id} ${at()}`); await click('#act'); await say(...zs); await run(14, () => S.mode !== 'talk'); await run(.3); };
await run(1); ok('starts in Suzhou', S.z > 215, at());
// she calls by herself
await run(16, () => S.ring); ok('Yun calls', S.ring?.who === 'sc_yun', S.ring?.who); G.phone.answer(); await run(1); await say('我在苏州', '好的'); await run(14, () => S.mode !== 'talk'); ok('step 1', Q.sc.s === 1 && Q.sc.on === 1 && S.mode === 'third', `${Q.sc.s} ${S.mode}`);
ok('the arrow points to Yun', G.target()?.id === 'sc_yun', G.target()?.id); console.log(line());
land(0, 340 + 8, 0); await run(.3); ok('walk to Yun', await goTo(-34.4, 149.4 + Z, 60, .5), at());
await talkTo('sc_yun', '我送他去学校'); must('Lele comes with you', Q.sc.s === 2 && S.mate?.id === 'sc_lele', `${Q.sc.s} ${S.mate?.id}`);
const lele = G.folk.sc_lele, gap = () => Math.hypot(lele.position.x - S.x, lele.position.z - S.z); let far = 0; const heard = new Set();
const walk = async (x, z, sec = 60, near = 1) => goTo(x, z + Z, sec, near, () => { far = Math.max(far, gap()); for (const k in S.scSaid || {}) heard.add(k); return S.mate?.wait; }).then(r => { if (!r) { const w = Object.entries(G.folk).map(([n, f]) => [n, Math.hypot(f.position.x - S.x, f.position.z - S.z), f.position.x.toFixed(1), (f.position.z - Z).toFixed(1), f.walk?.go]).filter(a => a[1] < 4); console.log('  STOPPED', at(), S.mode, 'v', S.v, 'ring', S.ring?.who, 'heat', !!S.heat, JSON.stringify(w), line()); } return r; });
await walk(13, 134); must('he stops at the breakfast cart', S.mate?.wait === 1 && Q.sc.s === 2, `${at()} wait ${S.mate?.wait}`); ok('he stayed close', far < 3.2, far.toFixed(1)); ok('he asked something', heard.size > 0, [...heard].join());
ok('no train while he is with you', (spot('trainback').act(), await run(.3), S.z > 215 && S.mode === 'third'));
const mode = async () => { ok('walk up to him', await near('sc_lele') || (await goTo(lele.position.x, lele.position.z, 8, 1.2), await near('sc_lele')), S.near?.id); };
await mode(); const m0 = Q.money; await talkTo('sc_lele', ...(nice ? ['可以', '一个包子'] : ['不行'])); ok(nice ? 'one bun, 2 yuan' : 'no bun', Q.money === m0 - (nice ? 2 : 0) && !S.mate.wait, `${m0} ${Q.money}`);
await walk(25, 135); must('he stops near the gate', Q.sc.s === 3 && S.mate?.wait === 1, `${Q.sc.s} ${at()}`); await mode();
await talkTo('sc_lele', nice ? '我们回家拿吧' : '我们去学校吧'); ok('next step', Q.sc.s === (nice ? 4 : 5), Q.sc.s);
if (nice) { ok('arrow to the door', G.target()?.id === 'sc_door'); ok('back home', await walk(-34, 148.4, 90)); ok('door', await near('sc_door'), S.near?.id); await click('#act'); await run(.5); ok('has the homework', Q.sc.hw === 1 && Q.sc.s === 5); }
ok('to the teacher', await walk(27, 134.9, 90, .5)); await talkTo('sc_teach', '我是他妈妈的朋友', ...(nice ? ['作业在这里'] : ['他没有作业', '他忘了']), '好的'); must('he goes in', Q.sc.s === 6 && !S.mate, `${Q.sc.s} ${S.mate?.id}`);
await run(20, () => lele.position.x < -300); ok('he is inside', lele.position.x < -300);
await walk(18.4, 134.6); ok('bench', await near('sc_bench'), S.near?.id); await click('#act'); await run(3); must('four o clock', Q.sc.s === 7 && S.mode === 'third', `${Q.sc.s} ${S.mode}`);
ok('no child is offered before the teacher spoke', !spot('sc_k0').when() && !spot('sc_lele').when()); await walk(27, 134.9, 60, .5); await talkTo('sc_teach', '我来接乐乐'); ok('the clue', Q.sc.ask === 1); ok('no arrow', !G.target(), G.target()?.id);
for (let k = 0; k < 4; k++) { const [x, z] = spot('sc_k' + k).at(); ok(`child ${k} can be reached`, await goTo(x, z, 40, 1.15), at()); ok(`child ${k}`, await near('sc_k' + k), S.near?.id); if (k < 1 || nice) { await talkTo('sc_k' + k, '你是乐乐吗'); ok('not Lele', Q.sc.s === 7 && S.mode === 'third'); } }
{ const [x, z] = spot('sc_lele').at(); ok('to Lele', await goTo(x, z, 40, 1.2)); } ok('the button does not say his name', spot('sc_lele').say === 'Talk to the child'); await talkTo('sc_lele'); must('found', Q.sc.s === 8 && S.mate?.id === 'sc_lele', Q.sc.s);
ok('home again', await walk(-34.4, 149.4, 90, .5)); const m1 = Q.money; ok('Yun', await near('sc_yun'), S.near?.id); await click('#act'); await say('今天很好', nice ? '好，我明天来' : '明天我不能来'); await run(14, () => S.mode !== 'talk');
ok('the end', Q.sc.s === 9 && Q.sc.end === (nice ? 'yes' : 'no') && Q.money === m1 + 40, `${Q.sc.s} ${Q.sc.end} ${Q.money - m1}`); ok('the drawing is on the card', /img class="old"/.test(get('#hint').innerHTML)); get('#ok').onclick?.(); await run(1); ok('back on the street', S.mode === 'third' && !S.mate && !Q.sc.on, S.mode);
await run(50); ok('a message later', Q.ph.m.some(m => m.l === (nice ? 'SC_s1' : 'SC_s2'))); await goTo(-34.4, 149.4 + Z, 20, .5); ok('they are at home', ['sc_yun', 'sc_lele'].includes(S.near?.id), S.near?.id);
done();
