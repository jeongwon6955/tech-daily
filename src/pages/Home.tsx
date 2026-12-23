import { AlertCircle, ArrowUpRight, ChevronRight, ShieldAlert, TrendingUp, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingEdition } from '../components/common/LoadingEdition';
import { Masthead } from '../components/layout/Masthead';
import { DailyInsightCard } from '../components/news/DailyInsightCard';
import { NewsCard } from '../components/news/NewsCard';
import type { AnalyzedArticle, CategoryId, DailyNewsPayload, RiskLevel } from '../types/news';
import { CATEGORIES, getCategoryMeta } from '../utils/categories';
import { getSafeExternalUrl } from '../utils/url';

const WATCHED_COMPANIES = [
  'OpenAI',
  'Google',
  'Anthropic',
  'Meta',
  'Microsoft',
  'NVIDIA',
  'xAI',
  'Mistral AI',
  'DeepSeek',
  'Perplexity',
];

const RISK_LABELS: Record<RiskLevel, { label: string; className: string }> = {
  critical: { label: 'Critical', className: 'bg-accent text-white' },
  high: { label: 'High', className: 'bg-accent-soft text-accent' },
  medium: { label: 'Medium', className: 'bg-surface-muted text-ink-secondary' },
  low: { label: 'Low', className: 'bg-surface-muted text-ink-tertiary' },
};

interface HomeProps {
  data: DailyNewsPayload | null;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  onRefresh: () => void;
  interestedCategories: CategoryId[];
  isBookmarked: (id: string) => boolean;
  onToggleBookmark: (article: AnalyzedArticle) => void;
}

