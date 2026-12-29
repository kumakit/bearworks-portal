"use client";

import { LibraryLink, useLibraryQuery } from "../LibraryNavigation";
import styles from "../detail.module.css";

type Props = { slug: string; order: string[]; compact?: boolean };

export default function ProblemNavigation({ slug, order, compact }: Props) {
  const { topic } = useLibraryQuery();
  // 複数の分野に属する問題では、一覧で選んだ順序を優先する。
  const field = topic?.problems.some(id => id === slug) ? topic : undefined;
  const sequence = field ? order.filter(id => field.problems.some(item => item === id)) : order;
  const index = sequence.indexOf(slug);
  const previous = sequence[index - 1];
  const next = sequence[index + 1];
  const position = `${field?.name ?? "全分野"}　${index + 1} / ${sequence.length}問`;
  if (compact) return <span>{position}</span>;
  return (
    <nav className={styles.pager} aria-label="例題の移動">
      {previous && <LibraryLink href={`/toukei/problems/${previous}`} rel="prev">← 前の例題</LibraryLink>}
      <span>{position}</span>
      {next && <LibraryLink href={`/toukei/problems/${next}`} rel="next">次の例題 →</LibraryLink>}
    </nav>
  );
}
