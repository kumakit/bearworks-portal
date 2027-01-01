/**
 * 🌌 Personal Dashboard Frontend Utilities & Types
 */

export interface HourlyMetric {
  hour: string; // "00:00", "01:00", etc.
  googleRequests: number;
  googleErrors: number;
  cloudflareRequests: number;
  cloudflareThreats: number;
}

export interface ProjectBilling {
  id: string;
  costJPY: number;
}

export type GoogleBillingCreditStatus = "AVAILABLE" | "USED" | "EXPIRED" | "UNKNOWN";

/** データ生成側で照合・計算されたプロモーションクレジットの明細。 */
export interface GoogleBillingCredit {
  /** 公開して問題ない内部キー。Cloud Billing の完全な ID は入れない。 */
  id: string;
  name: string;
  originalValueJPY: number;
  remainingValueJPY: number | null;
  usedValueJPY: number | null;
  remainingPercent: number | null;
  startDate: string;
  endDate: string;
  status: GoogleBillingCreditStatus;
  lastCalculatedAt: string | null;
}

export interface BillingEstimate {
  month: string;
  asOf: string;
  observed: boolean;
  basis: "month" | "rolling28";
  sampleDays: number;
  monthDays: number;
  forecastJPY: number | null;
}

export function billingView(billing: GoogleBilling, now = Date.now()) {
  const e = billing.estimate;
  const month = new Date(now + 9 * 3600000).toISOString().slice(0, 7);
  const current = e?.month === month && e.asOf.startsWith(month);
  const available = current && e.observed;
  const forecast = current ? e.forecastJPY : null;
  const stamp = e ? e.asOf.slice(0, 16).replace("T", " ") + " JST 取得" : "課金データ更新待ち";
  const basis = forecast == null || !e ? "履歴不足または更新待ち" :
    (e.basis === "month" ? "当月" : "直近28日") + "のうち" + e.sampleDays +
    "日平均 × " + e.monthDays + "日（当日・前日を除外、累積額を下限）";
  return { available, forecast, stamp, basis };
}

export interface GoogleBilling {
  estimate?: BillingEstimate | null;
  limitJPY: number;
  currentMonthTotalJPY: number;
  usagePercent: number;
  projects: ProjectBilling[];
  modelCosts: { [key: string]: number }; // e.g. { "Gemini 1.5 Pro": 381.3 }
  /** 月間予算はクレジット残高と別の概念として保持する。 */
  monthlyBudgetJPY?: number;
  creditOriginalTotalJPY?: number | null;
  creditRemainingTotalJPY?: number | null;
  creditUsedTotalJPY?: number | null;
  credits?: GoogleBillingCredit[];
  creditDataStatus?: "AVAILABLE" | "PARTIAL" | "UNKNOWN" | "ERROR";
  creditLastCalculatedAt?: string | null;
  /** @deprecated 旧データとの互換用。クレジット残高の表示には利用しない。 */
  carryoverCreditJPY?: number;
}

export interface DailyCost30d {
  date: string; // "05-20", etc.
  costs: { [projectId: string]: number }; // Mapping of projectId -> cost_jpy
  total: number | null;
}

export interface BigQueryUsage {
  limitQueryGB: number;
  currentMonthQueryGB: number;
  usageQueryPercent: number;
  limitStorageGB: number;
  currentMonthStorageGB: number;
  usageStoragePercent: number;
}

export interface DailyBigQueryUsage30d {
  date: string;
  usageGB: number;
}

export interface FreeTierItem {
  service: string;
  limit: number;
  unit: string;
  current: number;
  usage_percent: number;
}

export interface GCPFreeTierUsage {
  bigquery_query: FreeTierItem;
  bigquery_storage: FreeTierItem;
  cloud_storage: FreeTierItem;
  compute_engine: FreeTierItem;
  cloud_run: FreeTierItem;
}

export interface WAFTopRule {
  rule_id: string;
  action: string;
  source: string;
  count: number;
}

export interface WAFTopPath {
  path: string;
  action: string;
  count: number;
}

export interface WAFTopASN {
  asn: number;
  org: string;
  country: string;
  count: number;
}

export interface WAFHourlyEvent {
  hour: string;
  action: string;
  count: number;
}

export interface WAFDetails {
  period: string;
  total_events: number;
  action_summary: { [action: string]: number };
  top_rules: WAFTopRule[];
  top_paths: WAFTopPath[];
  top_asns: WAFTopASN[];
  bot_distribution: { [botScore: string]: number };
  hourly_timeline: WAFHourlyEvent[];
}

