import { PageShell } from '../components/PageShell';

export const AboutPage = () => (
  <PageShell
    eyebrow="About"
    title="Built for readers who love polished tools"
    description="Book Finder is a local-first frontend portfolio project designed to feel like a premium SaaS product while using only client-side technologies."
  >
    <section className="section-shell grid gap-6 lg:grid-cols-3">
      <div className="glass-panel p-6">
        <h2 className="font-display text-xl font-bold">Stack</h2>
        <p className="mt-3 text-sm leading-7 text-slate-500 dark:text-slate-400">
          React, Vite, Tailwind CSS, React Router, Axios, Context API, Framer Motion, React Icons, Local Storage, and the Google Books API.
        </p>
      </div>
      <div className="glass-panel p-6">
        <h2 className="font-display text-xl font-bold">Philosophy</h2>
        <p className="mt-3 text-sm leading-7 text-slate-500 dark:text-slate-400">
          Beautiful reading workflows should be fast, approachable, and private. This app stores user-specific state locally and keeps the experience responsive without a backend.
        </p>
      </div>
      <div className="glass-panel p-6">
        <h2 className="font-display text-xl font-bold">Highlights</h2>
        <p className="mt-3 text-sm leading-7 text-slate-500 dark:text-slate-400">
          Debounced search, rich book cards, favorites, reading progress, dashboard stats, import/export, theme switching, and motion-enhanced responsive design.
        </p>
      </div>
    </section>
  </PageShell>
);
