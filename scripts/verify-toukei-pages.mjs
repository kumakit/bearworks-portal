import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { build } from "esbuild";

// Verify the actual TypeScript data and the server that serves the built pages.
// Usage: node scripts/verify-toukei-pages.mjs http://127.0.0.1:3000
const base = new URL(process.argv[2] ?? "http://127.0.0.1:3000");
assert(["localhost", "127.0.0.1", "[::1]"].includes(base.hostname), "Use a local preview");
const bundle = await build({
  stdin: {
    contents: `export { problems } from "./app/(monetized)/toukei/problems/problem-data";
      export { guides } from "./app/(monetized)/toukei/guides/guide-data";
      export { topics as fields, libraryQuery, readLibraryQuery } from "./app/(monetized)/toukei/topics";
      export { siteContent } from "./app/site-content";`,
    resolveDir: process.cwd(),
    loader: "ts",
  },
  bundle: true,
  write: false,
  platform: "node",
  format: "esm",
});
const { problems, guides, siteContent, fields, libraryQuery, readLibraryQuery } = await import(
  `data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString("base64")}`
);
const initialSlugs = [
  "confidence-interval", "hypothesis-test", "simple-regression",
  "contingency-table", "sampling-bias",
];
const expectedNewSlugs = [
  "linear-transformation", "bayes-theorem-screening", "binomial-normal-approximation",
  "sample-proportion-distribution", "paired-t-test",
];
const batch2Slugs = [
  "correlation-coefficient", "sum-and-difference-variance", "poisson-distribution-calculation",
  "sample-proportion-confidence-interval", "one-way-anova",
];
const batch3Slugs = [
  "two-sample-t-test-pooled", "two-sample-f-test-variance", "chi-square-goodness-of-fit",
  "adjusted-r-squared", "chi-square-variance-confidence-interval",
];
const batch4Slugs = [
  "laspeyres-paasche-price-index", "chebyshev-inequality", "geometric-distribution",
  "type-1-type-2-errors-power", "fishers-three-principles-experiment",
];
const batch5Slugs = [
  "two-sample-proportion-test", "exponential-distribution-waiting-time",
  "time-series-moving-average-autocorrelation", "two-way-anova-interaction",
  "multiple-regression-multicollinearity-dummy",
];
const expectedProblemSlugs = [
  ...initialSlugs, ...expectedNewSlugs, ...batch2Slugs, ...batch3Slugs,
  ...batch4Slugs, ...batch5Slugs,
];
const expectedGuideSlugs = [
  "learning-roadmap", "cbt-time-management", "hypothesis-testing-basics",
  "choosing-statistical-tests", "distribution-selection",
  "regression-interpretation", "anova-and-chi-square", "sampling-and-bias",
];
assert.equal(problems.length, 30);
assert.equal(new Set(problems.map(p => p.slug)).size, 30);
assert.deepEqual(problems.map(p => p.slug), expectedProblemSlugs, "approved problem slugs");
assert.deepEqual(guides.map(g => g.slug), expectedGuideSlugs, "approved guide slugs");
const expectedStaticPaths = [
  "/", "/about", "/contact", "/privacy", "/toukei", "/toukei/guides",
  "/toukei/problems", "/toukei/methodology", "/labs/hachioji-climate",
  "/labs/hachioji-snow", "/labs/hachioji-heat", "/labs/hachioji-chill",
  "/labs/takao-gear", "/labs/takao-weather-shift",
  "/labs", "/labs/hachioji-population",
  "/labs/hachioji-land-prices", "/labs/hachioji-aging",
  "/labs/hachioji-city-center",
  "/labs/hachioji-students",
  "/labs/hachioji-international",
  "/labs/hachioji-rent",
  "/labs/wikipedia-clock",
  "/labs/hachioji-rain", "/labs/hachioji-autumn",
];
const expectedContentPaths = [
  ...expectedStaticPaths,
  ...expectedGuideSlugs.map(slug => `/toukei/guides/${slug}`),
  ...expectedProblemSlugs.map(slug => `/toukei/problems/${slug}`),
];
assert.equal(siteContent.length, expectedContentPaths.length);
assert.equal(new Set(expectedContentPaths).size, expectedContentPaths.length, "approved paths must be unique");
assert.equal(new Set(siteContent.map(entry => entry.pathname)).size, siteContent.length, "siteContent paths must be unique");
assert.deepEqual(siteContent.map(entry => entry.pathname).sort(), expectedContentPaths.sort());
assert(siteContent.some(entry => entry.pathname === "/labs/takao-weather-shift"));
assert(siteContent.some(entry => entry.pathname === "/labs/takao-gear"));
assert(siteContent.some(entry => entry.pathname === "/labs/hachioji-chill"));
assert(siteContent.some(entry => entry.pathname === "/labs/hachioji-heat"));
assert(siteContent.some(entry => entry.pathname === "/labs/hachioji-snow"));
const manifest = JSON.parse(await readFile(".next/prerender-manifest.json", "utf8"));
const adPattern = /pagead2\.googlesyndication\.com|adsbygoogle|ca-pub-\d+/;
const escape = text => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#x27;");
async function page(path, status = 200) {
  const response = await fetch(new URL(path, base), { redirect: "manual" });
  assert.equal(response.status, status, `${path} status`);
  return response.text();
}
const home = await page("/");
assert(home.includes('href="/toukei">総合学習ページ</a>'), "home study link");
const study = await page("/toukei");
assert(manifest.routes["/toukei"], "static study page");
assert(study.includes('<link rel="canonical" href="https://bearworks.uk/toukei"'));
for (const anchor of ["question-policy", "study-flow", "topics"]) {
  assert(study.includes(`id="${anchor}"`), `study anchor: ${anchor}`);
}
const drill = "https://toukei.bearworks.uk/toukei/drill";
for (const path of ["/toukei/guides", "/toukei/problems", drill, "https://toukei.bearworks.uk/toukei/exam"]) {
  for (const html of [home, study]) assert(html.includes(`href="${path}"`), `learning shortcut: ${path}`);
}
const topics = study.match(/<section[^>]*id="topics"[^>]*>([\s\S]*?)<\/section>/)?.[1] ?? "";
const names = [...topics.matchAll(/<input[^>]*type="radio"[^>]*value="([^"]+)"/g)].map(match => match[1]);
assert.deepEqual(names, ["記述統計", "確率", "確率分布", "標本分布", "推定", "仮説検定", "カイ二乗検定", "分散分析", "回帰分析", "データ収集"]);
assert(study.includes('href="https://toukei.bearworks.uk/toukei"'));
function checkDrill(html, field) {
  assert(html.includes(`href="${drill}?topic=${field.id}&amp;count=5"`), field.name);
}
for (const name of names) {
  const group = topics.split(`aria-label="${name}の教材"`)[1]?.split("</div>")[0] ?? "";
  assert(group.includes('href="/toukei/problems/'), `${name} example`);
  checkDrill(group, fields.find(field => field.name === name));
}
for (const slug of expectedProblemSlugs) assert(topics.includes(`href="/toukei/problems/${slug}"`), slug);
for (const slug of expectedGuideSlugs) assert(study.includes(`href="/toukei/guides/${slug}"`), slug);
console.log("PASS: study links, anchors, 10 topics, all examples and guides");
const policyPath = "/toukei/methodology";
const policy = await page(policyPath);
assert(manifest.routes[policyPath] && study.includes(`href="${policyPath}"`));
assert(policy.includes(`rel="canonical" href="https://bearworks.uk${policyPath}"`));
assert(adPattern.test(policy) && policy.includes('href="/contact"'));
for (const id of ["scope", "references", "creation", "verification", "ai-policy", "history", "operator"]) {
  assert(policy.includes(`id="${id}"`) && policy.includes(`href="#${id}"`), id);
}
for (const value of ["非公式教材", "第三者監修・査読は受けていません", "2026年7月12日", "2026年8月18日"]) {
  assert(policy.includes(value), value);
}
function verifyPolicyLinks(html, path) {
  const [, , section, slug] = path.split("/");
  const item = (section === "guides" ? guides : problems).find(entry => entry.slug === slug);
  const related = fields.filter(field => field[section].includes(slug));
  if (!related.length) assert(html.includes(`href="${drill}"`));
  for (const field of related) checkDrill(html, field);
  for (const ref of item.appLinks) {
    const url = ref.url.replace(/^https:\/\/toukei\.bearworks\.uk\/(?!toukei\/)/, "https://toukei.bearworks.uk/toukei/");
    if (url !== drill) assert(html.includes(`href="${escape(url)}"`), url);
  }
  const from = encodeURIComponent(path.slice("/toukei/".length));
  const sections = ["", "#verification", "#ai-policy"];
  if (path.startsWith("/toukei/problems/")) sections.push("#creation");
  for (const hash of sections) {
    assert(html.includes(`href="${policyPath}?from=${from}${hash}"`), path + hash);
  }
}
const index = await page("/toukei/problems");
for (const problem of problems) {
  const path = `/toukei/problems/${problem.slug}`;
  assert(manifest.routes[path], `${path} must be statically generated`);
  assert(index.includes(`href="${path}"`), `${path} index link`);
  const html = await page(path);
  verifyPolicyLinks(html, path);
  assert(html.includes(`<link rel="canonical" href="https://bearworks.uk${path}"`), `${path} canonical`);
  assert(adPattern.test(html), `${path} ads`);
  assert(html.includes("ca-pub-0000000000000000"), `${path} use the dummy ad ID for QA`);
  const answer = html.match(/<details([^>]*)><summary>[^]*?解答・解説を見る[^]*?<\/summary>([\s\S]*?)<\/details>/);
  assert(answer && !answer[1].includes("open"), `${path} initially closed`);
  assert(html.slice(0, answer.index).includes(escape(problem.question)) && html.includes("非公式教材"));
  for (const value of [problem.finalAnswer, ...problem.solutionSteps.map(step => step.expression),
    ...problem.distractors.map(item => item.reason)]) {
    assert(answer[2].includes(escape(value)), `${path} answer content`);
  }
  const position = problems.indexOf(problem);
  for (const adjacent of [problems[position - 1], problems[position + 1]].filter(Boolean)) {
    assert(html.includes(`href="/toukei/problems/${adjacent.slug}"`), `${path} adjacent problem`);
  }
  for (const text of [problem.title, problem.question, problem.finalAnswer]) {
    assert(html.includes(escape(text)), `${path} rendered text: ${text.slice(0, 30)}`);
  }
  for (const value of problem.givenValues) {
    assert(html.includes(escape(value.label)) && html.includes(escape(value.value)), `${path} given values`);
  }
  for (const step of problem.solutionSteps) {
    assert(html.includes(escape(step.expression)), `${path} calculation`);
    assert(html.includes(escape(step.description)), `${path} explanation`);
  }
  for (const distractor of problem.distractors) {
    assert(html.includes(escape(distractor.value)) && html.includes(escape(distractor.reason)), `${path} distractor`);
  }
  for (const slug of problem.relatedGuideSlugs) {
    assert(guides.some(guide => guide.slug === slug), `${path} valid guide slug`);
    assert(html.includes(`href="/toukei/guides/${slug}"`), `${path} rendered guide link`);
  }
  for (const ref of [...problem.references, ...problem.provenance.evidenceLinks]) {
    assert(html.includes(`href="${escape(ref.url)}"`), `${path} reference link`);
  }
  if (expectedNewSlugs.includes(problem.slug)) {
    assert(html.includes("2026-09-04に公開内容を承認"), `${path} publication approval`);
    assert(!html.includes("最終公開内容の承認待ち") && !html.includes("公開前の検証版"), `${path} no draft notice`);
    assert(!html.includes("5例題の公開commit"), `${path} must not inherit old publication evidence`);
  }
  if (batch2Slugs.includes(problem.slug)) {
    assert(html.includes("2026-09-04に公開内容を承認"), `${path} publication approval`);
    assert(!html.includes("最終公開内容の承認待ち") && !html.includes("公開前の検証版"), `${path} no draft notice`);
    assert(!html.includes("5例題の公開commit"), `${path} no inherited publication evidence`);
    for (const text of [problem.author, problem.publishedAt, problem.reviewedAt, problem.provenance.aiUsage]) {
      assert(html.includes(escape(text)), `${path} author/date/provenance`);
    }
  }
  if (batch3Slugs.includes(problem.slug)) {
    assert(html.includes("運営者が公開内容を承認しました"), `${path} publication approval`);
    assert(!html.includes("最終公開内容の承認待ち") && !html.includes("公開前の検証版"), `${path} no draft notice`);
    assert(!html.includes("5例題の公開commit"), `${path} no inherited publication evidence`);
    for (const text of [problem.author, problem.publishedAt, problem.reviewedAt, problem.provenance.aiUsage]) {
      assert(html.includes(escape(text)), `${path} author/date/provenance`);
    }
  }
  if (batch4Slugs.includes(problem.slug)) {
    assert(html.includes("運営者が公開内容を承認しました"), `${path} publication approval`);
    assert(!html.includes("最終公開内容の承認待ち") && !html.includes("公開前の検証版"), `${path} no draft notice`);
    assert(!html.includes("5例題の公開commit"), `${path} no inherited publication evidence`);
    for (const text of [problem.author, problem.publishedAt, problem.reviewedAt, problem.provenance.aiUsage]) {
      assert(html.includes(escape(text)), `${path} author/date/provenance`);
    }
  }
  if (batch5Slugs.includes(problem.slug)) {
    assert(html.includes("運営者が公開内容を承認しました"), `${path} publication approval`);
    assert(!html.includes("最終公開内容の承認待ち") && !html.includes("公開前の検証版") && !html.includes("公開承認待ち"), `${path} no draft notice`);
    assert(!html.includes("5例題の公開commit"), `${path} no inherited publication evidence`);
    for (const text of [problem.author, problem.publishedAt, problem.reviewedAt, problem.provenance.aiUsage]) {
      assert(html.includes(escape(text)), `${path} author/date/provenance`);
    }
  }
  const tables = [problem.frequencyTable, problem.solutionTable].filter(Boolean);
  for (const table of tables) {
    assert(table.rows.length > 0, `${path} table rows`);
    assert(html.includes(escape(table.caption)), `${path} table caption`);
    for (const column of table.columns) assert(html.includes(escape(column)), `${path} table column`);
    for (const row of table.rows) {
      assert.equal(row.length, table.columns.length);
      for (const cell of row) assert(html.includes(escape(cell)), `${path} table cell`);
    }
    assert(html.includes("<caption") && html.includes('scope="row"') && html.includes('scope="col"'), `${path} accessible table`);
  }
  console.log(`PASS ${path}: static, full text, canonical, ads, references`);
}
const guideIndex = await page("/toukei/guides");
// 分野にまたがる例題は各分野に表示し、「すべて」では一度だけ数える。
assert.deepEqual(fields.map(field => field.name), names);
assert.equal(new Set(fields.map(field => field.id)).size, 10);
assert.deepEqual(fields.map(field => field.problems.length), [4, 3, 4, 2, 3, 6, 3, 2, 3, 2]);
assert.deepEqual(new Set(fields.flatMap(field => field.problems)), new Set(expectedProblemSlugs));
for (const field of fields) {
  const query = libraryQuery(field.id);
  assert.equal(readLibraryQuery(query).topic, field);
  assert.equal(new Set(field.problems).size, field.problems.length);
  assert(topics.includes(`href="/toukei/problems${query}"`), field.name);
  assert(index.includes(`>${field.name}</button>`), field.name);
  if (field.guides.length) assert(guideIndex.includes(`href="/toukei/problems${query}"`), field.name);
}
for (const count of [6, 12, 18, 24, 30]) {
  assert.equal(readLibraryQuery(libraryQuery(undefined, count)).count, count);
}
assert.deepEqual(readLibraryQuery("?topic=unknown&count=-1"), { topic: undefined, count: 6 });
assert.equal(readLibraryQuery("?count=7").count, 6);
for (const [path, html] of [["/toukei/problems", index], ["/toukei/guides", guideIndex]]) {
  assert(manifest.routes[path], `${path} static index`);
  assert(html.includes(`rel="canonical" href="https://bearworks.uk${path}"`));
  assert(html.includes(`href="${policyPath}?from=${path.split("/").pop()}"`) && html.includes("非公式教材"));
  assert(adPattern.test(html), `${path} ads`);
}
const listRows = [...index.matchAll(/<li([^>]*)><a[^>]+href="\/toukei\/problems\/([^"]+)"/g)];
assert.deepEqual(listRows.map(row => row[2]), expectedProblemSlugs);
assert.deepEqual(listRows.filter(row => !row[1].includes("hidden")).map(row => row[2]), expectedProblemSlugs.slice(0, 6));
console.log("PASS: library selection, pagination, 10 topic links, static indexes and 6 initial examples");

