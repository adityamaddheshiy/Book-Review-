import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookGrid } from '../components/BookGrid';
import { EmptyState } from '../components/EmptyState';
import { PageShell } from '../components/PageShell';
import { useAppContext } from '../context/AppContext';

export const FavoritesPage = () => {
  const { favorites } = useAppContext();
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('latest');

  const filtered = useMemo(() => {
    let items = favorites.filter((item) => item.title.toLowerCase().includes(search.toLowerCase()));

    if (sort === 'rating') {
      items = [...items].sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0));
    } else if (sort === 'title') {
      items = [...items].sort((a, b) => a.title.localeCompare(b.title));
    }

    return items.map((item) => ({ id: item.id, volumeInfo: item }));
  }, [favorites, search, sort]);

  return (
    <PageShell
      eyebrow="Favorites"
      title="Your personal favorites shelf"
      description="Search, sort, and revisit the books you’ve saved locally."
    >
      <section className="section-shell space-y-6">
        <div className="grid gap-4 lg:grid-cols-3">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="input-field lg:col-span-2"
            placeholder="Search favorites"
          />
          <select value={sort} onChange={(event) => setSort(event.target.value)} className="input-field">
            <option value="latest">Latest added</option>
            <option value="rating">Highest rating</option>
            <option value="title">Alphabetical</option>
          </select>
        </div>
        {filtered.length ? (
          <BookGrid books={filtered} />
        ) : (
          <EmptyState
            title="No favorites yet"
            description="Save books you love from the search results or details pages and they’ll appear here."
            action={<Link to="/search?q=fiction&field=subject" className="btn-primary">Browse books</Link>}
          />
        )}
      </section>
    </PageShell>
  );
};
