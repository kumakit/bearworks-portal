"use client";

import { useEffect, useState } from "react";
import { DetailPageLayout } from "../components/DetailPageLayout";
import { OciCapacity, type Capacity } from "../components/OciCapacity";

export default function OciPage() {
  const [value, setValue] = useState<Capacity | null>(null);
  const [version, setVersion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/dashboard-data", {
      cache: "no-store",
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(15000)]),
    }).then(async response => {
      if (!response.ok) throw Error();
      const data = await response.json();
      if (!controller.signal.aborted) setValue(data.ociCapacity ?? null);
    }).catch(() => {
      if (!controller.signal.aborted) {
        setValue(null);
        setFailed(true);
      }
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [version]);

  return (
    <DetailPageLayout title="OCI 稼働統計" updatedAt={value?.at ?? ""}
      refreshing={loading} onRefresh={() => {
        setLoading(true);
        setFailed(false);
        setVersion(n => n + 1);
      }} crossLinkHref="/dashboard" crossLinkText="概要に戻る">
      {loading ? <p>集計を読み込み中…</p> : failed ?
        <p role="alert">統計を取得できませんでした。ログイン状態を確認し、更新してください。</p> :
        <OciCapacity value={value} />}
    </DetailPageLayout>
  );
}
