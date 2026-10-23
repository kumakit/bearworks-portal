import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HOUR = 3_600_000;
const formatters = new Map();
function requireCondition(condition, message) {
  if (!condition) throw new Error(message);
}

export function localParts(time, zone) {
  if (!formatters.has(zone)) formatters.set(zone, new Intl.DateTimeFormat('en-CA', {
    timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23', weekday: 'short',
  }));
  const p = Object.fromEntries(formatters.get(zone).formatToParts(new Date(time)).map(p => [p.type, p.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour), minute: Number(p.minute), second: Number(p.second), weekday: p.weekday };
}

export function localMidnight(date, zone) {
  requireCondition(/^\d{4}-\d{2}-\d{2}$/.test(date), 'Invalid local date');
  const target = Date.parse(`${date}T00:00:00Z`);
  requireCondition(Number.isFinite(target) && new Date(target).toISOString().slice(0, 10) === date, 'Invalid local date');
  let time = target;
  for (let attempt = 0; attempt < 6; attempt++) {
    const p = localParts(time, zone);
    const observed = Date.parse(`${p.date}T${String(p.hour).padStart(2,'0')}:${String(p.minute).padStart(2,'0')}:${String(p.second).padStart(2,'0')}Z`);
    if (observed === target) return time;
    time += target - observed;
  }
  throw new Error('Local midnight is ambiguous or unavailable');
}

export function readSeries(response, key, intervalMinutes) {
  const meta = response?.result?.meta;
  const serie = response?.result?.[key];
  requireCondition(response?.success === true && !(response.errors?.length), 'Unsuccessful API response');
  requireCondition(meta?.normalization === 'MIN0_MAX', 'Unexpected normalization');
  requireCondition([15, 60].includes(intervalMinutes), 'Unsupported interval');
  requireCondition(meta.aggInterval === (intervalMinutes === 15 ? 'FIFTEEN_MINUTES' : 'ONE_HOUR'), 'Interval metadata mismatch');
  requireCondition(meta.units?.some(unit => unit.name === '*' && unit.value === 'bytes'), 'Unexpected source units');
  requireCondition(Number.isFinite(Date.parse(meta.lastUpdated)), 'Missing lastUpdated');
  requireCondition(Array.isArray(meta.dateRange) && meta.dateRange.length > 0, 'Missing dateRange');
  requireCondition(typeof meta.confidenceInfo?.level === 'number' && Array.isArray(meta.confidenceInfo.annotations), 'Missing confidence metadata');
  requireCondition(Array.isArray(serie?.timestamps) && Array.isArray(serie.values) && serie.timestamps.length === serie.values.length && serie.timestamps.length > 0, 'Invalid series arrays');
  const rows = [];
  for (let i = 0; i < serie.timestamps.length; i++) {
    const timestamp = serie.timestamps[i];
    requireCondition(typeof timestamp === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/.test(timestamp), 'Timestamp must be UTC');
    const time = Date.parse(timestamp);
    const value = serie.values[i];
    requireCondition((typeof value === 'number' || typeof value === 'string') && String(value).trim() !== '', 'Missing value is not zero');
    const numeric = Number(value);
    requireCondition(Number.isFinite(time) && Number.isFinite(numeric) && numeric >= 0 && numeric <= 1, 'Invalid timestamp or normalized value');
    requireCondition(time % (intervalMinutes * 60_000) === 0, 'Unexpected UTC interval alignment');
    if (i) requireCondition(time - rows[i-1].time === intervalMinutes * 60_000, 'Duplicate, missing, or unordered timestamp');
    rows.push({ time, value: numeric });
  }
  return { rows, meta };
}

export function hourlyRows(response, key, zone, startDate, endExclusive, intervalMinutes) {
  const { rows, meta } = readSeries(response, key, intervalMinutes);
  const start = localMidnight(startDate, zone), end = localMidnight(endExclusive, zone);
  requireCondition(end > start && (end-start) % HOUR === 0, 'Invalid hourly analysis window');
  requireCondition(meta.dateRange.some(range => Date.parse(range.startTime) <= start && Date.parse(range.endTime) >= end - intervalMinutes * 60_000), 'Metadata does not cover analysis window');
  requireCondition(Date.parse(meta.lastUpdated) >= end, 'Dataset update predates analysis window end');
  const byTime = new Map(rows.map(row => [row.time, row.value]));
  const hourly = [];
  for (let time = start; time < end; time += HOUR) {
    const p = localParts(time, zone);
    requireCondition(p.minute === 0 && p.second === 0, 'Local clock hour is not aligned');
    const values = [];
    for (let j = 0; j < 60 / intervalMinutes; j++) {
      const instant = time + j * intervalMinutes * 60_000;
      requireCondition(byTime.has(instant), 'Missing source value at local hour boundary');
      values.push(byTime.get(instant));
    }
    hourly.push({ timestamp: new Date(time).toISOString(), ...p, value: values.reduce((sum,v)=>sum+v,0) / values.length });
  }
  return { hourly, meta, quality: {
    sourcePoints: rows.length, retainedSourcePoints: hourly.length * 60 / intervalMinutes,
    hourlyPoints: hourly.length, sourceIntervalMinutes: intervalMinutes,
    missing: 0, duplicates: 0, invalid: 0, requiresAnnotationReview: meta.confidenceInfo.annotations.length > 0,
  } };
}

const mean = values => values.length ? values.reduce((sum,x)=>sum+x,0)/values.length : null;
const round = value => value === null ? null : Number(value.toFixed(8));
const weekend = weekday => weekday === 'Sat' || weekday === 'Sun';

export function summarizeCountry(hourly) {
  requireCondition(hourly.length > 0, 'No hourly rows');
  const maximum = Math.max(...hourly.map(row => row.value));
  requireCondition(maximum > 0, 'Cannot normalize an all-zero country');
  const wave = predicate => Array.from({ length: 24 }, (_,hour) => {
    const selected = hourly.filter(row => row.hour === hour && predicate(row));
    return { hour, mean: round(mean(selected.map(row => row.value / maximum * 100))), samples: selected.length };
  });
  const all = wave(()=>true), weekdays = wave(row=>!weekend(row.weekday)), weekends = wave(row=>weekend(row.weekday));
  const extrema = rows => {
    const values = rows.map(row=>row.mean).filter(value=>value !== null);
    requireCondition(values.length === 24, 'All 24 clock hours are required');
    const peak = Math.max(...values), trough = Math.min(...values);
    return { peakHours: rows.filter(row=>row.mean === peak).map(row=>row.hour), troughHours: rows.filter(row=>row.mean === trough).map(row=>row.hour), peak, trough, amplitudePoints: round(peak-trough) };
  };
  const days = [...new Map(hourly.map(row=>[row.date,row.weekday])).entries()];
  const dayNight = mean(all.slice(9,18).map(row=>row.mean)) / mean(all.slice(0,6).map(row=>row.mean));
  return {
    normalization: 'Each country: maximum local-clock hourly value in the full analysis period = 100; identical denominator for weekdays and weekends',
    dates: days.length, weekdayDates: days.filter(([,day])=>!weekend(day)).length, weekendDates: days.filter(([,day])=>weekend(day)).length,
    datesPerWeekday: Object.fromEntries(['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(day=>[day,days.filter(([,d])=>d===day).length])),
    all, weekdays, weekends,
    metrics: { all: extrema(all), weekdays: extrema(weekdays), weekends: extrema(weekends), dayNightRatio: Number.isFinite(dayNight) ? round(dayNight) : null, dayNightDefinition: 'mean of 09:00-18:00 local clock hour means / mean of 00:00-06:00 local clock hour means' },
  };
}

function median(values) {
  const sorted = [...values].sort((a,b)=>a-b), middle = Math.floor(sorted.length/2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle-1]+sorted[middle])/2;
}

export function summarizeWorld(hourly) {
  const maximum = Math.max(...hourly.map(row=>row.value));
  requireCondition(maximum > 0, 'Cannot normalize an all-zero world');
  const points = hourly.map(row=>({ timestamp: row.timestamp, value: round(row.value / maximum * 100) }));
  const changes = lag => hourly.flatMap((row,i)=>i < lag || hourly[i-lag].value === 0 ? [] : [{ timestamp: row.timestamp, percent: round(100*(row.value/hourly[i-lag].value-1)) }]).sort((a,b)=>Math.abs(b.percent)-Math.abs(a.percent)).slice(0,5);
  const baselines = new Map();
  for (const row of hourly) {
    const key = `${row.weekday}-${row.hour}`;
    if (!baselines.has(key)) baselines.set(key, []);
    baselines.get(key).push(row.value);
  }
  const residuals = hourly.flatMap(row=>{
    const baseline = median(baselines.get(`${row.weekday}-${row.hour}`));
    return baseline > 0 ? [{ timestamp: row.timestamp, percent: 100*(row.value/baseline-1) }] : [];
  });
  requireCondition(residuals.length > 0, 'No valid global residuals');
  const center = median(residuals.map(row=>row.percent));
  const mad = median(residuals.map(row=>Math.abs(row.percent-center)));
  const threshold = Math.max(15, 6*1.4826*mad);
  return {
    timezone: 'UTC', normalization: 'Maximum hourly value in the global analysis period = 100; independent from all country series', points,
    largestHourChanges: changes(1), largestDayChanges: changes(24),
    exploratoryScreen: { method: 'Residual percent from median of same UTC weekday and clock hour; flag when absolute deviation from residual median exceeds max(15 percentage points, 6 * 1.4826 * MAD). Exploratory; not a significance test or a causal attribution.', residualMedian: round(center), mad: round(mad), thresholdPoints: round(threshold), candidates: residuals.filter(row=>Math.abs(row.percent-center)>threshold).map(row=>({timestamp:row.timestamp,percent:round(row.percent)})) },
  };
}

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
export async function analyzeManifest(manifest, manifestDir) {
  requireCondition(manifest.comparison === 'country-shapes-only' && manifest.allowIndependentScales === true, 'Independent request scales require explicit shape-only consent');
  requireCondition(manifest.startDate === '2026-09-21' && manifest.endExclusive === '2026-10-19', 'A changed study period requires a revised analysis contract');
  const sources = {}, records = {};
  for (const [id,source] of Object.entries(manifest.sources)) {
    const bytes = await readFile(path.resolve(manifestDir,source.file));
    requireCondition(hash(bytes) === source.sha256, 'Raw source hash mismatch');
    records[id] = JSON.parse(bytes.toString('utf8'));
    sources[id] = { ...source, file: path.basename(source.file), meta: records[id].result?.meta };
  }
  const countries = {};
  requireCondition(Array.isArray(manifest.countries) && manifest.countries.length === 5 && new Set(manifest.countries.map(item=>item.key)).size === 5, 'Expected five unique countries');
  for (const item of manifest.countries) {
    requireCondition(records[item.source], 'Unknown country source');
    requireCondition(sources[item.source].request?.series?.some(serie=>serie.name === item.key && serie.location === item.key.toUpperCase() && serie.product === 'ALL'), 'Country does not match source request order');
    const {hourly,quality} = hourlyRows(records[item.source],item.key,item.timezone,manifest.startDate,manifest.endExclusive,item.intervalMinutes);
    const summary = summarizeCountry(hourly);
    requireCondition(hourly.length === 672 && summary.dates === 28 && summary.weekdayDates === 20 && summary.weekendDates === 8 && Object.values(summary.datesPerWeekday).every(count=>count===4), 'Adopted 28-day country contract failed');
    countries[item.key] = { timezone: item.timezone, source: item.source, quality, ...summary };
  }
  requireCondition(Object.keys(countries).sort().join(',') === 'de,gb,in,jp,sg', 'Expected exactly the five study countries');
  const global = hourlyRows(records[manifest.world.source],manifest.world.key,'UTC',manifest.startDate,manifest.endExclusive,60);
  requireCondition(global.hourly.length === 672, 'Global 28-day contract failed');
  return {
    version: 'internet-clock-analysis-v1', period: { startDate: manifest.startDate, endExclusive: manifest.endExclusive, countriesTimezone: 'local', globalTimezone: 'UTC' },
    comparison: manifest.comparison, sourceDataLicense: 'CC BY-NC 4.0; publication permission not yet confirmed',
    analyzerSha256: hash(await readFile(fileURLToPath(import.meta.url))), sources, countries,
    world: { source: manifest.world.source, quality: global.quality, ...summarizeWorld(global.hourly) },
    limits: ['Observed Cloudflare NetFlows traffic only; not the entire Internet, population, users, sleep, or work.', 'Countries have independent API scales. Only within-country shapes and ratios may be compared.', 'Weekday means Monday-Friday including public holidays. No causal inference or statistical significance test.', 'Bucket-start interpretation is supported by an empirical 15-minute/hourly consistency check; API documentation does not explicitly define bucket anchoring.'],
  };
}

async function main() {
  const manifestPath = path.resolve(process.argv[2] || '.local-research/radar-internet-clock/input.json');
  const output = path.resolve(process.argv[3] || '.local-research/radar-internet-clock/analysis.json');
  const localRoot = path.resolve('.local-research') + path.sep;
  requireCondition(output.startsWith(localRoot), 'Uncleared data output must remain in ignored local research');
  const result = await analyzeManifest(JSON.parse(await readFile(manifestPath,'utf8')),path.dirname(manifestPath));
  const bytes = JSON.stringify(result,null,2)+'\n';
  await mkdir(path.dirname(output),{recursive:true});
  await writeFile(output,bytes);
  console.log(JSON.stringify({ status: 'PASS', file: output, sha256: hash(bytes), countries: Object.fromEntries(Object.entries(result.countries).map(([key,country])=>[key,{quality:country.quality,metrics:country.metrics,datesPerWeekday:country.datesPerWeekday}])), globalCandidateCount: result.world.exploratoryScreen.candidates.length },null,2));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error=>{ console.error(error.message); process.exitCode=1; });
}
