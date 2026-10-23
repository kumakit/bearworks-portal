# Radar通信分析記事: Phase 0 調査

調査日: 2026-10-23 JST。判定: **認証済み取得・ローカル集計は成立。公開条件が未確定のためPhase 0全体は未完了**。

## 確認したこと

- PortalはNext.js / OpenNext Cloudflare構成。着手時はcleanな`main`、HEAD `baa0547fbbc2fbac0d4c74417390ab718e2f052a`。調査ブランチは`codex/issue-408-radar-feasibility`。
- `app/(monetized)/layout.tsx`は環境設定に応じてAdSenseスクリプトを挿入する。`app/(non-monetized)/layout.tsx`は挿入しない。新記事の候補は後者の`labs/internet-clock/page.tsx`。両groupへ同じURLのpageを作らない。
- 秋記事はページmetadata、Article JSON-LD、固定JSONとSHA-256 lock、来歴表示を持つ。新記事もこの既存構成に寄せる。`ClimateSeriesNav`は気象シリーズなので通信記事を無条件で混ぜない。
- sitemapは`app/site-content.ts`、トップの個別Labsカードは`app/(monetized)/page.tsx`、主要ナビは`components/PublicSiteHeader.tsx`。独立した`/labs`一覧ページは今回確認した構成にない。公開時の導線はトップのLabs欄と関連リンクから検討する。
- Radar NetFlowsはCloudflareのルーターから観測した通信。`product=ALL`はHTTP以外も含む。全世界の全通信、人数、人口、睡眠時間を直接測る指標ではない。
- 公式資料は`MIN0_MAX`と同一リクエスト内の比較を説明している。複数系列は`name` / `location` / `product` / `dateStart` / `dateEnd`の各配列の同じ位置を対応させる。
- API参照は`1h`を選択肢に含むが、細かすぎる期間・粒度の組合せは拒否すると記す。実測では5か国一括の4週間は拒否され、国を分割した4週間は取得できた。

## 取得状況

本人が`token-setup.md`に従いトークンを設定し、指定ファイルからメモリへ読み込んで実測した。値は表示・保存・共有していない。Codexによるトークン発行や権限変更は行っていない。

**API到達7件: HTTP 200が6件、HTTP 422が1件。** sandbox内のDNS失敗1件はAPI到達件数に含めない。取得は2026-10-23 23:06〜23:11 JSTごろ。

| 実測 | 結果 | 返却点数 |
| --- | --- | --- |
| 5か国一括、4週間を包含する共通窓、1h | 422 / code 2002。`max cost of 2976: 3360` | データなし |
| 5か国一括、3週間を包含する共通窓、1h | 200、同一リクエストの共通正規化 | 513点/国、終了端含む |
| JP/IN/SG、4週間の共通窓、1h | 200 | 681点/国、現地日付で672点 |
| DE/GB、同じ共通窓、1h | 200 | 681点/国、現地日付で672点 |
| IN、同じ共通窓、15m | 200 | 2721点、現地期間に2688点、正時へ集計して672時間 |
| IN、18:30Z開始・終了、1hの短い窓 | 200、返却範囲は18:00Z開始・終了 | 25点、終了端含む |
| 世界全体、28日UTC、1h | 200 | 673点、終了端を除き672時間 |

上限2976はこの応答のquery costであり、レート制限や普遍的な最大点数を測った結果ではない。より古い期間の保持上限、全体の取得上限、遅延のSLAは未確認。

成功レスポンスは`normalization=MIN0_MAX`、`units=[{name:"*",value:"bytes"}]`、1hは`aggInterval=ONE_HOUR`、15mは`FIFTEEN_MINUTES`。**元の単位がbytesでも返却数値は正規化値であり、実バイト数ではない**。全成功応答の`confidenceInfo.level=5`、`annotations=[]`。confidenceを信頼区間・確率・全体の代表性の証明に置き換えない。

`lastUpdated`は1hデータで2026-10-23T12:30:00Z、15mで12:45:00Z。今回の取得に対するスナップショットであり、常時の遅延上限を示さない。要求期間と返却`dateRange`は保存済み。1hの18:30Z指定が18:00Zへ調整された実測は、要求文字列だけで期間端を決めない必要性を示す。

全5か国の採用期間は現地28日、各曜日4回、月〜金20日・土日8日。欠測・重複・非数・範囲外値・不連続は検証上0件。raw・メタデータ・要求条件・取得時刻・hashはignore済みのローカルディレクトリへ保存し、公開していない。

公式資料に集計timestampの開始/中央/終了の定義は見つからなかった。追加実測では、INの15mをUTC正時から4点平均した系列が、元の1h系列と一定倍率で整合した。したがって**今回の分析では区間開始として解釈する実測根拠がある**。仕様の明文保証とは区別する。現地正時の主集計は15m値の4点平均を使い、毎時30分の1h値を切り捨てて代用しない。

系列名と国の指定は同じ配列位置にそろえ、共通3週間の系列と4週間系列の重複部分の波形整合も点検した。この点検の倍率を使って別レスポンスの絶対量をつなげることはしていない。

## 合意した分析条件

実測結果を提示し、本人が**「28日間を保ち、分割取得で形を比較する」**を選択した。期間変更なし。元の独立正規化値による国間の量の比較は行わず、国ごとに全期間の現地1時間値の最大を100とする。平日・土日にも同じ分母を使う。

ローカルの分析コード・品質検証・研究ログまで進める合意として実施し、記事実装・公開、問い合わせ送信、push、deployへの承認と混同しない。

## ローカル分析と検証

