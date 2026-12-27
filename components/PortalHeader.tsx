import Image from "next/image";
import { LockKeyhole } from "lucide-react";
import Link from "@/components/InternalLink";
import styles from "./PortalHeader.module.css";

const docs = "https://docs.bearworks.uk/";
const drill = "https://toukei.bearworks.uk/toukei/drill";
const apps = "https://apps.bearworks.uk/";
const population = "/labs#series-population";

type PortalHeaderProps = {
  activePath?: "/labs" | "/weather" | "/ai-news" | "/dashboard";
};

export default function PortalHeader({ activePath }: PortalHeaderProps) {
  return (
    <header className={styles.header}>
      <Link href="/" className={styles.logo}>
        <Image src="/icon.png" width={24} height={24} unoptimized alt="" />
        bearworks.uk
      </Link>
      <nav aria-label="主要ナビゲーション">
        <Link href="/weather" aria-current={activePath === "/weather" ? "page" : undefined} className={activePath === "/weather" ? styles.active : undefined}>
          天気
        </Link>
        <Link href="/ai-news" aria-current={activePath === "/ai-news" ? "page" : undefined} className={activePath === "/ai-news" ? styles.active : undefined}>
          AIニュース
        </Link>
        <a href={drill}>ドリル</a>
        <Link href="/labs" aria-current={activePath === "/labs" ? "page" : undefined} className={activePath === "/labs" ? styles.active : undefined}>
          分析
        </Link>
        <a href={apps}>アプリ</a>
      </nav>
      <nav aria-label="よく使うページ" className={styles.shortcuts}>
        <Link href={population}>八王子シリーズ</Link>
        <a href={docs}>Docs</a>
        <a href="/dashboard" title="認証が必要です" aria-current={activePath === "/dashboard" ? "page" : undefined} className={activePath === "/dashboard" ? styles.active : undefined}>
          <LockKeyhole size={14} />
          ダッシュボード
        </a>
      </nav>
    </header>
  );
}
