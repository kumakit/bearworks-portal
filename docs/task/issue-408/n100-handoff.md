# N100での再開

更新: 2026-12-01 JST。対象は`kumakit/bearworks-portal`の管理Issue [mission-control #408](https://github.com/kumakit/mission-control/issues/408)。この文書には非公開Issue本文、取得データ、メールの受信内容、認証値を含めない。

## コードの所在

- 再開ブランチ: `codex/issue-408-n100-handoff`
- 整理の基準main: `cdc951843038ba01cd7f110ce009b86fe27e131a`（2026-12-01にfetchして確認）
- 元の分析コミット: `fff1c83d0658d1745730d79eab06d8bc01a187bd`
- その変更だけを最新mainへ移したコミット: `4f24fb6f497d3584f1ba26098d9b9b034466314c`
- 元ブランチ`codex/issue-408-radar-feasibility`、別件の`codex/archive-issue-420`、既存worktreeは保持した。古いブランチ全体をmergeしていない。

分析コードは元コミットとGit差分なし。package.jsonは現在のmainを維持し、Radar用コマンド2件だけを追加した。Node.js 22以上、分析自体は組み込み機能だけを使う。移管確認だけのために`npm ci`やサイト全体のbuildを実行する必要はない。

## 現状と次の判断

2026-12-01に最新Issue本文・全コメントを取得し、open / Status: Pending、最終更新2026-10-23を確認した。取得・ローカル分析は済み、記事・公開データ・本番反映は未実施。

公開条件の問い合わせは2026-10-23に本人承認後Gmailから送信済み。**今回の移管作業では最新のGmail返信は読んでいない**。未返信と決めつけず、N100で接続済みGmailの対象スレッドまたは本人の返答を確認する。

検索に使う情報: 宛先`radar@cloudflare.com`、件名`Clarification of Radar API noncommercial use for an ad-free analysis article`、送信日2026-10-23。許諾内容やメール本文を公開repoへ転記しない。新しい問い合わせ・督促の送信は今回のpush/移管依頼に含まれない。

公開条件が確認できない間は、実データ・派生集計・記事の公開を止める。データを除くコード・技術資料のpushと、本人のPC間の非公開移管は記事公開の許諾とは別。許諾に応じた企画変更は最新Issueと本人の判断を正本にする。

## Gitに含まれない移管データ

Gitだけでは元の分析データは移らない。次のZIPを本人がN100へコピーする。

- ファイル: `issue-408-handoff-20261201.zip`
- 作成元: 元PCのPortal内`.local-research/issue-408-handoff-20261201.zip`
- サイズ: 82,934 bytes
- SHA-256: `983f6d169293d87f5a6c17172a163617243ee586ca5d1099e26e86ee1bfa33aa`
- 内容: 保存済みデータ・取得記録・input.json・analysis.json・研究ログ・品質/再現性記録等21ファイルと、各ファイルのサイズ/hashを持つ`transfer-manifest.json`
- 含めないもの: APIトークン、envファイル、メール送信記録、Cookie、端末設定、`.codex`等

ZIPもデータもpublic GitHub、PR添付、公開クラウドへ置かない。元データは元PCにも残してあり、整理のための削除はしていない。コピー先は本人管理の非公開領域を使う。

## N100側の開始手順

1. OS、実際のrepo絶対パス、AGENTS、Git root/branch/HEAD、dirty状態を確認する。dirtyなら内容を保持し、reset/clean/強制checkoutしない。
2. originをfetchし、`codex/issue-408-n100-handoff`を取得する。既存ローカルブランチがあればremoteとの差を確認し、既存作業を上書きしない。未取得の古い`fff1c83`だけを前提にせず、上の移植コミットは再開ブランチの履歴で確認できる。
3. Node.jsが22以上であることを確認する。
4. 本人がコピーしたZIPのSHA-256を上記と照合する。ZIPがなければデータ移送だけを依頼し、当時のデータを取得し直したことにしない。
5. 展開先はPortalの`.local-research/`。ZIP内の`radar-internet-clock/`をそのまま配置する。既存の同名データがあるときは上書きせず、まずhashを比較する。`transfer-manifest.json`の21ファイルすべてのサイズ/hashを確認し、Gitのignoreも確認する。
6. `input.json`と`analysis.json`を保存したまま、別名で一度再集計する。既存manifestを利用し、`prepare-input.mjs`で入力を選び直したりAPIで再取得したりしない。

```powershell
node scripts/radar-internet-clock/analysis.mjs .local-research/radar-internet-clock/input.json .local-research/radar-internet-clock/analysis.n100.json
```

`analysis.json`が当時の集計、`analysis.n100.json`が再開端末での集計。今回の移管前確認では、**集計結果・入力hash・品質・全メタデータは一致**し、`analyzerSha256`だけが異なった。ソースのGit差分はなく、LF/CRLF等のファイルバイト表現を含む自己hashの差。`analyzerSha256`以外の差は許容せず、差があれば調査する。

分析コードのGit blobは`ea990bdf3e92dcc7c10eae317e3db628fdc9340a`。別端末でもコードがこの内容であることを確認してから、自己hash差と計算結果差を区別する。

```powershell
git rev-parse HEAD:scripts/radar-internet-clock/analysis.mjs
git check-ignore .local-research/radar-internet-clock/analysis.json
```

7. `research-notes.md`、`feasibility.md`、`holiday-notes.md`、`implementation_plan.md`、`task.md`を読む。元の研究ログを捨てて結論を先に決めない。
8. 最新Issueと許諾回答を確認し、次の計画を更新する。公開条件が未確定なら、その条件確認まで進めてPendingを維持する。

保存済みデータでの再集計にはトークン不要。新規取得が必要になったときだけN100で最小権限の認証を本人設定し、値をチャット/Gitへ出さない。元PCのenvは今回移管しない。

## 引き継ぐ分析上の制約

- 期間は各国現地日付2026-09-21〜10-18の28日。世界全体は同じ日付のUTC。
- 5か国一括の4週間は当時query costで拒否され、本人は期間を保つ分割取得・形状比較を選択した。別レスポンスの元の正規化値で国間の量を比較しない。
- 国別の全期間1時間値の最大を100とし、平日と土日も同じ分母。インドは15分値4点で現地正時の1時間値を作る。
- 各国672時間、28日、月〜金20日・土日8日、各曜日4回。平日は祝日を含み、州・地方休日を網羅した就業日分類ではない。
- 世界全体の探索で候補0でも、異常・障害不存在や原因を証明したことにしない。睡眠時間・人数・人口・仕事の割合を直接測っていない。

## 検証済み範囲と承認

2026-12-01、Node v24.14.1で対象16テストPASS。元のコードに変更がないことと、保存済み実データの再集計一致（自己hash以外）を確認した。移管資料の変更だけで全体lint/build/Workers previewを繰り返さない。N100では移送データと実行環境の確認を優先し、具体的な問題やコード変更があるときに対象テストを追加する。

今回の依頼は整理・push・引き継ぎ。mainへのmerge、デプロイ、Cloudflare設定変更、メール再送は行っていない。記事向け計画は最新AGENTSの個人サイト規則に従って更新し、本人が承認した範囲は実装から公開確認まで操作ごとに再承認を求めず進める。通常公開だけを理由に外部レビューを必須化しない。古い計画中の承認・手動レビュー記述より、現在のユーザー指示とAGENTSを優先する。

## N100での移管検証結果（2026-12-01）

実施: Claude Code（Opus 5.5）。Windows 11（NT 10.0.26300）、Node v22.17.0、Portal `C:\Users\kumat\dev\bearworks-portal`。

- 開始時のGitは`main`でclean。既存ローカルブランチはなく、`origin/codex/issue-408-n100-handoff`から追跡ブランチを作成。HEAD `6fb658c`。
- ZIP（本人の非公開ドライブからコピー）のSHA-256は上記と一致。
- 復元前に`.local-research/`は存在せず、上書きは発生していない。展開後、`transfer-manifest.json`の21ファイルすべてでサイズとhashが一致。manifestは`.local-research/transfer-manifest-issue-408-20261201.json`として保存。`git check-ignore`で対象外を確認し、`git status`にも出ない。
- `analysis.mjs`のGit blobは`ea990bd…`で一致。作業ツリーはCRLFで展開されるため、ファイルバイトのhashは移管前確認と同じ`838dd37…`になる。LFのblobのhashは元の`4a263b1…`と一致。
- `analysis.json`を保持したまま`analysis.n100.json`へ再集計。全フィールドを比較し、差は`analyzerSha256`だけ（上記の改行差）。品質・入力hash・メタデータ・集計値は一致。記録は`.local-research/radar-internet-clock/n100-reproduction-20261201.json`。
- `npm run test:radar-internet-clock`は16件PASS。
- APIの再取得、入力の再選択、トークンの設定は行っていない。

Gmail返信: このセッションにはGmail connectorが接続されておらず、**返信は未確認**。本人に返信の有無と要旨を確認してもらう必要がある。追加メールは送っていない。

## N100のCodexへ渡すプロンプト

```text
mission-controlのIssue #408をN100で引き継いでください。

対象repoはkumakit/bearworks-portal、再開ブランチはcodex/issue-408-n100-handoffです。
まずOS・workspace・最新AGENTS・Git root/branch/HEAD/dirtyを確認し、既存変更を保持してoriginからこのブランチを取得してください。
docs/task/issue-408/n100-handoff.mdを読み、記載の手順で引き継ぎを検証してください。

Gitに実データはありません。私が別途コピーしたissue-408-handoff-20261201.zipを探し、文書のSHA-256を照合してから、上書きを避けて.local-research/へ復元してください。なければ私にコピー先だけ確認してください。トークンの実値やenvのアップロードは求めないでください。
当時のinput.json/analysis.jsonを保持し、別名で一度再集計して内容を照合してください。コード自己hashの改行差と計算結果差を区別し、入力や期間を勝手に変更・再取得しないでください。

最新のIssue本文・全コメントと、接続済みGmailにある2026-10-23のCloudflare公開条件問い合わせへの返信を読み取り確認してください。件名と宛先は引き継ぎ文書にあります。返信や非公開Issue本文を公開repo・外部モデルへ渡さず、追加メールは送らないでください。

取得・分析済みの成果、本人合意済みの28日間/分割取得/形状比較を再利用してください。公開許諾が確認できれば、その条件と現在のPortal設計に合わせて記事化・公開までの短い計画を更新して提示してください。未確定なら必要な条件確認と、実データを公開しない準備を進め、停止要因を明確にしてください。
計画承認後はその範囲の実装、commit、push、PR、merge、deploy、主要ページの公開確認まで継続してください。通常の個人サイト公開だけを理由に外部レビューや操作ごとの再確認を増やさず、検証は変更に必要な最小限と必須CIに絞ってください。
定期収集基盤は作らず、秘密情報・原データ・許諾未確認の派生データを公開せず、未達のIssueを完了扱いにしないでください。
```
