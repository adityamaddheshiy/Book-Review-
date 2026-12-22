import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FiArrowRight, FiCompass } from 'react-icons/fi';
import { Link, useNavigate } from 'react-router-dom';
import { BookGrid } from '../components/BookGrid';
import { EmptyState } from '../components/EmptyState';
import { PageShell } from '../components/PageShell';
import { SearchBar } from '../components/SearchBar';
import { SectionHeading } from '../components/SectionHeading';
import { CATEGORY_OPTIONS, FEATURED_QUERIES } from '../constants';
import { useAppContext } from '../context/AppContext';
import { getBooksByCategory, searchBooks } from '../services/googleBooks';

export const HomePage = () => {
  const navigate = useNavigate();
  const { recentViews, readingList, stats, addSearchHistory, settings } = useAppContext();
  const [query, setQuery] = useState('');
  const [searchField, setSearchField] = useState('intitle');
  const [sections, setSections] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadSections = async () => {
      try {
        setError('');
        const responses = [];
        responses.push(await searchBooks({ query: 'bestseller', maxResults: 6 }));
        responses.push(await getBooksByCategory('fiction', 6));
        responses.push(await getBooksByCategory('technology', 6));
        responses.push(await getBooksByCategory('business', 6));

        setSections({
          featured: responses[0].items ?? [],
          trending: responses[1].items ?? [],
          newReleases: responses[2].items ?? [],
          continueReading: responses[3].items ?? [],
        });
      } catch (error) {
        setError(
          error.message ||
            'We could not load discovery sections right now. Search still works when the API is available.',
        );
      } finally {
        setLoading(false);
      }
    };

    loadSections();
  }, [settings.googleBooksApiKey]);

  const handleSubmit = (event) => {
    event.preventDefault();
    addSearchHistory(query);
    navigate(`/search?q=${encodeURIComponent(query)}&field=${searchField}`);
  };

  return (
    <PageShell>
      <section className="section-shell py-8 sm:py-12">
        <div className="relative overflow-hidden rounded-[2rem] bg-hero-grid p-8 text-white shadow-glass sm:p-12">
          <div className="absolute -right-10 top-12 h-44 w-44 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute bottom-0 left-1/2 h-52 w-52 -translate-x-1/2 rounded-full bg-brand-500/20 blur-3xl" />
          <div className="relative grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-brand-200">Premium Book Discovery</p>
              <h1 className="mt-5 max-w-3xl font-display text-4xl font-extrabold tracking-tight text-balance sm:text-6xl">
                Discover Your Next Favorite Book
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-8 text-slate-200 sm:text-lg">
                Search millions of books instantly using Google Books, build a curated reading system, and track your momentum with a beautiful local-first dashboard.
              </p>
              <div className="mt-8 max-w-4xl">
                <SearchBar
                  query={query}
                  onQueryChange={setQuery}
                  searchField={searchField}
                  onSearchFieldChange={setSearchField}
                  onSubmit={handleSubmit}
                />
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to={`/search?q=${encodeURIComponent(query || 'fiction')}&field=${searchField}`} className="btn-primary">
                  Search Books
                  <FiArrowRight />
                </Link>
                <a href="#categories" className="btn-secondary border-white/10 bg-white/10 text-white">
                  Explore Categories
                  <FiCompass />
                </a>
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-panel border-white/10 bg-white/10 p-6 text-white"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl bg-white/10 p-5">
                  <p className="text-sm text-slate-200">Books completed</p>
                  <p className="mt-3 font-display text-4xl font-bold">{stats.completedCount}</p>
                </div>
                <div className="rounded-3xl bg-white/10 p-5">
                  <p className="text-sm text-slate-200">Pages read</p>
                  <p className="mt-3 font-display text-4xl font-bold">{stats.pagesRead}</p>
                </div>
                <div className="rounded-3xl bg-white/10 p-5 sm:col-span-2">
                  <p className="text-sm text-slate-200">Reading goal progress</p>
                  <div className="mt-4 h-3 rounded-full bg-white/10">
                    <div
                      className="h-3 rounded-full bg-gradient-to-r from-brand-300 to-blue-300"
                      style={{ width: `${stats.completionPercentage}%` }}
                    />
                  </div>
                  <p className="mt-3 text-sm">{stats.completionPercentage}% of your yearly target</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section id="categories" className="section-shell py-4">
        <SectionHeading
          title="Popular Categories"
          description="Start with curated discovery lanes tailored for modern readers."
        />
        <div className="flex flex-wrap gap-3">
          {CATEGORY_OPTIONS.map((category) => (
            <Link
              key={category}
              to={`/search?q=${encodeURIComponent(category)}&field=subject&category=${encodeURIComponent(category)}`}
              className="rounded-full border border-white/20 bg-white/60 px-4 py-3 text-sm font-medium text-slate-700 shadow-soft transition hover:-translate-y-0.5 dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-200"
            >
              {category}
            </Link>
          ))}
        </div>
      </section>

      <section className="section-shell py-8">
        <SectionHeading title="Featured Books" description="Editor-style recommendations with rich metadata." />
        {error ? (
          <EmptyState title="Discovery temporarily limited" description={error} />
        ) : (
          <BookGrid books={sections.featured ?? []} loading={loading} />
        )}
      </section>

      <section className="section-shell py-8">
        <SectionHeading title="Recently Viewed" description="Your latest reading trail, saved locally for quick returns." />
        {recentViews.length ? (
          <BookGrid books={recentViews.map((item) => ({ id: item.id, volumeInfo: item }))} />
        ) : (
          <EmptyState
            title="No books viewed yet"
            description="Open any book details page and we’ll keep the last 20 titles here for you."
          />
        )}
      </section>

      <section className="section-shell py-8">
        <SectionHeading title="Continue Reading" description="Pick up where you left off." />
        {readingList.length ? (
          <div className="grid gap-5 lg:grid-cols-2">
            {readingList.slice(0, 4).map((item) => (
              <div key={item.id} className="glass-panel p-5">
                <div className="flex items-center gap-4">
                  <img src={item.thumbnail} alt={item.title} className="h-24 w-16 rounded-3xl object-cover" />
                  <div className="flex-1">
                    <p className="font-semibold">{item.title}</p>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{item.status}</p>
                    <div className="mt-4 h-2 rounded-full bg-slate-200 dark:bg-slate-800">
                      <div
                        className="h-2 rounded-full bg-gradient-to-r from-brand-500 to-blue-500"
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <BookGrid books={sections.continueReading ?? []} loading={loading} />
        )}
      </section>

      {FEATURED_QUERIES.slice(0, 2).map((section) => (
        <section key={section.key} className="section-shell py-8">
          <SectionHeading title={section.title} description="Fresh picks from Google Books discovery lanes." />
          <BookGrid books={sections[section.key] ?? []} loading={loading} />
        </section>
      ))}

      <section className="section-shell py-8">
        <SectionHeading title="Reading Statistics Preview" description="A snapshot of your current momentum." />
        <div className="grid gap-5 lg:grid-cols-4">
          <div className="glass-panel p-5">
            <p className="text-sm text-slate-500 dark:text-slate-400">Books Read</p>
            <p className="mt-3 font-display text-4xl font-extrabold">{stats.completedCount}</p>
          </div>
          <div className="glass-panel p-5">
            <p className="text-sm text-slate-500 dark:text-slate-400">Currently Reading</p>
            <p className="mt-3 font-display text-4xl font-extrabold">{stats.currentCount}</p>
          </div>
          <div className="glass-panel p-5">
            <p className="text-sm text-slate-500 dark:text-slate-400">Want To Read</p>
            <p className="mt-3 font-display text-4xl font-extrabold">{stats.wishCount}</p>
          </div>
          <Link to="/statistics" className="glass-panel flex flex-col justify-between p-5">
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">Open Dashboard</p>
              <p className="mt-3 text-lg font-semibold">View deep analytics, goals, trends, and favorite genres.</p>
            </div>
            <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-500">
              Explore stats
              <FiArrowRight />
            </span>
          </Link>
        </div>
      </section>
    </PageShell>
  );
};
