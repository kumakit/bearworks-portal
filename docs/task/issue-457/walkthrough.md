# Wikipedia閲覧数の分析記事：作業記録

管理Issue：[mission-control #457](https://github.com/kumakit/mission-control/issues/457)（#408 Radar版からの方針変更）。作成：2026-12-02、Claude Code（N100）。

## 経緯と決定事項

- #408はCloudflare Radar API（CC BY-NC 4.0）を使う計画だったが、公開条件の問い合わせに返信がなく、本人がWikipediaの閲覧数（CC0）への切り替えを選んだ。Radar由来の図・数値は公開しない。Radarの分析データは本人PCの`.local-research/`に非公開で保持し、コードと資料はブランチ`codex/issue-408-n100-handoff`に残した。#408はnot plannedで閉じた。
- 本人の指示：Google AdSenseの承認前のため広告なしで公開する。新しいIssueを立てる。計画（言語版の選び方を含む）はそのまま進める。
- 公開経路：`app/(non-monetized)/labs/wikipedia-clock/`（AdSenseスクリプトを読み込まないroot layout）。`/labs`一覧は既存の広告ありgroupのまま。別root layout間の移動は全ページ読み込みになる（Next.js route groupsの仕様）。

## 公式資料で確認したこと

- Analytics APIのデータはCC0 1.0（access policy、api-spec）。User-Agentは必須。識別できるUser-Agentで200 req/分、同時3以下を推奨。今回の取得は8リクエストで、各1秒の間隔を空けた。
- `hourly`の`aggregate`が使える。時刻の始まり/終わりは公式に明記がないため、`projectviews-20260920-150000`（集計期間の終わりが名前）のデスクトップ`ja`=367,375とAPIの`2026092014`=367,375が一致することで、始まりの時刻と判断した。`end`は指定時刻を含む（681点）。
- 祝日：日本は内閣府、韓国は人事革新処の公休日・振替休日の規定と秋夕（旧暦8月15日＝2026-09-25）、インドは中央政府機関（チェンナイ）の2026年祝日一覧。韓国の2026年の公式告示そのものは見つけられず、規定からの適用である（報道とも一致）。

## 分析の結果（固定bundle `2026-12-02.r1`）

- 4言語版とも28日平均のピークは現地20〜21時台、最小は3〜4時台。
- 最小÷最大：de 8.9%、hi 13.5%、ja 18.1%、ko 25.8%。en 57.7%、全体 60.3%。
- 平日の一日ごとに確認：jaは平日16日すべてで12時台の山（+8.3〜+16.7）、土日・祝日は−1.0〜+3.1。koは平日16日すべてで12時台のくぼみ（−10.5〜−1.4）。deは朝7時台で平日20日すべてが土日8日すべてより高い。
- 外れ値候補：hiの10月2日（ガンディー生誕記念日）朝に+55〜96%、同日の上位記事1・2位はシャーストリー元首相とガンディー。jaの連休中の深夜（9/22・9/23の1〜3時台）+31〜40%。enの10月3日UTC11〜13時+27〜38%（約746万回増、上位記事では説明できず原因不明）。koは10月17日に1時間だけ−32.5%。deと全体合計は候補なし。

## 検証

| 項目 | 結果 |
| --- | --- |
| `npm run test:wikipedia-clock` | 10件PASS |
| `npm run validate:wikipedia-clock` | PASS（bundle再生成一致、記事の主張6群） |
| `npx tsc --noEmit` | PASS |
| `npm run lint` | エラー0、既存の警告3件（dashboard） |
| `next build`（ダミー広告ID） | PASS、`/labs/wikipedia-clock`は静的生成 |
| ローカルサーバーで`verify-wikipedia-clock-pages.mjs` | PASS（広告なし、canonical、JSON-LD、表、hash、一覧・sitemap） |
| ローカルサーバーで`verify-toukei-pages.mjs` | PASS（sitemap 63件、広告なしページ7件、404に広告なし） |
| PC表示（Edge 1280px）、スマホ表示（Pixel 7エミュレーション） | 目視確認。ページ全体の横はみ出しなし。ヒートマップと表はカード内で横スクロール |
| ブラウザのJavaScriptエラー | 未確認（コンソールを取得できる環境がなかった） |
| Linux CI（PR #56、run 46762179396） | PASS。テスト、bundle再生成（Linuxでも同じSHA-256）、build、Workers bundle、Workers previewで`verify-wikipedia-clock-pages.mjs`・`verify-toukei-pages.mjs`・広告なし確認 |

Windowsでは既存の`validate:hachioji-city-center`が改行差でhash不一致になり、`npm run build`の前段が失敗する。今回の変更とは無関係で、Linux CIでは発生しない。

## CIで見つかった別件

最初のCIは、新しく公開された脆弱性情報3件（cross-spawn、terser、ws。いずれもビルド用の間接依存）で`npm audit`の警告ゼロ要件に失敗した。記事とは別のPR #57で`overrides`により修正版へ固定し、`npm audit`は0件、CI PASS。PR #56にはその変更をmergeして全体のCIを通した。#57がmainに入れば、#56の差分から消える。

## 残り

PR・CI確認のあと、mainへのmergeと本番deployは本人の承認を得て行う。公開後に本番URLで表示、広告なし、JavaScriptエラーを確認し、#457に報告する。
