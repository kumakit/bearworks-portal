"use client";

import { useSyncExternalStore, type ComponentProps } from "react";
import Link from "@/components/InternalLink";
import { drillUrl, topics, libraryQuery, readLibraryQuery, type TopicId } from "./topics";

// URLを状態の保存先にし、他のタブや別の学習経路に選択を持ち越さない。
const change = "toukei:selection";

function subscribe(notify: () => void) {
  window.addEventListener("popstate", notify);
  window.addEventListener(change, notify);
  return () => {
    window.removeEventListener("popstate", notify);
    window.removeEventListener(change, notify);
  };
}

function useSearch() {
  return useSyncExternalStore(subscribe, () => window.location.search, () => "");
}

export function useLibraryQuery() {
  return readLibraryQuery(useSearch());
}

export function chooseTopic(topic?: TopicId, count?: number) {
  const url = new URL(window.location.href);
  url.search = libraryQuery(topic, count);
  window.history.replaceState(null, "", url);
  window.dispatchEvent(new Event(change));
}

export function TopicRadio({ id, name }: { id: TopicId; name: string }) {
  const { topic } = useLibraryQuery();
  return (
    <input className="sr-only" type="radio" name="study-topic" value={name}
      checked={id === (topic?.id ?? "hypothesis")} onChange={() => chooseTopic(id)} />
  );
}

type LibraryLinkProps = ComponentProps<typeof Link> & { href: string };

export function LibraryLink({ href, ...props }: LibraryLinkProps) {
  const { topic, count } = useLibraryQuery();
  return <Link {...props} href={href + libraryQuery(topic?.id, count)} />;
}

type PolicyProps = {
  from: string;
  section?: "verification" | "ai-policy" | "creation";
  children: React.ReactNode;
};

export function PolicyLink({ from, section, children }: PolicyProps) {
  const { topic, count } = useLibraryQuery();
  const params = new URLSearchParams(libraryQuery(topic?.id, count));
  params.set("from", from);
  const hash = section ? `#${section}` : "";
  return <Link href={`/toukei/methodology?${params}${hash}`}>{children}</Link>;
}

// 戻り先は公開済み教材と一覧に限定。外部URLや未知の教材は総合学習に戻す。
export function ReturnToStudy({ sources }: { sources: string[] }) {
  const from = new URLSearchParams(useSearch()).get("from");
  const source = from && sources.includes(from) ? from : "";
  const label = source === "guides" ? "ガイド一覧" : source === "problems" ? "例題一覧"
    : source.startsWith("guides/") ? "元のガイド" : source.startsWith("problems/") ? "元の例題"
    : "総合学習";
  return <LibraryLink href={source ? `/toukei/${source}` : "/toukei"}>← {label}に戻る</LibraryLink>;
}

export function PracticeLinks({ section, slug }: { section?: "guides" | "problems"; slug?: string }) {
  const { topic } = useLibraryQuery();
  const related = section && slug ? topics.filter(field => field[section].some(id => id === slug)) : [];
  const fields = topic && (!related.length || related.includes(topic)) ? [topic] : related;
  if (!fields.length) return <a href={drillUrl()}>分野別ドリルを開く ↗</a>;
  return fields.map(field => (
    <a key={field.id} href={drillUrl(field.id)}>{field.name}のドリルへ ↗</a>
  ));
}
