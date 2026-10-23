import assert from 'node:assert/strict';
import test from 'node:test';
import { hourlyRows, localMidnight, localParts, readSeries, summarizeCountry, summarizeWorld, analyzeManifest } from './analysis.mjs';
import { probeRequest } from './fetch.mjs';
import { createHash } from 'node:crypto';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

// Synthetic values are confined to these tests and never used as article data.
function fixture(zone='Asia/Tokyo', start='2026-09-21', end='2026-09-22', interval=60) {
  const from=localMidnight(start,zone), until=localMidnight(end,zone), timestamps=[], values=[];
  for (let t=from; t<=until; t+=interval*60000) { timestamps.push(new Date(t).toISOString()); values.push(String((localParts(t,zone).hour+1)/24)); }
  return {success:true,errors:[],result:{meta:{normalization:'MIN0_MAX',aggInterval:interval===15?'FIFTEEN_MINUTES':'ONE_HOUR',units:[{name:'*',value:'bytes'}],lastUpdated:'2026-11-01T00:00:00Z',dateRange:[{startTime:timestamps[0],endTime:timestamps.at(-1)}],confidenceInfo:{level:5,annotations:[]}},test:{timestamps,values}}};
}

test('local date and weekday use the requested timezone; inclusive endpoint is excluded',()=>{
  const result=hourlyRows(fixture(),'test','Asia/Tokyo','2026-09-21','2026-09-22',60);
  assert.equal(result.hourly.length,24);
  assert.equal(result.hourly[0].timestamp,'2026-09-20T15:00:00.000Z');
  assert.equal(result.hourly[0].weekday,'Mon');
  assert.equal(result.hourly.at(-1).hour,23);
});
for (const zone of ['Asia/Kolkata','Asia/Kathmandu']) test(`${zone}: quarter-hour samples give exactly aligned local clock hours`,()=>{
  const result=hourlyRows(fixture(zone,'2026-09-21','2026-09-22',15),'test',zone,'2026-09-21','2026-09-22',15);
  assert.equal(result.hourly.length,24);
  assert.equal(result.quality.retainedSourcePoints,96);
  assert.equal(result.hourly[0].value,1/24);
  assert.equal(result.hourly[1].value,2/24);
  assert.ok(result.hourly.every(row=>row.minute===0));
});
test('hourly UTC-aligned values cannot silently become India local clock hours',()=>{
  const response=fixture('UTC');
  assert.throws(()=>hourlyRows(response,'test','Asia/Kolkata','2026-09-21','2026-09-22',60),/cover|Missing source/);
});
test('summer-time days preserve 23 and 25 actual hours',()=>{
  for (const [start,end,hours] of [['2026-03-29','2026-03-30',23],['2026-10-25','2026-10-26',25]]) {
    const result=hourlyRows(fixture('Europe/Berlin',start,end),'test','Europe/Berlin',start,end,60);
    assert.equal(result.hourly.length,hours);
    assert.equal(new Set(result.hourly.map(row=>row.timestamp)).size,hours);
  }
});
test('duplicates, missing timestamps and null values are rejected; zero is retained',()=>{
  const response=fixture();
  response.result.test.values[0]='0';
  assert.equal(readSeries(response,'test',60).rows[0].value,0);
  for (const change of [r=>{r.values[1]=null;},r=>{r.values[1]=' ';},r=>{r.timestamps[1]=r.timestamps[0];},r=>{r.timestamps.splice(1,1);r.values.splice(1,1);},r=>{r.values[0]='-0.1';}]) {
    const changed=structuredClone(response); change(changed.result.test);
    assert.throws(()=>readSeries(changed,'test',60));
  }
});
test('metadata is required and mismatched normalization cannot enter the analysis',()=>{
  for (const change of [m=>{m.normalization='RAW_VALUES';},m=>{m.aggInterval='ONE_DAY';},m=>{m.units=[];},m=>{delete m.confidenceInfo;}]) {
    const response=fixture();change(response.result.meta);
    assert.throws(()=>readSeries(response,'test',60));
  }
  const response=fixture();response.result.meta.lastUpdated='2026-09-20T00:00:00Z';
  assert.throws(()=>hourlyRows(response,'test','Asia/Tokyo','2026-09-21','2026-09-22',60),/predates/);
});
test('country curves use one full-period denominator, including weekends',()=>{
  const rows=[];
  for (const [date,weekday,multiplier] of [['2026-09-21','Mon',1],['2026-09-26','Sat',0.5]]) for(let hour=0;hour<24;hour++) rows.push({date,weekday,hour,value:(hour+1)/24*multiplier});
  const result=summarizeCountry(rows);
  assert.equal(result.weekdays[23].mean,100);
  assert.equal(result.weekends[23].mean,50);
  assert.equal(result.all[23].mean,75);
  assert.deepEqual(result.metrics.all.peakHours,[23]);
  assert.equal(result.metrics.dayNightRatio,4);
  assert.equal(result.weekdayDates,1);assert.equal(result.weekendDates,1);
  assert.throws(()=>summarizeCountry(rows.map(row=>({...row,value:0}))),/all-zero/);
});
test('independent API scaling cancels under per-country full-period normalization',()=>{
  const rows=[['2026-09-21','Mon'],['2026-09-26','Sat']].flatMap(([date,weekday])=>Array.from({length:24},(_,hour)=>({date,weekday,hour,value:(hour+1)/24})));
  const a=summarizeCountry(rows),b=summarizeCountry(rows.map(row=>({...row,value:row.value*0.1})));
  assert.deepEqual(a,b);
});
test('all tied peak and trough hours are retained',()=>{
  const rows=[['2026-09-21','Mon'],['2026-09-26','Sat']].flatMap(([date,weekday])=>Array.from({length:24},(_,hour)=>({date,weekday,hour,value:1})));
  const result=summarizeCountry(rows);
  assert.equal(result.metrics.all.peakHours.length,24);assert.equal(result.metrics.all.troughHours.length,24);
});
test('scale consent is explicit before reading source files',async()=>{
  await assert.rejects(analyzeManifest({comparison:'absolute-volumes',allowIndependentScales:false},'.'),/shape-only/);
});
test('global changes never divide by a zero predecessor or imply an outage',()=>{
  const rows=Array.from({length:48},(_,i)=>({timestamp:new Date(Date.UTC(2026,8,21)+i*3600000).toISOString(),weekday:i<24?'Mon':'Tue',hour:i%24,value:i===0?0:1}));
  const result=summarizeWorld(rows);
  assert.ok(result.largestHourChanges.every(row=>Number.isFinite(row.percent)));
  assert.equal(result.exploratoryScreen.candidates.length,0);
});

