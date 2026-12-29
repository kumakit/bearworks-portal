import { Fragment } from "react";
import { Layers } from "lucide-react";
import Link from "@/components/InternalLink";
import { guides } from "./guides/guide-data";
import { problems } from "./problems/problem-data";
import portal from "../home.module.css";
import styles from "./study.module.css";
import { topics, libraryQuery } from "./topics";
import { LibraryLink, TopicRadio } from "./LibraryNavigation";

function material(kind: "guides" | "problems", slug: string) {
  const items = kind === "guides" ? guides : problems;
  const item = items.find(entry => entry.slug === slug);
  if (!item) throw new Error(`分野別教材が見つかりません: ${kind}/${slug}`);
  return (
    <LibraryLink key={slug} href={`/toukei/${kind}/${slug}`}>
      <span>{kind === "guides" ? "ガイド" : "例題"}</span>
      {item.title}
    </LibraryLink>
  );
}

export default function StudyTopics() {
  return (
    <section className={styles.wide} id="topics">
      <div className={portal.label}><Layers size={19} aria-hidden /> TOPICS</div>
      <h2 id="topic-heading">分野から探す</h2>
      <div className={styles.topics} role="group" aria-labelledby="topic-heading">
        {topics.map(topic => (
          <Fragment key={topic.name}>
            <label>
              <TopicRadio id={topic.id} name={topic.name} />
              {topic.name}
            </label>
            <div className={styles.materials} role="group" aria-label={`${topic.name}の教材`}>
              <Link href={`/toukei/problems${libraryQuery(topic.id)}`}>
                <span>一覧</span>{topic.name}の例題 {topic.problems.length}問
              </Link>
              {topic.guides.map(slug => material("guides", slug))}
              {topic.problems.map(slug => material("problems", slug))}
              <a href="https://toukei.bearworks.uk/toukei/drill">
                <span>演習</span>ドリルで「{topic.name}」を選んで練習
              </a>
            </div>
          </Fragment>
        ))}
      </div>
    </section>
  );
}
