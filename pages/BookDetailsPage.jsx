import { useEffect, useState } from 'react';
import { FiCopy, FiExternalLink, FiHeart, FiList, FiShare2, FiShoppingBag } from 'react-icons/fi';
import { useParams } from 'react-router-dom';
import { BookGrid } from '../components/BookGrid';
import { EmptyState } from '../components/EmptyState';
import { PageShell } from '../components/PageShell';
import { useAppContext } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { getBookById, searchBooks } from '../services/googleBooks';
import {
  formatAuthors,
  formatCategories,
  formatDate,
  getBookImage,
  getSaleInfo,
  getVolumeInfo,
  shareUrls,
} from '../utils/helpers';

export const BookDetailsPage = () => {
  const { bookId } = useParams();
  const { addRecentView, isFavorite, toggleFavorite, upsertReadingListItem, notes, reviews, saveNote, saveReview } =
    useAppContext();
  const { showToast } = useToast();
  const [book, setBook] = useState(null);
  const [similarBooks, setSimilarBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadBook = async () => {
      setLoading(true);
      setError('');

      try {
        const currentBook = await getBookById(bookId);
        setBook(currentBook);
        addRecentView({ id: currentBook.id, ...currentBook.volumeInfo, thumbnail: getBookImage(currentBook) });

        const category = currentBook.volumeInfo?.categories?.[0];
        if (category) {
          const related = await searchBooks({
            query: `subject:${category}`,
            maxResults: 6,
          });
          setSimilarBooks((related.items ?? []).filter((item) => item.id !== currentBook.id));
        }
      } catch {
        setError('We could not load this book. It may have been removed or your connection is unavailable.');
      } finally {
        setLoading(false);
      }
    };

    loadBook();
  }, [addRecentView, bookId]);

  if (error) {
    return (
      <PageShell title="Book details">
        <section className="section-shell">
          <EmptyState title="Book not found" description={error} />
        </section>
      </PageShell>
    );
  }

  if (loading || !book) {
    return (
      <PageShell title="Book details" description="Loading book information and recommendations." />
    );
  }

  const volume = getVolumeInfo(book);
  const sale = getSaleInfo(book);
  const appUrl = `${window.location.origin}/books/${book.id}`;

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({ title: volume.title, url: appUrl });
      return;
    }

    window.open(shareUrls(volume.title, appUrl).whatsapp, '_blank', 'noopener,noreferrer');
  };

  return (
    <PageShell eyebrow="Details" title={volume.title} description={volume.subtitle || 'Deep metadata and personalized reading tools.'}>
      <section className="section-shell grid gap-8 lg:grid-cols-[340px_1fr]">
        <div className="glass-panel overflow-hidden p-4">
          <img src={getBookImage(book)} alt={volume.title} className="w-full rounded-[1.75rem] object-cover" />
        </div>

        <div className="space-y-6">
          <div className="glass-panel p-6">
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={() => toggleFavorite({ id: book.id, ...volume, thumbnail: getBookImage(book) })} className="btn-primary">
                <FiHeart />
                {isFavorite(book.id) ? 'Remove Favorite' : 'Add to Favorites'}
              </button>
              <button type="button" onClick={() => upsertReadingListItem({ id: book.id, ...volume, thumbnail: getBookImage(book) })} className="btn-secondary">
                <FiList />
                Add to Reading List
              </button>
              <button type="button" onClick={handleShare} className="btn-secondary">
                <FiShare2 />
                Share
              </button>
              <button
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(appUrl);
                  showToast({ title: 'Link copied', description: 'Book link copied to your clipboard.', type: 'success' });
                }}
                className="btn-secondary"
              >
                <FiCopy />
                Copy Link
              </button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Meta label="Authors" value={formatAuthors(volume.authors)} />
              <Meta label="Publisher" value={volume.publisher || 'Unknown'} />
              <Meta label="Published" value={formatDate(volume.publishedDate)} />
              <Meta label="Language" value={volume.language?.toUpperCase() || 'N/A'} />
              <Meta label="ISBN" value={volume.industryIdentifiers?.[0]?.identifier || 'N/A'} />
              <Meta label="Categories" value={formatCategories(volume.categories)} />
              <Meta label="Average Rating" value={`${volume.averageRating || 'N/A'} / 5`} />
              <Meta label="Ratings Count" value={String(volume.ratingsCount || 0)} />
              <Meta label="Reading Status" value="Tracked locally" />
            </div>
          </div>

          <div className="glass-panel p-6">
            <h2 className="font-display text-2xl font-bold">Description</h2>
            <p className="mt-4 text-sm leading-8 text-slate-600 dark:text-slate-300">
              {volume.description?.replace(/<[^>]+>/g, '') || 'No description provided for this title.'}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {volume.previewLink && (
                <a href={volume.previewLink} target="_blank" rel="noreferrer" className="btn-primary">
                  <FiExternalLink />
                  Preview Book
                </a>
              )}
              {sale.buyLink && (
                <a href={sale.buyLink} target="_blank" rel="noreferrer" className="btn-secondary">
                  <FiShoppingBag />
                  Buy Book
                </a>
              )}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="glass-panel p-6">
              <h2 className="font-display text-xl font-bold">Book Notes</h2>
              <textarea
                value={notes[book.id] || ''}
                onChange={(event) => saveNote(book.id, event.target.value)}
                className="mt-4 min-h-40 w-full rounded-[1.5rem] border border-white/10 bg-transparent p-4 outline-none"
                placeholder="Capture insights, favorite quotes, or action items."
              />
            </div>
            <div className="glass-panel p-6">
              <h2 className="font-display text-xl font-bold">Personal Review</h2>
              <textarea
                value={reviews[book.id] || ''}
                onChange={(event) => saveReview(book.id, event.target.value)}
                className="mt-4 min-h-40 w-full rounded-[1.5rem] border border-white/10 bg-transparent p-4 outline-none"
                placeholder="Write your review, reaction, or summary."
              />
            </div>
          </div>
        </div>
      </section>

      <section className="section-shell py-10">
        <h2 className="font-display text-2xl font-bold">Similar Books</h2>
        <div className="mt-5">
          <BookGrid books={similarBooks} />
        </div>
      </section>
    </PageShell>
  );
};

const Meta = ({ label, value }) => (
  <div className="rounded-[1.5rem] bg-slate-100/70 p-4 dark:bg-slate-900/70">
    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">{label}</p>
    <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-200">{value}</p>
  </div>
);
