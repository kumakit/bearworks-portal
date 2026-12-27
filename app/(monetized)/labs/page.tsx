import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import Link from "@/components/InternalLink";
import PortalHeader from "@/components/PortalHeader";
import PublicSiteFooter from "@/components/PublicSiteFooter";
import { labArticles } from "@/app/site-content";
import styles from "./labs.module.css";

export const metadata: Metadata = {
  title: "Labs｜公開データを読み解く | bearworks.uk",
  description: "八王子の気候や人口、世界のWikipediaの閲覧数など、公開データを使った分析記事の一覧です。",
  alternates: { canonical: "https://bearworks.uk/labs" },
};

const seriesMeta: Record<string, { code: string; description: string; tone: string }> = {
  population: {
    code: "HACHIOJI · CITY & PEOPLE",
    description: "人口・地価・高齢化・中心市街地・家賃・学生・国際化を公的統計から比べます。",
    tone: styles.toneSky,
  },
  climate: {
    code: "HACHIOJI · CLIMATE & TAKAO",
    description: "気象庁の長期観測データと高尾山の条件から、暑さ・寒さ・雪・雨・秋の変化を検証します。",
    tone: styles.toneMint,
  },
  world: {
    code: "WORLD · OPEN DATA",
    description: "世界中の公開データから、人々の暮らしや行動のリズムを読み解きます。",
    tone: styles.toneLavender,
  },
};

export default function LabsPage() {
  const groups = labArticles.reduce<Record<string, typeof labArticles>>((result, article) => {
    (result[article.series] ??= []).push(article);
    return result;
  }, {});
  const entries = Object.entries(groups);

  return (
    <main className={styles.labsPage}>
      <PortalHeader activePath="/labs" />
      <div className={styles.content}>
        <header className={styles.hero}>
          <svg className={styles.ridge} viewBox="0 0 600 250" preserveAspectRatio="none" aria-hidden="true" fill="currentColor">
            <path d="M462 125h32m-22 6h17m66-21h22m-33 5h21" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" opacity=".4" />
            <path d="M80 250L198 222 260 228 345 198 372 202 424 177 453 180 491 150 504 151 532 139 550 145 574 130 600 137V250Z" opacity=".1" />
            <path d="M245 250L355 216 380 219 403 206 438 196 475 170 490 175 514 164 544 180 564 174 600 156V250Z" opacity=".17" />
            <path d="M330 250L385 230 413 227 450 206 476 203 498 191 520 190 559 167 578 164 600 157V250Z" opacity=".25" />
            <path d="M390 250Q440 228 490 218T600 184V250Z" opacity=".3" />
          </svg>
          <p className={styles.eyebrow}>
            <BookOpen size={15} aria-hidden="true" />
            LABS · 公開データを読み解く
          </p>
          <h1 className={styles.heroTitle}>Labs</h1>
          <p className={styles.heroDesc}>
            身近な疑問を、データの出典と比べ方を確かめながら丁寧に読み解く分析記事の一覧です。
          </p>
          <nav aria-label="シリーズ一覧へ移動" className={styles.jumpNav}>
            {entries.map(([series, articles]) => {
              const meta = seriesMeta[series];
              return (
                <a key={series} href={`#series-${series}`} className={`${styles.jumpPill} ${meta?.tone ?? styles.toneSky}`}>
                  <span className={styles.jumpDot} aria-hidden="true" />
                  <span>{articles[0]?.seriesTitle}</span>
                  <span className={styles.jumpCount}>{articles.length}記事</span>
                </a>
              );
            })}
          </nav>
        </header>

        {entries.map(([series, articles]) => {
          const meta = seriesMeta[series] ?? {
            code: "LABS SERIES",
            description: "",
            tone: styles.toneSky,
          };
          return (
            <section
              key={series}
              aria-labelledby={`series-${series}`}
              className={`${styles.seriesSection} ${meta.tone}`}
            >
              <div className={styles.seriesHeader}>
                <div className={styles.seriesMeta}>
                  <span className={styles.seriesTag}>{meta.code}</span>
                  <h2 id={`series-${series}`} className={styles.seriesHeading}>
                    {articles[0]?.seriesTitle}
                  </h2>
                  {meta.description && <p className={styles.seriesSub}>{meta.description}</p>}
                </div>
                <span className={styles.seriesBadge}>全 {articles.length} 記事</span>
              </div>
              <ul className={styles.cardGrid}>
                {articles.map((article) => (
                  <li key={article.pathname}>
                    <Link href={article.pathname} className={styles.cardLink}>
                      <div>
                        <span className={styles.cardKicker}>{article.seriesTitle}</span>
                        <h3 className={styles.cardTitle}>{article.title}</h3>
                        <p className={styles.cardSummary}>{article.summary}</p>
                      </div>
                      <div className={styles.cardFooter}>
                        <span>記事を読む</span>
                        <span className={styles.cardArrow} aria-hidden="true">→</span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      <PublicSiteFooter />
    </main>
  );
}
