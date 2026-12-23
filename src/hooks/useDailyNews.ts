import { useCallback, useEffect, useState } from 'react';
import { fetchDailyNews, loadCachedDailyNews } from '../services/newsService';
import type { DailyNewsPayload } from '../types/news';

export function useDailyNews() {
  const [data, setData] = useState<DailyNewsPayload | null>(() => loadCachedDailyNews());
  const [loading, setLoading] = useState<boolean>(() => loadCachedDailyNews() === null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (forceNetwork = false) => {
    if (forceNetwork) {
      setRefreshing(true);
    } else if (!loadCachedDailyNews()) {
      setLoading(true);
    }
    setError(null);

    try {
      const fresh = await fetchDailyNews({ forceNetwork });
      setData(fresh);
    } catch (err) {
      const message = err instanceof Error ? err.message : '뉴스를 불러오는 중 오류가 발생했습니다.';
      setError(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load(false);
  }, [load]);

  const refresh = useCallback(() => load(true), [load]);

  return { data, loading, refreshing, error, refresh };
}
