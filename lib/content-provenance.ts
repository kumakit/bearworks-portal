export interface ProvenanceLink {
  title: string;
  url: string;
  description: string;
}

export type RevisionKind = "初版" | "更新" | "訂正";

export interface ContentRevision {
  date: string;
  kind: RevisionKind;
  summary: string;
}

export interface ContentProvenance {
  writtenBy: string;
  checkedBy: string;
  finalReviewedBy: string;
  aiUsage: string;
  humanReview: string;
  evidenceLinks: ProvenanceLink[];
  revisions: ContentRevision[];
}

export const toukeiGuideProvenance: ContentProvenance = {
  writtenBy: "kuma / bearworks.uk",
  checkedBy: "初版：kuma / bearworks.uk。2026-10-03改訂：Codex（統計的な説明・数値例・参照資料を点検）、Luna（読み取り専用の一次監査）",
  finalReviewedBy: "kuma / bearworks.uk（2026-10-03に改訂内容を確認し、公開原稿として承認）",
  aiUsage:
    "初版の構成案や実装補助にAIを使用しました。2026-10-03改訂の監査と文章修正にAI（Codex、Luna）を使用しました。",
  humanReview:
    "初版は運営者が公開を判断しました。2026-10-03に運営者が8ガイドの改訂内容を確認し、公開原稿として承認しました。専門家による第三者査読ではありません。",
  evidenceLinks: [
    {
      title: "学習ガイドの実装コード",
      url: "https://github.com/kumakit/bearworks-portal/tree/main/app/%28monetized%29/toukei/guides",
      description: "一覧、本文データ、静的ページ生成の実装を確認できます。",
    },
    {
      title: "8ガイドの公開commit",
      url: "https://github.com/kumakit/bearworks-portal/commit/27c034d",
      description: "ガイド本文、静的生成、sitemapを追加した公開差分です。",
    },
    {
      title: "Phase 3-2 検証記録",
      url: "https://github.com/kumakit/bearworks-portal/blob/main/docs/history/20260818_issue%23344_phase3-2_walkthrough.md",
      description: "13件の詳細route、build、Workers bundle、公開証跡を再確認した記録です。",
    },
    {
      title: "編集・作問方針",
      url: "/toukei/methodology",
      description: "参照情報、確認工程、訂正方針を説明しています。",
    },
  ],
  revisions: [
    {
      date: "2026-07-11",
      kind: "初版",
      summary: "8本の統計学習ガイドを公開し、数値例と参照情報を確認しました。",
    },
    {
      date: "2026-10-03",
      kind: "訂正",
      summary: "8本の説明を点検し、p値・信頼区間・検定の前提・標本抽出・多重比較などの表現を訂正。運営者が公開原稿として確認しました。",
    },
  ],
};

export const toukeiProblemProvenance: ContentProvenance = {
  writtenBy: "kuma / bearworks.uk",
  checkedBy: "kuma / bearworks.uk（数式、途中計算、最終結論を再計算）",
  finalReviewedBy: "kuma / bearworks.uk",
  aiUsage:
    "問題構成の整理、実装補助、文章表現の点検、レビュー補助にAIを使用しました。AIの出力をそのまま正解や解説として公開していません。",
  humanReview:
    "運営者が題材、条件、数値、誤答例を決め、途中計算と最終結論を再計算したうえで公開可否を判断しました。専門家による第三者査読ではありません。",
  evidenceLinks: [
    {
      title: "オリジナル例題の実装コード",
      url: "https://github.com/kumakit/bearworks-portal/tree/main/app/%28monetized%29/toukei/problems",
      description: "問題データ、途中計算、静的ページ生成の実装を確認できます。",
    },
    {
      title: "5例題の公開commit",
      url: "https://github.com/kumakit/bearworks-portal/commit/012417c",
      description: "例題本文、途中計算、静的生成、相互リンクを追加した公開差分です。",
    },
    {
      title: "Phase 3-2 検証記録",
      url: "https://github.com/kumakit/bearworks-portal/blob/main/docs/history/20260818_issue%23344_phase3-2_walkthrough.md",
      description: "13件の詳細route、build、Workers bundle、公開証跡を再確認した記録です。",
    },
    {
      title: "編集・作問方針",
      url: "/toukei/methodology",
      description: "参照情報、作問、計算確認、訂正方針を説明しています。",
    },
  ],
  revisions: [
    {
      date: "2026-07-12",
      kind: "初版",
      summary: "5本のオリジナル例題を公開し、途中計算と最終結論を再確認しました。",
    },
  ],
};

