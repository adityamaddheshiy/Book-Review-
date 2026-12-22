import { lazy, Suspense, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Navigate, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ToastViewport } from './components/ToastViewport';
import { FloatingActionButton } from './components/FloatingActionButton';
import { useAuth } from './context/AuthContext';

const HomePage = lazy(() => import('./pages/HomePage').then((module) => ({ default: module.HomePage })));
const SearchResultsPage = lazy(() =>
  import('./pages/SearchResultsPage').then((module) => ({ default: module.SearchResultsPage })),
);
const BookDetailsPage = lazy(() =>
  import('./pages/BookDetailsPage').then((module) => ({ default: module.BookDetailsPage })),
);
const FavoritesPage = lazy(() => import('./pages/FavoritesPage').then((module) => ({ default: module.FavoritesPage })));
const ReadingListPage = lazy(() =>
  import('./pages/ReadingListPage').then((module) => ({ default: module.ReadingListPage })),
);
const StatisticsPage = lazy(() =>
  import('./pages/StatisticsPage').then((module) => ({ default: module.StatisticsPage })),
);
const SettingsPage = lazy(() => import('./pages/SettingsPage').then((module) => ({ default: module.SettingsPage })));
const AboutPage = lazy(() => import('./pages/AboutPage').then((module) => ({ default: module.AboutPage })));
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((module) => ({ default: module.NotFoundPage })),
);
const SignupPage = lazy(() => import('./pages/AuthPage').then((module) => ({ default: module.SignupPage })));
const LoginPage = lazy(() => import('./pages/AuthPage').then((module) => ({ default: module.LoginPage })));

const App = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { loading: authLoading, user } = useAuth();

  const handleRandomBook = useCallback(() => {
    const seeds = ['fiction', 'science', 'design', 'leadership', 'history', 'poetry'];
    const query = seeds[Math.floor(Math.random() * seeds.length)];
    navigate(`/search?q=${encodeURIComponent(query)}&field=subject`);
  }, [navigate]);

  if (authLoading) {
    return <div className="section-shell py-20 text-center text-sm text-slate-500">Checking your account...</div>;
  }

  if (user && (!user.emailVerified || !user.phoneNumber) && location.pathname !== '/signup') {
    return <Navigate to="/signup" replace state={{ from: location }} />;
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <Suspense fallback={<div className="section-shell py-20 text-center text-sm text-slate-500">Loading experience...</div>}>
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<HomePage />} />
            <Route path="/search" element={<SearchResultsPage />} />
            <Route path="/books/:bookId" element={<BookDetailsPage />} />
            <Route path="/favorites" element={<FavoritesPage />} />
            <Route path="/reading-list" element={<ReadingListPage />} />
            <Route path="/statistics" element={<StatisticsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AnimatePresence>
      </Suspense>
      <Footer />
      <FloatingActionButton onClick={handleRandomBook} />
      <div id="recaptcha-container" />
      <ToastViewport />
    </div>
  );
};

export default App;
