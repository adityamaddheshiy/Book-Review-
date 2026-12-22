export const ROUTES = {
  home: '/',
  search: '/search',
  bookDetails: '/books/:bookId',
  favorites: '/favorites',
  readingList: '/reading-list',
  stats: '/statistics',
  settings: '/settings',
  about: '/about',
  signup: '/signup',
  login: '/login',
};

export const STORAGE_KEYS = {
  favorites: 'bookfinder:favorites',
  readingList: 'bookfinder:readingList',
  settings: 'bookfinder:settings',
  recentViews: 'bookfinder:recentViews',
  searchHistory: 'bookfinder:searchHistory',
  notes: 'bookfinder:notes',
  reviews: 'bookfinder:reviews',
  readingGoal: 'bookfinder:readingGoal',
  apiCache: 'bookfinder:apiCache',
};

export const SEARCH_FIELDS = [
  { label: 'Title', value: 'intitle' },
  { label: 'Author', value: 'inauthor' },
  { label: 'ISBN', value: 'isbn' },
  { label: 'Publisher', value: 'inpublisher' },
  { label: 'Category', value: 'subject' },
  { label: 'Subject', value: 'subject' },
  { label: 'Language', value: 'language' },
];

export const CATEGORY_OPTIONS = [
  'Fiction',
  'Fantasy',
  'Science',
  'Technology',
  'Design',
  'Business',
  'Self-Help',
  'Biography',
];

export const FILTER_OPTIONS = [
  'Free eBooks',
  'Paid eBooks',
  'Newest',
  'Oldest',
  'Highest Rating',
  'Page Count',
  'Alphabetical A-Z',
  'Alphabetical Z-A',
];

export const LANGUAGES = [
  { label: 'English', value: 'en' },
  { label: 'Hindi', value: 'hi' },
  { label: 'Spanish', value: 'es' },
  { label: 'French', value: 'fr' },
  { label: 'German', value: 'de' },
  { label: 'Japanese', value: 'ja' },
];

export const STATUS_OPTIONS = [
  'Want To Read',
  'Currently Reading',
  'Completed',
];

export const NAV_LINKS = [
  { label: 'Search', href: '/search' },
  { label: 'Favorites', href: '/favorites' },
  { label: 'Reading List', href: '/reading-list' },
  { label: 'Statistics', href: '/statistics' },
  { label: 'Settings', href: '/settings' },
  { label: 'About', href: '/about' },
];

export const FEATURED_QUERIES = [
  { key: 'trending', title: 'Trending Books', query: 'subject:fiction' },
  { key: 'newReleases', title: 'New Releases', query: 'subject:technology' },
  { key: 'featured', title: 'Featured Books', query: 'bestseller' },
  { key: 'design', title: 'Design Picks', query: 'subject:design' },
];
