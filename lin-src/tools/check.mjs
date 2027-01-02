// One command for the whole check: builds the game, runs the tests that fit, prints a short answer. Full logs: out/check/
//   node tools/check.mjs                      the tests that fit the changed files
//   node tools/check.mjs camera trees         these areas (see AREAS) or single tests
//   node tools/check.mjs --all                everything; takes long, run it in the background
//   node tools/check.mjs --list               only says what would run
//   node tools/check.mjs ... --pic gate@-40@17@0 yard@-40@7@0     and one sheet of pictures: out/sheet.jpg (see pics.mjs)
//   --pic with nothing before it: pictures only, no tests. --auto --pic ...: the tests that fit the changed files as well
import { execFileSync, spawn } from 'child_process'; import fs from 'fs'; import os from 'os'; import path from 'path'; import { fileURLToPath } from 'url';
const L = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), LOG = path.join(L, 'out/check'), git = (...a) => execFileSync('git', a, { cwd: L, encoding: 'utf8' }).trim();

// area: [files it covers, its tests]
const AREAS = {
  camera: [/^src\/(42-camera|42-hidden|70-|80-)/, ['view 7 streets', 'view 7 temples', 'corner', 'ride', 'look', 'far', 'rooms']],
  rooms: [/^src\/(32-|42-room)/, ['rooms', 'far']],
  temple: [/^src\/(39-jingan|42-temple)/, ['temple', 'temple-view 1.5', 'temple-view 2', 'temple-view 1.5 RUN=1', 'temple-view 2 RUN=1']],
  suzhou: [/^src\/(39-suzhou|86-suzhou)/, ['suzhou', 'pingjiang', 'view 7 temples', 'ground']],
  school: [/^src\/(39-suzhou-school|96-school)/, ['school home', 'school school']],
  map: [/^(src\/(05-|06-|40-|44-)|tools\/(city|creek|avenues))/, ['ground', 'bridges', 'landing', 'spawn-check', 'cars', 'taxi', 'spot old', 'spot moved', 'spot sea']],
  trees: [/^src\/38-trees/, ['trees 1', 'trees 2', 'cars', 'ground']],
  yu: [/^src\/(37-|38-garden|38-yu)/, ['yu 1', 'yu 2', 'kite', 'ground']],
  nanjing: [/^src\/38-nanjing/, ['nanjing', 'square', 'ground']],
  square: [/^src\/38-square/, ['square', 'nanjing', 'ground']],
  pudong: [/^src\/(39-market|38-lujiazui|34-|35-|36-)/, ['market', 'gate', 'ground', 'landing']],
  places: [/^src\/(10-|30-|31-|33-|38-huaihai|38-madang)/, ['ground', 'landing', 'view 7 streets']],
  traffic: [/^src\/(39-traffic|86-taxi)/, ['cars', 'taxi']],
  pin: [/^src\/(45-|46-|90-)/, ['pin', 'spot street', 'spot home', 'spot suzhou', 'spot old', 'spot moved', 'spot sea', 'landing', 'spawn-check']],
  chases: [/^src\/(95-heat|86-rules|86-bikes|43-)/, ['heat', 'courier-ride', 'speed']],
  courier: [/^src\/96-courier/, ['courier', 'courier-ride']],
  shops: [/^src\/(5\d-|88-meet|97-)/, ['lend', 'haggle', 'market']],
  eating: [/^src\/92-/, ['hand']],
  kite: [/^src\/96-kite/, ['kite']],
  twin: [/^src\/98-/, ['twin', 'opening']],
  story: [/^src\/(2\d-|8[2-57]-|88-hair|89-|9[134]-|99-)|^(page\.html|style\.css|data\/|package)/, ['opening', 'old-saves 0', 'old-saves 1', 'old-saves 2', 'lend', 'landing']],
};
// Failed on the live version too when this was written. Still run and still shown, but not counted as broken by this change.
// Compare with the live version when a line here turns up in a place you touched. Take a line out once it is fixed.
const KNOWN = { 'courier-ride': /./, 'old-saves': /./, 'spot suzhou': /same way of looking/, heat: /away on foot/ };

const argv = process.argv.slice(2), cut = argv.indexOf('--pic'), pics = cut < 0 ? [] : argv.slice(cut + 1).filter(a => a.includes('@')), rest = (cut < 0 ? argv : argv.slice(0, cut)), want = rest.filter(a => !a.startsWith('--'));
const files = fs.readdirSync(path.join(L, 'tests')).filter(f => f.endsWith('.mjs') && !/^(sim|build)\./.test(f)).map(f => f.slice(0, -4));
let jobs = [], why = '';
if (rest.includes('--all')) { jobs = Object.values(AREAS).flatMap(a => a[1]); jobs.push(...files.filter(f => !jobs.some(j => j.split(' ')[0] === f))); why = 'everything'; }
else if (want.length) { for (const w of want) { if (AREAS[w]) jobs.push(...AREAS[w][1]); else if (files.includes(w.split(' ')[0])) jobs.push(w); else { console.log(`No area or test called "${w}". Areas: ${Object.keys(AREAS).join(' ')}. Tests: ${files.join(' ')}`); process.exit(2); } } why = want.join(', '); }
else if (pics.length && !rest.includes('--auto')) why = 'PICTURES ONLY, no test runs. For both, put --auto or an area before --pic';
else {
  const since = git('merge-base', 'HEAD', 'origin/main');
  const changed = [...new Set([...git('diff', '--name-only', '--relative', since).split('\n'), ...git('ls-files', '--others', '--exclude-standard').split('\n')])].filter(Boolean);
  const code = changed.filter(f => /^(src|tests|data)\/|^tools\/(city|creek|avenues)|^(page\.html|style\.css|build\.mjs|package)/.test(f));
  for (const f of code) { const hit = Object.values(AREAS).filter(a => a[0].test(f)); hit.forEach(a => jobs.push(...a[1])); const t = f.match(/^tests\/(.+)\.mjs$/)?.[1]; if (t && files.includes(t)) jobs.push(t); else if (!hit.length) { jobs.push('opening', 'landing'); console.log(`no area for ${f}: add it to AREAS`); } }
  why = code.length ? 'changed: ' + code.join(' ') : 'no game file changed since origin/main';
}
jobs = [...new Set(jobs)];
console.log(why + (jobs.length ? `\n${jobs.length} tests: ${jobs.join(', ')}` : ''));
if (rest.includes('--list')) process.exit(0);

