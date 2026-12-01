"use client";

import { useState } from "react";
import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { heatColor } from "@/lib/wikipedia-clock-colors";
import type { ClockSeries, CurveMode, DayRow } from "@/lib/wikipedia-clock-publication";

const modeLabels: Record<CurveMode, string> = { all: "28日すべて", workdays: "平日（祝日を除く）", weekends: "土日" };
const colors: Record<string, string> = { ja: "#be123c", ko: "#2563eb", de: "#b45309", hi: "#047857", en: "#6d28d9", all: "#334155" };
const axis = { fontSize: 12, fill: "#475569" };
const hours = Array.from({ length: 24 }, (_, h) => h);


function ModeSwitch({ mode, setMode, label }: { mode: CurveMode; setMode: (m: CurveMode) => void; label: string }) {
  return <div role="group" aria-label={label} className="flex flex-wrap gap-2">
    {(Object.keys(modeLabels) as CurveMode[]).map((m) => <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}
      className={`rounded-full border px-3 py-1.5 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 ${mode === m ? "border-indigo-900 bg-indigo-900 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-indigo-500"}`}>{modeLabels[m]}</button>)}
  </div>;
}

function Scale() {
  return <div className="flex items-center gap-2 text-xs text-slate-600" aria-hidden="true">
    <span>静か</span>
    <span className="h-3 w-40 rounded" style={{ background: `linear-gradient(to right, ${[0, 25, 50, 75, 100].map(heatColor).join(",")})` }} />
    <span>ピーク（100）</span>
  </div>;
}

/** Language editions × local clock bucket. */
export function ClockHeatmap({ series }: { series: ClockSeries[] }) {
  const [mode, setMode] = useState<CurveMode>("all");
  return <div className="space-y-4">
    <ModeSwitch mode={mode} setMode={setMode} label="ヒートマップの対象日" />
    <div className="overflow-x-auto">
      <div className="min-w-[560px]" role="img" aria-label={`言語版ごと・現地時刻ごとの閲覧指数のヒートマップ（${modeLabels[mode]}）。表形式の数値は図の下にあります。`}>
        <div className="grid items-center gap-[2px]" style={{ gridTemplateColumns: "7.5rem repeat(24, minmax(0, 1fr))" }}>
          <span />
          {hours.map((h) => <span key={h} className="text-center text-[10px] text-slate-500">{h % 3 === 0 ? h : ""}</span>)}
          {series.map((s) => [
            <span key={`${s.key}-label`} className="pr-2 text-xs font-semibold text-slate-800">{s.label}{s.timezone === "UTC" ? <span className="ml-1 font-normal text-slate-500">UTC</span> : null}</span>,
            ...s.curves[mode].map((p) => <span key={`${s.key}-${p.hour}`} title={`${s.label} ${p.hour}時${s.minuteOffset ? `${s.minuteOffset}分` : ""}〜：${p.index}`} className="block h-8 rounded-[3px]" style={{ background: heatColor(p.index) }} />),
          ])}
        </div>
        <p className="mt-2 text-[11px] text-slate-500">横軸は各言語版の現地時刻（英語版・全体合計はUTC）。ヒンディー語版は30分ずれた区間（例：0は0時30分〜1時30分）。</p>
      </div>
    </div>
    <Scale />
  </div>;
}

