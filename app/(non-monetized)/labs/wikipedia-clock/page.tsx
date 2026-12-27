import type { Metadata } from "next";
import Link from "@/components/InternalLink";
import PortalHeader from "@/components/PortalHeader";
import PublicSiteFooter from "@/components/PublicSiteFooter";
import ContentProvenance from "@/components/ContentProvenance";
import { ClockCurves, ClockHeatmap, DayHourCalendar, WeekdayPanel } from "@/components/WikipediaClockCharts";
import { wikipediaClockProvenance } from "@/lib/content-provenance";
import {
  bucketLabel, evidenceByKey, fmt, heatColor, localByKey, localClockSeries, noonBumps, utcByKey, utcClockSeries,
  wikipediaClockBundle as bundle, wikipediaClockLock as lock,
} from "@/lib/wikipedia-clock-publication";

const title = "Wikipediaは何時に眠るのか？";
const description = "日本語版・韓国語版・ドイツ語版・ヒンディー語版のWikipediaについて、1時間ごとの閲覧数を現地時刻で28日分比べました。夜のピーク、明け方の静けさ、平日の昼の違い、祝日の朝の急増を図で確かめます。";
const canonical = "https://bearworks.uk/labs/wikipedia-clock";
const published = "2026-12-02";
export const metadata: Metadata = {
  title: `${title} 言語版ごとの24時間を閲覧数で比べる | bearworks.uk`,
  description,
  alternates: { canonical },
  openGraph: { type: "article", title, description, url: canonical, siteName: "bearworks.uk" },
};

const ja = localByKey.ja, ko = localByKey.ko, de = localByKey.de, hi = localByKey.hi;
const en = utcByKey.en, all = utcByKey.all;
const locals = [ja, ko, de, hi];
const peak = (s: typeof ja) => bucketLabel(s.metrics.all.peakHours[0], s.bucketMinuteOffset);
const trough = (s: typeof ja) => bucketLabel(s.metrics.all.troughHours[0], s.bucketMinuteOffset);
const depth = (s: { metrics: { all: { troughToPeakPercent: number } } }) => fmt(s.metrics.all.troughToPeakPercent);
const quietCount = (s: typeof ja) => s.metrics.all.quietHours.length;
const jaNoon = noonBumps(ja), koNoon = noonBumps(ko);
const groupOf = (s: typeof ja, d: { date: string; weekday: string }) => (s.holidays.some((h) => h.date === d.date) ? "holiday" : d.weekday === "Sat" || d.weekday === "Sun" ? "weekend" : "workday");
const de7 = { work: de.matrix.filter((d) => groupOf(de, d) === "workday").map((d) => d.index[7]!), off: de.matrix.filter((d) => groupOf(de, d) !== "workday").map((d) => d.index[7]!) };
const hiSpike = hi.screen.candidates.filter((c) => c.localDate === "2026-10-02");
const hiMax = hiSpike.reduce((a, b) => (b.percent > a.percent ? b : a));
const jaNight = ja.screen.candidates;
const enRise = en.screen.candidates;
const enExtra = enRise.reduce((sum, c) => sum + c.views - c.baselineViews, 0);
const hiTop = evidenceByKey["hi-top-2026-10-02"].top;
const enTop = evidenceByKey["en-top-2026-10-03"].top;
const range = (values: number[], digits = 0) => `${fmt(Math.min(...values), digits)}〜${fmt(Math.max(...values), digits)}`;
const utcHour = (utc: string) => Number(utc.slice(8, 10));

const card = "rounded-2xl border border-slate-200 bg-white p-5 sm:p-6";
const cell = "border-b border-slate-200 px-3 py-2 text-right tabular-nums";
const head = "border-b border-slate-300 px-3 py-2 text-left font-semibold";

function Section({ id, number, heading, children }: { id: string; number: string; heading: string; children: React.ReactNode }) {
  return <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-6 space-y-5">
    <p className="text-xs font-bold tracking-widest text-indigo-700">{number}</p>
    <h2 id={`${id}-heading`} className="text-2xl font-bold leading-relaxed text-slate-900 sm:text-3xl">{heading}</h2>
    {children}
  </section>;
}

