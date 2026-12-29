import type { Metadata } from "next";
import { Clock, Map } from "lucide-react";
import Link from "@/components/InternalLink";
import { guides, type GuideSlug } from "./guide-data";
import LibraryPage from "../LibraryPage";
import { LibraryLink } from "../LibraryNavigation";
import { libraryQuery, topics } from "../topics";
import styles from "../library.module.css";

export const metadata: Metadata = {
  title: "統計検定2級 学習ガイド一覧 | bearworks.uk",
  description: "統計検定2級の学習計画やCBTの時間配分、確率分布や検定の選び方などを疑問から探し、関連する例題で練習できます。",
  alternates: { canonical: "/toukei/guides" },
};

const strategy = [
  { slug: "learning-roadmap", icon: Map, label: "学習ロードマップ", question: "何から、どの順で学ぶ？", hint: "6〜8週間の計画例と復習の進め方" },
  { slug: "cbt-time-management", icon: Clock, label: "CBTの時間配分", question: "90分をどう使う？", hint: "解く順番と見直しのタイミング" },
] as const;

const questions: Record<Exclude<GuideSlug, typeof strategy[number]["slug"]>, [string, string]> = {
  "hypothesis-testing-basics": ["仮説検定", "p値と有意水準はどう違う？"],
  "choosing-statistical-tests": ["検定の選び方", "対応のあるデータにはどの検定を使う？"],
  "distribution-selection": ["確率分布", "二項分布とポアソン分布をどう選ぶ？"],
  "regression-interpretation": ["回帰分析", "回帰係数と残差から何がわかる？"],
  "anova-and-chi-square": ["分散分析・カイ二乗検定", "平均を比べる？ 度数を比べる？"],
  "sampling-and-bias": ["データ収集", "標本の選び方で結果はどう偏る？"],
};

export default function GuidesPage() {
  return (
    <LibraryPage section="guides" count={guides.length}>
      <section aria-label="学習戦略" className={styles.cards}>
        {strategy.map(({ slug, icon: Icon, label, question, hint }) => (
          <LibraryLink key={slug} href={`/toukei/guides/${slug}`} className={styles.strategy}>
            <span className={styles.tag}><Icon size={18} aria-hidden /> {label}</span>
            <h2 className={styles.question}>{question}</h2>
            <p>{hint}</p>
          </LibraryLink>
        ))}
      </section>

      <h2 className={styles.heading}>疑問から探す</h2>
      <div className={styles.cards}>
        {Object.entries(questions).map(([slug, [label, question]]) => (
          <article key={slug}>
            <LibraryLink href={`/toukei/guides/${slug}`}>
              <span className={styles.tag}>{label}</span>
              <h3 className={styles.question}>{question}</h3>
            </LibraryLink>
            <div className={styles.related}>
              {topics.filter(topic => topic.guides.some(id => id === slug)).map(topic => (
                <Link key={topic.id} href={`/toukei/problems${libraryQuery(topic.id)}`}>
                  {topic.name}の例題へ →
                </Link>
              ))}
            </div>
          </article>
        ))}
      </div>
    </LibraryPage>
  );
}
