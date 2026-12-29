import { notFound } from "next/navigation";
import DetailPage, { RelatedGuides } from "../../DetailPage";
import styles from "../../detail.module.css";
import ProblemNavigation from "../ProblemNavigation";
import { problems } from "../problem-data";
import { guides } from "../../guides/guide-data";

export const dynamicParams = false;

export function generateStaticParams() {
  return problems.map((prob) => ({
    slug: prob.slug,
  }));
}

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const problem = problems.find((p) => p.slug === slug);
  if (!problem) return {};

  return {
    title: `${problem.title} | 統計検定2級 オリジナル例題`,
    description: problem.description,
    alternates: {
      canonical: `/toukei/problems/${problem.slug}`,
    },
  };
}

type ProblemTableData = NonNullable<(typeof problems)[number]["frequencyTable"]>;

function ProblemTable({ table }: { table: ProblemTableData }) {
  return (
    <div className={styles.table}>
      <table>
        <caption>
          {table.caption}
        </caption>
        <thead>
          <tr>
            {table.columns.map((column) => (
              <th key={column} scope="col">{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map(([label, ...cells]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              {cells.map((cell, index) => (
                <td key={index}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function ProblemDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const problem = problems.find((p) => p.slug === slug);
  if (!problem) {
    notFound();
  }
  const questionTable = problem.frequencyTable && problem.solutionTable
    ? problem.frequencyTable
    : undefined;
  const solutionTable = problem.solutionTable ?? problem.frequencyTable;

  // Resolve related guides and perform safety runtime check
  const relatedGuides = problem.relatedGuideSlugs
    .map((slug) => {
      const g = guides.find((guide) => guide.slug === slug);
      if (!g) {
        console.warn(`Warning: Related guide with slug "${slug}" not found for problem "${problem.slug}".`);
      }
      return g;
    })
    .filter((g): g is typeof guides[0] => !!g);

  const order = problems.map(item => item.slug);
  return (
    <DetailPage section="problems" item={problem}
      context={<ProblemNavigation slug={slug} order={order} compact />}>
      <section className={styles.question}>
        <h2>問題文</h2>
        <p>{problem.question}</p>
      </section>
      <section>
        <h2>与えられた条件</h2>
        <div className={styles.table}>
          <table>
            <thead><tr><th scope="col">項目</th><th scope="col">値</th></tr></thead>
            <tbody>
              {problem.givenValues.map(val => (
                <tr key={val.label}><th scope="row">{val.label}</th><td>{val.value}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {questionTable && <ProblemTable table={questionTable} />}
      <details className={styles.solution} key={slug}>
        <summary>
          <span className={styles.openLabel}>解答・解説を見る</span>
          <span className={styles.closeLabel}>解答・解説を閉じる</span>
        </summary>
        <section className={styles.answer}>
          <h2>最終結論</h2>
          <p>{problem.finalAnswer}</p>
        </section>
        <section className={styles.chapter}>
          <h2>解答・途中計算</h2>
          {problem.solutionSteps.map((step, i) => (
            <div key={i}>
              <h3><span>{String(i + 1).padStart(2, "0")}</span>{step.label}</h3>
              <div className={styles.formula}>{step.expression}</div>
              <p>{step.description}</p>
            </div>
          ))}
        </section>
        {solutionTable && <ProblemTable table={solutionTable} />}
        <section className={styles.caution}>
          <h2>誤答しやすい考え方</h2>
          {problem.distractors.map((dis, i) => (
            <div key={i}>
              <h3>典型的な誤り：{dis.value}</h3>
              <p>理由・解説：{dis.reason}</p>
            </div>
          ))}
        </section>
      </details>
      <div className={styles.tags}>{problem.concepts.map(concept => <span key={concept}>{concept}</span>)}</div>
      <RelatedGuides items={relatedGuides} />
      <ProblemNavigation slug={slug} order={order} />
    </DetailPage>
  );
}