- `scripts/radar-internet-clock/`に手動取得・manifest準備・検証集計・テスト・再現手順を用意。依存追加なし。
- 単体・統合テスト16件PASS、対象ESLint PASS、実データの同一入力での再生成はbyte単位で一致。結果hashは`768170e45a7c6d6f03e3b9449dd076e95e78837a57cbfebb621fb48f2c072ee8`。
- `analysis.json`と`research-notes.md`は`.local-research/radar-internet-clock/`内のみ。数値に裏づけられた記事の核候補と、次の観測テーマ5件を記録した。公開図・記事・サイト登録はまだ作成していない。
- 世界全体は同じUTC曜日・時刻の4週中央値からの残差で探索。採用した探索基準で候補は0件だが、異常・障害が存在しないことの証明や原因特定ではない。独立一次情報で背景原因を特定したわけではない。
- 平日は祝日を含む。国別の一次資料と地域差の確認範囲を`holiday-notes.md`へ記録した。全州・全自治体を網羅した休日分類ではない。

## 当初の実測手順と時間境界

候補期間は各国の現地日付で2026-09-21から2026-10-18まで。切出し条件は`2026-09-21 00:00 <= 現地時刻 < 2026-10-19 00:00`。

| 国 | IANAタイムゾーン | 現地開始のUTC | 現地終了境界のUTC |
| --- | --- | --- | --- |
| JP | Asia/Tokyo | 09-20 15:00Z | 10-18 15:00Z |
| IN | Asia/Kolkata | 09-20 18:30Z | 10-18 18:30Z |
| SG | Asia/Singapore | 09-20 16:00Z | 10-18 16:00Z |
| DE | Europe/Berlin | 09-20 22:00Z | 10-18 22:00Z |
| GB | Europe/London | 09-20 23:00Z | 10-18 23:00Z |

上表はNode.jsの`Intl.DateTimeFormat`で5か国とも現地の開始・終了00:00に一致することを検証済み。APIの集計区間の意味は未確認。実装時にもIANAデータで再計算し、夏時間を固定オフセットで代用しない。

1. `GET https://api.cloudflare.com/client/v4/radar/netflows/timeseries`へ、5系列を同一リクエストで指定する。各系列へ同じ`dateStart=2026-09-20T15:00:00Z`、`dateEnd=2026-10-18T23:00:00Z`、`product=ALL`、国コードと固有名を指定し、`aggInterval=1h`、`format=JSON`とする。この共通窓は28日+8時間であり、取得総点数と現地切出し後の672点/国を混同しない。
2. APIの`dateEnd`は公式参照でinclusive。応答の端の点を実測してから、現地終了をexclusiveとして切り出す。要求範囲と実返却範囲を両方記録する。
3. `Asia/Kolkata`ではUTCの毎正時が現地の毎時30分に対応する。**672点あるだけで現地の00〜23時の1時間区間が正しく測れたとはしない**。区間の開始・中央・終了の意味を確認し、必要なら15分粒度の実測を追加する。単純に分を切り捨てない。より細かい粒度が取得できない場合、区間のずれ・期間端の扱いを明示し、正確な現地時刻比較を装わず代替条件を合意する。
4. 拒否された場合はステータス、秘密値を除いたエラーコード、実際の期間・粒度を記録し、短い期間または複数期間を同一リクエストに入れる代替を実測する。別レスポンスの独立した尺度を絶対量として連結しない。429は無制限に再試行しない。
5. 世界全体は別リクエストの参照分析とし、国別と共通の尺度だと扱わない。

## ライセンスの判定と代替案

確認済み: Radar API・直接ダウンロードのデータは**CC BY-NC 4.0**。公式の埋込み可能／ダウンロード可能なグラフ・画像は**CC BY 4.0**。自作集計図を後者として扱わない。

今回の広告なし記事でも、サイト内の他ページには広告を挿入する構成がある。公開資料だけでは今回の具体的な利用が非営利条件を満たすと確定できていない。**違反と確定した判断でもない**。CCのFAQも判断が不明な場合は権利者への確認か商用利用可能な素材への変更を案内している。

- 第一案: 広告なしの独自分析記事についてCloudflareへ利用条件を確認し、許諾または適合根拠を記録してから公開する。API由来集計・データの公開GitHubへの格納も公開判断に含める。
- 第二案: 公式のCC BY 4.0埋込みグラフ中心へ変更する。ただし、自作の現地時刻ヒートマップ・平日休日集計を置き換えられる保証はなく、企画・受入条件の変更合意が必要。
- 条件確定までは実データとその派生集計を既存ignore対象の`.local-research/radar-internet-clock/`へ保存し、追跡対象や公開URLへ出さない。通常のソースコード・設計資料とデータのライセンスを分ける。

問い合わせ先はCloudflareが公式に案内する`radar@cloudflare.com`。本人の明示承認を受け、2026-10-23 23:30 JSTに接続済みGmailから送信しSENTを確認した。広告なし記事・他ページの広告・派生集計を公開GitHubへ置く可能性を説明し、利用条件の確認を求めた。認証情報・実データ・非公開Issue本文は送っていない。回答・許諾は未取得。

## 一次資料（2026-10-23確認）

- https://developers.cloudflare.com/radar/
- https://radar.cloudflare.com/about
- https://developers.cloudflare.com/radar/investigate/netflows/
- https://developers.cloudflare.com/api/resources/radar/subresources/netflows/methods/timeseries/
- https://developers.cloudflare.com/radar/get-started/making-comparisons/
- https://developers.cloudflare.com/radar/concepts/aggregation-intervals/
- https://developers.cloudflare.com/radar/concepts/normalization/
- https://developers.cloudflare.com/radar/get-started/first-request/
- https://developers.cloudflare.com/radar/get-started/embed/
- https://creativecommons.org/licenses/by-nc/4.0/
- https://creativecommons.org/faq/#does-my-use-violate-the-noncommercial-clause-of-the-licenses
