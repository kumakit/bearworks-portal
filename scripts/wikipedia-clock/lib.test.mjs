import assert from "node:assert/strict";
import test from "node:test";
import { curveMetrics, formatTimestamp, localBuckets, parseTimestamp, readAggregate, screenUnusualHours, summarizeSeries, HOUR } from "./lib.mjs";
import { userAgent } from "./fetch.mjs";

const item = (project, time, views) => ({ project, access: "all-access", agent: "user", granularity: "hourly", timestamp: formatTimestamp(time), views });
function series(project, startIso, hours, viewsAt = () => 100) {
  const start = Date.parse(startIso);
  return { items: Array.from({ length: hours }, (_, i) => item(project, start + i * HOUR, viewsAt(start + i * HOUR, i))) };
}

test("timestamps are UTC hour starts in YYYYMMDDHH form", () => {
  assert.equal(parseTimestamp("2026092014"), Date.parse("2026-09-20T14:00:00Z"));
  assert.equal(formatTimestamp(Date.parse("2026-10-18T23:00:00Z")), "2026101823");
  for (const bad of ["20260920", "2026092024", "2026023112", 2026092014]) assert.throws(() => parseTimestamp(bad));
});

test("missing, duplicate and unordered hours are errors; zero views are kept", () => {
  const ok = series("ja.wikipedia", "2026-09-20T15:00:00Z", 3, (_, i) => (i === 1 ? 0 : 10));
  assert.deepEqual(readAggregate(ok, { project: "ja.wikipedia" }).map((r) => r.views), [10, 0, 10]);
  const gap = structuredClone(ok); gap.items.splice(1, 1);
  assert.throws(() => readAggregate(gap, { project: "ja.wikipedia" }), /missing/);
  const dup = structuredClone(ok); dup.items[1] = { ...dup.items[0] };
  assert.throws(() => readAggregate(dup, { project: "ja.wikipedia" }), /duplicate/);
  const wrong = structuredClone(ok); wrong.items[0].project = "de.wikipedia";
  assert.throws(() => readAggregate(wrong, { project: "ja.wikipedia" }), /metadata/);
  for (const views of [-1, 1.5, null, "10"]) {
    const bad = structuredClone(ok); bad.items[2].views = views;
    assert.throws(() => readAggregate(bad, { project: "ja.wikipedia" }), /views/);
  }
  const daily = structuredClone(ok); daily.items[0].granularity = "daily";
  assert.throws(() => readAggregate(daily, { project: "ja.wikipedia" }));
});

test("Asia/Tokyo: UTC 15:00 starts the next local day; 28 days give 672 local clock hours", () => {
  const rows = readAggregate(series("ja.wikipedia", "2026-09-20T15:00:00Z", 681), { project: "ja.wikipedia" });
  const { buckets, minuteOffset } = localBuckets(rows, "Asia/Tokyo", "2026-09-21", "2026-10-19");
  assert.equal(minuteOffset, 0);
  assert.equal(buckets.length, 672);
  assert.deepEqual([buckets[0].date, buckets[0].hour, buckets[0].weekday], ["2026-09-21", 0, "Mon"]);
  assert.deepEqual([buckets.at(-1).date, buckets.at(-1).hour], ["2026-10-18", 23]);
});

test("Asia/Kolkata: buckets start at local hh:30 and are never rounded to hh:00", () => {
  const rows = readAggregate(series("hi.wikipedia", "2026-09-20T15:00:00Z", 681), { project: "hi.wikipedia" });
  const { buckets, minuteOffset } = localBuckets(rows, "Asia/Kolkata", "2026-09-21", "2026-10-19");
  assert.equal(minuteOffset, 30);
  assert.equal(buckets.length, 672);
  assert.equal(new Date(buckets[0].time).toISOString(), "2026-09-20T19:00:00.000Z");
  assert.deepEqual([buckets[0].date, buckets[0].hour, buckets[0].minute], ["2026-09-21", 0, 30]);
  // The 23:30 bucket belongs to the local date on which it starts.
  assert.deepEqual([buckets.at(-1).date, buckets.at(-1).hour], ["2026-10-18", 23]);
});

test("summer-time end keeps a 25-hour local day instead of hiding an hour", () => {
  const rows = readAggregate(series("de.wikipedia", "2026-10-23T22:00:00Z", 24 * 4), { project: "de.wikipedia" });
  const { buckets } = localBuckets(rows, "Europe/Berlin", "2026-10-24", "2026-10-27");
  const perDate = Object.groupBy(buckets, (b) => b.date);
  assert.equal(perDate["2026-10-25"].length, 25);
  assert.equal(perDate["2026-10-24"].length, 24);
});

