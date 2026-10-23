# Radar APIトークンの本人設定

目的: APIへ読み取り専用でアクセスし、実際に取得できる期間・粒度を確認する。トークン値をチャットへ送らない。

1. [Cloudflareの公式手順](https://developers.cloudflare.com/radar/get-started/first-request/)からAPI Tokens画面へ進み、Custom Tokenを作成する。Permissionsは **Account → Radar → Read**。Zone Analytics、Workers編集、DNS編集などは追加しない。必要なリソース範囲に限定し、検証に足りる短い有効期限を選ぶ。
2. 次のローカルファイルを本人のエディタで作り、下の形式で保存する。右辺の説明部分を発行された実値へ置き換える。ファイルは既存の`.local-research/`除外ルールの対象。

   保存先: `$HOME/dev/bearworks-portal/.local-research/radar-internet-clock.env`

   ```dotenv
   CLOUDFLARE_API_TOKEN=発行したトークンを本人のエディタで設定
   ```

3. チャットには **「設定済み。保存先は上記のファイル」** とだけ返す。別の場所へ保存した場合は絶対パスだけ伝える。スクリーンショットや値は不要。

正常時: Codexが指定ファイルのトークンをメモリへ読み込み、RadarのGETだけを実行してHTTP成功と応答メタデータを記録する。トークンをログ・取得データ・Gitへ保存しない。403なら権限や認証の不足として扱い、広い権限を自動追加しない。

これは認証済みの実測を可能にする手順。記事やAPI由来データの公開許諾が得られたことにはならない。公開条件は別途確認する。
