import type { CategoryId, RawArticle } from '../types.ts';

const CATEGORY_KEYWORDS: Array<{ category: CategoryId; patterns: RegExp[] }> = [
  {
    category: 'security-infrastructure',
    patterns: [
      /\b(security|vulnerability|cve-\d+|zero-day|0-day|breach|ransomware|malware|exploit|prompt injection|llm security|supply chain|encryption|kubernetes|cloudflare|database|postgres|network|dns|outage|firewall|zero trust|auth)\b/i,
    ],
  },
  {
    category: 'ai-llm',
    patterns: [
      /\b(gpt|openai|claude|anthropic|gemini|deepmind|llm|large language|multimodal|agent|agentic|transformer|diffusion|hugging\s*face|rag|fine-tun|benchmark|reasoning model|inference|mistral|llama|deepseek|qwen|perplexity|mcp|model context protocol|codex)\b/i,
    ],
  },
  {
    category: 'open-source',
    patterns: [
      /\b(open[- ]source|github|git|repository|apache|mit license|linux|kernel|foss|maintainer|npm|pypi|crates\.io|trending|local llm)\b/i,
    ],
  },
  {
    category: 'software-engineering',
    patterns: [
      /\b(typescript|javascript|python|rust|golang|react|next\.js|vite|compiler|framework|sdk|api|developer|engineering|architecture|refactoring|testing|devops|ci\/cd|ide|vs code)\b/i,
    ],
  },
  {
    category: 'big-tech',
    patterns: [
      /\b(apple|microsoft|google|meta|amazon|aws|nvidia|xai|tesla|acquisition|earnings|chip|gpu|data center|regulation|antitrust|strategy|cloud)\b/i,
    ],
  },
];

export const TRACKED_COMPANIES: Array<{ name: string; pattern: RegExp }> = [
  { name: 'OpenAI', pattern: /\b(openai|chatgpt|gpt-\d|codex|sora)\b/i },
  { name: 'Google', pattern: /\b(google|deepmind|gemini|vertex ai|gemma)\b/i },
  { name: 'Anthropic', pattern: /\b(anthropic|claude)\b/i },
  { name: 'Meta', pattern: /\b(meta ai|llama\s?\d?|meta engineering|facebook)\b/i },
  { name: 'Microsoft', pattern: /\b(microsoft|azure|copilot|github copilot)\b/i },
  { name: 'NVIDIA', pattern: /\b(nvidia|cuda|blackwell|jetson|tensorrt)\b/i },
  { name: 'xAI', pattern: /\b(xai|grok)\b/i },
  { name: 'Mistral AI', pattern: /\b(mistral|mixtral)\b/i },
  { name: 'DeepSeek', pattern: /\b(deepseek)\b/i },
  { name: 'Perplexity', pattern: /\b(perplexity)\b/i },
];

export const TRACKED_TECHNOLOGIES: Array<{ name: string; pattern: RegExp }> = [
  { name: 'AI Agent', pattern: /\b(ai agent|agentic|autonomous agent|multi-agent)\b/i },
  { name: 'Agentic Coding', pattern: /\b(agentic coding|claude code|codex|cursor|ai coding|coding agent|copilot)\b/i },
  { name: 'MCP', pattern: /\b(mcp|model context protocol)\b/i },
  { name: 'RAG & Vector DB', pattern: /\b(rag|retrieval[- ]augmented|vector database|embedding)\b/i },
  { name: 'Local LLM', pattern: /\b(local llm|localllama|ollama|vllm|on-device|quantization)\b/i },
  { name: 'AI Security', pattern: /\b(prompt injection|ai security|llm security|jailbreak|red team|guardrail)\b/i },
  { name: 'CVE & Zero-day', pattern: /\b(cve-\d+|zero-day|0-day|vulnerability|exploit|ransomware)\b/i },
  { name: 'Inference & Infra', pattern: /\b(inference|gpu|tpu|cuda|latency|optimization|data center)\b/i },
  { name: 'Open Source AI', pattern: /\b(open[- ]source ai|open weights|hugging\s*face|apache|mit license)\b/i },
  { name: 'Cloud & DevOps', pattern: /\b(kubernetes|cloudflare|aws|azure|docker|ci\/cd|serverless|waf)\b/i },
];

export function categorizeArticle(article: RawArticle): CategoryId {
  const haystack = `${article.title} ${article.snippet}`;
  for (const rule of CATEGORY_KEYWORDS) {
    if (rule.patterns.some((pattern) => pattern.test(haystack))) {
      return rule.category;
    }
  }
  return article.defaultCategory;
}

export function detectCompanies(article: Pick<RawArticle, 'title' | 'snippet' | 'source'>): string[] {
  const haystack = `${article.source} ${article.title} ${article.snippet}`;
  return TRACKED_COMPANIES.filter((entry) => entry.pattern.test(haystack)).map((e) => e.name);
}

export function detectTechnologies(article: Pick<RawArticle, 'title' | 'snippet'>): string[] {
  const haystack = `${article.title} ${article.snippet}`;
  return TRACKED_TECHNOLOGIES.filter((entry) => entry.pattern.test(haystack)).map((e) => e.name);
}
