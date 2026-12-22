export const StatsCard = ({ label, value, hint, accent = 'from-brand-500 to-blue-500' }) => (
  <div className="glass-panel p-5">
    <div className={`inline-flex rounded-full bg-gradient-to-r ${accent} px-3 py-1 text-xs font-semibold text-white`}>
      {label}
    </div>
    <p className="mt-4 font-display text-3xl font-extrabold">{value}</p>
    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{hint}</p>
  </div>
);