export interface CloudflarePagesUsage {
  currentMonthBuilds: number;
  limitBuilds: number;
  usagePercent: number;
}

export interface DashboardSummary {
  googleTotalRequests24h: number;
  googleTotalErrors24h: number;
  googleErrorRate24h: number;
  cloudflareTotalRequests24h: number;
  cloudflareTotalThreats24h: number;
  cloudflareCacheRate24h: number;
  googleBilling: GoogleBilling;
  bigqueryUsage: BigQueryUsage;
  cloudflarePages?: CloudflarePagesUsage;
}

export interface DashboardData {
  ociCapacity?: import("../components/OciCapacity").Capacity | null;
  updatedAt: string; // ISO String
  summary: DashboardSummary;
  hourly: HourlyMetric[];
  dailyCosts30d: DailyCost30d[];
  bigqueryDailyUsage30d: DailyBigQueryUsage30d[];
  wafDetails?: WAFDetails;
  gcpFreeTier?: GCPFreeTierUsage;
}


/**
 * 日付文字列を相対表記（「〇分前」など）に変換する
 */
export function getRelativeTime(isoString: string): string {
  try {
    const now = new Date();
    const past = new Date(isoString);
    const diffMs = now.getTime() - past.getTime();
    
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return "たった今";
    if (diffMins < 60) return `${diffMins}分前`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}時間前`;
    
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}日前`;
  } catch (e) {
    return "不明";
  }
}

/**
 * 日時の読みやすい日本語表記を取得する
 */
export function formatJstTime(isoString: string): string {
  try {
    const date = new Date(isoString);
    return date.toLocaleString("ja-JP", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      timeZone: "Asia/Tokyo",
    }) + " JST";
  } catch (e) {
    return "不明";
  }
}

/**
 * 数値の千単位にカンマを付与して文字列にする (例: 15432 -> "15,432")
 */
export function formatNumber(num: number): string {
  return num.toLocaleString("ja-JP");
}

/**
 * 日本円の表記にする (例: 1570 -> "¥1,570")
 */
export function formatJPY(num: number | undefined | null): string {
  if (num === undefined || num === null || isNaN(num)) {
    return "¥0";
  }
  return "¥" + num.toLocaleString("ja-JP");
}

export function normalizeDashboardData(data: any): DashboardData {
  if (!data) return data;

  const JPY_RATE = 155.0; // 移行用の為替レート

  // deep copy
  const normalized = JSON.parse(JSON.stringify(data));

  // データが古いUSD形式であるかどうかのフラグ
  const isUSDData = 
    (normalized.summary?.googleBilling?.limitUSD !== undefined) ||
    (normalized.summary?.googleBilling?.limitJPY === undefined && normalized.summary?.googleBilling?.limitUSD !== undefined);

  // 1. googleBilling の正規化
  let billing = normalized.summary?.googleBilling;
  if (billing) {
    if (billing.limitJPY === undefined && billing.limitUSD !== undefined) {
      billing.limitJPY = billing.limitUSD * JPY_RATE;
    }
    if (billing.currentMonthTotalJPY === undefined && billing.currentMonthTotalUSD !== undefined) {
      billing.currentMonthTotalJPY = billing.currentMonthTotalUSD * JPY_RATE;
    }
    if (billing.projects) {
      billing.projects = billing.projects.map((proj: any) => {
        if (proj.costJPY === undefined && proj.costUSD !== undefined) {
          return { ...proj, costJPY: proj.costUSD * JPY_RATE };
        }
        return proj;
      });
    }
    if (billing.modelCosts) {
      const modelCostsJPY: { [key: string]: number } = {};
      Object.entries(billing.modelCosts).forEach(([model, val]) => {
        const numVal = val as number;
        // USDデータ判定されている場合のみ換算
        if (isUSDData && numVal < 50) {
          modelCostsJPY[model] = parseFloat((numVal * JPY_RATE).toFixed(1));
        } else {
          modelCostsJPY[model] = numVal;
        }
      });
      billing.modelCosts = modelCostsJPY;
    }
    // 新形式がない旧データでは空配列にせず、未取得として扱う。
    // これにより画面が月間予算や推定値をクレジット残高として誤表示しない。
    if (Array.isArray(billing.credits)) {
      billing.credits = billing.credits
        .filter((credit: any) => credit && typeof credit.id === "string" && credit.id.length > 0)
        .map((credit: any) => ({
          id: credit.id,
          name: typeof credit.name === "string" ? credit.name : "名称不明のクレジット",
          originalValueJPY: Number.isFinite(credit.originalValueJPY) ? credit.originalValueJPY : 0,
          remainingValueJPY: Number.isFinite(credit.remainingValueJPY) ? credit.remainingValueJPY : null,
          usedValueJPY: Number.isFinite(credit.usedValueJPY) ? credit.usedValueJPY : null,
          remainingPercent: Number.isFinite(credit.remainingPercent) ? credit.remainingPercent : null,
          startDate: typeof credit.startDate === "string" ? credit.startDate : "",
          endDate: typeof credit.endDate === "string" ? credit.endDate : "",
          status: ["AVAILABLE", "USED", "EXPIRED", "UNKNOWN"].includes(credit.status)
            ? credit.status
            : "UNKNOWN",
          lastCalculatedAt: typeof credit.lastCalculatedAt === "string" ? credit.lastCalculatedAt : null,
        }));
    } else {
      billing.credits = undefined;
      billing.creditDataStatus = billing.creditDataStatus || "UNKNOWN";
    }
    // usagePercent
    if (billing.limitJPY && billing.currentMonthTotalJPY) {
      billing.usagePercent = parseFloat(((billing.currentMonthTotalJPY / billing.limitJPY) * 100).toFixed(1));
    }
  }

  // 2. dailyCosts30d の正規化
  let dailyCosts = normalized.dailyCosts30d;
  if (dailyCosts && isUSDData) {
    normalized.dailyCosts30d = dailyCosts.map((d: any) => {
      const costsJPY: { [key: string]: number } = {};
      if (d.costs) {
        Object.entries(d.costs).forEach(([proj, val]) => {
          costsJPY[proj] = parseFloat(((val as number) * JPY_RATE).toFixed(1));
        });
      }
      return {
        ...d,
        costs: costsJPY,
        total: parseFloat(((d.total || 0) * JPY_RATE).toFixed(1)),
      };
    });
  }

  return normalized;
}