test("windows that do not cover the first or last local hour are rejected", () => {
  const late = readAggregate(series("ja.wikipedia", "2026-09-20T16:00:00Z", 680), { project: "ja.wikipedia" });
  assert.throws(() => localBuckets(late, "Asia/Tokyo", "2026-09-21", "2026-10-19"), /start of the first local day|incomplete/);
  const short = readAggregate(series("ja.wikipedia", "2026-09-20T15:00:00Z", 600), { project: "ja.wikipedia" });
  assert.throws(() => localBuckets(short, "Asia/Tokyo", "2026-09-21", "2026-10-19"), /incomplete|end of the last/);
});

function syntheticWeek(weeks = 2) {
  // Weeks from 2026-09-21 (Mon) in UTC. Weekends double the 20:00 value.
  const rows = readAggregate(series("x", "2026-09-21T00:00:00Z", 24 * 7 * weeks, (time) => {
    const d = new Date(time), hour = d.getUTCHours(), day = d.getUTCDay();
    const weekend = day === 0 || day === 6;
    return hour === 20 ? (weekend ? 400 : 200) : hour === 4 ? 10 : 100;
  }), { project: "x" });
  const end = new Date(Date.parse("2026-09-21T00:00:00Z") + weeks * 7 * 24 * HOUR).toISOString().slice(0, 10);
  return localBuckets(rows, "UTC", "2026-09-21", end).buckets;
}

test("index uses the all-days peak as 100 and the same denominator for workdays and weekends", () => {
  const summary = summarizeSeries(syntheticWeek(), { holidays: [{ date: "2026-09-22" }] });
  // All-days mean at 20:00 = (9 workdays*200 + 1 holiday*200 + 4 weekend*400) / 14
  const denominator = (10 * 200 + 4 * 400) / 14;
  assert.equal(summary.denominatorViews, Math.round(denominator));
  assert.equal(summary.curves.all[20].index, 100);
  assert.equal(summary.curves.workdays[20].index, Number(((200 / denominator) * 100).toFixed(2)));
  assert.equal(summary.curves.weekends[20].index, Number(((400 / denominator) * 100).toFixed(2)));
  assert.equal(summary.workdayDates, 9);
  assert.equal(summary.weekendDates, 4);
  assert.deepEqual(summary.holidayDates, ["2026-09-22"]);
  assert.equal(summary.curves.holidays[20].samples, 1);
  assert.equal(summary.curves.workdays[20].samples, 9);
  assert.deepEqual(summary.datesPerWeekday, { Mon: 2, Tue: 2, Wed: 2, Thu: 2, Fri: 2, Sat: 2, Sun: 2 });
});

test("curve metrics keep ties and wrap the rise hour past midnight", () => {
  const values = Array.from({ length: 24 }, (_, h) => (h === 5 || h === 6 ? 100 : h === 22 || h === 23 ? 10 : 40));
  const metrics = curveMetrics(values.map((index, hour) => ({ hour, index })));
  assert.deepEqual(metrics.peakHours, [5, 6]);
  assert.deepEqual(metrics.troughHours, [22, 23]);
  assert.equal(metrics.troughToPeakPercent, 10);
  assert.equal(metrics.riseHour, 5);
  assert.equal(metrics.quietHours.length, 22);
  assert.throws(() => curveMetrics(values.slice(1).map((index, hour) => ({ hour, index }))));
});

test("the exploratory screen flags an injected spike but not ordinary hours", () => {
  const buckets = syntheticWeek(4);
  const spiked = buckets.map((b) => (b.date === "2026-09-30" && b.hour === 9 ? { ...b, views: 300 } : b));
  const screen = screenUnusualHours(spiked);
  assert.equal(screen.candidates.length, 1);
  assert.deepEqual([screen.candidates[0].localDate, screen.candidates[0].localHour], ["2026-09-30", 9]);
  assert.equal(screenUnusualHours(buckets).candidates.length, 0);
});

test("the User-Agent is informative and carries contact only when the operator sets it", () => {
  assert.match(userAgent(""), /^wikipedia-clock-analysis\/1\.0 \(one-off research script\) node\//);
  assert.match(userAgent("https://example.org/contact"), /\(one-off research script; https:\/\/example\.org\/contact\)/);
});
