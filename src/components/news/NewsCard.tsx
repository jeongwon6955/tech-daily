import { Bookmark } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { AnalyzedArticle } from '../../types/news';
import { getCategoryMeta } from '../../utils/categories';
import { formatPublishedTime } from '../../utils/date';
import { ImportanceBadge } from '../common/ImportanceBadge';

interface NewsCardProps {
  article: AnalyzedArticle;
  rank?: number;
  bookmarked: boolean;
  onToggleBookmark: (article: AnalyzedArticle) => void;
  variant?: 'lead' | 'standard';
}

export function NewsCard({
  article,
  rank,
  bookmarked,
  onToggleBookmark,
  variant = 'standard',
}: NewsCardProps) {
  const category = getCategoryMeta(article.category);
  const timeLabel = formatPublishedTime(article.publishedAt);

  return (
    <article className="group border-b border-rule py-4.5 last:border-b-0">
      <div className="flex items-start gap-3">
        {typeof rank === 'number' && (
          <span
            className={`mt-0.5 w-6 shrink-0 font-serif text-xl font-bold leading-none tabular-nums ${
              rank === 1 ? 'text-accent' : 'text-ink-tertiary'
            }`}
            aria-hidden="true"
          >
            {String(rank).padStart(2, '0')}
          </span>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="font-semibold tracking-[0.04em] text-accent uppercase">
                {category.shortLabel}
              </span>
              <span className="text-ink-tertiary">·</span>
              <ImportanceBadge score={article.importance} compact />
            </div>

            <button
              type="button"
              onClick={() => onToggleBookmark(article)}
              className={`-mr-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition ${
                bookmarked
                  ? 'text-accent'
                  : 'text-ink-tertiary hover:bg-surface-muted hover:text-ink-secondary'
              }`}
              aria-label={bookmarked ? '저장 취소' : '기사 저장'}
              aria-pressed={bookmarked}
            >
              <Bookmark className="h-4 w-4" fill={bookmarked ? 'currentColor' : 'none'} />
            </button>
          </div>

          <Link to={`/news/${encodeURIComponent(article.id)}`} className="block mt-1.5">
            <h3
              className={`font-serif font-bold tracking-[-0.015em] text-ink transition-colors group-hover:text-accent ${
                variant === 'lead'
                  ? 'text-[1.28rem] leading-[1.35]'
                  : 'text-[1.08rem] leading-[1.4]'
              }`}
            >
              {article.title}
            </h3>
            <p className="mt-1.5 line-clamp-2 text-[13.5px] leading-[1.6] text-ink-secondary">
              {article.summary}
            </p>
          </Link>

          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11.5px] text-ink-tertiary">
            <span className="truncate font-medium text-ink-secondary">{article.source}</span>
            {timeLabel && (
              <>
                <span>·</span>
                <span className="font-mono tabular-nums">{timeLabel}</span>
              </>
            )}
            {article.companies?.slice(0, 2).map((company) => (
              <span
                key={company}
                className="rounded-sm bg-surface-muted px-1.5 py-0.5 text-[10px] font-medium text-ink-secondary"
              >
                {company}
              </span>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