export const toukeiProblemBatch1Provenance: ContentProvenance = {
  writtenBy: "kuma / bearworks.uk（問題設計）",
  checkedBy: "Gemini（原稿の独立計算・教育内容レビュー）、Codex（修正・独立検算・実装確認）、Luna（品質監査）",
  finalReviewedBy: "kuma / bearworks.uk（2026-09-04に公開内容を承認）",
  aiUsage:
    "第1バッチ（問6〜10）は2026-09-04に原稿とGeminiによる独立検算・教育内容レビュー結果を受領しました。Codexが誤答説明、前提条件、結論の解釈を修正し、Pythonで独立検算しました。Lunaが内容とリンクを監査しました。修正後の原稿をGeminiが再レビューしたという意味ではありません。",
  humanReview:
    "運営者が問題設計と実装方針を確認し、検算・品質点検・Linuxでの配信検証の結果を踏まえて、2026-09-04に公開内容を承認しました。専門家による第三者査読ではありません。",
  evidenceLinks: [
    {
      title: "統計検定2級の公式出題範囲",
      url: "https://www.toukei-kentei.jp/grade/grade2/",
      description: "分野の対応を確認する参照資料です。公式問題の転載ではありません。",
    },
    {
      title: "編集・作問方針",
      url: "/toukei/methodology",
      description: "オリジナル例題の作成・確認・訂正方針です。",
    },
  ],
  revisions: [
    {
      date: "2026-09-04",
      kind: "初版",
      summary: "第1バッチ5問の原稿とGeminiレビューをもとに、Codexが修正・独立検算・実装を実施し、運営者が公開内容を承認しました。",
    },
  ],
};

export const toukeiProblemBatch2Provenance: ContentProvenance = {
  writtenBy: "kuma / bearworks.uk（問題設計）",
  checkedBy: "Gemini（受領原稿の検算・教育内容レビュー）、Codex（修正・独立検算・実装確認）、Luna（品質監査）",
  finalReviewedBy: "kuma / bearworks.uk（2026-09-04に公開内容を承認）",
  aiUsage:
    "第2バッチ（問11〜15）は2026-09-04に、GeminiによるPython/uvでの独立検算・教育内容レビュー済みとの説明を添えて原稿を受領しました。Codexが近似値の扱い、前提条件、結論の解釈を修正し、Pythonで独立検算しました。Lunaが内容を監査しました。修正後の原稿をGeminiが再レビューしたという意味ではありません。",
  humanReview:
    "運営者が題材と実装方針を指定し、修正内容・独立検算・品質点検・Linuxでの配信検証の結果を踏まえて、2026-09-04に公開内容を承認しました。専門家による第三者査読ではありません。",
  evidenceLinks: [
    {
      title: "統計検定2級の公式出題範囲",
      url: "https://www.toukei-kentei.jp/grade/grade2/",
      description: "分野の対応を確認する参照資料です。公式問題の転載ではありません。",
    },
    {
      title: "編集・作問方針",
      url: "/toukei/methodology",
      description: "オリジナル例題の作成・確認・訂正方針です。",
    },
  ],
  revisions: [{
    date: "2026-09-04",
    kind: "初版",
    summary: "第2バッチ5問の受領原稿をCodexが修正・独立検算・実装し、運営者が公開内容を承認しました。",
  }],
};

