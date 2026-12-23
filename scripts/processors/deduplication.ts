import type { RawArticle, SourceTier } from '../types.ts';

const TRACKING_PARAMS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'ref',
  'source',
  'fbclid',
  'gclid',
  'mc_cid',
  'mc_eid',
];

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'for', 'to', 'of', 'in', 'on', 'with',
  'by', 'is', 'are', 'as', 'at', 'from', 'how', 'why', 'what', 'new',
  'into', 'its', 'that', 'this', 'your', 'our', 'will', 'can', 'about',
]);

const TIER_WEIGHT: Record<SourceTier, number> = {
  official: 3,
  media: 2,
  community: 1,
};

export function canonicalizeUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    parsed.hash = '';
    for (const key of TRACKING_PARAMS) {
      parsed.searchParams.delete(key);
    }
    const cleanPath = parsed.pathname.replace(/\/+$/, '') || '/';
    return `${parsed.hostname.replace(/^www\./, '').toLowerCase()}${cleanPath}${parsed.search}`;
  } catch {
    return rawUrl.trim().toLowerCase();
  }
}

function tokenizeTitle(title: string): Set<string> {
  const normalized = title
    .toLowerCase()
    .replace(/[^a-z0-9가-힣\s]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length >= 2 && !STOP_WORDS.has(token));
  return new Set(normalized);
}

function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  for (const token of a) {
    if (b.has(token)) intersection += 1;
  }
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

function articleQualityRank(article: RawArticle): number {
  return TIER_WEIGHT[article.tier] * 1000 + article.snippet.length;
}

/**
 * Deduplicates articles by canonical URL first, then by title token Jaccard similarity.
 * When two sources report the same event, keeps the higher-tier / richer article.
 */
export function deduplicateArticles(
  articles: RawArticle[],
  similarityThreshold = 0.58,
): RawArticle[] {
  const sorted = [...articles].sort((a, b) => articleQualityRank(b) - articleQualityRank(a));

  const seenUrls = new Set<string>();
  const keptTokens: Set<string>[] = [];
  const kept: RawArticle[] = [];

  for (const article of sorted) {
    const canonical = canonicalizeUrl(article.url);
    if (seenUrls.has(canonical)) continue;

    const tokens = tokenizeTitle(article.title);
    const isSimilar = keptTokens.some(
      (existing) => jaccardSimilarity(tokens, existing) >= similarityThreshold,
    );
    if (isSimilar) continue;

    seenUrls.add(canonical);
    keptTokens.push(tokens);
    kept.push(article);
  }

  // Sort back chronologically (newest first)
  return kept.sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );
}
