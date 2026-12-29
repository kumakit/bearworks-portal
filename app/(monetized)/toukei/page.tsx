import type { Metadata } from "next";
import Image from "next/image";
import { BarChart3, BookOpen, Clock, PencilLine, RotateCcw, ShieldCheck } from "lucide-react";
import Link from "@/components/InternalLink";
import PortalHeader from "@/components/PortalHeader";
import PublicSiteFooter from "@/components/PublicSiteFooter";
import PortalRidge from "../PortalRidge";
import { guides } from "./guides/guide-data";
import { problems } from "./problems/problem-data";
import { LibraryLink } from "./LibraryNavigation";
import StudyTopics from "./StudyTopics";
import portal from "../home.module.css";
import styles from "./study.module.css";

const title = "統計検定2級 総合学習ページ | bearworks.uk";
const description = "統計検定2級の学習ロードマップ、解説付き例題、分野別ドリルとCBT模擬試験をまとめました。10分野から教材を選び、学習分析や暗記カードで復習できます。";

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: "/toukei" },
  openGraph: { title, description, url: "/toukei", siteName: "bearworks.uk", locale: "ja_JP", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

const screenshots = [
  {
    title: "CBT模擬試験",
    description: "90分・35問の試験概要を確認してから、本番に近い形式で演習できます。",
    src: "/screenshots/toukei-exam.png",
    alt: "統計検定2級 CBT模擬試験の開始画面",
    href: "https://toukei.bearworks.uk/toukei/exam",
  },
  {
    title: "分野別ドリル",
    description: "出題分野、難易度、問題数を選び、苦手な領域を短時間で反復できます。",
    src: "/screenshots/toukei-drill.png",
    alt: "統計検定2級 分野別ドリルの設定画面",
    href: "https://toukei.bearworks.uk/toukei/drill",
  },
  {
    title: "学習分析",
    description: "解答数、正答率、継続日数、分野別の状態をまとめて確認できます。",
    src: "/screenshots/toukei-dashboard.png",
    alt: "統計検定2級 学習分析ダッシュボードの画面",
    href: "https://toukei.bearworks.uk/toukei/dashboard",
  },
  {
    title: "暗記カード",
    description: "公式や検定統計量を一問一答で復習し、理解度を記録できます。",
    src: "/screenshots/toukei-flashcard.png",
    alt: "統計学 暗記カードの画面",
    href: "https://toukei.bearworks.uk/toukei/cheatsheet/flashcard",
  },
];

const updates = [
  {
    date: "2026-12",
    title: "10分野から教材を探せるようになりました",
    description: "ガイドと例題を分野別にまとめ、ドリルや模試、復習への入口を整えました。",
  },
  {
    date: "2026-06",
    title: "学習分析と暗記カード復習の連携を強化",
    description:
      "模擬試験やドリルで間違えた内容を、暗記カードの復習候補として扱えるようにしました。",
  },
  {
    date: "2026-06",
    title: "CBT模擬試験と分野別ドリルをCloudflare Pagesで公開",
    description:
      "統計検定2級の演習、模擬試験、チートシートをブラウザだけで使える構成にしました。",
  },
  {
    date: "2026-05",
    title: "bearworks.uk からの案内ページを整備",
    description:
      "ルートドメイン側でサービスの目的、対象範囲、学習の進め方を確認できるようにしました。",
  },
];

export default function ToukeiPage() {
  return (
    <main className={portal.home}>
      <PortalHeader />
      <div className={`${portal.grid} ${styles.study}`}>
        <section id="study-flow" className={`${portal.intro} ${styles.start}`}>
          <PortalRidge />
          <div className={portal.label}><BarChart3 size={19} aria-hidden /> LEARN</div>
          <h1>統計検定2級</h1>
          <p>何から始めるか迷ったら、まずは学ぶ順番を確認。</p>
          <div className={styles.actions}>
            <Link href="/toukei/guides/learning-roadmap">学習ロードマップを見る →</Link>
            <a href="https://toukei.bearworks.uk/toukei/drill">ドリルで練習 ↗</a>
          </div>
          <a href="#topics" className={styles.jump}>分野から探す ↓</a>
        </section>
        <section className={portal.amber}>
          <div className={portal.label}><Clock size={19} aria-hidden /> MOCK EXAM</div>
          <h2>模試で力を試す</h2>
          <p>90分・35問のCBT形式</p>
          <div className={portal.links}>
            <a href="https://toukei.bearworks.uk/toukei/exam">模擬試験を開く</a>
            <Link href="/toukei/guides/cbt-time-management">時間配分のコツ</Link>
          </div>
        </section>
        <section className={portal.learn}>
          <div className={portal.label}><BookOpen size={19} aria-hidden /> GUIDE</div>
          <h2>考え方を学ぶ</h2>
          <div className={portal.links}>
            <LibraryLink href="/toukei/guides">学習ガイド一覧 {guides.length}本</LibraryLink>
            <Link href="/toukei/guides/distribution-selection">確率分布の選び方</Link>
            <Link href="/toukei/guides/choosing-statistical-tests">検定の使い分け</Link>
          </div>
        </section>
        <section className={portal.green}>
          <div className={portal.label}><PencilLine size={19} aria-hidden /> PRACTICE</div>
          <h2>問題を解く</h2>
          <div className={portal.links}>
            <LibraryLink href="/toukei/problems">解説付き例題 {problems.length}問</LibraryLink>
            <a href="https://toukei.bearworks.uk/toukei/drill">分野別ドリル 100問</a>
            <Link href="/labs/hachioji-snow">八王子の雪で学ぶ統計</Link>
          </div>
        </section>
        <section className={portal.play}>
          <div className={portal.label}><RotateCcw size={19} aria-hidden /> REVIEW</div>
          <h2>苦手を復習する</h2>
          <div className={portal.links}>
            <a href="https://toukei.bearworks.uk/toukei/dashboard">学習分析で弱点を探す</a>
            <a href="https://toukei.bearworks.uk/toukei/cheatsheet">公式の早見表</a>
            <a href="https://toukei.bearworks.uk/toukei/cheatsheet/flashcard">暗記カード 74枚</a>
          </div>
        </section>

        <StudyTopics />

        <section className={portal.labs}>
          <div className={portal.label}><BarChart3 size={19} aria-hidden /> LABS</div>
          <h2>実データで学ぶ統計</h2>
          <div className={portal.links}>
            <Link href="/labs/hachioji-snow">箱ひげ図で比べる八王子の雪</Link>
            <Link href="/labs/hachioji-climate">八王子は本当に夏暑く、冬寒いのか</Link>
            <Link href="/labs">分析記事一覧</Link>
          </div>
        </section>
        <section id="question-policy" className={styles.policy}>
          <div className={portal.label}><ShieldCheck size={19} aria-hidden /> POLICY</div>
          <h2>問題作成の方針</h2>
          <p>このサイトは個人が運営する非公式の学習サイトです。公開されている出題範囲や公式問題集を参考に、題材や数値を独自に設定したオリジナル問題を作成しています。公式問題の転載・複製はしていません。</p>
          <div className={portal.links}>
            <LibraryLink href="/toukei/methodology">編集・作問方針</LibraryLink>
          </div>
        </section>
        <section className={styles.wide}>
          <h2>アプリの使い方</h2>
          <p>「Toukei Kentei Drill」では、模試やドリルの解答履歴から苦手な分野を確認し、暗記カードで復習できます。</p>
          <details>
            <summary>実際の画面を見る</summary>
            <div className={styles.screens}>
              {screenshots.map(shot => (
                <a key={shot.src} href={shot.href}>
                  <Image src={shot.src} alt={shot.alt} width={640} height={360} unoptimized />
                  <h3>{shot.title} ↗</h3>
                  <p>{shot.description}</p>
                </a>
              ))}
            </div>
          </details>
          <details>
            <summary>更新履歴</summary>
            {updates.map(update => (
              <div key={update.title} className={styles.update}>
                <time dateTime={update.date}>{update.date}</time>
                <h3>{update.title}</h3>
                <p>{update.description}</p>
              </div>
            ))}
          </details>
        </section>
      </div>
      <PublicSiteFooter />
    </main>
  );
}
