# TECH DAILY

> AI & Software Intelligence Briefing — 별도 백엔드 서버 없이 **GitHub Actions + Gemini 무료 API + GitHub Pages PWA**로 운영하는 개인용 아침 기술 신문입니다.

## 핵심 원칙

1. **무서버 운영**: 별도 백엔드 서버 없이 GitHub Actions가 매일 오전 7시 30분(KST)에 뉴스를 수집·분석해 `public/data/daily-news.json`을 생성하고 GitHub Pages로 배포합니다.
2. **Gemini 무료 API 우선**: 단일 배치 구조화 JSON 호출과 모델 폴백(`gemini-3.8-flash` → `gemini-3.6-flash` → `gemini-3.5-flash-lite`)으로 무료 티어 한도 안에서 안정적으로 동작합니다.
3. **iPhone PWA 원탭 실행**: Apple Developer 등록 없이 iOS Safari의 **홈 화면에 추가** 기능으로 앱처럼 바로 실행합니다.

---

## 프로젝트 구조

```text
tech-daily/
├── .github/workflows/daily-news.yml  # 매일 오전 7시 30분 자동 수집·배포
├── public/
│   ├── icons/                        # PWA 및 iPhone 홈 화면 아이콘
│   └── data/daily-news.json          # GitHub Actions가 생성하는 정적 브리핑 JSON
├── scripts/
│   ├── collectors/                   # RSS/Atom + GitHub Trending 수집기
│   ├── processors/                   # 중복 제거 · 최신성/품질 필터 · 카테고리 분류
│   ├── ai/gemini.ts                  # Gemini API 분석 & 보안 검증
│   └── generate-news.ts              # 수집~JSON 생성 실행 엔트리
├── src/
│   ├── components/                   # 신문 Masthead, 하단 탭, 뉴스 카드 등
│   ├── pages/                        # Home, Category(분야별/저장함), NewsDetail, Settings
│   ├── hooks/                        # 뉴스 로딩 및 localStorage 설정/북마크
│   ├── services/                     # daily-news.json 페치 및 오프라인 캐시
│   ├── types/                        # 공용 TypeScript 타입
│   └── utils/                        # 카테고리, 날짜, 안전 URL 유틸
└── vite.config.ts                    # Vite + Tailwind CSS v4 + vite-plugin-pwa
```

---

## 시작하기 (배포까지 5단계)

### 1. Gemini 무료 API 키 발급
1. [Google AI Studio](https://aistudio.google.com/)에 로그인합니다.
2. **Get API key**에서 무료 API 키를 발급받습니다.

### 2. GitHub 저장소 생성 및 코드 푸시
```bash
git init
git add .
git commit -m "feat: initialize TECH DAILY PWA"
git branch -M main
git remote add origin https://github.com/<USERNAME>/<REPO>.git
git push -u origin main
```

### 3. GitHub Secrets에 API 키 등록 (보안 필수)
저장소 → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**
- Name: `GEMINI_API_KEY`
- Value: 발급받은 Gemini API 키

> ⚠️ API 키는 절대 코드나 `.env`에 커밋하거나 React 프론트엔드에 넣지 마세요.

### 4. GitHub Pages 활성화
저장소 → **Settings** → **Pages** → Build and deployment → Source를 **GitHub Actions**로 선택합니다.

### 5. 첫 브리핑 실행
저장소 → **Actions** → **TECH DAILY Briefing & Deploy** → **Run workflow** 버튼을 눌러 첫 실제 브리핑을 생성·배포합니다. 이후에는 매일 오전 **7시 30분(KST)**에 자동으로 실행됩니다.

---

## iPhone 설치 방법 (PWA)

1. iPhone **Safari**로 배포된 GitHub Pages 주소(`https://<USERNAME>.github.io/<REPO>/`)에 접속합니다.
2. 하단 중앙 **공유(□↑)** 버튼을 탭합니다.
3. **홈 화면에 추가**를 선택하고 추가합니다.
4. 홈 화면의 **TECH DAILY** 아이콘을 눌러 앱처럼 실행합니다.

---

## 로컬 개발 명령어

```bash
npm install            # 의존성 설치
npm run dev            # 로컬 개발 서버 실행
npm run build          # 프로덕션 빌드 및 PWA 생성
npm run typecheck      # 앱 + 스크립트 TypeScript 타입 검사
npm run generate:news:dry  # Gemini 호출 없이 RSS 수집/중복제거 테스트
```

실제 Gemini 요약 테스트가 필요할 때는 `.env.example`을 참고해 환경 변수 `GEMINI_API_KEY`를 설정한 뒤 `npm run generate:news`를 실행하세요.

## 수집/분석 옵션 (GitHub Variables로 조절 가능)

저장소 → **Settings** → **Secrets and variables** → **Actions** → **Variables** 탭에서 코드 수정 없이 변경할 수 있습니다.

| 변수명 | 기본값 | 설명 |
| --- | --- | --- |
| `GEMINI_MODEL` | `gemini-3.8-flash` | 우선 사용할 Gemini 모델명 |
| `LOOKBACK_HOURS` | `24` | 기사 수집 시간 범위 (부족 시 최대 48시간 자동 확장) |
| `MAX_ARTICLES` | `10` | 하루 최대 브리핑 기사 수 (홈 핵심 뉴스 5선 + 추가 브리핑) |
| `INCLUDE_COMMUNITY` | `true` | Hacker News·Lobste.rs·GitHub Trending 포함 여부 |

---

## 보안 및 비용 주의사항

- GitHub Pages에 배포되는 `public/data/daily-news.json`은 **공개 데이터**입니다. 민감 정보를 포함하지 마세요.
- 외부 RSS 제목/요약은 비신뢰 입력으로 취급해 HTML 제거·길이 제한·프롬프트 인젝션 방어 지침을 적용하고, AI는 입력 `candidateId`만 반환하도록 해 허위 URL 삽입을 차단합니다.
- Gemini 무료 티어와 GitHub Actions 무료 사용량에는 일일/월간 한도가 있으며 정책에 따라 변동될 수 있습니다.
