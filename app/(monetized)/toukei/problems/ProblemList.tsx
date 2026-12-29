"use client";

import Link from "@/components/InternalLink";
import { chooseTopic, useLibraryQuery } from "../LibraryNavigation";
import { batchSize, libraryQuery, topics } from "../topics";
import styles from "../library.module.css";

type Item = { slug: string; label: string };

export default function ProblemList({ items }: { items: Item[] }) {
  const { topic, count } = useLibraryQuery();
  const filtered = topic ? items.filter(item => topic.problems.some(slug => slug === item.slug)) : items;
  const remaining = filtered.length - count;
  const query = libraryQuery(topic?.id, count);

  return (
    <section aria-label="例題を選ぶ">
      <div className={styles.filters} role="group" aria-label="分野で絞り込む">
        <button type="button" aria-pressed={!topic} onClick={() => chooseTopic()}>すべて</button>
        {topics.map(option => (
          <button key={option.id} type="button" aria-pressed={topic === option}
            onClick={() => chooseTopic(option.id)}>
            {option.name}
          </button>
        ))}
      </div>
      <div className={styles.resultsHeader}>
        <h2 className={styles.heading} aria-live="polite" aria-atomic="true">
          {topic?.name ?? "すべて"}　{filtered.length}問
          {remaining > 0 && <small>（{count}問を表示中）</small>}
        </h2>
        {topic && (
          <Link href={topic.guides.length ? `/toukei/guides/${topic.guides[0]}${query}` : `/toukei/guides${query}`}>
            {topic.guides.length ? "関連ガイドを読む" : "学習ガイド一覧"} →
          </Link>
        )}
      </div>
      <ul className={styles.results}>
        {filtered.map(({ slug, label }, index) => {
          const fields = topic ? [topic] : topics.filter(t => t.problems.some(id => id === slug));
          return (
            <li key={slug} hidden={index >= count}>
              <Link href={`/toukei/problems/${slug}${query}`}>
                <span>{fields.map(t => t.name).join("・")}</span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
      {remaining > 0 && (
        <button className={styles.more} type="button" onClick={() => chooseTopic(topic?.id, count + batchSize)}>
          次の{Math.min(batchSize, remaining)}問を表示 ↓
        </button>
      )}
    </section>
  );
}
