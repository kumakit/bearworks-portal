import type { ReactNode } from "react";
import { ArrowLeft, BookOpen, PencilLine } from "lucide-react";
import PortalHeader from "@/components/PortalHeader";
import PublicSiteFooter from "@/components/PublicSiteFooter";
import PortalRidge from "../PortalRidge";
import portal from "../home.module.css";
import { PracticeLinks, LibraryLink, PolicyLink } from "./LibraryNavigation";
import styles from "./library.module.css";

type Props = {
  section: "guides" | "problems";
  count: number;
  children: ReactNode;
};

type ShellProps = {
  section: Props["section"] | "methodology";
  children: ReactNode;
  slug?: string;
};

export function LibraryShell({ section, children, slug }: ShellProps) {
  const current = slug ? "location" : "page";
  return (
    <main className={`${portal.home} ${styles.library} ${styles[section]}`}>
      <PortalHeader />
      <nav aria-label="統計検定2級の教材" className={styles.nav}>
        <LibraryLink href="/toukei"><ArrowLeft size={16} aria-hidden /> 統計検定2級 総合学習</LibraryLink>
        <LibraryLink href="/toukei/guides" aria-current={section === "guides" ? current : undefined}>学習ガイド</LibraryLink>
        <LibraryLink href="/toukei/problems" aria-current={section === "problems" ? current : undefined}>解説付き例題</LibraryLink>
      </nav>
      {children}
      {section !== "methodology" && <aside className={styles.note}>
        <p>個人制作の非公式教材です。公式問題・過去問の転載ではありません。</p>
        <PolicyLink from={slug ? `${section}/${slug}` : section}>編集・作問方針 →</PolicyLink>
      </aside>}
      <PublicSiteFooter />
    </main>
  );
}

export default function LibraryPage({ section, count, children }: Props) {
  const practice = section === "problems";
  const Icon = practice ? PencilLine : BookOpen;
  return (
    <LibraryShell section={section}>
      <div className={portal.grid}>
        <section className={`${portal.intro} ${styles.banner}`}>
          <PortalRidge />
          <div className={portal.label}>
            <Icon size={19} aria-hidden /> {practice ? "PRACTICE" : "GUIDE"}
          </div>
          <h1>
            {practice ? "解説付き例題" : "学習ガイド"}
            <small>全{count}{practice ? "問" : "本"}</small>
          </h1>
          <p>{practice ? "途中計算と、間違えやすい理由まで確認できます。" : "学ぶ順番や、迷っていることから選べます。"}</p>
        </section>
      </div>
      {children}
      <div className={styles.note}><PracticeLinks /></div>
    </LibraryShell>
  );
}
