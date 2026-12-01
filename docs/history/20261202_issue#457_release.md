# Issue #457 公開記録（Wikipediaは何時に眠るのか？）

対象：[mission-control #457](https://github.com/kumakit/mission-control/issues/457)。分析・実装の詳細は`docs/task/issue-457/walkthrough.md`。2026-12-02、本人の「マージと本番デプロイをお願い」を受けて実施（Claude Code）。

## マージ

- [PR #57](https://github.com/kumakit/bearworks-portal/pull/57)（cross-spawn・terser・wsの脆弱性情報へのoverrides）を通常マージ：main `f57cd50`。
- [PR #56](https://github.com/kumakit/bearworks-portal/pull/56)（記事）を通常マージ：main `5ed7ce17ee473546ac456ef766d4804799ab252c`。
- CIで検証したPR #56のhead `5716778`のtreeと、公開mainのtreeはともに`f5c5b00528e9e04423558956deb60b2909120813`で一致。マージ前に`git merge-tree`で一致を確認した。ローカルmainはclean。

## 本番用成果物

- [Production Workers artifact run 46763391280](https://github.com/kumakit/bearworks-portal/actions/runs/46763391280) SUCCESS（main `5ed7ce1`、本番AdSense ID）。
- artifact `workers-production-5ed7ce17ee473546ac456ef766d4804799ab252c`（ID 15547479343）。ZIPのSHA-256 `c6222310034fa502ac30fd57a1b0d19ea47c05d06e33e0968a41ee47f2c7a679`はGitHubのdigestと一致。1666ファイルを展開。
- 成果物内で確認：記事ページに広告コードなし、記事に固定データのSHA-256あり、広告対象ページに本番ID、ダミーIDなし。
- Windowsでは再ビルドせず、成果物を`.open-next`に置いて`npx wrangler deploy --dry-run --env=""`（PASS）のあと`npx wrangler deploy --env="" --keep-vars --message "issue-457-wikipedia-clock-5ed7ce1"`で公開。

## 公開結果

- 記事：https://bearworks.uk/labs/wikipedia-clock
- 公開日時：**2026-12-02 07:51:08 JST / 2026-12-01 22:51:08 UTC**
- 新Version：`f9a72051-4ecc-4646-941e-bc37fbdc865f`（100%）
- 復旧先Version：`c6feffc0-f2aa-4c1d-9249-45ed77e4ad7c`（公開前100%、issue-456-hachioji-rent-15fea28）

## 公開後の検証（本番URL）

- PASS：トップ200・本番広告ID、記事200・広告なし・canonical・Article JSON-LD・固定データhash・主要文言、Labs一覧とsitemapへの掲載、about／ai-news／contact／privacy／weatherと404に広告なし、`/dashboard`・`/api/dashboard-data`の未認証302（Cloudflare Access）と`no-store`、ads.txtのpublisher行、robots.txt、既存記事（家賃）の配信と広告。
- 実ブラウザ（Edge、PC 1280px・スマホ390px）：ページ横幅はscrollWidthと一致、図20個の描画、平日／土日と言語版の切り替えが動作、JavaScriptエラー0件。Rechartsの初期寸法の警告が5件出るが、既存の家賃記事でも同種の警告（3件）が出ており、描画には影響しない。

## ロールバック

問題が出た場合は`npx wrangler rollback`で復旧先Version `c6feffc0-f2aa-4c1d-9249-45ed77e4ad7c`へ戻す（`docs/operations/deployment.md`の手順6）。