export default function WikipediaClockPage() {
  return <main className="labs-article-shell mx-auto w-full min-w-0 max-w-6xl px-4 py-6 text-slate-700 sm:px-6">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "Article", headline: title, description, datePublished: published, dateModified: published, author: { "@type": "Person", name: "kuma" }, mainEntityOfPage: canonical, isBasedOn: "https://wikimedia.org/api/rest_v1/metrics/pageviews/" }) }} />
    <PortalHeader activePath="/labs" />
    <article className="mx-auto max-w-5xl space-y-14 py-6 text-base leading-8">
      <header className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 px-6 py-10 text-white sm:px-10 sm:py-14">
        <p className="text-xs font-bold tracking-[0.15em] text-amber-200">世界のデータを読み解く · Wikipedia閲覧数</p>
        <h1 className="mt-5 text-3xl font-bold leading-[1.4] sm:text-5xl">{title}</h1>
        <p className="mt-5 text-lg font-semibold text-indigo-100 sm:text-2xl">言語版ごとの24時間を、1時間ごとの閲覧数で比べた</p>
        <p className="mt-5 max-w-3xl text-slate-200">日本語、韓国語、ドイツ語、ヒンディー語。読む人の暮らす場所が違えば、百科事典が開かれる時間も違うはずです。Wikimediaが公開している1時間ごとの閲覧数を各地の現地時刻に直して、28日分を並べました。</p>
        <div className="mt-8 grid max-w-3xl gap-[2px]" style={{ gridTemplateColumns: "repeat(24, minmax(0, 1fr))" }} aria-hidden="true">
          {ja.curves.all.map((p) => <span key={p.hour} className="h-6 rounded-[2px]" style={{ background: heatColor(p.index) }} />)}
        </div>
        <p className="mt-2 text-xs text-indigo-200">上の帯：日本語版の0〜23時。明るいほど多く読まれた時間帯です。</p>
        <p className="mt-5 text-xs text-slate-300">対象：2026年9月21日〜10月18日（各言語版の現地日付で28日間）· 出典：Wikimedia Analytics API（CC0）· {published.replaceAll("-", "/")}作成</p>
      </header>

      <section aria-labelledby="answer" className="space-y-5">
        <p className="text-xs font-bold tracking-widest text-indigo-700">まず、分かったこと</p>
        <h2 id="answer" className="text-2xl font-bold leading-relaxed text-slate-900 sm:text-3xl">どの言語版も、現地の夜9時ごろに最も読まれ、明け方4時ごろに最も静かになる。<br className="hidden sm:block" />ただし、夜の深さと平日の昼の形は違った。</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          <li className={card}><h3 className="font-bold text-slate-900">夜のピークはそろう</h3><p className="mt-2 text-sm leading-7">28日の平均でみると、最も読まれた時間帯は日本語版{peak(ja)}、韓国語版{peak(ko)}、ドイツ語版{peak(de)}、ヒンディー語版{peak(hi)}。最も少ないのはいずれも3〜4時台でした。</p></li>
          <li className={card}><h3 className="font-bold text-slate-900">夜の深さは違う</h3><p className="mt-2 text-sm leading-7">最も静かな時間帯の閲覧は、ピークの何％か。ドイツ語版{depth(de)}％、ヒンディー語版{depth(hi)}％、日本語版{depth(ja)}％、韓国語版{depth(ko)}％でした。</p></li>
          <li className={card}><h3 className="font-bold text-slate-900">平日の昼に「くせ」がある</h3><p className="mt-2 text-sm leading-7">日本語版は平日の12時台だけ小さく盛り上がり、韓国語版は平日の12時台にくぼみます。ドイツ語版は平日の朝7時台が土日よりはっきり多い。どれも平日の一日一日で確かめました。</p></li>
          <li className={card}><h3 className="font-bold text-slate-900">全体としては眠らない</h3><p className="mt-2 text-sm leading-7">世界中で読まれる英語版と全プロジェクト合計は、UTCで最も少ない時間帯でもピークの{depth(en)}％・{depth(all)}％。どこかの夜は、どこかの昼だからです。</p></li>
        </ul>
        <p className="text-sm leading-7 text-slate-600">ここでいう「眠る」は、閲覧数が少ない時間帯という意味です。言語版は国そのものではなく、閲覧数から人の睡眠時間や人口を推定することもできません。</p>
      </section>

      <nav aria-label="記事の目次" className="flex flex-wrap gap-x-5 gap-y-2 rounded-2xl border border-slate-200 bg-white p-5 text-sm font-semibold text-indigo-800">
        {[["measure", "01 何を数えたか"], ["heatmap", "02 現地時刻で並べる"], ["depth", "03 夜の深さ"], ["weekday", "04 平日と土日"], ["calendar", "05 カレンダーの出来事"], ["limits", "06 言えること・言えないこと"], ["next", "07 次に調べたいこと"], ["method", "方法・出典"]].map(([id, label]) => <a key={id} href={`#${id}`} className="underline decoration-indigo-200 underline-offset-4 hover:decoration-indigo-800">{label}</a>)}
      </nav>

      <Section id="measure" number="01" heading="数えたのは「1時間ごとの閲覧数」">
        <p>Wikimediaは、各言語版のページが1時間に何回表示されたかを公開しています。今回はその中から、人による閲覧と判定されたもの（自己申告のボットや、自動アクセスと判定されたものを除いた値）を、パソコンとスマートフォンを合わせて使いました。</p>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-indigo-50 p-5"><p className="text-xs font-semibold text-indigo-800">期間</p><p className="mt-2 font-bold text-slate-900">2026年9月21日（月）〜10月18日（日）</p><p className="mt-1 text-xs">各言語版の現地日付で28日。どの曜日も4回ずつ</p></div>
          <div className="rounded-2xl bg-indigo-50 p-5"><p className="text-xs font-semibold text-indigo-800">現地時刻で比べる4言語版</p><p className="mt-2 font-bold text-slate-900">日本語・韓国語・ドイツ語・ヒンディー語</p><p className="mt-1 text-xs">読者の多くが一つの時間帯に住む言語版を選びました</p></div>
          <div className="rounded-2xl bg-indigo-50 p-5"><p className="text-xs font-semibold text-indigo-800">参考（UTCで表示）</p><p className="mt-2 font-bold text-slate-900">英語版・全プロジェクト合計</p><p className="mt-1 text-xs">読者が世界中にいるため、現地時刻を一つに決められません</p></div>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-7">
          <h3 className="font-bold text-amber-950">指数の読み方</h3>
          <p className="mt-2">言語版によって閲覧数の桁が大きく違うため、各言語版の「28日平均の24時間の形」で最も高い時間帯を100としました。平日と土日の曲線も同じ基準で割っているので、両者の高さを比べられます。1日だけの値は100を超えることがあります。</p>
          <p className="mt-2">ヒンディー語版の現地時刻（インド標準時）はUTCと5時間30分ずれています。公開データは1時間単位なので、ヒンディー語版の区間は「20時30分〜21時30分」のように30分ずれたまま示します。</p>
        </div>
      </Section>

      <Section id="heatmap" number="02" heading="現地時刻で並べると、どの言語版も夜に明るくなる">
        <p>各行が言語版、各列が現地時刻です。色が明るいほど、その時間帯によく読まれています。4つの言語版は、住む地域も言語も違うのに、明るくなる時間帯（夕方から夜）と暗くなる時間帯（深夜から明け方）がほぼ重なりました。下の2行は英語版と全プロジェクト合計をUTCで並べたもので、暗い時間帯がほとんどありません。</p>
        <figure className={card}><ClockHeatmap series={[...localClockSeries, ...utcClockSeries]} /><figcaption className="mt-4 text-sm text-slate-600">図1　言語版×時刻の閲覧指数（各言語版の28日平均の最大＝100）。ボタンで平日・土日に切り替えられます。</figcaption></figure>
        <div className={`${card} overflow-x-auto`}>
          <table className="w-full min-w-[640px] border-collapse text-sm">
            <caption className="mb-3 text-left font-bold text-slate-900">表1　言語版ごとの最も多い時間帯と最も少ない時間帯（28日平均）</caption>
            <thead><tr><th scope="col" className={head}>言語版</th><th scope="col" className={head}>時刻の基準</th><th scope="col" className={head}>最も多い</th><th scope="col" className={head}>最も少ない</th><th scope="col" className={`${head} text-right`}>最少÷最多</th><th scope="col" className={`${head} text-right`}>ピーク時の平均閲覧数／時</th></tr></thead>
            <tbody>
              {locals.map((s) => <tr key={s.key}><th scope="row" className="border-b border-slate-200 px-3 py-2 text-left font-normal">{s.label}</th><td className="border-b border-slate-200 px-3 py-2">{s.timezone}</td><td className="border-b border-slate-200 px-3 py-2">{peak(s)}</td><td className="border-b border-slate-200 px-3 py-2">{trough(s)}</td><td className={cell}>{depth(s)}％</td><td className={cell}>{fmt(s.denominatorViews)}</td></tr>)}
              {[en, all].map((s) => <tr key={s.key}><th scope="row" className="border-b border-slate-200 px-3 py-2 text-left font-normal">{s.label}</th><td className="border-b border-slate-200 px-3 py-2">UTC</td><td className="border-b border-slate-200 px-3 py-2">{bucketLabel(s.metrics.all.peakHours[0], 0)}</td><td className="border-b border-slate-200 px-3 py-2">{bucketLabel(s.metrics.all.troughHours[0], 0)}</td><td className={cell}>{depth(s)}％</td><td className={cell}>{fmt(s.denominatorViews)}</td></tr>)}
            </tbody>
          </table>
          <p className="mt-3 text-xs leading-6 text-slate-500">閲覧数の大小は、言語版の読者数、ページ数、使われる地域の広さなどが混ざった結果です。国や人口の大小を比べる値として使わないでください。</p>
        </div>
      </Section>

      <Section id="depth" number="03" heading="ピークはそろうが、夜の深さは違う">
        <p>24時間の曲線を重ねると、ピークの時刻はそろっていても、夜にどこまで下がるかが違います。ドイツ語版は最も静かな時間帯がピークの{depth(de)}％まで下がり、ピークの半分を下回る時間帯が{quietCount(de)}時間続きます。韓国語版は{depth(ko)}％までしか下がりません。日本語版は{depth(ja)}％、ヒンディー語版は{depth(hi)}％でした。</p>
        <figure className={card}><ClockCurves series={localClockSeries} /><figcaption className="mt-4 text-sm text-slate-600">図2　4言語版の24時間の閲覧指数。横軸は各言語版の現地時刻、点線はピークの半分（50）。</figcaption></figure>
        <div className="rounded-2xl bg-slate-100 p-5 text-sm leading-7">
          <h3 className="font-bold text-slate-900">深さの違いは、何の違い？</h3>
          <p className="mt-2">夜も閲覧が続く理由はいくつも考えられます。夜型の読者が多い、読者の住む地域が東西に広い、検索エンジンや他のサービスを経由した閲覧の時間帯が違う、判定しきれなかった自動アクセスが混ざっている、などです。今回のデータだけでは、どれが効いているかを区別できません。</p>
        </div>
      </Section>

      <Section id="weekday" number="04" heading="平日と土日で比べると、昼に言語版ごとの「くせ」が出る">
        <p>平日（祝日を除く月〜金）と土日の曲線を言語版ごとに比べました。灰色の点線は、平日に重なった祝日の平均です。</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {localClockSeries.map((s) => <figure key={s.key} className={card}><figcaption className="mb-2 font-bold text-slate-900">{s.label}<span className="ml-2 text-xs font-normal text-slate-500">{s.timezone}</span></figcaption><WeekdayPanel series={s} /></figure>)}
        </div>
        <p className="text-sm text-slate-600">図3　平日・土日・平日の祝日の24時間の閲覧指数（各言語版の28日平均の最大＝100）。</p>
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="rounded-2xl bg-rose-50 p-5 text-sm leading-7"><h3 className="font-bold text-rose-950">日本語版：平日の昼12時台だけ山になる</h3><p className="mt-2">12時台の指数から、11時台と13時台の平均を引いた値は、平日{jaNoon.workdays.length}日すべてでプラス（{range(jaNoon.workdays, 1)}ポイント）でした。土日と祝日の{jaNoon.others.length}日では{range(jaNoon.others, 1)}ポイントで、はっきりした山はありません。</p></div>
          <div className="rounded-2xl bg-blue-50 p-5 text-sm leading-7"><h3 className="font-bold text-blue-950">韓国語版：平日の昼12時台はくぼむ</h3><p className="mt-2">同じ計算をすると、韓国語版は平日{koNoon.workdays.length}日すべてでマイナス（{range(koNoon.workdays, 1)}ポイント）でした。同じ東アジアの言語版でも、昼休みの時間帯の動きは逆向きです。</p></div>
          <div className="rounded-2xl bg-amber-50 p-5 text-sm leading-7"><h3 className="font-bold text-amber-950">ドイツ語版：平日の朝が早い</h3><p className="mt-2">朝7時台の指数は、平日{de7.work.length}日が{range(de7.work, 1)}、土日{de7.off.length}日が{range(de7.off, 1)}。平日のどの日も、土日のどの日より高くなりました。土日は夜21時台のピークが平日より高くなります。</p></div>
        </div>
        <p>日本語版の昼の山と韓国語版の昼のくぼみは、平均値だけでなく、平日の一日一日で同じ向きに出ています。ただし、昼休みに誰が何を読んでいるのかは、閲覧数の合計からは分かりません。パソコンとスマートフォンを分けて見る、季節を変えて見る、といった次の確認が必要です。</p>
      </Section>

      <Section id="calendar" number="05" heading="28日間を一日ずつ並べると、暦の出来事が見える">
        <p>平均では見えない日ごとの違いを確かめるため、言語版ごとに「同じ曜日・同じ時刻の4回の中央値」から大きく外れた時間帯を探しました。外れ方の基準は、全体のばらつきから決めています（方法は下の「方法・出典」）。見つかった候補と、その確からしさを順に見ます。</p>
        <figure className={card}><DayHourCalendar series={[...localClockSeries, ...utcClockSeries]} initial="hi" /><figcaption className="mt-4 text-sm text-slate-600">図4　28日×24時間の閲覧指数。日付の太字は土日・祝日。ボタンで言語版を切り替えられます。</figcaption></figure>
        <div className="space-y-4">
          <div className={card}>
            <h3 className="font-bold text-slate-900">ヒンディー語版：10月2日の朝、最大でいつもの約{fmt(1 + hiMax.percent / 100, 1)}倍</h3>
            <p className="mt-2 text-sm leading-7">10月2日（金）の現地{hiSpike.map((c) => c.localHour).sort((a, b) => a - b)[0]}時30分〜{hiSpike.map((c) => c.localHour).sort((a, b) => a - b).at(-1)! + 1}時30分の閲覧が、同じ金曜日・同じ時刻の中央値を{range(hiSpike.map((c) => c.percent))}％上回りました。この日はインドの祝日、ガンディー生誕記念日です。同じ日の閲覧数上位は1位が「{hiTop[0].title}」（ラール・バハードゥル・シャーストリー、{fmt(hiTop[0].views)}回）、2位が「{hiTop[1].title}」（マハトマ・ガンディー、{fmt(hiTop[1].views)}回）でした。シャーストリー元首相も10月2日生まれです。上位の記事と祝日がそろうので、記念日に関する閲覧が増えたと考えるのが自然です。ただし、上位の一覧は1日単位なので、朝の何時に読まれたかまでは確かめられません。</p>
          </div>
          <div className={card}>
            <h3 className="font-bold text-slate-900">日本語版：連休中の深夜が{range(jaNight.map((c) => c.percent))}％多い</h3>
            <p className="mt-2 text-sm leading-7">9月22日と23日の1〜3時台が、同じ曜日・時刻の中央値を上回りました。9月19日（土）から23日（水・秋分の日）までは5連休で、その途中の夜にあたります。休みの夜は遅くまで読まれる、という見方と矛盾しませんが、閲覧した人の数や理由を確かめたものではありません。</p>
          </div>
          <div className={card}>
            <h3 className="font-bold text-slate-900">英語版：10月3日の昼（UTC）の増加は、原因が分からない</h3>
            <p className="mt-2 text-sm leading-7">10月3日（土）のUTC {utcHour(enRise[0].utc)}〜{utcHour(enRise.at(-1)!.utc) + 1}時に、同じ曜日・時刻の中央値を{range(enRise.map((c) => c.percent))}％上回り、3時間で約{fmt(Math.round(enExtra / 10000))}万回多く閲覧されました。この日の上位記事（メインページなどを除く）の1位は「{enTop[0].title}」の{fmt(enTop[0].views)}回で、1日分を合計しても増加分に届きません。特定の記事への関心なのか、判定しきれなかった自動アクセスなのか、今回のデータでは決められませんでした。</p>
          </div>
          <p className="text-sm leading-7 text-slate-600">ドイツ語版と全プロジェクト合計では、この基準を超える時間帯はありませんでした。韓国語版は10月17日の明け方に1時間だけ少ない時間帯が見つかりましたが、原因は確認できていません。秋夕（チュソク）の連休（9月24〜26日）は、この基準では目立ちませんでした。候補がないことは、異常や障害がなかったことの証明ではありません。</p>
        </div>
      </Section>

      <Section id="limits" number="06" heading="言えること、言えないこと">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl bg-indigo-50 p-5 text-sm leading-7"><h3 className="font-bold text-indigo-950">この28日間のデータで言えること</h3><ul className="mt-2 list-disc space-y-1 pl-5"><li>4つの言語版は、いずれも現地の夜（20〜21時台）に最も多く、明け方（3〜4時台）に最も少なかった。</li><li>最も静かな時間帯の深さは、ドイツ語版が最も深く、韓国語版が最も浅かった。</li><li>平日の昼の形（日本語版の山、韓国語版のくぼみ）と、ドイツ語版の平日の朝の早さは、平日の毎日で同じ向きだった。</li><li>英語版と全体合計には、深い夜がなかった。</li></ul></div>
          <div className="rounded-2xl bg-slate-100 p-5 text-sm leading-7"><h3 className="font-bold text-slate-900">このデータだけでは言えないこと</h3><ul className="mt-2 list-disc space-y-1 pl-5"><li>各国の人が何時に寝ているか。閲覧数は人数でも睡眠でもありません。</li><li>国どうしの比較。言語版は国と一致しません（ドイツ語版はオーストリアやスイスでも、ヒンディー語版はインドの一部の読者に読まれます）。</li><li>他の季節や年でも同じか。今回は秋の4週間だけです。</li><li>差の原因。統計的な検定や因果の推定はしていません。</li></ul></div>
        </div>
      </Section>

      <Section id="next" number="07" heading="次に調べてみたいこと">
        <ol className="list-decimal space-y-3 pl-6">
          <li><strong>季節を変えても夜9時のピークは動かないか。</strong>夏休みや年末年始の4週間と比べ、ピークの時刻と夜の深さが季節で変わるかを確かめたい。</li>
          <li><strong>日本語版の昼の山は、スマートフォンかパソコンか。</strong>公開データは機器の種類別にも分けられるので、昼休みの閲覧がどちらで起きているかを見たい。</li>
          <li><strong>韓国語版の昼のくぼみは、他の言語版にもあるか。</strong>中国語版など、近い時間帯の言語版と並べたい。</li>
          <li><strong>夏時間が終わる日に、ドイツ語版のリズムは時計と一緒に1時間ずれるか。</strong>2026年は10月25日に夏時間が終わります。前後の週を比べると、人の生活が時計に合わせて動くかを確かめられます。</li>
          <li><strong>急増の原因をどこまで特定できるか。</strong>記事ごとの閲覧数を時間単位で見られる範囲で調べ、英語版の10月3日のような増加の中身を確かめたい。</li>
        </ol>
      </Section>

      <Section id="method" number="資料" heading="方法・再現性・出典">
        <div className="space-y-4 text-sm leading-7">
          <p>Wikimedia Analytics APIの閲覧数集計（<code>pageviews/aggregate</code>、<code>all-access</code>、<code>agent=user</code>、1時間単位）を、6系列それぞれUTCの2026年9月20日15時〜10月18日23時（各681時間）で取得しました（取得日時：{bundle.source.fetchedAt.slice(0, 16).replace("T", " ")} UTC）。欠けた時間・重複・負の値はなく、欠測を0で埋める処理はしていません。</p>
          <p>APIの時刻表記（例：<code>2026092014</code>）は、その1時間の始まりをUTCで表すと判断しました。公式の説明に明記がないため、1時間ごとの公開ファイル（ファイル名が集計時間の終わりを示す）とデスクトップの閲覧数が一致することで確かめています。各UTCの1時間を、始まりの時点の現地日付・現地時刻に割り当てました。期間中、対象の時間帯に夏時間の切り替えはありません。</p>
          <p>指数＝その時間帯の平均閲覧数÷その言語版の28日平均の曲線の最大値×100。平日は月〜金から次の祝日を除いた日、土日は土曜と日曜です。日本語版：9月21日・22日・23日・10月12日、韓国語版：9月24日・25日・10月5日（開天節の振替休日）・10月9日、ヒンディー語版：10月2日。ドイツの全国の祝日（10月3日）は土曜日でした。各地域独自の休日は含めていません。</p>
          <p>日ごとの外れ値の候補は、各時間帯の閲覧数が同じ曜日・同じ時刻の中央値から何％離れているかを計算し、その中央値からのずれが「25ポイント」と「ばらつき（中央絶対偏差×1.4826）の6倍」の大きい方を超えた時間帯としました。候補を探すための目安で、統計的な有意性を示すものではありません。</p>
          <p>データのライセンス：WikimediaのAnalytics APIのデータはCC0 1.0で提供されています。図表と集計値は、取得した応答から決まった手順で再生成でき、記事の文章の主張はデータと照合する検証コードで確認しています（固定データのSHA-256：<code className="break-all">{lock.sha256}</code>）。</p>
        </div>
        <ul className="space-y-2 text-sm text-indigo-800">
          <li><a className="underline" href="https://doc.wikimedia.org/generated-data-platform/aqs/analytics-api/" target="_blank" rel="noreferrer">Wikimedia Analytics API（閲覧数の説明とAPI）</a></li>
          <li><a className="underline" href="https://doc.wikimedia.org/generated-data-platform/aqs/analytics-api/documentation/access-policy.html" target="_blank" rel="noreferrer">Wikimedia Analytics API：アクセスポリシー（CC0 1.0、User-Agentの規則）</a></li>
          <li><a className="underline" href="https://doc.wikimedia.org/generated-data-platform/aqs/analytics-api/concepts/page-views.html" target="_blank" rel="noreferrer">Wikimedia：閲覧数の考え方（spider・automatedの区別）</a></li>
          <li><a className="underline" href="https://dumps.wikimedia.org/other/pageviews/readme.html" target="_blank" rel="noreferrer">Wikimedia：1時間ごとの閲覧数ファイルの説明</a></li>
          <li><a className="underline" href="https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html" target="_blank" rel="noreferrer">内閣府：国民の祝日について</a></li>
          <li><a className="underline" href="https://www.mpm.go.kr/mpm/info/infoService/BizService02" target="_blank" rel="noreferrer">韓国 人事革新処：公休日制度（振替休日の規定）</a></li>
          <li><a className="underline" href="https://cag.gov.in/uploads/media/closed-holidays-2026-069d8a7adbcbbf0-13268503.pdf" target="_blank" rel="noreferrer">インド中央政府機関（チェンナイ）の2026年祝日一覧</a></li>
          {bundle.evidence.items.map((e) => <li key={e.key}><a className="underline" href={e.url} target="_blank" rel="noreferrer">Wikimedia：{e.project}の{e.date}の閲覧数上位記事</a></li>)}
        </ul>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm leading-7">
          <h3 className="font-bold text-slate-900">データと再現手順</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li><a className="font-semibold text-indigo-800 underline" href="https://github.com/kumakit/bearworks-portal/tree/main/data/wikipedia-clock" target="_blank" rel="noreferrer">取得したAPI応答（6系列と上位記事）</a></li>
            <li><a className="font-semibold text-indigo-800 underline" href="https://github.com/kumakit/bearworks-portal/blob/main/app/%28non-monetized%29/labs/wikipedia-clock/data/wikipedia-clock-2026-12-02.r1.json" target="_blank" rel="noreferrer">記事が使う集計データ（JSON）</a></li>
            <li><a className="font-semibold text-indigo-800 underline" href="https://github.com/kumakit/bearworks-portal/tree/main/scripts/wikipedia-clock" target="_blank" rel="noreferrer">取得・集計・テストのコードと手順</a></li>
          </ul>
        </div>
      </Section>

      <ContentProvenance provenance={wikipediaClockProvenance} />
      <section className="rounded-3xl bg-slate-900 p-7 text-white sm:p-9"><h2 className="text-2xl font-bold">公開データを読み解く記事</h2><p className="mt-3 text-slate-200">八王子の気候や人口など、ほかの分析記事もあわせて読めます。</p><p className="mt-5"><Link href="/labs" className="font-semibold text-amber-200 underline">Labsの記事一覧 →</Link></p></section>
    </article>
    <PublicSiteFooter />
  </main>;
}
