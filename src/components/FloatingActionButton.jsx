import { FiShuffle } from 'react-icons/fi';

export const FloatingActionButton = ({ onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="fixed bottom-6 right-6 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-r from-brand-500 to-blue-500 text-white shadow-glass transition hover:-translate-y-1"
    aria-label="Find a random book"
  >
    <FiShuffle size={20} />
  </button>
);
