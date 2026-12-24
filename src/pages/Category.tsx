import { Bookmark, Download, Newspaper, Upload } from 'lucide-react';
import { type ChangeEvent, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { EmptyState } from '../components/common/EmptyState';
import { NewsCard } from '../components/news/NewsCard';
import type { AnalyzedArticle, CategoryId, DailyNewsPayload } from '../types/news';
import { CATEGORIES, getCategoryMeta } from '../utils/categories';

type SortMode = 'importance' | 'latest';

interface CategoryProps {
  mode: 'categories' | 'saved';
  data: DailyNewsPayload | null;
  bookmarkedArticles: AnalyzedArticle[];
  isBookmarked: (id: string) => boolean;
  onToggleBookmark: (article: AnalyzedArticle) => void;
  onExportSavedJson?: () => void;
  onImportSavedJson?: (file: File) => Promise<number>;
}

export function Category({
  mode,
  data,
  bookmarkedArticles,
  isBookmarked,
  onToggleBookmark,
  onExportSavedJson,
  onImportSavedJson,
}: CategoryProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [sortMode, setSortMode] = useState<SortMode>('importance');
  const [jsonNotice, setJsonNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !onImportSavedJson) return;
    try {
      const added = await onImportSavedJson(file);
      setJsonNotice(added > 0 ? `${added}건을 저장 JSON에 추가했습니다.` : '새로 추가할 기사가 없습니다.');
    } catch (err) {
      setJsonNotice(err instanceof Error ? err.message : 'JSON 불러오기에 실패했습니다.');
    }
  };

  const rawCategory = searchParams.get('c');
  const activeCompany = searchParams.get('company');
  const activeTech = searchParams.get('tech');
  const activeCategory: CategoryId | 'all' =
    rawCategory && CATEGORIES.some((c) => c.id === rawCategory)
      ? (rawCategory as CategoryId)
      : 'all';

  const sourceList = useMemo(
    () => (mode === 'saved' ? bookmarkedArticles : (data?.articles ?? [])),
    [mode, bookmarkedArticles, data],
  );

  const visibleArticles = useMemo(() => {
    let filtered =
      mode === 'saved' || activeCategory === 'all'
        ? sourceList
        : sourceList.filter((a) => a.category === activeCategory);

    if (mode === 'categories' && activeCompany) {
      filtered = filtered.filter((a) => a.companies?.includes(activeCompany));
    }
    if (mode === 'categories' && activeTech) {
      filtered = filtered.filter((a) => a.technologies?.includes(activeTech));
    }

    return [...filtered].sort((a, b) => {
      if (sortMode === 'latest') {
        return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
      }
      return b.importance - a.importance;
    });
  }, [mode, activeCategory, activeCompany, activeTech, sourceList, sortMode]);

  const activeMeta = activeCategory === 'all' ? null : getCategoryMeta(activeCategory);

  const selectCategory = (cat: CategoryId | 'all') => {
    if (cat === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ c: cat });
    }
  };

  return (
    <div className="pb-6">
      <header className="safe-top-header border-b border-rule-strong bg-paper px-5 pb-4 lg:px-10 lg:pt-8 lg:pb-5">
        <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-accent uppercase">
          {mode === 'saved' ? 'READING LIST' : 'SECTIONS'}
        </p>
        <div className="mt-1 flex items-end justify-between gap-2">
          <h1 className="font-serif text-[1.65rem] font-extrabold leading-tight tracking-[-0.02em] text-ink lg:text-[2.1rem]">
            {mode === 'saved' ? '저장한 기사' : '분야별 뉴스'}
          </h1>
          <span className="shrink-0 font-mono text-[12px] text-ink-tertiary tabular-nums">
            {visibleArticles.length}건
          </span>
        </div>

        {mode === 'categories' && (
          <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1 lg:flex-wrap lg:overflow-visible">
            <button
              type="button"
              onClick={() => selectCategory('all')}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-[12px] font-medium transition ${
                activeCategory === 'all'
                  ? 'bg-ink text-paper'
                  : 'border border-rule bg-surface text-ink-secondary hover:border-rule-strong'
              }`}
            >
              전체
            </button>
            {CATEGORIES.map((category) => {
              const isSelected = activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => selectCategory(category.id)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-[12px] font-medium transition ${
                    isSelected
                      ? 'bg-ink text-paper'
                      : 'border border-rule bg-surface text-ink-secondary hover:border-rule-strong'
                  }`}
                >
                  {category.shortLabel}
                </button>
              );
            })}
          </div>
        )}
        {mode === 'saved' && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-rule pt-3">
            <p className="min-w-0 text-[11.5px] leading-snug text-ink-tertiary">
              일일 브리핑과 분리된 전용 저장 JSON으로 보관됩니다.
            </p>
            <div className="flex shrink-0 items-center gap-2">
              {onExportSavedJson && (
                <button
                  type="button"
                  onClick={() => {
                    onExportSavedJson();
                    setJsonNotice('saved-news.json 파일을 저장했습니다.');
                  }}
                  disabled={bookmarkedArticles.length === 0}
                  className="inline-flex items-center gap-1 rounded-sm border border-rule bg-surface px-2.5 py-1.5 text-[11.5px] font-medium text-ink transition hover:border-rule-strong disabled:opacity-45"
                >
                  <Download className="h-3.5 w-3.5" />
                  JSON 저장
                </button>
              )}
              {onImportSavedJson && (
                <>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    className="hidden"
                    onChange={handleImportFile}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1 rounded-sm border border-rule bg-surface px-2.5 py-1.5 text-[11.5px] font-medium text-ink-secondary transition hover:border-rule-strong hover:text-ink"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    불러오기
                  </button>
                </>
              )}
            </div>
            {jsonNotice && (
              <p className="w-full text-[11.5px] font-medium text-accent">{jsonNotice}</p>
            )}
          </div>
        )}
      </header>

      <main className="min-w-0 px-5 pt-3 lg:px-10 lg:pt-6">
        {mode === 'categories' && (activeCompany || activeTech) && (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border border-rule bg-surface px-3 py-2 text-[12px]">
            <span className="min-w-0 break-words text-ink-secondary">
              필터:{' '}
              <strong className="text-ink">{activeCompany ?? activeTech}</strong>
            </span>
            <button
              type="button"
              onClick={() => selectCategory('all')}
              className="shrink-0 font-medium text-accent hover:underline"
            >
              해제
            </button>
          </div>
        )}
        {mode === 'categories' && activeMeta && (
          <div className="mb-3 flex items-start gap-2.5 border-b border-rule pb-3">
            <span className="shrink-0 font-mono text-[12px] font-bold text-accent">{activeMeta.number}</span>
            <div className="min-w-0">
              <p className="font-serif text-[15px] font-bold text-ink">{activeMeta.label}</p>
              <p className="break-words text-[12.5px] text-ink-secondary">{activeMeta.description}</p>
            </div>
          </div>
        )}

        {visibleArticles.length > 0 && (
          <div className="mb-1 flex items-center justify-end gap-2 lg:mb-3">
            <button
              type="button"
              onClick={() => setSortMode('importance')}
              className={`text-[11.5px] font-medium ${
                sortMode === 'importance' ? 'text-accent font-semibold' : 'text-ink-tertiary'
              }`}
            >
              중요도순
            </button>
            <span className="text-rule">|</span>
            <button
              type="button"
              onClick={() => setSortMode('latest')}
              className={`text-[11.5px] font-medium ${
                sortMode === 'latest' ? 'text-accent font-semibold' : 'text-ink-tertiary'
              }`}
            >
              최신순
            </button>
          </div>
        )}

        {visibleArticles.length === 0 ? (
          mode === 'saved' ? (
            <EmptyState
              icon={<Bookmark className="h-5 w-5" />}
              title="저장한 기사가 없습니다"
              description="다시 읽고 싶은 브리핑의 책갈피 아이콘을 누르면 이곳에 오프라인으로 보관됩니다."
            />
          ) : (
            <EmptyState
              icon={<Newspaper className="h-5 w-5" />}
              title="해당 분야의 기사가 없습니다"
              description="오늘은 다른 분야의 중요 뉴스가 우선 선별되었습니다. 전체 보기를 확인해 보세요."
              action={
                <button
                  type="button"
                  onClick={() => selectCategory('all')}
                  className="rounded-sm bg-ink px-4 py-2 text-sm font-medium text-paper"
                >
                  전체 기사 보기
                </button>
              }
            />
          )
        ) : (
          <div className="lg:grid lg:grid-cols-2 lg:gap-x-10 xl:grid-cols-3">
            {visibleArticles.map((article) => (
              <NewsCard
                key={article.id}
                article={article}
                bookmarked={isBookmarked(article.id)}
                onToggleBookmark={onToggleBookmark}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
