import { useEffect, useState } from 'react';

interface TimezoneEntry {
  key: string;
  label: string;
  timeZone: string;
}

const TIMEZONES: readonly TimezoneEntry[] = [
  { key: 'seoul', label: '서울', timeZone: 'Asia/Seoul' },
  { key: 'ny', label: '뉴욕', timeZone: 'America/New_York' },
  { key: 'la', label: 'LA', timeZone: 'America/Los_Angeles' },
] as const;

function formatClock(date: Date, timeZone: string): { date: string; time: string } {
  const datePart = new Intl.DateTimeFormat('en-US', {
    timeZone,
    month: 'numeric',
    day: 'numeric',
  }).format(date);

  const timePart = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);

  return { date: datePart, time: timePart };
}

export function WorldClockBar() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section
      className="min-w-0 border-y border-rule bg-surface-muted/45 px-3 py-3.5 lg:border lg:px-6 lg:py-4.5"
      aria-label="세계 시각"
    >
      <div className="grid grid-cols-3 divide-x divide-rule">
        {TIMEZONES.map((tz) => {
          const { date, time } = formatClock(now, tz.timeZone);
          return (
            <div
              key={tz.key}
              className="flex min-w-0 flex-col items-center justify-center gap-0.5 px-2 lg:flex-row lg:gap-3"
            >
              <span className="truncate text-[12px] font-semibold text-ink-secondary lg:text-[13px]">
                {tz.label}
              </span>
              <span className="font-mono text-[1.25rem] font-extrabold leading-tight tracking-tight text-ink tabular-nums sm:text-[1.4rem] lg:text-[1.65rem]">
                {time}
              </span>
              <span className="font-mono text-[11px] text-ink-tertiary tabular-nums lg:text-[12px]">
                {date}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
