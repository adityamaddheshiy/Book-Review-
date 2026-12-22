export const Footer = () => (
  <footer className="border-t border-white/10 py-10">
    <div className="section-shell flex flex-col gap-4 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:text-slate-400">
      <div>
        <p className="font-semibold text-slate-900 dark:text-white">Book Finder</p>
        <p>Find, track, and celebrate your reading journey.</p>
      </div>
      <div className="flex flex-wrap gap-4">
        <span>Powered by Google Books API</span>
        <span>Account-synced when signed in</span>
        <span>Built with React + Vite</span>
      </div>
    </div>
  </footer>
);
