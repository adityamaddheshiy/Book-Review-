export const getVolumeInfo = (book = {}) => book.volumeInfo ?? {};

export const getSaleInfo = (book = {}) => book.saleInfo ?? {};

export const getAccessInfo = (book = {}) => book.accessInfo ?? {};

export const getBookImage = (book) =>
  getVolumeInfo(book).imageLinks?.thumbnail?.replace('http://', 'https://') ||
  'https://placehold.co/320x480/1e293b/e2e8f0?text=No+Cover';

export const formatAuthors = (authors = []) => authors.join(', ') || 'Unknown Author';

export const formatCategories = (categories = []) =>
  categories.length ? categories.join(', ') : 'General';

export const formatDate = (date) => {
  if (!date) {
    return 'Unknown';
  }

  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime())
    ? date
    : new Intl.DateTimeFormat('en', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(parsed);
};

export const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

export const slugify = (value = '') =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export const downloadFile = (content, fileName, type) => {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  URL.revokeObjectURL(url);
};

export const convertReadingListToCsv = (readingList) => {
  const headers = [
    'Title',
    'Authors',
    'Status',
    'Progress',
    'Pages Read',
    'Started Date',
    'Completed Date',
  ];

  const rows = readingList.map((book) => [
    `"${book.title ?? ''}"`,
    `"${book.authors?.join(', ') ?? ''}"`,
    book.status ?? '',
    book.progress ?? 0,
    book.pagesRead ?? 0,
    book.startedDate ?? '',
    book.completedDate ?? '',
  ]);

  return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
};

export const shareUrls = (title, url) => ({
  whatsapp: `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`,
  twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`,
  facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
  email: `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`,
});
