type Pair = [number, number];
type Sample = { date: string; count: number; cpu?: Pair; memory?: Pair; load?: Pair; swap?: Pair };
export type Capacity = {
  at: string; cpus?: number; MemAvailable?: number; MemTotal?: number;
  diskFree?: number; SwapFree?: number; SwapTotal?: number; load?: number;
  days?: Sample[]; hours?: Sample[];
};

function number(n?: number) {
  return n != null && Number.isFinite(n) ? String(n) : "—";
}

function Meter({ pair }: { pair?: Pair }) {
  if (!pair) return <td className="text-center">—</td>;
  return <td className="px-2 py-1.5">
    <div className="flex justify-between gap-2"><span>{number(pair[0])}</span><strong>{number(pair[1])}</strong></div>
    <div className="mt-1 h-1.5 rounded bg-slate-500/20 relative">
      <div className="absolute h-full rounded bg-cyan-500" style={{width: pair[0] + "%"}} />
      <div className="absolute h-2 w-0.5 -top-px bg-amber-500" style={{left: pair[1] + "%"}} />
    </div>
  </td>;
}

function History({ rows, hourly = false }: { rows?: Sample[]; hourly?: boolean }) {
  const label = hourly ? "直近24時間" : "直近7日間（本日は途中）";
  return <div>
    <h3 className="font-bold mb-2">{label}</h3>
    {!rows?.length ? <p>履歴なし</p> :
      <div className="overflow-x-auto">
        <table className="w-full text-xs tabular-nums whitespace-nowrap" aria-label={label}>
          <thead><tr className="text-left">
            <th>{hourly ? "開始 JST" : "日付 JST"}</th>
            <th className="px-2">CPU %</th><th className="px-2">メモリ %</th>
            {hourly && <><th className="px-2">負荷 5分</th><th className="px-2">Swap %</th></>}
            <th className="text-right">件数</th>
          </tr></thead>
          <tbody>{rows.map(r => <tr key={r.date} className="border-t border-slate-500/20">
            <th scope="row" className="text-left font-medium pr-2">{r.date.slice(5,10).replace("-", "/")} {r.date.slice(11,16)}</th>
            <Meter pair={r.cpu}/><Meter pair={r.memory}/>
            {hourly && <><td className="px-2">{r.load ? r.load.join(" / ") : "—"}</td><Meter pair={r.swap}/></>}
            <td className="text-right">{r.count}</td>
          </tr>)}</tbody>
        </table>
      </div>}
  </div>;
}

export function OciCapacity({ value: v }: { value?: Capacity | null }) {
  return <section className="min-w-0 rounded-2xl border border-slate-500/25 p-4 sm:p-6 space-y-5">
    <h2 className="font-bold text-xl">OCI 稼働統計</h2>
    {!v ? <p>統計データ未取得</p> : <>
      <p className="text-xs">取得 {v.at.slice(0,16).replace("T"," ")} JST ・ 毎時更新 ・ {number(v.cpus)} CPU</p>
      <dl className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
        {[
          ["利用可能メモリ", number(v.MemAvailable) + " / " + number(v.MemTotal) + " GiB"],
          ["ディスク空き（/）", number(v.diskFree) + " GiB"],
          ["スワップ空き", number(v.SwapFree) + " / " + number(v.SwapTotal) + " GiB"],
          ["ロード平均（5分）", number(v.load)],
        ].map(([label, text]) => <div key={label} className="rounded-xl bg-slate-500/10 p-3">
          <dt className="text-xs">{label}</dt><dd className="mt-1 font-bold tabular-nums">{text}</dd>
        </div>)}
      </dl>
      <p className="text-xs leading-relaxed">約10分ごとの観測値を集計。左が平均（青）、右が観測最大（橙）。棒の範囲は0〜100%。「—」は欠測。短い負荷は記録されない場合があります。</p>
      <History rows={v.days}/>
      <History rows={v.hours} hourly/>
    </>}
  </section>;
}
