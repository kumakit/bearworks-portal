import type { Metadata } from "next";
import { problems } from "./problem-data";
import LibraryPage from "../LibraryPage";
import ProblemList from "./ProblemList";

export const metadata: Metadata = {
  title: "統計検定2級 オリジナル例題一覧 | bearworks.uk",
  description: "統計検定2級のオリジナル例題を10分野から選べます。途中計算、解き方、誤答の理由まで無料で読めます。",
  alternates: { canonical: "/toukei/problems" },
};

// 詳細ページの正式な題名と本文はそのままに、一覧では学習内容を短く示す。
const labels: Record<string, string> = {
  "confidence-interval": "母平均の95%信頼区間を求める",
  "hypothesis-test": "母平均の両側検定を行う",
  "simple-regression": "単回帰式と決定係数を求める",
  "contingency-table": "2×2の分割表で独立性を検定する",
  "sampling-bias": "Web調査の自己選択バイアスを見抜く",
  "linear-transformation": "一次変換で平均と分散はどう変わる？",
  "bayes-theorem-screening": "ベイズの定理で陽性適中率を求める",
  "binomial-normal-approximation": "二項分布を正規分布で近似する",
  "sample-proportion-distribution": "標本比率の標本分布と標準誤差を求める",
  "paired-t-test": "対応のある2標本の平均の差を検定する",
  "correlation-coefficient": "相関係数を求める",
  "sum-and-difference-variance": "独立な確率変数の和と差の分散を求める",
  "poisson-distribution-calculation": "ポアソン分布で発生確率を求める",
  "sample-proportion-confidence-interval": "母比率の信頼区間を求める",
  "one-way-anova": "一元配置分散分析で平均を比べる",
  "two-sample-t-test-pooled": "等分散を仮定した2標本のt検定",
  "two-sample-f-test-variance": "F検定で母分散を比べる",
  "chi-square-goodness-of-fit": "観測度数と期待度数から適合度を調べる",
  "adjusted-r-squared": "自由度調整済み決定係数を求める",
  "chi-square-variance-confidence-interval": "カイ二乗分布で母分散の信頼区間を求める",
  "laspeyres-paasche-price-index": "ラスパイレス指数とパーシェ指数を比べる",
  "chebyshev-inequality": "チェビシェフの不等式で確率の下限を求める",
  "geometric-distribution": "幾何分布で初めて成功する確率を求める",
  "type-1-type-2-errors-power": "第1種・第2種の過誤と検出力を区別する",
  "fishers-three-principles-experiment": "フィッシャーの実験計画の3原則を見分ける",
  "two-sample-proportion-test": "2つの母比率の差を検定する",
  "exponential-distribution-waiting-time": "指数分布で待ち時間の確率を求める",
  "time-series-moving-average-autocorrelation": "時系列の移動平均と自己相関を調べる",
  "two-way-anova-interaction": "二元配置分散分析で交互作用を読む",
  "multiple-regression-multicollinearity-dummy": "重回帰分析の多重共線性を見抜く",
};

export default function ProblemsPage() {
  const items = problems.map(({ slug, title }) => ({ slug, label: labels[slug] ?? title }));
  return (
    <LibraryPage section="problems" count={items.length}>
      <ProblemList items={items} />
    </LibraryPage>
  );
}
