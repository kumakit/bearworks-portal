// One-off manual fetch of the fixed source responses. Not a scheduled job.
// Usage: node scripts/wikipedia-clock/fetch.mjs
// Optional: set WIKIMEDIA_UA_CONTACT to append your own contact information to the User-Agent.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { aggregateUrl, allSeries, fetchWindow, sourceDir } from "./config.mjs";
import { readAggregate, sha256 } from "./lib.mjs";

export function userAgent(contact = process.env.WIKIMEDIA_UA_CONTACT) {
  const base = `wikipedia-clock-analysis/1.0 (one-off research script${contact ? `; ${contact}` : ""}) node/${process.versions.node}`;
  return base;
}

export async function fetchSource(series, fetchImpl = fetch) {
  const url = aggregateUrl(series.project);
  const response = await fetchImpl(url, { headers: { "User-Agent": userAgent(), Accept: "application/json" }, redirect: "error", signal: AbortSignal.timeout(45_000) });
  const text = await response.text();
  if (!response.ok) throw new Error(`${series.project}: HTTP ${response.status}${response.headers.get("retry-after") ? ` (retry-after ${response.headers.get("retry-after")})` : ""}`);
  const rows = readAggregate(JSON.parse(text), { project: series.project });
  return { url, text, points: rows.length };
}

async function main() {
  const root = path.resolve(sourceDir);
  await mkdir(root, { recursive: true });
  const fetchedAt = new Date().toISOString();
  const sources = [];
  // Sequential requests with a pause keep well below the published per-minute limits.
  for (const series of allSeries) {
    const { url, text, points } = await fetchSource(series);
    const file = `${series.project}.json`;
    await writeFile(path.join(root, file), text, { flag: "wx" });
    sources.push({ key: series.key, project: series.project, url, file, bytes: Buffer.byteLength(text), sha256: sha256(text), points });
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  const manifest = { fetchedAt, fetchWindowUtc: fetchWindow, license: "CC0 1.0 (Wikimedia Analytics API access policy)", sources };
  await writeFile(path.join(root, "source-manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`, { flag: "wx" });
  console.log(JSON.stringify(manifest, null, 2));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => { console.error(error.message); process.exitCode = 1; });
}