const token='synthetic_test_credential_only';
const spec={id:'synthetic-test',aggInterval:'1h',series:[{name:'test',location:'JP',product:'ALL',dateStart:'2026-09-20T00:00:00Z',dateEnd:'2026-09-21T00:00:00Z'}]};
test('API 401, 422 and 429 are recorded without retry or raw success files',async()=>{
  for(const status of [401,422,429]) {
    let calls=0;
    const result=await probeRequest(spec,token,async(url,options)=>{
      calls++;
      assert.equal(url.origin,'https://api.cloudflare.com');assert.equal(options.redirect,'error');
      return new Response(JSON.stringify({success:false,errors:[{code:2002,message:'Synthetic rejection'}]}),{status,headers:{'retry-after':'60'}});
    });
    assert.equal(calls,1);assert.equal(result.raw,null);assert.equal(result.record.status,status);assert.equal(result.record.success,false);
    assert.ok(!JSON.stringify(result).includes(token));
  }
});
test('credential reflection and unexpected series are not persisted',async()=>{
  const reflection=await probeRequest(spec,token,async()=>new Response(JSON.stringify({success:false,errors:[{message:token}]})));
  assert.equal(reflection.raw,null);assert.equal(reflection.record.failure,'CREDENTIAL_REFLECTED_NOT_SAVED');
  const unexpected=await probeRequest(spec,token,async()=>new Response(JSON.stringify({success:true,result:{wrong:{},meta:{}}})));
  assert.equal(unexpected.raw,null);assert.equal(unexpected.record.failure,'UNEXPECTED_SERIES');
});
test('credentials accidentally put into the input or response headers cannot enter output',async()=>{
  await assert.rejects(probeRequest({...spec,token},token,async()=>{throw new Error('Must not call network');}),/secret request/);
  const result=await probeRequest(spec,token,async()=>new Response(JSON.stringify({success:false,errors:[]}),{status:429,headers:{'retry-after':token}}));
  assert.ok(!JSON.stringify(result).includes(token));
  assert.equal(result.record.retryAfter,'[REDACTED]');
});
test('full 28-day analysis is deterministic and detects a raw source hash mismatch',async()=>{
  const root=await mkdtemp(path.join(tmpdir(),'radar-synthetic-test-'));
  try {
    const fine=fixture('UTC','2026-09-20','2026-10-20',15);
    const world=fixture('UTC','2026-09-21','2026-10-19',60);
    const keys=['jp','in','sg','de','gb'];
    for(const key of keys) fine.result[key]=structuredClone(fine.result.test);
    delete fine.result.test;
    world.result.world=world.result.test;delete world.result.test;
    const sources={};
    for(const [id,response]of Object.entries({fine,world})){
      const bytes=JSON.stringify(response);await writeFile(path.join(root,id+'.json'),bytes);
      sources[id]={file:id+'.json',sha256:createHash('sha256').update(bytes).digest('hex'),request:{series:keys.map(key=>({name:key,location:key.toUpperCase(),product:'ALL'}))}};
    }
    const zones=['Asia/Tokyo','Asia/Kolkata','Asia/Singapore','Europe/Berlin','Europe/London'];
    const manifest={startDate:'2026-09-21',endExclusive:'2026-10-19',comparison:'country-shapes-only',allowIndependentScales:true,sources,countries:keys.map((key,i)=>({key,timezone:zones[i],source:'fine',intervalMinutes:15})),world:{source:'world',key:'world'}};
    const first=await analyzeManifest(manifest,root),second=await analyzeManifest(manifest,root);
    assert.deepEqual(first,second);
    assert.ok(Object.values(first.countries).every(country=>country.quality.hourlyPoints===672&&country.weekdayDates===20&&country.weekendDates===8));
    const wrong=structuredClone(manifest);wrong.sources.fine.sha256='0'.repeat(64);
    await assert.rejects(analyzeManifest(wrong,root),/hash mismatch/);
    const wrongCountry=structuredClone(manifest);wrongCountry.sources.fine.request.series[0].location='US';
    await assert.rejects(analyzeManifest(wrongCountry,root),/Country does not match/);
  } finally {
    const resolved=path.resolve(root);
    assert.equal(path.dirname(resolved),path.resolve(tmpdir()));
    assert.ok(path.basename(resolved).startsWith('radar-synthetic-test-'));
    await rm(resolved,{recursive:true,force:true});
  }
});
