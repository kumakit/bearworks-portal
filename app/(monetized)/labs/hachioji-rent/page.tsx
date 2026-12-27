import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/InternalLink";
import PublicSiteFooter from "@/components/PublicSiteFooter";
import PortalHeader from "@/components/PortalHeader";
import { HachiojiRentTrend, RentCityTrend, RentHousingTypes } from "@/components/hachioji/RentCharts";
import data from "./data/rent-data.json";

const title = "八王子はまだ家賃の安い街なのか？";
const description = "住宅・土地統計調査の平均支払家賃から、八王子の20年間の変化、東京23区・近隣市との比較、面積帯と建て方別の違いを読み解きます。";
const canonical = "https://bearworks.uk/labs/hachioji-rent";
const imagePath = "/images/hachioji-rent/hero-illustration.webp";
const imageAlt = "丘陵を背景に低層共同住宅や一戸建てが並ぶ住宅街のイラスト";
export const metadata: Metadata = {
  title: `${title} | 八王子を数字で読み解く | bearworks.uk`, description,
  alternates: { canonical }, openGraph: { type: "article", url: canonical, title, description, siteName: "bearworks.uk", images: [{ url: `https://bearworks.uk${imagePath}`, width: 1536, height: 1024, alt: imageAlt }] },
};

type RentRow = (typeof data.rentSeries)[number];
type HousingRow = (typeof data.latestHousing.data)[number];
const rows = data.rentSeries as RentRow[];
const areaRows = data.latestHousing.data as HousingRow[];
const n = (v: number) => new Intl.NumberFormat("ja-JP").format(v);
const yen = (v: number) => `${n(v)}円`;
const tenThousandYen = (v: number) => `${(v / 10000).toFixed(1)}万円`;
const cityNames = ["八王子市", "特別区部", "立川市", "町田市", "日野市", "府中市"];
const years = data.comparisonYears;
const hachioji = years.map((year) => rows.find((r) => r.region === "八王子市" && r.year === year)!);
const latest = rows.filter((r) => r.year === 2023);
const firstHachioji = hachioji[0];
const lastHachioji = hachioji[hachioji.length - 1];
const priorHachioji = hachioji[hachioji.length - 2];
const nominalChange = lastHachioji.nominalYen - firstHachioji.nominalYen;
const nominalChangePercent = (nominalChange / firstHachioji.nominalYen) * 100;
const realChangePercent = ((lastHachioji.realYen2020 / firstHachioji.realYen2020) - 1) * 100;
const specialWards = rows.filter((r) => r.region === "特別区部");
const specialWardFirst = specialWards.find((r) => r.year === 2003)!;
const specialWardLast = specialWards.find((r) => r.year === 2023)!;
const specialWardGapFirst = specialWardFirst.nominalYen - firstHachioji.nominalYen;
const specialWardGapLast = specialWardLast.nominalYen - lastHachioji.nominalYen;
const typeChart = ["30～49ｍ2", "50～69ｍ2"].map((area) => {
  const row = areaRows.find((r) => r.regionCode === "13201" && r.area === area)!;
  return { area: area.replace("ｍ2", "㎡"), detached: row.detached.averageRentYen, wood: row.jointHousing.wood.averageRentYen, nonWood: row.jointHousing.nonWood.averageRentYen };
});
const smallNonWoodRent = typeChart[0]?.nonWood;
const largeNonWoodRent = typeChart[1]?.nonWood;
const areaMixScenarios = smallNonWoodRent != null && largeNonWoodRent != null
  ? [
      { smallShare: 80, largeShare: 20, averageRent: Math.round(smallNonWoodRent * 0.8 + largeNonWoodRent * 0.2) },
      { smallShare: 20, largeShare: 80, averageRent: Math.round(smallNonWoodRent * 0.2 + largeNonWoodRent * 0.8) },
    ]
  : null;
const tableClass = "w-full min-w-[640px] border-collapse text-left text-sm";
const cellClass = "border-b border-slate-200 px-3 py-3 tabular-nums";

