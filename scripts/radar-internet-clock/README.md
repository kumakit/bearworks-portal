# Radar通信活動の取得・分析

Node.js 22以上、外部依存追加なし。手動再実行専用。定期ジョブや本番APIは作らない。

APIと直接ダウンロードのデータは[CC BY-NC 4.0](https://radar.cloudflare.com/about)。今回の公開先について条件確認が残っているため、実データ・派生集計・研究ログは既存ignore対象の`.local-research/radar-internet-clock/`だけに保存する。公開許諾なしにGitへ追加しない。公式埋込み図のCC BY 4.0と自作集計のライセンスを混同しない。

## 取得

`fetch.mjs`はCloudflare公式のNetFlows endpointだけにGETし、リダイレクトを拒否する。トークンは`CLOUDFLARE_API_TOKEN`、または本人が指定したenvファイルからメモリへ読み込む。値を表示・保存しない。エラーや429を無制限に再試行しない。

```powershell
node scripts/radar-internet-clock/fetch.mjs scripts/radar-internet-clock/requests/part-a.json --env-file .local-research/radar-internet-clock.env
node scripts/radar-internet-clock/fetch.mjs scripts/radar-internet-clock/requests/part-b.json --env-file .local-research/radar-internet-clock.env
node scripts/radar-internet-clock/fetch.mjs scripts/radar-internet-clock/requests/india.json --env-file .local-research/radar-internet-clock.env
node scripts/radar-internet-clock/fetch.mjs scripts/radar-internet-clock/requests/world.json --env-file .local-research/radar-internet-clock.env
```

リクエストJSONは`id`、`aggInterval`（`1h`または`15m`）、`series`配列を持つ。系列ごとに`name`、`location`（世界全体は省略）、`product=ALL`、`dateStart`、`dateEnd`を指定する。配列順が国と名前の対応になる。環境変数やenvファイルをリクエストJSONへ書かない。

採用した取得条件は以下。APIの集計端はinclusiveのため、返却点と最終的な採用点は異なる。

| 取得 | 系列 | 粒度 | UTC要求範囲 |
| --- | --- | --- | --- |
| a | jp/JP, in/IN, sg/SG | 1h | 2026-09-20 15:00〜10-18 23:00 |
| b | de/DE, gb/GB | 1h | 同上 |
| india | in/IN | 15m | 同上 |
| world | world（locationなし） | 1h | 2026-09-21 00:00〜10-19 00:00 |

5か国×28日×1hの一括リクエストは実測でコスト上限により拒否されたため、国を分割する。**レスポンスをまたぐ元の値は比較しない**。インドの1h値は取得・整合性確認用であり、主集計は現地正時へ揃えられる15m値から作る。

取得すると時刻付き`*.raw.json`と`*.summary.json`を保存する。summaryには要求条件、取得時刻、HTTP結果、メタデータ、raw SHA-256が入る。成功時のraw以外をデータとして扱わない。

## 集計

ローカルの`input.json`に、対象期間、`comparison: "country-shapes-only"`、`allowIndependentScales: true`、ソースのファイル名・SHA-256・取得時刻・要求条件、国とソースの対応を記録する。期間は各国の現地日付で2026-09-21以上、2026-10-19未満。世界全体は同じ日付範囲のUTC。

国の対応: JP/Tokyo→a/60分、IN/Kolkata→india/15分、SG/Singapore→a/60分、DE/Berlin→b/60分、GB/London→b/60分。rawのhashと要求条件を照合してから使う。

```powershell
npm run test:radar-internet-clock
node scripts/radar-internet-clock/prepare-input.mjs
npm run analyze:radar-internet-clock
```

入力と出力を明示する場合:

```powershell
node scripts/radar-internet-clock/analysis.mjs .local-research/radar-internet-clock/input.json .local-research/radar-internet-clock/analysis.json
```

集計は同じ入力とコードで決定的に再生成する。結果には入力hash、コードhash、APIメタデータを含む。公開条件未確定の出力を`.local-research/`外へ書くことはCLIが拒否する。

`prepare-input.mjs`は4種類の取得ごとに最新の成功summaryを選び、rawのhashを再検査してmanifestを作る。既存のmanifestで再集計するだけならprepareを再実行しない。今回のCLIの採用契約は2026-09-21〜10-18の28日間専用。別期間へ変える場合は契約・受入条件を見直す。汎用の時刻処理は夏時間を扱うが、今回の672時間契約を時計変更を含む期間へそのまま適用しない。

- UTC→IANA現地時刻を変換する。開始を含み終了を除く。
- インドは現地各正時から始まる4つの15分値を平均して1時間値にする。UTC毎正時の値を現地毎正時として扱わない。実データでは15mの4点平均と元のUTC1h値が一定倍率で整合した。この実測は区間開始としての解釈を支持するが、公開API仕様の明文による保証とは区別する。
- 国ごとに**全期間の1時間値の最大値を100**として二次正規化する。全日・月〜金・土日で分母を変えない。24時間平均波形の最大値が100になる定義ではない。
- 各時間の平均、採用点数、平均波形のピークと谷（同率を含む）、変動幅（ピーク−谷、指数のポイント差）を計算する。
- 昼夜比は現地09:00〜18:00の9個の平均波形値の平均÷00:00〜06:00の6個の平均波形値の平均。分母0は未定義とする。
- 平日は月〜金で、祝日も含む。「土日」と「祝日を含む休日」を混同しない。祝日の影響は別の解釈上の制約として残す。
- 世界全体は独立に最大100。1時間前・24時間前の変化率と、同じUTC曜日/時刻の4週中央値に対する残差を探索する。候補のしきい値は`max(15ポイント, 6×1.4826×MAD)`。有意差検定や原因特定ではない。候補がなくても異常不存在とはしない。

## 検証

synthetic fixtureはテスト内だけに置く。テストはUTC/曜日、30分/45分時差、夏時間の23/25時間日、終了端、重複・欠測・0、メタデータ、異なる尺度への明示同意、共通の分母、同率ピーク、401/422/429、トークン反射と想定外系列を検査する。

実データの採用契約は672時間×5か国、28日、月〜金20日・土日8日、各曜日4回。インドの入力は2688個の15分値。hash不一致や不正値、間隔抜け、系列名/国の不一致で停止する。世界全体も672時間。コードは夏時間を固定オフセットで扱わない。

現時点ではサイトのページ、広告設定、公開bundleを変更しない。記事実装後に既存lint/build/Workers previewと表示確認を加える。
