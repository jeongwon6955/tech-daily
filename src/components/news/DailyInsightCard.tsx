import { Clock, Sparkles } from 'lucide-react';
import type { DailyInsight } from '../../types/news';

interface DailyInsightCardProps {
  insight: DailyInsight;
  readingTimeMinutes: number;
  totalArticles: number;
  isSample?: boolean;
}

export function DailyInsightCard({
  insight,
  readingTimeMinutes,
  totalArticles,
  isSample = false,
}: DailyInsightCardProps) {
  return (
    <section
      className="min-w-0 overflow-hidden border border-rule bg-surface p-5 shadow-[0_1px_2px_rgba(20,20,19,0.03)] lg:p-7"
      aria-label="오늘의 종합 인사이트"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex min-w-0 items-center gap-1.5 text-[11px] font-bold tracking-[0.08em] text-accent uppercase">
          <Sparkles className="h-3.5 w-3.5 shrink-0" />
          오늘의 기술적 인사이트
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] text-ink-tertiary tabular-nums">
          <Clock className="h-3 w-3" />
          {readingTimeMinutes}분 · {totalArticles}건
        </span>
      </div>

      <h2 className="mt-3 break-words font-serif text-[1.3rem] font-bold leading-[1.35] tracking-[-0.015em] text-ink [overflow-wrap:anywhere] lg:text-[1.6rem]">
        {insight.headline}
      </h2>

      <p className="mt-2.5 break-words text-[14px] leading-[1.7] text-ink-secondary [overflow-wrap:anywhere] lg:text-[15px]">
        {insight.summary}
      </p>

      {insight.keyTakeaways && insight.keyTakeaways.length > 0 && (
        <ul className="mt-3.5 space-y-1.5 border-t border-rule pt-3 lg:space-y-2 lg:pt-4">
          {insight.keyTakeaways.map((point, index) => (
            <li
              key={index}
              className="flex min-w-0 items-start gap-2 text-[13px] leading-[1.55] text-ink lg:text-[14px]"
            >
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
              <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">{point}</span>
            </li>
          ))}
        </ul>
      )}

      {insight.focusForDevelopers && (
        <div className="mt-3.5 break-words border-l-2 border-accent bg-surface-muted/60 px-3 py-2 text-[12.5px] leading-[1.55] text-ink-secondary [overflow-wrap:anywhere] lg:px-4 lg:py-3 lg:text-[13.5px]">
          <span className="mr-1.5 font-semibold text-ink">개발자 주목:</span>
          {insight.focusForDevelopers}
        </div>
      )}

      {insight.themes.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-rule pt-3">
          {insight.themes.map((theme) => (
            <span
              key={theme}
              className="max-w-full break-words rounded-sm bg-surface-muted px-2 py-0.5 text-[11px] font-medium text-ink-secondary [overflow-wrap:anywhere]"
            >
              # {theme}
            </span>
          ))}
        </div>
      )}

      {isSample && (
        <p className="mt-3 border-t border-dashed border-rule pt-2.5 text-[11.5px] leading-relaxed text-ink-tertiary">
          안내: 현재 화면은 초기 구성 확인용 샘플 데이터입니다. GitHub Secrets에{' '}
          <code className="font-mono text-ink-secondary">GEMINI_API_KEY</code>를 등록하면 자동 수집된 실제 브리핑으로 교체됩니다.
        </p>
      )}
    </section>
  );
}
