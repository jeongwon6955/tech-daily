import { HashRouter, Route, Routes, useLocation } from 'react-router-dom';
import { useCallback, useEffect, useState } from 'react';
import { ConfirmDeleteModal } from './components/common/ConfirmDeleteModal';
import { Layout } from './components/layout/Layout';
import { useDailyNews } from './hooks/useDailyNews';
import { useSettings } from './hooks/useSettings';
import { Category } from './pages/Category';
import { Home } from './pages/Home';
import { NewsDetail } from './pages/NewsDetail';
import { Settings } from './pages/Settings';
import type { AnalyzedArticle } from './types/news';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppRoutes() {
  const { data, loading, refreshing, error, refresh } = useDailyNews();
  const {
    settings,
    toggleCategory,
    setTheme,
    setFontSize,
    setBriefingTime,
    toggleBookmark,
    clearBookmarks,
    exportSavedJson,
    importSavedJson,
    isBookmarked,
  } = useSettings();

  const { pathname } = useLocation();
  const isDetailRoute = pathname.startsWith('/news/');
  const [pendingDeleteArticle, setPendingDeleteArticle] = useState<AnalyzedArticle | null>(null);

  // Confirm before removing an already-saved article (past editions cannot be re-saved once removed)
  const handleToggleBookmark = useCallback(
    (article: AnalyzedArticle) => {
      if (isBookmarked(article.id)) {
        setPendingDeleteArticle(article);
        return;
      }
      toggleBookmark(article);
    },
    [isBookmarked, toggleBookmark],
  );

  const handleConfirmDelete = useCallback(() => {
    if (pendingDeleteArticle) {
      toggleBookmark(pendingDeleteArticle);
    }
    setPendingDeleteArticle(null);
  }, [pendingDeleteArticle, toggleBookmark]);

  return (
    <Layout hideBottomNav={isDetailRoute}>
      <ScrollToTop />
      <Routes>
        <Route
          path="/"
          element={
            <Home
              data={data}
              loading={loading}
              refreshing={refreshing}
              error={error}
              onRefresh={refresh}
              interestedCategories={settings.interestedCategories}
              isBookmarked={isBookmarked}
              onToggleBookmark={handleToggleBookmark}
            />
          }
        />
        <Route
          path="/categories"
          element={
            <Category
              mode="categories"
              data={data}
              bookmarkedArticles={settings.bookmarkedArticles}
              isBookmarked={isBookmarked}
              onToggleBookmark={handleToggleBookmark}
            />
          }
        />
        <Route
          path="/saved"
          element={
            <Category
              mode="saved"
              data={data}
              bookmarkedArticles={settings.bookmarkedArticles}
              isBookmarked={isBookmarked}
              onToggleBookmark={handleToggleBookmark}
              onExportSavedJson={exportSavedJson}
              onImportSavedJson={importSavedJson}
            />
          }
        />
        <Route
          path="/news/:id"
          element={
            <NewsDetail
              data={data}
              bookmarkedArticles={settings.bookmarkedArticles}
              isBookmarked={isBookmarked}
              onToggleBookmark={handleToggleBookmark}
            />
          }
        />
        <Route
          path="/settings"
          element={
            <Settings
              data={data}
              settings={settings}
              refreshing={refreshing}
              onRefresh={refresh}
              onToggleCategory={toggleCategory}
              onSetTheme={setTheme}
              onSetFontSize={setFontSize}
              onSetBriefingTime={setBriefingTime}
              onClearBookmarks={clearBookmarks}
              onExportSavedJson={exportSavedJson}
              onImportSavedJson={importSavedJson}
            />
          }
        />
      </Routes>
      <ConfirmDeleteModal
        open={pendingDeleteArticle !== null}
        title="저장한 기사를 삭제하시겠습니까?"
        articleTitle={pendingDeleteArticle?.title}
        description="한 번 삭제하면 되돌릴 수 없습니다. 특히 이전 날짜의 브리핑 기사는 다시 저장할 수 없으니 신중히 삭제해 주세요."
        confirmLabel="삭제하기"
        cancelLabel="취소"
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDeleteArticle(null)}
      />
    </Layout>
  );
}

export function App() {
  return (
    <HashRouter>
      <AppRoutes />
    </HashRouter>
  );
}

export default App;
