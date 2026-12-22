import { motion } from 'framer-motion';
import {
  FiBookOpen,
  FiExternalLink,
  FiHeart,
  FiPlusCircle,
  FiShare2,
  FiStar,
} from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import {
  formatAuthors,
  formatCategories,
  formatDate,
  getAccessInfo,
  getBookImage,
  getSaleInfo,
  getVolumeInfo,
  shareUrls,
} from '../utils/helpers';

export const BookCard = ({ book }) => {
  const { toggleFavorite, isFavorite, upsertReadingListItem } = useAppContext();
  const volume = getVolumeInfo(book);
  const sale = getSaleInfo(book);
  const access = getAccessInfo(book);
  const shareLink = `${window.location.origin}/books/${book.id}`;

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({ title: volume.title, url: shareLink });
      return;
    }

    const urls = shareUrls(volume.title, shareLink);
    window.open(urls.twitter, '_blank', 'noopener,noreferrer');
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6 }}
      className="glass-panel group flex h-full flex-col overflow-hidden"
    >
      <div className="relative">
        <img
          src={getBookImage(book)}
          alt={volume.title}
          loading="lazy"
          className="h-72 w-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/70 to-transparent" />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="line-clamp-2 text-lg font-bold text-slate-900 dark:text-white">{volume.title}</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{formatAuthors(volume.authors)}</p>
          </div>
          <button
            type="button"
            className={`rounded-full p-2 transition ${
              isFavorite(book.id)
                ? 'bg-rose-500/15 text-rose-500'
                : 'bg-slate-100 text-slate-500 hover:text-rose-500 dark:bg-slate-800'
            }`}
            onClick={() => toggleFavorite({ id: book.id, ...volume })}
            aria-label="Toggle favorite"
          >
            <FiHeart size={16} />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span>{volume.publisher || 'Unknown publisher'}</span>
          <span>{formatDate(volume.publishedDate)}</span>
          <span>{volume.language?.toUpperCase() || 'N/A'}</span>
          <span>{volume.pageCount ? `${volume.pageCount} pages` : 'Page count N/A'}</span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <span className="rounded-full bg-brand-500/10 px-3 py-1 text-xs font-medium text-brand-600 dark:text-brand-300">
            {formatCategories(volume.categories)}
          </span>
          {sale.saleability === 'FREE' && (
            <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-600">
              Free eBook
            </span>
          )}
        </div>

        <div className="mt-4 flex items-center gap-2 text-sm text-amber-500">
          <FiStar />
          <span>{volume.averageRating || 'N/A'}</span>
          <span className="text-slate-500 dark:text-slate-400">({volume.ratingsCount || 0} ratings)</span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2">
          <Link to={`/books/${book.id}`} className="btn-primary text-center">
            <FiBookOpen size={16} />
            View Details
          </Link>
          <button
            type="button"
            onClick={() => upsertReadingListItem({ id: book.id, ...volume, thumbnail: getBookImage(book) })}
            className="btn-secondary"
          >
            <FiPlusCircle size={16} />
            Reading List
          </button>
          <button type="button" onClick={handleShare} className="btn-secondary">
            <FiShare2 size={16} />
            Share
          </button>
          <a
            href={access.webReaderLink || volume.previewLink}
            target="_blank"
            rel="noreferrer"
            className="btn-secondary"
          >
            <FiExternalLink size={16} />
            Preview
          </a>
        </div>
      </div>
    </motion.article>
  );
};