export default function HachiojiRentPage() {
  return <main className="labs-article-shell mx-auto w-full min-w-0 max-w-6xl px-4 py-6 text-slate-700 sm:px-6">
    <PortalHeader activePath="/labs" />
    <article className="mx-auto max-w-5xl space-y-12 py-6 text-base leading-8">
      <header className="overflow-hidden rounded-[2rem] bg-slate-950 text-white">
        <div className="grid items-center gap-8 px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-2">
          <div>
            <p className="text-xs font-bold tracking-[0.15em] text-teal-200">八王子を数字で読み解く · 家賃</p>
            <h1 className="mt-5 text-3xl font-bold leading-[1.4] sm:text-5xl">{title}</h1>
            <p className="mt-5 text-balance text-lg font-semibold text-amber-200 sm:text-2xl">20年間の推移、特別区部・近隣市との比較、住宅タイプ別の違い</p>
            <p className="mt-5 max-w-3xl text-slate-200">「東京都内でも、八王子は家賃が安い」のでしょうか。募集サイトの新規募集相場ではなく、総務省「住宅・土地統計調査」にある、入居者が実際に支払っている平均家賃を使って確かめます。</p>
            <p className="mt-5 text-xs text-slate-300">長期比較：2003・2013・2018・2023年の4時点 · 建て方別：2023年</p>
          </div>
          <figure className="min-w-0">
            <Image src={imagePath} width={1536} height={1024} alt={imageAlt} unoptimized preload className="h-auto w-full rounded-2xl" />
            <figcaption className="mt-3 text-xs leading-6 text-slate-300">AI生成イラスト。八王子の丘陵を参考にした架空の住宅街を描いています。</figcaption>
          </figure>
        </div>
      </header>

      <section className="space-y-5" aria-labelledby="summary">
        <h2 id="summary" className="text-2xl font-bold leading-relaxed text-slate-900 sm:text-3xl">まず、今回の数字から</h2>
        <p>2023年の八王子市の借家（専用住宅）の平均支払家賃は月額 <strong>{yen(lastHachioji.nominalYen)}</strong>。比較した特別区部・立川・町田・日野・府中より低い値でした。2003年からの名目上昇は {yen(nominalChange)}（約{nominalChangePercent.toFixed(1)}％）ですが、全国CPIで2020年価格に直すと20年間で約{Math.abs(realChangePercent).toFixed(1)}％低下しています。</p>
        <p>特別区部は東京23区をまとめた統計上の地域区分です。都心部だけの値ではありません。地域差は以下で金額と八王子比の両方を確認します。</p>
      </section>

      <section id="trend" className="space-y-5" aria-labelledby="trend-heading">
        <h2 id="trend-heading" className="text-2xl font-bold text-slate-900 sm:text-3xl">1. 20年間の変化：名目では微増、実質では低下</h2>
        <p>八王子の平均支払家賃は2018年まで緩やかに下がり、2023年に上昇して2003年の水準を上回りました。指数は各地域の2003年を100として計算しています。CPI換算は全国の総合物価を使った目安で、八王子固有の物価や所得に対する負担を示すものではありません。</p>
        <figure className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6"><HachiojiRentTrend rows={rows} /><figcaption className="text-sm text-slate-600">図1・2　八王子市の平均支払家賃と全国CPI換算値（月額、円）。CPIは2020年=100。</figcaption></figure>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-4"><table className={tableClass}><caption className="mb-3 text-left font-bold text-slate-900">八王子市の4時点比較</caption><thead><tr>{["年", "名目（月額）", "全国CPI", "2020年価格", "名目指数（2003=100）"].map((x) => <th key={x} className={cellClass}>{x}</th>)}</tr></thead><tbody>{hachioji.map((r) => <tr key={r.year}><th className={cellClass}>{r.year}年</th><td className={cellClass}>{yen(r.nominalYen)}</td><td className={cellClass}>{r.cpi2020}</td><td className={cellClass}>{yen(r.realYen2020)}</td><td className={cellClass}>{r.index2003.toFixed(2)}</td></tr>)}</tbody></table></div>
        <p>2008年は比較可能な市区別平均表を特定できなかったため掲載していません。各点は調査時点の平均値であり、毎年の実測値でも、間を補間した値でもありません。</p>
      </section>

      <section id="comparison" className="space-y-5" aria-labelledby="comparison-heading">
        <h2 id="comparison-heading" className="text-2xl font-bold text-slate-900 sm:text-3xl">2. 地域差：特別区部との差は広がり、近隣市では2023年に最も低い</h2>
        <p>特別区部および多摩地域の近隣・主要市を比べます。下表は4時点の名目値と2023年の八王子との差・八王子比です。各年の地域別名目指数（2003年=100）と八王子比・差額は、折りたたみの指標一覧に掲載します。</p>
        <figure className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6"><RentCityTrend rows={rows} /><figcaption className="text-sm text-slate-600">図3　特別区部と八王子・立川・町田・日野・府中の平均支払家賃（月額、円）。</figcaption></figure>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-4"><table className={tableClass}><caption className="mb-3 text-left font-bold text-slate-900">表1　地域別の名目家賃と、2023年の八王子との差額・比率</caption><thead><tr><th className={cellClass}>地域</th>{years.map((y) => <th key={y} className={cellClass}>{y}年</th>)}<th className={cellClass}>2023年差額</th><th className={cellClass}>八王子比</th></tr></thead><tbody>{cityNames.map((name) => { const r = latest.find((x) => x.region === name)!; return <tr key={name}><th className={cellClass}>{name}</th>{years.map((y) => <td key={y} className={cellClass}>{yen(rows.find((x) => x.year === y && x.region === name)!.nominalYen)}</td>)}<td className={cellClass}>{r.differenceFromHachiojiYen === 0 ? "—" : `+${yen(r.differenceFromHachiojiYen)}`}</td><td className={cellClass}>{r.ratioToHachiojiPercent.toFixed(2)}％</td></tr>; })}</tbody></table></div>
        <details className="rounded-2xl border border-slate-200 bg-white p-4"><summary className="cursor-pointer font-bold text-slate-900">各年の名目指数・八王子比・差額を見る</summary><p className="mt-3 text-sm">名目指数は地域ごとに2003年を100とした値です。差額と比率は同年の八王子市を基準にしています。</p><div className="mt-3 overflow-x-auto"><table className={tableClass}><caption className="mb-3 text-left font-semibold">表1補足　各地域・各年の比較指標</caption><thead><tr>{["年", "地域", "名目指数（2003=100）", "名目家賃", "八王子との差額", "八王子比"].map((label) => <th key={label} className={cellClass}>{label}</th>)}</tr></thead><tbody>{rows.map((r) => <tr key={`${r.year}-${r.region}`}><th className={cellClass}>{r.year}年</th><td className={cellClass}>{r.region}</td><td className={cellClass}>{r.index2003.toFixed(2)}</td><td className={cellClass}>{yen(r.nominalYen)}</td><td className={cellClass}>{r.differenceFromHachiojiYen === 0 ? "—" : `${r.differenceFromHachiojiYen > 0 ? "+" : "−"}${yen(Math.abs(r.differenceFromHachiojiYen))}`}</td><td className={cellClass}>{r.ratioToHachiojiPercent.toFixed(2)}％</td></tr>)}</tbody></table></div></details>
        <p>特別区部と八王子の差は2003年の{yen(specialWardGapFirst)}から2023年の{yen(specialWardGapLast)}に広がりました。倍率では約{(specialWardFirst.nominalYen / firstHachioji.nominalYen).toFixed(2)}倍から約{(specialWardLast.nominalYen / lastHachioji.nominalYen).toFixed(2)}倍です。多摩の近隣市では2003年に日野、2013年に町田が八王子を下回りましたが、2018年と2023年は八王子が最も低く、2023年に次いで低い町田との差は{yen(latest.find((r) => r.region === "町田市")!.differenceFromHachiojiYen)}でした。</p>
      </section>

      <section id="types" className="space-y-5" aria-labelledby="types-heading">
        <h2 id="types-heading" className="text-2xl font-bold text-slate-900 sm:text-3xl">3. 住宅タイプによる違い：「平均{yen(lastHachioji.nominalYen)}」の内側</h2>
        <p>2023年の民営借家（専用住宅）について、公表表の建て方別・面積帯別の平均家賃を示します。以下は一戸建、木造共同住宅、非木造共同住宅の各公表平均で、共同住宅全体への合算はしていません。</p>
        <figure className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6"><RentHousingTypes rows={typeChart} /><figcaption className="text-sm text-slate-600">図4　八王子市の民営借家、建て方・面積帯別平均家賃（2023年、月額）。</figcaption></figure>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-4"><table className={tableClass}><caption className="mb-3 text-left font-bold text-slate-900">表2　八王子市の建て方・面積帯別平均家賃</caption><thead><tr><th className={cellClass}>延べ面積</th><th className={cellClass}>一戸建</th><th className={cellClass}>木造共同住宅</th><th className={cellClass}>非木造共同住宅</th></tr></thead><tbody>{typeChart.map((r) => <tr key={r.area}><th className={cellClass}>{r.area}</th><td className={cellClass}>{r.detached == null ? "公表なし" : yen(r.detached)}</td><td className={cellClass}>{r.wood == null ? "公表なし" : yen(r.wood)}</td><td className={cellClass}>{r.nonWood == null ? "公表なし" : yen(r.nonWood)}</td></tr>)}</tbody></table></div>
        <p>30～49㎡では一戸建、木造、非木造の順に低く、50～69㎡では木造、非木造、一戸建の順となり、並びが入れ替わります。建て方だけで価格差が生じたとは言えません。面積帯ごとに立地、築年数、設備など物件構成が違う可能性があります。</p>
        <p>調査は標本調査です。建て方と面積帯を細かく分けるほど標本が少なくなり、推定値がぶれやすくなる場合があります。別表の住宅数（e-Stat統計表ID 0004021562）は推定された戸数で、標本数ではありません。区分別の標準誤差は今回の抽出表から確認できません。</p>
        <p>公的分類を広告用語に置き換えることもできません。表にマンション／アパートの区分や、1R／3LDKなど間取り別の平均家賃はなく、床面積帯を間取り・世帯構成と同一視できません。</p>
      </section>

      <section id="area-mix" className="space-y-5" aria-labelledby="area-mix-heading">
        <h2 id="area-mix-heading" className="text-2xl font-bold text-slate-900 sm:text-3xl">4. 八王子で部屋を探すなら、どの家賃を見ればいい？</h2>
        <p>市平均の月額{yen(lastHachioji.nominalYen)}は、八王子と近隣地域を比べるときの入口です。希望する広さに近い家賃の目安として、2023年の非木造共同住宅の平均支払家賃を見ると、30～49㎡は{smallNonWoodRent == null ? "該当面積帯の公表値はありません" : `約${tenThousandYen(smallNonWoodRent)}`}、50～69㎡は{largeNonWoodRent == null ? "該当面積帯の公表値はありません" : `約${tenThousandYen(largeNonWoodRent)}`}でした。いずれも当時の入居者が支払っていた家賃の平均で、現在の募集家賃ではありません。</p>
        <p>入居予算を考えるときは、同じ間取りや広さ、駅からの距離、築年数など条件の近い現在の募集物件を比べ、家賃だけでなく管理費を含む毎月の総額を確認してください。公表表には間取り別の値がないため、これらの面積帯を1Rや3LDKにそのまま対応づけることはできません。</p>
        <h3 className="pt-3 text-xl font-bold text-slate-900">広い住戸が多いと、街の平均はどう見える？</h3>
        <p>各面積帯の家賃が同じままでも、小さい面積帯と広い面積帯の割合が変われば、全体の平均は変わります。二つの面積帯だけで構成されると仮定して割合を入れ替えると、次のようになります。</p>
        {areaMixScenarios ? <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-4"><table className="w-full border-collapse text-left text-sm"><caption className="mb-3 text-left font-bold text-slate-900">非木造共同住宅の仮定構成による平均額</caption><thead><tr><th className={cellClass}>30～49㎡の割合</th><th className={cellClass}>50～69㎡の割合</th><th className={cellClass}>仮の平均額</th></tr></thead><tbody>{areaMixScenarios.map((scenario) => <tr key={`${scenario.smallShare}-${scenario.largeShare}`}><td className={cellClass}>{scenario.smallShare}％</td><td className={cellClass}>{scenario.largeShare}％</td><td className={cellClass}>{yen(scenario.averageRent)}</td></tr>)}</tbody></table><p className="mt-3 text-sm">二つの仮定で平均額に約{n(Math.round(Math.abs(areaMixScenarios[1].averageRent - areaMixScenarios[0].averageRent) / 100) * 100)}円の差が生じます。</p></div> : <p className="rounded-2xl border border-slate-200 bg-white p-4">必要な面積帯の公表値が揃わないため、構成比の試算は掲載していません。</p>}
        <p>この割合は説明のための仮定で、実際の八王子の面積構成比や家賃上昇の要因を推定するものではありません。地域や時点ごとの家賃を比べる際に面積構成をそろえると、構成の違いによる見かけの差を分けて考えやすくなります。</p>
      </section>

      <section id="limits" className="space-y-4" aria-labelledby="limits-heading">
        <h2 id="limits-heading" className="text-2xl font-bold text-slate-900 sm:text-3xl">5. 統計を読むうえでの前提と限界</h2>
        <ul className="list-disc space-y-2 pl-6"><li>長期系列は公営等を含む借家（専用住宅）、建て方別は民営借家（専用住宅）で対象が異なります。</li><li>2003年は家賃50円未満を除外、2013・2018・2023年は家賃0円を除外した平均です。</li><li>平均値であり中央値ではありません。住戸構成や面積構成を調整していないため、同一物件の値上がりや因果関係を示しません。</li><li>募集家賃ではなく、調査時点に入居者が支払っている家賃です。新規契約の相場とは異なります。</li><li>全国CPI換算は物価水準の目安で、八王子固有の生活費や家計負担ではありません。</li></ul>
      </section>

      <section id="conclusion" className="space-y-4" aria-labelledby="conclusion-heading">
        <h2 id="conclusion-heading" className="text-2xl font-bold text-slate-900 sm:text-3xl">まとめ：八王子はまだ家賃の安い街なのか？</h2>
        <p>住宅・土地統計調査の平均支払家賃で見る限り、2023年の八王子は比較した地域の中で最も低い水準でした。特別区部との差額は2003年の{yen(specialWardGapFirst)}から2023年の{yen(specialWardGapLast)}へ広がり、八王子に対する比率も約{(specialWardFirst.ratioToHachiojiPercent / 100).toFixed(2)}倍から約{(specialWardLast.ratioToHachiojiPercent / 100).toFixed(2)}倍になりました。</p>
        <p>一方、八王子の名目家賃とCPI換算値はともに2018年から2023年に上昇しました。2023年の民営借家を建て方・面積帯で分けると平均額と順位は異なります。「相対的に低い」という全体平均は、どの住宅も一律に5万円台で借りられることを意味しません。</p>
      </section>

      <section id="sources" className="space-y-5" aria-labelledby="sources-heading">
        <h2 id="sources-heading" className="text-2xl font-bold text-slate-900 sm:text-3xl">出典・抽出条件・再現方法</h2>
        <p>各表から該当地域コードだけを抽出し、総数面積・所有関係総数などの条件をそろえました。取得日：{data.sources[0].extractedOn}。図表の元データと抽出条件は下記JSONおよび生成コードで確認できます。</p>
        <ul className="list-disc space-y-2 pl-6">{data.sources.map((s) => <li key={s.sid}><a className="font-semibold text-teal-900 underline" href={s.url} target="_blank" rel="noreferrer">{s.year}年 e-Stat「{s.title}」表{s.table}（統計表ID {s.sid}）</a>：{s.extractionCondition ?? "地域コード6区分、延べ面積帯・建て方は本文記載の条件"}。{s.rentRule ? ` ${s.rentRule}。` : ""}</li>)}<li><a className="font-semibold text-teal-900 underline" href={data.cpi.url} target="_blank" rel="noreferrer">総務省統計局「消費者物価指数」全国・総合・年平均、2020年基準（統計表ID {data.cpi.statInfId}）</a>。</li></ul>
        <p>2008年の候補表（統計表ID 0003010497）は家賃階級別戸数で平均額を直接掲載しないため、区間代表値による推計をせず除外しました。2013・2018年の民営借家のみの表も、長期系列の借家全体とは対象範囲が違うため使用していません。</p>
        <p>再現：リポジトリのルートで <code>node scripts/hachioji-rent/generate-data.mjs</code> を実行して公開e-Stat表を取得し、<code>node scripts/hachioji-rent/validate-data.mjs</code> で検算できます。名目指数=各地域の当年値÷同地域2003年値×100、差額=比較地域−八王子、比率=比較地域÷八王子×100、実質家賃=名目家賃×100÷全国CPIです。</p>
        <p>建て方別の住宅数表は「住宅数」という推定戸数であり、平均家賃の加重合算には使っていません。また、この表にマンション／アパート別、1R／3LDK別の直接公表値はありません。民間サイトの募集相場は別系列なので本記事の数値には混ぜていません。</p>
      </section>

      <section className="rounded-3xl bg-slate-900 p-7 text-white sm:p-9"><h2 className="text-2xl font-bold">八王子の別の顔も、公開データから</h2><p className="mt-3 text-slate-200">人口、土地価格、中心市街地、学生の分析もあわせて読めます。</p><ul className="mt-5 grid gap-3 sm:grid-cols-2">{[["hachioji-land-prices", "八王子は本当に土地が安い？"], ["hachioji-population", "八王子の人口は本当に減っている？"], ["hachioji-city-center", "八王子の中心市街地は発展しつつある？"], ["hachioji-students", "八王子はまだ学生の街？"]].map(([slug, label]) => <li key={slug}><Link href={`/labs/${slug}`} className="font-semibold text-teal-200 underline underline-offset-4">{label} →</Link></li>)}</ul><p className="mt-6"><Link href="/labs" className="font-semibold text-teal-200 underline">Labsの記事一覧 →</Link></p></section>
      <nav aria-label="記事内リンク" className="flex flex-wrap gap-4 text-sm"><a href="#trend" className="text-teal-900 underline">推移へ</a><a href="#comparison" className="text-teal-900 underline">地域比較へ</a><a href="#types" className="text-teal-900 underline">住宅タイプ別へ</a><a href="#area-mix" className="text-teal-900 underline">部屋探し・統計補足へ</a><a href="#sources" className="text-teal-900 underline">出典へ</a></nav>
    </article>
    <PublicSiteFooter />
  </main>;
}
