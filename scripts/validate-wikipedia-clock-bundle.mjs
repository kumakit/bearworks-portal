// Fail-closed checks for /labs/wikipedia-clock:
// 1) the committed bundle and lock reproduce exactly from the fixed Wikimedia responses;
// 2) every qualitative statement in the article still holds for the bundle.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as config from "./wikipedia-clock/config.mjs";
import { buildBundle, loadSources } from "./wikipedia-clock/generate-bundle.mjs";
import { jsonBytes, sha256 } from "./wikipedia-clock/lib.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(root, config.bundleDir);
const expected = jsonBytes(buildBundle(await loadSources(root)));
const committed = await readFile(path.join(dir, config.bundleName), "utf8");
assert.equal(committed, expected, "bundle must reproduce exactly from data/wikipedia-clock/source");
const lock = JSON.parse(await readFile(path.join(dir, config.lockName), "utf8"));
assert.equal(lock.filename, config.bundleName);
assert.equal(lock.version, config.version);
assert.equal(lock.bytes, Buffer.byteLength(committed));
assert.equal(lock.sha256, sha256(committed));

const bundle = JSON.parse(committed);
const local = Object.fromEntries(bundle.local.map((s) => [s.key, s]));
const utc = Object.fromEntries(bundle.utc.map((s) => [s.key, s]));
assert.deepEqual(Object.keys(local), ["ja", "ko", "de", "hi"]);
assert.deepEqual(Object.keys(utc), ["en", "all"]);
assert.equal(bundle.source.license, "CC0 1.0");

// Claim 1: every local edition is busiest in the evening (20:00–21:59 buckets) and quietest at 03:00–04:59.
for (const s of bundle.local) {
  assert.equal(s.matrix.length, 28);
  assert(s.metrics.all.peakHours.every((h) => h === 20 || h === 21), `${s.key} evening peak`);
  assert(s.metrics.all.troughHours.every((h) => h === 3 || h === 4), `${s.key} early-morning trough`);
}
assert.equal(local.hi.bucketMinuteOffset, 30);

// Claim 2: depth of the night ranks de < hi < ja < ko (lowest bucket as % of peak).
const depth = ["de", "hi", "ja", "ko"].map((k) => local[k].metrics.all.troughToPeakPercent);
assert.deepEqual([...depth].sort((a, b) => a - b), depth, "night depth ranking");

// Claim 3: the UTC reference series never get as quiet as any local edition.
for (const s of bundle.utc) {
  assert.equal(s.metrics.all.quietHours.length, 0, `${s.key} has no hour below half its peak`);
  assert(s.metrics.all.troughToPeakPercent > Math.max(...depth) * 2, `${s.key} shallower night than any local edition`);
}

// Claim 4: weekday signatures, checked day by day (not only on averages).
const groupOf = (s, day) => (s.holidays.some((h) => h.date === day.date) ? "holiday" : ["Sat", "Sun"].includes(day.weekday) ? "weekend" : "workday");
const bump = (day, h) => day.index[h] - (day.index[h - 1] + day.index[h + 1]) / 2;
const split = (s, f) => {
  const work = s.matrix.filter((d) => groupOf(s, d) === "workday").map(f);
  const off = s.matrix.filter((d) => groupOf(s, d) !== "workday").map(f);
  return { work, off };
};
const jaNoon = split(local.ja, (d) => bump(d, 12));
assert.equal(jaNoon.work.length, 16);
assert(Math.min(...jaNoon.work) > Math.max(...jaNoon.off), "ja: every workday noon bump exceeds every weekend/holiday");
assert(Math.min(...jaNoon.work) > 5, "ja: noon bump on every workday");
const koNoon = split(local.ko, (d) => bump(d, 12));
assert.equal(koNoon.work.length, 16);
assert(Math.max(...koNoon.work) < 0, "ko: noon dip on every workday");
const deMorning = split(local.de, (d) => d.index[7]);
assert.equal(deMorning.work.length, 20);
assert(Math.min(...deMorning.work) > Math.max(...deMorning.off), "de: every workday 07:00 exceeds every weekend");

assert.deepEqual(local.de.metrics.all.quietHours, [0, 1, 2, 3, 4, 5, 6, 7, 8], "de: one continuous quiet stretch");
assert(local.de.metrics.weekends.peak > local.de.metrics.workdays.peak, "de: weekend evening peak above workdays");

// Claim 5: calendar events found by the exploratory screen.
assert.equal(local.ko.screen.candidates.length, 1);
assert(local.ko.screen.candidates[0].localDate === "2026-10-17" && local.ko.screen.candidates[0].percent < 0, "ko: one low early-morning hour, Chuseok not flagged");
const hiDay = local.hi.screen.candidates.filter((c) => c.localDate === "2026-10-02");
assert(hiDay.some((c) => c.localHour === 7 && c.percent > 90), "hi: Gandhi Jayanti morning spike");
assert(local.ja.screen.candidates.length > 0 && local.ja.screen.candidates.every((c) => ["2026-09-22", "2026-09-23"].includes(c.localDate) && c.localHour <= 3 && c.percent > 0), "ja: only holiday late-night increases");
assert.equal(local.de.screen.candidates.length, 0);
assert(utc.en.screen.candidates.length > 0 && utc.en.screen.candidates.every((c) => c.utc.startsWith("20261003")), "en: unexplained 2026-10-03 rise");
assert.equal(utc.all.screen.candidates.length, 0);

// Claim 6: supporting evidence quoted in the article.
const evidence = Object.fromEntries(bundle.evidence.items.map((e) => [e.key, e]));
assert.deepEqual(evidence["hi-top-2026-10-02"].top.slice(0, 2).map((a) => [a.rank, a.title]), [[1, "लालबहादुर शास्त्री"], [2, "महात्मा गांधी"]]);
const enExtra = utc.en.screen.candidates.reduce((sum, c) => sum + c.views - c.baselineViews, 0);
const enTop = evidence["en-top-2026-10-03"].top[0];
assert(enExtra > 5 * enTop.views, "en: the extra views are far larger than the most-read article of the whole day");

console.log(`PASS: wikipedia-clock ${config.version} reproduces from ${bundle.source.files.length} CC0 sources (sha256 ${lock.sha256}); 6 groups of article claims hold day by day.`);
