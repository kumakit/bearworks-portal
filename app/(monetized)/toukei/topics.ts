import type { GuideSlug } from "./guides/guide-data";

type Topic = {
  id: string;
  name: string;
  guides: readonly GuideSlug[];
  problems: readonly string[];
};

export const topics = [
  {
    id: "descriptive",
    name: "記述統計",
    guides: [],
    problems: ["linear-transformation", "correlation-coefficient", "laspeyres-paasche-price-index", "time-series-moving-average-autocorrelation"],
  },
  {
    id: "probability",
    name: "確率",
    guides: [],
    problems: ["bayes-theorem-screening", "sum-and-difference-variance", "chebyshev-inequality"],
  },
  {
    id: "distributions",
    name: "確率分布",
    guides: ["distribution-selection"],
    problems: ["binomial-normal-approximation", "poisson-distribution-calculation", "geometric-distribution", "exponential-distribution-waiting-time"],
  },
  {
    id: "sampling",
    name: "標本分布",
    guides: ["distribution-selection"],
    problems: ["sample-proportion-distribution", "sample-proportion-confidence-interval"],
  },
  {
    id: "estimation",
    name: "推定",
    guides: ["hypothesis-testing-basics"],
    problems: ["confidence-interval", "sample-proportion-confidence-interval", "chi-square-variance-confidence-interval"],
  },
  {
    id: "hypothesis",
    name: "仮説検定",
    guides: ["hypothesis-testing-basics", "choosing-statistical-tests"],
    problems: ["hypothesis-test", "paired-t-test", "two-sample-t-test-pooled", "two-sample-f-test-variance", "type-1-type-2-errors-power", "two-sample-proportion-test"],
  },
  {
    id: "chi-square",
    name: "カイ二乗検定",
    guides: ["anova-and-chi-square", "choosing-statistical-tests"],
    problems: ["contingency-table", "chi-square-goodness-of-fit", "chi-square-variance-confidence-interval"],
  },
  {
    id: "anova",
    name: "分散分析",
    guides: ["anova-and-chi-square"],
    problems: ["one-way-anova", "two-way-anova-interaction"],
  },
  {
    id: "regression",
    name: "回帰分析",
    guides: ["regression-interpretation"],
    problems: ["simple-regression", "adjusted-r-squared", "multiple-regression-multicollinearity-dummy"],
  },
  {
    id: "data",
    name: "データ収集",
    guides: ["sampling-and-bias"],
    problems: ["sampling-bias", "fishers-three-principles-experiment"],
  },
] as const satisfies readonly Topic[];

export type TopicId = (typeof topics)[number]["id"];
export const batchSize = 6;

export function libraryQuery(topic?: TopicId, count = batchSize) {
  const params = new URLSearchParams();
  if (topic) params.set("topic", topic);
  if (count > batchSize) params.set("count", String(count));
  return params.size ? `?${params}` : "";
}

export function readLibraryQuery(search: string) {
  const params = new URLSearchParams(search);
  const topic = topics.find(item => item.id === params.get("topic"));
  const count = Number(params.get("count"));
  return {
    topic,
    count: Number.isSafeInteger(count) && count > 0 && count % batchSize === 0
      ? count : batchSize,
  };
}

export const appHome = "https://toukei.bearworks.uk/toukei";

export function drillUrl(topic?: TopicId) {
  return appHome + "/drill" + (topic ? `?topic=${topic}&count=5` : "");
}

export function appUrl(url: string) {
  return url.replace(/^https:\/\/toukei\.bearworks\.uk\/(?!toukei\/)/, appHome + "/");
}
