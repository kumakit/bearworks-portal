import { notFound } from "next/navigation";
import DetailPage, { RelatedGuides } from "../../DetailPage";
import styles from "../../detail.module.css";
import Link from "@/components/InternalLink";
import { LibraryLink } from "../../LibraryNavigation";
import { topics, libraryQuery } from "../../topics";
import { labels } from "../../problems/labels";
import { guides } from "../guide-data";
import { problems } from "../../problems/problem-data";

export const dynamicParams = false;

export function generateStaticParams() {
  return guides.map((guide) => ({
    slug: guide.slug,
  }));
}

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const guide = guides.find((g) => g.slug === slug);
  if (!guide) return {};

  return {
    title: `${guide.title} | 統計検定2級 学習ガイド`,
    description: guide.description,
    alternates: {
      canonical: `/toukei/guides/${guide.slug}`,
    },
  };
}

export default async function GuideDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const guide = guides.find((g) => g.slug === slug);
  if (!guide) {
    notFound();
  }

  const relatedGuideObjects = guide.relatedGuides
    .map((slug) => guides.find((g) => g.slug === slug))
    .filter((g): g is typeof guides[0] => !!g);

  const relatedProblems = problems.filter((prob) =>
    prob.relatedGuideSlugs.includes(guide.slug)
  );

  const fields = topics.filter(topic => topic.guides.some(id => id === guide.slug));
  return (
    <DetailPage section="guides" item={guide} context={fields.length ? "統計学基礎" : "学習戦略"}>
      <section className={styles.question}>
        <h2>このガイドでわかること</h2>
        <p>{guide.question}</p>
      </section>
      <details className={styles.links}>
        <summary>このページの内容（{guide.sections.length}項目）</summary>
        {guide.sections.map((section, i) => (
          <a key={i} href={`#section-${i + 1}`}>{i + 1}　{section.heading}</a>
        ))}
      </details>
      {guide.sections.map((section, i) => (
        <section key={i} id={`section-${i + 1}`} className={styles.chapter}>
          <h2><span>{String(i + 1).padStart(2, "0")}</span>{section.heading}</h2>
          {section.text.split("\n\n").map((paragraph, n) => <p key={n}>{paragraph}</p>)}
        </section>
      ))}
      <section className={styles.caution}>
        <h2>よくある誤りとその理由</h2>
        {guide.commonMistakes.map((mistake, i) => (
          <div key={i}>
            <h3>誤り：{mistake.mistake}</h3>
            <p>理由：{mistake.reason}</p>
          </div>
        ))}
      </section>
      {(relatedProblems.length > 0 || fields.length > 0) && (
        <section className={`${styles.links} ${styles.practice}`}>
          <h2>例題で理解を確認する</h2>
          {relatedProblems.map(problem => (
            <LibraryLink key={problem.slug} href={`/toukei/problems/${problem.slug}`}>
              {labels[problem.slug] ?? problem.title} →
            </LibraryLink>
          ))}
          {fields.map(field => (
            <Link key={field.id} href={`/toukei/problems${libraryQuery(field.id)}`}>
              {field.name}の例題をすべて見る（{field.problems.length}問） →
            </Link>
          ))}
        </section>
      )}
      <RelatedGuides items={relatedGuideObjects} />
    </DetailPage>
  );
}
