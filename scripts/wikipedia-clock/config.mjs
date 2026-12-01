// Fixed study contract for the Wikipedia clock article (mission-control#457).
// Changing any value here requires a new bundle version and a documented reason.

export const version = "2026-12-02.r1";
export const startDate = "2026-09-21"; // Monday, local date
export const endExclusive = "2026-10-19"; // 28 local days: 2026-09-21 .. 2026-10-18

// One common UTC window covers every local window below (inclusive start and end hours).
export const fetchWindow = { start: "2026092015", end: "2026101823" };

export const endpoint = "https://wikimedia.org/api/rest_v1/metrics/pageviews/aggregate";
export const access = "all-access";
export const agent = "user";

const cao = "https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html";
const mpm = "https://www.mpm.go.kr/mpm/info/infoService/BizService02";
const india = "https://cag.gov.in/uploads/media/closed-holidays-2026-069d8a7adbcbbf0-13268503.pdf";

// Local-time series. Holidays listed are national public holidays on Monday-Friday inside the window;
// they are kept out of both the workday and weekend curves.
export const localSeries = [
  {
    key: "ja", project: "ja.wikipedia", label: "日本語版", timezone: "Asia/Tokyo",
    holidays: [
      { date: "2026-09-21", name: "敬老の日", source: cao },
      { date: "2026-09-22", name: "国民の休日", source: cao },
      { date: "2026-09-23", name: "秋分の日", source: cao },
      { date: "2026-10-12", name: "スポーツの日", source: cao },
    ],
  },
  {
    key: "ko", project: "ko.wikipedia", label: "韓国語版", timezone: "Asia/Seoul",
    holidays: [
      { date: "2026-09-24", name: "추석 연휴（秋夕連休）", source: mpm },
      { date: "2026-09-25", name: "추석（秋夕）", source: mpm },
      { date: "2026-10-05", name: "개천절 대체공휴일（開天節の振替休日）", source: mpm },
      { date: "2026-10-09", name: "한글날（ハングルの日）", source: mpm },
    ],
  },
  {
    key: "de", project: "de.wikipedia", label: "ドイツ語版", timezone: "Europe/Berlin",
    // Tag der Deutschen Einheit (2026-10-03) falls on a Saturday. No other nationwide holiday in DE/AT/CH.
    holidays: [],
  },
  {
    key: "hi", project: "hi.wikipedia", label: "ヒンディー語版", timezone: "Asia/Kolkata",
    holidays: [{ date: "2026-10-02", name: "Gandhi Jayanti（ガンディー生誕記念日）", source: india }],
  },
];

// Reference series shown in UTC only; their readers are spread over many time zones.
export const utcSeries = [
  { key: "en", project: "en.wikipedia", label: "英語版", timezone: "UTC" },
  { key: "all", project: "all-projects", label: "全プロジェクト合計", timezone: "UTC" },
];

export const allSeries = [...localSeries, ...utcSeries];

export const sourceDir = "data/wikipedia-clock/source";
export const evidenceDir = "data/wikipedia-clock/evidence";
export const bundleDir = "app/(non-monetized)/labs/wikipedia-clock/data";
export const bundleName = `wikipedia-clock-${version}.json`;
export const lockName = `wikipedia-clock-${version}.lock.json`;

export function aggregateUrl(project) {
  return `${endpoint}/${project}/${access}/${agent}/hourly/${fetchWindow.start}/${fetchWindow.end}`;
}
