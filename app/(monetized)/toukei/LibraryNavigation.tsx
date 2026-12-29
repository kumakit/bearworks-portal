"use client";

import { useSyncExternalStore, type ComponentProps } from "react";
import Link from "@/components/InternalLink";
import { libraryQuery, readLibraryQuery, type TopicId } from "./topics";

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

export function useLibraryQuery() {
  const search = useSyncExternalStore(subscribe, () => window.location.search, () => "");
  return readLibraryQuery(search);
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
