import type { Metadata } from "next";
import { problems } from "./problem-data";
import LibraryPage from "../LibraryPage";
import { labels } from "./labels";
import ProblemList from "./ProblemList";

export const metadata: Metadata = {
  title: "統計検定2級 オリジナル例題一覧 | bearworks.uk",
  description: "統計検定2級のオリジナル例題を10分野から選べます。途中計算、解き方、誤答の理由まで無料で読めます。",
  alternates: { canonical: "/toukei/problems" },
};

export default function ProblemsPage() {
  const items = problems.map(({ slug, title }) => ({ slug, label: labels[slug] ?? title }));
  return (
    <LibraryPage section="problems" count={items.length}>
      <ProblemList items={items} />
    </LibraryPage>
  );
}
