// Pictures of the built game, all on one sheet: out/sheet.jpg (the single ones are in out/pics/)
//   node tools/pics.mjs name@x@z@yaw[@height@zoom] ...      up to 12. yaw 0 looks north, 3.14 south, 1.57 west, -1.57 east
//   NIGHT=1 at night, Q='{"money":50}' other save values, MAP=1 also the open map
import fs from 'fs'; import os from 'os'; import path from 'path'; import { execFileSync } from 'child_process'; import { fileURLToPath, pathToFileURL } from 'url'; import pp from 'puppeteer-core';
const L = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), out = path.join(L, 'out/pics'), places = process.argv.slice(2).slice(0, 12); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const exe = [process.env.CHROME, 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(f => f && fs.existsSync(f));
if (!exe) { console.log('no Chrome or Edge found: set CHROME'); process.exit(1); }
const W = 412, H = 850, b = await pp.launch({ executablePath: exe, headless: true, protocolTimeout: 400000, args: ['--mute-audio', '--ignore-gpu-blocklist', '--allow-file-access-from-files'], defaultViewport: { width: W, height: H, deviceScaleFactor: 1, isMobile: true, hasTouch: true } });
const end = async (c) => { await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]).catch(() => { }); b.process()?.kill(); process.exit(c); }; setTimeout(() => { console.log('the game did not finish within 8 minutes: is the laptop busy?'); end(1); }, 480000);
try {
  const p = await b.newPage(), w = ms => new Promise(r => setTimeout(r, ms)), errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 200))); const t0 = Date.now();
  await p.goto(pathToFileURL(path.join(L, '../lin/index.html')).href, { waitUntil: 'domcontentloaded', timeout: 380000 }); await p.waitForFunction('window.READY', { timeout: 380000 }); const ready = Math.round((Date.now() - t0) / 1000);
  await p.evaluate(q => { Object.assign(G.Q, { intro: 1, news: 0 }, q); G.onward(); G.S.told = 1; G.S.nextRing = 1e9; }, { when: process.env.NIGHT ? 'night' : 'day', ...JSON.parse(process.env.Q || '{}') });
  const names = [], save = async n => { const f = `${String(names.length).padStart(2, '0')}-${n.replace(/[^\w-]+/g, '_')}.png`; await p.screenshot({ path: path.join(out, f) }); names.push([f, n]); };
  for (const a of places) { const [n, x, z, yaw = 0, el = .37, zoom = 1.5] = a.split('@'); await p.evaluate((x, z, yaw, el, zoom) => { G.land(x, z, yaw); Object.assign(G.S, { x, z, yaw, el, zoom, d: 3.4 * zoom, r: yaw + Math.PI, told: 1 }); }, +x, +z, +yaw, +el, +zoom); await w(1800); await save(n); }
  if (process.env.MAP) { await p.evaluate(() => G.map()); await w(700); await save('map'); }
  const cols = Math.min(6, names.length), sheet = path.join(L, 'out/sheet.jpg'), s = await b.newPage(); await s.setViewport({ width: cols * W, height: Math.ceil(names.length / cols) * (H + 26) });
  await s.setContent(`<body style="margin:0;background:#fff;color:#000;display:grid;grid-template-columns:repeat(${cols},${W}px);font:16px sans-serif">` + names.map(([f, n]) => `<div><div style="height:26px;padding:3px 6px;box-sizing:border-box">${n.replace(/</g, '')}</div><img style="display:block" src="data:image/png;base64,${fs.readFileSync(path.join(out, f)).toString('base64')}"></div>`).join(''));
  await s.screenshot({ path: sheet, type: 'jpeg', quality: 88 }); console.log(`pictures: out/sheet.jpg (${names.map(n => n[1]).join(', ')}), game ready after ${ready} s` + (errs.length ? '\nPAGE ERRORS: ' + [...new Set(errs)].slice(0, 5).join(' | ') : '')); await end(errs.length ? 1 : 0);
} catch (e) { console.log(String(e).slice(0, 500)); await end(1); }
