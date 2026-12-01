// One-off fetch of daily top-article lists used as supporting evidence for spikes found by the screen.
// Usage: node scripts/wikipedia-clock/fetch-evidence.mjs
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { sha256 } from "./lib.mjs";
import { userAgent } from "./fetch.mjs";
import { evidenceDir } from "./config.mjs";

export const evidenceQueries = [
  { key: "hi-top-2026-10-02", project: "hi.wikipedia", date: "2026/10/02", reason: "Spike on 2026-10-02 (Gandhi Jayanti) morning in hi.wikipedia" },
  { key: "en-top-2026-10-03", project: "en.wikipedia", date: "2026/10/03", reason: "Rise on 2026-10-03 11:00–13:59 UTC in en.wikipedia" },
];
export const topUrl = (q) => `https://wikimedia.org/api/rest_v1/metrics/pageviews/top/${q.project}/all-access/${q.date}`;

async function main() {
  const dir = path.resolve(evidenceDir);
  await mkdir(dir, { recursive: true });
  const files = [];
  for (const q of evidenceQueries) {
    const url = topUrl(q);
    const response = await fetch(url, { headers: { "User-Agent": userAgent(), Accept: "application/json" }, redirect: "error", signal: AbortSignal.timeout(45_000) });
    const text = await response.text();
    if (!response.ok) throw new Error(`${q.key}: HTTP ${response.status}`);
    JSON.parse(text);
    await writeFile(path.join(dir, `${q.key}.json`), text, { flag: "wx" });
    files.push({ ...q, url, file: `${q.key}.json`, bytes: Buffer.byteLength(text), sha256: sha256(text) });
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  const manifest = { fetchedAt: new Date().toISOString(), license: "CC0 1.0", files };
  await writeFile(path.join(dir, "evidence-manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`, { flag: "wx" });
  console.log(JSON.stringify(manifest, null, 2));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => { console.error(error.message); process.exitCode = 1; });
}
