// Build the publication bundle from the fixed source responses.
// Usage: node scripts/wikipedia-clock/generate-bundle.mjs          (write bundle + lock)
//        node scripts/wikipedia-clock/generate-bundle.mjs --check  (fail unless the committed files reproduce exactly)
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as config from "./config.mjs";
import { jsonBytes, localBuckets, readAggregate, requireCondition, round, screenUnusualHours, sha256, summarizeSeries, formatTimestamp } from "./lib.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

export async function loadSources(base = root) {
  const manifestBytes = await readFile(path.join(base, config.sourceDir, "source-manifest.json"));
  const manifest = JSON.parse(manifestBytes.toString("utf8"));
  requireCondition(manifest.fetchWindowUtc.start === config.fetchWindow.start && manifest.fetchWindowUtc.end === config.fetchWindow.end, "Fetch window differs from the study contract");
  const rows = {};
  for (const series of config.allSeries) {
    const source = manifest.sources.find((s) => s.key === series.key);
    requireCondition(source && source.project === series.project && source.url === config.aggregateUrl(series.project), `${series.key}: source entry mismatch`);
    const bytes = await readFile(path.join(base, config.sourceDir, source.file));
    requireCondition(bytes.length === source.bytes && sha256(bytes) === source.sha256, `${series.key}: source hash mismatch`);
    rows[series.key] = readAggregate(JSON.parse(bytes.toString("utf8")), { project: series.project });
    requireCondition(formatTimestamp(rows[series.key][0].time) === config.fetchWindow.start && formatTimestamp(rows[series.key].at(-1).time) === config.fetchWindow.end, `${series.key}: source does not span the fetch window`);
  }
  const evidenceBytes = await readFile(path.join(base, config.evidenceDir, "evidence-manifest.json"));
  const evidenceManifest = JSON.parse(evidenceBytes.toString("utf8"));
  const evidence = [];
  for (const entry of evidenceManifest.files) {
    const bytes = await readFile(path.join(base, config.evidenceDir, entry.file));
    requireCondition(bytes.length === entry.bytes && sha256(bytes) === entry.sha256, `${entry.key}: evidence hash mismatch`);
    const articles = JSON.parse(bytes.toString("utf8")).items?.[0]?.articles;
    requireCondition(Array.isArray(articles) && articles.length > 0, `${entry.key}: no articles`);
    evidence.push({ ...entry, articles });
  }
  return { manifest, manifestSha256: sha256(manifestBytes), rows, evidence, evidenceManifestSha256: sha256(evidenceBytes) };
}

// Main pages and non-article namespaces are excluded so that the list shows what readers looked up.
const nonArticle = /^(Main_Page|मुखपृष्ठ|-)$|^(Special|Wikipedia|Portal|File|Help|Category|Template|Talk|User|विशेष|विकिपीडिया|चित्र|श्रेणी|साँचा|सदस्य):/;
function topArticles(articles, count = 5) {
  return articles.filter((a) => !nonArticle.test(a.article)).slice(0, count)
    .map((a) => ({ rank: a.rank, title: a.article.replaceAll("_", " "), views: a.views }));
}

function dayHourMatrix(buckets, denominator) {
  const dates = [...new Set(buckets.map((b) => b.date))];
  return dates.map((date) => {
    const day = buckets.filter((b) => b.date === date);
    return { date, weekday: day[0].weekday, index: Array.from({ length: 24 }, (_, hour) => { const b = day.find((x) => x.hour === hour); return b ? round((b.views / denominator) * 100, 1) : null; }) };
  });
}

