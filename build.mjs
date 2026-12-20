import {execFileSync} from 'node:child_process';
execFileSync(process.execPath,['--test','tests/seo.test.mjs'],{stdio:'inherit',env:{...process.env,VERCEL:''}});
import './lib/archive.mjs';
import {collect} from './lib/sources.mjs';
import fs from 'node:fs/promises';
import {nextCheck,savedFeeds} from './lib/weekly.mjs';
const snapshot=await savedFeeds();
const data=nextCheck(snapshot)<=Date.now()?await collect():{};
for(const [k,v] of Object.entries(data)){
  if(v){snapshot[k]=v;console.log('Updated',k,v.items.length)}
  else if(!snapshot[k])console.warn('No snapshot',k);
}
if(!snapshot.show||!snapshot.town)throw new Error('No verified core data');
await fs.writeFile('public/snapshot.js','window.ohnanData = '+JSON.stringify(snapshot)+';');

