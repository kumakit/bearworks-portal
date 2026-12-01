# Wikipedia clock（/labs/wikipedia-clock）の取得・集計

管理Issue：mission-control #457。Wikimedia Analytics APIの1時間ごとの閲覧数（CC0 1.0）から、言語版ごとの24時間の形を比べる記事のデータを作る。定期実行はしない。

## 固定した条件（`config.mjs`）

- 期間：各言語版の現地日付で2026-09-21〜2026-10-18（28日、各曜日4回）。
- 取得窓：UTC `2026092015`〜`2026101823`（両端を含む681時間）。全系列で共通。
- 系列：`ja`(Asia/Tokyo)、`ko`(Asia/Seoul)、`de`(Europe/Berlin)、`hi`(Asia/Kolkata) を現地時刻で、`en`・`all-projects` をUTCで集計。
- 条件：`pageviews/aggregate/{project}/all-access/user/hourly`。
- 祝日：平日に重なった全国の祝日を`config.mjs`に出典つきで記載し、平日・土日の両方から外す。

条件を変えるときは`version`を上げ、新しいbundleとして作り直す。

## 時刻の扱い

- APIの`YYYYMMDDHH`は、UTCのその時刻から始まる1時間（公開ファイル`projectviews-*`のファイル名は集計期間の終わりを示し、デスクトップ閲覧数が1時間ずれて一致することで確認）。
- 各1時間を、始まりの時点の現地日付・現地時刻に割り当てる。Asia/Kolkataは30分ずれた区間（hh:30〜）として扱い、正時へ丸めない。
- 欠けた時間・重複・順序違いはエラー。0は0として残す。夏時間の日は23・25区間をそのまま扱う（今回の期間には切り替えなし）。

## 指数と指標

- 指数＝その時間帯の平均閲覧数÷その系列の28日平均の曲線の最大値×100。平日・土日・祝日の曲線も同じ分母。
- `troughToPeakPercent`＝曲線の最小÷最大×100。`quietHours`＝曲線の最大の半分を下回る時間帯。`riseHour`＝最小の後に初めて半分に達する時間帯。
- 外れ値候補：同じ曜日・時刻の4回の中央値からの乖離率が、全体の中央値から「25ポイント」と「6×1.4826×MAD」の大きい方を超えたもの。探索用で、検定ではない。

## コマンド

```powershell
# テスト（ダミーデータ）
npm run test:wikipedia-clock
# 固定データからbundleを再生成できること＋記事の主張がデータと一致すること
npm run validate:wikipedia-clock
# bundleとlockを書き直す（条件やコードを変えたとき）
node scripts/wikipedia-clock/generate-bundle.mjs
# 取得し直す（既存ファイルは上書きしない。新しい版で使う場合のみ）
node scripts/wikipedia-clock/fetch.mjs
node scripts/wikipedia-clock/fetch-evidence.mjs
# 公開ページの確認（ローカルサーバーまたはWorkers preview）
node scripts/verify-wikipedia-clock-pages.mjs http://127.0.0.1:8788
```

User-Agentは`wikipedia-clock-analysis/1.0 (one-off research script) node/…`。連絡先を含めたい場合は、実行者が環境変数`WIKIMEDIA_UA_CONTACT`を設定する（リポジトリには書かない）。

## ファイル

- `data/wikipedia-clock/source/`：6系列のAPI応答（取得したバイト列のまま）と`source-manifest.json`（URL・取得日時・bytes・SHA-256）。
- `data/wikipedia-clock/evidence/`：外れ値の根拠に使った日別上位記事の応答と`evidence-manifest.json`。
- `app/(non-monetized)/labs/wikipedia-clock/data/`：記事が読む集計bundleとlock。`.gitattributes`で改行を固定している。
