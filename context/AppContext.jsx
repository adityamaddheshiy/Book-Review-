import { createContext, useContext, useEffect, useMemo } from 'react';
import { STORAGE_KEYS, STATUS_OPTIONS } from '../constants';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { clamp } from '../utils/helpers';
import { clearAppStorage } from '../utils/storage';
import { useToast } from './ToastContext';

const defaultSettings = {
  theme: 'system',
  reducedMotion: false,
  highContrast: false,
  voiceSearch: true,
  googleBooksApiKey: '',
};

const AppContext = createContext(null);

const normalizeBook = (book) => ({
  id: book.id,
  title: book.title,
  authors: book.authors ?? [],
  thumbnail: book.thumbnail,
  categories: book.categories ?? [],
  averageRating: book.averageRating ?? 0,
  pageCount: book.pageCount ?? 0,
  publisher: book.publisher ?? '',
  publishedDate: book.publishedDate ?? '',
});

export const AppContextProvider = ({ children }) => {
  const [favorites, setFavorites, favoritesReady] = useLocalStorage(STORAGE_KEYS.favorites, []);
  const [readingList, setReadingList, readingListReady] = useLocalStorage(STORAGE_KEYS.readingList, []);
  const [settings, setSettings, settingsReady] = useLocalStorage(STORAGE_KEYS.settings, defaultSettings);
  const [recentViews, setRecentViews, recentViewsReady] = useLocalStorage(STORAGE_KEYS.recentViews, []);
  const [searchHistory, setSearchHistory, searchHistoryReady] = useLocalStorage(STORAGE_KEYS.searchHistory, []);
  const [notes, setNotes, notesReady] = useLocalStorage(STORAGE_KEYS.notes, {});
  const [reviews, setReviews, reviewsReady] = useLocalStorage(STORAGE_KEYS.reviews, {});
  const [readingGoal, setReadingGoal, readingGoalReady] = useLocalStorage(STORAGE_KEYS.readingGoal, 24);
  const { showToast } = useToast();

  useEffect(() => {
    const root = document.documentElement;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const shouldUseDark = settings.theme === 'system' ? prefersDark : settings.theme === 'dark';

    root.classList.toggle('dark', shouldUseDark);
    root.classList.toggle('contrast-more', settings.highContrast);
  }, [settings.highContrast, settings.theme]);

  const toggleFavorite = (book) => {
    const simplified = normalizeBook(book);
    setFavorites((current) => {
      const exists = current.some((item) => item.id === simplified.id);
      const next = exists
        ? current.filter((item) => item.id !== simplified.id)
        : [simplified, ...current];

      showToast({
        title: exists ? 'Removed from favorites' : 'Added to favorites',
        description: simplified.title,
        type: exists ? 'warning' : 'success',
      });

      return next;
    });
  };

  const isFavorite = (bookId) => favorites.some((item) => item.id === bookId);

  const upsertReadingListItem = (book, updates = {}) => {
    const simplified = normalizeBook(book);

    setReadingList((current) => {
      const existing = current.find((item) => item.id === simplified.id);
      const nextItem = {
        ...simplified,
        status: STATUS_OPTIONS[0],
        progress: 0,
        pagesRead: 0,
        startedDate: '',
        completedDate: '',
        notes: '',
        review: '',
        ...existing,
        ...updates,
      };

      if (nextItem.status === 'Completed') {
        nextItem.progress = 100;
        nextItem.completedDate = nextItem.completedDate || new Date().toISOString();
      }

      if (nextItem.status === 'Currently Reading' && !nextItem.startedDate) {
        nextItem.startedDate = new Date().toISOString();
      }

      if (typeof nextItem.progress === 'number') {
        nextItem.progress = clamp(nextItem.progress, 0, 100);
      }

      if (typeof nextItem.pagesRead === 'number') {
        nextItem.pagesRead = Math.max(0, nextItem.pagesRead);
      }

      const next = existing
        ? current.map((item) => (item.id === simplified.id ? nextItem : item))
        : [nextItem, ...current];

      showToast({
        title: existing ? 'Reading list updated' : 'Added to reading list',
        description: simplified.title,
        type: 'success',
      });

      return next;
    });
  };

  const removeReadingListItem = (bookId) => {
    setReadingList((current) => current.filter((item) => item.id !== bookId));
    showToast({
      title: 'Removed from reading list',
      description: 'The book has been removed from your library.',
      type: 'warning',
    });
  };

  const addRecentView = (book) => {
    const simplified = normalizeBook(book);
    setRecentViews((current) => {
      const next = [simplified, ...current.filter((item) => item.id !== simplified.id)];
      return next.slice(0, 20);
    });
  };

  const addSearchHistory = (term) => {
    if (!term.trim()) {
      return;
    }

    setSearchHistory((current) => [term, ...current.filter((item) => item !== term)].slice(0, 12));
  };

  const clearSearchHistory = () => {
    setSearchHistory([]);
    showToast({
      title: 'Search history cleared',
      description: 'Your recent searches have been removed.',
      type: 'info',
    });
  };

  const saveNote = (bookId, note) => {
    setNotes((current) => ({ ...current, [bookId]: note }));
  };

  const saveReview = (bookId, review) => {
    setReviews((current) => ({ ...current, [bookId]: review }));
  };

  const resetAllData = () => {
    clearAppStorage();
    setFavorites([]);
    setReadingList([]);
    setSettings(defaultSettings);
    setRecentViews([]);
    setSearchHistory([]);
    setNotes({});
    setReviews({});
    setReadingGoal(24);
    showToast({
      title: 'Local data cleared',
      description: 'Your app data has been reset.',
      type: 'warning',
    });
  };

  const stats = useMemo(() => {
    const completed = readingList.filter((item) => item.status === 'Completed');
    const current = readingList.filter((item) => item.status === 'Currently Reading');
    const wishlist = readingList.filter((item) => item.status === 'Want To Read');
    const pagesRead = readingList.reduce((sum, item) => sum + (item.pagesRead || 0), 0);
    const averageRating =
      favorites.length > 0
        ? favorites.reduce((sum, item) => sum + (item.averageRating || 0), 0) / favorites.length
        : 0;

    const genreMap = {};
    const authorMap = {};

    readingList.forEach((item) => {
      item.categories?.forEach((category) => {
        genreMap[category] = (genreMap[category] || 0) + 1;
      });

      item.authors?.forEach((author) => {
        authorMap[author] = (authorMap[author] || 0) + 1;
      });
    });

    const favoriteGenres = Object.entries(genreMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const favoriteAuthors = Object.entries(authorMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const completionPercentage = readingGoal
      ? Math.round((completed.length / readingGoal) * 100)
      : 0;

    return {
      completedCount: completed.length,
      currentCount: current.length,
      wishCount: wishlist.length,
      pagesRead,
      averageRating,
      favoriteGenres,
      favoriteAuthors,
      completionPercentage: clamp(completionPercentage, 0, 100),
    };
  }, [favorites, readingGoal, readingList]);

  const value = useMemo(
    () => ({
      favorites,
      readingList,
      settings,
      recentViews,
      searchHistory,
      notes,
      reviews,
      readingGoal,
      setReadingGoal,
      setSettings,
      toggleFavorite,
      isFavorite,
      upsertReadingListItem,
      removeReadingListItem,
      addRecentView,
      addSearchHistory,
      clearSearchHistory,
      saveNote,
      saveReview,
      resetAllData,
      stats,
    }),
    [
      favorites,
      notes,
      readingGoal,
      readingList,
      recentViews,
      reviews,
      searchHistory,
      settings,
      stats,
    ],
  );

  const isReady = [
    favoritesReady,
    readingListReady,
    settingsReady,
    recentViewsReady,
    searchHistoryReady,
    notesReady,
    reviewsReady,
    readingGoalReady,
  ].every(Boolean);

  if (!isReady) {
    return <div className="section-shell py-20 text-center text-sm text-slate-500">Loading your saved library...</div>;
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('useAppContext must be used within AppContextProvider');
  }

  return context;
};
