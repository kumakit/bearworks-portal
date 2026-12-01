// Pure helpers for the Wikipedia clock analysis (Issue mission-control#457).
// Source: Wikimedia Analytics API, pageviews aggregate, hourly, agent=user (CC0 1.0).
import { createHash } from "node:crypto";

export const HOUR = 3_600_000;
export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function requireCondition(condition, message) {
  if (!condition) throw new Error(message);
}

export const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
export const round = (value, digits = 4) => (value === null ? null : Number(value.toFixed(digits)));
const mean = (values) => values.reduce((sum, x) => sum + x, 0) / values.length;

const formatters = new Map();
export function localParts(time, zone) {
  if (!formatters.has(zone)) {
    formatters.set(zone, new Intl.DateTimeFormat("en-CA", {
      timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23", weekday: "short",
    }));
  }
  const p = Object.fromEntries(formatters.get(zone).formatToParts(new Date(time)).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour), minute: Number(p.minute), weekday: p.weekday };
}

/** Wikimedia hourly timestamps are YYYYMMDDHH (UTC). The value covers [HH:00, HH+1:00) UTC. */
export function parseTimestamp(text) {
  requireCondition(typeof text === "string" && /^\d{10}$/.test(text), `Invalid timestamp ${text}`);
  const iso = `${text.slice(0, 4)}-${text.slice(4, 6)}-${text.slice(6, 8)}T${text.slice(8, 10)}:00:00Z`;
  const time = Date.parse(iso);
  requireCondition(Number.isFinite(time) && new Date(time).toISOString().startsWith(iso.slice(0, 13)), `Invalid timestamp ${text}`);
  return time;
}

export function formatTimestamp(time) {
  return new Date(time).toISOString().slice(0, 13).replace(/[-T]/g, "");
}

/** Validate one aggregate response and return ordered, continuous hourly rows. Missing hours are errors, never zero. */
export function readAggregate(payload, { project, access = "all-access", agent = "user" }) {
  const items = payload?.items;
  requireCondition(Array.isArray(items) && items.length > 0, `${project}: no items`);
  const rows = [];
  for (const [i, item] of items.entries()) {
    requireCondition(item.project === project && item.access === access && item.agent === agent && item.granularity === "hourly", `${project}: unexpected series metadata`);
    requireCondition(Number.isSafeInteger(item.views) && item.views >= 0, `${project}: invalid views`);
    const time = parseTimestamp(item.timestamp);
    if (i > 0) requireCondition(time - rows[i - 1].time === HOUR, `${project}: duplicate, missing, or unordered hour at ${item.timestamp}`);
    rows.push({ time, views: item.views });
  }
  return rows;
}

/**
 * Assign each UTC hourly bucket to the local date and local clock time at which it starts.
 * For whole-hour offsets a bucket is a local clock hour. For Asia/Kolkata (UTC+5:30) a bucket
 * spans local hh:30 to hh+1:30; it is labelled by its start and never rounded to hh:00.
 */
export function localBuckets(rows, zone, startDate, endExclusive) {
  const selected = [];
  for (const row of rows) {
    const p = localParts(row.time, zone);
    if (p.date >= startDate && p.date < endExclusive) selected.push({ ...row, ...p });
  }
  requireCondition(selected.length > 0, `${zone}: no buckets in the analysis window`);
  const minutes = new Set(selected.map((x) => x.minute));
  requireCondition(minutes.size === 1, `${zone}: buckets have mixed local minute offsets`);
  const dates = [...new Set(selected.map((x) => x.date))];
  // Every local date between start and end must be present (missing data is an error).
  const expected = [];
  for (let t = Date.parse(`${startDate}T00:00:00Z`); t < Date.parse(`${endExclusive}T00:00:00Z`); t += 24 * HOUR) {
    expected.push(new Date(t).toISOString().slice(0, 10));
  }
  requireCondition(dates.join() === expected.join(), `${zone}: local dates are incomplete`);
  // The first bucket of the first day must start within the first local hour, and the window must be gap-free.
  requireCondition(selected[0].hour === 0, `${zone}: the source does not cover the start of the first local day`);
  const lastExpectedEnd = selected.at(-1).time + HOUR;
  const nextLocal = localParts(lastExpectedEnd, zone);
  requireCondition(nextLocal.date >= endExclusive, `${zone}: the source does not cover the end of the last local day`);
  return { buckets: selected, minuteOffset: [...minutes][0] };
}

/**
 * Hour-of-day profile. index = mean views at that local clock bucket / peak of the all-days mean curve × 100.
 * Weekday and weekend curves use the same denominator so they can be compared with each other.
 */
