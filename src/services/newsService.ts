import type { DailyNewsPayload } from '../types/news';

const CACHE_KEY = 'tech-daily:last-edition:v1';

export async function fetchDailyNews(options?: { forceNetwork?: boolean }): Promise<DailyNewsPayload> {
  const baseUrl = import.meta.env.BASE_URL ?? './';
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const url = options?.forceNetwork
    ? `${normalizedBase}data/daily-news.json?t=${Date.now()}`
    : `${normalizedBase}data/daily-news.json`;

  const response = await fetch(url, {
    cache: options?.forceNetwork ? 'no-store' : 'default',
  });

  if (!response.ok) {
    throw new Error(`뉴스 데이터를 불러오지 못했습니다. (HTTP ${response.status})`);
  }

  const data = (await response.json()) as DailyNewsPayload;
  if (!data || !Array.isArray(data.articles)) {
    throw new Error('뉴스 JSON 형식이 올바르지 않습니다.');
  }

  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }

  return data;
}

export function loadCachedDailyNews(): DailyNewsPayload | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DailyNewsPayload;
    return Array.isArray(parsed?.articles) ? parsed : null;
  } catch {
    return null;
  }
}