for (const guide of guides) {
  const path = `/toukei/guides/${guide.slug}`;
  assert(manifest.routes[path], `${path} must be statically generated`);
  assert(guideIndex.includes(`href="${path}"`), `${path} index link`);
  const html = await page(path);
  verifyPolicyLinks(html, path);
  assert(html.includes(`<link rel="canonical" href="https://bearworks.uk${path}"`), `${path} canonical`);
  assert(adPattern.test(html), `${path} ads`);
  for (const value of [guide.title, guide.question, guide.author, guide.publishedAt, guide.reviewedAt, guide.provenance.finalReviewedBy]) {
    assert(html.includes(escape(value)), `${path} displayed content: ${value.slice(0, 30)}`);
  }
  assert(html.includes("非公式教材") && html.includes("参照資料・制作情報"));
  for (const related of problems.filter(item => item.relatedGuideSlugs.includes(guide.slug))) {
    assert(html.includes(`href="/toukei/problems/${related.slug}"`), `${path} related problem`);
  }
  for (const [i, section] of guide.sections.entries()) {
    assert(html.includes(`href="#section-${i + 1}"`) && html.includes(`id="section-${i + 1}"`));
    assert(html.includes(escape(section.heading)), `${path} section heading`);
    assert(html.includes(escape(section.text.split("\n\n")[0].slice(0, 30))), `${path} section body`);
  }
  for (const ref of guide.references) {
    assert(html.includes(`href="${escape(ref.url)}"`), `${path} reference link`);
  }
  console.log(`PASS ${path}: static, canonical, content, references`);
}
for (const path of ["/about", "/contact", "/privacy", "/weather", "/dashboard", "/ai-news", "/labs/wikipedia-clock"]) {
  assert(!adPattern.test(await page(path)), `${path} must have no ads`);
}
for (const path of ["/toukei/problems/__invalid__", "/toukei/guides/__invalid__", "/route-that-does-not-exist"]) {
  assert(!adPattern.test(await page(path, 404)), `${path} must have no ads`);
}
const xml = await page("/sitemap.xml");
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
assert.equal(urls.length, expectedContentPaths.length);
assert.equal(new Set(urls).size, urls.length);
assert.deepEqual([...urls].sort(), expectedContentPaths.map(path => `https://bearworks.uk${path}`).sort());
console.log(`PASS: sitemap ${urls.length} unique URLs; 7 non-ad pages and 3 invalid/404 routes have no ads`);
