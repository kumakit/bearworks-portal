import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = '.local-research/radar-internet-clock';
const files = await readdir(root);
const ids = { a: 'three-countries-28d-common-1h', b: 'two-countries-28d-common-1h', india: 'india-28d-15m', world: 'world-28d-1h' };
const sources = {};
for (const [key,id] of Object.entries(ids)) {
  const summaries = [];
  for (const file of files.filter(name=>name.startsWith(id+'-') && name.endsWith('.summary.json'))) {
    const summary = JSON.parse(await readFile(path.join(root,file),'utf8'));
    if (summary.success && summary.rawFile && summary.request?.id === id) summaries.push(summary);
  }
  const source = summaries.sort((a,b)=>a.finishedAt.localeCompare(b.finishedAt)).at(-1);
  if (!source || source.rawFile !== path.basename(source.rawFile)) throw new Error('Missing valid local source: '+id);
  const bytes = await readFile(path.join(root,source.rawFile));
  if (createHash('sha256').update(bytes).digest('hex') !== source.sha256) throw new Error('Raw hash mismatch: '+id);
  sources[key] = { file: source.rawFile, sha256: source.sha256, retrievedAt: source.finishedAt, request: source.request };
}
const countries = [
  {key:'jp',timezone:'Asia/Tokyo',source:'a',intervalMinutes:60},
  {key:'in',timezone:'Asia/Kolkata',source:'india',intervalMinutes:15},
  {key:'sg',timezone:'Asia/Singapore',source:'a',intervalMinutes:60},
  {key:'de',timezone:'Europe/Berlin',source:'b',intervalMinutes:60},
  {key:'gb',timezone:'Europe/London',source:'b',intervalMinutes:60},
];
const manifest = {startDate:'2026-09-21',endExclusive:'2026-10-19',comparison:'country-shapes-only',allowIndependentScales:true,sources,countries,world:{source:'world',key:'world'}};
await writeFile(path.join(root,'input.json'),JSON.stringify(manifest,null,2)+'\n');
console.log('Local manifest prepared from successful, hash-verified sources; comparison is restricted to country shapes.');
