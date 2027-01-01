// Writes old.txt (the free ground of the town in old coordinates) for tools/oldground.png. Take the line `moveTown(),` and `newStreets(l),` out of src/70-world.js, build for the tests, then run this in lin-src.
import { writeFileSync } from 'fs';
const { sim, SAVE } = await import('../tests/sim.mjs');
const { G, run } = await sim({ ...SAVE, when: 'day' }); await run(.1);
const A = G.view.air, C=.5, X0=-145, Z0=-75, W=700, H=600; let s='';
for (let k=0;k<H;k++) for(let i=0;i<W;i++){ const x=X0+(i+.5)*C,z=Z0+(k+.5)*C; s+= G.walkable(x,z)?'1':(A.full(x,2.5,z)||A.full(x,5,z)?'2':'0'); }
writeFileSync('old.txt', s); console.log('ok', s.length); process.exit(0);
