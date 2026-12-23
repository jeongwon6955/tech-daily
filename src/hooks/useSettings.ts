import { useCallback, useEffect, useState } from 'react';
import type {
  AnalyzedArticle,
  CategoryId,
  FontSizePreference,
  ThemePreference,
  UserSettings,
} from '../types/news';
import { ALL_CATEGORY_IDS } from '../utils/categories';

const SETTINGS_KEY = 'tech-daily:settings:v1';

const DEFAULT_SETTINGS: UserSettings = {
  interestedCategories: [...ALL_CATEGORY_IDS],
  briefingTime: '07:30',
  theme: 'system',
  fontSize: 'normal',
  bookmarkedArticles: [],
};

function readSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<UserSettings>;
    return {
      interestedCategories:
        Array.isArray(parsed.interestedCategories) && parsed.interestedCategories.length > 0
          ? parsed.interestedCategories
          : [...ALL_CATEGORY_IDS],
      briefingTime: typeof parsed.briefingTime === 'string' ? parsed.briefingTime : '07:30',
      theme: parsed.theme === 'light' || parsed.theme === 'dark' ? parsed.theme : 'system',
      fontSize: parsed.fontSize === 'large' ? 'large' : 'normal',
      bookmarkedArticles: Array.isArray(parsed.bookmarkedArticles) ? parsed.bookmarkedArticles : [],
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function applyAppearance(theme: ThemePreference, fontSize: FontSizePreference) {
  const root = document.documentElement;
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const useDark = theme === 'dark' || (theme === 'system' && prefersDark);
  root.classList.toggle('dark', useDark);
  root.dataset.fontSize = fontSize;

  // Keep iOS PWA status bar color harmonious with reading mode
  const themeMetas = document.querySelectorAll('meta[name="theme-color"]');
  themeMetas.forEach((meta) => {
    meta.setAttribute('content', useDark ? '#141412' : '#FAF8F4');
  });
}

export function useSettings() {
  const [settings, setSettings] = useState<UserSettings>(() => readSettings());

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore quota errors
    }
    applyAppearance(settings.theme, settings.fontSize);
  }, [settings]);

  useEffect(() => {
    if (settings.theme !== 'system') return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => applyAppearance('system', settings.fontSize);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [settings.theme, settings.fontSize]);

  const toggleCategory = useCallback((categoryId: CategoryId) => {
    setSettings((prev) => {
      const exists = prev.interestedCategories.includes(categoryId);
      if (exists && prev.interestedCategories.length === 1) {
        return prev; // Always keep at least one category enabled
      }
      return {
        ...prev,
        interestedCategories: exists
          ? prev.interestedCategories.filter((id) => id !== categoryId)
          : [...prev.interestedCategories, categoryId],
      };
    });
  }, []);

  const setTheme = useCallback((theme: ThemePreference) => {
    setSettings((prev) => ({ ...prev, theme }));
  }, []);

  const setFontSize = useCallback((fontSize: FontSizePreference) => {
    setSettings((prev) => ({ ...prev, fontSize }));
  }, []);

  const setBriefingTime = useCallback((briefingTime: string) => {
    setSettings((prev) => ({ ...prev, briefingTime }));
  }, []);

  const toggleBookmark = useCallback((article: AnalyzedArticle) => {
    setSettings((prev) => {
      const exists = prev.bookmarkedArticles.some((item) => item.id === article.id);
      return {
        ...prev,
        bookmarkedArticles: exists
          ? prev.bookmarkedArticles.filter((item) => item.id !== article.id)
          : [article, ...prev.bookmarkedArticles],
      };
    });
  }, []);

  const clearBookmarks = useCallback(() => {
    setSettings((prev) => ({ ...prev, bookmarkedArticles: [] }));
  }, []);

  const isBookmarked = useCallback(
    (articleId: string) => settings.bookmarkedArticles.some((item) => item.id === articleId),
    [settings.bookmarkedArticles],
  );

  return {
    settings,
    toggleCategory,
    setTheme,
    setFontSize,
    setBriefingTime,
    toggleBookmark,
    clearBookmarks,
    isBookmarked,
  };
}
