import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Lightbulb,
  Share2,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { EmptyState } from '../components/common/EmptyState';
import { ImportanceBadge } from '../components/common/ImportanceBadge';
import type { AnalyzedArticle, DailyNewsPayload } from '../types/news';
import { getCategoryMeta } from '../utils/categories';
import { formatGeneratedAtKst } from '../utils/date';
import { getSafeExternalUrl } from '../utils/url';

interface NewsDetailProps {
  data: DailyNewsPayload | null;
  bookmarkedArticles: AnalyzedArticle[];
  isBookmarked: (id: string) => boolean;
  onToggleBookmark: (article: AnalyzedArticle) => void;
}

export function NewsDetail({
  data,
  bookmarkedArticles,
  isBookmarked,
  onToggleBookmark,
}: NewsDetailProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  const decodedId = id ? decodeURIComponent(id) : '';
  const allToday = data?.articles ?? [];
  const todayIndex = allToday.findIndex((item) => item.id === decodedId);
  const article =
    (todayIndex >= 0 ? allToday[todayIndex] : undefined) ??
    bookmarkedArticles.find((item) => item.id === decodedId);

  if (!article) {
    return (
      <div className="safe-top-header px-5 lg:px-10 lg:pt-8">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1 text-sm font-medium text-ink-secondary hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          뒤로
        </button>
        <EmptyState
          icon={<Compass className="h-5 w-5" />}
          title="기사를 찾을 수 없습니다"
          description="이전 날짜의 브리핑이거나 삭제된 항목입니다."
          action={
            <Link
              to="/"
              className="rounded-sm bg-ink px-4 py-2 text-sm font-medium text-paper"
            >
              오늘의 브리핑으로
            </Link>
          }
        />
      </div>
    );
  }

  const category = getCategoryMeta(article.category);
  const bookmarked = isBookmarked(article.id);
  const safeUrl = getSafeExternalUrl(article.url);
  const prevArticle = todayIndex > 0 ? allToday[todayIndex - 1] : null;
  const nextArticle =
    todayIndex >= 0 && todayIndex < allToday.length - 1 ? allToday[todayIndex + 1] : null;

  const handleShare = async () => {
    const shareText = `[TECH DAILY] ${article.title}\n\n${article.summary}\n원문: ${article.url}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: article.title,
          text: `${article.title}\n${article.summary}`,
          url: safeUrl ?? undefined,
        });
        return;
      } catch {
        // User cancelled or share failed; fall back to clipboard below only if needed
      }
    }
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="safe-bottom-detail min-h-dvh w-full min-w-0 bg-paper">
      {/* Sticky Reading Header */}
      <header className="safe-top-sticky sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-rule bg-paper/95 px-4 pb-3 backdrop-blur-md lg:px-10 lg:py-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1 text-[13px] font-medium text-ink-secondary transition hover:bg-surface-muted hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          목록
        </button>

        <span className="truncate font-serif text-[13px] font-bold tracking-[0.06em] text-ink lg:text-[15px]">
          TECH DAILY
        </span>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-secondary transition hover:bg-surface-muted hover:text-ink"
            aria-label="기사 공유"
          >
            {copied ? <Check className="h-4 w-4 text-accent" /> : <Share2 className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => onToggleBookmark(article)}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition hover:bg-surface-muted ${
              bookmarked ? 'text-accent' : 'text-ink-secondary'
            }`}
            aria-label={bookmarked ? '저장 취소' : '기사 저장'}
            aria-pressed={bookmarked}
          >
            <Bookmark className="h-4 w-4" fill={bookmarked ? 'currentColor' : 'none'} />
          </button>
        </div>
      </header>

      <article className="mx-auto w-full min-w-0 px-5 pt-6 lg:max-w-4xl lg:px-8 lg:pt-10">
        {/* Category & Score */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] font-bold tracking-[0.1em] text-accent uppercase">
            {category.number} · {category.label}
          </span>
          <ImportanceBadge score={article.importance} compact />
        </div>

        {/* Headline */}
        <h1 className="mt-3 break-words font-serif text-[1.55rem] font-extrabold leading-[1.35] tracking-[-0.02em] text-ink [overflow-wrap:anywhere] lg:text-[2.15rem]">
          {article.title}
        </h1>

        {article.originalTitle && article.originalTitle !== article.title && (
          <p className="mt-2 break-words text-[12.5px] leading-snug text-ink-tertiary [overflow-wrap:anywhere] lg:text-[13.5px]">
            {article.originalTitle}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 border-y border-rule py-2.5 text-[12px] text-ink-secondary">
          <span className="font-semibold text-ink">{article.source}</span>
          <span className="text-ink-tertiary">·</span>
          <span className="font-mono tabular-nums text-ink-tertiary">
            {formatGeneratedAtKst(article.publishedAt)}
          </span>
        </div>

        {((article.companies && article.companies.length > 0) ||
          (article.technologies && article.technologies.length > 0)) && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {article.companies?.map((company) => (
              <Link
                key={company}
                to={`/categories?company=${encodeURIComponent(company)}`}
                className="max-w-full break-words rounded-sm border border-rule bg-surface px-2 py-0.5 text-[11px] font-medium text-ink"
              >
                {company}
              </Link>
            ))}
            {article.technologies?.map((tech) => (
              <Link
                key={tech}
                to={`/categories?tech=${encodeURIComponent(tech)}`}
                className="max-w-full break-words rounded-sm bg-surface-muted px-2 py-0.5 text-[11px] font-medium text-ink-secondary"
              >
                # {tech}
              </Link>
            ))}
          </div>
        )}

        {/* Summary */}
        <section className="mt-6">
          <h2 className="text-[11px] font-bold tracking-[0.12em] text-ink-tertiary uppercase">
            핵심 요약
          </h2>
          <p className="mt-2.5 break-words text-[15.5px] leading-[1.78] text-ink [overflow-wrap:anywhere] lg:text-[16.5px]">
            {article.summary}
          </p>
        </section>

        {/* Key Points (Factual from Source) */}
        <section className="mt-7 min-w-0 border border-rule bg-surface p-4.5 lg:p-6">
          <h2 className="text-[11px] font-bold tracking-[0.12em] text-ink-tertiary uppercase">
            원문 확인 사실 · 주요 포인트 3가지
          </h2>
          <ul className="mt-3 space-y-3">
            {article.keyPoints.map((point, index) => (
              <li
                key={index}
                className="flex min-w-0 items-start gap-3 text-[14.5px] leading-[1.65] text-ink"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-surface-muted font-mono text-[11px] font-bold text-accent">
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">{point}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Significance Callout (AI Interpretation) */}
        <section className="mt-7 min-w-0 border-l-3 border-accent bg-accent-soft/60 px-4 py-4 lg:px-6 lg:py-5">
          <h2 className="inline-flex items-center gap-1.5 text-[12px] font-bold text-accent">
            <Lightbulb className="h-4 w-4 shrink-0" />
            AI 해석 · 왜 중요한가?
          </h2>
          <p className="mt-2 break-words text-[14.5px] leading-[1.72] text-ink [overflow-wrap:anywhere]">
            {article.significance}
          </p>
        </section>

        {/* Impact & Developer Takeaway: stacked on mobile, 2-col on desktop */}
        <div className="mt-6 space-y-4 lg:grid lg:grid-cols-2 lg:gap-4 lg:space-y-0">
          <section className="min-w-0 border border-rule bg-surface p-4.5 lg:p-5">
            <h2 className="text-[11px] font-bold tracking-[0.12em] text-ink-tertiary uppercase">
              AI 해석 · 개발자 및 산업에 미치는 영향
            </h2>
            <p className="mt-2 break-words text-[14.5px] leading-[1.72] text-ink-secondary [overflow-wrap:anywhere]">
              {article.impact}
            </p>
          </section>

          {article.developerTakeaway && (
            <section className="min-w-0 border border-rule bg-surface p-4.5 lg:p-5">
              <h2 className="text-[11px] font-bold tracking-[0.12em] text-accent uppercase">
                개발자 관점 주목 포인트
              </h2>
              <p className="mt-2 break-words text-[14px] leading-[1.7] text-ink [overflow-wrap:anywhere]">
                {article.developerTakeaway}
              </p>
            </section>
          )}
        </div>

        {/* Original Article Link */}
        {safeUrl && (
          <div className="mt-8">
            <a
              href={safeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 bg-ink px-5 py-3.5 text-[14.5px] font-semibold text-paper transition hover:opacity-90"
            >
              <span>원문 기사 보기</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" />
            </a>
            <p className="mt-2 break-all text-center font-mono text-[11px] text-ink-tertiary">
              {new URL(safeUrl).hostname.replace(/^www\./, '')}
            </p>
          </div>
        )}

        {/* Prev / Next Navigation */}
        {(prevArticle || nextArticle) && (
          <nav
            className="mt-8 grid grid-cols-2 gap-3 border-t border-rule pt-5"
            aria-label="이전 및 다음 기사"
          >
            <div className="min-w-0">
              {prevArticle && (
                <Link
                  to={`/news/${encodeURIComponent(prevArticle.id)}`}
                  className="block min-w-0 rounded-sm border border-rule bg-surface p-3 transition hover:border-rule-strong"
                >
                  <span className="inline-flex items-center gap-0.5 text-[11px] text-ink-tertiary">
                    <ChevronLeft className="h-3.5 w-3.5 shrink-0" />
                    이전 기사
                  </span>
                  <p className="mt-1 line-clamp-2 break-words font-serif text-[12.5px] font-bold leading-snug text-ink [overflow-wrap:anywhere]">
                    {prevArticle.title}
                  </p>
                </Link>
              )}
            </div>
            <div className="min-w-0">
              {nextArticle && (
                <Link
                  to={`/news/${encodeURIComponent(nextArticle.id)}`}
                  className="block min-w-0 rounded-sm border border-rule bg-surface p-3 text-right transition hover:border-rule-strong"
                >
                  <span className="inline-flex items-center gap-0.5 text-[11px] text-ink-tertiary">
                    다음 기사
                    <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                  </span>
                  <p className="mt-1 line-clamp-2 break-words font-serif text-[12.5px] font-bold leading-snug text-ink [overflow-wrap:anywhere]">
                    {nextArticle.title}
                  </p>
                </Link>
              )}
            </div>
          </nav>
        )}
      </article>
    </div>
  );
}
