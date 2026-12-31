// node build.mjs : puts src/*.js, the data, the pictures and the fonts together into ../lin/
// The files in src/ share one scope and are joined in the order of their numbers.
import { build } from 'esbuild';
import { fileURLToPath } from 'url'; import fs from 'fs'; import path from 'path'; import crypto from 'crypto';
const here = path.dirname(fileURLToPath(import.meta.url)), at = (...p) => path.join(here, ...p), out = at('..', 'lin');
const read = (...p) => fs.readFileSync(at(...p), 'utf8'), json = (...p) => JSON.parse(read(...p));
const b64 = f => fs.readFileSync(f).toString('base64');

const lines = json('data/lines.json'), gloss = json('data/gloss.json');
if (fs.existsSync(at('data/lines-new.json'))) Object.assign(lines, json('data/lines-new.json'));
if (fs.existsSync(at('data/gloss-new.json'))) Object.assign(gloss, json('data/gloss-new.json'));
const voices = fs.readdirSync(path.join(out, 'voice')).filter(f => f.endsWith('.mp3')).map(f => f.slice(0, -4));

// checks that catch slips before a player does
const has = new Set(voices), strip = z => z.replace(/[，。！？：、… ]/g, ''), bad = new Set(), mute = [];
for (const [id, l] of Object.entries(lines)) { for (const [z] of l.zh) if (!gloss[strip(z)] && !id.startsWith('w_')) bad.add(strip(z)); if (!has.has(id) && !has.has(id + '.girl')) mute.push(id); }
if (bad.size) console.log('NO MEANING:', [...bad].join(' '));
if (mute.length) console.log('NO VOICE:', mute.length, mute.slice(0, 20).join(' '));

const data = { pinyin: json('data/pinyin.json'), lines, gloss, words: read('data/words.txt'), nouns: read('data/nouns.txt'), phrases: read('data/phrases.txt'), voices: voices.join(' '), stamp: crypto.createHash('sha1').update(voices.map(v => v + fs.statSync(path.join(out, 'voice', v + '.mp3')).size).join()).digest('hex').slice(0, 8) };
const src = fs.readdirSync(at('src')).filter(f => f.endsWith('.js')).sort().map(f => `// ---- ${f}\n` + read('src', f)).join('\n');
fs.mkdirSync(at('.build'), { recursive: true });
fs.writeFileSync(at('.build/data.json'), JSON.stringify(data));
fs.writeFileSync(at('.build/game.js'), `import * as THREE from 'three';\nimport DATA from './data.json';\n` + src);
await build({ entryPoints: [at('.build/game.js')], outfile: path.join(out, 'game.js'), bundle: true, minify: true, format: 'iife', target: 'es2021', charset: 'utf8', legalComments: 'eof', sourcemap: process.argv.includes('--map') ? 'inline' : false });

const tex = Object.fromEntries(fs.readdirSync(at('tex')).sort().map(f => [f.slice(0, -4), 'data:image/png;base64,' + b64(at('tex', f))]));
fs.copyFileSync(at('font/zd.woff2'), path.join(out, 'zd.woff2'));
const range = [...json('font/zd.json')].map(c => 'U+' + c.codePointAt(0).toString(16)).join();
const hash = f => crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex').slice(0, 10);
const css = `@font-face{font-family:Satoshi;font-weight:300 900;src:url(data:font/woff2;base64,${b64(at('font/satoshi.woff2'))})}
@font-face{font-family:Zh;font-weight:600;src:url(data:font/woff2;base64,${b64(at('font/zh.woff2'))})}
@font-face{font-family:Zh;font-weight:600;src:url(data:font/woff2;base64,${b64(at('font/zx.woff2'))});unicode-range:U+7f5a}
@font-face{font-family:Zh;font-weight:600;src:url(data:font/woff2;base64,${b64(at('font/zy.woff2'))});unicode-range:U+5dde}
@font-face{font-family:Zh;font-weight:600;src:url(data:font/woff2;base64,${b64(at('font/zw.woff2'))});unicode-range:U+6b66,U+6dee,U+714e,U+9646,U+9c7f,U+9fff}
@font-face{font-family:Zh;font-weight:600;src:url(zd.woff2?v=${hash(at('font/zd.woff2'))});unicode-range:${range}}\n` + read('style.css').replace(/<\/?style>|<\/head>/g, '');
// The browser keeps the page for ten minutes. When it opens it asks for the newest version, and loads that one instead (once per version, so never in a loop).
const now = hash(path.join(out, 'game.js')) + hash(at('style.css')).slice(0, 3) + hash(at('page.html')).slice(0, 3);
fs.writeFileSync(path.join(out, 'version.txt'), now);
const fresh = `<script>location.protocol!=='file:'&&fetch('version.txt?'+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.text():'').then(v=>{v=v.trim();if(/^\\w{16}$/.test(v)&&v!=='${now}'&&sessionStorage.fresh!==v){sessionStorage.fresh=v;return fetch(location.href,{cache:'reload'}).then(()=>location.reload())}}).catch(()=>{})</script>`;
fs.writeFileSync(path.join(out, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content"><meta name="robots" content="noindex"><meta name="theme-color" content="#8E2620"><title>Lin in 3D</title><link rel="manifest" href="app.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-192.png">${fresh}<style>${css}</style></head>
${read('page.html')}<script>window.TEX=${JSON.stringify(tex)}</script><script src="game.js?v=${hash(path.join(out, 'game.js'))}"></script></body></html>`);
console.log(['index.html', 'game.js'].map(f => f + ' ' + Math.round(fs.statSync(path.join(out, f)).size / 1024) + ' KB').join(', '), voices.length + ' voices');
