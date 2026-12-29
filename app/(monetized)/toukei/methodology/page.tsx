import type { Metadata } from "next";
import { Bot, Calculator, PenLine, ShieldCheck, UserRound } from "lucide-react";
import Link from "@/components/InternalLink";
import PortalRidge from "../../PortalRidge";
import portal from "../../home.module.css";
import { LibraryShell } from "../LibraryPage";
import { LibraryLink, ReturnToStudy } from "../LibraryNavigation";
import { guides } from "../guides/guide-data";
import { problems } from "../problems/problem-data";
import detail from "../detail.module.css";
import styles from "./policy.module.css";

export const metadata: Metadata = {
  title: "編集・作問方針 | bearworks.uk",
  description: "統計検定2級の学習ガイド・オリジナル例題・Toukei Kentei Drillの編集と作問、検算、AIの利用範囲、訂正と更新履歴を紹介します。",
  alternates: { canonical: "/toukei/methodology" },
};

const sources = [
  "guides", "problems",
  ...guides.map(guide => `guides/${guide.slug}`),
  ...problems.map(problem => `problems/${problem.slug}`),
];

const highlights = [
  { icon: ShieldCheck, title: "個人制作の非公式教材", text: "公式機関とは独立して運営" },
  { icon: PenLine, title: "オリジナル問題", text: "題材や数値を独自に設定" },
  { icon: Calculator, title: "運営者による確認", text: "数式・計算結果・解説を検証" },
];

const steps = [
  ["論点を選ぶ", "出題範囲をもとに、身につけてほしい考え方を決めます。"],
  ["問題と解説を作る", "題材と数値を決め、条件や選択肢、解き方を組み立てます。"],
  ["計算をやり直す", "途中の数式と計算結果が数学的に正しいかを確かめます。"],
  ["問題と解答を照合する", "条件や選択肢に矛盾や曖昧さがなく、解説の結論と正解が一致するかを確認します。"],
  ["公開を判断する", "運営者が内容を最終確認し、公開するかどうかを決めます。"],
];

const chapters = [
  {
    id: "scope", title: "教材の位置づけ",
    body: <>
      <p>このサイトの学習ガイド、オリジナル例題、学習アプリ「Toukei Kentei Drill」は、一般財団法人統計質保証推進協会が実施する統計検定2級の受験学習を補助するために、個人で制作しています。</p>
      <p>本サービスは非公式で、統計検定を主催・運営・監修する機関とは一切関係がありません。学習には必ず公式の案内や標準的なテキストを併せてご利用ください。</p>
    </>,
  },
  {
    id: "references", title: "公式情報・出典の扱い",
    body: <>
      <p>統計検定2級の公式出題範囲と過去の公式問題集を参照し、試験で問われる論点、出題形式、難易度、計算の範囲を把握します。</p>
      <p className={styles.notice}>公式問題の文面、選択肢、解説をそのまま転載・複製することはありません。</p>
    </>,
  },
  {
    id: "creation", title: "オリジナル問題の作り方",
    body: <>
      <p>記述統計、確率、標本分布、推定・検定、回帰分析などの中から、特に理解が必要な論点を選びます。</p>
      <h3>独自の題材と数値設定</h3>
      <p>仕事や日常生活でイメージしやすい題材を設定し、意図した計算の手順をたどれるように数値を設計します。</p>
      <h3>答えに至る理由がわかる解説</h3>
      <p>その選択肢が正しい根拠を示し、間違えやすい箇所や統計記号の読み方も説明します。</p>
    </>,
  },
  {
    id: "verification", title: "公開前の確認工程",
    body: <>
      <ol className={styles.steps}>
        {steps.map(([label, text]) => (
          <li key={label}><h3>{label}</h3><p>{text}</p></li>
        ))}
      </ol>
      <p className={styles.notice}>確認は運営者のkumaが自主的に行っています。学術関係者や専門家による第三者監修・査読は受けていません。</p>
    </>,
  },
  {
    id: "ai-policy", title: "AIと人の役割",
    body: <>
      <div className={styles.roles}>
        <div>
          <h3><Bot aria-hidden />AIによる支援</h3>
          <p>構成案の整理、実装補助、文章表現の点検、レビュー補助にAIを使用する場合があります。</p>
        </div>
        <div>
          <h3><UserRound aria-hidden />運営者の確認と判断</h3>
          <p>題材と説明範囲を決め、公式情報との照合、数値・数式の再計算、問題文と結論の整合確認を行い、公開可否を最終判断します。</p>
        </div>
      </div>
      <p>AIの出力を、そのまま問題、正解、計算結果、解説として公開することはありません。</p>
      <p>各ガイド・例題の「参照資料・制作情報」で、執筆、検算・内容確認、最終公開確認の担当と、対応するコード・検証記録を確認できます。</p>
    </>,
  },
  {
    id: "history", title: "訂正と更新履歴",
    body: <>
      <p>不備や誤りのご連絡を受けたら速やかに再検証し、必要に応じて修正します。個別教材の初版・更新・訂正は各教材に、確認方法全体の変更はここに記録します。</p>
      <ol className={styles.timeline}>
        <li><time dateTime="2026-08-18">2026年8月18日</time>AI利用、人による最終確認、個別ページの制作・検証情報を明文化</li>
        <li><time dateTime="2026-07-12">2026年7月12日</time>編集・作問方針を公開</li>
      </ol>
    </>,
  },
  {
    id: "operator", title: "運営者・お問い合わせ",
    body: <div className={styles.operator}>
      <h3>kuma / bearworks.uk</h3>
      <p>本サービスとオリジナル問題の企画、作問、動作確認、お問い合わせ対応を担当しています。問題や解説の誤り、動作の不具合にお気づきの際はお知らせください。</p>
      <Link href="/contact">誤り・改善点を報告する →</Link>
    </div>,
  },
];

export default function MethodologyPage() {
  return (
    <LibraryShell section="methodology">
      <article className={`${detail.article} ${styles.policy}`}>
        <div className={portal.grid}>
          <section className={`${portal.intro} ${detail.hero}`}>
            <PortalRidge />
            <div className={detail.kicker}><ShieldCheck size={18} aria-hidden /> METHODOLOGY</div>
            <h1>編集・作問方針</h1>
            <p>統計検定2級の教材をどのように作り、確かめているかを紹介します。</p>
            <div className={detail.back}><ReturnToStudy sources={sources} /></div>
          </section>
        </div>
        <ul className={styles.highlights}>
          {highlights.map(({ icon: Icon, title, text }) => (
            <li key={title}><Icon aria-hidden /><strong>{title}</strong><small>{text}</small></li>
          ))}
        </ul>
        <details className={detail.links}>
          <summary>このページの内容（全7章）</summary>
          {chapters.map(({ id, title }, i) => <a key={id} href={`#${id}`}>0{i + 1}　{title}</a>)}
        </details>
        {chapters.map(({ id, title, body }, i) => (
          <section key={id} id={id} className={detail.chapter}>
            <h2><span>0{i + 1}</span>{title}</h2>
            {body}
          </section>
        ))}
        <nav className={detail.links} aria-label="学習を続ける">
          <h2>学習を続ける</h2>
          <ReturnToStudy sources={sources} />
          <LibraryLink href="/toukei/guides">学習ガイド →</LibraryLink>
          <LibraryLink href="/toukei/problems">解説付き例題 →</LibraryLink>
        </nav>
      </article>
    </LibraryShell>
  );
}
