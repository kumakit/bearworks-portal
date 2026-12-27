import { Fragment } from "react";
import { Layers } from "lucide-react";
import Link from "@/components/InternalLink";
import { guides, type GuideSlug } from "./guides/guide-data";
import { problems } from "./problems/problem-data";
import portal from "../home.module.css";
import styles from "./study.module.css";

type Topic = {
  name: string;
  guides: GuideSlug[];
  problems: string[];
};

const topics: Topic[] = [
  {
    name: "記述統計",
    guides: [],
    problems: ["linear-transformation", "correlation-coefficient", "laspeyres-paasche-price-index", "time-series-moving-average-autocorrelation"],
  },
  {
    name: "確率",
    guides: [],
    problems: ["bayes-theorem-screening", "sum-and-difference-variance", "chebyshev-inequality"],
  },
  {
    name: "確率分布",
    guides: ["distribution-selection"],
    problems: ["binomial-normal-approximation", "poisson-distribution-calculation", "geometric-distribution", "exponential-distribution-waiting-time"],
  },
  {
    name: "標本分布",
    guides: ["distribution-selection"],
    problems: ["sample-proportion-distribution", "sample-proportion-confidence-interval"],
  },
  {
    name: "推定",
    guides: ["hypothesis-testing-basics"],
    problems: ["confidence-interval", "sample-proportion-confidence-interval", "chi-square-variance-confidence-interval"],
  },
  {
    name: "仮説検定",
    guides: ["hypothesis-testing-basics", "choosing-statistical-tests"],
    problems: ["hypothesis-test", "paired-t-test", "two-sample-t-test-pooled", "two-sample-f-test-variance", "type-1-type-2-errors-power", "two-sample-proportion-test"],
  },
  {
    name: "カイ二乗検定",
    guides: ["anova-and-chi-square", "choosing-statistical-tests"],
    problems: ["contingency-table", "chi-square-goodness-of-fit", "chi-square-variance-confidence-interval"],
  },
  {
    name: "分散分析",
    guides: ["anova-and-chi-square"],
    problems: ["one-way-anova", "two-way-anova-interaction"],
  },
  {
    name: "回帰分析",
    guides: ["regression-interpretation"],
    problems: ["simple-regression", "adjusted-r-squared", "multiple-regression-multicollinearity-dummy"],
  },
  {
    name: "データ収集",
    guides: ["sampling-and-bias"],
    problems: ["sampling-bias", "fishers-three-principles-experiment"],
  },
];

function material(kind: "guides" | "problems", slug: string) {
  const items = kind === "guides" ? guides : problems;
  const item = items.find(entry => entry.slug === slug);
  if (!item) throw new Error(`分野別教材が見つかりません: ${kind}/${slug}`);
  return (
    <Link key={slug} href={`/toukei/${kind}/${slug}`}>
      <span>{kind === "guides" ? "ガイド" : "例題"}</span>
      {item.title}
    </Link>
  );
}

export default function StudyTopics() {
  return (
    <section className={styles.wide} id="topics">
      <div className={portal.label}><Layers size={19} aria-hidden /> TOPICS</div>
      <h2 id="topic-heading">分野から探す</h2>
      <div className={styles.topics} role="group" aria-labelledby="topic-heading">
        {topics.map(topic => (
          <Fragment key={topic.name}>
            <label>
              <input className="sr-only" type="radio" name="study-topic" value={topic.name}
                defaultChecked={topic.name === "仮説検定"} />
              {topic.name}
            </label>
            <div className={styles.materials} role="group" aria-label={`${topic.name}の教材`}>
              {topic.guides.map(slug => material("guides", slug))}
              {topic.problems.map(slug => material("problems", slug))}
              <a href="https://toukei.bearworks.uk/toukei/drill">
                <span>演習</span>ドリルで「{topic.name}」を選んで練習
              </a>
            </div>
          </Fragment>
        ))}
      </div>
    </section>
  );
}