/** プロジェクト固定カラー定義 (Stitchデザイン・ダッシュボード統一) */
export const DEFAULT_PROJECT_COLORS: Record<string, string> = {
  "bearworks-prod": "#8b5cf6", // バイオレット
  "bearworks-dev": "#c084fc", // ライトパープル
  "Gemini API Key in OCI": "#3b82f6", // ブルー
  "bearworks-calorie-staging": "#14b8a6", // ティール (Teal 500)
  "bearworks-calorie-prod": "#0d9488", // ディープティール (Teal 600)
  "bearworks-calorie": "#14b8a6", // ティール
  "N100": "#10b981", // エメラルド
  "bearworks-apps": "#ec4899", // ピンク
  "mission-control": "#f59e0b", // アンバー
};

/** 未登録プロジェクト用の動的フォールバックカラーパレット (固定色と重複しない鮮明な色) */
export const PROJECT_COLOR_FALLBACK_PALETTE = [
  "#06b6d4", // シアン
  "#f43f5e", // ローズ
  "#84cc16", // ライム
  "#6366f1", // インディゴ
  "#0ea5e9", // スカイ
  "#eab308", // イエロー
  "#a855f7", // パープル
  "#64748b", // スレート
];

/** プロジェクトキー一覧に対して重複しない色分けマップを生成する */
export function getProjectColorsMap(projectKeys: string[]): Record<string, string> {
  const map: Record<string, string> = { ...DEFAULT_PROJECT_COLORS };
  const usedColors = new Set(Object.values(map));

  let paletteIdx = 0;
  projectKeys.forEach((key) => {
    if (!map[key]) {
      let assignedColor = "";
      for (let i = 0; i < PROJECT_COLOR_FALLBACK_PALETTE.length; i++) {
        const candidate = PROJECT_COLOR_FALLBACK_PALETTE[(paletteIdx + i) % PROJECT_COLOR_FALLBACK_PALETTE.length];
        if (!usedColors.has(candidate)) {
          assignedColor = candidate;
          paletteIdx = (paletteIdx + i + 1) % PROJECT_COLOR_FALLBACK_PALETTE.length;
          break;
        }
      }
      if (!assignedColor) {
        assignedColor = PROJECT_COLOR_FALLBACK_PALETTE[paletteIdx % PROJECT_COLOR_FALLBACK_PALETTE.length];
        paletteIdx++;
      }
      map[key] = assignedColor;
      usedColors.add(assignedColor);
    }
  });

  return map;
}
