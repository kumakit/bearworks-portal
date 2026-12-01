import bundle from "@/app/(non-monetized)/labs/wikipedia-clock/data/wikipedia-clock-2026-12-02.r1.json";
import lock from "@/app/(non-monetized)/labs/wikipedia-clock/data/wikipedia-clock-2026-12-02.r1.lock.json";

export { bundle as wikipediaClockBundle, lock as wikipediaClockLock };

export type CurvePoint = { hour: number; index: number | null; meanViews: number | null; samples: number };
export type CurveMode = "all" | "workdays" | "weekends";
export type DayRow = { date: string; weekday: string; index: (number | null)[]; group: "workday" | "weekend" | "holiday" };
export type ClockSeries = {
  key: string;
  label: string;
  timezone: string;
  minuteOffset: number;
  curves: { all: CurvePoint[]; workdays: CurvePoint[]; weekends: CurvePoint[]; holidays?: CurvePoint[] };
  days: DayRow[];
};

type Local = (typeof bundle.local)[number];
type Utc = (typeof bundle.utc)[number];

const groupOf = (holidays: { date: string }[], date: string, weekday: string): DayRow["group"] =>
  holidays.some((h) => h.date === date) ? "holiday" : weekday === "Sat" || weekday === "Sun" ? "weekend" : "workday";

function fromLocal(s: Local): ClockSeries {
  const curves = s.curves as ClockSeries["curves"];
  return {
    key: s.key, label: s.label, timezone: s.timezone, minuteOffset: s.bucketMinuteOffset, curves,
    days: s.matrix.map((d) => ({ date: d.date, weekday: d.weekday, index: d.index, group: groupOf(s.holidays, d.date, d.weekday) })),
  };
}

function fromUtc(s: Utc): ClockSeries {
  const byDate = new Map<string, (number | null)[]>();
  for (const row of s.hourly) {
    const date = `${row.utc.slice(0, 4)}-${row.utc.slice(4, 6)}-${row.utc.slice(6, 8)}`;
    if (!byDate.has(date)) byDate.set(date, Array(24).fill(null));
    byDate.get(date)![Number(row.utc.slice(8, 10))] = Math.round((row.views / s.denominatorViews) * 1000) / 10;
  }
  return {
    key: s.key, label: s.label, timezone: "UTC", minuteOffset: 0, curves: s.curves as ClockSeries["curves"],
    days: [...byDate.entries()].map(([date, index]) => {
      const weekday = new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });
      return { date, weekday, index, group: groupOf([], date, weekday) };
    }),
  };
}

export const localClockSeries: ClockSeries[] = bundle.local.map(fromLocal);
export const utcClockSeries: ClockSeries[] = bundle.utc.map(fromUtc);
export const localByKey = Object.fromEntries(bundle.local.map((s) => [s.key, s])) as Record<string, Local>;
export const utcByKey = Object.fromEntries(bundle.utc.map((s) => [s.key, s])) as Record<string, Utc>;
export const evidenceByKey = Object.fromEntries(bundle.evidence.items.map((e) => [e.key, e]));

/** "21時台" or, for Asia/Kolkata, "20時30分〜" */
export function bucketLabel(hour: number, minuteOffset: number) {
  return minuteOffset ? `${hour}時${minuteOffset}分〜` : `${hour}時台`;
}

export { heatColor } from "./wikipedia-clock-colors";

export const fmt = (value: number, digits = 0) => value.toLocaleString("ja-JP", { minimumFractionDigits: digits, maximumFractionDigits: digits });

/** Day-by-day noon bump: index at 12h minus the mean of 11h and 13h. */
export function noonBumps(s: Local) {
  const days = fromLocal(s).days;
  const bump = (d: DayRow) => (d.index[12]! - (d.index[11]! + d.index[13]!) / 2);
  return {
    workdays: days.filter((d) => d.group === "workday").map(bump),
    others: days.filter((d) => d.group !== "workday").map(bump),
  };
}
