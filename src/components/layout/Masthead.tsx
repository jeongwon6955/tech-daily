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

  return (
    <header className="safe-top bg-paper px-5 pt-4 pb-2">
      <div className="flex items-center justify-between text-[11px] font-medium tracking-[0.14em] text-ink-tertiary uppercase">
        <span className="font-mono text-accent font-semibold">DAILY EDITION</span>
        <div className="flex items-center gap-2.5">
          {formatted && (
            <span className="font-mono tabular-nums">
              {formatted.dotted} {formatted.weekdayEn}
            </span>
          )}
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-rule text-ink-secondary transition hover:border-rule-strong hover:text-ink disabled:opacity-50"
              aria-label="최신 브리핑 새로고침"
              title="최신 브리핑 새로고침"
            >
              <RefreshCw className={`h-3 w-3 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          )}
        </div>
      </div>

      <div className="my-2 text-center">
        <h1 className="font-serif text-[2.15rem] font-extrabold leading-none tracking-[-0.03em] text-ink">
          TECH DAILY
        </h1>
        <p className="mt-1.5 text-[11px] tracking-[0.18em] text-ink-tertiary uppercase">
          AI &amp; Software Intelligence Briefing
        </p>
      </div>

      <div className="newspaper-double-rule mt-2.5" aria-hidden="true" />

      <div className="mt-2 flex items-center justify-between text-[11.5px] text-ink-secondary">
        <span>
          {formatted ? `${formatted.dotted} ${formatted.weekdayKo} 조간` : '오늘의 기술 브리핑'}
        </span>
        <span className="font-mono tabular-nums">
          {isSample
            ? '샘플 에디션'
            : readingTimeMinutes
              ? `예상 읽기 시간 ${readingTimeMinutes}분`
              : '브리핑 준비 중'}
        </span>
      </div>

      {(generatedAt || nextUpdateAt) && (
        <div className="mt-1 flex items-center justify-between gap-2 text-[10.5px] text-ink-tertiary font-mono tabular-nums">
          <span>
            {generatedAt ? `갱신 ${formatGeneratedAtKst(generatedAt).slice(6)}` : ''}
          </span>
          <span>
            {nextUpdateAt
              ? `다음 갱신 ${formatGeneratedAtKst(nextUpdateAt).slice(6)}`
              : '매일 07:30 자동 갱신'}
          </span>
        </div>
      )}
    </header>
  );
}