export function summarizeSeries(buckets, { holidays = [] } = {}) {
  const holidaySet = new Set(holidays.map((h) => h.date));
  const group = (b) => (holidaySet.has(b.date) ? "holiday" : b.weekday === "Sat" || b.weekday === "Sun" ? "weekend" : "workday");
  const hoursPerDate = new Map();
  for (const b of buckets) hoursPerDate.set(b.date, (hoursPerDate.get(b.date) ?? 0) + 1);
  const meanCurve = (predicate) => Array.from({ length: 24 }, (_, hour) => {
    const selected = buckets.filter((b) => b.hour === hour && predicate(b));
    return { hour, views: selected.length ? mean(selected.map((b) => b.views)) : null, samples: selected.length };
  });
  const all = meanCurve(() => true);
  requireCondition(all.every((x) => x.views !== null), "Every clock hour needs data");
  const denominator = Math.max(...all.map((x) => x.views));
  requireCondition(denominator > 0, "Cannot normalize an all-zero series");
  const curve = (rows) => rows.map((x) => ({ hour: x.hour, index: x.views === null ? null : round((x.views / denominator) * 100, 2), meanViews: x.views === null ? null : Math.round(x.views), samples: x.samples }));
  const weekendDays = new Set(buckets.filter((b) => group(b) === "weekend").map((b) => b.date));
  const workdays = new Set(buckets.filter((b) => group(b) === "workday").map((b) => b.date));
  const holidayDates = new Set(buckets.filter((b) => group(b) === "holiday").map((b) => b.date));
  const curves = {
    all: curve(all),
    workdays: curve(meanCurve((b) => group(b) === "workday")),
    weekends: curve(meanCurve((b) => group(b) === "weekend")),
    ...(holidayDates.size ? { holidays: curve(meanCurve((b) => group(b) === "holiday")) } : {}),
  };
  const dailyTotals = [...hoursPerDate.keys()].map((date) => {
    const day = buckets.filter((b) => b.date === date);
    return { date, weekday: day[0].weekday, group: group(day[0]), views: day.reduce((s, b) => s + b.views, 0), hours: day.length };
  });
  return {
    denominatorViews: Math.round(denominator),
    dates: hoursPerDate.size,
    hoursPerDate: [...new Set(hoursPerDate.values())],
    workdayDates: workdays.size, weekendDates: weekendDays.size, holidayDates: [...holidayDates],
    datesPerWeekday: Object.fromEntries(WEEKDAYS.map((d) => [d, dailyTotals.filter((x) => x.weekday === d).length])),
    curves,
    metrics: Object.fromEntries(Object.entries(curves).map(([name, c]) => [name, curveMetrics(c)])),
    dailyTotals,
  };
}

/**
 * Descriptive metrics of a 24-point index curve.
 * - peak/trough: all tied hours are kept.
 * - troughToPeakPercent: trough index / peak index × 100 (how deep the quiet period is).
 * - quietHours: clock hours whose index is below 50 % of that curve's own peak.
 * - riseHour: first clock hour after the trough at which the curve reaches 50 % of its own peak.
 */
export function curveMetrics(curve) {
  const values = curve.map((x) => x.index);
  requireCondition(values.length === 24 && values.every((v) => typeof v === "number"), "A curve needs 24 numeric points");
  const peak = Math.max(...values), trough = Math.min(...values);
  const troughHours = curve.filter((x) => x.index === trough).map((x) => x.hour);
  const half = peak / 2;
  let riseHour = null;
  for (let step = 1; step <= 24; step++) {
    const hour = (troughHours[0] + step) % 24;
    if (values[hour] >= half) { riseHour = hour; break; }
  }
  return {
    peakHours: curve.filter((x) => x.index === peak).map((x) => x.hour), peak,
    troughHours, trough,
    troughToPeakPercent: round((trough / peak) * 100, 1),
    quietHours: curve.filter((x) => x.index < half).map((x) => x.hour),
    riseHour,
  };
}

const median = (values) => {
  const s = [...values].sort((a, b) => a - b), m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

/**
 * Exploratory screen: residual (%) of each bucket from the median of the same weekday and clock hour
 * over the 4 weeks. Flags |residual − median residual| > max(minPoints, 6 × 1.4826 × MAD).
 * This is a screen for further checking, not a significance test or a cause.
 */
export function screenUnusualHours(buckets, { minPoints = 25 } = {}) {
  const baselines = new Map();
  for (const b of buckets) {
    const key = `${b.weekday}-${b.hour}`;
    if (!baselines.has(key)) baselines.set(key, []);
    baselines.get(key).push(b.views);
  }
  const residuals = buckets.flatMap((b) => {
    const base = median(baselines.get(`${b.weekday}-${b.hour}`));
    return base > 0 ? [{ utc: formatTimestamp(b.time), date: b.date, hour: b.hour, views: b.views, baseline: base, percent: 100 * (b.views / base - 1) }] : [];
  });
  const center = median(residuals.map((r) => r.percent));
  const mad = median(residuals.map((r) => Math.abs(r.percent - center)));
  const threshold = Math.max(minPoints, 6 * 1.4826 * mad);
  return {
    method: `Residual percent from the median of the same weekday and clock hour over the period; flagged when |residual − ${round(center, 2)}| > max(${minPoints}, 6 × 1.4826 × MAD).`,
    residualMedian: round(center, 2), mad: round(mad, 2), thresholdPoints: round(threshold, 2),
    candidates: residuals.filter((r) => Math.abs(r.percent - center) > threshold)
      .map((r) => ({ utc: r.utc, localDate: r.date, localHour: r.hour, views: r.views, baselineViews: Math.round(r.baseline), percent: round(r.percent, 1) })),
  };
}

/** Deterministic JSON bytes used for bundles and locks. */
export const jsonBytes = (value) => `${JSON.stringify(value, null, 2)}\n`;
