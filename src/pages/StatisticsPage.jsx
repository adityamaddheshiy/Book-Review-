import { BarChart } from '../components/BarChart';
import { CircularProgress } from '../components/CircularProgress';
import { PageShell } from '../components/PageShell';
import { StatsCard } from '../components/StatsCard';
import { useAppContext } from '../context/AppContext';

export const StatisticsPage = () => {
  const { stats, readingGoal, setReadingGoal } = useAppContext();

  const monthlyData = [
    { label: 'Completed', value: stats.completedCount },
    { label: 'Reading', value: stats.currentCount },
    { label: 'Queued', value: stats.wishCount },
  ];

  return (
    <PageShell
      eyebrow="Statistics"
      title="Reading intelligence dashboard"
      description="Monitor momentum, genre patterns, and personal goals with a clean visual analytics layer."
    >
      <section className="section-shell space-y-6">
        <div className="grid gap-5 lg:grid-cols-4">
          <StatsCard label="Books Read" value={stats.completedCount} hint="Finished titles in your library." />
          <StatsCard label="Currently Reading" value={stats.currentCount} hint="Books in active progress." accent="from-sky-500 to-cyan-500" />
          <StatsCard label="Pages Read" value={stats.pagesRead} hint="Pages logged across all active titles." accent="from-emerald-500 to-teal-500" />
          <StatsCard label="Average Rating" value={stats.averageRating.toFixed(1)} hint="Average favorite rating." accent="from-amber-500 to-orange-500" />
        </div>

        <div className="grid gap-6 xl:grid-cols-[320px_1fr_1fr]">
          <CircularProgress value={stats.completionPercentage} label="Goal completion" />

          <div className="glass-panel p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">Reading Goal</h2>
              <input
                type="number"
                min="1"
                value={readingGoal}
                onChange={(event) => setReadingGoal(Number(event.target.value) || 1)}
                className="w-24 rounded-full border border-white/10 bg-transparent px-3 py-2 text-right"
              />
            </div>
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Set your annual target and track your completion percentage in real time.</p>
            <div className="mt-8">
              <BarChart data={monthlyData} />
            </div>
          </div>

          <div className="glass-panel p-6">
            <h2 className="font-display text-xl font-bold">Favorite Genres</h2>
            <div className="mt-6">
              <BarChart
                data={stats.favoriteGenres.map(([label, value]) => ({ label, value }))}
                emptyLabel="Add a few books to your reading list to see genre insights."
              />
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="glass-panel p-6">
            <h2 className="font-display text-xl font-bold">Favorite Authors</h2>
            <div className="mt-6">
              <BarChart
                data={stats.favoriteAuthors.map(([label, value]) => ({ label, value }))}
                emptyLabel="Your most repeated authors will appear here."
              />
            </div>
          </div>

          <div className="glass-panel p-6">
            <h2 className="font-display text-xl font-bold">Reading Streak</h2>
            <p className="mt-4 text-5xl font-extrabold text-brand-500">{Math.max(1, stats.currentCount + stats.completedCount)}</p>
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              This lightweight streak estimate rewards consistency based on active and completed reading entries.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="rounded-[1.5rem] bg-slate-100/70 p-4 dark:bg-slate-900/70">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Want To Read</p>
                <p className="mt-2 text-2xl font-bold">{stats.wishCount}</p>
              </div>
              <div className="rounded-[1.5rem] bg-slate-100/70 p-4 dark:bg-slate-900/70">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Completion %</p>
                <p className="mt-2 text-2xl font-bold">{stats.completionPercentage}%</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
};
