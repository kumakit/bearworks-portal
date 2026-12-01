// Verify /labs/wikipedia-clock on a local server or Workers preview.
// Usage: node scripts/verify-wikipedia-clock-pages.mjs http://127.0.0.1:8788
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const base = new URL(process.argv[2] ?? "http://127.0.0.1:8788");
assert(["localhost", "127.0.0.1", "[::1]"].includes(base.hostname), "Use a local preview");
const get = async (path) => { const r = await fetch(new URL(path, base), { redirect: "manual" }); assert.equal(r.status, 200, path); return r.text(); };
const adPattern = /pagead2\.googlesyndication\.com|adsbygoogle|ca-pub-\d+/;

const lock = JSON.parse(await readFile(new URL("../app/(non-monetized)/labs/wikipedia-clock/data/wikipedia-clock-2026-12-02.r1.lock.json", import.meta.url), "utf8"));
const html = await get("/labs/wikipedia-clock");
const text = html.replace(/<!--.*?-->/gs, "").replace(/<[^>]*>/g, "");
assert(!adPattern.test(html), "the CC0 article is published without ads");
assert(html.includes('<link rel="canonical" href="https://bearworks.uk/labs/wikipedia-clock"'), "canonical");
assert(html.includes('"@type":"Article"'), "Article JSON-LD");
for (const phrase of [
  "Wikipediaは何時に眠るのか？", "2026年9月21日（月）〜10月18日（日）", "CC0 1.0", "日本語版", "韓国語版", "ドイツ語版", "ヒンディー語版",
  "平日の昼12時台だけ山になる", "平日の昼12時台はくぼむ", "平日の朝が早い", "原因が分からない", "言えること、言えないこと", "次に調べてみたいこと", lock.sha256,
]) assert((html + text).includes(phrase), phrase);
assert(html.includes("<caption") && html.includes('scope="col"') && html.includes('scope="row"'), "accessible summary table");
for (const path of ["/labs", "/sitemap.xml"]) assert((await get(path)).includes("/labs/wikipedia-clock"), `${path} links the article`);
console.log("Wikipedia clock page: PASS (SSR text, no ads, canonical, JSON-LD, table, data hash, Labs and sitemap links)");
