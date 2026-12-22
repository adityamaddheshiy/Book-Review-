import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BookGrid } from '../components/BookGrid';
import { EmptyState } from '../components/EmptyState';
import { PageShell } from '../components/PageShell';
import { SearchBar } from '../components/SearchBar';
import { FILTER_OPTIONS, LANGUAGES } from '../constants';
import { useAppContext } from '../context/AppContext';
import { useDebounce } from '../hooks/useDebounce';
import { buildQuery, searchBooks } from '../services/googleBooks';

const SORT_CONFIG = {
  Newest: { orderBy: 'newest' },
  Oldest: { orderBy: 'relevance' },
  'Highest Rating': { orderBy: 'relevance' },
  'Page Count': { orderBy: 'relevance' },
  'Alphabetical A-Z': { orderBy: 'relevance' },
  'Alphabetical Z-A': { orderBy: 'relevance' },
};

export const SearchResultsPage = () => {
  const { addSearchHistory, settings } = useAppContext();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') || '');
  const [searchField, setSearchField] = useState(params.get('field') || 'intitle');
  const [author, setAuthor] = useState(params.get('author') || '');
  const [category, setCategory] = useState(params.get('category') || '');
  const [language, setLanguage] = useState(params.get('language') || '');
  const [filter, setFilter] = useState(params.get('filter') || '');
  const [page, setPage] = useState(Number(params.get('page') || 1));
  const [results, setResults] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const debouncedQuery = useDebounce(query, 500);

  useEffect(() => {
    const fetchResults = async () => {
      if (!debouncedQuery.trim() && !category) {
        setResults([]);
        setTotalItems(0);
        return;
      }

      setLoading(true);
      setError('');

      try {
        const effectiveQuery = buildQuery({
          searchTerm: debouncedQuery,
          searchField,
          category,
          author,
          language,
        });

        const apiFilter =
          filter === 'Free eBooks'
            ? 'free-ebooks'
            : filter === 'Paid eBooks'
              ? 'paid-ebooks'
              : '';

        const response = await searchBooks({
          query: effectiveQuery,
          startIndex: (page - 1) * 12,
          maxResults: 12,
          orderBy: SORT_CONFIG[filter]?.orderBy || 'relevance',
          filter: apiFilter,
          langRestrict: language,
        });

        let items = response.items ?? [];

        if (filter === 'Oldest') {
          items = [...items].sort((a, b) =>
            (a.volumeInfo?.publishedDate || '').localeCompare(b.volumeInfo?.publishedDate || ''),
          );
        }

        if (filter === 'Highest Rating') {
          items = [...items].sort(
            (a, b) => (b.volumeInfo?.averageRating || 0) - (a.volumeInfo?.averageRating || 0),
          );
        }

        if (filter === 'Page Count') {
          items = [...items].sort((a, b) => (b.volumeInfo?.pageCount || 0) - (a.volumeInfo?.pageCount || 0));
        }

        if (filter === 'Alphabetical A-Z') {
          items = [...items].sort((a, b) => (a.volumeInfo?.title || '').localeCompare(b.volumeInfo?.title || ''));
        }

        if (filter === 'Alphabetical Z-A') {
          items = [...items].sort((a, b) => (b.volumeInfo?.title || '').localeCompare(a.volumeInfo?.title || ''));
        }

        setResults(items);
        setTotalItems(response.totalItems || 0);
      } catch (error) {
        setError(
          error.message ||
            'We could not load results right now. Please check your connection and try again.',
        );
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [author, category, debouncedQuery, filter, language, page, refreshKey, searchField, settings.googleBooksApiKey]);

  useEffect(() => {
    const next = new URLSearchParams();
    if (query) next.set('q', query);
    if (searchField) next.set('field', searchField);
    if (author) next.set('author', author);
    if (category) next.set('category', category);
    if (language) next.set('language', language);
    if (filter) next.set('filter', filter);
    next.set('page', String(page));
    setParams(next, { replace: true });
  }, [author, category, filter, language, page, query, searchField, setParams]);

  const pageCount = Math.max(1, Math.ceil(totalItems / 12));

  const subtitle = useMemo(() => {
    if (!query && !category) {
      return 'Use the filters below to search by title, author, subject, ISBN, publisher, and language.';
    }

    return `${totalItems.toLocaleString()} matches for "${query || category}"`;
  }, [category, query, totalItems]);

  return (
    <PageShell
      eyebrow="Search"
      title="Find books with precision"
      description={subtitle}
    >
      <section className="section-shell space-y-6">
        <SearchBar
          query={query}
          onQueryChange={(value) => {
            setPage(1);
            setQuery(value);
          }}
          searchField={searchField}
          onSearchFieldChange={setSearchField}
          onSubmit={(event) => {
            event.preventDefault();
            addSearchHistory(query);
            setPage(1);
            setRefreshKey((current) => current + 1);
          }}
          sticky
        />

        <div className="grid gap-4 lg:grid-cols-4">
          <input
            value={author}
            onChange={(event) => setAuthor(event.target.value)}
            className="input-field"
            placeholder="Filter by author"
            aria-label="Filter by author"
          />
          <input
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="input-field"
            placeholder="Filter by category"
            aria-label="Filter by category"
          />
          <select
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
            className="input-field"
            aria-label="Filter by language"
          >
            <option value="">All languages</option>
            {LANGUAGES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="input-field"
            aria-label="Sort and filters"
          >
            <option value="">Relevance</option>
            {FILTER_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        {error ? (
          <EmptyState title="Search unavailable" description={error} />
        ) : results.length || loading ? (
          <>
            <BookGrid books={results} loading={loading} />
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page === 1}
                className="btn-secondary disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>
              <span className="text-sm text-slate-500 dark:text-slate-400">
                Page {page} of {pageCount}
              </span>
              <button
                type="button"
                onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
                disabled={page >= pageCount}
                className="btn-secondary disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </>
        ) : (
          <EmptyState
            title="No books found"
            description="Try a broader keyword, switch the search type, or remove a few filters."
          />
        )}
      </section>
    </PageShell>
  );
};
