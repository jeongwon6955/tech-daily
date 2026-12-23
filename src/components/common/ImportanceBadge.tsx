interface ImportanceBadgeProps {
  score: number;
  compact?: boolean;
}

export function ImportanceBadge({ score, compact = false }: ImportanceBadgeProps) {
  const isCritical = score >= 90;
  const isHigh = score >= 80;

  const toneClass = isCritical
    ? 'bg-accent text-white'
    : isHigh
      ? 'bg-accent-soft text-accent'
      : 'bg-surface-muted text-ink-secondary';

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-sm font-mono font-semibold tabular-nums ${
        compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]'
      } ${toneClass}`}
      aria-label={`중요도 ${score}점`}
    >
      <span>{isCritical ? '핵심' : '중요'}</span>
      <span>{score}</span>
    </span>
  );
}