/** 24-hour curves of the local editions. */
export function ClockCurves({ series }: { series: ClockSeries[] }) {
  const [mode, setMode] = useState<CurveMode>("all");
  const data = hours.map((hour) => Object.fromEntries([["hour", hour], ...series.map((s) => [s.key, s.curves[mode][hour].index])]));
  return <div className="space-y-4">
    <ModeSwitch mode={mode} setMode={setMode} label="曲線の対象日" />
    <div className="h-80 w-full" role="img" aria-label={`4つの言語版の24時間の閲覧指数（${modeLabels[mode]}）`}>
      <ResponsiveContainer width="100%" height="100%"><LineChart data={data} margin={{ top: 12, right: 16, bottom: 4, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="hour" type="number" domain={[0, 23]} ticks={[0, 3, 6, 9, 12, 15, 18, 21]} tickFormatter={(v) => `${v}時`} tick={axis} />
        <YAxis domain={[0, 115]} ticks={[0, 25, 50, 75, 100]} tick={axis} width={36} />
        <ReferenceLine y={50} stroke="#94a3b8" strokeDasharray="4 4" />
        <Tooltip formatter={(v, name) => [Number(v).toFixed(1), series.find((s) => s.key === name)?.label ?? String(name)]} labelFormatter={(v) => `${v}時台（ヒンディー語版は${v}時30分〜）`} />
        <Legend formatter={(value) => series.find((s) => s.key === value)?.label ?? value} />
        {series.map((s) => <Line key={s.key} type="monotone" dataKey={s.key} stroke={colors[s.key]} strokeWidth={2.5} dot={false} isAnimationActive={false} />)}
      </LineChart></ResponsiveContainer>
    </div>
  </div>;
}

/** Workdays vs weekends (and weekday holidays) for one edition. */
export function WeekdayPanel({ series }: { series: ClockSeries }) {
  const data = hours.map((hour) => ({ hour, workdays: series.curves.workdays[hour].index, weekends: series.curves.weekends[hour].index, holidays: series.curves.holidays?.[hour].index ?? null }));
  return <div className="h-56 w-full" role="img" aria-label={`${series.label}：平日と土日の24時間の閲覧指数`}>
    <ResponsiveContainer width="100%" height="100%"><LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="hour" type="number" domain={[0, 23]} ticks={[0, 6, 12, 18]} tickFormatter={(v) => `${v}時`} tick={axis} />
      <YAxis domain={[0, 120]} ticks={[0, 50, 100]} tick={axis} width={40} />
      <Tooltip formatter={(v, name) => [v == null ? "—" : Number(v).toFixed(1), name === "workdays" ? "平日" : name === "weekends" ? "土日" : "平日の祝日"]} labelFormatter={(v) => `${v}時${series.minuteOffset ? "30分〜" : "台"}`} />
      <Legend formatter={(value) => (value === "workdays" ? "平日" : value === "weekends" ? "土日" : "平日の祝日")} />
      <Line type="monotone" dataKey="workdays" stroke="#1e3a8a" strokeWidth={2.5} dot={false} isAnimationActive={false} />
      <Line type="monotone" dataKey="weekends" stroke="#d97706" strokeWidth={2.5} dot={false} isAnimationActive={false} />
      {series.curves.holidays ? <Line type="monotone" dataKey="holidays" stroke="#64748b" strokeWidth={1.5} strokeDasharray="5 4" dot={false} isAnimationActive={false} /> : null}
    </LineChart></ResponsiveContainer>
  </div>;
}

const groupLabel: Record<DayRow["group"], string> = { workday: "", weekend: "土日", holiday: "祝日" };

/** 28 days × 24 buckets for one selected series. */
export function DayHourCalendar({ series, initial = "hi" }: { series: ClockSeries[]; initial?: string }) {
  const [key, setKey] = useState(initial);
  const s = series.find((x) => x.key === key) ?? series[0];
  return <div className="space-y-4">
    <div role="group" aria-label="表示する言語版" className="flex flex-wrap gap-2">
      {series.map((x) => <button key={x.key} type="button" aria-pressed={x.key === s.key} onClick={() => setKey(x.key)}
        className={`rounded-full border px-3 py-1.5 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 ${x.key === s.key ? "border-indigo-900 bg-indigo-900 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-indigo-500"}`}>{x.label}{x.timezone === "UTC" ? "（UTC）" : ""}</button>)}
    </div>
    <div className="overflow-x-auto">
      <div className="min-w-[560px]" role="img" aria-label={`${s.label}の28日間×24時間の閲覧指数。100はこの言語版の全日平均のピーク。`}>
        <div className="grid items-center gap-[2px]" style={{ gridTemplateColumns: "6.5rem repeat(24, minmax(0, 1fr))" }}>
          <span />
          {hours.map((h) => <span key={h} className="text-center text-[10px] text-slate-500">{h % 3 === 0 ? h : ""}</span>)}
          {s.days.map((d) => [
            <span key={`${d.date}-label`} className={`pr-2 text-[11px] tabular-nums ${d.group === "workday" ? "text-slate-700" : "font-bold text-amber-800"}`}>{d.date.slice(5).replace("-", "/")} {d.weekday} {groupLabel[d.group]}</span>,
            ...d.index.map((v, h) => <span key={`${d.date}-${h}`} title={`${d.date} ${h}時${s.minuteOffset ? "30分" : ""}〜：${v ?? "—"}`} className="block h-4 rounded-[2px]" style={{ background: heatColor(v) }} />),
          ])}
        </div>
      </div>
    </div>
    <Scale />
    <p className="text-xs text-slate-500">時刻は{s.timezone === "UTC" ? "UTC" : `${s.label}の現地時刻（${s.timezone}）`}。100を超える時間帯は最も明るい色で表示しています。</p>
  </div>;
}
