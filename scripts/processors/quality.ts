import type { CandidateArticle, RawArticle } from '../types.ts';
import {
  categorizeArticle,
  detectCompanies,
  detectTechnologies,
} from './categorization.ts';

const LOW_SIGNAL_PATTERNS = [
  /\b(sponsored|advertisement|promo|discount code|coupon|giveaway|webinar registration)\b/i,
  /^(ask hn|tell hn|show hn:\s*my)\b/i,
];

function isLowSignal(article: RawArticle): boolean {
  if (article.title.length < 12) return true;
  if (LOW_SIGNAL_PATTERNS.some((pattern) => pattern.test(article.title))) return true;
  return false;
}

export interface FilterResult {
  filtered: RawArticle[];
  effectiveLookbackHours: number;
}

/**
 * Filters articles by recency and basic editorial quality.
 * If too few articles match LOOKBACK_HOURS (e.g., quiet weekend morning),
 * automatically expands once up to 48 hours.
 */
export function filterFreshQualityArticles(
  articles: RawArticle[],
  lookbackHours: number,
  minDesiredCount = 15,
): FilterResult {
  const now = Date.now();
  const qualityPool = articles.filter((a) => !isLowSignal(a));

  const withinHours = (hours: number) => {
    const cutoff = now - hours * 60 * 60 * 1000;
    return qualityPool.filter((article) => {
      const time = new Date(article.publishedAt).getTime();
      return !Number.isNaN(time) && time >= cutoff && time <= now + 6 * 60 * 60 * 1000;
    });
  };

  let effectiveLookbackHours = lookbackHours;
  let filtered = withinHours(lookbackHours);

  if (filtered.length < minDesiredCount && lookbackHours < 48) {
    const expanded = withinHours(48);
    if (expanded.length > filtered.length) {
      effectiveLookbackHours = 48;
      filtered = expanded;
    }
  }

  if (filtered.length < 5 && qualityPool.length >= 5) {
    effectiveLookbackHours = 72;
    filtered = qualityPool.slice(0, 40);
  }

  return { filtered, effectiveLookbackHours };
}

/**
 * Computes strictly factual mention counts across the deduplicated fresh pool.
 */
export function computeRealCounts(articles: RawArticle[]): {
  companyCounts: Record<string, number>;
  techCounts: Record<string, number>;
} {
  const companyCounts: Record<string, number> = {};
  const techCounts: Record<string, number> = {};

  for (const article of articles) {
    for (const company of detectCompanies(article)) {
      companyCounts[company] = (companyCounts[company] ?? 0) + 1;
    }
    for (const tech of detectTechnologies(article)) {
      techCounts[tech] = (techCounts[tech] ?? 0) + 1;
    }
  }

  return { companyCounts, techCounts };
}

/**
 * Selects a balanced candidate set (news + security + US developer communities)
 * to keep Gemini free-tier token usage lean while maximizing intelligence coverage.
 */
export function selectCandidatesForAI(
  articles: RawArticle[],
  maxCandidates = 42,
): CandidateArticle[] {
  const officialAndMedia = articles
    .filter((a) => !a.isCommunity)
    .sort((a, b) => {
      const tierDiff = (a.tier === 'official' ? 0 : 1) - (b.tier === 'official' ? 0 : 1);
      if (tierDiff !== 0) return tierDiff;
      return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
    });

  const securityItems = officialAndMedia.filter(
    (a) => categorizeArticle(a) === 'security-infrastructure',
  );
  const communityItems = articles
    .filter((a) => Boolean(a.isCommunity))
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  const picked: RawArticle[] = [];
  const pickedUrls = new Set<string>();
  const perSourceCount = new Map<string, number>();

  const tryAdd = (article: RawArticle, capPerSource = 3) => {
    if (picked.length >= maxCandidates) return;
    if (pickedUrls.has(article.url)) return;
    const count = perSourceCount.get(article.source) ?? 0;
    if (count >= capPerSource) return;
    perSourceCount.set(article.source, count + 1);
    pickedUrls.add(article.url);
    picked.push(article);
  };

  // Reserve guaranteed slots for security watch & US developer communities
  for (const item of securityItems.slice(0, 8)) tryAdd(item, 2);
  for (const item of communityItems) {
    if (picked.filter((p) => p.isCommunity).length >= 12) break;
    tryAdd(item, 2);
  }
  // Fill remaining with highest-tier AI/software news
  for (const item of officialAndMedia) tryAdd(item, 3);
  for (const item of communityItems) tryAdd(item, 3);

  return picked.map((article, index) => ({
    ...article,
    id: `c${String(index + 1).padStart(2, '0')}`,
    suggestedCategory: categorizeArticle(article),
    detectedCompanies: detectCompanies(article),
    detectedTechnologies: detectTechnologies(article),
  }));
}
