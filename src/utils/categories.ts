import type { CategoryId } from '../types/news';

export interface CategoryMeta {
  id: CategoryId;
  number: string;
  label: string;
  shortLabel: string;
  description: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'ai-llm',
    number: '01',
    label: 'AI & LLM',
    shortLabel: 'AI & LLM',
    description: 'GPT·Gemini·Claude 등 모델 업데이트, AI 에이전트 및 최신 연구',
  },
  {
    id: 'software-engineering',
    number: '02',
    label: 'Software Engineering',
    shortLabel: '개발',
    description: '프레임워크, 프로그래밍 언어, 개발자 생산성 도구와 아키텍처',
  },
  {
    id: 'big-tech',
    number: '03',
    label: 'Big Tech',
    shortLabel: '빅테크',
    description: 'Google·OpenAI·Microsoft·Apple 등 주요 기업 전략과 인프라',
  },
  {
    id: 'open-source',
    number: '04',
    label: 'Open Source',
    shortLabel: '오픈소스',
    description: 'GitHub Trending, 유망 오픈소스 프로젝트 및 개발자 커뮤니티',
  },
  {
    id: 'security-infrastructure',
    number: '05',
    label: 'Security & Infrastructure',
    shortLabel: '보안·인프라',
    description: '사이버 보안, 클라우드, 서버, 데이터베이스 및 네트워크 기술',
  },
  {
    id: 'tech-insights',
    number: '06',
    label: 'Tech Insights',
    shortLabel: '인사이트',
    description: '업계 종합 분석, 기술 트렌드 및 향후 주목할 구조적 변화',
  },
];

export const ALL_CATEGORY_IDS: CategoryId[] = CATEGORIES.map((c) => c.id);

const CATEGORY_MAP = new Map(CATEGORIES.map((c) => [c.id, c]));

export function getCategoryMeta(id: CategoryId): CategoryMeta {
  return CATEGORY_MAP.get(id) ?? CATEGORIES[0];
}
