import { useRef } from 'react';
import { PageShell } from '../components/PageShell';
import { ThemeToggle } from '../components/ThemeToggle';
import { useAppContext } from '../context/AppContext';

export const SettingsPage = () => {
  const { readingList, resetAllData, setSettings, settings } = useAppContext();
  const fileInputRef = useRef(null);

  return (
    <PageShell
      eyebrow="Settings"
      title="Personalize your experience"
      description="Control appearance, export your data, and manage your local-first app state."
    >
      <section className="section-shell grid gap-6 lg:grid-cols-2">
        <div className="glass-panel p-6">
          <h2 className="font-display text-xl font-bold">Theme</h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Switch between light, dark, and system appearance modes.</p>
          <div className="mt-5">
            <ThemeToggle />
          </div>
        </div>

        <div className="glass-panel p-6">
          <h2 className="font-display text-xl font-bold">Accessibility</h2>
          <div className="mt-5 space-y-4">
            <label className="flex items-center justify-between">
              <span>High contrast support</span>
              <input
                type="checkbox"
                checked={settings.highContrast}
                onChange={(event) => setSettings((current) => ({ ...current, highContrast: event.target.checked }))}
              />
            </label>
            <label className="flex items-center justify-between">
              <span>Reduced motion preference</span>
              <input
                type="checkbox"
                checked={settings.reducedMotion}
                onChange={(event) => setSettings((current) => ({ ...current, reducedMotion: event.target.checked }))}
              />
            </label>
            <label className="flex items-center justify-between">
              <span>Voice search</span>
              <input
                type="checkbox"
                checked={settings.voiceSearch}
                onChange={(event) => setSettings((current) => ({ ...current, voiceSearch: event.target.checked }))}
              />
            </label>
          </div>
        </div>

        <div className="glass-panel p-6">
          <h2 className="font-display text-xl font-bold">Import / Export</h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Export your reading list or import a saved JSON file.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" className="btn-secondary" onClick={() => fileInputRef.current?.click()}>
              Import Reading List
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                const text = await file.text();
                const parsed = JSON.parse(text);
                localStorage.setItem('bookfinder:readingList', JSON.stringify(parsed));
                window.location.reload();
              }}
            />
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                const blob = new Blob([JSON.stringify(readingList, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const anchor = document.createElement('a');
                anchor.href = url;
                anchor.download = 'reading-list-backup.json';
                anchor.click();
                URL.revokeObjectURL(url);
              }}
            >
              Export Reading List
            </button>
          </div>
        </div>

        <div className="glass-panel p-6">
          <h2 className="font-display text-xl font-bold">Google Books API</h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            If search results stop appearing because of shared rate limits, paste a free Google Books API key here. It is stored only in your browser Local Storage.
          </p>
          <input
            type="text"
            value={settings.googleBooksApiKey}
            onChange={(event) =>
              setSettings((current) => ({
                ...current,
                googleBooksApiKey: event.target.value.trim(),
              }))
            }
            className="input-field mt-5"
            placeholder="Paste Google Books API key"
            aria-label="Google Books API key"
          />
        </div>

        <div className="glass-panel p-6">
          <h2 className="font-display text-xl font-bold">Reset</h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Clear favorites, reading list, settings, notes, and saved history from Local Storage.</p>
          <button type="button" onClick={resetAllData} className="btn-secondary mt-5 border-rose-200 text-rose-500">
            Clear Local Storage
          </button>
        </div>
      </section>
    </PageShell>
  );
};
