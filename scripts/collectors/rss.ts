import Parser from 'rss-parser';
import type { FeedSource, RawArticle } from '../types.ts';

const parser = new Parser({
  timeout: 10_000,
  headers: {
    'User-Agent': 'TECH-DAILY-BriefingBot/1.0 (+https://github.com/)',
    Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9',
  },
});

const REQUEST_TIMEOUT_MS = 10_000;
const MAX_SNIPPET_LENGTH = 480;

/**
 * Strips HTML tags, decodes common entities, removes control characters,
 * and truncates external text so untrusted RSS snippets stay clean and safe.
 */
export function sanitizeText(input: string | undefined, maxLength = MAX_SNIPPET_LENGTH): string {
  if (!input) return '';
  return input
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export function validateArticleUrl(rawUrl: string | undefined): string | null {
  if (!rawUrl) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    if (parsed.username || parsed.password) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

async function fetchSingleFeed(source: FeedSource): Promise<RawArticle[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(source.url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'TECH-DAILY:v1.0 (personal AI/software news briefing reader)',
        Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.5',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const xml = await response.text();
    const feed = await parser.parseString(xml);
    const limit = source.maxItems ?? 8;

    const articles: RawArticle[] = [];
    for (const item of (feed.items ?? []).slice(0, limit)) {
      const url = validateArticleUrl(item.link ?? item.guid);
      const title = sanitizeText(item.title, 200);
      if (!url || !title) continue;

      const publishedRaw = item.isoDate ?? item.pubDate;
      const publishedDate = publishedRaw ? new Date(publishedRaw) : new Date();
      const publishedAt = Number.isNaN(publishedDate.getTime())
        ? new Date().toISOString()
        : publishedDate.toISOString();

      const snippetSource =
        item.contentSnippet ??
        (typeof item.summary === 'string' ? item.summary : undefined) ??
        item.content;

      articles.push({
        title,
        source: source.name,
        url,
        publishedAt,
        snippet: sanitizeText(snippetSource, MAX_SNIPPET_LENGTH),
        defaultCategory: source.defaultCategory,
        tier: source.tier,
        language: source.language,
        isCommunity: source.isCommunity,
        communityLabel: source.communityLabel,
      });
    }

    return articles;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Fetches rising GitHub repositories (past 7 days) as an Open Source signal
 * using GitHub's public unauthenticated Search API. Fails gracefully on rate limit.
 */
async function fetchGitHubTrendingRepos(): Promise<RawArticle[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const endpoint = `https://api.github.com/search/repositories?q=created:>${since}+stars:>200&sort=stars&order=desc&per_page=5`;

    const response = await fetch(endpoint, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'TECH-DAILY-BriefingBot/1.0',
        Accept: 'application/vnd.github+json',
      },
    });
    if (!response.ok) return [];

    const data = (await response.json()) as {
      items?: Array<{
        full_name?: string;
        html_url?: string;
        description?: string | null;
        stargazers_count?: number;
        language?: string | null;
        created_at?: string;
      }>;
    };

    const items: RawArticle[] = [];
    for (const repo of data.items ?? []) {
      const url = validateArticleUrl(repo.html_url);
      if (!url || !repo.full_name) continue;
      const lang = repo.language ? ` · ${repo.language}` : '';
      const stars = typeof repo.stargazers_count === 'number' ? `★${repo.stargazers_count}` : '';
      const desc = sanitizeText(repo.description ?? '', 320);

      items.push({
        title: `GitHub Trending: ${repo.full_name} (${stars}${lang})`,
        source: 'GitHub Trending',
        url,
        publishedAt: repo.created_at ?? new Date().toISOString(),
        snippet: desc || `Rising open-source repository on GitHub with ${stars} stars.`,
        defaultCategory: 'open-source',
        tier: 'community',
        language: 'en',
        isCommunity: true,
        communityLabel: 'GitHub Trending',
      });
    }
    return items;
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

export interface CollectionResult {
  articles: RawArticle[];
  sourcesChecked: number;
  sourcesSucceeded: number;
}

export async function collectAllSources(sources: FeedSource[]): Promise<CollectionResult> {
  const results = await Promise.allSettled(sources.map((s) => fetchSingleFeed(s)));

  let sourcesSucceeded = 0;
  const articles: RawArticle[] = [];

  results.forEach((result, idx) => {
    const src = sources[idx];
    if (result.status === 'fulfilled') {
      sourcesSucceeded += 1;
      articles.push(...result.value);
      console.log(`  [OK] ${src.name}: ${result.value.length} items`);
    } else {
      const reason = result.reason instanceof Error ? result.reason.message : String(result.reason);
      console.warn(`  [SKIP] ${src.name}: ${reason}`);
    }
  });

  const includeCommunity = (process.env.INCLUDE_COMMUNITY ?? 'true').toLowerCase() !== 'false';
  let totalChecked = sources.length;
  if (includeCommunity) {
    totalChecked += 1;
    const trending = await fetchGitHubTrendingRepos();
    if (trending.length > 0) {
      sourcesSucceeded += 1;
      articles.push(...trending);
      console.log(`  [OK] GitHub Trending: ${trending.length} repos`);
    } else {
      console.warn('  [SKIP] GitHub Trending: unavailable or rate-limited');
    }
  }

  return { articles, sourcesChecked: totalChecked, sourcesSucceeded };
}
