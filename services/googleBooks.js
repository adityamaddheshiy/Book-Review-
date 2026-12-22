import axios from 'axios';
import { STORAGE_KEYS } from '../constants';
import { readStorage, writeStorage } from '../utils/storage';

const client = axios.create({
  baseURL: 'https://www.googleapis.com/books/v1',
  timeout: 12000,
});

const CACHE_TTL = 1000 * 60 * 60 * 6;

const getApiKey = () => {
  if (typeof window === 'undefined') {
    return import.meta.env.VITE_GOOGLE_BOOKS_API_KEY || '';
  }

  const settings = readStorage(STORAGE_KEYS.settings, {});
  return settings.googleBooksApiKey || import.meta.env.VITE_GOOGLE_BOOKS_API_KEY || '';
};

const buildCacheKey = (path, params) => `${path}:${JSON.stringify(params)}`;

const readCachedResponse = (cacheKey) => {
  const cache = readStorage(STORAGE_KEYS.apiCache, {});
  const entry = cache[cacheKey];

  if (!entry) {
    return null;
  }

  if (Date.now() - entry.timestamp > CACHE_TTL) {
    delete cache[cacheKey];
    writeStorage(STORAGE_KEYS.apiCache, cache);
    return null;
  }

  return entry.data;
};

const writeCachedResponse = (cacheKey, data) => {
  const cache = readStorage(STORAGE_KEYS.apiCache, {});
  cache[cacheKey] = {
    data,
    timestamp: Date.now(),
  };
  writeStorage(STORAGE_KEYS.apiCache, cache);
};

const requestWithCache = async (path, params) => {
  const cacheKey = buildCacheKey(path, params);
  const cached = readCachedResponse(cacheKey);
  if (cached) {
    return cached;
  }

  try {
    const apiKey = getApiKey();
    const { data } = await client.get(path, {
      params: {
        ...params,
        key: apiKey || undefined,
      },
    });
    writeCachedResponse(cacheKey, data);
    return data;
  } catch (error) {
    if (error.response?.status === 429) {
      const fallback = readCachedResponse(cacheKey);
      if (fallback) {
        return fallback;
      }

      error.message =
        'Google Books API rate limit reached. Add a free API key in Settings to restore reliable search results.';
    }

    if (error.response?.data?.error?.message) {
      error.message = error.response.data.error.message;
    }

    throw error;
  }
};

export const buildQuery = ({
  searchTerm = '',
  searchField = 'intitle',
  category = '',
  author = '',
  language = '',
}) => {
  const fragments = [];

  if (searchTerm.trim()) {
    if (searchField === 'language') {
      fragments.push(searchTerm.trim());
    } else {
      fragments.push(`${searchField}:${searchTerm.trim()}`);
    }
  }

  if (category) {
    fragments.push(`subject:${category}`);
  }

  if (author) {
    fragments.push(`inauthor:${author}`);
  }

  return fragments.join('+') || 'bestsellers';
};

export const searchBooks = async ({
  query,
  startIndex = 0,
  maxResults = 12,
  orderBy = 'relevance',
  filter = '',
  printType = 'books',
  langRestrict = '',
}) => {
  try {
    return await requestWithCache('/volumes', {
      q: query,
      startIndex,
      maxResults,
      orderBy,
      filter: filter || undefined,
      printType,
      langRestrict: langRestrict || undefined,
    });
  } catch (error) {
    const plainQuery = query
      .replace(/\+/g, ' ')
      .replace(/\b(?:intitle|inauthor|inpublisher|isbn|language):/gi, '')
      .trim();

    const fallbackQuery =
      plainQuery || 'bestsellers';
    const page = Math.floor(startIndex / Math.max(maxResults, 1)) + 1;

    const { data } = await axios.get('https://openlibrary.org/search.json', {
      params: {
        q: fallbackQuery,
        page,
        limit: maxResults,
        language: langRestrict || undefined,
      },
      timeout: 12000,
    });

    const items = (data.docs || []).map((doc) => {
      const workId = doc.key?.split('/').pop();
      const coverUrl = doc.cover_i
        ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg`
        : '';

      return {
        id: `ol:${workId || doc.cover_edition_key || doc.edition_key?.[0] || doc.title}`,
        volumeInfo: {
          title: doc.title || 'Untitled',
          subtitle: '',
          authors: doc.author_name || [],
          publisher: doc.publisher?.[0] || '',
          publishedDate: doc.first_publish_year ? String(doc.first_publish_year) : '',
          description: '',
          categories: doc.subject?.slice(0, 3) || [],
          averageRating: doc.ratings_average || 0,
          ratingsCount: doc.ratings_count || 0,
          pageCount: doc.number_of_pages_median || 0,
          language: doc.language?.[0] || langRestrict || '',
          imageLinks: coverUrl ? { thumbnail: coverUrl, smallThumbnail: coverUrl } : {},
          infoLink: workId ? `https://openlibrary.org/works/${workId}` : '',
          previewLink: workId ? `https://openlibrary.org/works/${workId}` : '',
        },
        accessInfo: {
          webReaderLink: workId ? `https://openlibrary.org/works/${workId}` : '',
        },
      };
    });

    return {
      totalItems: data.numFound || items.length,
      items,
    };
  }
};

export const getBookById = async (bookId) => {
  if (bookId.startsWith('ol:')) {
    const workId = bookId.slice(3);
    const { data } = await axios.get(`https://openlibrary.org/works/${workId}.json`, {
      timeout: 12000,
    });

    const coverId = data.covers?.[0];
    const coverUrl = coverId
      ? `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`
      : '';

    return {
      id: bookId,
      volumeInfo: {
        title: data.title || 'Untitled',
        subtitle: '',
        authors: data.authors?.map((author) => author.name).filter(Boolean) || [],
        description: typeof data.description === 'string'
          ? data.description
          : data.description?.value || '',
        categories: data.subjects?.slice(0, 5) || [],
        publishedDate: data.created?.value?.slice(0, 10) || '',
        imageLinks: coverUrl ? { thumbnail: coverUrl, smallThumbnail: coverUrl } : {},
        infoLink: `https://openlibrary.org/works/${workId}`,
        previewLink: `https://openlibrary.org/works/${workId}`,
      },
      accessInfo: {
        webReaderLink: `https://openlibrary.org/works/${workId}`,
      },
    };
  }

  return requestWithCache(`/volumes/${bookId}`, {});
};

export const getBooksByCategory = async (category, maxResults = 8) =>
  searchBooks({
    query: `subject:${category}`,
    maxResults,
    orderBy: 'relevance',
  });
