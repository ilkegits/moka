// builds the game for node: the same source, only the drawing left out
import path from 'path'; import { createRequire } from 'module'; import fs from 'fs'; import { fileURLToPath, pathToFileURL } from 'url';
const T = path.dirname(fileURLToPath(import.meta.url)), L = path.join(T, '..'), { build } = createRequire(L + '/x.js')('esbuild');
await build({ entryPoints: [L + '/.build/game.js'], outfile: T + '/game-node.js', bundle: true, format: 'iife', charset: 'utf8', logLevel: 'error', loader: { '.json': 'json' }, plugins: [{ name: 't', setup(b) { b.onResolve({ filter: /^three$/ }, a => a.importer.endsWith('stub.js') ? undefined : { path: T + '/stub.js' }); } }], nodePaths: [L + '/node_modules'] });
const html = fs.readFileSync(path.join(L, '../lin/index.html'), 'utf8'), tex = JSON.parse(html.match(/window\.TEX=(\{.*?\})<\/script>/s)[1]), o = {};
for (const [k, v] of Object.entries(tex)) { const b = Buffer.from(v.split(',')[1].slice(0, 64), 'base64'); o[k] = [b.readUInt32BE(16), b.readUInt32BE(20)]; } fs.writeFileSync(T + '/tex.json', JSON.stringify(o)); console.log('built for node');
