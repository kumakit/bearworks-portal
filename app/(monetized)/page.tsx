import type { Metadata } from "next";
import Image from "next/image";
import { BarChart3, BookOpen, Gamepad2, Hand, LockKeyhole, Sparkles, User } from "lucide-react";
import Link from "@/components/InternalLink";
import PublicSiteFooter from "@/components/PublicSiteFooter";
import { problems } from "./toukei/problems/problem-data";
import { NewsCard, WeatherCard } from "./Today";
import styles from "./home.module.css";

const title = "Bearworks | 天気・AIニュース・統計とデータ分析";
const description = "八王子と新宿の天気、AIニュース、統計検定の演習、八王子の分析記事やデータを使った体験アプリをまとめた、kumaのポータルです。";

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", siteName: "bearworks.uk", locale: "ja_JP", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

const docs = "https://docs.bearworks.uk/";
const drill = "https://toukei.bearworks.uk/toukei/drill";
const apps = "https://apps.bearworks.uk/";
const population = "/labs#series-population";
const sections = [
  {
    name: "LEARN", heading: "統計検定を学ぶ", href: "/toukei", icon: BarChart3,
    color: styles.learn,
    links: [
      ["ドリルで練習", drill],
      ["2級の模擬試験", "https://toukei.bearworks.uk/toukei/exam"],
      [`解説付き例題 ${problems.length}問`, "/toukei/problems"],
      ["学習ガイド", "/toukei/guides"],
    ],
  },
  {
    name: "LABS", heading: "分析記事を読む", href: "/labs", icon: BookOpen,
    color: styles.labs,
    links: [
      ["八王子の人口・暮らし", population],
      ["八王子の気候・高尾山", "/labs#series-climate"],
      ["八王子は都心より雨が多い？", "/labs/hachioji-rain"],
      ["八王子の秋は本当に短くなった？", "/labs/hachioji-autumn"],
      ["Wikipediaは何時に眠るのか？", "/labs/wikipedia-clock"],
      ["データサイエンスのノート", docs],
    ],
  },
  {
    name: "PLAYGROUND", heading: "アプリで試す", href: apps, icon: Gamepad2,
    color: styles.play,
    links: [
      ["しきい値オペレーター", apps + "Threshold_Operator"],
      ["確率の翻訳者", apps + "Probability_Translator"],
      ["リーク列探偵", apps + "Leak_Detective"],
      ["しきい値交渉室", apps + "Threshold_Negotiation"],
    ],
  },
];

export default function Home() {
  return (
    <main className={styles.home}>
      <header className={styles.header}>
        <Link href="/" className={styles.logo}>
          <Image src="/icon.png" width={24} height={24} unoptimized alt="" />bearworks.uk
        </Link>
        <nav aria-label="主要ナビゲーション">
          <Link href="/weather">天気</Link>
          <Link href="/ai-news">AIニュース</Link>
          <a href={drill}>ドリル</a>
          <Link href="/labs">分析</Link>
          <a href={apps}>アプリ</a>
        </nav>
        <nav aria-label="よく使うページ" className={styles.shortcuts}>
          <Link href={population}>八王子シリーズ</Link>
          <a href={docs}>Docs</a>
          <a href="/dashboard" title="認証が必要です"><LockKeyhole size={14} />ダッシュボード</a>
        </nav>
      </header>
      <div className={styles.grid}>
        <section className={styles.intro}>
          <h1 lang="en">
            <Hand className="text-amber-500 -rotate-12" /> HI! I DESIGN &amp; BUILD<br />
            <span className="text-blue-500">DATA EXPERIENCES</span>,<br />
            APPS <Sparkles className="text-pink-500" /> &amp; MODELS.
          </h1>
          <p>天気とAIニュースをチェック。統計を学んだり、身近な疑問をデータで調べたりできます。</p>
        </section>
        <section className={styles.profile}>
          <div className={styles.label}>
            <User className="text-pink-500" /> PROFILE
            <Image src="/icon.png" width={44} height={44} alt="" unoptimized className="ml-auto" />
          </div>
          <h2>kuma</h2>
          <p>八王子を拠点に、データ分析の記事とブラウザで遊べるアプリを作っています。</p>
          <div className={styles.links}>
            <Link href="/about">運営者について</Link>
            <a href="https://github.com/kumakit">GitHub で制作物を見る</a>
          </div>
        </section>
        <WeatherCard />
        <NewsCard />
        {sections.map(({ name, heading, href, icon: Icon, color, links }) => (
          <section key={name} className={color}>
            <div className={styles.label}><Icon /> {name}</div>
            <h2><Link href={href}>{heading} ↗</Link></h2>
            <div className={styles.links}>
              {links.map(([text, url]) => <Link key={url} href={url}>{text}</Link>)}
            </div>
          </section>
        ))}
      </div>
      <PublicSiteFooter />
    </main>
  );
}
