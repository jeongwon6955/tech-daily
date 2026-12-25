const KOREAN_WEEKDAYS = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
const ENGLISH_WEEKDAYS = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

export function formatEditionDate(editionDate: string): {
  dotted: string;
  weekdayKo: string;
  weekdayEn: string;
} {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(editionDate);
  if (!match) {
    return { dotted: editionDate, weekdayKo: '', weekdayEn: 'DAILY' };
  }
  const [, year, month, day] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  return {
    dotted: `${year}.${month}.${day}`,
    weekdayKo: KOREAN_WEEKDAYS[date.getDay()] ?? '',
    weekdayEn: ENGLISH_WEEKDAYS[date.getDay()] ?? 'DAILY',
  };
}

export function formatPublishedTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';

  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60_000);
  if (diffMin >= 0 && diffMin < 60) return `${Math.max(1, diffMin)}분 전`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour >= 0 && diffHour < 24) return `${diffHour}시간 전`;

  return new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

export function formatGeneratedAtKst(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

export function getTodayKstDateString(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export function isBriefingOverdue(
  editionDate: string,
  nextUpdateAt: string | undefined,
  now = new Date(),
): boolean {
  const todayKst = getTodayKstDateString(now);
  if (editionDate >= todayKst) return false;
  if (!nextUpdateAt) return true;
  const nextUpdateMs = Date.parse(nextUpdateAt);
  if (Number.isNaN(nextUpdateMs)) return true;
  return now.getTime() > nextUpdateMs;
}
