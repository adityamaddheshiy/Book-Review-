import { useEffect, useRef, useState } from 'react';
import { FiMic, FiSearch, FiX } from 'react-icons/fi';
import { SEARCH_FIELDS } from '../constants';
import { useAppContext } from '../context/AppContext';

export const SearchBar = ({
  query,
  onQueryChange,
  searchField,
  onSearchFieldChange,
  onSubmit,
  sticky = false,
}) => {
  const [suggestions, setSuggestions] = useState([]);
  const [voiceActive, setVoiceActive] = useState(false);
  const { searchHistory, clearSearchHistory, settings } = useAppContext();
  const recognitionRef = useRef(null);

  useEffect(() => {
    if (!query.trim()) {
      setSuggestions(searchHistory.slice(0, 5));
      return;
    }

    setSuggestions(searchHistory.filter((item) => item.toLowerCase().includes(query.toLowerCase())).slice(0, 5));
  }, [query, searchHistory]);

  const handleVoiceSearch = () => {
    if (!settings.voiceSearch) {
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognitionRef.current = recognition;

    recognition.onstart = () => setVoiceActive(true);
    recognition.onend = () => setVoiceActive(false);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      onQueryChange(transcript);
    };

    recognition.start();
  };

  return (
    <div className={`glass-panel ${sticky ? 'sticky top-24 z-30' : ''} p-4 sm:p-5`}>
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <FiSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              className="input-field pl-11 pr-12"
              placeholder="Search by title, author, ISBN, subject, or publisher"
              aria-label="Search books"
            />
            {query && (
              <button
                type="button"
                onClick={() => onQueryChange('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                aria-label="Clear search"
              >
                <FiX />
              </button>
            )}
          </div>

          <select
            value={searchField}
            onChange={(event) => onSearchFieldChange(event.target.value)}
            className="input-field lg:max-w-[220px]"
            aria-label="Search field"
          >
            {SEARCH_FIELDS.map((field) => (
              <option key={field.value} value={field.value}>
                {field.label}
              </option>
            ))}
          </select>

          <button type="submit" className="btn-primary">
            Search Books
          </button>

          <button
            type="button"
            onClick={handleVoiceSearch}
            className={`btn-secondary ${voiceActive ? 'animate-pulseGlow' : ''}`}
            aria-label="Start voice search"
          >
            <FiMic size={16} />
            Voice
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => onQueryChange(suggestion)}
              className="rounded-full border border-white/20 bg-white/60 px-3 py-1.5 text-xs font-medium text-slate-600 dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-300"
            >
              {suggestion}
            </button>
          ))}
          {!!searchHistory.length && (
            <button
              type="button"
              onClick={clearSearchHistory}
              className="text-xs font-semibold text-brand-500"
            >
              Clear Search History
            </button>
          )}
        </div>
      </form>
    </div>
  );
};
