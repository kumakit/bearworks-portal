"use client";

import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type SeriesRow = { year: number; region: string; nominalYen: number; realYen2020: number; index2003: number };
type TypeRow = { area: string; detached: number | null; wood: number | null; nonWood: number | null };
const yen = (v: number) => `${new Intl.NumberFormat("ja-JP").format(v)}円`;
const axis = { fontSize: 12, fill: "#475569" };

export function HachiojiRentTrend({ rows }: { rows: SeriesRow[] }) {
  const data = rows.filter((r) => r.region === "八王子市");
  return <div className="h-80 w-full" role="img" aria-label="八王子市の名目家賃と2020年価格換算の推移">
    <ResponsiveContainer width="100%" height="100%"><LineChart data={data} margin={{ top: 12, right: 18, bottom: 4, left: 16 }}>
      <CartesianGrid strokeDasharray="3 3" /><XAxis type="number" dataKey="year" domain={[2003, 2023]} ticks={[2003, 2013, 2018, 2023]} tickFormatter={(v) => `${v}年`} tick={axis} /><YAxis tickFormatter={(v) => `${(Number(v) / 10000).toFixed(1)}万`} tick={axis} domain={[45000, 65000]} /><Tooltip formatter={(v) => yen(Number(v))} labelFormatter={(v) => `${v}年`} /><Legend />
      <Line type="linear" dataKey="nominalYen" name="名目家賃" stroke="#0f766e" strokeWidth={3} dot={{ r: 5 }} activeDot={{ r: 6 }} />
      <Line type="linear" dataKey="realYen2020" name="2020年価格換算" stroke="#c2410c" strokeWidth={3} strokeDasharray="6 4" dot={{ r: 5 }} />
    </LineChart></ResponsiveContainer>
  </div>;
}

export function RentCityTrend({ rows }: { rows: SeriesRow[] }) {
  const regions = ["八王子市", "特別区部", "立川市", "町田市", "日野市", "府中市"];
  const colors = ["#0f766e", "#b45309", "#2563eb", "#9333ea", "#be123c", "#475569"];
  const data = [...new Set(rows.map((r) => r.year))].map((year) => Object.fromEntries([["year", year], ...regions.map((region) => [region, rows.find((r) => r.year === year && r.region === region)?.nominalYen])]));
  return <div className="h-96 w-full" role="img" aria-label="6地域の平均支払家賃の比較">
    <ResponsiveContainer width="100%" height="100%"><LineChart data={data} margin={{ top: 12, right: 20, bottom: 4, left: 18 }}>
      <CartesianGrid strokeDasharray="3 3" /><XAxis type="number" dataKey="year" domain={[2003, 2023]} ticks={[2003, 2013, 2018, 2023]} tickFormatter={(v) => `${v}年`} tick={axis} /><YAxis tickFormatter={(v) => `${(Number(v) / 10000).toFixed(1)}万`} tick={axis} /><Tooltip formatter={(v) => yen(Number(v))} labelFormatter={(v) => `${v}年`} /><Legend />
      {regions.map((region, i) => <Line key={region} type="linear" dataKey={region} name={region} stroke={colors[i]} strokeWidth={region === "八王子市" ? 3 : 2} dot={{ r: region === "八王子市" ? 5 : 4 }} connectNulls={false} />)}
    </LineChart></ResponsiveContainer>
  </div>;
}

export function RentHousingTypes({ rows }: { rows: TypeRow[] }) {
  return <div className="h-80 w-full" role="img" aria-label="八王子市の面積帯別、建て方別平均家賃">
    <ResponsiveContainer width="100%" height="100%"><BarChart data={rows} margin={{ top: 12, right: 18, bottom: 4, left: 18 }}>
      <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="area" tick={axis} /><YAxis tickFormatter={(v) => `${(Number(v) / 10000).toFixed(1)}万`} tick={axis} /><Tooltip formatter={(v) => v == null ? "公表なし" : yen(Number(v))} /><Legend />
      <Bar dataKey="detached" name="一戸建" fill="#0f766e" /> <Bar dataKey="wood" name="木造共同住宅" fill="#d97706" /> <Bar dataKey="nonWood" name="非木造共同住宅" fill="#2563eb" />
    </BarChart></ResponsiveContainer>
  </div>;
}
