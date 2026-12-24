import {
  Check,
  Clock,
  Download,
  Moon,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { type ChangeEvent, useRef, useState } from 'react';
import { ConfirmDeleteModal } from '../components/common/ConfirmDeleteModal';
import type {
  CategoryId,
  DailyNewsPayload,
  FontSizePreference,
  ThemePreference,
  UserSettings,
} from '../types/news';
import { CATEGORIES } from '../utils/categories';
import { formatGeneratedAtKst } from '../utils/date';

interface SettingsProps {
  data: DailyNewsPayload | null;
  settings: UserSettings;
  refreshing: boolean;
  onRefresh: () => void;
  onToggleCategory: (id: CategoryId) => void;
  onSetTheme: (theme: ThemePreference) => void;
  onSetFontSize: (size: FontSizePreference) => void;
  onSetBriefingTime: (time: string) => void;
  onClearBookmarks: () => void;
  onExportSavedJson: () => void;
  onImportSavedJson: (file: File) => Promise<number>;
}

const THEME_OPTIONS: Array<{ value: ThemePreference; label: string }> = [
  { value: 'system', label: '시스템' },
  { value: 'light', label: '라이트' },
  { value: 'dark', label: '다크' },
];

const FONT_OPTIONS: Array<{ value: FontSizePreference; label: string }> = [
  { value: 'normal', label: '보통' },
  { value: 'large', label: '크게' },
];

export function Settings({
  data,
  settings,
  refreshing,
  onRefresh,
  onToggleCategory,
  onSetTheme,
  onSetFontSize,
  onSetBriefingTime,
  onClearBookmarks,
  onExportSavedJson,
  onImportSavedJson,
}: SettingsProps) {
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const added = await onImportSavedJson(file);
      setSavedNotice(added > 0 ? `${added}건을 복원했습니다.` : '새로 추가할 기사가 없습니다.');
    } catch (err) {
      setSavedNotice(err instanceof Error ? err.message : 'JSON 불러오기에 실패했습니다.');
    }
  };
  return (
    <div className="pb-8">
      <header className="safe-top-header border-b border-rule-strong bg-paper px-5 pb-4 lg:px-10 lg:pt-8 lg:pb-5">
        <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-accent uppercase">
          PREFERENCES
        </p>
        <h1 className="mt-1 font-serif text-[1.65rem] font-extrabold tracking-[-0.02em] text-ink lg:text-[2.1rem]">
          설정
        </h1>
      </header>

      <main className="min-w-0 space-y-6 px-5 pt-5 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6 lg:space-y-0 lg:px-10 lg:pt-8">
        {/* Reading Appearance */}
        <section className="min-w-0 space-y-3 border border-rule bg-surface p-4 lg:p-6">
          <div className="flex items-center gap-2 text-[13px] font-bold text-ink">
            {settings.theme === 'dark' ? (
              <Moon className="h-4 w-4 shrink-0 text-accent" />
            ) : (
              <Sun className="h-4 w-4 shrink-0 text-accent" />
            )}
            읽기 환경
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-3">
            <span className="text-[13.5px] text-ink-secondary">화면 테마</span>
            <div className="inline-flex rounded-sm border border-rule bg-paper p-0.5">
              {THEME_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onSetTheme(option.value)}
                  className={`rounded-sm px-2.5 py-1 text-[12px] font-medium transition ${
                    settings.theme === option.value
                      ? 'bg-ink text-paper'
                      : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-3">
            <span className="text-[13.5px] text-ink-secondary">글자 크기</span>
            <div className="inline-flex rounded-sm border border-rule bg-paper p-0.5">
              {FONT_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onSetFontSize(option.value)}
                  className={`rounded-sm px-3 py-1 text-[12px] font-medium transition ${
                    settings.fontSize === option.value
                      ? 'bg-ink text-paper'
                      : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Briefing Schedule & Data Info */}
        <section className="min-w-0 space-y-3 border border-rule bg-surface p-4 lg:p-6">
          <div className="flex items-center gap-2 text-[13px] font-bold text-ink">
            <Clock className="h-4 w-4 shrink-0 text-accent" />
            브리핑 일정 및 데이터
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-3">
            <div className="min-w-0">
              <p className="text-[13.5px] text-ink-secondary">목표 확인 시간 (KST)</p>
              <p className="break-words text-[11px] text-ink-tertiary">
                GitHub Actions 서버 혼잡 시 예정보다 지연 실행될 수 있습니다.
              </p>
            </div>
            <input
              type="time"
              value={settings.briefingTime}
              onChange={(e) => onSetBriefingTime(e.target.value)}
              className="shrink-0 rounded-sm border border-rule bg-paper px-2.5 py-1 font-mono text-[13px] text-ink"
              aria-label="목표 브리핑 시간"
            />
          </div>

          {data && (
            <dl className="space-y-1.5 border-t border-rule pt-3 text-[12px]">
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-ink-tertiary">최근 생성</dt>
                <dd className="font-mono text-ink-secondary tabular-nums">
                  {formatGeneratedAtKst(data.generatedAt)}
                </dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-ink-tertiary">AI 모델</dt>
                <dd className="font-mono text-ink-secondary">{data.model}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-ink-tertiary">수집 / 선별</dt>
                <dd className="font-mono text-ink-secondary tabular-nums">
                  {data.stats.rawCollected}건 → {data.stats.selectedCount}건
                </dd>
              </div>
            </dl>
          )}

          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              className="inline-flex w-full items-center justify-center gap-1.5 border border-ink bg-ink px-3 py-2.5 text-[13px] font-medium text-paper transition hover:opacity-90 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              최신 브리핑 확인
            </button>
            <div
              className={`grid gap-2 ${
                settings.bookmarkedArticles.length > 0 ? 'grid-cols-3' : 'grid-cols-2'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  onExportSavedJson();
                  setSavedNotice('saved-news.json 저장 완료');
                }}
                disabled={settings.bookmarkedArticles.length === 0}
                className="inline-flex items-center justify-center gap-1 border border-rule px-2.5 py-2 text-[12.5px] font-medium text-ink transition hover:border-rule-strong disabled:opacity-45"
              >
                <Download className="h-3.5 w-3.5 shrink-0" />
                저장 JSON
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={handleImportFile}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-1 border border-rule px-2.5 py-2 text-[12.5px] font-medium text-ink-secondary transition hover:border-rule-strong hover:text-ink"
              >
                <Upload className="h-3.5 w-3.5 shrink-0" />
                복원
              </button>
              {settings.bookmarkedArticles.length > 0 && (
                <button
                  type="button"
                  onClick={() => setConfirmClearOpen(true)}
                  className="inline-flex items-center justify-center gap-1 border border-rule px-2.5 py-2 text-[12.5px] font-medium text-ink-secondary hover:border-accent hover:text-accent"
                >
                  <Trash2 className="h-3.5 w-3.5 shrink-0" />
                  비우기
                </button>
              )}
            </div>
          </div>
          {savedNotice && (
            <p className="text-[11.5px] font-medium text-accent">{savedNotice}</p>
          )}
        </section>

        {/* Interested Categories */}
        <section className="min-w-0 space-y-3 border border-rule bg-surface p-4 lg:p-6">
          <div>
            <h2 className="text-[13px] font-bold text-ink">관심 분야 설정</h2>
            <p className="mt-1 text-[12px] text-ink-tertiary">
              홈 화면 핵심 브리핑에 우선 표시할 분야를 선택합니다. (최소 1개 유지)
            </p>
          </div>
          <div className="grid grid-cols-1 gap-2 border-t border-rule pt-3">
            {CATEGORIES.map((category) => {
              const active = settings.interestedCategories.includes(category.id);
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => onToggleCategory(category.id)}
                  className={`flex min-w-0 items-center justify-between gap-3 border px-3 py-2.5 text-left transition ${
                    active
                      ? 'border-ink bg-paper'
                      : 'border-rule bg-surface opacity-65 hover:opacity-100'
                  }`}
                  aria-pressed={active}
                >
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-semibold text-ink">
                      <span className="mr-1.5 font-mono text-[11px] text-accent">
                        {category.number}
                      </span>
                      {category.label}
                    </p>
                    <p className="truncate text-[11.5px] text-ink-tertiary">
                      {category.description}
                    </p>
                  </div>
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border ${
                      active
                        ? 'border-ink bg-ink text-paper'
                        : 'border-rule bg-transparent text-transparent'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <div className="min-w-0 space-y-6">
          {/* iPhone PWA Install Guide */}
          <section className="min-w-0 space-y-2.5 border border-rule bg-surface p-4 lg:p-6">
            <div className="flex items-center gap-2 text-[13px] font-bold text-ink">
              <Smartphone className="h-4 w-4 shrink-0 text-accent" />
              iPhone 홈 화면에 추가 (PWA)
            </div>
            <ol className="list-inside list-decimal space-y-1.5 border-t border-rule pt-3 text-[12.5px] leading-relaxed text-ink-secondary">
              <li>iPhone의 <strong className="text-ink">Safari</strong>로 이 페이지를 엽니다.</li>
              <li>하단 중앙의 <strong className="text-ink">공유(□↑)</strong> 버튼을 누릅니다.</li>
              <li><strong className="text-ink">홈 화면에 추가</strong>를 선택합니다.</li>
              <li>홈 화면의 <strong className="text-ink">TECH DAILY</strong> 아이콘으로 한 번에 실행합니다.</li>
            </ol>
            <p className="text-[11px] text-ink-tertiary">
              iOS 16.4 이상 권장 · Apple Developer 계정 없이 무료로 설치 가능합니다.
            </p>
          </section>

          {/* Security & Architecture Note */}
          <section className="min-w-0 space-y-2 border border-rule bg-surface-muted/50 p-4 text-[12px] leading-relaxed text-ink-secondary lg:p-6">
            <div className="flex items-center gap-1.5 font-bold text-ink">
              <ShieldCheck className="h-4 w-4 shrink-0 text-accent" />
              무서버 · 보안 구조
            </div>
            <p>
              TECH DAILY는 별도 백엔드 서버 없이 <strong className="text-ink">GitHub Actions</strong>가
              매일 아침 뉴스를 수집하고 Gemini 무료 API로 분석해 정적 JSON으로 배포합니다. API 키는
              GitHub Secrets에만 보관되며 앱 번들에 포함되지 않습니다.
            </p>
          </section>
        </div>
      </main>

      <ConfirmDeleteModal
        open={confirmClearOpen}
        title="저장한 기사를 모두 삭제하시겠습니까?"
        description={`저장된 ${settings.bookmarkedArticles.length}건이 모두 삭제되며 한 번 삭제하면 되돌릴 수 없습니다. 필요하면 먼저 '저장 JSON'으로 백업해 주세요.`}
        confirmLabel="모두 삭제"
        cancelLabel="취소"
        onConfirm={() => {
          onClearBookmarks();
          setConfirmClearOpen(false);
          setSavedNotice('저장함을 모두 비웠습니다.');
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
}