export const toukeiProblemBatch3Provenance: ContentProvenance = {
  writtenBy: "kuma / bearworks.uk（問題設計）",
  checkedBy: "Codex（原稿修正・独立検算・実装確認）、Luna（既存規約監査）",
  finalReviewedBy: "kuma / bearworks.uk",
  aiUsage:
    "第3バッチ（問16〜20）は2026-09-05に実装用原稿を受領しました。Codexが数式、前提条件、結論、誤答説明を点検・修正し、PythonとSciPyで独立検算しました。Lunaが既存問題・制作情報・ページ検証との整合性を読み取り専用で監査しました。",
  humanReview:
    "運営者が題材と実装方針を指定し、最終公開内容を承認しました。専門家による第三者査読ではありません。",
  evidenceLinks: [
    {
      title: "統計検定2級の公式出題範囲",
      url: "https://www.toukei-kentei.jp/grade/grade2/",
      description: "分野の対応を確認する参照資料です。公式問題の転載ではありません。",
    },
    {
      title: "編集・作問方針",
      url: "/toukei/methodology",
      description: "オリジナル例題の作成・確認・訂正方針です。",
    },
  ],
  revisions: [{
    date: "2026-09-05",
    kind: "初版",
    summary: "第3バッチ5問の受領原稿をCodexが修正・独立検算・実装し、運営者が公開内容を承認しました。",
  }],
};

export const toukeiProblemBatch4Provenance: ContentProvenance = {
  writtenBy: "kuma / bearworks.uk（問題設計・テーマ指定）",
  checkedBy: "Antigravity（問題作成・独立検算・実装確認）、Codex（学術レビュー・実装監査）",
  finalReviewedBy: "kuma / bearworks.uk",
  aiUsage:
    "第4バッチ（問21〜25）は公式参考書・問題集の未出題重要論点（物価指数、チェビシェフの不等式、幾何分布、過誤と検出力、フィッシャーの3原則）に基づき、Antigravityが問題・与件・解説・誤答分析を独自に設計・作成し、PythonとSciPyで独立検算しました。Codexが統計学・表記・出典の整合性を読み取り専用で監査・レビューし、指摘事項の反映を確認しました。",
  humanReview:
    "運営者が公式テキスト・問題集に基づく未出題5問の構成案を確認し、独立検算・Codexレビュー指摘反映・Linux配信検証の結果を踏まえて、最終公開内容を承認しました。専門家による第三者査読ではありません。",
  evidenceLinks: [
    {
      title: "統計検定2級の公式出題範囲",
      url: "https://www.toukei-kentei.jp/grade/grade2/",
      description: "分野の対応を確認する参照資料です。公式問題の転載ではありません。",
    },
    {
      title: "編集・作問方針",
      url: "/toukei/methodology",
      description: "オリジナル例題の作成・確認・訂正方針です。",
    },
  ],
  revisions: [{
    date: "2026-09-05",
    kind: "初版",
    summary: "第4バッチ5問をAntigravityが独自設計・実装・SciPy検算し、Codexレビュー指摘（出典URL・解説厳密化）を反映して運営者が公開内容を承認しました。",
  }],
};

export const toukeiProblemBatch5Provenance: ContentProvenance = {
  writtenBy: "kuma / bearworks.uk（問題設計・テーマ指定）",
  checkedBy: "Antigravity（問題作成・独立検算・実装確認）、Codex（学術レビュー・実装監査【合格】）",
  finalReviewedBy: "kuma / bearworks.uk",
  aiUsage:
    "第5バッチ（問26〜30）は公式参考書・問題集の未出題重要論点（2つの母比率の差の検定、指数分布、時系列分析、二元配置分散分析、重回帰診断とダミー変数）に基づき、Antigravityが問題・与件・解説・誤答分析を独自に設計・作成し、PythonとSciPyで独立検算しました。Codexが統計学・表記・出典の整合性を読み取り専用で監査・レビューし、指摘事項の反映を確認しました。",
  humanReview:
    "運営者が公式テキスト・問題集に基づく未出題5問の構成案を承認し、独立検算・Codexレビュー【合格】・Linux CI合格を踏まえて、最終公開内容を承認しました。専門家による第三者査読ではありません。",
  evidenceLinks: [
    {
      title: "統計検定2級の公式出題範囲",
      url: "https://www.toukei-kentei.jp/grade/grade2/",
      description: "分野の対応を確認する参照資料です。公式問題の転載ではありません。",
    },
    {
      title: "編集・作問方針",
      url: "/toukei/methodology",
      description: "オリジナル例題の作成・確認・訂正方針です。",
    },
  ],
  revisions: [{
    date: "2026-09-05",
    kind: "初版",
    summary: "第5バッチ5問をAntigravityが独自設計・実装・SciPy検算し、Codex監査レビュー【合格】を経て運営者が公開内容を承認しました。",
  }],
};

