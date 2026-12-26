"use client";

import { useEffect, useState } from "react";
import { Bot, Cloud, CloudFog, CloudLightning, CloudRain, CloudSnow, CloudSun, Sun } from "lucide-react";
import Link from "@/components/InternalLink";
import { fetchLatestAiNews, type NewsGroup } from "@/lib/aiNewsUtils";
import { getWeatherText, isRainyWeather, type WeatherData } from "../(non-monetized)/weather/lib/weatherUtils";
import styles from "./home.module.css";

const japanDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo" });

function ForecastIcon({ code }: { code: number }) {
  if (code === 0 || code === 1) return <Sun />;
  if (code === 2) return <CloudSun />;
  if (code === 45 || code === 48) return <CloudFog />;
  if ([71, 73, 75, 85, 86].includes(code)) return <CloudSnow />;
  if ([95, 96, 99].includes(code)) return <CloudLightning />;
  if (isRainyWeather(code)) return <CloudRain />;
  return code === 3 ? <Cloud /> : null;
}

async function loadForecast() {
  const response = await fetch("https://apps.bearworks.uk/api/weather/weather.json", {
    credentials: "omit", cache: "no-store", signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) return null;
  const data: WeatherData = await response.json();
  // 前日の予報を「今日」として表示しない。
  if (japanDate.format(new Date(data.updatedAt)) !== japanDate.format(new Date())) return null;
  return ["八王子", "新宿"].flatMap(name => {
    const city = data.locations.find(location => location.name === name);
    const daily = city?.daily;
    if (!daily || ![daily.tempMax, daily.tempMin, daily.weatherCode].every(Number.isFinite)) return [];
    return [{
      name, code: daily.weatherCode,
      high: Math.round(daily.tempMax), low: Math.round(daily.tempMin),
      umbrella: city?.umbrella === true,
    }];
  });
}

export function WeatherCard() {
  const [forecast, setForecast] = useState<Awaited<ReturnType<typeof loadForecast>>>();
  useEffect(() => {
    let active = true;
    loadForecast().catch(() => null).then(value => { if (active) setForecast(value); });
    return () => { active = false; };
  }, []);
  return (
    <section className={styles.weather}>
      <div className={styles.label}><CloudSun /> TODAY</div>
      <h2><Link href="/weather">今日の天気 ↗</Link></h2>
      {forecast?.length ? forecast.map(city => (
        <div key={city.name}>
          <div className="flex items-center justify-between gap-2">
            <strong className={styles.city}>
              <span aria-hidden="true"><ForecastIcon code={city.code} /></span>
              {city.name}
            </strong>
            <span className={styles.temperature}><b>{city.high}°</b> / {city.low}°</span>
          </div>
          <p>{getWeatherText(city.code)}{city.umbrella && "・傘を忘れずに"}</p>
        </div>
      )) : <p>{forecast === undefined ? "予報を読み込み中…" : "今日の予報を取得できませんでした。"}</p>}
    </section>
  );
}

export function NewsCard() {
  const [news, setNews] = useState<NewsGroup | null>();
  useEffect(() => {
    let active = true;
    fetchLatestAiNews().then(groups => { if (active) setNews(groups?.[0] ?? null); });
    return () => { active = false; };
  }, []);
  return (
    <section className={styles.news}>
      <div className={styles.label}><Bot /> AI NEWS <time className="ml-auto">{news?.date}</time></div>
      <h2><Link href="/ai-news">AIニュースを読む ↗</Link></h2>
      {news ? (
        <div className={styles.links}>
          {news.articles.slice(0, 3).map((article, index) => (
            <a key={index} href={article.url || "/ai-news"} rel="noreferrer">
              <span className="line-clamp-2">{article.title}</span>
            </a>
          ))}
        </div>
      ) : <p>{news === undefined ? "見出しを読み込み中…" : "見出しを取得できませんでした。ニュース一覧から過去の記事を読めます。"}</p>}
    </section>
  );
}
