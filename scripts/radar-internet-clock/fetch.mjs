import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const endpoint = 'https://api.cloudflare.com/client/v4/radar/netflows/timeseries';
export async function probeRequest(spec, token, fetchImpl = fetch) {
  if (!/^[A-Za-z0-9_-]{20,200}$/.test(token)) throw new Error('Invalid credential configuration');
  if (Object.keys(spec).some(key=>!['id','aggInterval','series'].includes(key)) || JSON.stringify(spec).includes(token)) throw new Error('Unsupported or secret request field');
  if (!/^[a-z0-9-]+$/.test(spec.id) || !['15m','1h'].includes(spec.aggInterval) || !Array.isArray(spec.series) || !spec.series.length) throw new Error('Invalid request specification');
  const url = new URL(endpoint);
  const allowed = new Set(['name','location','product','dateStart','dateEnd']);
  const names = new Set();
  for (const serie of spec.series) {
    if (!/^[a-z][a-z0-9_]*$/.test(serie.name) || names.has(serie.name) || serie.product !== 'ALL' || !Number.isFinite(Date.parse(serie.dateStart)) || !Number.isFinite(Date.parse(serie.dateEnd)) || Date.parse(serie.dateStart) >= Date.parse(serie.dateEnd)) throw new Error('Invalid series specification');
    if (serie.location !== undefined && !/^[A-Z]{2}$/.test(serie.location)) throw new Error('Invalid location');
    names.add(serie.name);
    for (const [key,value] of Object.entries(serie)) {
      if (!allowed.has(key) || typeof value !== 'string') throw new Error('Unsupported request field');
      url.searchParams.append(key,value);
    }
  }
  url.searchParams.set('aggInterval',spec.aggInterval);
  url.searchParams.set('format','JSON');
  const record = { startedAt: new Date().toISOString(), endpoint, request: spec, status: null };
  let raw = null;
  try {
    const response = await fetchImpl(url,{headers:{Authorization:`Bearer ${token}`},redirect:'error',signal:AbortSignal.timeout(45000)});
    record.status = response.status;
    record.retryAfter = response.headers.get('retry-after');
    const text = await response.text();
    if (text.includes(token)) throw new Error('credential_reflected');
    let payload;
    try { payload = JSON.parse(text); } catch { record.failure = 'NON_JSON'; }
    record.success = response.ok && payload?.success === true;
    record.errors = (Array.isArray(payload?.errors) ? payload.errors : []).map(item=>({code:item.code,message:String(item.message).split(token).join('[REDACTED]').slice(0,600)}));
    if (record.success) {
      const actual = Object.keys(payload.result || {}).filter(key=>key !== 'meta').sort();
      if (actual.join(',') !== [...names].sort().join(',')) throw new Error('unexpected_series');
      record.meta = payload.result.meta;
      record.sha256 = createHash('sha256').update(text).digest('hex');
      raw = text;
    }
  } catch (error) {
    record.success = false;
    record.failure = error.message === 'credential_reflected' ? 'CREDENTIAL_REFLECTED_NOT_SAVED' : error.message === 'unexpected_series' ? 'UNEXPECTED_SERIES' : 'NETWORK_OR_TIMEOUT';
    record.networkCode = /^[A-Z0-9_]+$/.test(error.cause?.code || '') ? error.cause.code : null;
  }
  record.finishedAt = new Date().toISOString();
  return { record: JSON.parse(JSON.stringify(record).split(token).join('[REDACTED]')), raw };
}

async function main() {
  const args = process.argv.slice(2), envIndex = args.indexOf('--env-file');
  const envPath = envIndex >= 0 ? args[envIndex+1] : null;
  let token = process.env.CLOUDFLARE_API_TOKEN || '';
  if (envPath) {
    const text = (await readFile(envPath,'utf8')).replace(/^\uFEFF/,'');
    const entries = text.split(/\r?\n/).filter(line=>/^\s*CLOUDFLARE_API_TOKEN\s*=/.test(line));
    if (entries.length !== 1) throw new Error('Expected one credential assignment');
    token = entries[0].slice(entries[0].indexOf('=')+1).trim().replace(/^(['"])(.*)\1$/,'$2');
  }
  const spec = JSON.parse(await readFile(args[0],'utf8'));
  const {record,raw} = await probeRequest(spec,token);
  const root = path.resolve('.local-research/radar-internet-clock');
  const stamp = record.startedAt.replace(/[:.]/g,'-');
  await mkdir(root,{recursive:true});
  if (raw !== null) {
    record.rawFile = `${spec.id}-${stamp}.raw.json`;
    await writeFile(path.join(root,record.rawFile),raw,{flag:'wx'});
  }
  await writeFile(path.join(root,`${spec.id}-${stamp}.summary.json`),JSON.stringify(record,null,2)+'\n',{flag:'wx'});
  console.log(JSON.stringify(record,null,2));
  if (!record.success) process.exitCode=1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(()=>{console.error('Fetch failed; inspect the credential assignment and request specification without printing secrets.');process.exitCode=1;});
}
