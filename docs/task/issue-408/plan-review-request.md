# 通信分析記事: 手動計画レビュー用資料

状態: 認証済み取得・ローカル分析は実施済み。**外部の計画レビューは未依頼・未実施。公開条件の問い合わせは本人承認後、2026-10-23 23:30 JSTにGmailから送信済み、回答待ち**。

## レビュー対象

`implementation_plan.md`と`feasibility.md`のうち、公開Portalの構成と公開一次資料だけを渡す。非公開Issue本文・コメント、秘密設定、rawレスポンス、端末内の非公開情報は渡さない。対象コードの基準HEADは`baa0547fbbc2fbac0d4c74417390ab718e2f052a`。

手動計画レビューを用意した理由は、本番公開と未確定の利用条件を含むため。SonnetまたはGemini Proへのレビュー起動は人が行う。実測結果を記録してから、少なくとも以下を確認する。

- 期間・粒度・メタデータの実測から、記事で主張できる範囲が妥当か。
- 同一リクエストの共通正規化と、形状比較の二次正規化を区別できているか。
- インドの半時間差、曜日境界、欠測、夏時間の扱いに見落としがないか。
- 公開経路・広告・API由来の派生データ・公開GitHubへの格納の利用条件が確認できているか。
- 再現性、表示検証、本番承認とロールバックが具体的か。

## Cloudflareへ送信した問い合わせ文

公式案内先: `radar@cloudflare.com`。本人の明示承認を受け、以下と同じ内容を接続済みGmailから送信し、SENTラベルを確認した。実データ・認証情報・非公開Issue本文の添付や引用なし。受信先での開封や利用許諾を確認したものではない。

Subject: Clarification of Radar API noncommercial use for an ad-free analysis article

Hello Cloudflare Radar team,

I would like to publish an educational article at https://bearworks.uk/labs/internet-clock comparing daily Internet traffic patterns using the Radar NetFlows API. The article would contain derived charts and limited aggregate data, with attribution to Cloudflare Radar, a link to CC BY-NC 4.0, and an explanation of the transformations.

The analysis covers September 21 through October 18, 2026 in the local dates of Japan, India, Singapore, Germany, and the United Kingdom, with a separate global reference series in UTC. It uses normalized traffic shapes rather than comparing absolute country traffic volumes. The data and derived aggregates are currently stored locally and have not been published.

The article itself would not load advertising scripts or display ads. Other pages on the same domain may display Google AdSense, and the site also links to the author's other projects. The website source is maintained in a public GitHub repository.

Could you clarify whether this particular use is permitted under your noncommercial terms, or provide permission if needed? Please also clarify whether the limited derived aggregate data may be included in the public source repository, with the applicable attribution and license notice.

If this use is not permitted, I may instead use your official embeddable charts under CC BY 4.0, without treating API-derived charts or data as CC BY 4.0.

Thank you.