export const hachiojiClimateProvenance: ContentProvenance = {
  writtenBy: "kuma / bearworks.uk",
  checkedBy: "既存分析：kuma / bearworks.uk（公式画面との照合、独立計算、品質判定）。2026-09-16改訂：Codex（図表・数値例・実装の確認）。2026-10-03：固定データとの代表値・設問を再照合",
  finalReviewedBy: "kuma / bearworks.uk（2026-10-03に2026-09-16改訂稿を確認し、公開原稿として承認）",
  aiUsage:
    "仮説と分析手順の整理、実装補助、文章の推敲、レビュー補助にAIを使用しました。2026-09-16改訂案では、Codexが既存の固定データを用いて構成・図表・確認問題を作成し、導入イラストをAIで生成しました。イラストは観測の証拠ではありません。",
  humanReview:
    "既存分析では、運営者が気象庁データを取得し、公式画面との照合、独立計算、品質判断、公開内容の最終確認を行いました。2026-09-16改訂稿の文章・図表・確認問題は、2026-10-03に運営者が公開原稿として承認しました。2026-09-16時点で承認されていたかは未確認です。専門家による第三者査読ではありません。",
  evidenceLinks: [
    {
      title: "固定した公開データ",
      url: "https://github.com/kumakit/bearworks-portal/blob/main/app/%28monetized%29/labs/hachioji-climate/data/hachioji-climate-2026-08-11.r1.json",
      description: "記事が使用するversion固定済みのpublication bundleです。",
    },
    {
      title: "bundle検証コード",
      url: "https://github.com/kumakit/bearworks-portal/blob/main/scripts/validate-hachioji-climate-bundle.mjs",
      description: "byte size、SHA-256、schema、仮説、表示集計をfail-closedで検証します。",
    },
    {
      title: "Linux clean-checkout CI",
      url: "https://github.com/kumakit/bearworks-portal/actions/runs/31603872907",
      description: "初版のbundle検証、Next.js、OpenNext、route境界を確認したActions runです。2026-09-16改訂案のCI結果ではありません。",
    },
    {
      title: "Portal公開・検証walkthrough",
      url: "https://github.com/kumakit/bearworks-portal/blob/main/docs/history/20260812_issue%23372_portal_walkthrough.md",
      description: "固定snapshot、検算、CI、desktop/mobile、公開確認の記録です。",
    },
  ],
  revisions: [
    {
      date: "2026-08-12",
      kind: "初版",
      summary: "固定bundleを使用した八王子気候分析記事を公開しました。",
    },
    {
      date: "2026-09-13",
      kind: "更新",
      summary: "比較対象の読者向け表記を「東京都心」に統一し、気象庁「東京」観測地点を指す注記を追加しました。分析データと数値は変更していません。",
    },
    {
      date: "2026-09-16",
      kind: "更新",
      summary: "改訂案：第2弾と共通のシリーズ構成に変更し、比較グラフ・統計の読み方・確認問題5問・AI生成イラストを追加。固定データと既存の仮説判定は維持。公開前の運営者確認待ちです。",
    },
    {
      date: "2026-10-03",
      kind: "更新",
      summary: "2026-09-16改訂稿の文章・図表・確認問題について、運営者が公開原稿として確認しました。過去の承認日を推定した記録ではありません。",
    },
  ],
};

