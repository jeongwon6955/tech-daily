import { Bookmark, Newspaper } from 'lucide-react';
import { useMemo, useState } from 'react';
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
}

export function Category({
  mode,
  data,
  bookmarkedArticles,
  isBookmarked,
  onToggleBookmark,
}: CategoryProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [sortMode, setSortMode] = useState<SortMode>('importance');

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
    <div className="safe-top pb-6">
      <header className="border-b border-rule-strong bg-paper px-5 pt-5 pb-4">
        <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-accent uppercase">
          {mode === 'saved' ? 'READING LIST' : 'SECTIONS'}
        </p>
        <div className="mt-1 flex items-end justify-between gap-2">
          <h1 className="font-serif text-[1.65rem] font-extrabold leading-tight tracking-[-0.02em] text-ink">
            {mode === 'saved' ? '저장한 기사' : '분야별 뉴스'}
          </h1>
          <span className="font-mono text-[12px] text-ink-tertiary tabular-nums">
            {visibleArticles.length}건
          </span>
        </div>

        {mode === 'categories' && (
          <div className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5">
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
      </header>

      <main className="px-5 pt-3">
        {mode === 'categories' && (activeCompany || activeTech) && (
          <div className="mb-3 flex items-center justify-between gap-2 border border-rule bg-surface px-3 py-2 text-[12px]">
            <span className="text-ink-secondary">
              필터:{' '}
              <strong className="text-ink">{activeCompany ?? activeTech}</strong>
            </span>
            <button
              type="button"
              onClick={() => selectCategory('all')}
              className="font-medium text-accent hover:underline"
            >
              해제
            </button>
          </div>
        )}
        {mode === 'categories' && activeMeta && (
          <div className="mb-3 flex items-start gap-2.5 border-b border-rule pb-3">
            <span className="font-mono text-[12px] font-bold text-accent">{activeMeta.number}</span>
            <div>
              <p className="font-serif text-[15px] font-bold text-ink">{activeMeta.label}</p>
              <p className="text-[12.5px] text-ink-secondary">{activeMeta.description}</p>
            </div>
          </div>
        )}

        {visibleArticles.length > 0 && (
          <div className="mb-1 flex items-center justify-end gap-2">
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
          <div>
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
