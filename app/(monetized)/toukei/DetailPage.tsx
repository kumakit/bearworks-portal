import type { ReactNode } from "react";
import { ArrowLeft, BookOpen, PencilLine } from "lucide-react";
import ContentProvenance from "@/components/ContentProvenance";
import type { ContentProvenance as Provenance } from "@/lib/content-provenance";
import PortalRidge from "../PortalRidge";
import portal from "../home.module.css";
import { LibraryShell } from "./LibraryPage";
import { appUrl, drillUrl } from "./topics";
import { PracticeLinks, LibraryLink, PolicyLink } from "./LibraryNavigation";
import styles from "./detail.module.css";

type Resource = { title: string; url: string };
type Props = {
  section: "guides" | "problems";
  item: {
    slug: string;
    title: string;
    author: string;
    publishedAt: string;
    reviewedAt: string;
    references: readonly Resource[];
    appLinks: readonly Resource[];
    provenance: Provenance;
  };
  context: ReactNode;
  children: ReactNode;
};

export default function DetailPage({ section, item, context, children }: Props) {
  const source = `${section}/${item.slug}`;
  const practice = section === "problems";
  const Icon = practice ? PencilLine : BookOpen;
  const back = (
    <LibraryLink className={styles.back} href={`/toukei/${section}`}>
      <ArrowLeft size={16} aria-hidden />{practice ? "例題一覧に戻る" : "ガイド一覧に戻る"}
    </LibraryLink>
  );
  return (
    <LibraryShell section={section} slug={item.slug}>
      <article className={styles.article}>
        <div className={portal.grid}>
          <section className={`${portal.intro} ${styles.hero}`}>
            <PortalRidge />
            <div className={styles.kicker}>
              <Icon size={18} aria-hidden /> {practice ? "PRACTICE" : "GUIDE"}
              <span>{context}</span>
            </div>
            <h1>{item.title}</h1>
            <div className={styles.meta}>
              {back}
              <time dateTime={item.reviewedAt}>更新 {item.reviewedAt}</time>
            </div>
          </section>
        </div>
        {children}
        <section className={styles.links}>
          <h2>アプリで練習する</h2>
          <PracticeLinks section={section} slug={item.slug} />
          {item.appLinks.filter(link => appUrl(link.url) !== drillUrl()).map(link => (
            <a key={link.url} href={appUrl(link.url)} target="_blank" rel="noopener noreferrer">{link.title} ↗</a>
          ))}
        </section>
        <details className={styles.links}>
          <summary>参照資料・制作情報</summary>
          <p>作成者　{item.author}　公開日　{item.publishedAt}</p>
          <h2>参照資料</h2>
          {item.references.map(ref => (
            <a key={ref.url} href={ref.url} target="_blank" rel="noopener noreferrer">{ref.title} ↗</a>
          ))}
          <h2>教材の確認体制</h2>
          <PolicyLink from={source} section="verification">公開前の確認工程 →</PolicyLink>
          <PolicyLink from={source} section="ai-policy">AIと人の役割 →</PolicyLink>
          <ContentProvenance provenance={item.provenance} />
        </details>
        {practice && (
          <p className={styles.policy}>
            本サイトの例題はすべて架空のデータを元に独自に作成されたものです。
            <PolicyLink from={source} section="creation">問題作成方針を見る →</PolicyLink>
          </p>
        )}
        <LibraryLink className={styles.back} href={`/toukei/${section}`}>
          <ArrowLeft size={16} aria-hidden />{practice ? "例題一覧へ戻る" : "ガイド一覧へ戻る"}
        </LibraryLink>
      </article>
    </LibraryShell>
  );
}

export function RelatedGuides({ items }: { items: readonly { slug: string; title: string }[] }) {
  if (!items.length) return null;
  return (
    <section className={`${styles.links} ${styles.guides}`}>
      <h2>関連する学習ガイド</h2>
      {items.map(guide => (
        <LibraryLink key={guide.slug} href={`/toukei/guides/${guide.slug}`}>{guide.title} →</LibraryLink>
      ))}
    </section>
  );
}
