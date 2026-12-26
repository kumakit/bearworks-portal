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
          <svg className={styles.ridge} viewBox="0 0 600 250" preserveAspectRatio="none" aria-hidden="true" fill="currentColor">
            <path d="M462 125h32m-22 6h17m66-21h22m-33 5h21" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" opacity=".4" />
            <path d="M80 250L198 222 260 228 345 198 372 202 424 177 453 180 491 150 504 151 532 139 550 145 574 130 600 137V250Z" opacity=".1" />
            <path d="M245 250L355 216 380 219 403 206 438 196 475 170 490 175 514 164 544 180 564 174 600 156V250Z" opacity=".17" />
            <path d="M330 250L385 230 413 227 450 206 476 203 498 191 520 190 559 167 578 164 600 157V250Z" opacity=".25" />
            <path d="M390 250Q440 228 490 218T600 184V250Z" opacity=".3" />
          </svg>
          <h1 lang="en">
            <Hand className="text-amber-500 -rotate-12" aria-hidden="true" /> HI! I DESIGN &amp; BUILD<br />
            <span className={styles.emphasis}>DATA EXPERIENCES</span>,<br />
            APPS <Sparkles className="text-pink-500" aria-hidden="true" /> &amp; MODELS.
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