export function buildBundle({ manifest, manifestSha256, rows, evidence, evidenceManifestSha256 }) {
  const local = config.localSeries.map((series) => {
    const { buckets, minuteOffset } = localBuckets(rows[series.key], series.timezone, config.startDate, config.endExclusive);
    const summary = summarizeSeries(buckets, { holidays: series.holidays });
    requireCondition(buckets.length === 672 && summary.dates === 28 && summary.hoursPerDate.join() === "24", `${series.key}: 28 × 24 local contract failed`);
    requireCondition(Object.values(summary.datesPerWeekday).every((n) => n === 4), `${series.key}: each weekday must appear 4 times`);
    requireCondition(summary.weekendDates === 8 && summary.workdayDates === 20 - series.holidays.length, `${series.key}: workday/weekend/holiday split failed`);
    for (const h of series.holidays) requireCondition(summary.holidayDates.includes(h.date), `${series.key}: holiday outside window or on weekend`);
    const { dailyTotals, ...rest } = summary;
    return {
      key: series.key, project: series.project, label: series.label, timezone: series.timezone,
      bucketMinuteOffset: minuteOffset, holidays: series.holidays,
      ...rest, dailyTotals,
      matrix: dayHourMatrix(buckets, summary.denominatorViews),
      screen: screenUnusualHours(buckets),
    };
  });
  const utc = config.utcSeries.map((series) => {
    const { buckets } = localBuckets(rows[series.key], "UTC", config.startDate, config.endExclusive);
    const summary = summarizeSeries(buckets);
    requireCondition(buckets.length === 672, `${series.key}: 672 UTC hours expected`);
    const { dailyTotals, ...rest } = summary;
    return {
      key: series.key, project: series.project, label: series.label, timezone: "UTC", ...rest, dailyTotals,
      hourly: buckets.map((b) => ({ utc: formatTimestamp(b.time), views: b.views })),
      screen: screenUnusualHours(buckets),
    };
  });
  return {
    version: config.version,
    period: { startDate: config.startDate, endExclusive: config.endExclusive, days: 28, note: "Local dates for local series; UTC dates for reference series." },
    source: {
      name: "Wikimedia Analytics API — pageviews aggregate (hourly, all-access, agent=user)",
      license: "CC0 1.0",
      licenseUrl: "https://doc.wikimedia.org/generated-data-platform/aqs/analytics-api/documentation/access-policy.html",
      fetchedAt: manifest.fetchedAt, fetchWindowUtc: manifest.fetchWindowUtc, manifestSha256,
      files: manifest.sources.map(({ key, project, url, bytes, sha256: hash, points }) => ({ key, project, url, bytes, sha256: hash, points })),
      timestampRule: "Each API timestamp YYYYMMDDHH is the start of a one-hour UTC bucket (checked against the public projectviews hourly files, whose names mark the end of the period).",
    },
    definitions: {
      index: "Mean views in that local clock bucket ÷ the highest value of the all-days mean curve of the same series × 100. Workday and weekend curves share the same denominator.",
      workdays: "Monday–Friday excluding the listed national public holidays.",
      weekends: "Saturday and Sunday.",
      quietHours: "Clock buckets whose index is below half of that curve's own peak.",
      riseHour: "First clock bucket after the lowest bucket at which the curve reaches half of its own peak.",
      troughToPeakPercent: "Lowest index ÷ highest index × 100 for that curve.",
      kolkata: "Asia/Kolkata is UTC+5:30, so each bucket spans local hh:30–hh+1:30 and is labelled by its start.",
    },
    local, utc,
    evidence: {
      manifestSha256: evidenceManifestSha256,
      note: "Daily top-article lists (Wikimedia pageviews top, all-access). Main pages and non-article namespaces are excluded. Daily lists cannot show the hour of a spike.",
      items: evidence.map(({ key, project, date, url, sha256: hash, articles }) => ({ key, project, date: date.replaceAll("/", "-"), url, sha256: hash, top: topArticles(articles) })),
    },
  };
}

async function main() {
  const check = process.argv.includes("--check");
  const bundle = buildBundle(await loadSources());
  const bytes = jsonBytes(bundle);
  const lock = jsonBytes({ filename: config.bundleName, version: config.version, bytes: Buffer.byteLength(bytes), sha256: sha256(bytes), source_manifest_sha256: bundle.source.manifestSha256 });
  const dir = path.join(root, config.bundleDir);
  if (check) {
    requireCondition((await readFile(path.join(dir, config.bundleName), "utf8")) === bytes, "Committed bundle does not reproduce from the fixed sources");
    requireCondition((await readFile(path.join(dir, config.lockName), "utf8")) === lock, "Committed lock does not match the bundle");
    console.log(`PASS: ${config.bundleName} reproduces from ${bundle.source.files.length} fixed sources (sha256 ${sha256(bytes)}).`);
    return;
  }
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, config.bundleName), bytes);
  await writeFile(path.join(dir, config.lockName), lock);
  console.log(lock);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => { console.error(error.message); process.exitCode = 1; });
}