export const hachiojiHeatProvenance: ContentProvenance = {
  writtenBy: "kuma / bearworks.uk",
  checkedBy: "初版データ作成：Antigravity。2026-09-18改訂：Codex（年間値・冷却量の再計算、気象庁公開表との180気温値照合）、Luna（数値・解釈の独立点検）",
  finalReviewedBy: "kuma / bearworks.uk（2026-09-19に改訂内容を承認）",
  aiUsage:
    "初版の構成、処理スクリプト、図表、確認問題、導入イラストにAIを使用しました。改訂ではCodexが構成・図表・計算・解説を見直し、Lunaが独立点検しました。固定データの照合と計算の検証を行っています。",
  humanReview:
    "運営者が2026-09-18改訂の本文・図表・確認問題と検証結果を確認し、2026-09-19に公開を承認しました。AIによる点検は専門家による第三者査読ではありません。",
  evidenceLinks: [
    {
      title: "固定した公開データ（hachioji-heat）",
      url: "https://github.com/kumakit/bearworks-portal/blob/main/app/%28monetized%29/labs/hachioji-heat/data/hachioji-heat-2026-09-17.r1.json",
      description: "年間集計と3事例・各30時刻の固定データ。改訂では数値を変更せず、名称や説明の誤記は記事側で訂正しています。",
    },
    {
      title: "気象庁公開表との180気温値の照合記録",
      url: "https://github.com/kumakit/bearworks-portal/blob/main/docs/task/issue-381/evidence/jma-hourly-source-check.json",
      description: "12ページの取得先・日時・応答ハッシュと、3事例の照合値を保存しています。",
    },
    {
      title: "公開表との独立照合スクリプト",
      url: "https://github.com/kumakit/bearworks-portal/blob/main/scripts/verify-hachioji-heat-sources.mjs",
      description: "当初のCSV読み取りとは別に、気象庁HTML表の時刻・気温を照合します。明示的に実行するオンライン検証です。",
    },
    {
      title: "bundle検証コード",
      url: "https://github.com/kumakit/bearworks-portal/blob/main/scripts/validate-hachioji-heat-bundle.mjs",
      description: "byte size、SHA-256、スキーマ、集計値整合性をfail-closedで検証します。",
    },
    {
      title: "気象庁：過去の気象データ・ダウンロード",
      url: "https://www.data.jma.go.jp/risk/obsdl/",
      description: "本記事で使用したアメダス八王子および東京（大手町/北の丸公園）の一次データ出典です。",
    },
  ],
  revisions: [
    {
      date: "2026-09-17",
      kind: "初版",
      summary: "八王子の夏の猛暑と都心ヒートアイランド比較記事（シリーズ第3弾）の初版を作成しました。",
    },
    {
      date: "2026-09-18",
      kind: "訂正",
      summary: "4地点の順位、2025年の都心猛暑日数（33→29日）、平均差（6.9→6.8日）、時間範囲、品質条件を訂正。年別差・時間別差・冷却量の図を追加し、比較区間と因果解釈を整理。気象庁の180気温値と照合しました。",
    },
  ],
};

export const takaoGearProvenance: ContentProvenance = {
  writtenBy: "kuma / bearworks.uk",
  checkedBy: "2026-10-03改訂：Codex（旧版の出典・数値主張と現地の一次案内を照合）",
  finalReviewedBy: "kuma / bearworks.uk（2026-10-03に改訂内容を確認し、公開原稿として承認）",
  aiUsage:
    "初版の構成・集計・シミュレーターにAI（Antigravity）を使用しました。2026-10-03改訂の文章にはAI（Codex）を使用しました。旧版の数値から装備の必要性や事故確率は導けません。",
  humanReview:
    "初版は2026-09-17に運営者が公開を承認しました。2026-10-03に運営者が改訂内容を確認し、公開原稿として承認しました。専門家による第三者査読ではありません。",
  evidenceLinks: [
    {
      title: "初版の固定集計（現行記事の数値根拠には使用しない）",
      url: "https://github.com/kumakit/bearworks-portal/blob/main/app/%28monetized%29/labs/takao-gear/data/takao-gear-2026-09-17.r1.json",
      description: "初版の集計を変更せず保存した資料です。旧版の装備必須判定の根拠として採用しません。",
    },
    {
      title: "bundle検証コード",
      url: "https://github.com/kumakit/bearworks-portal/blob/main/scripts/validate-takao-gear-bundle.mjs",
      description: "初版bundleのバイト数、SHA-256などを照合します。装備判断の妥当性を証明するものではありません。",
    },
    {
      title: "Open-Meteo Weather API",
      url: "https://open-meteo.com/",
      description: "高尾山頂（標高599m）および八王子の標高別気象データ取得に使用したオープンAPIです。",
    },
  ],
  revisions: [
    {
      date: "2026-09-17",
      kind: "初版",
      summary: "高尾山装備シミュレーター＆気象データ検証ページ（シリーズ第5弾）の初版を作成し、運営者が公開内容を承認しました。",
    },
    {
      date: "2026-10-03",
      kind: "更新",
      summary: "原本と妥当性を追えない装備必須日数・事故確率・判定シミュレーターを外し、現地案内と最新情報の確認手順へ変更。運営者が公開原稿として確認しました。",
    },
  ],
};

