# Issue #408: N100へ移管するための整理

実施日: 2026-12-01 JST。依頼範囲はリポジトリ整理、作業ブランチのpush、引き継ぎプロンプトの作成。記事公開・main merge・デプロイ・メール送信は対象外。

## 既存作業の保持

着手時は`codex/archive-issue-420`、HEAD `c177f154b6569d1d176421bc24f989c88e1a7551`、clean。元の#408はローカル`codex/issue-408-radar-feasibility`の`fff1c83d0658d1745730d79eab06d8bc01a187bd`に残存していた。両ブランチ、他worktree、ignore済み証拠・認証設定は保持した。

originをfetchし、最新main `cdc951843038ba01cd7f110ce009b86fe27e131a`から`codex/issue-408-n100-handoff`を作成。#408の1コミットだけをcherry-pickし、`4f24fb6f497d3584f1ba26098d9b9b034466314c`として移した。package.jsonは自動マージで現在の内容とRadar用2コマンドを両立し、分析コードは元コミットから変更なし。

## 再開資料とデータ移送

`docs/task/issue-408/n100-handoff.md`へ、再開ブランチ・OS/dirty確認・資料・再集計・許諾確認・プロンプトを記載。古い計画の個別承認・通常デプロイを理由とする手動レビューについては、現行のユーザー指示とAGENTSを優先する旨を追記した。

実データをGitへ出さず、元PCのignore内に`issue-408-handoff-20261201.zip`を作成。選択した21ファイルとhash manifestを格納し、全22エントリのサイズ/hashを確認した。82,934 bytes、SHA-256 `983f6d169293d87f5a6c17172a163617243ee586ca5d1099e26e86ee1bfa33aa`。実際のAPIトークンとの一致検査を行い、env・メール送信記録・端末設定は含めなかった。ZIPのN100への非公開コピーは本人操作として残る。

## 確認

- 最新Issueと全コメントを取得: open / Pending、最終更新2026-10-23。今回Gmailの最新返信は未確認。未返信と断定せずN100の開始手順に含めた。
- Lunaは公開コードとGit refsだけを読み取り調査。非公開Issue、取得データ、認証情報は渡していない。
- Node v24.14.1で対象16テストPASS。
- 元の分析コードとのGit差分なし。保存済み入力による再集計は`analyzerSha256`以外が一致。自己hashはLF/CRLF等のファイルバイト表現差を含むため、元の分析ファイルを上書きせず差を記録した。
- サイトコード・依存・データを変更していないので、過去のlint結果を再利用し、サイト全体build・Workers検証は重ねていない。

push後はremoteのブランチ先端とlocal HEADの一致を確認し、引き継ぎ先はその先端を取得する。Issue全体は未完了でPendingを維持する。
