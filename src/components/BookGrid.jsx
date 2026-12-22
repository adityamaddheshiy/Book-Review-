import { BookCard } from './BookCard';
import { SkeletonCard } from './SkeletonCard';

export const BookGrid = ({ books, loading = false }) => {
  if (loading) {
    return (
      <div className="card-grid">
        {Array.from({ length: 6 }).map((_, index) => (
          <SkeletonCard key={index} />
        ))}
      </div>
    );
  }

  return (
    <div className="card-grid">
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
};