// one check at a time on this computer, also across sessions: two at once run out of memory
const LOCK = path.join(os.tmpdir(), 'lin-check.lock'), alive = () => { try { process.kill(+fs.readFileSync(LOCK, 'utf8'), 0); return true; } catch { return false; } };
const take = () => { try { fs.writeFileSync(LOCK, String(process.pid), { flag: 'wx' }); return true; } catch { if (alive()) return false; fs.rmSync(LOCK, { force: true }); return null; } };
for (let got = take(), told = 0; !got; got = take()) if (got === false) { told++ || console.log('another check is running, waiting for it'); await new Promise(r => setTimeout(r, 3000)); }
process.on('exit', () => { try { if (+fs.readFileSync(LOCK, 'utf8') === process.pid) fs.rmSync(LOCK); } catch { } }); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(130));

fs.rmSync(LOG, { recursive: true, force: true }); fs.mkdirSync(LOG, { recursive: true });
const node = (args, env = {}) => execFileSync(process.execPath, args, { cwd: L, encoding: 'utf8', env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
try { console.log('build: ' + node(['build.mjs']).slice(0, 600)); if (jobs.length) node(['tests/build.mjs']); } catch (e) { console.log('BUILD FAILED\n' + String(e.stderr || e).slice(0, 1500)); process.exit(1); }

const t0 = Date.now(), broken = [], known = [], mins = t => Math.round((Date.now() - t) / 1000) + ' s', LIMIT = 15 * 60e3;
const one = job => new Promise(end => {
  const w = job.split(' '), env = Object.fromEntries(w.filter(a => a.includes('=')).map(a => a.split('='))), args = w.slice(1).filter(a => !a.includes('=')), log = path.join(LOG, job.replace(/[^\w.-]+/g, '_') + '.log'), t = Date.now(); let out = '';
  const c = spawn(process.execPath, [path.join('tests', w[0] + '.mjs'), ...args], { cwd: L, env: { ...process.env, ...env } }); c.stdout.on('data', d => out += d); c.stderr.on('data', d => out += d);
  const stop = setTimeout(() => { out += '\nBAD  took longer than 15 minutes'; c.kill(); }, LIMIT);
  c.on('close', code => {
    clearTimeout(stop); fs.writeFileSync(log, out);
    const bad = out.split('\n').filter(l => /^(BAD|CON|ERR)|STUCK/.test(l.trim())), k = KNOWN[job] || KNOWN[w[0]], old = code !== 0 && bad.length && k && bad.every(l => /^BAD/.test(l) && k.test(l));
    if (!code) console.log(`ok     ${job} (${mins(t)})`);
    else { (old ? known : broken).push(job); console.log(`${old ? 'KNOWN ' : 'FAILED'} ${job} (${mins(t)})\n` + (bad.length ? bad : out.trim().split('\n').slice(-6)).slice(0, 8).map(l => '       ' + l.trim().slice(0, 220)).join('\n') + `\n       all of it: ${path.relative(L, log).replaceAll('\\', '/')}`); }
    end();
  });
});
// Every test holds the whole town (about 1.3 GB): a second one only when there is room. speed measures time, so it runs alone.
const alone = jobs.filter(j => j.startsWith('speed')), queue = jobs.filter(j => !alone.includes(j)); let busy = 0;
await new Promise(done => { const more = () => { if (!queue.length && !busy) return done(); while (queue.length && (busy === 0 || busy < 2 && os.freemem() > 2.2e9)) { busy++; one(queue.shift()).then(() => { busy--; more(); }); } }; more(); const again = setInterval(() => queue.length || busy ? more() : clearInterval(again), 5000); });
for (const j of alone) await one(j);

let shot = true;
if (pics.length) try { console.log(node(['tools/pics.mjs', ...pics])); } catch (e) { shot = false; console.log('PICTURES FAILED ' + String(e.stdout || '') + String(e.stderr || e).slice(0, 800)); }
if (jobs.length) console.log(`== ${jobs.length - broken.length - known.length} of ${jobs.length} fine${known.length ? `, known before: ${known.join(', ')}` : ''}${broken.length ? `, BROKEN: ${broken.join(', ')}` : ''} (${mins(t0)})`);
process.exit(broken.length || !shot ? 1 : 0);
