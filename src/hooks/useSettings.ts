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
const SAVED_JSON_KEY = 'tech-daily:saved-news-json:v1';

export interface SavedNewsJson {
  version: 1;
  updatedAt: string;
  articleCount: number;
  articles: AnalyzedArticle[];
}

const DEFAULT_SETTINGS: UserSettings = {
  interestedCategories: [...ALL_CATEGORY_IDS],
  briefingTime: '07:30',
  theme: 'system',
  fontSize: 'normal',
  bookmarkedArticles: [],
};

function readSavedJsonArticles(): AnalyzedArticle[] | null {
  try {
    const raw = localStorage.getItem(SAVED_JSON_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedNewsJson>;
    if (Array.isArray(parsed.articles)) {
      return parsed.articles;
    }
    return null;
  } catch {
    return null;
  }
}

function writeSavedJsonSnapshot(articles: AnalyzedArticle[]): SavedNewsJson {
  const snapshot: SavedNewsJson = {
    version: 1,
    updatedAt: new Date().toISOString(),
    articleCount: articles.length,
    articles,
  };
  try {
    localStorage.setItem(SAVED_JSON_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore quota errors
  }
  return snapshot;
}

function readSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    const savedFromJson = readSavedJsonArticles();
    if (!raw) {
      return {
        ...DEFAULT_SETTINGS,
        bookmarkedArticles: savedFromJson ?? [],
      };
    }
    const parsed = JSON.parse(raw) as Partial<UserSettings>;
    const legacyBookmarks = Array.isArray(parsed.bookmarkedArticles) ? parsed.bookmarkedArticles : [];
    const resolvedBookmarks = savedFromJson ?? legacyBookmarks;
    if (!savedFromJson && legacyBookmarks.length > 0) {
      writeSavedJsonSnapshot(legacyBookmarks);
    }
    return {
      interestedCategories:
        Array.isArray(parsed.interestedCategories) && parsed.interestedCategories.length > 0
          ? parsed.interestedCategories
          : [...ALL_CATEGORY_IDS],
      briefingTime: typeof parsed.briefingTime === 'string' ? parsed.briefingTime : '07:30',
      theme: parsed.theme === 'light' || parsed.theme === 'dark' ? parsed.theme : 'system',
      fontSize: parsed.fontSize === 'large' ? 'large' : 'normal',
      bookmarkedArticles: resolvedBookmarks,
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
      const nextBookmarks = exists
        ? prev.bookmarkedArticles.filter((item) => item.id !== article.id)
        : [article, ...prev.bookmarkedArticles];
      writeSavedJsonSnapshot(nextBookmarks);
      return {
        ...prev,
        bookmarkedArticles: nextBookmarks,
      };
    });
  }, []);

  const clearBookmarks = useCallback(() => {
    writeSavedJsonSnapshot([]);
    setSettings((prev) => ({ ...prev, bookmarkedArticles: [] }));
  }, []);

  const exportSavedJson = useCallback(() => {
    const snapshot = writeSavedJsonSnapshot(settings.bookmarkedArticles);
    const blob = new Blob([`${JSON.stringify(snapshot, null, 2)}\n`], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'saved-news.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }, [settings.bookmarkedArticles]);

  const importSavedJson = useCallback(async (file: File): Promise<number> => {
    const text = await file.text();
    const parsed = JSON.parse(text) as unknown;
    const incoming = Array.isArray(parsed)
      ? parsed
      : typeof parsed === 'object' && parsed !== null && Array.isArray((parsed as Partial<SavedNewsJson>).articles)
        ? (parsed as SavedNewsJson).articles
        : null;
    if (!incoming) {
      throw new Error('올바른 saved-news.json 형식이 아닙니다.');
    }
    const validIncoming = incoming.filter(
      (item): item is AnalyzedArticle =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as AnalyzedArticle).id === 'string' &&
        typeof (item as AnalyzedArticle).title === 'string',
    );
    let addedCount = 0;
    setSettings((prev) => {
      const existingIds = new Set(prev.bookmarkedArticles.map((a) => a.id));
      const newItems = validIncoming.filter((a) => !existingIds.has(a.id));
      addedCount = newItems.length;
      const merged = [...newItems, ...prev.bookmarkedArticles];
      writeSavedJsonSnapshot(merged);
      return {
        ...prev,
        bookmarkedArticles: merged,
      };
    });
    return addedCount;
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
    exportSavedJson,
    importSavedJson,
    isBookmarked,
  };
}
