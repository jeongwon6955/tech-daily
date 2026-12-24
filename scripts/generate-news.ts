import { existsSync, readFileSync } from 'node:fs';
import { mkdir, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyzeWithGemini } from './ai/gemini.ts';
import { collectAllSources } from './collectors/rss.ts';
import { getActiveSources } from './collectors/sources.ts';
import { deduplicateArticles } from './processors/deduplication.ts';
import {
  computeRealCounts,
  filterFreshQualityArticles,
  selectCandidatesForAI,
} from './processors/quality.ts';
import type { DailyNewsPayload } from './types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_PATH = path.join(ROOT_DIR, 'public', 'data', 'daily-news.json');
const ENV_PATH = path.join(ROOT_DIR, '.env');

/**
 * Loads key=value entries from local .env when present (zero dependencies).
 * Existing process.env values (e.g. GitHub Actions secrets) always take precedence.
 */
function loadLocalEnvFile(filePath: string): void {
  if (!existsSync(filePath)) return;
  const content = readFileSync(filePath, 'utf-8').replace(/^\uFEFF/, '');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const normalized = line.startsWith('export ') ? line.slice(7).trim() : line;
    const eqIndex = normalized.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = normalized.slice(0, eqIndex).trim();
    if (!key || process.env[key] !== undefined) continue;
    let value = normalized.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  }
}

loadLocalEnvFile(ENV_PATH);

function getKstDateString(date = new Date()): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(date); // YYYY-MM-DD
}

function estimateReadingTimeMinutes(articleCount: number): number {
  // Approx 35 seconds per structured briefing card + 1 min for daily insight
  return Math.max(2, Math.round(1 + articleCount * 0.55));
}

function parsePositiveInt(raw: string | undefined, fallback: number, min: number, max: number): number {
  const num = Number.parseInt(raw ?? '', 10);
  if (Number.isNaN(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

async function writeJsonAtomic(filePath: string, data: unknown): Promise<void> {
  await mkdir(path.dirname(filePath), { recursive: true });
  const tempPath = `${filePath}.tmp`;
  await writeFile(tempPath, `${JSON.stringify(data, null, 2)}\n`, 'utf-8');
  await rename(tempPath, filePath);
}

async function main(): Promise<void> {
  const dryRun =
    process.argv.includes('--dry-run') || (process.env.DRY_RUN ?? 'false').toLowerCase() === 'true';
  const lookbackHours = parsePositiveInt(process.env.LOOKBACK_HOURS, 24, 6, 72);
  const maxArticles = parsePositiveInt(process.env.MAX_ARTICLES, 10, 3, 15);
  const editionDate = getKstDateString();

  console.log(`\n=== TECH DAILY Generator (${editionDate} KST) ===`);
  console.log(`Config: lookback=${lookbackHours}h, maxArticles=${maxArticles}, dryRun=${dryRun}\n`);

  const sources = getActiveSources();
  console.log(`[1/4] Collecting from ${sources.length} RSS/Atom sources...`);
  const collection = await collectAllSources(sources);

  if (collection.articles.length === 0) {
    throw new Error('수집된 기사가 없습니다. 네트워크 또는 피드 상태를 확인하세요.');
  }

  console.log(`\n[2/4] Filtering recency & deduplicating ${collection.articles.length} raw items...`);
  const { filtered, effectiveLookbackHours } = filterFreshQualityArticles(
    collection.articles,
    lookbackHours,
  );
  const deduped = deduplicateArticles(filtered);
  const { companyCounts, techCounts } = computeRealCounts(deduped);
  const candidates = selectCandidatesForAI(deduped, 42);

  console.log(
    `  Window: ${effectiveLookbackHours}h | Fresh/Quality: ${filtered.length} | Deduped: ${deduped.length} | Candidates for AI: ${candidates.length}`,
  );
  console.log(
    `  Tracked companies: ${Object.keys(companyCounts).length} | Tracked technologies: ${Object.keys(techCounts).length}`,
  );

  if (dryRun) {
    console.log('\n[DRY_RUN] Preview of selected candidates (Gemini skipped):');
    for (const c of candidates.slice(0, 12)) {
      console.log(`  - [${c.id}] (${c.suggestedCategory}) ${c.source}: ${c.title}`);
    }
    console.log('\nDry run completed. Existing daily-news.json was not modified.');
    return;
  }

  console.log('\n[3/4] Analyzing & summarizing with Gemini API (single batched call)...');
  const analysis = await analyzeWithGemini(candidates, maxArticles, editionDate, techCounts);

  // Align displayed counts with the final selected articles so clicking any tag matches exactly
  const selectedCompanyCounts: Record<string, number> = {};
  const selectedTechCounts: Record<string, number> = {};
  for (const article of analysis.articles) {
    for (const company of article.companies ?? []) {
      selectedCompanyCounts[company] = (selectedCompanyCounts[company] ?? 0) + 1;
    }
    for (const tech of article.technologies ?? []) {
      selectedTechCounts[tech] = (selectedTechCounts[tech] ?? 0) + 1;
    }
  }
  const alignedTrendingTechnologies = analysis.trendingTechnologies
    .map((tech) => ({ ...tech, articleCount: selectedTechCounts[tech.name] ?? 0 }))
    .filter((tech) => tech.articleCount > 0)
    .sort((a, b) => b.articleCount - a.articleCount);

  const nextUpdateDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const nextEditionStr = getKstDateString(nextUpdateDate);
  const nextUpdateAt = `${nextEditionStr}T07:30:00+09:00`;

  const payload: DailyNewsPayload = {
    editionDate,
    generatedAt: new Date().toISOString(),
    nextUpdateAt,
    model: analysis.model,
    lookbackHours: effectiveLookbackHours,
    readingTimeMinutes: estimateReadingTimeMinutes(analysis.articles.length),
    dailyInsight: analysis.dailyInsight,
    articles: analysis.articles,
    companyCounts: selectedCompanyCounts,
    trendingTechnologies: alignedTrendingTechnologies,
    communityPulse: analysis.communityPulse,
    securityWatch: analysis.securityWatch,
    stats: {
      sourcesChecked: collection.sourcesChecked,
      sourcesSucceeded: collection.sourcesSucceeded,
      rawCollected: collection.articles.length,
      afterDeduplication: deduped.length,
      selectedCount: analysis.articles.length,
    },
  };

  console.log(`\n[4/4] Writing validated JSON to ${path.relative(ROOT_DIR, OUTPUT_PATH)}...`);
  await writeJsonAtomic(OUTPUT_PATH, payload);

  console.log(
    `Done! Generated ${payload.articles.length} briefings using ${payload.model} (est. ${payload.readingTimeMinutes} min read).`,
  );
}

main().catch((error) => {
  console.error('\n[ERROR] TECH DAILY generation failed:', error instanceof Error ? error.message : error);
  process.exit(1);
});
