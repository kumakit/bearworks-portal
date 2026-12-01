// Night → day palette: deep indigo, violet, coral, amber, pale yellow. Values above 100 use the brightest color.
// Kept separate from the publication bundle so client components do not ship the data file.
const stops = [[30, 27, 75], [107, 33, 168], [219, 68, 85], [245, 158, 11], [254, 240, 138]];

export function heatColor(index: number | null) {
  if (index === null) return "#e2e8f0";
  const t = Math.max(0, Math.min(1, index / 100)) * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(t)), f = t - i;
  return `rgb(${stops[i].map((v, k) => Math.round(v + (stops[i + 1][k] - v) * f)).join(",")})`;
}