export function Home({
  data,
  loading,
  refreshing,
  error,
  onRefresh,
  interestedCategories,
  isBookmarked,
  onToggleBookmark,
}: HomeProps) {
  const isSample = data?.model === 'sample-seed';

  const filteredArticles = (data?.articles ?? []).filter((article) =>
    interestedCategories.includes(article.category),
  );
  const displayPool = filteredArticles.length > 0 ? filteredArticles : (data?.articles ?? []);
  const sortedByImportance = [...displayPool].sort((a, b) => b.importance - a.importance);

  const topFive = sortedByImportance.slice(0, 5);
  const moreStories = sortedByImportance.slice(5);

  const companyCounts = data?.companyCounts ?? {};
  const visibleCompanies = WATCHED_COMPANIES.filter((name) => (companyCounts[name] ?? 0) > 0);
  const trendingTechs = data?.trendingTechnologies ?? [];
  const communityPulse = data?.communityPulse ?? [];
  const securityWatch = data?.securityWatch ?? [];

  return (
    <div className="pb-6">
      <Masthead
        editionDate={data?.editionDate}
        generatedAt={data?.generatedAt}
        nextUpdateAt={data?.nextUpdateAt}
        readingTimeMinutes={data?.readingTimeMinutes}
        isSample={isSample}
        refreshing={refreshing}
        onRefresh={onRefresh}
      />

      {loading && !data && <LoadingEdition />}

      {!loading && !data && error && (
        <EmptyState
          icon={<AlertCircle className="h-5 w-5" />}
          title="브리핑을 불러오지 못했습니다"
          description={error}
          action={
            <button
              type="button"
              onClick={onRefresh}
              className="rounded-sm bg-ink px-4 py-2 text-sm font-medium text-paper transition hover:opacity-90"
            >
              다시 시도
            </button>
          }
        />
      )}

      {data && (
        <main className="px-5 pt-4 space-y-6">
          {error && (
            <div className="flex items-center justify-between gap-3 border border-accent/30 bg-accent-soft px-3.5 py-2.5 text-xs text-accent">
              <span>최신 데이터 확인 실패: 이전 브리핑을 표시 중입니다.</span>
              <button type="button" onClick={onRefresh} className="shrink-0 font-semibold underline">
                재시도
              </button>
            </div>
          )}

          <DailyInsightCard
            insight={data.dailyInsight}
            readingTimeMinutes={data.readingTimeMinutes}
            totalArticles={data.articles.length}
            isSample={isSample}
          />

          {/* Quick Category Pills */}
          <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
            {CATEGORIES.map((category) => {
              const count = data.articles.filter((a) => a.category === category.id).length;
              return (
                <Link
                  key={category.id}
                  to={`/categories?c=${category.id}`}
                  className="shrink-0 rounded-full border border-rule bg-surface px-3 py-1.5 text-[12px] font-medium text-ink-secondary transition hover:border-rule-strong hover:text-ink"
                >
                  {category.shortLabel}
                  <span className="ml-1 font-mono text-[11px] text-ink-tertiary tabular-nums">
                    {count}
                  </span>
                </Link>
              );
            })}
          </div>

          {/* Section 1: Top 5 Essential News */}
          <section aria-labelledby="top-news-heading">
            <div className="flex items-baseline justify-between border-b-2 border-rule-strong pb-2">
              <h2
                id="top-news-heading"
                className="font-serif text-[1.12rem] font-bold tracking-[-0.01em] text-ink"
              >
                오늘의 핵심 뉴스 5선
              </h2>
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-tertiary">
                Top Picks
              </span>
            </div>

            <div>
              {topFive.map((article, index) => (
                <NewsCard
                  key={article.id}
                  article={article}
                  rank={index + 1}
                  variant={index === 0 ? 'lead' : 'standard'}
                  bookmarked={isBookmarked(article.id)}
                  onToggleBookmark={onToggleBookmark}
                />
              ))}
            </div>
          </section>

          {/* Section 2: AI Company Watch (real counts from collected data) */}
          {visibleCompanies.length > 0 && (
            <section aria-labelledby="company-watch-heading">
              <div className="flex items-baseline justify-between border-b-2 border-rule-strong pb-2">
                <h2
                  id="company-watch-heading"
                  className="font-serif text-[1.05rem] font-bold text-ink"
                >
                  주요 AI 기업 동향
                </h2>
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-tertiary">
                  Company Watch
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {visibleCompanies.map((company) => (
                  <Link
                    key={company}
                    to={`/categories?company=${encodeURIComponent(company)}`}
                    className="inline-flex items-center gap-1.5 border border-rule bg-surface px-3 py-1.5 text-[12px] font-medium text-ink transition hover:border-rule-strong"
                  >
                    <span>{company}</span>
                    <span className="font-mono text-[11px] text-accent tabular-nums">
                      {companyCounts[company]}
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Section 3: Trending Technologies */}
          {trendingTechs.length > 0 && (
            <section aria-labelledby="trending-tech-heading">
              <div className="flex items-baseline justify-between border-b-2 border-rule-strong pb-2">
                <h2
                  id="trending-tech-heading"
                  className="inline-flex items-center gap-1.5 font-serif text-[1.05rem] font-bold text-ink"
                >
                  <TrendingUp className="h-4 w-4 text-accent" />
                  주목할 기술 트렌드
                </h2>
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-tertiary">
                  Trending
                </span>
              </div>
              <div className="divide-y divide-rule border border-rule bg-surface mt-3">
                {trendingTechs.map((tech) => (
                  <Link
                    key={tech.name}
                    to={`/categories?tech=${encodeURIComponent(tech.name)}`}
                    className="block p-3.5 transition hover:bg-surface-muted/40"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-serif text-[14.5px] font-bold text-ink">
                        {tech.name}
                      </span>
                      <span className="font-mono text-[11px] text-accent tabular-nums">
                        관련 {tech.articleCount}건
                      </span>
                    </div>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-ink-secondary">
                      {tech.change}
                    </p>
                    <p className="mt-1 text-[12px] leading-relaxed text-ink-tertiary">
                      {tech.whyTrending}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Section 4: Developer Community Pulse (US communities translated to Korean) */}
          {communityPulse.length > 0 && (
            <section aria-labelledby="community-pulse-heading">
              <div className="flex items-baseline justify-between border-b-2 border-rule-strong pb-2">
                <h2
                  id="community-pulse-heading"
                  className="inline-flex items-center gap-1.5 font-serif text-[1.05rem] font-bold text-ink"
                >
                  <Users className="h-4 w-4 text-accent" />
                  미국 개발자 커뮤니티 동향
                </h2>
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-tertiary">
                  Pulse
                </span>
              </div>
              <div className="divide-y divide-rule">
                {communityPulse.map((item) => {
                  const safeUrl = getSafeExternalUrl(item.url);
                  return (
                    <article key={item.id} className="py-3.5">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-mono font-semibold text-accent">
                          {item.community}
                        </span>
                        {safeUrl && (
                          <a
                            href={safeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-0.5 text-ink-tertiary hover:text-ink"
                          >
                            원문
                            <ArrowUpRight className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                      <h3 className="mt-1 font-serif text-[15px] font-bold leading-snug text-ink">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-[13px] leading-relaxed text-ink-secondary">
                        {item.summary}
                      </p>
                      <p className="mt-1.5 text-[12px] leading-relaxed text-ink-tertiary">
                        <span className="font-semibold text-ink-secondary">주목 이유: </span>
                        {item.whyDevelopersCare}
                      </p>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* Section 5: Security Watch */}
          {securityWatch.length > 0 && (
            <section aria-labelledby="security-watch-heading">
              <div className="flex items-baseline justify-between border-b-2 border-rule-strong pb-2">
                <h2
                  id="security-watch-heading"
                  className="inline-flex items-center gap-1.5 font-serif text-[1.05rem] font-bold text-ink"
                >
                  <ShieldAlert className="h-4 w-4 text-accent" />
                  보안 동향
                </h2>
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-tertiary">
                  Security
                </span>
              </div>
              <div className="mt-3 space-y-2.5">
                {securityWatch.map((item) => {
                  const risk = RISK_LABELS[item.riskLevel] ?? RISK_LABELS.medium;
                  const safeUrl = getSafeExternalUrl(item.url);
                  return (
                    <article key={item.id} className="border border-rule bg-surface p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`rounded-sm px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${risk.className}`}
                          >
                            {risk.label}
                          </span>
                          <span className="truncate text-[11px] text-ink-tertiary">
                            {item.affectedScope}
                          </span>
                        </div>
                        {safeUrl && (
                          <a
                            href={safeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex shrink-0 items-center gap-0.5 text-[11px] text-ink-tertiary hover:text-ink"
                          >
                            원문
                            <ArrowUpRight className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                      <h3 className="mt-1.5 font-serif text-[14.5px] font-bold leading-snug text-ink">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-[12.5px] leading-relaxed text-ink-secondary">
                        {item.summary}
                      </p>
                      <p className="mt-1.5 text-[11px] text-ink-tertiary">{item.source}</p>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* Section 6: More Briefings */}
          {moreStories.length > 0 && (
            <section aria-labelledby="more-news-heading">
              <div className="flex items-baseline justify-between border-b border-rule-strong pb-2">
                <h2
                  id="more-news-heading"
                  className="font-serif text-[1.05rem] font-bold text-ink"
                >
                  함께 읽을 브리핑
                </h2>
                <Link
                  to="/categories"
                  className="inline-flex items-center gap-0.5 text-[12px] font-medium text-ink-secondary hover:text-accent"
                >
                  전체 보기
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div>
                {moreStories.map((article) => (
                  <NewsCard
                    key={article.id}
                    article={article}
                    bookmarked={isBookmarked(article.id)}
                    onToggleBookmark={onToggleBookmark}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Subtle Edition Footer */}
          <footer className="border-t border-rule pt-4 pb-2 text-center text-[11px] leading-relaxed text-ink-tertiary">
            {filteredArticles.length === 0 && (
              <p className="mb-1 text-accent">
                관심 분야와 일치하는 기사가 적어 전체 브리핑을 표시합니다.
              </p>
            )}
            <p>
              수집 범위 최근 {data.lookbackHours}시간 · 출처 {data.stats.sourcesSucceeded}/
              {data.stats.sourcesChecked} · AI 모델{' '}
              <span className="font-mono">{data.model}</span>
            </p>
            {interestedCategories.length < CATEGORIES.length && (
              <p className="mt-0.5">
                관심 분야:{' '}
                {interestedCategories.map((id) => getCategoryMeta(id).shortLabel).join(' · ')}
              </p>
            )}
          </footer>
        </main>
      )}
    </div>
  );
}