export const takaoWeatherShiftProvenance: ContentProvenance = {
  writtenBy: "kuma / bearworks.uk",
  checkedBy: "2026-10-03改訂：Codex（旧版の生成コード・固定集計・本文の不一致と、資料との対応を確認）",
  finalReviewedBy: "kuma / bearworks.uk（2026-10-03に改訂内容を確認し、公開原稿として承認）",
  aiUsage:
    "初版の構成・集計・図表・確認問題にAI（Antigravity）を使用しました。2026-10-03改訂の文章と学習用表示にはAI（Codex）を使用しました。旧版の取得原本は残っておらず、固定bundleのハッシュ照合は原本からの再計算や内容の正しさを保証しません。",
  humanReview:
    "初版は2026-09-17に運営者が公開を承認しました。2026-10-03改訂では旧版の数値主張と危険度判定を除去し、運営者が公開原稿として確認しました。専門家による第三者査読ではありません。",
  evidenceLinks: [
    {
      title: "初版の固定集計（現行記事の数値根拠には使用しない）",
      url: "https://github.com/kumakit/bearworks-portal/blob/main/app/%28monetized%29/labs/takao-weather-shift/data/takao-weather-shift-2026-09-17.r1.json",
      description: "初版の集計を変更せず保存した資料です。取得原本がなく、元データから独立に再計算できません。",
    },
    {
      title: "bundle検証コード",
      url: "https://github.com/kumakit/bearworks-portal/blob/main/scripts/validate-takao-weather-bundle.mjs",
      description: "初版bundleのバイト数とSHA-256などを照合します。元データや主張の正しさを検証するものではありません。",
    },
    {
      title: "Open-Meteo Weather API",
      url: "https://open-meteo.com/",
      description: "高尾山頂（標高599m）および八王子の標高別気象データ取得に使用したオープンAPIです。",
    },
  ],
  revisions: [
    {
      date: "2026-09-17",
      kind: "初版",
      summary: "高尾山頂の天候急変・ガス発生リスク検証ページ（シリーズ第6弾）の初版を作成し、運営者が公開内容を承認しました。",
    },
    {
      date: "2026-10-03",
      kind: "更新",
      summary: "原本を追跡できない数値主張と危険度判定を外し、観測・再解析・予報と確率の分母を区別する教材へ変更。運営者が公開原稿として確認しました。",
    },
  ],
};

export const wikipediaClockProvenance: ContentProvenance = {
  writtenBy: "kuma / bearworks.uk（企画・データ源と分析条件の決定）",
  checkedBy: "Claude Code（取得・集計・検算・実装）。記事の主張は固定データと照合する検証コードで、平日・土日を一日ずつ確認",
  finalReviewedBy: "kuma / bearworks.uk",
  aiUsage:
    "データ取得・集計スクリプト、図表、本文の下書き、検証コードの作成にAI（Claude Code）を使用しました。数値と文章は同じ固定データから生成・照合しています。AIの出力を検証なしで公開していません。",
  humanReview:
    "運営者がデータ源をWikimediaの閲覧数（CC0）に決め、期間・言語版・広告なしでの公開を指定し、公開を判断しました。専門家による第三者査読ではありません。",
  evidenceLinks: [
    {
      title: "固定した公開データ（wikipedia-clock）",
      url: "https://github.com/kumakit/bearworks-portal/blob/main/app/%28non-monetized%29/labs/wikipedia-clock/data/wikipedia-clock-2026-12-02.r1.json",
      description: "4言語版の現地時刻の曲線、28日×24時間の指数、英語版・全体合計、外れ値候補、上位記事の根拠をまとめた集計です。",
    },
    {
      title: "取得したAPI応答とhash",
      url: "https://github.com/kumakit/bearworks-portal/tree/main/data/wikipedia-clock",
      description: "6系列の1時間別閲覧数と、根拠に使った上位記事の応答を、取得したバイト列のまま保存しています。",
    },
    {
      title: "集計・検証コード",
      url: "https://github.com/kumakit/bearworks-portal/tree/main/scripts/wikipedia-clock",
      description: "UTC→現地時刻の割り当て、指数、外れ値候補、テスト、固定データの再生成手順です。",
    },
    {
      title: "Wikimedia Analytics API",
      url: "https://doc.wikimedia.org/generated-data-platform/aqs/analytics-api/",
      description: "本記事のデータ出典です。データはCC0 1.0で提供されています。",
    },
  ],
  revisions: [
    {
      date: "2026-12-02",
      kind: "初版",
      summary: "日本語・韓国語・ドイツ語・ヒンディー語版の24時間の閲覧数を、2026年9月21日〜10月18日の28日間で比較した記事を作成しました。",
    },
  ],
};

