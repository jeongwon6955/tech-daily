export type CategoryId =
  | 'ai-llm'
  | 'software-engineering'
  | 'big-tech'
  | 'open-source'
  | 'security-infrastructure'
  | 'tech-insights';

export type SourceTier = 'official' | 'media' | 'community';

export type RiskLevel = 'critical' | 'high' | 'medium' | 'low';

export interface FeedSource {
  name: string;
  url: string;
  defaultCategory: CategoryId;
  tier: SourceTier;
  language: 'en' | 'ko';
  maxItems?: number;
  isCommunity?: boolean;
  communityLabel?: string;
}

export interface RawArticle {
  title: string;
  source: string;
  url: string;
  publishedAt: string;
  snippet: string;
  defaultCategory: CategoryId;
  tier: SourceTier;
  language: 'en' | 'ko';
  isCommunity?: boolean;
  communityLabel?: string;
}

export interface CandidateArticle extends RawArticle {
  id: string;
  suggestedCategory: CategoryId;
  detectedCompanies: string[];
  detectedTechnologies: string[];
}

export interface AnalyzedArticle {
  id: string;
  title: string;
  originalTitle: string;
  source: string;
  url: string;
  publishedAt: string;
  category: CategoryId;
  importance: number;
  summary: string;
  keyPoints: [string, string, string];
  significance: string;
  impact: string;
  developerTakeaway?: string;
  companies?: string[];
  technologies?: string[];
  riskLevel?: RiskLevel;
}

export interface CommunityPulseItem {
  id: string;
  title: string;
  originalTitle: string;
  community: string;
  url: string;
  publishedAt: string;
  summary: string;
  whyDevelopersCare: string;
}

export interface TrendingTechItem {
  name: string;
  articleCount: number;
  change: string;
  whyTrending: string;
}

export interface SecurityWatchItem {
  id: string;
  title: string;
  source: string;
  url: string;
  publishedAt: string;
  riskLevel: RiskLevel;
  affectedScope: string;
  summary: string;
}

export interface DailyNewsPayload {
  editionDate: string;
  generatedAt: string;
  nextUpdateAt?: string;
  model: string;
  lookbackHours: number;
  readingTimeMinutes: number;
  dailyInsight: {
    headline: string;
    summary: string;
    themes: string[];
    keyTakeaways?: string[];
    focusForDevelopers?: string;
  };
  articles: AnalyzedArticle[];
  companyCounts?: Record<string, number>;
  trendingTechnologies?: TrendingTechItem[];
  communityPulse?: CommunityPulseItem[];
  securityWatch?: SecurityWatchItem[];
  stats: {
    sourcesChecked: number;
    sourcesSucceeded: number;
    rawCollected: number;
    afterDeduplication: number;
    selectedCount: number;
  };
}
