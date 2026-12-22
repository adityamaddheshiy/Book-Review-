export const BarChart = ({ data, emptyLabel = 'Not enough data yet' }) => {
  const max = Math.max(...data.map((item) => item.value), 0);

  if (!data.length) {
    return <p className="text-sm text-slate-500 dark:text-slate-400">{emptyLabel}</p>;
  }

  return (
    <div className="space-y-4">
      {data.map((item) => (
        <div key={item.label}>
          <div className="mb-2 flex items-center justify-between text-sm">
            <span>{item.label}</span>
            <span className="text-slate-500 dark:text-slate-400">{item.value}</span>
          </div>
          <div className="h-3 rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-3 rounded-full bg-gradient-to-r from-brand-500 to-blue-500"
              style={{ width: `${max ? (item.value / max) * 100 : 0}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};
