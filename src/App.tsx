import { HashRouter, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { Layout } from './components/layout/Layout';
import { useDailyNews } from './hooks/useDailyNews';
import { useSettings } from './hooks/useSettings';
import { Category } from './pages/Category';
import { Home } from './pages/Home';
import { NewsDetail } from './pages/NewsDetail';
import { Settings } from './pages/Settings';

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
    isBookmarked,
  } = useSettings();

  const { pathname } = useLocation();
  const isDetailRoute = pathname.startsWith('/news/');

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
              onToggleBookmark={toggleBookmark}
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
              onToggleBookmark={toggleBookmark}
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
              onToggleBookmark={toggleBookmark}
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
              onToggleBookmark={toggleBookmark}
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
            />
          }
        />
      </Routes>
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
