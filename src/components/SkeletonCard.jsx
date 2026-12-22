export const SkeletonCard = () => (
  <div className="glass-panel animate-pulse overflow-hidden">
    <div className="h-72 bg-slate-200/70 dark:bg-slate-800/70" />
    <div className="space-y-4 p-5">
      <div className="h-4 w-2/3 rounded-full bg-slate-200/70 dark:bg-slate-800/70" />
      <div className="h-3 w-1/2 rounded-full bg-slate-200/70 dark:bg-slate-800/70" />
      <div className="grid grid-cols-2 gap-3">
        <div className="h-3 rounded-full bg-slate-200/70 dark:bg-slate-800/70" />
        <div className="h-3 rounded-full bg-slate-200/70 dark:bg-slate-800/70" />
      </div>
      <div className="h-10 rounded-full bg-slate-200/70 dark:bg-slate-800/70" />
    </div>
  </div>
);