export const hachiojiChillProvenance: ContentProvenance = {
  writtenBy: "kuma / bearworks.uk",
  checkedBy: "Antigravity（気象庁アメダス八王子・東京観測所の12シーズン時間値・36年分冬季日較差の抽出、固定bundle作成、独立バリデーション）。2026-10-03にCodexが移転日の説明と有効ペア数を再点検",
  finalReviewedBy: "kuma / bearworks.uk（2026-09-18の初版と2026-10-03の訂正稿をそれぞれ承認）",
  aiUsage:
    "記事の構成案、気象庁オープンデータ取得・集計スクリプト、SVGグラフ実装、確認問題作成にAI（Antigravity）を使用しました。AI出力を無検証で公開せず、固定bundleのバイト数・SHA-256・検算コードで整合性を確認しています。",
  humanReview:
    "運営者は2026-09-18の初版を承認しました。2026-10-03に、東京観測所の移転前の2日を含む点と有効な1時間値ペア数を訂正し、運営者が訂正稿を公開原稿として承認しました。専門家による第三者査読ではありません。",
  evidenceLinks: [
    {
      title: "固定した公開データ（hachioji-chill）",
      url: "https://github.com/kumakit/bearworks-portal/blob/main/app/%28monetized%29/labs/hachioji-chill/data/hachioji-chill-2026-09-18.r1.json",
      description: "2014-2026冬の12シーズン・朝7時の有効日1,078日分の気温差・24時間プロファイル・条件別集計の固定bundleです。初めの2日の7時値は東京観測所の移転前です。",
    },
    {
      title: "bundle検証コード",
      url: "https://github.com/kumakit/bearworks-portal/blob/main/scripts/validate-hachioji-chill-bundle.mjs",
      description: "byte size、SHA-256、スキーマ、集計値整合性をfail-closedで検証します。",
    },
    {
      title: "気象庁：過去の気象データ・ダウンロード",
      url: "https://www.data.jma.go.jp/risk/obsdl/",
      description: "本記事で使用したアメダス八王子および東京観測地点の一次データ出典です。東京は対象期間の最初の2日が移転前に当たります。",
    },
    {
      title: "気象庁：地上観測地点「東京」の移転の実施について",
      url: "https://www.jma.go.jp/jma/kishou/know/kansoku/info/20141202_tokyo_rojo.html",
      description: "2014年12月2日9時40分から北の丸公園で気温等の観測を開始したことを確認できます。",
    },
  ],
  revisions: [
    {
      date: "2026-09-18",
      kind: "初版",
      summary: "八王子の朝の冷え込み・日較差・放射冷却検証ページ（八王子気候シリーズ第4弾）の初版を作成し、運営者が公開内容を承認しました。",
    },
    {
      date: "2026-10-03",
      kind: "訂正",
      summary: "東京観測所の移転前を含む期間の説明を訂正し、有効な1時間値ペア数を固定集計と一致させました。運営者が訂正稿を公開原稿として確認しました。",
    },
  ],
};
