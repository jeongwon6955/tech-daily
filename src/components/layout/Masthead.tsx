import { RefreshCw } from 'lucide-react';
import { formatEditionDate, formatGeneratedAtKst } from '../../utils/date';

interface MastheadProps {
  editionDate?: string;
  generatedAt?: string;
  nextUpdateAt?: string;
  readingTimeMinutes?: number;
  isSample?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
}

export function Masthead({
  editionDate,
  generatedAt,
  nextUpdateAt,
  readingTimeMinutes,
  isSample = false,
  refreshing = false,
  onRefresh,
}: MastheadProps) {
  const formatted = editionDate ? formatEditionDate(editionDate) : null;
  const shortWeekday = formatted?.weekdayKo ? formatted.weekdayKo.slice(0, 1) : '';
  const updatedLabel = generatedAt ? formatGeneratedAtKst(generatedAt).slice(6) : '';
  const nextLabel = nextUpdateAt ? formatGeneratedAtKst(nextUpdateAt).slice(6) : '';

  return (
    <header className="safe-top-header bg-paper px-5 pb-3 lg:px-10 lg:pt-8 lg:pb-4">
      <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-ink-tertiary lg:text-[12px]">
        <span className="min-w-0 truncate font-mono tabular-nums text-ink-secondary">
          {formatted ? `${formatted.dotted} (${shortWeekday})` : '오늘의 브리핑'}
        </span>
        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-rule text-ink-secondary transition hover:border-rule-strong hover:text-ink disabled:opacity-50"
            aria-label="최신 브리핑 새로고침"
            title="최신 브리핑 새로고침"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        )}
      </div>

      <div className="my-3 text-center lg:my-4">
        <h1 className="font-serif text-[2.15rem] font-extrabold leading-none tracking-[-0.03em] text-ink lg:text-[3.4rem]">
          TECH DAILY
        </h1>
        <p className="mt-2 hidden text-[12px] tracking-[0.18em] text-ink-tertiary uppercase sm:block lg:text-[12.5px]">
          AI &amp; Software Intelligence Briefing
        </p>
      </div>

      <div className="newspaper-double-rule mt-3" aria-hidden="true" />

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11.5px] text-ink-tertiary lg:mt-3 lg:text-[12.5px]">
        <span className="font-mono tabular-nums">
          {isSample
            ? '샘플 에디션'
            : updatedLabel
              ? `갱신 ${updatedLabel}`
              : '브리핑 준비 중'}
          {nextLabel ? (
            <span className="hidden lg:inline"> · 다음 {nextLabel}</span>
          ) : null}
        </span>
        <span className="font-mono tabular-nums text-ink-secondary">
          {readingTimeMinutes ? `읽기 약 ${readingTimeMinutes}분` : ''}
        </span>
      </div>
    </header>
  );
}
